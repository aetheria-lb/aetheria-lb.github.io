/* Names, prices and status from ray's Google Sheet (published to the web as CSV).
   Columns, found by their header: Code, Name, Price, Status. Code never changes.
   Anything missing, empty or not a valid price keeps the value built into the page. */
window.Sheet = (() => {
  const URL = ""; // the sheet's "Publish to web" CSV link

  const csv = text => {
    const rows = [[]]; let cell = "", q = false;
    for (let i = 0; i < text.length; i++) {
      const ch = text[i];
      if (q) { if (ch === '"') { if (text[i + 1] === '"') { cell += '"'; i++ } else q = false } else cell += ch }
      else if (ch === '"') q = true;
      else if (ch === ",") { rows[rows.length - 1].push(cell); cell = "" }
      else if (ch === "\n" || ch === "\r") { if (ch === "\r" && text[i + 1] === "\n") i++; rows[rows.length - 1].push(cell); cell = ""; rows.push([]) }
      else cell += ch;
    }
    rows[rows.length - 1].push(cell);
    return rows;
  };

  // A price cell must start with a number ("$6", "6", "$6.00", "$10 · orange or rainbow")
  const price = (cell, builtIn) => {
    const m = /^\s*\$?\s*(\d+(?:\.\d+)?)\s*\$?(.*)$/.exec(cell || "");
    if (!m || !(+m[1] > 0)) return builtIn;
    return "$" + (+m[1]) + m[2].replace(/\s+$/, "");
  };
  const status = cell => {
    const s = (cell || "").trim().toLowerCase();
    return /^sold/.test(s) ? "sold" : /^hid/.test(s) ? "hidden" : "show";
  };

  let loading = null;
  const load = () => loading || (loading = !URL ? Promise.resolve(null) :
    fetch(URL, { cache: "no-store" }).then(r => r.ok ? r.text() : null).then(t => {
      if (!t) return null;
      const rows = csv(t), head = rows[0].map(h => h.trim().toLowerCase()), col = k => head.indexOf(k);
      const c = col("code"), n = col("name"), p = col("price"), s = col("status");
      if (c < 0) return null;
      const map = {};
      for (const r of rows.slice(1)) {
        const code = (r[c] || "").trim();
        if (code) map[code] = { name: n < 0 ? "" : (r[n] || "").trim(), price: p < 0 ? "" : r[p], status: s < 0 ? "" : r[s] };
      }
      return map;
    }).catch(() => null));

  // Final values for one piece: sheet where valid, built-in otherwise
  const apply = (row, builtIn) => !row ? { ...builtIn, status: "show" } : {
    name: row.name || builtIn.name,
    price: builtIn.price ? price(row.price, builtIn.price) : builtIn.price,
    status: status(row.status)
  };
  return { load, apply, price, status, csv };
})();
