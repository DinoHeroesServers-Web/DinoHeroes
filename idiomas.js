// Idiomas de la web de ARK. Lo cargan la web principal y las paginas de tienda, kits, votar y donar.
// Los textos estan en idiomas.txt. Si falta uno, se queda en espanol.
(() => {
  if (window.dhIdiomas) return;
  const NOMBRES = { es: "Español", en: "English", pt: "Português", fr: "Français", de: "Deutsch", it: "Italiano" }, LISTA = Object.keys(NOMBRES);
  const BASE = new URL(".", document.currentScript.src), dentro = window.parent !== window;
  const valido = x => (LISTA.includes(x) ? x : null);
  const guardado = () => { try { return localStorage.getItem("idioma"); } catch { return null; } };
  let idioma = valido(new URLSearchParams(location.search).get("l")) || valido(guardado()) || "es";
  let textos = null, sueltos = null, pedido = null;
  const original = new WeakMap(), puesto = new WeakMap();
  const limpio = s => s.replace(/\s+/g, " ").trim(), NUM = /\d[\d.]*\d|\d/g;

  const carga = () => (pedido ||= fetch(new URL("idiomas.txt", BASE)).then(r => { if (!r.ok) throw Error(r.status); return r.text(); }).then(t => {
    textos = new Map(); sueltos = new Map();
    for (const l of t.split("\n")) {
      const p = l.trim().split("|"); if (l[0] === "#" || p.length !== 6) continue;
      const k = limpio(p[0]); textos.set(k, p); const n = k.replace(NUM, "#");
      if (n !== k && !sueltos.has(n)) sueltos.set(n, p.map(x => x.replace(NUM, "#")));
    }
  }).catch(e => { pedido = null; throw e; }));

  // Miles: 3.000 en espanol, 3,000 en ingles, 3 000 en frances
  const miles = s => (idioma === "en" || idioma === "fr" ? s.replace(/(?<![\w./])\d{1,3}(?:\.\d{3})+(?![\w.]*\w)/g, x => x.replaceAll(".", idioma === "en" ? "," : " ")) : s);
  function busca(s) {
    const orden = { en: 1, pt: 2, fr: 3, de: 4, it: 5 }[idioma]; if (!orden) return null;
    const p = textos.get(s); if (p) return p[orden];
    const v = sueltos.get(s.replace(NUM, "#")); if (v) { const n = s.match(NUM); let j = 0; return v[orden].replace(/#/g, () => n[j++] ?? ""); }
    const m = s.match(/^([^\p{L}\d¿¡("/+#.,:]+)(.+)$/u); if (m) { const r = busca(m[2]); if (r) return m[1] + r; }
    return null;
  }
  function traduce(s) {
    const k = limpio(s); if (!k || idioma === "es") return s;
    const r = busca(k) ?? k, f = miles(r); return f === k ? s : s.match(/^\s*/)[0] + f + s.match(/\s*$/)[0];
  }
  const saltar = e => !e || e.closest("script,style,noscript,textarea,.dh-idiomas,.variant-cmd,.letter-header,[translate=no]");
  function nodo(n) {
    if (saltar(n.parentElement)) return;
    if (!original.has(n) || puesto.get(n) !== n.nodeValue) original.set(n, n.nodeValue);
    const t = traduce(original.get(n)); puesto.set(n, t); if (t !== n.nodeValue) n.nodeValue = t;
  }
  const atributos = new WeakMap();
  function campo(e) {
    if (saltar(e)) return; const a = atributos.get(e) || {}; atributos.set(e, a);
    for (const k of ["placeholder", "aria-label"]) { const v = e.getAttribute(k); if (v === null) continue; if (!a[k] || a[k].puesto !== v) a[k] = { es: v }; a[k].puesto = traduce(a[k].es); if (a[k].puesto !== v) e.setAttribute(k, a[k].puesto); }
  }
  function recorre(r) {
    if (r.nodeType === 3) return nodo(r); if (r.nodeType !== 1) return;
    const w = document.createTreeWalker(r, NodeFilter.SHOW_TEXT), l = []; while (w.nextNode()) l.push(w.currentNode); l.forEach(nodo);
    [r, ...r.querySelectorAll("[placeholder],[aria-label]")].forEach(campo);
  }
  function marcos() { for (const f of document.querySelectorAll("iframe")) try { f.contentWindow.postMessage({ dhIdioma: idioma }, "*"); } catch {} }

  function pestanas() {
    if (dentro) return;
    let c = document.querySelector(".dh-idiomas");
    if (!c) { c = document.createElement("div"); c.className = "dh-idiomas suelto"; c.setAttribute("role", "navigation"); c.setAttribute("aria-label", "Idioma"); const h = document.querySelector(".page-hero"); if (!h) return; h.prepend(c); }
    if (c.childElementCount !== LISTA.length) c.replaceChildren(...LISTA.map(k => { const b = document.createElement("button"); b.type = "button"; b.lang = k; b.textContent = NOMBRES[k]; b.onclick = () => cambia(k, true); return b; }));
    for (const b of c.children) b.setAttribute("aria-pressed", b.lang === idioma);
  }
  async function cambia(k, guarda) {
    if (!valido(k)) return; const antes = idioma; idioma = k;
    if (k !== "es" && !textos) try { await carga(); } catch { if (idioma === k) idioma = textos || antes === "es" ? antes : "es"; pestanas(); return; }
    if (idioma !== k) return;
    if (guarda) { try { localStorage.setItem("idioma", k); } catch {} const u = new URL(location.href); if (u.searchParams.has("l")) { u.searchParams.delete("l"); history.replaceState(history.state, "", u); } }
    document.documentElement.lang = k; pestanas(); recorre(document.body); marcos();
    // La copia en texto para buscadores solo esta en espanol
    document.querySelectorAll("main > iframe + details").forEach(d => (d.hidden = k !== "es"));
  }
  window.dhIdiomas = () => { pestanas(); cambia(idioma); };

  const css = document.createElement("style");
  css.textContent = ".dh-idiomas{display:flex;flex-wrap:wrap;justify-content:flex-end;gap:2px 4px;position:relative;z-index:2}.dh-idiomas button{background:none;border:0;border-bottom:2px solid transparent;color:#b9b49f;font:500 13px/1.2 system-ui,sans-serif;letter-spacing:0;text-transform:none;padding:9px 9px 7px;cursor:pointer}.dh-idiomas button:hover{color:#fff}.dh-idiomas button:focus-visible{outline:2px solid #d99b3f;outline-offset:-2px}.dh-idiomas button[aria-pressed=true]{color:#fff;border-bottom-color:#d99b3f}.dh-idiomas.suelto{justify-content:center;margin-bottom:24px}@media(max-width:560px){.dh-idiomas{justify-content:center}.dh-idiomas button{padding:8px 6px 6px}}";
  document.head.append(css);

  addEventListener("message", e => {
    const d = e.data; if (!d || typeof d !== "object") return;
    if (dentro && e.source === window.parent && valido(d.dhIdioma)) cambia(d.dhIdioma);
    if (!dentro && d.dhPide === 1 && [...document.querySelectorAll("iframe")].some(f => f.contentWindow === e.source)) e.source.postMessage({ dhIdioma: idioma }, "*");
  });
  new MutationObserver(l => {
    if (idioma === "es" && !textos) return;
    for (const m of l) if (m.type === "characterData") nodo(m.target); else if (m.type === "attributes") campo(m.target); else m.addedNodes.forEach(recorre);
    if (!dentro) document.querySelectorAll("main > iframe + details").forEach(d => { if (d.hidden !== (idioma !== "es")) d.hidden = idioma !== "es"; });
  }).observe(document.body, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: ["placeholder", "aria-label"] });

  // Los enlaces a la portada antigua van a la web actual
  document.querySelectorAll('a[href^="index.html"]').forEach(a => { a.href = "https://www.dinoheroesservers.com/ark" + (a.hash || ""); a.target = "_top"; });
  window.dhIdiomas(); if (dentro) window.parent.postMessage({ dhPide: 1 }, "*");
})();
