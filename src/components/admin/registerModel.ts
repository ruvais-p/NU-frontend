export type Cells = Record<string, string>;
export type Column = {
  key: string;
  group: string;
  label: string;
  type: string;
  options?: string[];
  locked?: boolean;
  hidden?: boolean;
};
export type Row = {
  id: string;
  branch: string;
  published: boolean;
  version: string | null;
  values: Cells;
  city?: string;
};
export type Sheet = {
  rows: Row[];
  columns: Column[];
  directory: Cells;
  models: Record<string, string[]>;
};
export type Edits = Record<string, Cells>;
export const sharedFields = [
  "make",
  "model",
  "variant",
  "fuel",
  "seats",
  "year",
  "km",
  "color",
  "owner",
  "price",
];

// Leave conflicting drafts on their original row version. The existing
// Refresh action lets the user compare both values before overwriting one.
export function syncSharedRows(sheet: Sheet, fresh: Sheet, edits: Edits) {
  const current = new Map(fresh.rows.map((row) => [row.id, row]));
  const rows = sheet.rows.map((old) => {
    const next = current.get(old.id);
    if (
      !next ||
      next.version === old.version ||
      !sharedFields.some((key) => old.values[key] !== next.values[key])
    )
      return old;
    const draft = edits[old.id];
    if (
      draft &&
      (old.branch !== next.branch ||
        old.published !== next.published ||
        Object.keys(draft).some((key) => old.values[key] !== next.values[key]))
    )
      return old;
    return next;
  });
  return { ...sheet, rows };
}
export const employeeIds: Cells = {
  po: "poId",
  so: "soId",
  leader: "leaderId",
};
export const currency = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  minimumFractionDigits: 2,
});
export function format(c: Column, s: string) {
  if (!s) return "";
  if (c.type === "money") return currency.format(Number(s));
  if (c.type === "date") return s.split("-").reverse().join("/");
  return s;
}
export function options(c: Column, v: Cells, sheet: Sheet) {
  return c.key === "model" ? sheet.models[v.make] || [] : c.options;
}
export function normalize(c: Column, value: string, v: Cells, sheet: Sheet) {
  let s = value.trim();
  if (!s) return "";
  if (
    s.length > 500 ||
    /[\x00-\x1f]/.test(s) ||
    (/^[=+@-]/.test(s) && !(c.type === "phone" && /^\+\d+$/.test(s)))
  )
    throw Error("Use plain cell values");
  const list = options(c, v, sheet);
  if (list) {
    const option = list.find((t) => t.toLowerCase() === s.toLowerCase());
    if (!option) throw Error("Choose an available option");
    return option;
  }
  if (c.type === "money" || c.type === "integer") {
    s = s.replace(/^₹\s*/, "");
    if (/^\d{1,3}(,\d{2})*,\d{3}(\.\d+)?$|^\d{1,3}(,\d{3})+(\.\d+)?$/.test(s))
      s = s.replaceAll(",", "");
  }
  if (c.type === "date") {
    const m = s.match(/^(\d{1,2})[/-](\d{1,2})[/-](\d{4})$/);
    if (m) s = m[3] + "-" + m[2].padStart(2, "0") + "-" + m[1].padStart(2, "0");
    if (
      !/^[12]\d{3}-\d\d-\d\d$/.test(s) ||
      !Number.isFinite(Date.parse(s)) ||
      new Date(s).toISOString().slice(0, 10) !== s
    )
      throw Error("Use a valid date");
  }
  const patterns: Record<string, RegExp> = {
    month: /^[12]\d{3}-(0[1-9]|1[0-2])$/,
    year: /^[12]\d{3}$/,
    money: /^\d{1,12}(\.\d{1,2})?$/,
    integer: /^\d{1,10}$/,
    phone: /^\+?\d{5,18}$/,
  };
  if (patterns[c.type] && !patterns[c.type].test(s))
    throw Error("Invalid " + c.type);
  return c.type === "code" ? s.toUpperCase() : s;
}

export function stage(
  sheet: Sheet,
  rows: Row[],
  pending: Edits,
  row: number,
  col: number,
  matrix: string[][],
  editable: (r: Row, c: Column) => boolean,
) {
  const next = { ...pending };
  matrix.forEach((line, y) => {
    const r = rows[row + y];
    if (!r || line.length !== matrix[0].length)
      throw Error("Paste a rectangle within the existing rows");
    const draft = { ...next[r.id] };
    const values = { ...r.values, ...draft };
    function assign(key: string, s: string) {
      values[key] = s;
      if (s === (r.values[key] ?? "")) delete draft[key];
      else draft[key] = s;
    }
    line.forEach((raw, x) => {
      const c = sheet.columns[col + x];
      const ref =
        "Row " + (row + y + 1) + " · " + (c?.label || "Outside sheet") + " · ";
      if (!c || !editable(r, c)) throw Error(ref + "Protected field");
      try {
        const s = normalize(c, raw, values, sheet);
        if (c.key === "make" && s !== values.make) assign("model", "");
        if (
          !s &&
          ((!r.published && c.key === "registration") ||
            (r.published &&
              [
                "make",
                "model",
                "year",
                "price",
                "stock",
                "color",
                "owner",
                "seats",
                "km",
                "fuel",
              ].includes(c.key)))
        )
          throw Error("Required value");
        assign(c.key, s);
      } catch (e) {
        throw Error(ref + (e as Error).message);
      }
    });
    if (Object.keys(draft).length || !r.version) next[r.id] = draft;
    else delete next[r.id];
  });
  return next;
}
