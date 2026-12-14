import { after, before, test } from "node:test";
import assert from "node:assert/strict";
import { createServer, type ViteDevServer } from "vite";
import { boardStatus, type BoardProject } from "../src/data/board.ts";

type Prose = BoardProject & { summary: string; description: string; outcome: string };
let vite: ViteDevServer;
let projects: Prose[];
before(async () => {
  vite = await createServer({ configFile: false, base: "/portfolio/", logLevel: "silent",
    server: { middlewareMode: true, hmr: false, ws: false }, appType: "custom" });
  projects = (await vite.ssrLoadModule("/src/data/profile.ts")).profile.projects;
});
after(() => vite.close());

test("statuses in data order", () => {
  assert.deepEqual(projects.map(boardStatus),
    ["LIVE", "LIVE", "LIVE", "BUILT", "LIVE", "RESEARCH", "RESEARCH", "RESEARCH"]);
});
test("every stated test count is already in that project's prose, and CI only where it says so", () => {
  for (const p of projects) for (const t of p.tests ?? []) {
    assert.ok(`${p.summary} ${p.description} ${p.outcome}`.includes(String(t.count)), `${p.title} ${t.count}`);
    assert.equal(t.ci, p.outcome.includes("GitHub Actions"), `${p.title} ci`);
  }
});
test("a demo password is the one the prose states", () => {
  for (const p of projects) if (p.demoPassword) assert.ok(p.outcome.includes(p.demoPassword), p.title);
});
