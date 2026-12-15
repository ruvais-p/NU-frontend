import { useState, type FormEvent } from "react";
import styles from "../../styles/admin.module.css";

export type Branch = {
  id: string;
  name: string;
  active: boolean;
  code: string;
  city?: string;
};
export type Account = {
  id: string;
  name: string;
  admin: boolean;
  role: string;
  permissions: string[];
  branches: Branch[];
};
type Role = { id: string; name: string; permissions: string[] };
type Staff = {
  id: string;
  name: string;
  username: string;
  active: boolean;
  roleId: string;
  branches: string[];
};
export type DirectoryData = {
  roles: Role[];
  branches: Branch[];
  staff: Staff[];
  grants: Record<string, string>;
};
const sections = {
  staff: "Staff members",
  roles: "Roles & permissions",
  branches: "Branches",
};
type Section = keyof typeof sections;
const nouns = { staff: "staff member", roles: "role", branches: "branch" };
const groups = [
  [
    "Sales access",
    "leads",
    "bids",
    "enquiries",
    "pool",
    "claim",
    "release",
    "team",
    "assign",
  ],
  [
    "Sales activities",
    "editSales",
    "contact",
    "follow",
    "drive",
    "approve",
    "book",
    "cancel",
    "deliver",
  ],
  [
    "Vehicles",
    "inventory",
    "registerContacts",
    "registerFinance",
    "add",
    "edit",
    "price",
    "offer",
    "stock",
    "transfer",
    "remove",
  ],
  ["Branch access", "allBranches"],
];

export function Directory({
  data,
  save,
}: {
  data: DirectoryData;
  save: (section: Section, body: Record<string, unknown>) => Promise<void>;
}) {
  const [section, choose] = useState<Section>("staff");
  const [draft, set] = useState<Record<string, any> | null>(null);
  const [busy, working] = useState(false);
  const [error, fail] = useState(""),
    [notice, notify] = useState("");
  function edit(value: Record<string, any> | null) {
    fail("");
    notify("");
    set(value);
  }
  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    const body: Record<string, unknown> = Object.fromEntries(form);
    if (draft?.id) body.id = draft.id;
    if (section === "roles") body.permissions = form.getAll("permissions");
    else body.active = form.has("active");
    if (section === "staff") body.branches = form.getAll("branches");
    working(true);
    try {
      await save(section, body);
      edit(null);
      notify("Saved " + body.name + ".");
    } catch (e) {
      fail(e instanceof Error ? e.message : "Unable to save.");
    } finally {
      working(false);
    }
  }
  function input(key: string, label: string, required = false, type = "text") {
    return (
      <label key={key}>
        {label}
        <input
          type={type}
          name={key}
          required={required}
          autoComplete={type === "password" ? "new-password" : "off"}
          minLength={type === "password" ? 12 : undefined}
          maxLength={180}
          defaultValue={draft?.[key] ?? ""}
        />
      </label>
    );
  }
  return (
    <>
      <div className={styles.heading}>
        <h1>
          {draft
            ? (draft.id ? "Edit " : "Add ") + nouns[section]
            : "Team & branches"}
        </h1>
        {!draft && (
          <button className={styles.primary} onClick={() => edit({})}>
            + Add {nouns[section]}
          </button>
        )}
      </div>
      {!draft ? (
        <>
          <div className={styles.queues}>
            {(Object.keys(sections) as Section[]).map((k) => (
              <button
                key={k}
                aria-pressed={section === k}
                onClick={() => {
                  choose(k);
                  notify("");
                }}
              >
                {sections[k]} <strong>{data[k].length}</strong>
              </button>
            ))}
          </div>
          {notice && (
            <p className={styles.saved} role="status">
              {notice}
            </p>
          )}
          {section === "roles" && (
            <div className={styles.directoryRow}>
              <strong>Admin</strong>
              <span>Full dashboard and all branches</span>
              <small>Protected</small>
            </div>
          )}
          {data[section].map((row) => (
            <div key={row.id} className={styles.directoryRow}>
              <div>
                <strong>{row.name}</strong>
                <small>
                  {"username" in row
                    ? row.username
                    : "code" in row
                      ? row.code
                      : ""}
                </small>
              </div>
              {"roleId" in row ? (
                <div>
                  {data.roles.find((r) => r.id === row.roleId)?.name}
                  <small>
                    {data.roles
                      .find((r) => r.id === row.roleId)
                      ?.permissions.includes("allBranches")
                      ? "All active branches"
                      : data.branches
                          .filter((b) => row.branches.includes(b.id))
                          .map((b) => b.name)
                          .join(", ")}
                  </small>
                </div>
              ) : "permissions" in row ? (
                <span>
                  {row.permissions.length} permissions ·{" "}
                  {data.staff.filter((s) => s.roleId === row.id).length} staff
                </span>
              ) : (
                <span>
                  {row.city} {row.city && "· "}
                  {
                    data.staff.filter((s) => s.branches.includes(row.id)).length
                  }{" "}
                  assigned
                </span>
              )}
              <div>
                {"active" in row && (
                  <small>{row.active ? "Active" : "Inactive"}</small>
                )}
                <button onClick={() => edit(row)}>Edit</button>
              </div>
            </div>
          ))}
          {!data[section].length && (
            <p className={styles.saved}>
              No {sections[section].toLowerCase()} yet.
            </p>
          )}
        </>
      ) : (
        <form onSubmit={submit} className={styles.directoryForm}>
          <div className={styles.grid}>
            {input(
              "name",
              section === "staff"
                ? "Full name"
                : section === "roles"
                  ? "Role name"
                  : "Branch name",
              true,
            )}
            {section === "staff" && (
              <>
                {input("employeeId", "Employee ID")}
                {input("username", "Username", true)}
                {input(
                  "password",
                  draft.id
                    ? "Reset password (optional, 12+ characters)"
                    : "Password (12+ characters)",
                  !draft.id,
                  "password",
                )}
                {input("email", "Email", false, "email")}
                {input("phone", "Mobile number", false, "tel")}
                <label>
                  Role
                  <select
                    name="roleId"
                    required
                    defaultValue={draft.roleId || ""}
                  >
                    <option value="">Select a role</option>
                    {data.roles.map((r) => (
                      <option key={r.id} value={r.id}>
                        {r.name}
                      </option>
                    ))}
                  </select>
                </label>
              </>
            )}
            {section === "branches" && (
              <>
                {input("code", "Branch code", true)}
                {input("address", "Address")}
                {input("city", "City")}
                {input("district", "District")}
                {input("pin", "PIN code")}
                {input("phone", "Phone", false, "tel")}
                {input("email", "Email", false, "email")}
                {input("manager", "Branch manager")}
                {input("hours", "Opening hours")}
                {input("map", "Map link", false, "url")}
              </>
            )}
          </div>
          {section !== "roles" && (
            <label>
              <input
                type="checkbox"
                name="active"
                defaultChecked={draft.active !== false}
              />
              Active
            </label>
          )}
          {section === "staff" && (
            <>
              <h2>Branch assignments</h2>
              <div className={styles.grants}>
                {data.branches.map((b) => (
                  <label key={b.id}>
                    <input
                      name="branches"
                      value={b.id}
                      type="checkbox"
                      defaultChecked={draft.branches?.includes(b.id)}
                    />
                    {b.name}
                    {!b.active && " (inactive)"}
                  </label>
                ))}
              </div>
            </>
          )}
          {section === "roles" && (
            <>
              <p>
                Changes apply to everyone in this role. Enable a section before
                granting actions within it.
              </p>
              {groups.map(([title, ...keys]) => (
                <fieldset key={title}>
                  <legend>{title}</legend>
                  <div className={styles.grants}>
                    {keys.map((k) => (
                      <label key={k}>
                        <input
                          type="checkbox"
                          name="permissions"
                          value={k}
                          defaultChecked={draft.permissions?.includes(k)}
                        />
                        {data.grants[k]}
                      </label>
                    ))}
                  </div>
                </fieldset>
              ))}
            </>
          )}
          <div className={styles.formActions}>
            {error && (
              <p role="alert" className={styles.notice}>
                {error}
              </p>
            )}
            <button className={styles.primary} disabled={busy}>
              Save {nouns[section]}
            </button>{" "}
            <button type="button" disabled={busy} onClick={() => edit(null)}>
              Cancel
            </button>
          </div>
        </form>
      )}
    </>
  );
}
