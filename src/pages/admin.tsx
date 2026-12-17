import { InventorySheet } from "../components/admin/InventorySheet";
import {
  sharedFields,
  type Sheet,
  type Row,
} from "../components/admin/registerModel";
import { useInventoryUpdates } from "../components/admin/useInventoryUpdates";
import { StaffNavigation } from "../components/admin/StaffNavigation";
import { Dashboard, type DashboardData } from "../components/admin/Dashboard";
import {
  Directory,
  type Account,
  type DirectoryData,
} from "../components/admin/Directory";
import type { SalesData } from "../components/admin/salesModel";
import { Sales } from "../components/admin/Sales";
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
  branchId: "main",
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
type Vehicle = typeof vehicleDefaults & { biddingAmount?: number };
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
  status: ["In stock", "Booked", "Upcoming", "Waitlist open", "Sold"],
  family: ["Manual", "Automatic"],
};
function FieldsForm({
  record,
  update,
  locked = false,
  disabledKeys = [],
}: {
  record: Fields;
  update: (v: Fields) => void;
  locked?: boolean;
  disabledKeys?: string[];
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
                disabled={disabledKeys.includes(k)}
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
                disabled={(locked && k === "id") || disabledKeys.includes(k)}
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
const listingTemplates: Record<string, string[][]> = {
  gallery: [["Front three-quarter view", ""]],
  reasons: [
    ["Pre-fitted upgrades", ""],
    ["Fresh tyres", ""],
    ["Verified service history", ""],
  ],
  overview: [
    ["Registration", ""],
    ["Insurance", ""],
    ["Validity", ""],
  ],
  specs: [
    ["Mileage", ""],
    ["Ground clearance", ""],
    ["Boot space", ""],
    ["Displacement", ""],
  ],
  systems: [
    ["Core systems", "", ""],
    ["Supporting systems", "", ""],
    ["Interiors & AC", "", ""],
    ["Exteriors & lights", "", ""],
    ["Wear & tear", "", ""],
  ],
  checks: [
    ["Engine condition", ""],
    ["Electrical systems", ""],
    ["Road test", ""],
  ],
};
function rowsFor(key: string, value: any): string[][] {
  if (!value) return [];
  if (maps.includes(key)) return Object.entries(value) as string[][];
  if (key === "gallery") return value.map((p: Fields) => [p.caption, p.src]);
  return value;
}
function Editor({
  user,
  entry,
  choices,
  onSave,
  onCancel,
  busy,
}: {
  user: Account;
  choices: Choices;
  entry: Fields;
  onSave: (v: Fields) => void;
  onCancel: () => void;
  busy: boolean;
}) {
  const can = (key: string) => user.permissions.includes(key);
  const [vehicle, V] = useState<Fields>(entry.vehicle);
  useInventoryUpdates<Fields>(
    entry.existing ? "vehicles/" + entry.vehicle.id : null,
    busy,
    api,
    (fresh) =>
      V((current: Fields) => ({
        ...fresh.vehicle,
        ...Object.fromEntries(
          Object.keys(current).filter((key) => ["branchId", "bodyType", "family", "gear", "rto", "city", "status", "waitlist", "equipment", "biddingAmount"].includes(key))
            .map((key) => [key, current[key]]),
        ),
      })),
  );
  const [biddingAmount, setBiddingAmount] = useState(
    String(entry.vehicle.biddingAmount ?? ""),
  );
  const d = entry.detail;
  const [details, D] = useState<Fields>({
    assured: d.assured ?? false,
    hub: d.hub ?? "",
    originalPrice: d.originalPrice ?? vehicle.price,
    token: d.token ?? 0,
    benefits: d.benefits || [],
    plans: d.plans || [],
  });
  const [inspection, I] = useState(!!d.report || !entry.existing);
  const [report, R] = useState<Fields>({
    score: d.report?.score ?? 0,
    date: d.report?.date || "",
    integrity: d.report?.integrity || [],
  });
  const [rows, S] = useState<Record<string, string[][]>>(() =>
    Object.fromEntries(
      Object.keys(columns).map((k) => {
        const rows = rowsFor(k, d[k] ?? d.report?.[k]);
        return [k, rows.length || entry.existing
          ? rows
          : listingTemplates[k].map((row) => [...row])];
      }),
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
      vehicle: {
        ...vehicle,
        biddingAmount: biddingAmount ? Number(biddingAmount) : undefined,
        equipment: clean(vehicle.equipment),
      },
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
      <label className={styles.bidField}>
        Branch
        <select
          required
          disabled={entry.existing && !can("transfer")}
          value={vehicle.branchId || "main"}
          onChange={(e) => V({ ...vehicle, branchId: e.target.value })}
        >
          <option value="">Choose a branch</option>
          {user.branches.map((b) => (
            <option key={b.id} disabled={!b.active} value={b.id}>
              {b.name}
            </option>
          ))}
        </select>
      </label>
      <VehicleOptions
        record={vehicle}
        choices={choices}
        update={V}
        stockLocked={
          !can("stock") || (!user.admin && entry.vehicle.status === "Booked")
        }
        admin={user.admin}
        hideShared
      />
      <FieldsForm
        record={Object.fromEntries(
          ["id", "waitlist"].map((k) => [
            k,
            vehicle[k],
          ]),
        )}
        update={(fields) => V({ ...vehicle, ...fields })}
        locked={entry.existing || !!entry.registerVersion}
        disabledKeys={[
          !can("stock") ? "waitlist" : "",
        ]}
      />
      <h2>Listing details</h2>
      <label className={styles.bidField}>
        Opening Prize (₹)
        <input
          type="number"
          min={1}
          step={1}
          max={Number.MAX_SAFE_INTEGER}
          placeholder="Optional"
          disabled={!can("offer")}
          value={biddingAmount}
          onChange={(e) => setBiddingAmount(e.target.value)}
          aria-describedby="bid-hint"
        />
      </label>
      <small id="bid-hint">
        Leave blank to hide the opening prize on car listings.
      </small>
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
  if (!res.ok) {
    const message =
      path === "login" && res.status === 401
        ? "Check your username and password, or select “Forgot credentials?” to reset them."
        : data.message;
    throw Object.assign(new Error(message), { status: res.status });
  }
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
  const [user, setUser] = useState<Account | null>(null);
  const [directory, setDirectory] = useState<DirectoryData | null>(null);
  const [branch, filterBranch] = useState("");
  const can = (grant: string) => !!user?.permissions.includes(grant);
  const [report, setReport] = useState<DashboardData | null>(null);
  const [sales, setSales] = useState<SalesData | null>(null);
  const [choices, C] = useState<Choices | null>(null);
  const [sheet, setSheet] = useState<Sheet | null>(null);
  const [revision, reload] = useState(0);
  const [summary, setSummary] = useState(false);
  const [pending, setPending] = useState(false);
  function listing(row: Row) {
    if (row.published)
      return run(async () => {
        V({ ...(await api("vehicles/" + row.id)), existing: true });
        M("edit");
      });
    const vehicle: Fields = {
      ...vehicleDefaults,
      id: row.id,
      branchId: row.branch,
    };
    for (const k of sharedFields) {
      const v = row.values[k];
      if (v) vehicle[k] = typeof vehicle[k] === "number" ? Number(v) : v;
    }
    V({ vehicle, detail: {}, registerVersion: row.version });
    M("edit");
  }
  async function inventory(showSummary = false) {
    const register = await api("register");
    setSheet(register);
    reload((i) => i + 1);
    setSummary(showSummary);
    const [vehicles, settings] = await Promise.all([
      api("vehicles"),
      api("settings"),
    ]);
    D(vehicles);
    C(settings);
    V(null);
    M("inventory");
  }
  async function dashboard() {
    setReport(await api("dashboard"));
    M("dashboard");
  }
  async function home() {
    const current: Account = await api("session");
    setUser(current);
    filterBranch("");
    Q("");
    F("");
    V(null);
    setSales(null);
    setDirectory(null);
    setReport(null);
    C(current.admin ? await api("settings") : null);
    if (
      ["leads", "bids", "enquiries", "inventory"].some((key) =>
        current.permissions.includes(key),
      )
    )
      await dashboard();
    else M("empty");
  }
  useEffect(() => {
    home().catch((e) => {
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
  const visibleVehicles = data.items.filter(
    (car) =>
      (!branch || branch === (car.branchId || "main")) &&
      (!status || status === car.status) &&
      [car.id, car.make, car.model, car.city]
        .join(" ")
        .toLowerCase()
        .includes(searchTerm),
  );
  const auth = ["login", "recover", "credentials"].includes(mode);
  function navigate(m: string) {
    E("");
    M(m);
  }
  async function account(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fields = Object.fromEntries(new FormData(e.currentTarget));
    if (typeof fields.username === "string")
      fields.username = fields.username.trim();
    await run(async () => {
      await api(mode, "POST", fields);
      if (mode === "login") await home();
      else {
        M("login");
        E("Credentials updated. Sign in with the new password.");
      }
    });
  }
  async function openSection(section: string) {
    if (pending && !confirm("Discard unsaved inventory changes and leave?"))
      return;
    if (pending) setPending(false);
    if (section === "dashboard") return dashboard();
    if (section === "inventory") return inventory();
    if (section === "logout") {
      await api("logout", "POST", {});
      setUser(null);
      return navigate("login");
    }
    if (section === "directory") setDirectory(await api("directory"));
    if (["leads", "bids", "enquiries"].includes(section))
      setSales(await api("sales"));
    navigate(section);
  }
  const staff = !auth && mode !== "loading" && user;
  return (
    <main
      className={staff ? styles.shell + " " + styles.workspace : styles.shell}
    >
      <Head>
        <title>Staff dashboard · NU</title>
      </Head>
      {staff ? (
        <StaffNavigation
          user={staff}
          mode={mode}
          busy={busy}
          onNavigate={(section) => run(() => openSection(section))}
        />
      ) : (
        <header>
          <img src="/assets/images/nu-by-nippon.webp" alt="NU by Nippon" />
          <strong>Staff dashboard</strong>
        </header>
      )}
      <article
        className={
          mode === "inventory" && !summary ? styles.register : undefined
        }
      >
        {error && (
          <p className={styles.notice} role="alert">
            {error}
          </p>
        )}
        {mode === "loading" ? (
          <p>Loading dashboard…</p>
        ) : auth ? (
          <form className={styles.login} key={mode} onSubmit={account}>
            <h1>{mode === "login" ? "Staff sign in" : "Reset credentials"}</h1>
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
                mode === "credentials"
                  ? run(home)
                  : navigate(mode === "login" ? "recover" : "login")
              }
            >
              {mode === "login" ? "Forgot credentials?" : "Back"}
            </button>
          </form>
        ) : mode === "dashboard" && report ? (
          <Dashboard data={report} busy={busy} refresh={() => run(dashboard)} />
        ) : mode === "empty" ? (
          <p>No dashboard sections assigned. Contact your administrator.</p>
        ) : mode === "directory" && user?.admin && directory ? (
          <Directory
            data={directory}
            save={async (section, body) => {
              setDirectory(await api(section, "POST", body));
              setUser(await api("session"));
            }}
          />
        ) : sales &&
          (mode === "leads" || mode === "bids" || mode === "enquiries") ? (
          <Sales
            key={mode}
            section={mode}
            data={sales}
            save={async (body) => {
              await api("sales", "PUT", body);
              setSales(await api("sales"));
            }}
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
            user={user!}
            choices={choices}
            entry={entry}
            busy={busy}
            onCancel={() => navigate("inventory")}
            onSave={(payload) =>
              run(async () => {
                await api(
                  entry.existing ? "vehicles/" + entry.vehicle.id : "vehicles",
                  entry.existing ? "PUT" : "POST",
                  { ...payload, registerVersion: entry.registerVersion },
                );
                await inventory();
              })
            }
          />
        ) : mode === "inventory" && !summary && sheet && user ? (
          <InventorySheet
            key={revision}
            initial={sheet}
            sync={setSheet}
            request={api}
            user={user}
            dirty={setPending}
            listing={listing}
            photos={data.photos}
            listingValue={data.items.reduce((sum, c) => sum + c.price, 0)}
            summary={() => run(() => inventory(true))}
          />
        ) : (
          <>
            <button onClick={() => run(() => inventory())}>
              Back to spreadsheet
            </button>
            <div className={styles.heading}>
              <h1>Vehicle inventory</h1>
              {can("add") && (
                <button
                  className={styles.primary}
                  onClick={() => {
                    V({
                      vehicle: {
                        ...vehicleDefaults,
                        branchId:
                          branch ||
                          user?.branches.find((b) => b.active)?.id ||
                          "",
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
              )}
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
                [
                  "Booked",
                  data.items.filter((c) => c.status === "Booked").length,
                ],
                ["Sold", data.items.filter((c) => c.status === "Sold").length],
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
                aria-label="Filter by branch"
                value={branch}
                onChange={(e) => filterBranch(e.target.value)}
              >
                <option value="">All branches</option>
                {user?.branches.map((b) => (
                  <option key={b.id} value={b.id}>
                    {b.name}
                  </option>
                ))}
              </select>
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
                    <tr>
                      <td colSpan={5} role="status">
                        {data.items.length
                          ? "No vehicles match your search and filters."
                          : "No vehicles in inventory."}
                      </td>
                    </tr>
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
                      <td>
                        {c.city}
                        <small>
                          {
                            user?.branches.find(
                              (b) => b.id === (c.branchId || "main"),
                            )?.name
                          }
                        </small>
                      </td>
                      <td>
                        {money(c.price)}
                        {c.biddingAmount && (
                          <small>Opening Prize {money(c.biddingAmount)}</small>
                        )}
                      </td>
                      <td>{c.status}</td>
                      <td>
                        {can("edit") && (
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
                          </button>
                        )}{" "}
                        {can("remove") && (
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
                        )}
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
