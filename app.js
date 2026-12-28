// Fish tank builder. It runs widget/widget.js itself for every picture on the page, so the preview is what the phone shows.
(async () => {
const $ = id => document.getElementById(id), root = document.documentElement;

// ---- What you can choose -------------------------------------------------
const ANIMALS = { guppy: "Guppy", tetra: "Neon tetra", betta: "Betta", puffer: "Pufferfish", gold: "Goldfish", clown: "Clownfish", angel: "Angelfish", tang: "Yellow tang", gramma: "Royal gramma", shark: "Reef shark", ray: "Stingray", turtle: "Sea turtle", whale: "Whale shark", jelly: "Jellyfish", axolotl: "Axolotl", octopus: "Octopus", seahorse: "Seahorse", koi: "Koi" };
const FIRST = ["guppy", "tetra", "betta", "puffer", "gold", "clown", "angel", "tang", "shark", "ray"];
const TANKS = ["Plastic bag", "Jam jar", "Glass vase", "Cube tank", "Round bowl", "First tank", "Planted tank", "Coral tank", "Glass column", "Aquarium"];
const COLORS = { ground: "Background", bar: "Bar", button: "Add button", small: "Small buttons", water: "Water", sea: "Aquarium", coral: "Corals" };
const theme = (...c) => Object.fromEntries(Object.keys(COLORS).map((k, i) => [k, c[i]]));
const THEMES = {
  Coral: theme("#F88379", "#FFF1EC", "#3B0D12", "#FBC9C1", "#4FB9D3", "#2479BE", "#FF6B7A"),
  Riviera: theme("#F78CA8", "#FFF6F5", "#E91E63", "#FFE08A", "#A7D8DB", "#8CCBD0", "#E91E63"),
  Lagoon: theme("#7FD3C6", "#F3FFFB", "#0F5257", "#FFD76E", "#58BFE3", "#1F7FA8", "#FF7F6B"),
  Lemon: theme("#FFD254", "#FFFBEA", "#D9442B", "#FFC3A6", "#6CC9E0", "#2583B8", "#FF6F59"),
  Lilac: theme("#C9B8F5", "#FAF7FF", "#5636B0", "#FFC9DE", "#86CDEE", "#5B69CF", "#FF7FAE"),
  Matcha: theme("#A9CF8E", "#F8FBEF", "#2F5B2C", "#FBD3C0", "#8AD3D6", "#2F8F8D", "#F58A7B"),
  Sky: theme("#8ECBF5", "#F4FAFF", "#1C3F94", "#FFE27A", "#3B94DC", "#1F5FAE", "#FF7A6E"),
  Night: theme("#1B2559", "#2C397B", "#FF7A5C", "#5563BE", "#3FA9D8", "#123C68", "#FF6FA0"),
};
const SIZES = { small: [162, 162], medium: [342, 162], large: [342, 358] };
const isSite = /(^localhost$|^127\.|\.github\.io$)/.test(location.hostname);   // elsewhere (a preview frame) links to a design and downloads don't work
const REPO = location.hostname.endsWith(".github.io") ? "https://github.com/" + location.hostname.split(".")[0] + "/" + location.pathname.split("/")[1] : "https://github.com/justinezyp/fish-tank-builder";
$("repo").href = REPO;

// ---- The design, kept in this browser -----------------------------------
const clean = d => {   // never trust what comes from a link or an old visit
  const ok = { name: "", goal: 3000, colors: { ...THEMES.Coral }, fish: [...FIRST], sheet: false };
  if (!d || typeof d !== "object") return ok;
  if (typeof d.name === "string") ok.name = d.name.slice(0, 12);
  if (d.goal >= 1500 && d.goal <= 4000) ok.goal = Math.round(d.goal / 250) * 250;
  for (const k in COLORS) if (/^#[0-9a-f]{6}$/i.test(d.colors?.[k])) ok.colors[k] = d.colors[k].toUpperCase();
  if (Array.isArray(d.fish)) ok.fish = ok.fish.map((old, i) => { const [n, t] = String(d.fish[i]).split("/"); return Object.hasOwn(ANIMALS, n) ? n + (+t > 0 && +t < 360 ? "/" + Math.round(+t) : "") : old; });
  ok.sheet = d.sheet === true;
  return ok;
};
const read = () => {
  try { const m = location.hash.match(/^#d=([\w-]+)$/); if (m) return JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(m[1].replace(/-/g, "+").replace(/_/g, "/")), x => x.charCodeAt(0)))); } catch {}
  try { return JSON.parse(localStorage.getItem("fish-tank")); } catch { return null; }
};
let design = clean(read()), size = "medium", tank = 4;
const linkOf = () => location.origin + location.pathname + "#d=" + btoa(String.fromCharCode(...new TextEncoder().encode(JSON.stringify(design)))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");

// ---- The widget's own code -----------------------------------------------
// On the phone the Claude app gives these functions to widget.js. Here they only note what was asked for.
const DAY = 86400000, dayAt = (y, m, d) => Date.UTC(y, m - 1, d) / DAY;
const host = {
  dayAt, dayOf: when => { const d = new Date(when); return dayAt(d.getFullYear(), d.getMonth() + 1, d.getDate()); },
  partsOf: day => { const d = new Date(day * DAY); return { year: d.getUTCFullYear(), month: d.getUTCMonth() + 1, n: d.getUTCDate(), weekday: d.getUTCDay() }; },
  sayDay: (day, locale, options) => new Intl.DateTimeFormat(locale, { ...options, timeZone: "UTC" }).format(new Date(day * DAY)),
  midnights: () => [],
  connector: { call: async () => ({ data: { range: "Log", values: [] } }) },
  ...Object.fromEntries(["ZStack", "VStack", "HStack", "Canvas", "Text", "Button", "Rectangle", "Icon", "Gauge", "Progress"].map(type => [type, (...all) => ({ type, all: all.flat().filter(Boolean) })])),
};
const source = await fetch("widget/widget.js").then(r => { if (!r.ok) throw Error(r.status); return r.text(); }).catch(() => null);
if (!source) { $("hint").textContent = "The preview could not load. Reload the page to try again."; return; }
const code = document.createElement("script");
code.textContent = "window.fishTank = (CONFIG, {" + Object.keys(host) + "}) => { let widget;\n" + source.replace(/^const CONFIG = .*;$/m, "") + "\nreturn { widget, art: TANKART, STEPS }; };";
document.head.append(code);
const today = () => { const d = new Date(); return [d.getFullYear(), d.getMonth() + 1, d.getDate()].map(n => String(n).padStart(2, "0")).join("-"); };
const configOf = d => ({ name: d.name.trim() || "My water", goal: d.goal, colors: d.colors, fish: d.fish, sheet: d.sheet ? "PUT THE SHEET ID HERE" : "", first: today() });
const make = d => window.fishTank(configOf(d), host);
const flat = node => node?.type ? [node, ...node.all.flatMap(flat)] : [];
const context = (family, state) => ({ family, state, width: SIZES[family][0], height: SIZES[family][1], now: Date.now(), locale: navigator.language || "en", timeZone: "UTC", largeText: false });
function paint(canvas, tree, w, h, scale, dx = 0, dy = 0, cw = w, ch = h) {
  canvas.width = Math.round(cw * scale); canvas.height = Math.round(ch * scale);
  const c = canvas.getContext("2d"); c.scale(scale, scale); c.translate(-dx, -dy);
  flat(tree).find(n => n.type === "Canvas").all.find(x => typeof x === "function")(c, w, h);
}
const sharp = Math.min(3, Math.max(2, devicePixelRatio || 1));

// ---- Example days, as shares of the goal ---------------------------------
const SHARES = [.5, .7, .3, .87, 1, .6, .77, .13, .5, .7, .3, .87, 1, .6, .77, .4, .5, .7, .3, .87, 1, .6, .77, .6, .8, .4, 1, .27, .73];
let state = { log: {}, amt: 200, weekOn: 0, saved: null, armed: 0, moved: 0 };
const logOf = list => { const now = host.dayOf(Date.now()), log = {}; SHARES.forEach((s, i) => log[now - SHARES.length + i] = Math.round(design.goal * s / 50) * 50); if (list.length) log[now] = list; return log; };
const drunk = () => (state.log[host.dayOf(Date.now())] ?? []).reduce((a, b) => a + b, 0);

let live;
function showWidget() {
  const [w, h] = SIZES[size], box = $("widget"), ctx = context(size, state), tree = live.widget.render(ctx), had = document.activeElement?.dataset?.act;
  box.style.width = w + "px"; box.style.height = h + "px"; root.style.setProperty("--h", h + "px");
  const canvas = document.createElement("canvas"); canvas.setAttribute("role", "img"); canvas.setAttribute("aria-label", drunk() + " of " + design.goal + " ml today");
  paint(canvas, tree, w, h, sharp); box.replaceChildren(canvas);
  for (const node of flat(tree).filter(n => n.type === "Button")) {
    const p = node.all.find(x => !x.type && x.action), inner = node.all.find(x => x.type), q = inner.all.find(x => typeof x === "object" && !x.type) ?? {}, b = document.createElement("button");
    b.type = "button"; b.dataset.act = p.action;
    b.style.cssText = `left:${p.offset.x}px;top:${p.offset.y}px;width:${q.width}px;height:${q.height}px`;
    if (inner.type === "Text") { const t = document.createElement("b"); t.textContent = inner.all.find(x => typeof x === "string"); t.style.cssText = b.style.cssText + `;padding-top:${q.padding?.top ?? 0}px;color:${q.color};font-size:${q.font}px`; b.setAttribute("aria-label", t.textContent); box.append(t); }
    else b.setAttribute("aria-label", p.label);
    b.onclick = async () => {
      const from = drunk(); await live.widget.actions[p.action](context(size, state)); showWidget();
      const to = drunk(), stage = live.STEPS.filter(s => to >= s).length, old = live.STEPS.filter(s => from >= s).length;
      $("hint").textContent = p.action === "save" ? "Only a preview. On your phone, this writes to your sheet." : stage > old ? (stage === 10 ? "Goal reached: the aquarium!" : "New tank: " + TANKS[stage - 1].toLowerCase() + ".") : "Try it: tap Add on the widget.";
    };
    box.append(b); if (had === p.action) b.focus({ preventScroll: true });
  }
  root.style.setProperty("--level", Math.round(96 - 84 * Math.min(1, drunk() / design.goal)) + "%");
}

// ---- The choices -----------------------------------------------------------
const picked = (box, test) => { for (const b of box.children) b.setAttribute("aria-pressed", test(b)); };
const atTank = (one, i, family = "small") => one.widget.render(context(family, { ...state, weekOn: 0, amt: 200, log: { [host.dayOf(Date.now())]: [one.STEPS[i]] } }));
const item = (label, text, act) => { const b = document.createElement("button"), c = document.createElement("canvas"); b.type = "button"; c.setAttribute("aria-hidden", "true"); b.append(c); if (text) b.append(text); b.setAttribute("aria-label", label); b.onclick = act; return b; };

for (const [name, colors] of Object.entries(THEMES)) $("themes").append(Object.assign(item(name + " colours", name, () => { design.colors = { ...colors }; update(); }), { value: name }));
for (const k in COLORS) { const l = document.createElement("label"), input = Object.assign(document.createElement("input"), { type: "color", id: "color-" + k }); input.oninput = () => { design.colors[k] = input.value.toUpperCase(); update(); }; l.append(input, COLORS[k]); $("colors").append(l); }
TANKS.forEach((name, i) => $("tanks").append(item(name, " ", () => { tank = i; state.log = logOf([live.STEPS[i]]); state.weekOn = 0; update(); })));
for (const k in ANIMALS) $("animals").append(Object.assign(item(ANIMALS[k], ANIMALS[k], () => { design.fish[tank] = k; showTank(); update(); }), { value: k }));
for (let t = 0; t < 360; t += 45) $("turns").append(Object.assign(item(t ? "Colour " + (t / 45 + 1) : "Its own colours", "", () => { design.fish[tank] = design.fish[tank].split("/")[0] + (t ? "/" + t : ""); showTank(); update(); }), { value: String(t) }));
const showTank = () => { state.log = logOf([live.STEPS[tank]]); state.weekOn = 0; };

function showThemes() {
  for (const b of $("themes").children) { const one = make({ ...design, colors: THEMES[b.value] }); paint(b.firstChild, atTank(one, 4), 162, 162, 1.6); }
}
function showAnimal(canvas, w, h, name, turn) { canvas.width = w * 3; canvas.height = h * 3; const c = canvas.getContext("2d"); c.scale(3, 3); c.translate(2, 2); live.art.animal(c, name, turn, w - 4, h - 4); }

const messageOf = () => {
  const json = design.sheet ? "widget-google-sheets.json" : "widget.json", steps = [
    `Get the code from ${REPO}. Use widget/widget.js and widget/${json} from there exactly as they are${design.sheet ? ", and call the second file widget.json" : ""}.`,
    `In widget.js, change only the line that starts with "const CONFIG" into this one:\n\nconst CONFIG = ${JSON.stringify(configOf(design))};\n`,
    ...(design.sheet ? [`In my Google Drive, make a Google Sheet called "water log" with one tab called "Log". Put Date in A1 and Water (ml) in B1, and format column A as yyyy-mm-dd. Put the ID of that sheet in the CONFIG line, in place of PUT THE SHEET ID HERE. If Google Drive or Google Sheets is not connected to my Claude yet, help me connect it first.`] : []),
    `Check it, and make it as a new private widget in my account. Then tell me how to add it to my Home Screen.`];
  return "Please make me this iPhone Home Screen widget. It is already drawn and tested, so don't redesign it.\n\n" + steps.map((s, i) => i + 1 + ". " + s).join("\n");
};

function update() {
  $("hint").textContent = "Try it: tap Add on the widget.";
  live = make(design);
  const { look } = live.art, c = design.colors, text = look.inkOn(c.bar), vars = { ground: c.ground, ink: look.ink, page: c.bar, text, paper: text === "#FFFFFF" ? "#000" : "#fff", button: c.button, buttonInk: look.buttonInk, soft: look.soft, softInk: look.pillInk, water: c.water, sea: c.sea };
  for (const k in vars) root.style.setProperty("--" + k, vars[k]);
  root.style.colorScheme = text === "#FFFFFF" ? "dark" : "light";
  $("goalText").textContent = (design.goal / 1000).toLocaleString() + " L"; $("goal").value = design.goal; $("sheet").checked = design.sheet;
  $("sheetNote").textContent = design.sheet ? "Your Claude makes a new sheet in your own Google Drive. It is private unless you share it. Connect Google Drive and Google Sheets to your Claude first." : "Without it, the days are only kept on your phone.";
  if ($("name") !== document.activeElement) $("name").value = design.name;
  for (const k in COLORS) $("color-" + k).value = c[k].toLowerCase();
  const low = [look.contrast(c.button, c.bar) < 1.5 && "The Add button is hard to see on this bar.", look.contrast(c.small, c.bar) < 1.1 && "The small buttons are hard to see on this bar."].filter(Boolean);
  $("warn").textContent = low[0] ?? "Letters turn dark or white by themselves, so they stay readable.";
  picked($("themes"), b => Object.keys(COLORS).every(k => THEMES[b.value][k] === c[k]));
  const plain = window.fishTank({ ...configOf(design), name: "" }, host);   // the tiles show the tank without the name
  [...$("tanks").children].forEach((b, i) => {
    const ml = live.STEPS[i], says = ml < 1000 ? ml + " ml" : (ml / 1000).toLocaleString() + " L";
    if (i === 9) paint(b.firstChild, atTank(plain, i, "medium"), 342, 162, 2.2, 236, 2, 102, 102); else paint(b.firstChild, atTank(plain, i), 162, 162, 2.5, 1, 16, 90, 90); b.lastChild.textContent = says; b.setAttribute("aria-label", TANKS[i] + " at " + says + ": " + ANIMALS[design.fish[i].split("/")[0]]);
  });
  picked($("tanks"), b => b === $("tanks").children[tank]);
  const [name, turn = "0"] = design.fish[tank].split("/");
  $("who").textContent = "Who lives in the " + TANKS[tank].toLowerCase() + "?";
  for (const b of $("animals").children) showAnimal(b.firstChild, 68, 48, b.value, 0);
  picked($("animals"), b => b.value === name);
  for (const b of $("turns").children) showAnimal(b.firstChild, 56, 40, name, +b.value);
  picked($("turns"), b => b.value === turn);
  $("message").value = messageOf();
  showWidget();
  try { localStorage.setItem("fish-tank", JSON.stringify(design)); } catch {}
}

$("name").oninput = e => { design.name = e.target.value; update(); };
$("goal").oninput = e => { design.goal = +e.target.value; live = make(design); showTank(); update(); };
$("sheet").onchange = e => { design.sheet = e.target.checked; if (design.sheet) { size = "medium"; state.weekOn = host.dayOf(Date.now()); } else state.weekOn = 0; state.saved = null; sizes(); update(); };
$("form").onsubmit = e => e.preventDefault();
$("empty").onclick = () => { state.log = logOf([]); state.weekOn = 0; showWidget(); $("hint").textContent = "A new day: water, but no fish yet."; };
$("mix").onclick = () => { const all = Object.keys(ANIMALS).sort(() => Math.random() - .5); design.fish = all.slice(0, 10).map(k => k + (Math.random() < .3 ? "/" + 45 * (1 + Math.floor(Math.random() * 7)) : "")); update(); };
$("first").onclick = () => { design.fish = [...FIRST]; update(); };
const sizes = () => { for (const b of document.querySelectorAll("[data-size]")) b.setAttribute("aria-pressed", b.dataset.size === size); root.dataset.widget = size; };
for (const b of document.querySelectorAll("[data-size]")) b.onclick = () => { size = b.dataset.size; sizes(); showWidget(); };
const say = (button, words) => { const old = button.dataset.old ??= button.textContent; button.textContent = words; clearTimeout(button.wait); button.wait = setTimeout(() => button.textContent = old, 2200); };
const copy = async (button, text) => { try { await navigator.clipboard.writeText(text); say(button, "Copied"); } catch { $("message").focus(); $("message").select(); say(button, "Press copy on your keyboard"); } };
$("copy").onclick = () => copy($("copy"), messageOf());
$("link").onclick = () => copy($("link"), linkOf());
$("picture").onclick = () => {   // the 10 tanks as wide widgets, 2 in a row
  const all = document.createElement("canvas"), c = all.getContext("2d"); all.width = 1560; all.height = 1950; c.fillStyle = design.colors.bar; c.fillRect(0, 0, 1560, 1950);
  live.STEPS.forEach((ml, i) => { const one = document.createElement("canvas"); paint(one, live.widget.render(context("medium", { ...state, weekOn: 0, log: { [host.dayOf(Date.now())]: [ml] } })), 342, 162, 2); const x = 52 + i % 2 * 772, y = 52 + (i >> 1) * 376; c.save(); c.beginPath(); c.roundRect(x, y, 684, 324, 48); c.clip(); c.drawImage(one, x, y); c.restore(); });
  all.toBlob(blob => { const a = Object.assign(document.createElement("a"), { href: URL.createObjectURL(blob), download: "my-fish-tanks.png" }); a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000); });
};
$("link").hidden = $("picture").hidden = !isSite;

// ---- Start ---------------------------------------------------------------
document.querySelector(".apps").innerHTML = "<i></i>".repeat(16);
$("clock").textContent = new Date().toLocaleTimeString([], { hour: "numeric", minute: "2-digit" });
const fitter = new ResizeObserver(([e]) => { const wide = matchMedia("(min-width: 861px)").matches; root.style.setProperty("--k", Math.min(wide ? 1.35 : 1.25, e.contentRect.width / (wide ? 420 : 342))); });
fitter.observe(document.querySelector(".fit"));
await Promise.race([Promise.all([800, 900].map(w => document.fonts.load(w + " 20px Nunito"))), new Promise(r => setTimeout(r, 1500))]).catch(() => {});
live = make(design); showTank(); sizes(); update(); showThemes();
})();
