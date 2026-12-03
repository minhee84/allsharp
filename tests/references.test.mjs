import { test } from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { checkReferenceBoard, countBoardRefs } from "../scripts/lib/reference-rules.mjs";
import { fileNameFor, validateSources } from "../scripts/capture-refs.mjs";

const KEY = "oWDrnexiwnDqEUn3Tg7gdT";
const ref = (concept, n, fileKey = KEY) => ({ id: `${concept.toLowerCase()}-${n}`, concept, pattern: "dashboard", fileKey, nodeId: `8:${n}`, origin: "출처" });
const fullBoard = () => ({
  board: { name: "레퍼런스 보드", fileKey: KEY, syncedAt: "2026-12-03", analysis: { A: "3:148", B: "3:341", C: "3:534" } },
  figma: ["A", "B", "C"].flatMap((c, i) => [1, 2].map((n) => ref(c, i * 10 + n))),
});
function check(cfg) {
  const dir = mkdtempSync(join(tmpdir(), "refs-"));
  const file = join(dir, "sources.json");
  if (cfg) writeFileSync(file, JSON.stringify(cfg));
  return checkReferenceBoard(file);
}

test("게이트 1 · 보드 등록 + 컨셉별 2건 + 7축 분석이면 통과 (PC 이미지 파일 없어도)", () => {
  const checks = check(fullBoard());
  assert.deepEqual(checks.map((c) => c.pass), [true, true, true], JSON.stringify(checks, null, 2));
});

test("게이트 1 · 한 컨셉이 1건이면 실패하고 부족 컨셉을 알려준다", () => {
  const cfg = fullBoard();
  cfg.figma = cfg.figma.filter((f) => f.id !== "c-22");
  const [, concept] = check(cfg);
  assert.equal(concept.pass, false);
  assert.match(concept.detail, /부족: C/);
});

test("게이트 1 · 보드가 없으면 세 항목 모두 실패", () => {
  assert.deepEqual(check(null).map((c) => c.pass), [false, false, false]);
  const { figma } = fullBoard();
  assert.deepEqual(check({ figma }).map((c) => c.pass), [false, false, false]);
});

test("게이트 1 · 7축 분석 노드가 빠진 컨셉을 알려준다", () => {
  const cfg = fullBoard();
  delete cfg.board.analysis.B;
  const [, , analysis] = check(cfg);
  assert.equal(analysis.pass, false);
  assert.match(analysis.detail, /B/);
});

test("countBoardRefs · 다른 Figma 파일 · common 은 컨셉 건수에 들어가지 않는다", () => {
  const cfg = fullBoard();
  cfg.figma.push(ref("A", 91, "GsE0cb9nUMj0h9BFuEQbEl"), ref("common", 92));
  assert.deepEqual(countBoardRefs(cfg), { A: 2, B: 2, C: 2 });
});

test("capture-refs · figma 항목은 fileKey·nodeId·origin 을 검사한다", () => {
  const ok = { id: "krds-tab", concept: "A", pattern: "shell", fileKey: "GsE0cb9nUMj0h9BFuEQbEl", nodeId: "340:31688", origin: "KRDS" };
  assert.deepEqual(validateSources({ figma: [ok] }), []);
  const errs = validateSources({ figma: [{ ...ok, fileKey: "x", nodeId: "340-31688", origin: "" }] });
  for (const re of [/fileKey/, /nodeId/, /origin/]) assert.ok(errs.some((e) => re.test(e)), `${re}: ${errs}`);
});

test("capture-refs · 파일명 규칙과 sources 검증", () => {
  assert.equal(fileNameFor({ concept: "C", id: "fiori-table", pattern: "data-grid" }), "C-fiori-table-data-grid.png");
  const errs = validateSources({
    sources: [
      { id: "ok-one", concept: "A", pattern: "shell", url: "https://example.org" },
      { id: "Bad_ID", concept: "Z", pattern: "nope", url: "http://x" },
      { id: "ok-one", concept: "B", pattern: "form", url: "https://e.org", capture: "selector" },
    ],
    manual: [{ id: "m1", concept: "B", pattern: "dashboard" }],
  });
  for (const re of [/kebab/, /concept/, /pattern/, /https/, /중복/, /selector 필수/, /file 필수/]) {
    assert.ok(errs.some((e) => re.test(e)), `${re} 기대: ${errs.join(" | ")}`);
  }
});
