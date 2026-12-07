import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { test } from "node:test";
import { isReviewedCatalog, type InstrumentCatalogRow } from "../src/domain/instrument-catalog.ts";
import { getPool } from "../src/server/db.ts";

test("o catálogo da migração reproduz Q1–Q16 e a nota de Q13 da tabela 4 revisada", async (t) => {
  const pool = getPool();
  t.after(() => pool.end());
  const { rows } = await pool.query<InstrumentCatalogRow>(
    `SELECT instrument_version AS "instrumentVersion", language, item_count AS "itemCount",
            content::text AS "contentText", content_sha256 AS "contentSha256",
            source_citation AS "sourceCitation", protocol_reviewed_at AS "reviewedAt"
     FROM instrument_snapshot WHERE content->'review'->>'scope' = 'English item wording, Table 4'`,
  );
  assert.equal(rows.length, 1);
  const catalog = rows[0];
  assert.ok(isReviewedCatalog(catalog));
  const { items, review } = JSON.parse(catalog.contentText) as {
    items: { number: number; text: string; note?: string }[];
    review: { date: string; reviewers: string[] };
  };
  assert.equal(review.date, "2026-12-06");
  assert.deepEqual(review.reviewers, ["Kelly Christine Alvarenga de Castro", "Gotardo Campara"]);
  const statements = items.map((item) => item.text).join("\n");
  assert.equal(createHash("sha256").update(statements).digest("hex"),
    "30168513e296425091bcd2967c6ecb866641378883e80809f9fcdcdae18ac11c");
  assert.deepEqual(items.filter((item) => item.note).map((item) => item.number), [13]);
  assert.equal(createHash("sha256").update(items[12].note!).digest("hex"),
    "0995f621648bab32453fd42c0119825adc8cd2fc59426a48e4f0d5e74c890e23");
});
