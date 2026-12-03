/**
 * `mobile: none` 선언 — 모바일 화면을 만들지 않는 프로젝트(데스크톱 · 반응형만)는
 * 모바일 섹션 · 390 프레임 · safe-area 검사가 "해당 없음"으로 빠져야 한다.
 * 선언이 없으면 예전처럼 모바일 섹션을 요구해야 한다 (다른 프로젝트 회귀 방지).
 */
import test from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { run, fixture } from "./helpers.mjs";
import { parseMobilePolicy } from "../scripts/lib/layout-rules.mjs";

const rules = readFileSync(fixture("design-rules.md"), "utf-8");
// 정답지에서 "## G. 모바일 특화" 섹션을 통째로 뺀다
const withoutMobile = rules.replace(
  /^## G\. 모바일 특화[\s\S]*?(?=^## )/m,
  "",
);

function writeTmp(text) {
  const file = path.join(mkdtempSync(path.join(tmpdir(), "dfh-mobile-")), "design-rules.md");
  writeFileSync(file, text);
  return file;
}

test("parseMobilePolicy · 선언이 있을 때만 none", () => {
  assert.equal(parseMobilePolicy("## 15. 화면 크기\n\nmobile: none\n"), "none");
  assert.equal(parseMobilePolicy("  mobile: none  \r\n"), "none");
  assert.equal(parseMobilePolicy("- mobile: none 이라고 적으면 된다"), "used");
  assert.equal(parseMobilePolicy(rules), "used");
  assert.equal(parseMobilePolicy(""), "used");
});

test("정답지에서 모바일 섹션이 실제로 빠졌다", () => {
  assert.ok(rules.includes("## G. 모바일 특화"));
  assert.ok(!withoutMobile.includes("## G. 모바일 특화"));
});

test("선언 없이 모바일 섹션이 없으면 verify-design-rules 가 거부한다", () => {
  const r = run("verify-design-rules.mjs", ["--path", writeTmp(withoutMobile)]);
  assert.notEqual(r.code, 0);
  assert.match(r.out, /섹션 G\. 모바일 특화/);
});

test("mobile: none 이면 모바일 섹션 없이 모바일 검사가 해당 없음으로 빠진다", () => {
  const r = run("verify-design-rules.mjs", [
    "--path",
    writeTmp(`${withoutMobile}\n## Z. 화면 크기\n\nmobile: none\n`),
  ]);
  assert.match(r.out, /모바일 미사용 선언/);
  assert.doesNotMatch(r.out, /섹션 G\. 모바일 특화/);
  assert.doesNotMatch(r.out, /모바일 섹션 파싱/);
  assert.doesNotMatch(r.out, /모바일\(size\)/);
});
