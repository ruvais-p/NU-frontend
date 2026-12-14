import { useState } from "react";
import styles from "../../styles/admin.module.css";

type Lead = {
  phone: string;
  status: string;
  firstVerifiedAt: string | null;
  lastVerifiedAt: string | null;
};
export type LeadPipeline = { items: Lead[]; stages: string[] };
const dateTime = new Intl.DateTimeFormat("en-IN", {
  dateStyle: "medium",
  timeStyle: "short",
});
function verifiedDate(value: string | null) {
  return value ? (
    <time dateTime={value}>{dateTime.format(new Date(value))}</time>
  ) : (
    "Not recorded"
  );
}

export function Leads({
  pipeline,
  busy,
  update,
}: {
  pipeline: LeadPipeline;
  busy: boolean;
  update: (phone: string, status: string) => void;
}) {
  const [search, setSearch] = useState(""),
    [stage, setStage] = useState("");
  const digits = search.replace(/[+\s()-]/g, "");
  const rows = pipeline.items.filter(
    (lead) => (!stage || lead.status === stage) && lead.phone.includes(digits),
  );
  return (
    <>
      <h1>Leads</h1>
      <dl className={styles.metrics}>
        {pipeline.stages.map((status) => (
          <div key={status}>
            <dt>{status}</dt>
            <dd>
              {pipeline.items.filter((lead) => lead.status === status).length}
            </dd>
          </div>
        ))}
      </dl>
      <div className={styles.tools}>
        <input
          type="search"
          aria-label="Search leads by phone"
          placeholder="Search by phone number"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <select
          aria-label="Filter leads by stage"
          value={stage}
          onChange={(e) => setStage(e.target.value)}
        >
          <option value="">All stages</option>
          {pipeline.stages.map((s) => (
            <option key={s}>{s}</option>
          ))}
        </select>
      </div>
      <div className={styles.scroll}>
        <table>
          <thead>
            <tr>
              <th>Verified phone</th>
              <th>First verified</th>
              <th>Last verified</th>
              <th>Pipeline stage</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((lead) => (
              <tr key={lead.phone}>
                <td>
                  <a href={"tel:" + lead.phone}>
                    {lead.phone.slice(0, 3)} {lead.phone.slice(3)}
                  </a>
                </td>
                <td>{verifiedDate(lead.firstVerifiedAt)}</td>
                <td>{verifiedDate(lead.lastVerifiedAt)}</td>
                <td>
                  <select
                    aria-label={"Pipeline stage for " + lead.phone}
                    disabled={busy}
                    value={lead.status}
                    onChange={(e) => update(lead.phone, e.target.value)}
                  >
                    {pipeline.stages.map((s) => (
                      <option key={s}>{s}</option>
                    ))}
                  </select>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {!rows.length && (
        <p>
          {pipeline.items.length
            ? "No leads match these filters."
            : "Leads appear here when a customer verifies their phone number."}
        </p>
      )}
    </>
  );
}
