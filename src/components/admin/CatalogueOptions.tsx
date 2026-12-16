import { useState } from "react";
import styles from "../../styles/admin.module.css";
export type Choices = {
  models: Record<string, string[]>;
  transmissions: Record<string, string[]>;
} & Record<string, any>;
const categories: Record<string, string> = {
  topBrands: "Top brands",
  otherBrands: "Other brands",
  models: "Models by brand",
  fuel: "Fuel type",
  bodyType: "Body type",
  color: "Colour",
  safety: "Safety",
  feature: "Features",
  seats: "Seats",
  rto: "RTO",
  owner: "Owner",
  families: "Transmission families",
  transmissions: "Gearboxes by transmission",
  city: "City",
};
export function Settings({
  choices,
  save,
  busy,
}: {
  choices: Choices;
  save: (change: Record<string, string>) => Promise<boolean>;
  busy: boolean;
}) {
  const [group, G] = useState("topBrands"),
    [parent, P] = useState(""),
    [selected, S] = useState(""),
    [name, N] = useState(""),
    [adding, A] = useState(false),
    [message, M] = useState("");
  const nested = group === "models" || group === "transmissions";
  const parents = nested ? Object.keys(choices[group]) : [];
  const activeParent = parents.includes(parent) ? parent : parents[0] || "";
  const list: string[] = nested
    ? choices[group][activeParent] || []
    : group === "families"
      ? Object.keys(choices.transmissions)
      : choices[group];
  const current = list.includes(selected) ? selected : list[0] || "";
  function reset() {
    S("");
    N("");
    A(false);
    M("");
  }
  async function apply(action: string) {
    if (
      action === "remove" &&
      !confirm("Remove " + current + " from " + categories[group] + "?")
    )
      return;
    const ok = await save({
      group,
      parent: activeParent,
      action,
      oldValue: action === "add" ? "" : current,
      value: name,
    });
    if (ok) {
      reset();
      if (action !== "remove") S(name.trim());
      M("Saved.");
    }
  }
  return (
    <>
      <h1>Catalogue settings</h1>
      <p>
        Manage the choices available in the vehicle editor and catalogue
        filters.
      </p>
      <div className={styles.settings}>
        <div>
          <label>
            Category
            <select
              value={group}
              onChange={(e) => {
                G(e.target.value);
                P("");
                reset();
              }}
            >
              {Object.entries(categories).map(([v, l]) => (
                <option key={v} value={v}>
                  {l}
                </option>
              ))}
            </select>
          </label>
          {nested && (
            <label>
              {group === "models" ? "Brand" : "Transmission family"}
              <select
                value={activeParent}
                onChange={(e) => {
                  P(e.target.value);
                  reset();
                }}
              >
                {parents.map((v) => (
                  <option key={v}>{v}</option>
                ))}
              </select>
            </label>
          )}
        </div>
        <section>
          <h2>{categories[group]}</h2>
          <label>
            Existing option
            <select
              value={current}
              disabled={!list.length}
              onChange={(e) => {
                S(e.target.value);
                N("");
                A(false);
                M("");
              }}
            >
              {!list.length && <option>No options yet</option>}
              {list.map((v) => (
                <option key={v}>{v}</option>
              ))}
            </select>
          </label>
          <button
            onClick={() => {
              A(true);
              N("");
              M("");
            }}
          >
            + New option
          </button>
          {current && (
            <button disabled={busy} onClick={() => apply("remove")}>
              Remove selected
            </button>
          )}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              apply(adding || !current ? "add" : "rename");
            }}
          >
            <label>
              {adding || !current ? "New option name" : "Rename " + current}
              <input
                value={name}
                required
                onChange={(e) => N(e.target.value)}
              />
            </label>
            <button
              className={styles.primary}
              disabled={busy || !name.trim() || (nested && !activeParent)}
            >
              Save option
            </button>
          </form>
          <p role="status">{message}</p>
        </section>
      </div>
    </>
  );
}
export function VehicleOptions({
  stockLocked = false,
  admin = false,
  hideShared = false,
  record: r,
  choices: s,
  update,
}: {
  stockLocked?: boolean;
  admin?: boolean;
  hideShared?: boolean;
  record: Record<string, any>;
  choices: Choices;
  update: (v: Record<string, any>) => void;
}) {
  function select(
    key: string,
    title: string,
    values: string[],
    parent?: string,
  ) {
    const current = String(r[key] ?? "");
    const numeric = key === "owner" || key === "seats";
    const selected =
      key === "seats"
        ? values.find((v) => !v.includes("+") && parseInt(v) === r.seats) ||
          values
            .filter((v) => v.includes("+") && r.seats >= parseInt(v))
            .sort((a, b) => parseInt(b) - parseInt(a))[0]
        : numeric
          ? values.find((v) => parseInt(v) === r.owner)
          : current;
    const grouped = key === "make";
    const opt = (v: string) => <option key={v}>{v}</option>;
    return (
      <label key={key}>
        {title}
        <select
          required
          disabled={key === "status" && stockLocked}
          value={selected || current}
          onChange={(e) =>
            update({
              ...r,
              [key]: numeric ? parseInt(e.target.value) : e.target.value,
              ...(parent ? { [parent]: "" } : {}),
            })
          }
        >
          <option value="">Select {title.toLowerCase()}</option>
          {current && !values.includes(selected || current) && opt(current)}
          {grouped ? (
            <>
              <optgroup label="Top brands">{s.topBrands.map(opt)}</optgroup>
              <optgroup label="Other brands">{s.otherBrands.map(opt)}</optgroup>
            </>
          ) : (
            values.map(opt)
          )}
        </select>
      </label>
    );
  }
  const picks = (title: string, items: string[]) => (
    <details className={styles.pick}>
      <summary>
        {title}{" "}
        <span>
          {items.filter((v) => r.equipment.includes(v)).length} selected
        </span>
      </summary>
      {items.map((item) => (
        <label key={item}>
          <input
            type="checkbox"
            checked={r.equipment.includes(item)}
            onChange={(e) =>
              update({
                ...r,
                equipment: e.target.checked
                  ? [...r.equipment, item]
                  : r.equipment.filter((v: string) => v !== item),
              })
            }
          />
          {item}
        </label>
      ))}
    </details>
  );
  const legacy = r.equipment.filter(
    (v: string) => !s.safety.includes(v) && !s.feature.includes(v),
  );
  const threshold = s.seats
    .filter((v: string) => v.includes("+") && r.seats >= parseInt(v))
    .sort((a: string, b: string) => parseInt(b) - parseInt(a))[0];
  return (
    <>
      <div className={styles.grid}>
        {!hideShared && select("make", "Brand", [...s.topBrands, ...s.otherBrands], "model")}
        {!hideShared && select("model", "Model", s.models[r.make] || [])}
        {select("bodyType", "Body type", s.bodyType)}
        {!hideShared && select("fuel", "Fuel type", s.fuel)}
        {select("color", "Colour", s.color)}
        {select("family", "Transmission", Object.keys(s.transmissions), "gear")}
        {select("gear", "Gearbox", s.transmissions[r.family] || [])}
        {!hideShared && select("seats", "Seats", s.seats)}
        {!hideShared && threshold &&
          !s.seats.some(
            (v: string) => !v.includes("+") && parseInt(v) === r.seats,
          ) && (
            <label>
              Exact seat count
              <input
                required
                type="number"
                min={parseInt(threshold)}
                value={r.seats}
                onChange={(e) =>
                  update({ ...r, seats: Number(e.target.value) })
                }
              />
            </label>
          )}
        {!hideShared && select("owner", "Owner", s.owner)}
        {select("rto", "RTO", s.rto)}
        {select("city", "City", s.city)}
        {select(
          "status",
          "Availability",
          s.availability.filter((v: string) => admin || v !== "Booked"),
        )}
      </div>
      <div className={styles.equipment}>
        {picks("Safety", s.safety)}
        {picks("Features", s.feature)}
        {legacy.length > 0 && picks("Other fitted equipment", legacy)}
      </div>
    </>
  );
}
