import ExcelJS from "exceljs";
import type { Branch, Category, Product, SiteData, Spec, StockStatus } from "./types";

/**
 * Turns the "KSN Website Data" workbook into site data.
 *
 * Columns are found by their header text (row 1), so the family can reorder
 * columns or add new ones without breaking the site. Renaming a header does
 * break it, which the "How to edit" tab warns about.
 */
export async function parseWorkbook(buffer: ArrayBuffer): Promise<SiteData> {
  const workbook = new ExcelJS.Workbook();
  await workbook.xlsx.load(buffer);
  const warnings: string[] = [];

  const categories = readTable(workbook, "Categories")
    .map((row): Category | null => {
      const id = slug(row.get("ID"));
      if (!id) return null;
      return {
        id,
        name: { en: row.get("Name (English)"), ne: row.get("Name (Nepali)") },
        order: Number(row.get("Display order")) || 999,
      };
    })
    .filter((c): c is Category => c !== null)
    .sort((a, b) => a.order - b.order);

  const branches = readTable(workbook, "Branches")
    .filter((row) => !isNo(row.get("Show on website")))
    .map((row): Branch | null => {
      const id = slug(row.get("ID"));
      if (!id) return null;
      return {
        id,
        name: { en: row.get("Name (English)"), ne: row.get("Name (Nepali)") },
        shop: { en: row.get("Shop name (English)"), ne: row.get("Shop name (Nepali)") },
        address: { en: row.get("Address (English)"), ne: row.get("Address (Nepali)") },
        phones: splitList(row.get("Phone numbers")),
        whatsapp: row.get("WhatsApp number"),
        mapUrl: row.get("Google Maps link"),
        hours: row.get("Opening hours"),
      };
    })
    .filter((b): b is Branch => b !== null);

  const stock = readStock(workbook, branches, warnings);
  const categoryIds = new Set(categories.map((c) => c.id));

  const products = readTable(workbook, "Products")
    .filter((row) => !isNo(row.get("Show on website")))
    .map((row): Product | null => {
      const id = slug(row.get("ID"));
      const nameEn = row.get("Name (English)");
      if (!id || !nameEn) return null;
      const categoryId = slug(row.get("Category"));
      if (!categoryIds.has(categoryId)) {
        warnings.push(`Product "${id}" has category "${categoryId}", which is not on the Categories tab.`);
      }
      return {
        id,
        name: { en: nameEn, ne: row.get("Name (Nepali)") },
        categoryId,
        brand: row.get("Brand"),
        price: parsePrice(row.get("Starting price (Rs.)")),
        specs: parseSpecs(row.get("Specs (one per line)")),
        description: { en: row.get("Description (English)"), ne: row.get("Description (Nepali)") },
        photos: splitLines(row.get("Photo link")),
        featured: isYes(row.get("Featured on home page")),
        stock: stock.get(id) ?? {},
      };
    })
    .filter((p): p is Product => p !== null);

  const seen = new Set<string>();
  for (const p of products) {
    if (seen.has(p.id)) warnings.push(`Product ID "${p.id}" is used more than once.`);
    seen.add(p.id);
  }

  return { products, categories, branches, warnings };
}

type Row = { get: (header: string) => string };

function readTable(workbook: ExcelJS.Workbook, sheetName: string): Row[] {
  const sheet = workbook.getWorksheet(sheetName);
  if (!sheet) throw new Error(`The sheet has no "${sheetName}" tab. Tab names must not be changed.`);

  const headers = new Map<string, number>();
  sheet.getRow(1).eachCell((cell, col) => {
    headers.set(normalize(cell.text), col);
  });

  const rows: Row[] = [];
  sheet.eachRow((row, rowNumber) => {
    if (rowNumber === 1) return;
    rows.push({
      get(header) {
        const col = headers.get(normalize(header));
        if (!col) return "";
        return cellText(row.getCell(col));
      },
    });
  });
  return rows;
}

function readStock(workbook: ExcelJS.Workbook, branches: Branch[], warnings: string[]) {
  const result = new Map<string, Record<string, StockStatus>>();
  const sheet = workbook.getWorksheet("Stock");
  if (!sheet) throw new Error('The sheet has no "Stock" tab. Tab names must not be changed.');

  // Branch columns are headed with the branch's ID (any case, spaces allowed:
  // "Red Panda Auto" matches red-panda-auto). A location or shop name also
  // works when only one branch has it; two shops in Birtamod need their IDs.
  const branchByHeader = new Map<string, string>();
  const counts = new Map<string, number>();
  for (const b of branches) for (const k of [b.name.en, b.shop.en]) if (k) counts.set(normalize(k), (counts.get(normalize(k)) ?? 0) + 1);
  for (const b of branches) {
    for (const k of [b.name.en, b.shop.en]) if (k && counts.get(normalize(k)) === 1) branchByHeader.set(normalize(k), b.id);
  }
  for (const b of branches) branchByHeader.set(normalize(b.id), b.id);
  for (const b of branches) branchByHeader.set(normalize(b.id.replace(/-/g, " ")), b.id);

  let idCol = 0;
  const branchCols: { col: number; branchId: string }[] = [];
  sheet.getRow(1).eachCell((cell, col) => {
    const header = normalize(cell.text);
    if (header === "product id") idCol = col;
    else if (header === "product name") return;
    else if (branchByHeader.has(header)) branchCols.push({ col, branchId: branchByHeader.get(header)! });
    else if (header) warnings.push(`Stock tab column "${cell.text}" doesn't match any branch name.`);
  });
  if (!idCol) throw new Error('The Stock tab has no "Product ID" column.');

  sheet.eachRow((row, rowNumber) => {
    if (rowNumber === 1) return;
    const id = slug(cellText(row.getCell(idCol)));
    if (!id) return;
    const entry: Record<string, StockStatus> = {};
    for (const { col, branchId } of branchCols) {
      const status = parseStatus(cellText(row.getCell(col)));
      if (status) entry[branchId] = status;
    }
    result.set(id, entry);
  });
  return result;
}

function cellText(cell: ExcelJS.Cell): string {
  try {
    return (cell.text ?? "").trim();
  } catch {
    return "";
  }
}

function normalize(s: string): string {
  return s.trim().toLowerCase().replace(/\s+/g, " ");
}

/** IDs are compared lowercase with dashes, so "Mahindra 575" and "mahindra-575" match. */
function slug(s: string): string {
  return s.trim().toLowerCase().replace(/\s+/g, "-");
}

function isYes(s: string): boolean {
  return /^(yes|y|true|हो)$/i.test(s.trim());
}

function isNo(s: string): boolean {
  return /^(no|n|false|होइन)$/i.test(s.trim());
}

function parsePrice(s: string): number | null {
  // Accept "1850000", "18,50,000", "Rs. 1,850,000". Devanagari digits too.
  const digits = s
    .replace(/[०-९]/g, (d) => String("०१२३४५६७८९".indexOf(d)))
    .replace(/[^0-9.]/g, "");
  const n = Number(digits);
  return digits && Number.isFinite(n) && n > 0 ? Math.round(n) : null;
}

function parseStatus(s: string): StockStatus | null {
  const v = normalize(s);
  if (!v) return null;
  if (v.startsWith("in")) return "in";
  if (v.startsWith("low")) return "low";
  if (v.startsWith("out")) return "out";
  return null;
}

function parseSpecs(s: string): Spec[] {
  return splitLines(s).map((line) => {
    const i = line.indexOf(":");
    if (i === -1) return { label: "", value: line };
    return { label: line.slice(0, i).trim(), value: line.slice(i + 1).trim() };
  });
}

function splitLines(s: string): string[] {
  return s
    .split(/\r?\n/)
    .map((x) => x.trim())
    .filter(Boolean);
}

function splitList(s: string): string[] {
  return s
    .split(/[,\n;]/)
    .map((x) => x.trim())
    .filter(Boolean);
}
