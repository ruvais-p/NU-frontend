import { useEffect, useState } from "react";
import { ChevronRight, Search } from "lucide-react";
import { money } from "../../catalogue/api";
import styles from "../../styles/admin.module.css";
import { SalesPanel } from "./SalesPanel";

import {
  dateTime,
  responseTime,
  type SalesData,
  type SalesRow,
  type SaveSales,
} from "./salesModel";

function today(value: string, now: number) {
  return (
    value && new Date(value).toDateString() === new Date(now).toDateString()
  );
}
function pending(row: SalesRow) {
  return ["Pending", "Rescheduled"].includes(row.details.followStatus);
}
function overdue(row: SalesRow, now: number) {
  return pending(row) && Date.parse(row.details.followAt) < now;
}
const sections = { leads: "Leads", bids: "Bidding", enquiries: "Enquiries" };
function category(row: SalesRow) {
  return row.kind === "Lead"
    ? "leads"
    : row.kind === "Bid"
      ? "bids"
      : "enquiries";
}
export function Sales({
  section,
  data,
  save,
}: {
  section: keyof typeof sections;
  data: SalesData;
  save: SaveSales;
}) {
  const can = (key: string) => data.user.permissions.includes(key);
  const active = data.user.branches.filter((b) => b.active);
  const [branch, setBranch] = useState("");
  const [claimBranch, selectBranch] = useState(active[0]?.id || "");
  const [pendingClaim, setPending] = useState(false),
    [error, setError] = useState("");
  async function claim(row: SalesRow) {
    setPending(true);
    setError("");
    setNotice("");
    try {
      await save({
        id: row.id,
        revision: row.revision,
        action: "claim",
        branchId: row.branchId || claimBranch,
      });
      setQueue("Mine");
      setBranch("");
      setOwner("");
      setQuery("");
      setNotice("Assigned to you. Open Manage to continue.");
    } catch (e) {
      setError(e instanceof Error ? e.message : "Unable to take this record.");
    } finally {
      setPending(false);
    }
  }
  const [query, setQuery] = useState(""),
    [kind, setKind] = useState(""),
    [owner, setOwner] = useState(""),
    [stage, setStage] = useState(""),
    [queue, setQueue] = useState("All"),
    [selected, select] = useState<SalesRow | null>(null),
    [notice, setNotice] = useState(""),
    [now, setNow] = useState(Date.now);
  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 30000);
    return () => clearInterval(timer);
  }, []);
  const rows = data.items.filter((row) => category(row) === section);
  const stages =
    section === "leads"
      ? (data.fields.Lead.stage as string[])
      : [...new Set(rows.map((row) => row.details.stage))].sort();
  const owners = [
    ...new Set(rows.map((row) => row.details.owner).filter(Boolean)),
  ].sort();
  const queues: Record<string, (row: SalesRow) => boolean> = {
    All: () => true,
    Mine: (r) => r.mine,
    Unassigned: (r) => !r.ownerId,
    Booked: (r) => r.details.bookingState === "Booked",
    ...(section !== "leads" && {
      "Awaiting response": (r: SalesRow) => !r.response,
    }),
    "Due today": (r) => pending(r) && !!today(r.details.followAt, now),
    Overdue: (r) => overdue(r, now),
    "Drives today": (r) =>
      ["Scheduled", "Rescheduled"].includes(r.details.driveStatus) &&
      !!today(r.details.driveAt, now),
  };
  const search = query.toLowerCase().replace(/[+\s()-]/g, "");
  const filtered = rows.filter(
    (row) =>
      queues[queue](row) &&
      (!branch || branch === row.branchId) &&
      (!kind || kind === row.kind) &&
      (!owner || row.details.owner === owner) &&
      (!stage || stage === row.details.stage) &&
      [
        row.name,
        row.phone,
        row.vehicleId,
        row.vehicleTitle,
        row.details.owner,
      ].some((value) =>
        value
          ?.toLowerCase()
          .replace(/[+\s()-]/g, "")
          .includes(search),
      ),
  );
  const open = (row: SalesRow) => {
    setError("");
    setNotice("");
    select(row);
  };
  return (
    <>
      <h1>{sections[section]}</h1>
      <div className={styles.queues} aria-label="Sales queues">
        {Object.entries(queues).map(([name, match]) => (
          <button
            key={name}
            aria-pressed={name === queue}
            onClick={() => setQueue(name)}
          >
            {name} <strong>{rows.filter(match).length}</strong>
          </button>
        ))}
      </div>
      <div className={styles.filters}>
        <div>
          <Search size={16} aria-hidden />
          <input
            type="search"
            aria-label={"Search " + sections[section]}
            value={query}
            placeholder={
              section === "leads"
                ? "Search name or phone"
                : "Search name, phone, car or stock ID"
            }
            onChange={(e) => setQuery(e.target.value)}
          />
        </div>
        {section === "enquiries" && (
          <select
            aria-label="Filter by request type"
            value={kind}
            onChange={(e) => setKind(e.target.value)}
          >
            <option value="">All requests</option>
            {["Booking", "Test drive", "Loan eligibility"].map((k) => (
              <option key={k}>{k}</option>
            ))}
          </select>
        )}
        {data.user.branches.length > 1 && (
          <select
            aria-label="Filter sales by branch"
            value={branch}
            onChange={(e) => setBranch(e.target.value)}
          >
            <option value="">All branches</option>
            {data.user.branches.map((b) => (
              <option key={b.id} value={b.id}>
                {b.name}
              </option>
            ))}
          </select>
        )}
        <select
          aria-label="Filter by owner"
          value={owner}
          onChange={(e) => setOwner(e.target.value)}
        >
          <option value="">All owners</option>
          {[...new Set([...owners, owner].filter(Boolean))].map((o) => (
            <option key={o}>{o}</option>
          ))}
        </select>
        <select
          aria-label="Filter by stage"
          value={stage}
          onChange={(e) => setStage(e.target.value)}
        >
          <option value="">All stages</option>
          {[...new Set([...stages, stage].filter(Boolean))].map((s) => (
            <option key={s} value={s}>
              {s} ({rows.filter((r) => r.details.stage === s).length})
            </option>
          ))}
        </select>
      </div>
      {section === "leads" && can("claim") && active.length > 1 && (
        <label className={styles.bidField}>
          Claim central leads for
          <select
            value={claimBranch}
            onChange={(e) => selectBranch(e.target.value)}
          >
            {active.map((b) => (
              <option key={b.id} value={b.id}>
                {b.name}
              </option>
            ))}
          </select>
        </label>
      )}
      {error && (
        <p role="alert" className={styles.notice}>
          {error}
        </p>
      )}
      {notice && (
        <p role="status" className={styles.saved}>
          {notice}
        </p>
      )}
      {filtered.length ? (
        <div className={styles.scroll}>
          <table className={styles.salesTable}>
            <thead>
              <tr>
                <th>Customer</th>
                <th>
                  {section === "leads" ? "Verification" : "Vehicle & request"}
                </th>
                <th>Stage & owner</th>
                <th>First response</th>
                <th>Next action</th>
                <th aria-label="Actions" />
              </tr>
            </thead>
            <tbody>
              {filtered.map((row) => {
                const d = row.details;
                const late = overdue(row, now);
                const drive = ["Scheduled", "Rescheduled"].includes(
                  d.driveStatus,
                );
                return (
                  <tr key={row.id} className={row.ownerId ? undefined : styles.unassigned}>
                    <td>
                      {row.name && (
                        <button
                          className={styles.customer}
                          onClick={() => open(row)}
                        >
                          {row.name}
                        </button>
                      )}
                      <small>
                        {row.masked ? (
                          row.phone
                        ) : (
                          <a href={"tel:" + row.phone}>{row.phone}</a>
                        )}
                      </small>
                      {!row.verified && <small>Unverified</small>}
                      {d.priority === "High" && (
                        <small className={styles.urgent}>High priority</small>
                      )}
                    </td>
                    <td>
                      {row.kind === "Lead" ? (
                        <>
                          <small>First {dateTime(row.firstVerifiedAt)}</small>
                          <small>Last {dateTime(row.lastVerifiedAt)}</small>
                        </>
                      ) : (
                        <>
                          {row.removed ? (
                            row.vehicleTitle
                          ) : (
                            <a
                              href={
                                "/cars/" + encodeURIComponent(row.vehicleId!)
                              }
                              target="_blank"
                              rel="noreferrer"
                            >
                              {row.vehicleTitle}
                            </a>
                          )}
                          <small>
                            {row.vehicleId}
                            {row.removed ? " · Listing removed" : ""}
                          </small>
                          <small>
                            {row.amount ? money(row.amount) : row.kind} ·{" "}
                            {dateTime(row.createdAt)}
                          </small>
                        </>
                      )}
                    </td>
                    <td>
                      {d.stage}
                      <small>{row.ownerId ? d.owner : "Unassigned"}</small>
                      <small>
                        {data.user.branches.find((b) => b.id === row.branchId)
                          ?.name || "Central pool"}
                      </small>
                      {d.bookingState && (
                        <small>
                          {d.bookingState} · {d.stockId}
                        </small>
                      )}
                      {d.temperature && <small>{d.temperature}</small>}
                      {d.driveStatus && !drive && (
                        <small>Test drive · {d.driveStatus}</small>
                      )}
                    </td>
                    <td>
                      {row.response?.actor}
                      <small>{responseTime(row)}</small>
                    </td>
                    <td>
                      {pending(row) ? (
                        <>
                          {d.nextAction}
                          <small className={late ? styles.urgent : ""}>
                            {late ? "Overdue · " : ""}
                            {dateTime(d.followAt)}
                          </small>
                        </>
                      ) : (
                        !drive && (
                          <small>{d.followStatus || "None scheduled"}</small>
                        )
                      )}
                      {drive && (
                        <small>Test drive · {dateTime(d.driveAt)}</small>
                      )}
                    </td>
                    <td>
                      {!row.ownerId && can("claim") && can("pool") && (
                        <button
                          className={styles.primary}
                          disabled={pendingClaim}
                          onClick={() => claim(row)}
                        >
                          Take lead
                        </button>
                      )}
                      {!row.masked && (
                        <button
                          className={styles.manage}
                          aria-label={"Manage " + (row.name || row.phone)}
                          onClick={() => open(row)}
                        >
                          Manage <ChevronRight size={15} />
                        </button>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      ) : (
        <p role="status">
          {rows.length
            ? "No records match these filters."
            : "No " + sections[section].toLowerCase() + " records yet."}
        </p>
      )}
      {selected && (
        <SalesPanel
          key={selected.id}
          row={selected}
          data={data}
          open={open}
          close={() => select(null)}
          save={async (body) => {
            await save(body);
            setNow(Date.now());
            setNotice(
              body.action === "release"
                ? "Released to the unassigned queue."
                : "Saved changes for " +
                    (selected.name || selected.phone) +
                    ".",
            );
            select(null);
          }}
        />
      )}
    </>
  );
}
