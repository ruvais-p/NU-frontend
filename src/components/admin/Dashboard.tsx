import { useState } from "react";
import { RefreshCw } from "lucide-react";
import styles from "../../styles/admin.module.css";

type Counts = Record<string, number>;
type Person = { id: string; name: string };
type Day = { day: string; staffId: string; branchId: string; counts: Counts };
export type DashboardData = {
  asOf: string;
  dates: string[];
  sales: boolean;
  inventory: boolean;
  trackingSince: string | null;
  daily: Day[];
  staff: Person[];
  branches: Person[];
  stock: Record<string, Counts>;
};
const labels: Record<string, string> = {
  activity: "Total updates",
  crm: "CRM updates",
  contacts: "Contact attempts",
  claims: "Claims",
  followUps: "Follow-ups completed",
  drives: "Test drives completed",
  bookings: "Bookings confirmed",
  sold: "Cars delivered",
  cancelled: "Bookings cancelled",
  inventory: "Inventory updates",
  added: "Vehicles added",
  edited: "Vehicles edited",
  removed: "Vehicles removed",
};
const dateFormat = new Intl.DateTimeFormat("en-IN", {
  day: "numeric",
  month: "short",
  timeZone: "UTC",
});
const date = (iso: string) => dateFormat.format(new Date(iso));
const range = (days: string[]) =>
  date(days[0]) + " – " + date(days[days.length - 1]);
const total = (counts: Counts) =>
  Object.values(counts).reduce((sum, n) => sum + n, 0);
function sum(rows: Day[]) {
  const all: Counts = {};
  for (const { counts } of rows)
    for (const [key, n] of Object.entries(counts))
      all[key] = (all[key] || 0) + n;
  return all;
}
function Change({ current, previous }: { current: number; previous: number }) {
  const delta = current - previous;
  const text = !delta
    ? "No change"
    : !previous
      ? "New"
      : (delta > 0 ? "+" : "") +
        Number(((delta * 100) / previous).toFixed(1)) +
        "%";
  return (
    <span
      className={styles.change}
      title={previous + " in the previous period"}
    >
      {text}
    </span>
  );
}
function Trend({
  days,
  rows,
  metric,
}: {
  days: string[];
  rows: Day[];
  metric: string;
}) {
  const period = days.length / 2;
  const step = period === 90 ? 6 : 1;
  const perDay: Counts = {};
  for (const r of rows)
    perDay[r.day] = (perDay[r.day] || 0) + (r.counts[metric] || 0);
  function bucket(i: number) {
    const span = days.slice(i, i + step);
    return {
      label: step === 1 ? date(span[0]) : range(span),
      value: span.reduce((s, d) => s + (perDay[d] || 0), 0),
    };
  }
  const points = Array.from({ length: period / step }, (_, i) => ({
    now: bucket(period + i * step),
    before: bucket(i * step),
  }));
  const [focus, setFocus] = useState<number | null>(null);
  const max = Math.max(...points.flatMap((p) => [p.now.value, p.before.value]));
  const unit = Math.max(1, Math.ceil(max / 4));
  const peak = unit * 4;
  const active = points[focus ?? points.length - 1];
  const describe = (p: typeof active) =>
    p.now.label +
    " · " +
    p.now.value +
    " vs " +
    p.before.label +
    " · " +
    p.before.value;
  return (
    <section aria-label={labels[metric] + " trend"}>
      <div className={styles.chartHeader}>
        <h2>{labels[metric]}</h2>
        <small>{step === 1 ? "Daily counts" : "6-day totals"} · IST</small>
      </div>
      <div className={styles.legend}>
        <span>{range(days.slice(period))}</span>
        <span>{range(days.slice(0, period))}</span>
      </div>
      <div className={styles.comparison}>
        <strong>{points.reduce((n, p) => n + p.now.value, 0)}</strong> this
        period
        <span>{points.reduce((n, p) => n + p.before.value, 0)} previous</span>
      </div>
      {max === 0 ? (
        <p className={styles.noData}>
          No {labels[metric].toLowerCase()} recorded in either period.
        </p>
      ) : (
        <>
          <div className={styles.plot} onMouseLeave={() => setFocus(null)}>
            {[0, 1, 2, 3, 4].map((n) => (
              <div
                className={styles.gridline}
                key={n}
                style={{ bottom: n * 25 + "%" }}
              >
                <span>{unit * n}</span>
              </div>
            ))}
            {points.map((p, i) => (
              <button
                key={i}
                type="button"
                className={styles.column}
                aria-label={describe(p)}
                data-active={i === focus}
                onFocus={() => setFocus(i)}
                onBlur={() => setFocus(null)}
                onMouseEnter={() => setFocus(i)}
                onClick={() => setFocus(i)}
              >
                <span style={{ height: (p.before.value / peak) * 100 + "%" }} />
                <span style={{ height: (p.now.value / peak) * 100 + "%" }} />
              </button>
            ))}
          </div>
          <div className={styles.axis}>
            {[0, 1, 2, 3].map((n) => (
              <span key={n}>
                {date(days[period + Math.round(((period - 1) * n) / 3)])}
              </span>
            ))}
          </div>
          <div className={styles.readout}>{describe(active)}</div>
        </>
      )}
    </section>
  );
}

export function Dashboard({
  data,
  refresh,
  busy,
}: {
  data: DashboardData;
  refresh: () => void;
  busy: boolean;
}) {
  const [period, setPeriod] = useState(7),
    [branch, setBranch] = useState(""),
    [staff, setStaff] = useState(""),
    [metric, setMetric] = useState("activity");
  const admin = data.staff.length > 0;
  const dates = data.dates.slice(-period * 2);
  const rows = data.daily.filter(
    (r) => (!branch || branch === r.branchId) && r.day >= dates[0],
  );
  const selected = rows.filter((r) => !staff || r.staffId === staff);
  const current = sum(selected.filter((r) => r.day >= dates[period]));
  const prior = sum(selected.filter((r) => r.day < dates[period]));
  const headline = data.sales
    ? ["activity", "contacts", "bookings", "sold"]
    : data.trackingSince
      ? ["activity", "added", "edited", "removed"]
      : [];
  const breakdown = [
    ...(data.sales
      ? [
          "crm",
          "claims",
          "contacts",
          "followUps",
          "drives",
          "bookings",
          "cancelled",
          "sold",
        ]
      : []),
    ...(data.trackingSince ? ["inventory", "added", "edited", "removed"] : []),
  ];
  const stock: Counts = {};
  for (const [id, counts] of Object.entries(data.stock)) {
    if (branch && branch !== id) continue;
    for (const [label, n] of Object.entries(counts))
      stock[label] = (stock[label] || 0) + n;
  }
  const members = data.staff
    .map((s) => {
      const own = rows.filter((r) => r.staffId === s.id);
      return {
        ...s,
        current: sum(own.filter((r) => r.day >= dates[period]))[metric] || 0,
        previous: sum(own.filter((r) => r.day < dates[period]))[metric] || 0,
      };
    })
    .sort((a, b) => b.current - a.current);
  const tracking = data.trackingSince
    ? new Date(data.trackingSince).toLocaleDateString("en-IN", {
        day: "numeric",
        month: "short",
        year: "numeric",
        timeZone: "Asia/Kolkata",
      })
    : null;
  return (
    <div className={styles.dashboard}>
      <div className={styles.head}>
        <h1>{admin ? "Team performance" : "My performance"}</h1>
        <div className={styles.dashboardFilters}>
          {data.branches.length > 1 && (
            <select
              aria-label="Dashboard branch"
              value={branch}
              onChange={(e) => setBranch(e.target.value)}
            >
              <option value="">All branches</option>
              {data.branches.map((b) => (
                <option key={b.id} value={b.id}>
                  {b.name}
                </option>
              ))}
            </select>
          )}
          {admin && (
            <select
              aria-label="Staff member"
              value={staff}
              onChange={(e) => setStaff(e.target.value)}
            >
              <option value="">All staff</option>
              {data.staff.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name}
                </option>
              ))}
            </select>
          )}
          {headline.length > 0 && (
            <select
              aria-label="Reporting period"
              value={period}
              onChange={(e) => setPeriod(Number(e.target.value))}
            >
              {[7, 30, 90].map((n) => (
                <option key={n} value={n}>
                  Last {n} days
                </option>
              ))}
            </select>
          )}
          <button
            type="button"
            disabled={busy}
            onClick={refresh}
            aria-label="Refresh dashboard"
            title="Refresh dashboard"
          >
            <RefreshCw size={16} />
          </button>
        </div>
      </div>
      {headline.length > 0 && (
        <p className={styles.subtitle}>
          Compared with the previous {period} days · Includes today through{" "}
          {new Date(data.asOf).toLocaleTimeString("en-IN", {
            hour: "numeric",
            minute: "2-digit",
            timeZone: "Asia/Kolkata",
          })}{" "}
          IST
        </p>
      )}
      {headline.length > 0 && (
        <>
          <div className={styles.dashboardMetrics}>
            {headline.map((key) => (
              <button
                key={key}
                aria-pressed={metric === key}
                onClick={() => setMetric(key)}
              >
                {labels[key]}
                <span>
                  <strong>{current[key] || 0}</strong>
                  <Change
                    current={current[key] || 0}
                    previous={prior[key] || 0}
                  />
                </span>
              </button>
            ))}
          </div>
          <div className={styles.charts}>
            <Trend
              key={[metric, period, branch, staff].join("/")}
              days={dates}
              rows={selected}
              metric={metric}
            />
            <section className={styles.breakdown}>
              <h2>Activity breakdown</h2>
              {breakdown.map((key) => (
                <button
                  type="button"
                  key={key}
                  aria-pressed={metric === key}
                  onClick={() => setMetric(key)}
                >
                  <span>{labels[key]}</span>
                  <strong>{current[key] || 0}</strong>
                  <span className={styles.track}>
                    <span
                      style={{
                        width:
                          ((current[key] || 0) /
                            Math.max(1, current.activity || 0)) *
                            100 +
                          "%",
                      }}
                    />
                  </span>
                </button>
              ))}
            </section>
          </div>
          <p className={styles.subtitle}>
            Each saved action counts once. A single update can include several
            outcomes.
            {tracking && " Inventory edits tracked since " + tracking + "."}
          </p>
        </>
      )}
      <div className={styles.lower}>
        {admin && (
          <section>
            <h2>Staff comparison</h2>
            <small>
              {labels[metric]} · All staff for the selected branches
            </small>
            <div className={styles.tableWrap}>
              <table>
                <thead>
                  <tr>
                    <th>Staff member</th>
                    <th>Current</th>
                    <th>Previous</th>
                    <th>Change</th>
                  </tr>
                </thead>
                <tbody>
                  {members.map((s) => (
                    <tr key={s.id}>
                      <td>
                        <button
                          aria-pressed={s.id === staff}
                          onClick={() => setStaff(staff === s.id ? "" : s.id)}
                        >
                          {s.name}
                        </button>
                      </td>
                      <td>{s.current}</td>
                      <td>{s.previous}</td>
                      <td>
                        <Change current={s.current} previous={s.previous} />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        )}
        {data.inventory && (
          <section>
            <h2>Current inventory</h2>
            <small>
              {total(stock)} vehicles · Branch snapshot across all staff
            </small>
            <div className={styles.stock}>
              {["In stock", "Booked", "Sold", "Upcoming", "Waitlist open"].map(
                (label) => (
                  <div key={label}>
                    <span>{label}</span>
                    <span className={styles.track}>
                      <span
                        style={{
                          width:
                            ((stock[label] || 0) / Math.max(1, total(stock))) *
                              100 +
                            "%",
                        }}
                      />
                    </span>
                    <strong>{stock[label] || 0}</strong>
                  </div>
                ),
              )}
            </div>
          </section>
        )}
      </div>
    </div>
  );
}
