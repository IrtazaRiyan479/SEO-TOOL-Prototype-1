import { describe, expect, it } from "vitest";
import ExcelJS from "exceljs";

describe("excel workbook", () => {
  it("writes and reads sheets back", async () => {
    const workbook = new ExcelJS.Workbook();
    const sheet = workbook.addWorksheet("Readme");
    sheet.addRow(["note", "source", "as_of"]);
    sheet.addRow(["Orbit Rank export", "orbit-rank", "2026-01-01"]);
    const buffer = await workbook.xlsx.writeBuffer();
    const read = new ExcelJS.Workbook();
    await read.xlsx.load(buffer);
    expect(read.getWorksheet("Readme")?.getRow(2).getCell(1).value).toBe("Orbit Rank export");
  });
});
