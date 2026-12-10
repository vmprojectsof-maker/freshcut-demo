"use strict";
/* FreshCut demo: datos del negocio arriba; todo lo demás es comportamiento. */
const WA = "50493156140"; // WhatsApp de reservas (+504 9315-6140)
const CURRENCY = "L";
// Precios de referencia para el demo: confirmar con el cliente.
const SERVICES = [
  { id: "corte", name: "Corte clásico", desc: "Tijera y máquina, lavado rápido y peinado.", price: 250, min: 40 },
  { id: "fade", name: "Fade + diseño", desc: "Degradado a navaja con líneas o diseño en la sien.", price: 300, min: 50 },
  { id: "barba", name: "Barba con navaja", desc: "Toalla caliente, aceite y perfilado con navaja.", price: 200, min: 30 },
  { id: "combo", name: "Corte + barba", desc: "El combo completo para salir impecable.", price: 400, min: 70 },
  { id: "lavado", name: "Lavado y masaje capilar", desc: "Espuma, agua tibia y diez minutos de calma.", price: 150, min: 20 },
  { id: "masaje", name: "Masaje relajante", desc: "Treinta minutos de espalda y cuello en sala privada.", price: 500, min: 30 },
  { id: "million", name: "Paquete Million Bucks", desc: "Corte, barba, lavado, masaje y una bebida de la barra.", price: 950, min: 120, featured: true },
];
const BARBERS = [
  { id: "any", name: "El primero disponible", note: "Te atiende quien esté libre a tu hora" },
  { id: "master", name: "Maestro barbero", note: "Fades, diseños y cortes de precisión" },
  { id: "beard", name: "Especialista en barba", note: "Navaja, perfilado y toalla caliente" },
  { id: "spa", name: "Terapeuta de spa", note: "Lavado, masaje capilar y relajante" },
];
// Horario: 0 = domingo
const HOURS = { 0: [10, 16], 1: [10, 20.5], 2: [10, 20.5], 3: [10, 20.5], 4: [10, 20.5], 5: [10, 20.5], 6: [10, 20.5] };
const DAYS = ["Dom", "Lun", "Mar", "Mié", "Jue", "Vie", "Sáb"];
const DAYS_LONG = ["domingo", "lunes", "martes", "miércoles", "jueves", "viernes", "sábado"];
const MONTHS = ["enero", "febrero", "marzo", "abril", "mayo", "junio", "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre"];

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };
const money = (n) => `${CURRENCY} ${n.toLocaleString("es-HN")}`;
const fmtTime = (h) => { const H = Math.floor(h), m = Math.round((h - H) * 60); const ap = H >= 12 ? "PM" : "AM"; return `${((H + 11) % 12) + 1}:${String(m).padStart(2, "0")} ${ap}`; };
const fmtDur = (m) => (m >= 60 ? `${Math.floor(m / 60)} h${m % 60 ? " " + (m % 60) + " min" : ""}` : `${m} min`);
const waLink = (text) => `https://wa.me/${WA}?text=${encodeURIComponent(text)}`;
const openWA = (text) => { const w = window.open(waLink(text), "_blank", "noopener,noreferrer"); if (!w) location.href = waLink(text); };
const REDUCED = matchMedia("(prefers-reduced-motion: reduce)").matches;

document.documentElement.classList.add("js");

/* ---------- intro ---------- */
(function intro() {
  document.body.classList.add("is-loading");
  $$(".hero__title .split").forEach((s) => { const i = el("span"); i.textContent = s.textContent; s.textContent = ""; s.append(i); });
  $$(".hero .kicker, .hero__sub, .hero__actions, .hero__hours").forEach((e) => e.classList.add("fade-up"));
  let done = false;
  const finish = () => { if (done) return; done = true; document.body.classList.add("loaded"); document.body.classList.remove("is-loading"); };
  const wait = REDUCED ? 0 : 1300;
  const img = $(".hero__media img");
  const go = () => setTimeout(finish, wait);
  if (img.complete) go(); else { img.addEventListener("load", go, { once: true }); img.addEventListener("error", go, { once: true }); }
  setTimeout(finish, 2600); // nunca bloquea
})();

/* ---------- nav ---------- */
(function nav() {
  const n = $(".nav"), burger = $(".nav__burger");
  burger.addEventListener("click", () => { const o = n.classList.toggle("is-open"); burger.setAttribute("aria-expanded", String(o)); document.body.style.overflow = o ? "hidden" : ""; });
  $$(".nav__links a").forEach((a) => a.addEventListener("click", () => { n.classList.remove("is-open"); burger.setAttribute("aria-expanded", "false"); document.body.style.overflow = ""; }));
  let lastY = 0;
  addEventListener("scroll", () => {
    const y = scrollY;
    n.classList.toggle("is-solid", y > 40);
    n.classList.toggle("is-hidden", y > 600 && y > lastY && !n.classList.contains("is-open"));
    lastY = y;
  }, { passive: true });
})();

/* ---------- open / closed ---------- */
(function status() {
  const b = $("[data-open-status]"); if (!b) return;
  const d = new Date(), h = d.getHours() + d.getMinutes() / 60, [o, c] = HOURS[d.getDay()];
  const open = h >= o && h < c;
  b.textContent = open ? `Abierto ahora, hasta ${fmtTime(c)}` : "Cerrado ahora";
  b.classList.toggle("closed", !open);
  $("[data-year]").textContent = d.getFullYear();
})();

/* ---------- WhatsApp links ---------- */
$$("[data-wa-plain]").forEach((a) => { a.href = waLink("Hola FreshCut, quisiera información."); a.target = "_blank"; a.rel = "noopener noreferrer"; });
$("[data-wa-gift]").addEventListener("click", (e) => { e.preventDefault(); openWA("Hola FreshCut, quiero una gift card. ¿Qué montos y paquetes tienen?"); });

/* ---------- reveals ---------- */
(function reveals() {
  const words = $(".reveal-words");
  if (words) {
    const parts = words.textContent.trim().split(/\s+/);
    words.textContent = "";
    parts.forEach((w, i) => { words.append(el("span", "w", w)); if (i < parts.length - 1) words.append(" "); });
  }
  if (REDUCED) { $$(".reveal-clip").forEach((t) => t.classList.add("in")); $$(".w").forEach((w) => w.classList.add("on")); }
})();
// reveals are checked in the scroll loop below (robust: no observer quirks)
let pending = $$(".reveal-clip:not(.in)");
function checkReveals() {
  if (!pending.length) return;
  const lim = innerHeight * 0.92;
  pending = pending.filter((t) => { const r = t.getBoundingClientRect(); if (r.top < lim && r.bottom > 0) { t.classList.add("in"); return false; } return r.bottom <= 0 ? (t.classList.add("in"), false) : true; });
}

/* ---------- scroll-driven effects (one rAF loop) ---------- */
(function scrollFX() {
  const bar = $(".pole-progress span"), hero = $(".hero"), exp = $(".exp"), track = $(".exp__track"), words = $$(".manifesto .w"), wa = $(".wa-float");
  const desktop = matchMedia("(min-width: 901px)");
  let expDist = 0, ticking = false;
  function measure() {
    if (desktop.matches && !REDUCED) {
      expDist = Math.max(0, track.scrollWidth - innerWidth);
      exp.style.setProperty("--exp-h", `${innerHeight + expDist}px`);
    } else { expDist = 0; exp.style.removeProperty("--exp-h"); track.style.removeProperty("--x"); }
  }
  function frame() {
    ticking = false;
    const y = scrollY, max = document.documentElement.scrollHeight - innerHeight;
    bar.style.setProperty("--p", (max > 0 ? y / max : 0).toFixed(4));
    if (!REDUCED) hero.style.setProperty("--hs", Math.min(1, y / innerHeight).toFixed(3));
    if (expDist) {
      const top = exp.offsetTop, p = Math.min(1, Math.max(0, (y - top) / expDist));
      track.style.setProperty("--x", `${(-p * expDist).toFixed(1)}px`);
    }
    if (words.length) {
      const r = words[0].parentElement.getBoundingClientRect();
      const p = Math.min(1, Math.max(0, (innerHeight * 0.85 - r.top) / (r.height + innerHeight * 0.35)));
      const n = Math.round(p * words.length);
      words.forEach((w, i) => w.classList.toggle("on", i < n));
    }
    wa.classList.toggle("show", y > innerHeight * 0.6);
    checkReveals();
  }
  const req = () => { if (!ticking) { ticking = true; requestAnimationFrame(frame); } };
  addEventListener("scroll", req, { passive: true });
  addEventListener("resize", () => { measure(); req(); });
  addEventListener("load", () => { measure(); req(); });
  desktop.addEventListener?.("change", () => { measure(); req(); });
  measure(); frame();
})();

/* ---------- gift card tilt (desktop) ---------- */
(function tilt() {
  const box = $(".tilt"); if (!box || !matchMedia("(hover: hover)").matches || REDUCED) return;
  const img = $("img", box);
  box.addEventListener("pointermove", (e) => {
    const r = box.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
    img.style.setProperty("--rx", `${(x * 12).toFixed(2)}deg`); img.style.setProperty("--ry", `${(-y * 10).toFixed(2)}deg`);
  });
  box.addEventListener("pointerleave", () => { img.style.setProperty("--rx", "0deg"); img.style.setProperty("--ry", "0deg"); });
})();

/* ---------- services menu ---------- */
const state = { svc: new Set(), barber: "any", day: null, time: null, step: 0 };
(function menu() {
  const ul = $("[data-menu]");
  SERVICES.forEach((s) => {
    const li = el("li"); if (s.featured) li.classList.add("featured");
    const h = el("h3", null, s.name); if (s.featured) h.append(el("span", "tag", "Favorito"));
    const meta = el("div", "meta"); meta.append(el("small", null, fmtDur(s.min)));
    const a = el("a", null, "Reservar"); a.href = "#reservar";
    a.addEventListener("click", () => { state.svc = new Set([s.id]); goStep(0); renderSvc(); });
    meta.append(a);
    li.append(h, el("span", "price", money(s.price)), el("p", null, s.desc), meta);
    ul.append(li);
  });
  ul.after(el("p", "note", "Precios de referencia. Pueden variar según el largo y el tipo de cabello."));
})();

/* ---------- booking wizard ---------- */
const svcList = $("[data-svc-list]"), barberList = $("[data-barber-list]"), daysEl = $("[data-days]"), slotsEl = $("[data-slots]");
const errEl = $("[data-error]"), nextBtn = $("[data-next]"), prevBtn = $("[data-prev]"), form = $("[data-form]");

function totals() {
  let price = 0, min = 0;
  SERVICES.forEach((s) => { if (state.svc.has(s.id)) { price += s.price; min += s.min; } });
  return { price, min };
}
function renderTotals() {
  const t = totals();
  $("[data-total]").textContent = money(t.price);
  $("[data-dur]").textContent = t.min ? `Duración aprox. ${fmtDur(t.min)}` : "";
}
function optButton(title, right, note, pressed, onClick) {
  const b = el("button", "opt"); b.type = "button";
  b.append(el("b", null, title), el("span", null, right || ""), el("small", null, note));
  b.setAttribute("aria-pressed", String(pressed));
  b.addEventListener("click", onClick);
  return b;
}
function renderSvc() {
  svcList.replaceChildren(...SERVICES.map((s) => optButton(s.name, money(s.price), `${fmtDur(s.min)} · ${s.desc}`, state.svc.has(s.id), () => {
    state.svc.has(s.id) ? state.svc.delete(s.id) : state.svc.add(s.id); renderSvc(); errEl.textContent = "";
  })));
  renderTotals();
}
function renderBarbers() {
  barberList.replaceChildren(...BARBERS.map((b) => optButton(b.name, "", b.note, state.barber === b.id, () => { state.barber = b.id; renderBarbers(); })));
}
const sameDay = (a, b) => a && b && a.toDateString() === b.toDateString();
function renderDays() {
  const today = new Date(); today.setHours(0, 0, 0, 0);
  const list = [];
  for (let i = 0; i < 14; i++) {
    const d = new Date(today); d.setDate(today.getDate() + i);
    if (i === 0 && availableSlots(d).every((s) => s.past)) continue; // hoy ya no hay horas
    const b = el("button", "day"); b.type = "button";
    b.append(el("small", null, i === 0 ? "Hoy" : i === 1 ? "Mañana" : DAYS[d.getDay()]), el("b", null, d.getDate()));
    b.setAttribute("aria-pressed", String(sameDay(d, state.day)));
    b.setAttribute("aria-label", `${DAYS_LONG[d.getDay()]} ${d.getDate()} de ${MONTHS[d.getMonth()]}`);
    b.addEventListener("click", () => { state.day = d; state.time = null; renderDays(); renderSlots(); errEl.textContent = ""; });
    list.push(b);
  }
  if (!state.day) { state.day = new Date(today); if (availableSlots(state.day).every((s) => s.past)) state.day.setDate(today.getDate() + 1); list.forEach((b, i) => b.setAttribute("aria-pressed", String(i === 0))); }
  daysEl.replaceChildren(...list);
}
function availableSlots(d) {
  const [o, c] = HOURS[d.getDay()], dur = Math.max(30, totals().min || 30), now = new Date(), out = [];
  for (let h = o; h + dur / 60 <= c + 1e-9; h += 0.5) {
    const t = new Date(d); t.setHours(Math.floor(h), (h % 1) * 60, 0, 0);
    out.push({ h, past: t.getTime() < now.getTime() + 30 * 60000 });
  }
  return out;
}
function renderSlots() {
  const slots = availableSlots(state.day);
  slotsEl.replaceChildren(...slots.map((s) => {
    const b = el("button", "slot", fmtTime(s.h)); b.type = "button"; b.disabled = s.past;
    b.setAttribute("aria-pressed", String(state.time === s.h));
    b.addEventListener("click", () => { state.time = s.h; renderSlots(); errEl.textContent = ""; });
    return b;
  }));
  const [, c] = HOURS[state.day.getDay()];
  $("[data-slot-hint]").textContent = `Ese día cerramos a las ${fmtTime(c)}. Horarios calculados según la duración de tu servicio.`;
}
const cleanTel = (v) => v.replace(/\D/g, "").replace(/^504/, "");
function readForm() {
  const f = new FormData(form);
  const clip = (v, n) => String(v || "").replace(/[\u0000-\u001f\u007f<>]/g, " ").replace(/\s+/g, " ").trim().slice(0, n);
  return { nombre: clip(f.get("nombre"), 40), tel: cleanTel(String(f.get("tel") || "")), nota: clip(f.get("nota"), 140), bot: !!f.get("website") };
}
function dateLabel(d) { return `${DAYS_LONG[d.getDay()]} ${d.getDate()} de ${MONTHS[d.getMonth()]}`; }
function renderSummary() {
  const t = totals(), data = readForm(), dl = el("dl", "summary");
  const rows = [
    ["Servicio", SERVICES.filter((s) => state.svc.has(s.id)).map((s) => s.name).join(", ")],
    ["Barbero", BARBERS.find((b) => b.id === state.barber).name],
    ["Cuándo", `${dateLabel(state.day)}, ${fmtTime(state.time)}`],
    ["Total", `${money(t.price)} · ${fmtDur(t.min)}`],
  ];
  if (data.nombre) rows.push(["A nombre de", data.nombre]);
  rows.forEach(([k, v]) => dl.append(el("dt", null, k), el("dd", null, v)));
  $("[data-summary]").replaceChildren(dl);
}
function validate(step) {
  if (step === 0 && !state.svc.size) return "Elige al menos un servicio.";
  if (step === 2) {
    if (state.time == null) return "Elige una hora.";
    if (availableSlots(state.day).find((s) => s.h === state.time)?.past !== false) return "Esa hora ya no está disponible, elige otra.";
  }
  if (step === 3) {
    const d = readForm(), nom = form.elements.nombre, tel = form.elements.tel;
    nom.setAttribute("aria-invalid", String(d.nombre.length < 2)); tel.setAttribute("aria-invalid", String(!/^[2389]\d{7}$/.test(d.tel)));
    if (d.nombre.length < 2) { nom.focus(); return "Escribe tu nombre."; }
    if (!/^[2389]\d{7}$/.test(d.tel)) { tel.focus(); return "Escribe un teléfono de Honduras de 8 dígitos."; }
  }
  return "";
}
function goStep(n) {
  state.step = n;
  $$(".step").forEach((s, i) => s.classList.toggle("is-active", i === n));
  $$(".steps li").forEach((li, i) => { li.classList.toggle("is-active", i === n); li.classList.toggle("is-done", i < n); });
  prevBtn.disabled = n === 0;
  nextBtn.textContent = n === 3 ? "Enviar por WhatsApp" : "Siguiente";
  errEl.textContent = "";
  if (n === 1) renderBarbers();
  if (n === 2) { renderDays(); renderSlots(); }
  if (n === 3) renderSummary();
}
function send() {
  const d = readForm();
  if (d.bot) return;
  const t = totals();
  const lines = [
    "Hola FreshCut, quiero reservar una cita:",
    "",
    `*Servicio:* ${SERVICES.filter((s) => state.svc.has(s.id)).map((s) => s.name).join(", ")}`,
    `*Barbero:* ${BARBERS.find((b) => b.id === state.barber).name}`,
    `*Fecha:* ${dateLabel(state.day)}`,
    `*Hora:* ${fmtTime(state.time)}`,
    `*Total estimado:* ${money(t.price)} (${fmtDur(t.min)})`,
    "",
    `*Nombre:* ${d.nombre}`,
    `*Teléfono:* ${d.tel.slice(0, 4)}-${d.tel.slice(4)}`,
  ];
  if (d.nota) lines.push(`*Nota:* ${d.nota}`);
  lines.push("", "¿Me confirman disponibilidad? Gracias.");
  openWA(lines.join("\n"));
  nextBtn.disabled = true; nextBtn.textContent = "Abriendo WhatsApp…";
  setTimeout(() => { nextBtn.disabled = false; nextBtn.textContent = "Enviar por WhatsApp"; }, 3000);
}
nextBtn.addEventListener("click", () => {
  const err = validate(state.step);
  if (err) { errEl.textContent = err; return; }
  if (state.step < 3) goStep(state.step + 1); else send();
});
prevBtn.addEventListener("click", () => { if (state.step > 0) goStep(state.step - 1); });
form.addEventListener("input", (e) => {
  if (e.target.name === "tel") { const v = cleanTel(e.target.value).slice(0, 8); e.target.value = v.length > 4 ? `${v.slice(0, 4)}-${v.slice(4)}` : v; }
  e.target.removeAttribute("aria-invalid"); errEl.textContent = ""; renderSummary();
});
form.addEventListener("submit", (e) => e.preventDefault());
renderSvc(); goStep(0);
