import { strToU8, zipSync } from "fflate";
import type { Column } from "./registerModel";

const main = "http://schemas.openxmlformats.org/spreadsheetml/2006/main";
const office =
  "http://schemas.openxmlformats.org/officeDocument/2006/relationships";
const relationships =
  "http://schemas.openxmlformats.org/package/2006/relationships";
const xml = (s: string) =>
  strToU8('<?xml version="1.0" encoding="UTF-8" standalone="yes"?>' + s);

const styles = `<styleSheet xmlns="${main}">
  <numFmts count="2">
    <numFmt numFmtId="164" formatCode="dd/mm/yyyy"/>
    <numFmt numFmtId="165" formatCode="&quot;₹&quot; #,##0.00"/>
  </numFmts>
  <fonts count="3">
    <font><sz val="11"/><name val="Calibri"/></font>
    <font><b/><color rgb="FFFFFFFF"/><sz val="11"/><name val="Calibri"/></font>
    <font><b/><color rgb="FF202328"/><sz val="11"/><name val="Calibri"/></font>
  </fonts>
  <fills count="4">
    <fill><patternFill patternType="none"/></fill>
    <fill><patternFill patternType="gray125"/></fill>
    <fill><patternFill patternType="solid"><fgColor rgb="FFA51430"/></patternFill></fill>
    <fill><patternFill patternType="solid"><fgColor rgb="FFE9EDF2"/></patternFill></fill>
  </fills>
  <borders count="1"><border/></borders>
  <cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs>
  <cellXfs count="5">
    <xf xfId="0" numFmtId="0" fontId="0" fillId="0" borderId="0"/>
    <xf xfId="0" fontId="1" fillId="2" applyFill="1" applyFont="1" applyAlignment="1"><alignment horizontal="center" vertical="center"/></xf>
    <xf xfId="0" fontId="2" fillId="3" applyFill="1" applyFont="1" applyAlignment="1"><alignment vertical="center" wrapText="1"/></xf>
    <xf xfId="0" numFmtId="164" applyNumberFormat="1"/>
    <xf xfId="0" numFmtId="165" applyNumberFormat="1"/>
  </cellXfs>
  <cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles>
</styleSheet>`;

function textCell(ref: string, text: string, style = 0) {
  // Explicit text keeps IDs, phone numbers and formula-like input literal.
  const safe = text
    .replace(/_x[0-9a-f]{4}_/gi, (m) => "_x005F_" + m.slice(1))
    .replace(/[\x00-\x08\x0b\x0c\x0e-\x1f\ufffe\uffff]/g, "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;");
  return `<c r="${ref}" t="inlineStr" s="${style}"><is><t xml:space="preserve">${safe}</t></is></c>`;
}

function valueCell(ref: string, col: Column, value: string) {
  if (!value) return "";
  if (
    col.type === "date" &&
    value >= "1900-03-01" &&
    Number.isFinite(Date.parse(value))
  ) {
    const days = Date.parse(value) / 86400000 + 25569;
    return `<c r="${ref}" s="3"><v>${days}</v></c>`;
  }
  if (
    (["integer", "money", "year"].includes(col.type) ||
      ["serial", "owner", "seats"].includes(col.key)) &&
    /^\d+(\.\d+)?$/.test(value)
  )
    return `<c r="${ref}" s="${col.type === "money" ? 4 : 0}"><v>${value}</v></c>`;
  return textCell(ref, value);
}

export function workbook(
  fields: Column[],
  count: number,
  read: (i: number, col: Column) => string,
) {
  const columns = fields.filter((c) => !c.hidden);
  const names = columns.map((_, i) => {
    let label = "";
    for (let n = i + 1; n; n = Math.floor((n - 1) / 26))
      label = String.fromCharCode(65 + ((n - 1) % 26)) + label;
    return label;
  });
  const pinned = columns.filter((c) => c.group === fields[0].group).length;
  const start = names[pinned] + "3";
  const merges: string[] = [];
  const groupHeaders = columns.map((c, i) => {
    if (c.group === columns[i - 1]?.group) return "";
    let end = i;
    while (columns[end + 1]?.group === c.group) end++;
    if (end > i) merges.push(`<mergeCell ref="${names[i]}1:${names[end]}1"/>`);
    return textCell(names[i] + "1", c.group, 1);
  });
  const widths = columns.map((c, i) => {
    const width =
      c.key === "serial"
        ? 10
        : c.key === "notes"
          ? 42
          : Math.max(16, c.label.length + 5);
    return `<col min="${i + 1}" max="${i + 1}" width="${width}" customWidth="1"/>`;
  });
  const rows = [
    `<row r="1" ht="23" customHeight="1">${groupHeaders.join("")}</row>`,
    `<row r="2" ht="30" customHeight="1">${columns.map((c, i) => textCell(names[i] + "2", c.label, 2)).join("")}</row>`,
  ];
  for (let i = 0; i < count; i++) {
    const cells = columns.map((c, j) =>
      valueCell(names[j] + (i + 3), c, read(i, c)),
    );
    rows.push(`<row r="${i + 3}">${cells.join("")}</row>`);
  }
  const sheet = `<worksheet xmlns="${main}">
    <sheetViews><sheetView workbookViewId="0">
      <pane xSplit="${pinned}" ySplit="2" topLeftCell="${start}" activePane="bottomRight" state="frozen"/>
    </sheetView></sheetViews>
    <cols>${widths.join("")}</cols><sheetData>${rows.join("")}</sheetData>
    <autoFilter ref="A2:${names.at(-1)}${count + 2}"/>
    <mergeCells count="${merges.length}">${merges.join("")}</mergeCells>
  </worksheet>`;
  return zipSync(
    {
      "[Content_Types].xml":
        xml(`<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">
      <Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>
      <Default Extension="xml" ContentType="application/xml"/>
      <Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/>
      <Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/>
      <Override PartName="/xl/worksheets/sheet1.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>
    </Types>`),
      "_rels/.rels": xml(
        `<Relationships xmlns="${relationships}"><Relationship Id="rId1" Type="${office}/officeDocument" Target="xl/workbook.xml"/></Relationships>`,
      ),
      "xl/workbook.xml": xml(
        `<workbook xmlns="${main}" xmlns:r="${office}"><sheets><sheet name="DATA PUNCHING SHEET" sheetId="1" r:id="rId1"/></sheets></workbook>`,
      ),
      "xl/_rels/workbook.xml.rels":
        xml(`<Relationships xmlns="${relationships}">
      <Relationship Id="rId1" Type="${office}/worksheet" Target="worksheets/sheet1.xml"/>
      <Relationship Id="rId2" Type="${office}/styles" Target="styles.xml"/>
    </Relationships>`),
      "xl/styles.xml": xml(styles),
      "xl/worksheets/sheet1.xml": xml(sheet),
    },
    { level: 3 },
  );
}
