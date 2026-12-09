export type SecurityHit = {
  block: boolean;
  score: number;
  category: string;
  rule: string;
};

type Sample = {
  path: string;
  query: string;
  header: string;
  body: string;
  userAgent: string;
};

const EMPTY: SecurityHit = { block: false, score: 0, category: "ok", rule: "" };

function decodeLayer(value: string) {
  let current = value.slice(0, 20_000);
  for (let i = 0; i < 2; i += 1) {
    try {
      const next = decodeURIComponent(current.replace(/\+/g, " "));
      if (next === current) break;
      current = next;
    } catch {
      break;
    }
  }
  return current;
}

function rule(category: string, id: string, score: number, blockAt = 70): SecurityHit | null {
  if (score < 40) return null;
  return { block: score >= blockAt, score, category, rule: id };
}

function best(hits: Array<SecurityHit | null>): SecurityHit {
  const found = hits.filter((hit): hit is SecurityHit => Boolean(hit));
  if (found.length === 0) return EMPTY;
  return found.sort((a, b) => b.score - a.score)[0];
}

function inspectText(value: string, where: "path" | "query" | "header" | "body"): SecurityHit | null {
  const text = decodeLayer(value);
  if (!text.trim()) return null;
  const hits: Array<SecurityHit | null> = [];

  if (/\bunion\b[\s\S]{0,80}\bselect\b/i.test(text) || /\bselect\b[\s\S]{0,40}\bfrom\b[\s\S]{0,40}\binformation_schema\b/i.test(text)) {
    hits.push(rule("sql", "sqli.union", 95));
  }
  if (/'\s*(or|and)\s+('?\w+'?\s*=\s*'?\w+'?|\d+\s*=\s*\d+)/i.test(text) || /\b(or|and)\b\s+\d+\s*=\s*\d+/i.test(text)) {
    hits.push(rule("sql", "sqli.boolean", 90));
  }
  if (/;\s*(drop|delete|insert|update|alter|truncate|create)\b/i.test(text) || /\b(pg_sleep|sleep|benchmark|xp_cmdshell|load_file|into\s+outfile)\s*\(/i.test(text)) {
    hits.push(rule("sql", "sqli.stacked", 96));
  }
  if (/(?:^|[^a-z])(@@version|information_schema|pg_catalog|sysobjects)(?:[^a-z]|$)/i.test(text) && /('|--|\/\*|\bselect\b)/i.test(text)) {
    hits.push(rule("sql", "sqli.meta", 88));
  }

  if (/<\s*script\b|<\s*iframe\b|<\s*object\b|<\s*embed\b/i.test(text)) hits.push(rule("xss", "xss.markup", 90));
  if (/javascript\s*:|data\s*:\s*text\/html/i.test(text)) hits.push(rule("xss", "xss.protocol", 86));
  if (/\bon[a-z]{3,}\s*=\s*["']?[^"'\s>]*javascript/i.test(text) || /<\s*svg\b[^>]*\bon[a-z]+\s*=/i.test(text)) {
    hits.push(rule("xss", "xss.handler", 84));
  }

  if (/\.\.[/\\]|\.%2e%2e|%2e%2e[%/\\]/i.test(text) || /\/etc\/passwd|\/proc\/self|\\windows\\win\.ini/i.test(text)) {
    hits.push(rule("file", "path.traversal", 94));
  }
  if (where === "path" && /(?:^|\/)(?:\.env|\.git|\.svn|\.aws|wp-admin|wp-login|xmlrpc\.php|phpmyadmin|cgi-bin|vendor\/phpunit|server-status|actuator)(?:\/|$)/i.test(text)) {
    hits.push(rule("scan", "scan.probe", 92));
  }
  if (/[;&|`]\s*(?:cat|wget|curl|bash|sh|nc|powershell|cmd)\b/i.test(text)) {
    hits.push(rule("command", "cmd.shell", 90));
  }
  if (/169\.254\.169\.254|metadata\.google|localhost:\d+|127\.0\.0\.1|0\.0\.0\.0|\[::1\]/i.test(text) && /https?:\/\//i.test(text)) {
    hits.push(rule("ssrf", "ssrf.target", 90));
  }
  if (/filename\s*=\s*["']?[^"'\n]{0,80}\.(?:php\d?|phtml|phar|asp|aspx|jsp|exe|dll|sh|bat|cmd)(?:["'\s;]|$)/i.test(text)) {
    hits.push(rule("file", "file.executable", 96));
  }
  if (where === "body" && /content-disposition:\s*form-data/i.test(text) && /<\?php|<\s*script\b/i.test(text)) {
    hits.push(rule("file", "file.webshell", 96));
  }

  return best(hits);
}

export function assessSample(sample: Sample, flood = false): SecurityHit {
  if (flood) return { block: true, score: 80, category: "flood", rule: "flood.rate" };
  const agent = sample.userAgent.toLowerCase();
  const scanner = /sqlmap|nikto|nmap|masscan|acunetix|dirbuster|gobuster|nessus|wpscan|havij/.test(agent)
    ? { block: true, score: 85, category: "scan", rule: "ua.scanner" }
    : null;
  return best([
    scanner,
    inspectText(sample.path, "path"),
    inspectText(sample.query, "query"),
    inspectText(sample.header, "header"),
    inspectText(sample.body, "body"),
  ]);
}
