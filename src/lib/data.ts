import { readFile } from "node:fs/promises";
import path from "node:path";
import { cacheLife, cacheTag } from "next/cache";
import { parseWorkbook } from "./parse-sheet";
import type { SiteData } from "./types";

/**
 * Google Sheet the site reads from ("KSN Website Data").
 * Override with KSN_SHEET_ID in .env.local if the sheet is ever replaced.
 */
const DEFAULT_SHEET_ID = "1IZxgfpilUuxb5eEDKgA-BhUL32-WhDaKCD1_uIBu3JI";

const XLSX_TYPE = "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet";

/**
 * All site data, cached and refreshed from the sheet every few minutes
 * (see the "sheet" profile in next.config.ts).
 *
 * KSN_DATA_SOURCE=sample reads data/sample.xlsx instead of the live sheet.
 * In development, if the live sheet can't be read, it falls back to the sample.
 */
export async function getSiteData(): Promise<SiteData> {
  "use cache";
  cacheLife("sheet");
  cacheTag("sheet");

  if (process.env.KSN_DATA_SOURCE === "sample") return loadSample();

  try {
    const data = await parseWorkbook(await downloadSheet());
    for (const w of data.warnings) console.warn(`[sheet] ${w}`);
    return data;
  } catch (err) {
    if (process.env.NODE_ENV === "development") {
      console.warn(`[sheet] ${(err as Error).message}\n[sheet] Using data/sample.xlsx instead.`);
      return loadSample();
    }
    throw err;
  }
}

async function downloadSheet(): Promise<ArrayBuffer> {
  const id = process.env.KSN_SHEET_ID || DEFAULT_SHEET_ID;
  const res = await fetch(`https://docs.google.com/spreadsheets/d/${id}/export?format=xlsx`, {
    redirect: "follow",
  }).catch((err: Error) => {
    throw new Error(`Couldn't reach Google Sheets (${err.cause ?? err.message}). Check the internet connection.`);
  });
  const type = res.headers.get("content-type") ?? "";
  if (!res.ok || !type.startsWith(XLSX_TYPE)) {
    throw new Error(
      `Couldn't download the Google Sheet (HTTP ${res.status}, ${type || "no content type"}). ` +
        `Check that it is shared as "Anyone with the link can view".`,
    );
  }
  return res.arrayBuffer();
}

async function loadSample(): Promise<SiteData> {
  const file = await readFile(path.join(process.cwd(), "data", "sample.xlsx"));
  return parseWorkbook(file.buffer.slice(file.byteOffset, file.byteOffset + file.byteLength) as ArrayBuffer);
}

export async function getProduct(id: string) {
  const data = await getSiteData();
  return data.products.find((p) => p.id === id) ?? null;
}
