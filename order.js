/* Order box shared by the home page and the piece pages.
   Order.setup(box, {name, price, chain, link}) fills a box that holds:
   .o-chains, .o-total, .o-wa (link), .o-igb (button), .o-igs (step), .o-igt, .o-igm (textarea) */
window.Order = (() => {
  const CHAINS = [
    ["black", "Adjustable black chain", 0.5],
    ["silver", "Stainless steel chain, silver", 1.5],
    ["gold", "Stainless steel chain, gold", 1.5]
  ];
  const WA = "https://wa.me/96176914258?text=";
  const money = v => "$" + (Math.round(v * 100) / 100);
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

  const setup = (box, { name, price, chain, link }) => {
    const base = /^\$(\d+(\.\d+)?)/.exec(price || "");
    const list = box.querySelector(".o-chains"), total = box.querySelector(".o-total");
    let pick = null;
    list.hidden = !chain;
    list.innerHTML = chain ? `<p class="o-h">Add a chain (optional)</p>` + CHAINS.map(([id, label, add]) =>
      `<label class="o-c"><input type="checkbox" value="${id}"><span>${esc(label)}</span><b>+${money(add)}</b></label>`).join("") : "";
    const msg = () => {
      const c = CHAINS.find(x => x[0] === pick), sum = base ? +base[1] + (c ? c[2] : 0) : null;
      const lines = [`Hi Aetheria! I'd like to order: ${name}`];
      if (price) lines.push(`Price: ${price}`);
      if (chain) lines.push(`Chain: ${c ? `${c[1]} (+${money(c[2])})` : "no chain"}`);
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
    box.querySelector(".o-igb").onclick = () => copy(box, msg().text);
    update();
  };
  return { setup };
})();
