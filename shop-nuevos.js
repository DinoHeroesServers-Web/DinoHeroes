document.head.append(Object.assign(document.createElement("script"), { src: "idiomas.js" })); // Idiomas de la tienda
// Boton COPIAR: la tienda va dentro de un marco y algunos navegadores bloquean ahi el portapapeles, asi que hay un segundo metodo
window.copyCmd = async function (cmd, btn) {
  let ok = false;
  try { await navigator.clipboard.writeText(cmd); ok = true; } catch {
    const t = document.createElement("textarea"); t.value = cmd; t.readOnly = true; t.style.cssText = "position:fixed;top:0;left:0;opacity:0"; document.body.append(t); t.select();
    try { ok = document.execCommand("copy"); } catch {}
    t.remove(); btn.focus({ preventScroll: true });
  }
  btn.textContent = ok ? "✓" : "ERROR"; btn.classList.toggle("copied", ok);
  setTimeout(() => { btn.textContent = "COPIAR"; btn.classList.remove("copied"); }, 1500);
};
// Dinos nuevos de la tienda. Una linea por dino: id|Nombre|icono|precio 225|precio 600|precio 1200|DLC
const NUEVOS = `
silvanor|Silvanor|🐉|7000|10000|15000|Dragontopia
vitryon|Vitryon|🐉|7000|10000|15000|Dragontopia
nanuqo|Nanuqo|🐉|7000|10000|15000|Dragontopia
pyraxus|Pyraxus|🐉|7000|10000|15000|Dragontopia
khoron|Khoron|🐉|8000|12000|18000|Dragontopia
xeranox|Xeranox|🐉|8000|12000|18000|Dragontopia
gargantar|Gargantar|🐉|8000|12000|18000|Dragontopia
umbra|Umbra (Sombreado)|🐉|6000|9000|14000|Dragontopia
lumina|Lumina|🐉|6000|9000|14000|Dragontopia
qilin|Qilin|🐉|5000|8000|12000|Dragontopia
zuffin|Zuffin|🐉|2500|4000|7000|Dragontopia
cerberax|Cerberax|🐺|6000|9000|14000|Fantastic Tames
enigmasaur|Enigmasaur|🦎|5000|8000|12000|Fantastic Tames
burrowbuck|Burrowbuck|🐇|2500|4000|7000|Fantastic Tames
octopus|Palaeoctopus|🐙|5000|8000|12000|Tides of Fortune
tidepup|Tidepup|🐶|2000|4000|7000|Tides of Fortune
deinotherium|Deinotherium|🐘|3000|5000|9000
megaraptor|Megaraptor|🦖|3000|5000|9000
conca|Concavenator|🦖|3000|5000|9000
concax|X-Concavenator|🦖|3500|5500|9500
boaratos|Boaratos|🐗|4000|7000|11000
shasta|Shastasaurus|🐋|5000|8000|12000||Sin montura
bary|Baryonyx|🦖|3000|5000|9000
cerato|Ceratosaurus|🦖|3000|5000|9000
archelon|Archelon|🐢|3000|5000|9000
helico|Helicoprion|🦈|3000|5000|9000
stego|Stegosaurus|🦕|2000|4000|7000
trike|Triceratops|🦏|2000|4000|7000
paracer|Paraceratherium|🦒|2000|4000|7000
chalico|Chalicotherium|🦍|2000|4000|7000
rollrat|Roll Rat|🐀|2000|4000|7000
gasbags|Gasbags|🎈|2000|4000|7000
bison|Bison|🦬|2000|4000|7000
raptor|Raptor|🦖|1500|3000|5000
parasaur|Parasaur|🦕|1500|3000|5000
iguanodon|Iguanodon|🦕|1500|3000|5000
kentro|Kentrosaurus|🦕|1500|3000|5000
diplo|Diplodocus|🦕|1500|3000|5000
saber|Sabertooth|🐅|1500|3000|5000
direwolf|Direwolf|🐺|1500|3000|5000
equus|Equus|🐎|1500|3000|5000
procop|Procoptodon|🦘|1500|3000|5000
megaloceros|Megaloceros|🦌|1500|3000|5000
carbo|Carbonemys|🐢|1500|3000|5000
sarco|Sarco|🐊|1500|3000|5000
kapro|Kaprosuchus|🐊|1500|3000|5000
arthro|Arthropluera|🐛|1500|3000|5000
araneo|Araneo|🕷️|1500|3000|5000
megalania|Megalania|🦎|1500|3000|5000
pachy|Pachy|🦕|1500|3000|5000
pachyrhino|Pachyrhinosaurus|🦏|1500|3000|5000
ichthy|Ichthyosaurus|🐬|1500|3000|5000
manta|Manta|🌊|1500|3000|5000
pelagornis|Pelagornis|🐦|1500|3000|5000
terrorbird|Terror Bird|🐦|1500|3000|5000
galli|Gallimimus|🦖|1500|3000|5000
hyaenodon|Hyaenodon|🐺|1500|3000|5000
purlovia|Purlovia|🐾|1500|3000|5000
thorny|Thorny Dragon|🦎|1500|3000|5000
morella|Morellatops|🐪|1500|3000|5000
lymantria|Lymantria|🦋|1500|3000|5000
ravager|Ravager|🐺|1500|3000|5000
parrot|Parrot|🦜|1500|3000|5000
`;

(function () {
  const caja = document.querySelector(".letter-section").parentElement;
  const pts = n => String(n).replace(/\B(?=(\d{3})+$)/g, ".") + " pts";

  // Inserta "nuevo" dentro de "padre" en orden alfabetico
  function ordenado(padre, nuevo, selector, clave) {
    const sig = [...padre.querySelectorAll(selector)].find(
      e => e.dataset[clave].localeCompare(nuevo.dataset[clave], "es") > 0
    );
    if (sig) sig.before(nuevo); else padre.append(nuevo);
  }

  function variante(icono, nivel, precio, id) {
    const cmd = "/buy " + id;
    return `<div class="dino-variant"><div class="variant-info"><div style="display:flex;align-items:center;gap:6px"><span style="font-size:0.9rem">${icono}</span><span class="variant-lvl">Lvl ${nivel}</span></div><span class="variant-price">${pts(precio)}</span></div><div style="display:flex;align-items:center;gap:8px;margin-top:2px"><span class="variant-cmd">${cmd}</span><button class="copy-btn" onclick="copyCmd('${cmd}',this)">COPIAR</button></div></div>`;
  }

  NUEVOS.trim().split("\n").forEach(linea => {
    const [id, nombre, icono, p225, p600, p1200, dlc, aviso] = linea.split("|");
    const clave = nombre.startsWith("X-") ? nombre.slice(2) + " x" : nombre;
    const letra = clave[0].toUpperCase();
    let sec = caja.querySelector(`.letter-section[data-letter="${letra}"]`);
    if (!sec) {
      sec = document.createElement("div");
      sec.className = "letter-section";
      sec.dataset.letter = letra;
      sec.innerHTML = `<div class="letter-header">${letra}</div><div class="dinos-grid"></div>`;
      caja.append(sec);
    }
    const card = document.createElement("div");
    card.className = "dino-card";
    card.dataset.name = clave.toLowerCase();
    card.dataset.tags = dlc ? "dlc" : "";
    card.innerHTML =
      `<div class="dino-name">${icono} ${nombre}${dlc ? ` <span class="dlc-badge">${dlc}</span>` : ""}${aviso ? ` <span class="dlc-badge" style="color:#ffb74d;background:rgba(255,183,77,.15);border-color:rgba(255,183,77,.4)">${aviso}</span>` : ""}</div><div class="dino-variants">` +
      (id === "umbra" ? "" : variante("♀", 225, p225, id + "_f")) + (id === "lumina" ? "" : variante("♂", 225, p225, id + "_m")) + // Umbra siempre es macho y Lumina hembra
      variante("⚪✂️", 600, p600, id + "_600") + variante("⚪✂️", 1200, p1200, id + "_1200") + "</div>";
    ordenado(sec.querySelector(".dinos-grid"), card, ".dino-card", "name");
  });

  { const p = document.createElement("p"); p.textContent = "Los dinos de un DLC (Dragontopia, Fantastic Tames, Tides of Fortune…) se pueden comprar y sacar sin tenerlo, pero el juego no te deja usarlos. Compra solo los de los DLC que tengas."; p.style.cssText = "margin:14px 0 0;padding:10px 14px;border-left:4px solid #ffb74d;background:rgba(255,183,77,.1);font-size:.9rem;line-height:1.5"; document.querySelector(".guide-legend").after(p); } // Aviso de DLC bajo la leyenda. Despues, letras en orden (antes la I salia delante de la G)
  const secciones = [...caja.querySelectorAll(".letter-section")];
  const fin = secciones[secciones.length - 1].nextSibling;
  secciones.sort((a, b) => a.dataset.letter.localeCompare(b.dataset.letter))
    .forEach(s => caja.insertBefore(s, fin));
  caja.append(document.getElementById("noResults"));

  // Los enlaces a la portada antigua van a la web actual
  document.querySelectorAll('a[href^="index.html"]').forEach(a => {
    a.href = "https://www.dinoheroesservers.com/ark" + (a.hash || "");
    a.target = "_top";
  });
})();
