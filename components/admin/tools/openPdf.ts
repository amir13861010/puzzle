function escapeHtml(value: string) {
  return value.replace(/[&<>]/g, (char) => (char === "&" ? "&amp;" : char === "<" ? "&lt;" : "&gt;"));
}

export function openPdf(title: string, summary: string[], tables: { heading: string; columns: string[]; rows: string[][] }[]) {
  const popup = window.open("", "_blank", "width=980,height=760");
  if (!popup) return false;
  const summaryHtml = summary.map((line) => `<li>${escapeHtml(line)}</li>`).join("");
  const tablesHtml = tables
    .map((table) => {
      const head = table.columns.map((column) => `<th>${escapeHtml(column)}</th>`).join("");
      const body = table.rows
        .map((row) => `<tr>${row.map((cell) => `<td>${escapeHtml(cell)}</td>`).join("")}</tr>`)
        .join("");
      return `<section><h2>${escapeHtml(table.heading)}</h2><table><thead><tr>${head}</tr></thead><tbody>${body}</tbody></table></section>`;
    })
    .join("");
  popup.document.open();
  popup.document.write(`<!doctype html>
<html lang="fa" dir="rtl">
<head>
  <meta charset="utf-8" />
  <title>${escapeHtml(title)}</title>
  <style>
    body { margin: 0; padding: 32px; color: #161616; background: #fff; font-family: Tahoma, "Segoe UI", sans-serif; }
    header { display: flex; justify-content: space-between; align-items: end; gap: 16px; margin-bottom: 22px; padding-bottom: 14px; border-bottom: 3px solid #d6ff3f; }
    h1 { margin: 4px 0 0; font-size: 28px; }
    p, li { line-height: 1.7; }
    .kicker { margin: 0; color: #5c5c55; font-size: 12px; letter-spacing: .08em; }
    ul { margin: 0 0 22px; padding: 0 18px 0 0; }
    section { margin-top: 18px; }
    h2 { margin: 0 0 8px; font-size: 16px; }
    table { width: 100%; border-collapse: collapse; }
    th, td { padding: 8px 10px; border-bottom: 1px solid #ecece6; text-align: right; vertical-align: top; font-size: 12px; }
    th { background: #f6f6f1; }
    @media print { body { padding: 0; } }
  </style>
</head>
<body>
  <header>
    <div><p class="kicker">PUZZLE</p><h1>${escapeHtml(title)}</h1></div>
    <p>${new Date().toLocaleString("fa-IR", { timeZone: "Asia/Tehran" })}</p>
  </header>
  <ul>${summaryHtml}</ul>
  ${tablesHtml}
  <script>window.onload = () => window.print()<\/script>
</body>
</html>`);
  popup.document.close();
  return true;
}
