import { test } from "node:test";
import assert from "node:assert/strict";
import {
  announcements, arrivalStatus, boardDate, boardLink, boardRows, boardStatus,
  cebuTime, demoHost, destination, flightCode, testsCell, testsSpoken,
} from "../src/data/board.ts";

const shelf = { title: "ShelfStock", period: "July – August 2026", category: "Web", tier: "feature",
  demo: "https://shelfstock-jer2x.vercel.app", github: "https://github.com/jasrulete/Shelfstock",
  tests: [{ count: 262, label: "API tests", ci: true }] };
const nexus = { title: "Nexus CRM", period: "July 2026 – Present", category: "Web", tier: "tile",
  demo: "https://nexus-crm-jer2x.vercel.app", github: "https://github.com/jasrulete/Nexus-CRM",
  tests: [{ count: 469, label: "unit tests", ci: true }, { count: 45, label: "end-to-end tests", ci: true }] };
const kitchen = { title: "Kitchen Line Supply (Shopify Theme)", period: "August 2026", category: "Web",
  tier: "tile", demo: "https://kitchen-line-supply.myshopify.com", demoPassword: "jer2x-kls",
  github: "https://github.com/jasrulete/shopify-kitchen-line-theme" };
const engine = { title: "research-engine", period: "October 2026", category: "Software", tier: "list",
  tests: [{ count: 504, label: "tests, no network", ci: false }] };
const thesis = { title: "Context-Aware Edge Security Framework", period: "June 2026", category: "Research", tier: "list" };
const ambot = { title: "AmBot (Trading Strategy Research)", period: "July 2026", category: "Research",
  tier: "list", github: "https://github.com/jasrulete/trading-research" };
const tool = { title: "Tool", period: "May 2026", category: "Web", tier: "list", github: "https://github.com/x/y" };
const odd = { title: "Odd", period: "June 2026", category: "Web", tier: "list", demo: "https://example.org" };

test("status: first match of LIVE, RESEARCH, SOURCE, BUILT", () => {
  assert.equal(boardStatus(shelf), "LIVE");
  assert.equal(boardStatus(thesis), "RESEARCH");
  assert.equal(boardStatus(ambot), "RESEARCH");
  assert.equal(boardStatus(tool), "SOURCE");
  assert.equal(boardStatus(engine), "BUILT");
});
test("link: DEMO, SOURCE or blank", () => {
  assert.equal(boardLink(shelf), "DEMO");
  assert.equal(boardLink(ambot), "SOURCE");
  assert.equal(boardLink(engine), "");
});
test("date: start month and two-digit year", () => {
  assert.equal(boardDate("July – August 2026"), "JUL 26");
  assert.equal(boardDate("July 2026 – Present"), "JUL 26");
  assert.equal(boardDate("October 2026"), "OCT 26");
  assert.equal(boardDate("2022 – Present"), "2022");
  assert.equal(boardDate(""), "");
});
test("flight codes and destinations", () => {
  assert.equal(flightCode(0), "JR-00");
  assert.equal(flightCode(1), "JR-01");
  assert.equal(flightCode(12), "JR-12");
  assert.equal(destination("Kitchen Line Supply (Shopify Theme)"), "KITCHEN LINE SUPPLY");
  assert.equal(destination("research-engine"), "RESEARCH-ENGINE");
});
test("tests cells and their spoken form", () => {
  assert.equal(testsCell(shelf.tests), "262");
  assert.equal(testsCell(nexus.tests), "469 + 45");
  assert.equal(testsCell(undefined), "");
  assert.equal(testsSpoken(nexus.tests), "469 unit tests, 45 end-to-end tests");
  assert.equal(testsSpoken(engine.tests), "504 tests, no network");
});
test("demo hosts", () => {
  assert.equal(demoHost(shelf.demo), "VERCEL");
  assert.equal(demoHost(kitchen.demo), "SHOPIFY");
  assert.equal(demoHost("https://example.org"), "");
});
test("arrivals mark only a current role", () => {
  assert.equal(arrivalStatus("July 2026 – Present"), "AT GATE");
  assert.equal(arrivalStatus("June 2026 – August 2026"), "");
});
test("Cebu time is UTC+8, 24-hour", () => {
  assert.equal(cebuTime(new Date("2026-12-13T05:22:00Z")), "13:22");
});
test("rows number flights from JR-01 in data order", () => {
  assert.deepEqual(boardRows([shelf, engine]), [
    { flight: "JR-01", date: "JUL 26", destination: "SHELFSTOCK", tests: "262",
      testsSpoken: "262 API tests", link: "DEMO", status: "LIVE" },
    { flight: "JR-02", date: "OCT 26", destination: "RESEARCH-ENGINE", tests: "504",
      testsSpoken: "504 tests, no network", link: "", status: "BUILT" },
  ]);
});
test("announcements come only from the data", () => {
  assert.deepEqual(announcements([shelf, nexus, kitchen, engine, thesis], { cebuTime: "13:22", loadMs: 664 }), [
    "JR-00 OS MODE NOW BOARDING AT GATE 0",
    "SHELFSTOCK: 262 API TESTS, RUN IN CI",
    "NEXUS CRM: 469 UNIT TESTS AND 45 END-TO-END TESTS, RUN IN CI",
    "RESEARCH-ENGINE: 504 TESTS, NO NETWORK",
    "SHELFSTOCK: LIVE ON VERCEL",
    "NEXUS CRM: LIVE ON VERCEL",
    "KITCHEN LINE SUPPLY: LIVE ON SHOPIFY, PASSWORD-GATED",
    "LOCAL TIME IN CEBU 13:22 (UTC+8)",
    "BOARD UPDATED IN 664 MS",
  ]);
});
test("announcements: no load line before load, no host when unknown, never PASS", () => {
  const list = announcements([odd, shelf], { cebuTime: "09:05", loadMs: null });
  assert.ok(list.includes("ODD: LIVE"));
  assert.ok(!list.some((s) => s.startsWith("BOARD UPDATED")));
  assert.ok(list.every((s) => !/\bPASS(ED|ES|ING)?\b/.test(s)));
});
