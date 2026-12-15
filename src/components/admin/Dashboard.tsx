import { useState } from "react";
import {
  BookmarkCheck,
  ChevronLeft,
  ChevronRight,
  RefreshCw,
} from "lucide-react";
import styles from "../../styles/admin.module.css";

type Counts = Record<string, number>;
type Person = { id: string; name: string };
type Movement = { day: string; branchId: string; counts: Counts };
type Day = Movement & { staffId: string };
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
  sheet: Record<string, Record<string, Counts>>;
  movements: Movement[];
};
const labels: Record<string, string> = {
  physical: "Physical purchases",
  delivery: "Deliveries",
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
function sum(rows: Movement[]) {
  const all: Counts = {};
  for (const { counts } of rows)
    for (const [key, n] of Object.entries(counts))
      all[key] = (all[key] || 0) + n;
  return all;
}
const count = new Intl.NumberFormat("en-IN").format;
const growth = new Intl.NumberFormat("en-IN", {
  style: "percent",
  maximumFractionDigits: 1,
  signDisplay: "always",
}).format;
function Change({ current, previous }: { current: number; previous: number }) {
  const delta = current - previous;
  const text = !delta
    ? "No change"
    : !previous
      ? "+" + count(delta) + " from 0"
      : growth(delta / previous);
  return (
    <span
      className={styles.change}
      data-direction={Math.sign(delta)}
      title={count(previous) + " in the previous period"}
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
  rows: Movement[];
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
  const last = points.length - 1;
  const [selected, setSelected] = useState(last);
  const [hover, setHover] = useState<number | null>(null);
  function select(index: number) {
    setHover(null);
    setSelected(index);
  }
  const active = hover ?? selected;
  const point = points[active];
  const max = Math.max(...points.flatMap((p) => [p.now.value, p.before.value]));
  const unit = Math.max(1, Math.ceil(max / 4));
  const x = (i: number) => (100 * i) / last;
  const y = (value: number) => 100 - (25 * value) / unit;
  // Horizontal tangents at the samples keep the curve within the measured counts.
  function path(series: "now" | "before") {
    return points
      .map((p, i) => {
        const end = y(p[series].value);
        if (!i) return "M0 " + end;
        const mid = x(i - 0.5);
        return `C${mid} ${y(points[i - 1][series].value)} ${mid} ${end} ${x(i)} ${end}`;
      })
      .join(" ");
  }
  const ticks = Array.from({ length: 7 }, (_, i) => Math.round((i * last) / 6));
  const line = path("now");
  const interval = step === 1 ? "day" : "6-day period";
  return (
    <section className={styles.trend} aria-label={labels[metric] + " trend"}>
      <div className={styles.chartHeader}>
        <h2>{labels[metric]}</h2>
        <small>{step === 1 ? "Daily counts" : "6-day totals"} · IST</small>
      </div>
      <div className={styles.legend}>
        <span>
          {range(days.slice(period))}{" "}
          <strong>{count(points.reduce((n, p) => n + p.now.value, 0))}</strong>
        </span>
        <span>
          {range(days.slice(0, period))}{" "}
          <strong>
            {count(points.reduce((n, p) => n + p.before.value, 0))}
          </strong>
        </span>
      </div>
      {!max ? (
        <div className={styles.noData} role="status">
          <strong>No activity in either period</strong>
          <small>Try another metric or change the report filters</small>
        </div>
      ) : (
        <>
          <div
            className={styles.plot}
            data-dense={points.length > 7}
            onMouseLeave={() => setHover(null)}
          >
            {[0, 1, 2, 3, 4].map((n) => (
              <div
                className={styles.gridline}
                key={n}
                style={{ bottom: n * 25 + "%" }}
              >
                <span>{count(unit * n)}</span>
              </div>
            ))}
            <svg
              aria-hidden="true"
              className={styles.lines}
              viewBox="0 0 100 100"
              preserveAspectRatio="none"
            >
              <path
                d={line + " L100 100 H0 Z"}
                fill="currentColor"
                fillOpacity=".05"
              />
              <path
                d={path("before")}
                vectorEffect="non-scaling-stroke"
                stroke="#9099a5"
                strokeWidth="2"
                strokeDasharray="5 5"
              />
              <path
                d={line}
                vectorEffect="non-scaling-stroke"
                stroke="currentColor"
                strokeWidth="2.5"
              />
            </svg>
            {points.map(({ now, before }, i) => (
              <button
                type="button"
                key={i}
                className={styles.point}
                style={{
                  left: x(Math.max(i - 0.5, 0)) + "%",
                  width: x(i === 0 || i === last ? 0.5 : 1) + "%",
                }}
                aria-label={
                  now.label +
                  ", " +
                  count(now.value) +
                  " vs " +
                  before.label +
                  ", " +
                  count(before.value)
                }
                aria-pressed={i === selected}
                tabIndex={i === selected ? 0 : -1}
                data-active={i === active}
                onFocus={() => select(i)}
                onMouseEnter={() => setHover(i)}
                onClick={() => select(i)}
                onKeyDown={(event) => {
                  const next =
                    event.key === "ArrowLeft"
                      ? event.currentTarget.previousElementSibling
                      : event.key === "ArrowRight"
                        ? event.currentTarget.nextElementSibling
                        : null;
                  if (next instanceof HTMLButtonElement) {
                    event.preventDefault();
                    next.focus();
                  }
                }}
              >
                <span
                  style={{ left: i === 0 ? "0%" : i === last ? "100%" : "50%" }}
                >
                  <i style={{ top: y(before.value) + "%" }} />
                  <i style={{ top: y(now.value) + "%" }} />
                </span>
              </button>
            ))}
            <div className={styles.axis} aria-hidden="true">
              {ticks.map((i) => (
                <span key={i} style={{ left: x(i) + "%" }}>
                  {date(days[period + i * step])}
                </span>
              ))}
            </div>
          </div>
          <div className={styles.chartControls}>
            <button
              type="button"
              disabled={selected === 0}
              aria-label={"Previous " + interval}
              onClick={() => select(selected - 1)}
            >
              <ChevronLeft aria-hidden="true" />
            </button>
            <div
              className={styles.readout}
              aria-live={hover === null ? "polite" : "off"}
              aria-atomic="true"
            >
              <span>
                {point.now.label} <strong>{count(point.now.value)}</strong>
              </span>
              <span>
                {point.before.label}{" "}
                <strong>{count(point.before.value)}</strong>
              </span>
            </div>
            <button
              type="button"
              disabled={selected === last}
              aria-label={"Next " + interval}
              onClick={() => select(selected + 1)}
            >
              <ChevronRight aria-hidden="true" />
            </button>
          </div>
        </>
      )}
    </section>
  );
}

const dimensions: Record<string, string> = {
  make: "Make",
  fuel: "Fuel",
  year: "Model year",
  source: "Procurement source",
  location: "Current location",
};

const pieColors = [
  "#98172f",
  "#237772",
  "#425da0",
  "#aa5a18",
  "#765489",
  "#396880",
  "#a0426a",
  "#587544",
  "#61473f",
  "#576076",
];
const stockColors: Record<string, string> = {
  OPEN: "#237772",
  BOOKED: "#aa5a18",
  SOLD: "#425da0",
  BLOCKED: "#98172f",
  TRANSFERED: "#765489",
  "PARK & SELL": "#396880",
  "PARK & SELL RETURNED": "#a0426a",
  "TD VEHICLE": "#587544",
  Upcoming: "#61473f",
  "Waitlist open": "#576076",
};

function SheetPie({
  counts,
  title,
  stock = false,
}: {
  counts: Counts;
  title: string;
  stock?: boolean;
}) {
  const [selected, select] = useState<string | null>(null);
  const [hover, preview] = useState<string | null>(null);
  const n = total(counts);
  const items = Object.entries(counts)
    .filter(([, value]) => value > 0)
    .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]));
  const active = hover ?? selected;
  const angle = (amount: number) => (amount / n) * Math.PI * 2;
  const point = (radians: number) =>
    `${97 * Math.sin(radians)} ${-97 * Math.cos(radians)}`;
  let offset = 0;
  const slices = items.map(([label, value], i) => {
    const start = angle(offset);
    offset += value;
    const end = angle(offset);
    const share = value / n;
    const percent =
      share < 0.0005 ? "<0.1%" : Math.round(share * 1000) / 10 + "%";
    const color =
      label === "Not entered"
        ? "#818999"
        : (stock && stockColors[label]) ||
          pieColors[i] ||
          `hsl(${(i * 137.5) % 360} 45% 40%)`;
    return {
      label,
      value,
      percent,
      color,
      middle: (start + end) / 2,
      path: `M0 0 L${point(start)} A97 97 0 ${share > 0.5 ? 1 : 0} 1 ${point(end)} Z`,
    };
  });
  const highlighted = slices.find((s) => s.label === active);
  const toggle = (label: string) => select(selected === label ? null : label);
  return (
    <div className={styles.sheetPie} role="group" aria-label={title}>
      <figure>
        <svg
          viewBox="-100 -100 200 200"
          role="img"
          aria-label={title + " pie chart"}
          onMouseLeave={() => preview(null)}
        >
          {slices.map(({ label, value, color, path, middle, percent }) => (
            <g
              key={label}
              fill={color}
              data-muted={!!highlighted && active !== label}
              onMouseEnter={() => preview(label)}
              onClick={() => toggle(label)}
            >
              <title>
                {label} · {count(value)} ({percent})
              </title>
              {value === n ? <circle r="97" /> : <path d={path} />}
              {value / n >= 0.16 && (
                <text
                  x={value === n ? 0 : 60 * Math.sin(middle)}
                  y={value === n ? 0 : -60 * Math.cos(middle)}
                  textAnchor="middle"
                  dominantBaseline="central"
                >
                  {percent}
                </text>
              )}
            </g>
          ))}
        </svg>
        <figcaption>
          {highlighted
            ? highlighted.label + " · " + highlighted.percent
            : count(n) + (n === 1 ? " vehicle" : " vehicles")}
        </figcaption>
      </figure>
      <div className={styles.pieLegend} onMouseLeave={() => preview(null)}>
        {slices.map(({ label, value, percent, color }) => (
          <button
            type="button"
            key={label}
            aria-pressed={selected === label}
            data-active={active === label}
            onMouseEnter={() => preview(label)}
            onFocus={() => preview(label)}
            onBlur={() => preview(null)}
            onClick={() => toggle(label)}
          >
            <i style={{ backgroundColor: color }} aria-hidden="true" />
            <span>{label}</span>
            <strong>{count(value)}</strong>
            <span>{percent}</span>
          </button>
        ))}
      </div>
    </div>
  );
}

function SheetCharts({
  data,
  branch,
  dates,
}: {
  data: DashboardData;
  branch: string;
  dates: string[];
}) {
  const [dimension, choose] = useState("make");
  const [metric, select] = useState("physical");
  const branches = Object.entries(data.sheet).filter(
    ([id]) => !branch || id === branch,
  );
  function distribution(key: string) {
    const result: Counts = Object.create(null);
    for (const [, groups] of branches)
      for (const [label, n] of Object.entries(groups[key]))
        result[label] = (result[label] || 0) + n;
    return result;
  }
  const status = distribution("stock");
  const vehicles = total(status);
  const rows = data.movements.filter(
    (r) => (!branch || r.branchId === branch) && r.day >= dates[0],
  );
  const start = dates[dates.length / 2];
  const current = sum(rows.filter((r) => r.day >= start));
  const prior = sum(rows.filter((r) => r.day < start));
  if (!vehicles)
    return (
      <section>
        <h2>No saved vehicles</h2>
        <small>
          Save a row in the data punching sheet or select another branch.
        </small>
      </section>
    );
  return (
    <>
      <section aria-label="Data punching sheet inventory">
        <div className={styles.chartHeader}>
          <h2>
            {count(vehicles)} {vehicles === 1 ? "vehicle" : "vehicles"}
          </h2>
          <small>All saved rows · Includes unlisted vehicles</small>
        </div>
        <div className={styles.sheetBreakdown}>
          <div>
            <h3>Stock status</h3>
            <SheetPie key={branch} title="Stock status" counts={status} stock />
          </div>
          <div>
            <div className={styles.chartHeader}>
              <h3>Vehicles by</h3>
              <div className={styles.dashboardFilters}>
                <select
                  aria-label="Group vehicles by"
                  value={dimension}
                  onChange={(e) => choose(e.target.value)}
                >
                  {Object.entries(dimensions).map(([key, label]) => (
                    <option key={key} value={key}>
                      {label}
                    </option>
                  ))}
                </select>
              </div>
            </div>
            <SheetPie
              key={branch + "/" + dimension}
              title={"Vehicles by " + dimensions[dimension].toLowerCase()}
              counts={distribution(dimension)}
            />
          </div>
        </div>
      </section>
      <div className={styles.movement}>
        <div
          className={styles.dashboardMetrics}
          role="group"
          aria-label="Select a sheet date to chart"
        >
          {["physical", "delivery"].map((key) => (
            <button
              key={key}
              aria-pressed={metric === key}
              onClick={() => select(key)}
            >
              <span className={styles.metricName}>{labels[key]}</span>
              <span className={styles.figure}>
                <strong>{count(current[key] || 0)}</strong>
                <Change
                  current={current[key] || 0}
                  previous={prior[key] || 0}
                />
              </span>
            </button>
          ))}
        </div>
        <Trend
          key={[metric, dates.length, branch].join("/")}
          days={dates}
          rows={rows}
          metric={metric}
        />
      </div>
      <p className={styles.note}>
        Trends use the physical purchase and delivery dates entered in the
        sheet. Blank dates are excluded.
      </p>
    </>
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
  const [view, setView] = useState(data.inventory ? "sheet" : "activity");
  const sheetView = data.inventory && view === "sheet";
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
  const stockCount = total(stock);
  const branchName =
    data.branches.find((b) => b.id === branch)?.name ||
    (data.branches.length === 1 ? data.branches[0].name : "All branches");
  return (
    <div className={styles.dashboard} aria-busy={busy}>
      <div className={styles.head}>
        <div>
          <h1>
            {sheetView
              ? "Inventory overview"
              : admin
                ? "Team performance"
                : headline.length
                  ? "My performance"
                  : "Inventory overview"}
          </h1>
          <p className={styles.subtitle}>
            {!sheetView && headline.length > 0 ? (
              <>Compared with the previous {period} days · Today through </>
            ) : (
              "Updated "
            )}
            {new Date(data.asOf).toLocaleTimeString("en-IN", {
              hour: "numeric",
              minute: "2-digit",
              timeZone: "Asia/Kolkata",
            })}{" "}
            IST
          </p>
        </div>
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
          {admin && !sheetView && (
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
          {(sheetView || headline.length > 0) && (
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
            <RefreshCw aria-hidden="true" />
          </button>
        </div>
      </div>
      {data.inventory && headline.length > 0 && (
        <div
          className={styles.dashboardViews}
          role="group"
          aria-label="Dashboard view"
        >
          <button aria-pressed={sheetView} onClick={() => setView("sheet")}>
            Data punching sheet
          </button>
          <button aria-pressed={!sheetView} onClick={() => setView("activity")}>
            Activity
          </button>
        </div>
      )}
      {sheetView && <SheetCharts data={data} branch={branch} dates={dates} />}
      {!sheetView && headline.length > 0 && (
        <>
          <div
            className={styles.dashboardMetrics}
            role="group"
            aria-label="Select a metric to chart"
          >
            {headline.map((key) => (
              <button
                key={key}
                aria-pressed={metric === key}
                onClick={() => setMetric(key)}
              >
                <span className={styles.metricName}>
                  {labels[key]}
                  {key === "bookings" && <BookmarkCheck aria-hidden="true" />}
                </span>
                <span className={styles.figure}>
                  <strong>{count(current[key] || 0)}</strong>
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
              <small>Select an activity to chart it</small>
              {breakdown.map((key) => (
                <button
                  type="button"
                  key={key}
                  aria-pressed={metric === key}
                  onClick={() => setMetric(key)}
                >
                  <span>{labels[key]}</span>
                  <strong>{count(current[key] || 0)}</strong>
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
          <p className={styles.note}>
            Each update counts once and can include several outcomes.
            {tracking && " Inventory edits tracked since " + tracking + "."}
          </p>
        </>
      )}
      {!sheetView && (
        <div className={styles.lower}>
          {admin && (
            <section>
              <h2>Staff comparison</h2>
              <small>
                {labels[metric]} · {branchName} · Select a name to filter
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
                      <tr key={s.id} data-selected={s.id === staff}>
                        <td>
                          <button
                            aria-pressed={s.id === staff}
                            onClick={() => setStaff(staff === s.id ? "" : s.id)}
                          >
                            {s.name}
                          </button>
                        </td>
                        <td>{count(s.current)}</td>
                        <td>{count(s.previous)}</td>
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
              <h2>Published listings</h2>
              <small>
                {count(stockCount)} {stockCount === 1 ? "vehicle" : "vehicles"}{" "}
                · {branchName} · All staff
              </small>
              <div className={styles.stock}>
                {[
                  "In stock",
                  "Booked",
                  "Sold",
                  "Upcoming",
                  "Waitlist open",
                ].map((label) => (
                  <div key={label} data-booked={label === "Booked"}>
                    <span>
                      {label}
                      {label === "Booked" && (
                        <BookmarkCheck aria-hidden="true" />
                      )}
                    </span>
                    <span className={styles.track}>
                      <span
                        style={{
                          width:
                            ((stock[label] || 0) / Math.max(1, stockCount)) *
                              100 +
                            "%",
                        }}
                      />
                    </span>
                    <strong>{count(stock[label] || 0)}</strong>
                  </div>
                ))}
              </div>
            </section>
          )}
        </div>
      )}
    </div>
  );
}
