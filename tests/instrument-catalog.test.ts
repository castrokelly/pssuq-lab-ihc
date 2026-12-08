import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { readFile } from "node:fs/promises";
import { test } from "node:test";
import { isCollectionCatalog, isReviewedCatalog, type InstrumentCatalogRow } from "../src/domain/instrument-catalog.ts";
import { pilotContent, pilotSource } from "../src/domain/pilot-pt-br.ts";

test("a cópia de revisão do piloto contém as mesmas instruções, itens e nota do formulário", async () => {
  const handout = await readFile(new URL("../docs/PRE_TRADUCAO_PSSUQ_V3_PT_BR.md", import.meta.url), "utf8");
  assert.ok(handout.includes(pilotContent.instructions));
  const statements = [...handout.matchAll(/^(\d+)\. (.+)$/gm)].map((match) => [Number(match[1]), match[2].trimEnd()]);
  assert.deepEqual(statements, pilotContent.items.map(({ number, text }) => [number, text]));
  assert.equal(statements.length, 16);
  assert.ok(handout.includes(pilotContent.items[12].note!));
  for (const label of [pilotContent.scale.minLabel, pilotContent.scale.maxLabel, pilotContent.scale.notApplicable]) {
    assert.ok(handout.includes(label));
  }
});

// Synthetic fixtures exercise the storage contract without shipping participant text.
const instructions = "Synthetic instructions";
const scale = {
  min: 1, max: 7, minLabel: "Strongly agree", maxLabel: "Strongly disagree", notApplicable: "Not applicable",
};
const items = Array.from({ length: 16 }, (_, index) => ({ number: index + 1, text: `Synthetic item ${index + 1}` }));
const catalog = { instructions, scale, items };

function row(contentText = JSON.stringify(catalog)): InstrumentCatalogRow {
  return {
    instrumentVersion: "PSSUQ-3",
    language: "en",
    itemCount: 16,
    sourceCitation: "Synthetic test source",
    reviewedAt: new Date("2020-01-01T00:00:00Z"),
    contentText,
    contentSha256: createHash("sha256").update(contentText, "utf8").digest("hex"),
  };
}

test("catálogo completo aceita somente o hash do texto recebido do PostgreSQL", () => {
  const formatted = row(JSON.stringify({ ...catalog, instructions: "Synthetic • instructions" }, null, 2));
  assert.equal(isReviewedCatalog(formatted), true);
  assert.equal(isReviewedCatalog({ ...formatted, contentText: formatted.contentText.trimEnd() + " " }), false);
  assert.equal(isReviewedCatalog({ ...formatted, contentSha256: "0".repeat(64) }), false);
});

test("abertura requer versão, idioma, contagem, fonte e revisão concluída", () => {
  const incomplete: Partial<InstrumentCatalogRow>[] = [
    { instrumentVersion: "PSSUQ-2" }, { language: "pt" }, { itemCount: 19 }, { sourceCitation: " " },
    { reviewedAt: null }, { reviewedAt: new Date(NaN) }, { reviewedAt: new Date(Date.now() + 86_400_000) },
  ];
  for (const change of incomplete) assert.equal(isReviewedCatalog({ ...row(), ...change }), false);
});

test("coleta experimental aceita somente a edição exata do piloto brasileiro", () => {
  const pilot = { ...row(JSON.stringify(pilotContent)), language: "pt-BR", reviewedAt: null, sourceCitation: pilotSource };
  assert.equal(isCollectionCatalog(row()), true);
  assert.equal(isReviewedCatalog(pilot), false);
  assert.equal(isCollectionCatalog(pilot), true);
  for (const overrides of [{ language: "pt" }, { instrumentVersion: "PSSUQ-2" }, { itemCount: 15 },
    { sourceCitation: "Outra" }, { reviewedAt: new Date() }, { contentSha256: "0".repeat(64) }]) {
    assert.equal(isCollectionCatalog({ ...pilot, ...overrides }), false);
  }
  const modified = row(JSON.stringify({ ...pilotContent, instructions: "Instruções diferentes" }));
  assert.equal(isCollectionCatalog({ ...pilot, contentText: modified.contentText, contentSha256: modified.contentSha256 }), false);
});

test("conteúdo exige instruções e a escala original com opção não aplicável", () => {
  for (const text of ["", "{", "null", "[]"]) assert.equal(isReviewedCatalog(row(text)), false);
  for (const content of [
    { ...catalog, instructions: " " },
    { ...catalog, scale: null },
    ...[{ min: 0 }, { max: 5 }, { minLabel: scale.maxLabel }, { maxLabel: scale.minLabel },
      { notApplicable: "" }, { notApplicable: "Neutral" }]
      .map((change) => ({ ...catalog, scale: { ...scale, ...change } })),
  ]) assert.equal(isReviewedCatalog(row(JSON.stringify(content))), false);
});

test("variações tipográficas e abreviações documentadas preservam a direção dos extremos", () => {
  for (const notApplicable of ["N/A", "NA", "Not applicable.", "Not applicable (NA)", "N/A (not applicable)"]) {
    const anchors = { ...scale, minLabel: " STRONGLY\nAGREE ", maxLabel: "strongly disagree.", notApplicable };
    assert.equal(isReviewedCatalog(row(JSON.stringify({ ...catalog, scale: anchors }))), true);
  }
});

test("nota explicativa do item 13 pode acompanhar o texto e integra o hash", () => {
  const withNote = items.map((item) => item.number === 13 ? { ...item, note: "Synthetic interface note" } : item);
  const reviewed = row(JSON.stringify({ ...catalog, items: withNote }));
  assert.equal(isReviewedCatalog(reviewed), true);
  const original = row();
  assert.equal(isReviewedCatalog({ ...reviewed, contentSha256: original.contentSha256 }), false);
  for (const note of [" ", null, false]) {
    const invalid = items.map((item) => item.number === 13 ? { ...item, note } : item);
    assert.equal(isReviewedCatalog(row(JSON.stringify({ ...catalog, items: invalid }))), false);
  }
});

test("cada posição exige número sequencial e texto distinto", () => {
  for (const invalidItems of [
    items.slice(1), [...items, { number: 17, text: "Extra" }], items.toReversed(),
    [null, ...items.slice(1)], [{ ...items[0], number: "1" }, ...items.slice(1)],
    [{ ...items[0], text: " " }, ...items.slice(1)],
    [{ ...items[0], text: " SYNTHETIC  ITEM 2 " }, ...items.slice(1)],
  ]) assert.equal(isReviewedCatalog(row(JSON.stringify({ ...catalog, items: invalidItems }))), false);
});
