import {
  memo,
  useEffect,
  useMemo,
  useRef,
  useState,
  type KeyboardEvent,
  type CSSProperties,
  type ReactNode,
} from "react";
import {
  ArrowDown,
  ArrowUp,
  ChevronDown,
  Download,
  ChevronsLeftRight,
  LockKeyhole,
  Plus,
  Save,
  Search,
  RotateCcw,
  RefreshCw,
  PanelTop,
} from "lucide-react";
import type { Account } from "./Directory";
import { useInventoryUpdates } from "./useInventoryUpdates";
import {
  currency,
  employeeIds,
  format,
  options,
  stage,
  syncSharedRows,
  type Row,
  type Column,
  type Sheet,
  type Cells,
  type Edits,
} from "./registerModel";
import s from "../../styles/register.module.css";

type Props = {
  sync: (sheet: Sheet) => void;
  user: Account;
  initial: Sheet;
  photos: number;
  listingValue: number;
  request: (path: string, method?: string, body?: any) => Promise<any>;
  dirty: (flag: boolean) => void;
  listing: (row: Row) => void;
  summary: () => void;
};
const line = 32,
  header = 68;
const widths: Record<string, number> = {
  serial: 64,
  registration: 148,
  customer: 160,
  contact: 144,
  make: 112,
  model: 124,
  chassis: 224,
  notes: 240,
  source: 192,
  enquiry: 208,
};
const letter = (i: number): string =>
  i >= 26
    ? letter(Math.floor(i / 26) - 1) + String.fromCharCode(65 + (i % 26))
    : String.fromCharCode(65 + i);
const idOf = (row: number, col: number) => "sheet-" + row + "-" + col;
type Position = { id: string; key: string };
const empty: Position = { id: "", key: "registration" };

function columnLayout(
  columns: Column[],
  custom: Record<string, number>,
  available: number,
) {
  const sizes = columns.map(
    (c) =>
      custom[c.key] ??
      widths[c.key] ??
      Math.max(
        120,
        c.type === "money" ? 152 : 0,
        Math.min(232, c.label.length * 8 + 40),
      ),
  );
  // Reserve space for the moving pane when zoom or sidebar width changes.
  const pinnedWidth = sizes.slice(0, 6).reduce((a, b) => a + b, 0);
  const budget = Math.max(580, available - 236);
  if (pinnedWidth > budget) {
    const mins = [48, 108, 116, 108, 88, 92];
    const extra = sizes
      .slice(0, 6)
      .reduce((sum, w, i) => sum + Math.max(0, w - mins[i]), 0);
    const ratio = Math.min(1, (budget - 560) / Math.max(1, extra));
    mins.forEach((min, j) => {
      sizes[j] = min + Math.floor(Math.max(0, sizes[j] - min) * ratio);
    });
  }
  const left = [0];
  for (const w of sizes) left.push(left.at(-1)! + w);
  const width = left.at(-1)!,
    frozen = left[6];
  const groups = columns.flatMap((c, i) =>
    columns[i - 1]?.group === c.group ? [] : [{ i, name: c.group }],
  );
  const styles: CSSProperties[] = sizes.map((width, j) => ({
    width,
    left: j < 6 ? left[j] : undefined,
  }));
  return { styles, left, sizes, width, frozen, groups };
}

const employeeNames = new Map(
  Object.entries(employeeIds).map(([name, id]) => [id, name]),
);

function cell(data: Sheet, v: Cells, c: Column, i: number) {
  if (c.hidden) return "";
  if (c.key === "serial") return String(i + 1);
  const key = employeeNames.get(c.key);
  if (key) return v[key] ? (data.directory[v[key]] ?? v[c.key] ?? "") : "";
  return v[c.key] || "";
}

// Pass selection bounds per row so moving the cursor leaves unrelated rows intact.
const SheetRow = memo(function SheetRow({
  row,
  i,
  data,
  styles,
  stacked,
  draft,
  writable,
  activeCol,
  rangeStart,
  rangeEnd,
  editor,
}: {
  row: Row;
  i: number;
  data: Sheet;
  styles: CSSProperties[];
  stacked: boolean;
  draft?: Cells;
  writable: boolean;
  activeCol: number;
  rangeStart: number;
  rangeEnd: number;
  editor: ReactNode;
}) {
  const { columns } = data;
  const v = draft ? { ...row.values, ...draft } : row.values;
  function field(j: number) {
    const c = columns[j],
      active = j === activeCol,
      raw = cell(data, v, c, i);
    const selected = j >= rangeStart && j <= rangeEnd;
    const label = format(c, raw);
    const choices = options(c, v, data);
    const unmapped = !!raw && !!choices && !choices.includes(raw);
    const dirty = draft && Object.hasOwn(draft, c.key);
    return (
      <div
        role="gridcell"
        id={idOf(i, j)}
        aria-label={c.group + " " + c.label + " " + label}
        aria-colindex={j + 1}
        aria-selected={active || selected}
        aria-readonly={!(writable && !c.locked)}
        key={c.key}
        title={
          c.hidden
            ? "Restricted"
            : unmapped
              ? "Review unmapped value · " + label
              : label || c.label
        }
        data-pin={j < 6 || undefined}
        data-edge={j === 5 || undefined}
        data-dirty={dirty || undefined}
        data-type={c.type}
        data-warn={unmapped || undefined}
        data-active={active || undefined}
        className={s.cell}
        style={stacked ? undefined : styles[j]}
        data-row={i}
        data-col={j}
      >
        {stacked && <span>{c.label}</span>}
        {active && editor !== null ? (
          editor
        ) : c.hidden ? (
          <LockKeyhole size={13} />
        ) : (
          <>
            <span>{label}</span>
            {choices && writable && !c.locked && (
              <ChevronDown className={s.drop} aria-hidden />
            )}
          </>
        )}
      </div>
    );
  }
  return (
    <div
      role="row"
      aria-rowindex={i + 3}
      className={s.record}
      style={stacked ? undefined : { top: header + i * line }}
      data-current={activeCol >= 0 || undefined}
    >
      {stacked ? (
        <>
          <div className={s.pinned}>
            {columns.slice(0, 6).map((_, j) => field(j))}
          </div>
          {columns.slice(6).map((c, n) => (
            <div key={c.key}>
              {c.group !== columns[n + 5].group && <strong>{c.group}</strong>}
              {field(n + 6)}
            </div>
          ))}
        </>
      ) : (
        columns.map((_, j) => field(j))
      )}
    </div>
  );
});

export function InventorySheet({
  user,
  initial,
  sync,
  photos,
  listingValue,
  request,
  dirty,
  listing,
  summary,
}: Props) {
  const [data, setData] = useState(initial),
    [edits, setEdits] = useState<Edits>({}),
    [added, add] = useState<Row[]>([]);
  const [search, query] = useState(""),
    [branch, filter] = useState(""),
    [status, choose] = useState("");
  const [sort, order] = useState({ key: "", dir: 1 }),
    [custom, resize] = useState<Record<string, number>>({});
  const [active, select] = useState<Position>(empty),
    [anchor, extend] = useState<Position | null>(null);
  const [editor, edit] = useState<string | null>(null),
    [downloading, setDownloading] = useState(false),
    [error, alert] = useState(""),
    [busy, saving] = useState(false),
    [notice, notify] = useState("");
  const [top, scroll] = useState(0),
    [size, measure] = useState({ width: 1200, height: 640 });
  const handlingKey = useRef(false);
  const box = useRef<HTMLDivElement>(null),
    grid = useRef<HTMLDivElement>(null);
  const can = (permission: string) =>
    user.admin || user.permissions.includes(permission);
  const count = useMemo(
    () =>
      Object.values(edits).reduce(
        (n, v) => n + Math.max(1, Object.keys(v).length),
        0,
      ),
    [edits],
  );
  const { columns } = data;
  const { styles, left, sizes, width, frozen, groups } = useMemo(
    () => columnLayout(columns, custom, size.width),
    [columns, custom, size.width],
  );
  const stacked = size.width < 768;
  const rows = useMemo(() => {
    const term = search.trim().toLowerCase();
    const matching = data.rows.filter(
      (r) =>
        (!branch || branch === r.branch) &&
        (!status || r.values.stock === status) &&
        (!term ||
          [r.id, r.city, ...Object.values(r.values)]
            .join(" ")
            .toLowerCase()
            .includes(term)),
    );
    const displayType =
      data.columns.find((c) => c.key === sort.key)?.type || "";
    const key = sort.key,
      collator = new Intl.Collator("en-IN", {
        numeric: true,
        sensitivity: "base",
      });
    const val = (r: Row) => r.values[key] ?? "";
    if (key)
      matching.sort(
        (a, b) =>
          sort.dir *
          (["money", "integer"].includes(displayType)
            ? Number(val(a) || 0) - Number(val(b) || 0)
            : collator.compare(val(a), val(b))),
      );
    return [...matching, ...added];
  }, [data, search, branch, status, sort, added]);
  const y = Math.max(
      0,
      rows.findIndex((r) => r.id === active.id),
    ),
    x = Math.max(
      0,
      columns.findIndex((c) => c.key === active.key),
    );
  const current = rows[y],
    column = columns[x];
  const lastRow = anchor ? rows.findIndex((r) => r.id === anchor.id) : -1,
    lastCol = anchor ? columns.findIndex((c) => c.key === anchor.key) : -1;
  const rect =
    lastRow < 0 || lastCol < 0
      ? [y, x, y, x]
      : [
          Math.min(y, lastRow),
          Math.min(x, lastCol),
          Math.max(y, lastRow),
          Math.max(x, lastCol),
        ];
  const statuses = useMemo(
    () =>
      Array.from(
        new Set([
          ...data.columns.find((c) => c.key === "stock")!.options!,
          ...data.rows.map((r) => r.values.stock).filter(Boolean),
        ]),
      ),
    [data],
  );
  const lookup = (r: Row) =>
    edits[r.id] ? { ...r.values, ...edits[r.id] } : r.values;
  const rowEditable = (r: Row) => !busy && can(r.version ? "edit" : "add");
  const editable = (r: Row, c: Column) => !c.locked && rowEditable(r);
  const pending = count > 0 || editor !== null;
  useInventoryUpdates<Sheet>(
    "register",
    busy || editor !== null,
    request,
    (fresh) => {
      setData(syncSharedRows(data, fresh, edits));
      sync(fresh);
    },
  );
  useEffect(() => {
    dirty(pending);
    const warn = (e: BeforeUnloadEvent) => {
      e.preventDefault();
      e.returnValue = true;
    };
    if (pending) window.addEventListener("beforeunload", warn);
    return () => {
      window.removeEventListener("beforeunload", warn);
      dirty(false);
    };
  }, [pending, dirty]);
  useEffect(() => {
    const el = box.current!;
    const observer = new ResizeObserver(() => {
      // Switching between the grid and stacked layout remounts the editor.
      const control = document.activeElement;
      if (
        (control instanceof HTMLInputElement ||
          control instanceof HTMLSelectElement) &&
        grid.current?.contains(control)
      ) {
        edit(control.value);
      }
      measure({ width: el.clientWidth, height: el.clientHeight });
    });
    observer.observe(el);
    return () => observer.disconnect();
  }, []);
  function focus() {
    grid.current?.focus({ preventScroll: true });
  }
  function go(i: number, j: number, range = false, target = rows[i]) {
    if (!target || !columns[j]) return;
    if (!range) extend(null);
    else if (!anchor && current) extend({ id: current.id, key: column.key });
    select({ id: target.id, key: columns[j].key });
    const el = grid.current;
    if (!el) return;
    focus();
    if (stacked) {
      requestAnimationFrame(() =>
        document
          .getElementById(idOf(i, j))
          ?.scrollIntoView({ block: "nearest" }),
      );
      return;
    }
    if (j >= 6) {
      if (left[j] < el.scrollLeft + frozen) el.scrollLeft = left[j] - frozen;
      else if (left[j + 1] > el.scrollLeft + el.clientWidth)
        el.scrollLeft = left[j + 1] - el.clientWidth;
    }
    const bottom = header + (i + 1) * line;
    if (i * line < el.scrollTop) el.scrollTop = i * line;
    else if (bottom > el.scrollTop + el.clientHeight)
      el.scrollTop = bottom - el.clientHeight;
  }
  function apply(matrix: string[][], i = y, j = x) {
    try {
      const next = stage(data, rows, edits, i, j, matrix, editable);
      setEdits(next);
      alert("");
      notify("");
      return true;
    } catch (e) {
      alert((e as Error).message);
      return false;
    }
  }
  function commit(value: string) {
    if (current && value === cell(data, lookup(current), column, y)) {
      edit(null);
      return true;
    }
    const ok = apply([[value]]);
    edit(null);
    return ok;
  }
  function begin(i: number, j: number, typed?: string) {
    const r = rows[i],
      c = columns[j];
    if (!r || !editable(r, c)) return;
    handlingKey.current = false;
    go(i, j);
    alert("");
    const v = lookup(r),
      list = options(c, v, data);
    edit(
      typed === undefined
        ? cell(data, v, c, i)
        : list
          ? (list.find((z) =>
              z.toLowerCase().startsWith(typed.toLowerCase()),
            ) ?? "")
          : typed,
    );
  }
  function keys(e: KeyboardEvent) {
    if (!current || busy || e.nativeEvent.isComposing) return;
    const key = e.key;
    if (editor !== null && key === "Escape") {
      e.preventDefault();
      handlingKey.current = true;
      edit(null);
      focus();
      return;
    }
    if (key === "Tab" || key === "Enter") {
      if (key === "Tab" && !can("edit") && !added.length) return;
      if (editor !== null) {
        const control = e.target;
        if (
          !(
            control instanceof HTMLInputElement ||
            control instanceof HTMLSelectElement
          )
        )
          return;
        handlingKey.current = true;
        if (!commit(control.value)) {
          e.preventDefault();
          focus();
          return;
        }
      }
      const d = e.shiftKey ? -1 : 1;
      if (key === "Enter") {
        e.preventDefault();
        go(Math.max(0, Math.min(rows.length - 1, y + d)), x);
        return;
      }
      for (
        let n = y * columns.length + x + d;
        n >= 0 && n < rows.length * columns.length;
        n += d
      ) {
        const i = Math.floor(n / columns.length),
          j = n % columns.length;
        if (editable(rows[i], columns[j])) {
          e.preventDefault();
          go(i, j);
          break;
        }
      }
      return;
    }
    if (editor !== null) return;
    if (e.altKey && key === "ArrowDown") {
      e.preventDefault();
      begin(y, x);
      return;
    }
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    if (key.startsWith("Arrow")) {
      e.preventDefault();
      go(
        y + Number(key === "ArrowDown") - Number(key === "ArrowUp"),
        x + Number(key === "ArrowRight") - Number(key === "ArrowLeft"),
        e.shiftKey,
      );
    } else if (key === "F2" || key.length === 1) {
      e.preventDefault();
      begin(y, x, key === "F2" ? undefined : key);
    } else if (key === "Delete" || key === "Backspace") {
      e.preventDefault();
      apply([[""]]);
    }
  }
  function addRow() {
    const b = branch || user.branches.find((b) => b.active)?.id;
    if (!b) return alert("Choose an active branch");
    const r: Row = {
      id: "nu-reg-" + crypto.randomUUID(),
      published: false,
      branch: b,
      version: null,
      values: {},
    };
    add([...added, r]);
    setEdits({ ...edits, [r.id]: {} });
    alert("");
    notify("");
    select({ id: r.id, key: "registration" });
    extend(null);
    requestAnimationFrame(() => {
      if (grid.current) {
        grid.current.scrollTop = stacked ? 0 : grid.current.scrollHeight;
        grid.current.scrollLeft = 0;
        focus();
      }
    });
  }
  function clear() {
    setEdits({});
    add([]);
    alert("");
    notify("");
    edit(null);
    extend(null);
  }
  async function download() {
    setDownloading(true);
    alert("");
    try {
      const { workbook } = await import("./registerWorkbook");
      const bytes = workbook(columns, rows.length, (i, c) =>
        cell(data, rows[i].values, c, i),
      );
      const file = new Blob([new Uint8Array(bytes)], {
        type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      });
      const link = document.createElement("a");
      link.href = URL.createObjectURL(file);
      link.download = "Data punching sheet.xlsx";
      link.click();
      setTimeout(() => URL.revokeObjectURL(link.href), 30000);
    } catch {
      alert("Could not create the Excel file. Try again with fewer rows.");
    } finally {
      setDownloading(false);
    }
  }
  async function save() {
    if (!count || busy) return;
    const changes = [...data.rows, ...added]
      .filter((r) => Object.hasOwn(edits, r.id))
      .map((r) => ({
        id: r.id,
        version: r.version,
        branch: r.branch,
        values: edits[r.id],
      }));
    if (changes.length !== Object.keys(edits).length)
      return alert("A row is unavailable. Refresh before saving.");
    saving(true);
    alert("");
    try {
      const saved = await request("register", "PUT", { changes });
      setData(saved);
      sync(saved);
      clear();
      notify("Changes saved");
    } catch (e) {
      const message = (e as Error).message;
      const failed = changes.find((change) =>
        message.startsWith(change.id + " · "),
      );
      const row = failed && rows.findIndex((r) => r.id === failed.id);
      if (failed && row !== undefined && row >= 0) {
        go(
          row,
          Math.max(
            1,
            columns.findIndex((c) => message.includes(c.label)),
          ),
        );
        alert(message.replace(failed.id, "Row " + (row + 1)));
      } else alert(message);
    } finally {
      saving(false);
    }
  }
  async function refresh() {
    saving(true);
    try {
      const fresh: Sheet = await request("register");
      const conflicts: string[] = [];
      for (const old of data.rows.filter((r) => edits[r.id])) {
        const now = fresh.rows.find((r) => r.id === old.id);
        if (!now) {
          alert(
            "A changed row was removed or is outside your branch. Discard changes to reload.",
          );
          return;
        }
        if (now.version !== old.version) {
          conflicts.push(old.values.registration || old.id);
          for (const k of Object.keys(edits[old.id]))
            if (old.values[k] !== now.values[k])
              conflicts.push(
                (columns.find((c) => c.key === k)?.label || k) +
                  " changed to " +
                  (now.values[k] || "blank") +
                  " · your edit " +
                  edits[old.id][k],
              );
        }
      }
      if (
        conflicts.length &&
        !confirm(
          "Review newer data before keeping your edits\n" +
            conflicts.join("\n") +
            "\nKeep pending edits over these values?",
        )
      )
        return;
      setData(fresh);
      sync(fresh);
      alert("");
      notify("Refreshed");
    } catch (e) {
      alert((e as Error).message);
    } finally {
      saving(false);
    }
  }
  // The native editor owns the in-progress value. Read it once on blur, Enter or Tab.
  function editorFor(row: Row, c: Column) {
    const list = options(c, lookup(row), data);
    if (list)
      return (
        <select
          autoFocus
          aria-label={c.label}
          defaultValue={editor!}
          onBlur={(e) => {
            if (!handlingKey.current) commit(e.currentTarget.value);
          }}
        >
          <option value="">Choose</option>
          {editor && !list.includes(editor) && (
            <option disabled value={editor}>
              {editor} · review
            </option>
          )}
          {list.map((val) => (
            <option key={val}>{val}</option>
          ))}
        </select>
      );
    return (
      <input
        aria-label={c.label}
        type={["date", "month"].includes(c.type) ? c.type : "text"}
        autoFocus
        defaultValue={editor!}
        onFocus={(e) => {
          if (e.currentTarget.type === "text")
            e.currentTarget.setSelectionRange(editor!.length, editor!.length);
        }}
        onBlur={(e) => {
          if (!handlingKey.current) commit(e.currentTarget.value);
        }}
      />
    );
  }
  const start = Math.max(0, Math.floor(top / line) - 4),
    end = Math.min(rows.length, start + Math.ceil(size.height / line) + 9);
  const visible = stacked
    ? current
      ? [y]
      : []
    : Array.from({ length: Math.max(0, end - start) }, (_, n) => n + start);
  if (!stacked && current && !visible.includes(y)) visible.push(y);
  function hitCell(target: EventTarget) {
    const el = (target as Element).closest<HTMLElement>('[role="gridcell"]');
    if (!el) return;
    return { i: Number(el.dataset.row), j: Number(el.dataset.col) };
  }
  const headers = useMemo(
    () => (
      <div className={s.headers}>
        <div className={s.groups} role="row">
          {groups.map(({ i, name }, n) => (
            <div
              role="columnheader"
              key={name}
              data-pin={i === 0 || undefined}
              style={{
                width: left[groups[n + 1]?.i ?? columns.length] - left[i],
                left: 0,
              }}
            >
              {i === 0 && <LockKeyhole />}
              {name}
            </div>
          ))}
        </div>
        <div className={s.labels} role="row">
          {columns.map((c, j) => (
            <div
              role="columnheader"
              aria-sort={
                sort.key === c.key
                  ? sort.dir === 1
                    ? "ascending"
                    : "descending"
                  : "none"
              }
              key={c.key}
              style={styles[j]}
              data-pin={j < 6 || undefined}
              data-edge={j === 5 || undefined}
            >
              <button
                tabIndex={-1}
                title={c.label}
                disabled={c.hidden || j === 0}
                onClick={() =>
                  order({
                    key: c.key,
                    dir: sort.key === c.key ? -sort.dir : 1,
                  })
                }
              >
                {c.label}
                {sort.key === c.key &&
                  (sort.dir === 1 ? <ArrowUp /> : <ArrowDown />)}
              </button>
              <span
                className={s.handle}
                role="separator"
                aria-label={"Resize " + c.label}
                onPointerDown={(e) => {
                  e.preventDefault();
                  const at = e.clientX;
                  const min = [48, 108, 116, 108, 88, 92][j] || 88;
                  const max =
                    j < 6
                      ? Math.max(min, size.width - frozen + sizes[j] - 236)
                      : Math.max(160, size.width - frozen - 20);
                  const move = (ev: PointerEvent) =>
                    resize((old) => ({
                      ...old,
                      [c.key]: Math.max(
                        min,
                        Math.min(max, sizes[j] + ev.clientX - at),
                      ),
                    }));
                  window.addEventListener("pointermove", move);
                  window.addEventListener(
                    "pointerup",
                    () => window.removeEventListener("pointermove", move),
                    { once: true },
                  );
                }}
              />
            </div>
          ))}
        </div>
      </div>
    ),
    [columns, groups, styles, sort, left, frozen, sizes, size.width],
  );
  const selected = current ? lookup(current) : {};
  const branchName = user.branches.find((b) => b.id === current?.branch)?.name;
  const first = rows.length ? y + 1 : 0;
  return (
    <div className={s.sheet} ref={box}>
      <div className={s.title}>
        <h1>Data punching sheet</h1>
        <button
          onClick={summary}
          disabled={!!count || busy}
          title={currency.format(listingValue) + " · " + photos + " images"}
        >
          Listing summary
        </button>
        <button
          onClick={download}
          disabled={pending || busy || downloading || !rows.length}
          title={
            pending
              ? "Save or discard pending changes before downloading"
              : "Download " + rows.length + " rows in the current order"
          }
        >
          <Download aria-hidden="true" />
          {downloading ? "Preparing…" : "Download Excel"}
        </button>
        <span className={s.space} />
        <span role="status">{count ? count + " pending" : notice}</span>
        {count > 0 && (
          <button
            onClick={() => {
              if (confirm("Discard all pending edits?")) {
                setData(syncSharedRows(data, initial, {}));
                clear();
              }
            }}
            disabled={busy}
          >
            <RotateCcw />
            Discard
          </button>
        )}
        {can("add") && (
          <button disabled={busy} onClick={addRow}>
            <Plus />
            Add row
          </button>
        )}
        {(can("add") || can("edit")) && (
          <button className={s.save} disabled={!count || busy} onClick={save}>
            <Save />
            {busy ? "Saving…" : "Save changes"}
          </button>
        )}
      </div>
      <div className={s.tools}>
        <div className={s.search}>
          <Search />
          <input
            type="search"
            aria-label="Search inventory"
            placeholder="Search inventory"
            value={search}
            onChange={(e) => query(e.target.value)}
          />
        </div>
        <select
          aria-label="Filter by branch"
          value={branch}
          onChange={(e) => filter(e.target.value)}
        >
          <option value="">All branches</option>
          {user.branches
            .filter((b) => b.active)
            .map((b) => (
              <option key={b.id} value={b.id}>
                {b.name}
              </option>
            ))}
        </select>
        <select
          aria-label="Filter by status"
          value={status}
          onChange={(e) => choose(e.target.value)}
        >
          <option value="">All statuses</option>
          {statuses.map((v) => (
            <option key={v}>{v}</option>
          ))}
        </select>
        <select
          aria-label="Jump to section"
          value=""
          onChange={(e) => {
            const j = Number(e.target.value);
            go(y, j);
            if (!stacked && grid.current)
              grid.current.scrollLeft = Math.max(0, left[j] - frozen);
          }}
        >
          <option value="" disabled>
            Jump to section
          </option>
          {groups.map((g) => (
            <option key={g.name} value={g.i}>
              {g.name}
            </option>
          ))}
        </select>
        <button aria-label="Refresh register" disabled={busy} onClick={refresh}>
          <RefreshCw />
        </button>
        <span className={s.space} />
        {current && can(current.published ? "edit" : "add") && (
          <button
            disabled={!!count || busy || !current.version}
            onClick={() => listing(current)}
          >
            <PanelTop />
            {current.published ? "Edit listing" : "Create listing"}
          </button>
        )}
      </div>
      {error && (
        <div role="alert" className={s.error}>
          {error}
        </div>
      )}
      <div className={s.cellPreview}>
        <strong>
          {letter(x)}
          {first}
        </strong>
        <span>{column.label}</span>
        <div>{format(column, cell(data, selected, column, y)) || "—"}</div>
      </div>
      {stacked && (
        <div className={s.pager}>
          <button disabled={y === 0} onClick={() => go(y - 1, x)}>
            Previous
          </button>
          {first} / {rows.length}
          <button disabled={y >= rows.length - 1} onClick={() => go(y + 1, x)}>
            Next
          </button>
        </div>
      )}
      <div
        ref={grid}
        tabIndex={0}
        role="grid"
        aria-label="Data punching sheet"
        aria-rowcount={rows.length + 2}
        aria-colcount={columns.length}
        aria-activedescendant={current ? idOf(y, x) : undefined}
        className={stacked ? s.cards : s.viewport}
        onKeyDown={keys}
        onMouseDown={(e) => {
          if (editor === null && hitCell(e.target)) e.preventDefault();
        }}
        onClick={(e) => {
          const hit = hitCell(e.target);
          if (!hit) return;
          const { i, j } = hit;
          const active = i === y && j === x;
          if (active && editor !== null) return;
          if (
            !e.shiftKey &&
            editable(rows[i], columns[j]) &&
            (stacked || (active && options(columns[j], lookup(rows[i]), data)))
          )
            begin(i, j);
          else go(i, j, e.shiftKey);
        }}
        onDoubleClick={(e) => {
          const hit = hitCell(e.target);
          if (hit && editor === null) begin(hit.i, hit.j);
        }}
        onScroll={(e) =>
          scroll(Math.floor(e.currentTarget.scrollTop / line) * line)
        }
        onCopy={(e) => {
          if (!current || editor !== null) return;
          e.preventDefault();
          const fields = columns.slice(rect[1], rect[3] + 1);
          const copied = rows.slice(rect[0], rect[2] + 1).map((r, i) => {
            const values = lookup(r);
            return fields
              .map((c) => cell(data, values, c, i + rect[0]))
              .join("\t");
          });
          e.clipboardData.setData("text/plain", copied.join("\n"));
        }}
        onPaste={(e) => {
          if (!current || editor !== null) return;
          e.preventDefault();
          const matrix = e.clipboardData
            .getData("text/plain")
            .replace(/\r\n?/g, "\n")
            .replace(/\n$/, "")
            .split("\n")
            .map((line) => line.split("\t"));
          if (apply(matrix, rect[0], rect[1])) extend(null);
        }}
      >
        <div
          className={s.canvas}
          style={
            stacked
              ? undefined
              : {
                  width,
                  minWidth: "100%",
                  height: Math.max(
                    size.height - 260,
                    header + line * rows.length,
                  ),
                }
          }
        >
          {!stacked && headers}
          {!rows.length && <div className={s.empty}>No matching vehicles</div>}
          {visible.map((i) => {
            const row = rows[i];
            const inRange = anchor && i >= rect[0] && i <= rect[2];
            return (
              <SheetRow
                key={row.id}
                row={row}
                i={i}
                data={data}
                styles={styles}
                stacked={stacked}
                draft={edits[row.id]}
                writable={rowEditable(row)}
                activeCol={i === y ? x : -1}
                rangeStart={inRange ? rect[1] : -1}
                rangeEnd={inRange ? rect[3] : -1}
                editor={
                  i === y && editor !== null ? editorFor(row, column) : null
                }
              />
            );
          })}
        </div>
      </div>
      <div className={s.bottom}>
        <span>{rows.length} vehicles</span>
        {current && (
          <span>
            {branchName} · {current.published ? "Listed" : "Private"}
          </span>
        )}
        <span className={s.space} />
        {!stacked && (
          <span>
            <ChevronsLeftRight />
            A–F frozen
          </span>
        )}
        <span>F2 edit · Tab next · Enter down </span>
      </div>
    </div>
  );
}
