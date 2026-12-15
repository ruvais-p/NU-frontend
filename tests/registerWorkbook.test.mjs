import test from "node:test";
import assert from "node:assert/strict";
import { unzipSync, strFromU8 } from "fflate";
import { workbook } from "../src/components/admin/registerWorkbook.ts";

test("Excel export omits restricted columns, freezes the visible identity fields and preserves cell types", () => {
  const columns = [
    ["serial", "SL NO", "locked"],
    ["registration", "Registration", "code"],
    ["customer", "Customer", "text"],
    ["contact", "Contact", "phone"],
    ["make", "Make", "text"],
    ["model", "Model", "text"],
    ["delivery", "Delivery", "date"],
    ["price", "Asking price", "money"],
    ["notes", "Remarks", "text"],
  ].map(([key, label, type], i) => ({
    key,
    label,
    type,
    group: i < 6 ? "Identity" : "Other",
  }));
  const values = {
    serial: "1",
    registration: "00012",
    customer: "Hidden name",
    contact: "+911234567890",
    make: "A & B",
    model: "X",
    delivery: "2025-01-01",
    price: "90000.25",
    notes: "=1+1",
  };
  for (const restricted of [true, false]) {
    const fields = columns.map((c) => ({
      ...c,
      hidden: restricted && ["contact", "customer"].includes(c.key),
    }));
    const bytes = workbook(fields, 1, (_, c) => {
      assert.ok(!c.hidden);
      return values[c.key];
    });
    const files = unzipSync(bytes);
    const sheet = strFromU8(files["xl/worksheets/sheet1.xml"]);
    assert.match(
      strFromU8(files["xl/workbook.xml"]),
      /name="DATA PUNCHING SHEET"/,
    );
    assert.ok(
      sheet.includes(restricted ? 'topLeftCell="E3"' : 'topLeftCell="G3"'),
    );
    assert.ok(sheet.includes(restricted ? 'ref="A2:G3"' : 'ref="A2:I3"'));
    assert.ok(sheet.includes(restricted ? 'ref="A1:D1"' : 'ref="A1:F1"'));
    assert.equal(sheet.includes("Hidden name"), !restricted);
    assert.equal(sheet.includes("+911234567890"), !restricted);
    assert.match(sheet, />00012<\/t>/);
    assert.match(sheet, /A &amp; B/);
    assert.match(sheet, /<v>45658<\/v>/);
    assert.match(sheet, /<v>90000.25<\/v>/);
    assert.match(sheet, />=1\+1<\/t>/);
    assert.doesNotMatch(sheet, /<f>/);
  }
});
