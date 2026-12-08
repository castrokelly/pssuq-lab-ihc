import { createHash } from "node:crypto";
import { isDeepStrictEqual } from "node:util";
import { pilotContent, pilotSource } from "./pilot-pt-br.ts";
import { INSTRUMENT_VERSION, SCALES } from "./pssuq.ts";

export type InstrumentCatalogRow = {
  instrumentVersion: string;
  language: string;
  itemCount: number;
  sourceCitation: string;
  reviewedAt: Date | null;
  contentText: string;
  contentSha256: string;
};

function isObject(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function hasText(value: unknown): value is string {
  return typeof value === "string" && value.trim().length > 0;
}

function readLabel(value: unknown): string {
  return typeof value === "string"
    ? value.trim().replace(/\s+/g, " ").replace(/\.$/, "").toLowerCase()
    : "";
}

/** Check the recorded review and the SHA-256 of the exact PostgreSQL content::text bytes. */
export function isReviewedCatalog(row: InstrumentCatalogRow): boolean {
  if (row.instrumentVersion !== INSTRUMENT_VERSION || row.language !== "en"
      || row.itemCount !== SCALES.overall.length || !hasText(row.sourceCitation)
      || !(row.reviewedAt instanceof Date) || !Number.isFinite(row.reviewedAt.getTime())
      || row.reviewedAt.getTime() > Date.now() || !hasText(row.contentText)) {
    return false;
  }

  const digest = createHash("sha256").update(row.contentText, "utf8").digest("hex");
  if (digest !== row.contentSha256) return false;

  let content: unknown;
  try {
    content = JSON.parse(row.contentText);
  } catch {
    return false;
  }

  if (!isObject(content) || !hasText(content.instructions) || !isObject(content.scale)) return false;
  const { min, max, minLabel, maxLabel, notApplicable } = content.scale;
  if (min !== 1 || max !== 7 || readLabel(minLabel) !== "strongly agree"
      || readLabel(maxLabel) !== "strongly disagree") return false;
  const naLabel = readLabel(notApplicable);
  const naLabels = ["na", "n/a", "not applicable", "not applicable (na)", "not applicable (n/a)",
    "na (not applicable)", "n/a (not applicable)"];
  if (!naLabels.includes(naLabel)) return false;

  if (!Array.isArray(content.items) || content.items.length !== row.itemCount) return false;
  const texts = new Set<string>();
  for (const [index, item] of content.items.entries()) {
    if (!isObject(item) || item.number !== index + 1 || !hasText(item.text)) return false;
    if ("note" in item && !hasText(item.note)) return false;
    texts.add(item.text.normalize("NFC").trim().replace(/\s+/g, " ").toLowerCase());
  }
  return texts.size === row.itemCount;
}

export function isCollectionCatalog(row: InstrumentCatalogRow): boolean {
  if (row.language === "en") return isReviewedCatalog(row);
  if (row.language !== "pt-BR" || row.instrumentVersion !== INSTRUMENT_VERSION
      || row.itemCount !== SCALES.overall.length || row.sourceCitation !== pilotSource
      || row.reviewedAt !== null || !hasText(row.contentText)) return false;
  if (createHash("sha256").update(row.contentText, "utf8").digest("hex") !== row.contentSha256) return false;
  try {
    return isDeepStrictEqual(JSON.parse(row.contentText), pilotContent);
  } catch {
    return false;
  }
}
