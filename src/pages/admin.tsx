import { Leads, LeadPipeline } from "../components/admin/Leads";
import {
  Settings,
  VehicleOptions,
  Choices,
} from "../components/admin/CatalogueOptions";
import Head from "next/head";
import { FormEvent, useEffect, useState } from "react";
import styles from "../styles/admin.module.css";

const vehicleDefaults = {
  id: "",
  make: "",
  model: "",
  variant: "",
  year: new Date().getFullYear(),
  price: 0,
  km: 0,
  fuel: "Petrol",
  bodyType: "SUV",
  gear: "CVT",
  family: "Automatic",
  color: "",
  rto: "",
  seats: 5,
  city: "",
  owner: 1,
  status: "In stock",
  waitlist: false,
  equipment: [] as string[],
};
type Vehicle = typeof vehicleDefaults;
type Fields = Record<string, any>;
const labels: Record<string, string> = {
  id: "Vehicle ID",
  km: "Odometer (km)",
  price: "Price (₹)",
  owner: "Owner number",
  rto: "RTO",
  bodyType: "Body type",
  gear: "Gearbox",
  family: "Transmission",
  token: "Booking token (₹)",
  originalPrice: "Original price (₹)",
  src: "Image URL",
  specs: "Specifications",
};
const label = (k: string) =>
  labels[k] || k.charAt(0).toUpperCase() + k.slice(1);
const money = (n: number) => "₹" + n.toLocaleString("en-IN");
const options: Record<string, string[]> = {
  status: ["In stock", "Booked", "Upcoming", "Waitlist open"],
  family: ["Manual", "Automatic"],
};
function FieldsForm({
  record,
  update,
  locked = false,
}: {
  record: Fields;
  update: (v: Fields) => void;
  locked?: boolean;
}) {
  return (
    <div className={styles.grid}>
      {Object.entries(record).map(([k, v]) => {
        const change = (value: any) => update({ ...record, [k]: value });
        if (Array.isArray(v))
          return (
            <label className={styles.wide} key={k}>
              {label(k)} · one per line
              <textarea
                value={v.join("\n")}
                onChange={(e) => change(e.target.value.split("\n"))}
              />
            </label>
          );
        return (
          <label key={k}>
            {label(k)}
            {typeof v === "boolean" ? (
              <input
                type="checkbox"
                checked={v}
                onChange={(e) => change(e.target.checked)}
              />
            ) : options[k] ? (
              <select value={v} onChange={(e) => change(e.target.value)}>
                {options[k].map((s) => (
                  <option key={s}>{s}</option>
                ))}
              </select>
            ) : (
              <input
                required={["make", "model", "id"].includes(k)}
                disabled={locked && k === "id"}
                type={typeof v === "number" ? "number" : "text"}
                step={k === "score" ? 0.1 : 1}
                min={k === "owner" ? 1 : 0}
                max={k === "owner" ? 3 : k === "score" ? 10 : undefined}
                value={v}
                onChange={(e) =>
                  change(
                    typeof v === "number"
                      ? Number(e.target.value)
                      : e.target.value,
                  )
                }
              />
            )}
          </label>
        );
      })}
    </div>
  );
}
const columns: Record<string, string[]> = {
  gallery: ["Caption", "Image URL"],
  reasons: ["Title", "Description"],
  overview: ["Label", "Value"],
  specs: ["Specification", "Value"],
  systems: ["System", "Score", "Finding"],
  checks: ["Check", "Result"],
};
const maps = ["overview", "specs", "checks"];
function rowsFor(key: string, value: any): string[][] {
  if (!value) return [];
  if (maps.includes(key)) return Object.entries(value) as string[][];
  if (key === "gallery") return value.map((p: Fields) => [p.caption, p.src]);
  return value;
}
function Editor({
  entry,
  choices,
  onSave,
  onCancel,
  busy,
}: {
  choices: Choices;
  entry: Fields;
  onSave: (v: Fields) => void;
  onCancel: () => void;
  busy: boolean;
}) {
  const [vehicle, V] = useState<Fields>(entry.vehicle);
  const d = entry.detail;
  const [details, D] = useState<Fields>({
    assured: d.assured ?? false,
    hub: d.hub ?? "",
    originalPrice: d.originalPrice ?? vehicle.price,
    token: d.token ?? 0,
    benefits: d.benefits || [],
    plans: d.plans || [],
  });
  const [inspection, I] = useState(!!d.report);
  const [report, R] = useState<Fields>({
    score: d.report?.score ?? 0,
    date: d.report?.date || "",
    integrity: d.report?.integrity || [],
  });
  const [rows, S] = useState<Record<string, string[][]>>(() =>
    Object.fromEntries(
      Object.keys(columns).map((k) => [k, rowsFor(k, d[k] ?? d.report?.[k])]),
    ),
  );
  const [error, E] = useState("");
  function table(k: string) {
    return (
      <section key={k}>
        <h3>{label(k)}</h3>
        {rows[k].map((row, i) => (
          <div className={styles.row} key={i}>
            {columns[k].map((c, j) => (
              <label key={c}>
                {c}
                <input
                  required
                  type={c === "Image URL" ? "url" : "text"}
                  value={row[j]}
                  onChange={(e) =>
                    S({
                      ...rows,
                      [k]: rows[k].map((r, n) =>
                        n === i
                          ? r.map((v, m) => (m === j ? e.target.value : v))
                          : r,
                      ),
                    })
                  }
                />
              </label>
            ))}
            <button
              type="button"
              aria-label={"Remove " + k + " row " + (i + 1)}
              onClick={() =>
                S({ ...rows, [k]: rows[k].filter((_, n) => n !== i) })
              }
            >
              Remove
            </button>
          </div>
        ))}
        <button
          type="button"
          onClick={() =>
            S({ ...rows, [k]: [...rows[k], columns[k].map(() => "")] })
          }
        >
          + Add row
        </button>
      </section>
    );
  }
  function submit(e: FormEvent) {
    e.preventDefault();
    for (const k of maps)
      if (
        (k !== "checks" || inspection) &&
        new Set(rows[k].map((r) => r[0])).size !== rows[k].length
      ) {
        E("Use distinct labels in " + label(k) + ".");
        return;
      }
    const clean = (a: string[]) => a.map((v) => v.trim()).filter(Boolean);
    onSave({
      vehicle: { ...vehicle, equipment: clean(vehicle.equipment) },
      detail: {
        ...details,
        benefits: clean(details.benefits),
        plans: clean(details.plans),
        gallery: rows.gallery.map(([caption, src]) => ({ caption, src })),
        reasons: rows.reasons,
        overview: Object.fromEntries(rows.overview),
        specs: Object.fromEntries(rows.specs),
        ...(inspection
          ? {
              report: {
                ...report,
                integrity: clean(report.integrity),
                systems: rows.systems,
                checks: Object.fromEntries(rows.checks),
              },
            }
          : {}),
      },
    });
  }
  return (
    <form onSubmit={submit}>
      <h1>{entry.existing ? "Edit vehicle" : "Add vehicle"}</h1>
      <h2>Vehicle details</h2>
      <VehicleOptions record={vehicle} choices={choices} update={V} />
      <FieldsForm
        record={Object.fromEntries(
          ["id", "variant", "year", "price", "km", "waitlist"].map((k) => [
            k,
            vehicle[k],
          ]),
        )}
        update={(fields) => V({ ...vehicle, ...fields })}
        locked={entry.existing}
      />
      <h2>Listing details</h2>
      <FieldsForm record={details} update={D} />
      {["gallery", "reasons", "overview", "specs"].map(table)}
      <h2>Inspection report</h2>
      <label>
        <input
          type="checkbox"
          checked={inspection}
          onChange={(e) => I(e.target.checked)}
        />{" "}
        Include inspection report
      </label>
      {inspection && (
        <>
          <FieldsForm record={report} update={R} />
          {["systems", "checks"].map(table)}
        </>
      )}
      <div className={styles.formActions}>
        {error && <p role="alert">{error}</p>}
        <button disabled={busy} className={styles.primary}>
          Save vehicle
        </button>{" "}
        <button type="button" onClick={onCancel}>
          Cancel
        </button>
      </div>
    </form>
  );
}
async function api(path: string, method = "GET", body?: Fields) {
  const res = await fetch("/api/v1/admin/" + path, {
    method,
    headers: { "Content-Type": "application/json" },
    body: body && JSON.stringify(body),
  });
  const data = await res.json();
  if (!res.ok)
    throw Object.assign(new Error(data.message), { status: res.status });
  return data;
}
export default function Admin() {
  const [mode, M] = useState("loading"),
    [data, D] = useState<{
      items: Vehicle[];
      photos: number;
      enquiries: number;
    }>({ items: [], photos: 0, enquiries: 0 }),
    [entry, V] = useState<Fields | null>(null),
    [query, Q] = useState(""),
    [status, F] = useState(""),
    [error, E] = useState(""),
    [busy, B] = useState(false);
  const [pipeline, setPipeline] = useState<LeadPipeline>({
    items: [],
    stages: [],
  });
  const [choices, C] = useState<Choices | null>(null);
  async function inventory() {
    const [vehicles, settings] = await Promise.all([
      api("vehicles"),
      api("settings"),
    ]);
    D(vehicles);
    C(settings);
    V(null);
    M("inventory");
  }
  useEffect(() => {
    inventory().catch((e) => {
      M("login");
      if (e.status !== 401) E(e.message);
    });
  }, []);
  async function run(fn: () => Promise<void>) {
    B(true);
    E("");
    try {
      await fn();
    } catch (e: any) {
      E(e.message);
      if (
        e.status === 401 &&
        !["login", "recover", "credentials"].includes(mode)
      )
        M("login");
    } finally {
      B(false);
    }
  }
  const searchTerm = query.trim().toLowerCase();
  const visibleVehicles = data.items.filter(car =>
    (!status || status === car.status) &&
    [car.id, car.make, car.model, car.city].join(" ").toLowerCase().includes(searchTerm)
  );
  const auth = ["login", "recover", "credentials"].includes(mode);
  function navigate(m: string) {
    E("");
    M(m);
  }
  async function account(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fields = Object.fromEntries(new FormData(e.currentTarget));
    await run(async () => {
      await api(mode, "POST", fields);
      if (mode === "login") await inventory();
      else {
        M("login");
        E("Credentials updated. Sign in with the new password.");
      }
    });
  }
  return (
    <main className={styles.shell}>
      <Head>
        <title>Inventory administration · NU</title>
      </Head>
      <header>
        <img src="/assets/images/nu-by-nippon.png" alt="NU by Nippon" />
        <strong>Inventory admin</strong>
        {!auth && mode !== "loading" && (
          <nav aria-label="Administration">
            <button
              aria-current={mode === "inventory" ? "page" : undefined}
              onClick={() => run(inventory)}
            >
              Inventory
            </button>
            <button
              disabled={busy}
              aria-current={mode === "leads" ? "page" : undefined}
              onClick={() =>
                run(async () => {
                  setPipeline(await api("leads"));
                  navigate("leads");
                })
              }
            >
              Leads
            </button>
            <button
              aria-current={mode === "settings" ? "page" : undefined}
              onClick={() => navigate("settings")}
            >
              Settings
            </button>
            <button onClick={() => navigate("credentials")}>Account</button>
            <button
              onClick={() =>
                run(async () => {
                  await api("logout", "POST", {});
                  M("login");
                })
              }
            >
              Sign out
            </button>
          </nav>
        )}
      </header>
      <article>
        {error && (
          <p className={styles.notice} role="alert">
            {error}
          </p>
        )}
        {mode === "loading" ? (
          <p>Loading inventory…</p>
        ) : auth ? (
          <form className={styles.login} key={mode} onSubmit={account}>
            <h1>{mode === "login" ? "Admin sign in" : "Reset credentials"}</h1>
            {(mode === "login"
              ? ["username", "password"]
              : mode === "recover"
                ? ["recovery", "newUsername", "newPassword"]
                : ["password", "newUsername", "newPassword"]
            ).map((k) => (
              <label key={k}>
                {
                  {
                    username: "Username",
                    password:
                      mode === "login" ? "Password" : "Current password",
                    recovery: "Recovery key",
                    newUsername: "New username",
                    newPassword: "New password (12+ characters)",
                  }[k]
                }
                <input
                  required
                  name={k}
                  minLength={k === "newPassword" ? 12 : 1}
                  type={
                    k.toLowerCase().includes("password") || k === "recovery"
                      ? "password"
                      : "text"
                  }
                  autoComplete={
                    k === "newPassword"
                      ? "new-password"
                      : k === "password"
                        ? "current-password"
                        : k === "recovery"
                          ? "off"
                          : "username"
                  }
                />
              </label>
            ))}
            <button disabled={busy} className={styles.primary}>
              {mode === "login" ? "Sign in" : "Reset credentials"}
            </button>
            <button
              type="button"
              onClick={() =>
                navigate(
                  mode === "login"
                    ? "recover"
                    : mode === "credentials"
                      ? "inventory"
                      : "login",
                )
              }
            >
              {mode === "login" ? "Forgot credentials?" : "Back"}
            </button>
          </form>
        ) : mode === "leads" ? (
          <Leads
            pipeline={pipeline}
            busy={busy}
            update={(phone, status) =>
              run(async () => {
                await api("leads", "PUT", { phone, status });
                setPipeline((current) => ({
                  ...current,
                  items: current.items.map((lead) =>
                    lead.phone === phone ? { ...lead, status } : lead,
                  ),
                }));
              })
            }
          />
        ) : mode === "settings" && choices ? (
          <Settings
            choices={choices}
            busy={busy}
            save={async (change) => {
              let saved = false;
              await run(async () => {
                C(await api("settings", "POST", change));
                saved = true;
              });
              return saved;
            }}
          />
        ) : mode === "edit" && entry && choices ? (
          <Editor
            choices={choices}
            entry={entry}
            busy={busy}
            onCancel={() => navigate("inventory")}
            onSave={(payload) =>
              run(async () => {
                await api(
                  entry.existing ? "vehicles/" + entry.vehicle.id : "vehicles",
                  entry.existing ? "PUT" : "POST",
                  payload,
                );
                await inventory();
              })
            }
          />
        ) : (
          <>
            <div className={styles.heading}>
              <h1>Vehicle inventory</h1>
              <button
                className={styles.primary}
                onClick={() => {
                  V({
                    vehicle: {
                      ...vehicleDefaults,
                      fuel: "",
                      bodyType: "",
                      family: "",
                      gear: "",
                      owner: parseInt(choices?.owner[0]) || 1,
                      seats:
                        parseInt(
                          choices?.seats.find(
                            (v: string) => parseInt(v) === 5,
                          ) || choices?.seats[0],
                        ) || 5,
                      id: "nu-" + crypto.randomUUID(),
                    },
                    detail: {},
                  });
                  navigate("edit");
                }}
              >
                + Add vehicle
              </button>
            </div>
            <dl className={styles.metrics}>
              {[
                ["Vehicles", data.items.length],
                [
                  "In stock",
                  data.items.filter((c) => c.status === "In stock").length,
                ],
                [
                  "Listing value",
                  money(data.items.reduce((s, c) => s + c.price, 0)),
                ],
                ["Gallery images", data.photos],
                ["Enquiries", data.enquiries],
              ].map(([k, v]) => (
                <div key={k}>
                  <dt>{k}</dt>
                  <dd>{v}</dd>
                </div>
              ))}
            </dl>
            <div className={styles.tools}>
              <input
                aria-label="Search inventory"
                placeholder="Search make, model, city or ID"
                value={query}
                onChange={(e) => Q(e.target.value)}
              />
              <select
                aria-label="Filter by status"
                value={status}
                onChange={(e) => F(e.target.value)}
              >
                <option value="">All statuses</option>
                {options.status.map((s) => (
                  <option key={s}>{s}</option>
                ))}
              </select>
            </div>
            <div className={styles.scroll}>
              <table>
                <thead>
                  <tr>
                    {["Vehicle", "Location", "Price", "Status", "Actions"].map(
                      (k) => (
                        <th key={k}>{k}</th>
                      ),
                    )}
                  </tr>
                </thead>
                <tbody>
                  {visibleVehicles.length === 0 && (
                    <tr><td colSpan={5} role="status">{data.items.length ? "No vehicles match your search and filters." : "No vehicles in inventory."}</td></tr>
                  )}
                  {visibleVehicles.map((c) => (
                      <tr key={c.id}>
                        <td>
                          <b>
                            {c.make} {c.model}
                          </b>
                          <small>
                            {c.year} · {c.variant}
                          </small>
                        </td>
                        <td>{c.city}</td>
                        <td>{money(c.price)}</td>
                        <td>{c.status}</td>
                        <td>
                          <button
                            disabled={busy}
                            onClick={() =>
                              run(async () => {
                                V({
                                  ...(await api("vehicles/" + c.id)),
                                  existing: true,
                                });
                                M("edit");
                              })
                            }
                          >
                            Edit
                          </button>{" "}
                          <button
                            disabled={busy}
                            onClick={() => {
                              if (
                                confirm(
                                  "Delete " +
                                    c.make +
                                    " " +
                                    c.model +
                                    " and its photos, saved entries and enquiries?",
                                )
                              )
                                run(async () => {
                                  await api("vehicles/" + c.id, "DELETE");
                                  await inventory();
                                });
                            }}
                          >
                            Delete
                          </button>
                        </td>
                      </tr>
                    ))}
                </tbody>
              </table>
            </div>
          </>
        )}
      </article>
    </main>
  );
}
