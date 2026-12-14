// What the departure board says about each project, derived only from the
// data in profile.ts. No runtime imports, so Node's test runner can load it.

export type TestCount = { count: number; label: string; ci: boolean };

export type BoardProject = {
  title: string;
  period: string;
  category: string;
  tier: string;
  demo?: string;
  github?: string;
  tests?: readonly TestCount[];
  demoPassword?: string;
};

export type Status = "LIVE" | "RESEARCH" | "SOURCE" | "BUILT";
export type LinkLabel = "DEMO" | "SOURCE" | "";

export type BoardRow = {
  flight: string;
  date: string;
  destination: string;
  tests: string;
  testsSpoken: string;
  link: LinkLabel;
  status: Status;
};

export const OS_ROW = {
  flight: "JR-00",
  destination: "OS MODE",
  gate: "GATE 0",
  status: "BOARDING",
} as const;

const MONTHS = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];
const MONTH_RE = new RegExp(`\\b(${MONTHS.join("|")})\\b`);
const YEAR_RE = /\b(\d{4})\b/;

const CEBU = new Intl.DateTimeFormat("en-GB", {
  timeZone: "Asia/Manila",
  hour: "2-digit",
  minute: "2-digit",
  hourCycle: "h23",
});

/** First match wins: a demo, then research, then a repo, then built. */
export function boardStatus(p: BoardProject): Status {
  if (p.demo) return "LIVE";
  if (p.category === "Research") return "RESEARCH";
  if (p.github) return "SOURCE";
  return "BUILT";
}

export function boardLink(p: BoardProject): LinkLabel {
  if (p.demo) return "DEMO";
  if (p.github) return "SOURCE";
  return "";
}

/** "July – August 2026" → "JUL 26": the start month with its year. */
export function boardDate(period: string): string {
  const start = period.split("–")[0];
  const month = start.match(MONTH_RE)?.[1];
  const year = (start.match(YEAR_RE) ?? period.match(YEAR_RE))?.[1];
  if (!year) return "";
  if (!month) return year;
  return `${month.slice(0, 3).toUpperCase()} ${year.slice(2)}`;
}

export function flightCode(index: number): string {
  return `JR-${String(index).padStart(2, "0")}`;
}

/** The title without its parenthetical, in capitals. */
export function destination(title: string): string {
  return title.replace(/\s*\(.*?\)/g, "").trim().toUpperCase();
}

export function testsCell(tests?: readonly TestCount[]): string {
  return (tests ?? []).map((t) => t.count).join(" + ");
}

export function testsSpoken(tests?: readonly TestCount[]): string {
  return (tests ?? []).map((t) => `${t.count} ${t.label}`).join(", ");
}

export function demoHost(url: string): string {
  const host = new URL(url).hostname;
  if (host.endsWith(".vercel.app")) return "VERCEL";
  if (host.endsWith(".myshopify.com")) return "SHOPIFY";
  return "";
}

/** Only a role that is still going is at the gate. */
export function arrivalStatus(period: string): "AT GATE" | "" {
  return /\bPresent\b/.test(period) ? "AT GATE" : "";
}

export function cebuTime(date: Date): string {
  return CEBU.format(date);
}

export function boardRows(projects: readonly BoardProject[]): BoardRow[] {
  return projects.map((p, i) => ({
    flight: flightCode(i + 1),
    date: boardDate(p.period),
    destination: destination(p.title),
    tests: testsCell(p.tests),
    testsSpoken: testsSpoken(p.tests),
    link: boardLink(p),
    status: boardStatus(p),
  }));
}

/** The ticker's lines, each a fact the data already states. */
export function announcements(
  projects: readonly BoardProject[],
  extra: { cebuTime: string; loadMs: number | null },
): string[] {
  const lines = [`${OS_ROW.flight} ${OS_ROW.destination} NOW BOARDING AT ${OS_ROW.gate}`];
  for (const p of projects) {
    if (!p.tests?.length) continue;
    const counts = p.tests.map((t) => `${t.count} ${t.label.toUpperCase()}`).join(" AND ");
    const ci = p.tests.every((t) => t.ci) ? ", RUN IN CI" : "";
    lines.push(`${destination(p.title)}: ${counts}${ci}`);
  }
  for (const p of projects) {
    if (!p.demo) continue;
    const host = demoHost(p.demo);
    const on = host ? ` ON ${host}` : "";
    const gated = p.demoPassword ? ", PASSWORD-GATED" : "";
    lines.push(`${destination(p.title)}: LIVE${on}${gated}`);
  }
  lines.push(`LOCAL TIME IN CEBU ${extra.cebuTime} (UTC+8)`);
  if (extra.loadMs !== null) lines.push(`BOARD UPDATED IN ${extra.loadMs} MS`);
  return lines;
}
