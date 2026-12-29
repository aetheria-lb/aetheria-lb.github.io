/* Order box shared by the home page and the piece pages.
   Order.setup(box, {name, price, chain, link, colors}) fills a box that holds:
   .o-colors, .o-chains, .o-total, .o-wa (link), .o-igb (button), .o-igs (step), .o-igt, .o-igm (textarea) */
window.Order = (() => {
  const CHAINS = [
    ["black", "Adjustable black chain", 0.5],
    ["silver", "Stainless steel chain, silver", 1],
    ["gold", "Stainless steel chain, gold", 1]
  ];
  /* chain "attach": one item is included, the customer picks which */
  const ATTACH = ["Adjustable black chain", "Metal keyring"];
  const WA = "https://wa.me/96176914258?text=";
  const money = v => { const r = Math.round(v * 100) / 100; return "$" + (r % 1 ? r.toFixed(2) : r) };
  /* Sale on pieces marked sale (not the offers, trees or bookmarks): 20% off, then rounded up
     to the next half or whole dollar (6.40 -> 6.50, 9.60 -> 10), and $4 becomes $5 (ray) */
  const SALE = 0.2;
  const lead = /^\$(\d+(?:\.\d+)?)/;
  const cut = v => { let r = Math.round(v * (1 - SALE) * 100) / 100; const f = r - Math.floor(r);
    if (f > 0.5) r = Math.ceil(r); else if (f > 0) r = Math.floor(r) + 0.5; if (r === 4) r = 5; return r };
  const onSale = (p, sale) => { const m = sale && lead.exec(p || ""); return m && cut(+m[1]) < +m[1] ? m : null };
  const salePrice = p => { const m = onSale(p, true); return m ? p.replace(lead, money(cut(+m[1]))) : p };
  const priceHTML = (p, sale) => { const m = onSale(p, sale); if (!m) return esc(p || "");
    return `<s class="was">${money(+m[1])}</s> <span class="now">${money(cut(+m[1]))}</span>${esc(p.slice(m[0].length))}` };
  const esc = s => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/"/g, "&quot;");

  const copy = (box, m) => {
    const b = box.querySelector(".o-igb"), st = box.querySelector(".o-igs"), t = box.querySelector(".o-igt"), ta = box.querySelector(".o-igm");
    const done = ok => {
      b.hidden = true; st.hidden = false; ta.value = m; ta.hidden = ok;
      t.textContent = ok ? "Your order is copied! Just paste it in the chat 🤍" : "Copy this message, then paste it in the chat:";
      if (!ok) { ta.focus(); ta.select() }
    };
    const old = () => { try { ta.value = m; ta.hidden = false; ta.select(); ta.setSelectionRange(0, m.length); return document.execCommand("copy") } catch (e) { return false } };
    try { navigator.clipboard.writeText(m).then(() => done(true), () => done(old())) } catch (e) { done(old()) }
  };

  const setup = (box, { name, price, chain, link, colors, sale }) => {
    const was = onSale(price, sale) ? money(+lead.exec(price)[1]) : "";
    if (was) price = salePrice(price);
    const base = /^\$(\d+(\.\d+)?)/.exec(price || "");
    const list = box.querySelector(".o-chains"), total = box.querySelector(".o-total");
    let pick = null, color = null, tone = null;
    const cl = box.querySelector(".o-colors"), need = box.querySelector(".o-need");
    colors = colors || [];
    cl.hidden = !colors.length; need.hidden = true;
    cl.innerHTML = colors.length ? `<p class="o-h">Choose a color</p><div class="o-cs">` + colors.map(c =>
      `<label class="o-col"><input type="radio" name="o-color" value="${esc(c.name)}"><img src="${esc(c.img)}" alt=""><span>${esc(c.name)}</span></label>`).join("") + `</div>` : "";
    cl.onchange = e => { if (!e.target.matches("input")) return; color = e.target.value; need.hidden = true; update() };
    const tn = box.querySelector(".o-tone");
    const opts = chain === "pick" ? ["Silver", "Gold"] : chain === "attach" ? ATTACH : null;
    tn.hidden = !opts;
    tn.innerHTML = opts ? `<p class="o-h">${chain === "pick" ? "Chain included: choose silver or gold" : "Included: choose a chain or a keyring"}</p><div class="o-ts">` +
      opts.map(t => `<label class="o-c"><input type="radio" name="o-tone" value="${t}"><span>${t}</span></label>`).join("") + `</div>` : "";
    tn.onchange = e => { if (!e.target.matches("input")) return; tone = e.target.value; need.hidden = true; update() };
    const blocked = e => {
      const miss = colors.length && !color ? [cl, "Please choose a color first."] : chain === "pick" && !tone ? [tn, "Please choose silver or gold first."] : chain === "attach" && !tone ? [tn, "Please choose a chain or a keyring first."] : null;
      if (!miss) return false;
      e.preventDefault(); need.textContent = miss[1]; need.hidden = false; miss[0].scrollIntoView({ block: "center", behavior: "smooth" }); return true;
    };
    list.hidden = chain !== true;
    list.innerHTML = chain === true ? `<p class="o-h">Add a chain (optional)</p>` + CHAINS.map(([id, label, add]) =>
      `<label class="o-c"><input type="checkbox" value="${id}"><span>${esc(label)}</span><b>+${money(add)}</b></label>`).join("") : "";
    const msg = () => {
      const c = CHAINS.find(x => x[0] === pick), sum = base ? +base[1] + (c ? c[2] : 0) : null;
      const lines = [`Hi Aetheria! I'd like to order: ${name}`];
      if (colors.length) lines.push(`Color: ${color || "not chosen"}`);
      if (price) lines.push(`Price: ${was ? price.replace(lead, m => `${m} (was ${was})`) : price}`);
      if (chain === "included") lines.push("Chain: included");
      else if (chain === "pick") lines.push(`Chain: included, ${tone ? tone.toLowerCase() : "not chosen"}`);
      else if (chain === "attach") lines.push(`With: ${tone || "not chosen"}`);
      else if (chain) lines.push(`Chain: ${c ? `${c[1]} (+${money(c[2])})` : "no chain"}`);
      if (sum !== null) lines.push(`Total: ${money(sum)} + delivery`);
      if (link) lines.push(link);
      return { text: lines.join("\n"), sum };
    };
    const update = () => {
      const m = msg();
      total.textContent = m.sum !== null && pick ? `Total: ${money(m.sum)} + delivery` : "";
      total.hidden = !total.textContent;
      box.querySelector(".o-wa").href = WA + encodeURIComponent(m.text);
      box.querySelector(".o-igb").hidden = false; box.querySelector(".o-igs").hidden = true;
    };
    list.onchange = e => {
      const t = e.target; if (!t.matches("input")) return;
      list.querySelectorAll("input").forEach(i => { if (i !== t) i.checked = false });
      pick = t.checked ? t.value : null; update();
    };
    box.querySelector(".o-wa").onclick = e => { blocked(e) };
    box.querySelector(".o-igb").onclick = e => { if (!blocked(e)) copy(box, msg().text) };
    update();
  };
  return { setup, copy, salePrice, priceHTML, cut, SALE };
})();
