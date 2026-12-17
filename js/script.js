const $ = id => document.getElementById(id);
const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;

/* ----- Fill the envelope screen ----- */
$("kicker").textContent = CONFIG.kicker;
$("hint").textContent = CONFIG.hint;
$("paperText").textContent = CONFIG.envelopeText;

/* ----- Build the letter from config.js ----- */
const sheet = $("sheet");
const reveal = [];
function add(tag, cls, text) {
  const el = document.createElement(tag); el.className = cls; el.textContent = text;
  sheet.appendChild(el); reveal.push(el); return el;
}
add("h1", "greeting", CONFIG.greeting);
CONFIG.paragraphs.forEach(t => add("p", "line", t));
const closing = document.createElement("p"); closing.className = "closing"; closing.textContent = CONFIG.closing;
const em = document.createElement("em"); em.textContent = CONFIG.heart; closing.appendChild(em);
sheet.appendChild(closing); reveal.push(closing);

/* ----- Music: your song file, or a built-in music-box tune as a fallback ----- */
const mtof = m => 440 * Math.pow(2, (m - 69) / 12);
const CH = [
  { r:48, a:[60,64,67,72], m:[76,0,79,0,76,0,72,0] },
  { r:43, a:[59,62,67,71], m:[74,0,79,0,83,0,79,0] },
  { r:45, a:[60,64,69,72], m:[76,0,81,0,76,0,72,0] },
  { r:41, a:[60,65,69,72], m:[72,0,77,0,81,0,77,0] }
];
const ARP = [0,1,2,3,2,1,2,1];
let ctx, bus, timer, step = 0, nextT = 0, audio = null, synth = false, playing = false;

function tone(f, t, v, d) {
  const o = ctx.createOscillator(), g = ctx.createGain();
  o.type = "sine"; o.frequency.value = f;
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + .01); g.gain.exponentialRampToValueAtTime(.0001, t + d);
  o.connect(g); g.connect(bus); o.start(t); o.stop(t + d + .05);
}
function tick() {
  while (nextT < ctx.currentTime + .25) {
    const c = CH[Math.floor(step / 8) % 4], s = step % 8;
    if (s === 0) tone(mtof(c.r), nextT, .12, 2.4);
    tone(mtof(c.a[ARP[s]]), nextT, .05, 1.2);
    if (c.m[s]) { tone(mtof(c.m[s]), nextT, .09, 1.8); tone(mtof(c.m[s]) * 2, nextT, .02, .6); }
    nextT += .34; step++;
  }
}
function startSynth() {
  if (synth) return;
  try {
    synth = true;
    ctx = new (window.AudioContext || window.webkitAudioContext)();
    bus = ctx.createGain(); bus.gain.value = .8; bus.connect(ctx.destination);
    const d = ctx.createDelay(); d.delayTime.value = .34; const fb = ctx.createGain(); fb.gain.value = .3;
    bus.connect(d); d.connect(fb); fb.connect(d); d.connect(ctx.destination);
    ctx.resume(); nextT = ctx.currentTime + .1; timer = setInterval(tick, 100); playing = true;
  } catch (e) { playing = false; }
}
function startMusic() {
  if (!CONFIG.song) return startSynth();
  audio = new Audio(CONFIG.song); audio.loop = true;
  audio.addEventListener("error", startSynth);
  audio.play().then(() => { playing = true; }).catch(startSynth);
}
function setMusic(on) {
  try {
    if (synth) {
      if (on) { ctx.resume(); nextT = ctx.currentTime + .1; timer = setInterval(tick, 100); }
      else { clearInterval(timer); ctx.suspend(); }
    } else if (audio) { on ? audio.play() : audio.pause(); }
  } catch (e) {}
  playing = on;
  const b = $("music"); b.textContent = on ? "Music on" : "Music off"; b.setAttribute("aria-pressed", String(on));
}
$("music").addEventListener("click", () => setMusic(!playing));

/* ----- Floating hearts ----- */
function hearts() {
  if (reduced) return;
  const box = $("hearts");
  for (let i = 0; i < 16; i++) {
    const s = document.createElement("span");
    s.textContent = "♥";
    s.style.left = Math.random() * 100 + "%";
    s.style.fontSize = 14 + Math.random() * 22 + "px";
    s.style.animationDuration = 9 + Math.random() * 8 + "s";
    s.style.animationDelay = Math.random() * 10 + "s";
    box.appendChild(s);
  }
}

/* ----- Floating photos ----- */
function snap(src) {
  const f = document.createElement("div"); f.className = "snap";
  const img = document.createElement("img"); img.src = src; img.alt = "";
  img.addEventListener("error", () => f.remove());
  f.appendChild(img); return f;
}
const SLOTS = [[3,6,-6],[72,5,5],[2,68,4],[74,70,-5],[38,1,3],[40,84,-3],[0,36,-4],[78,36,6]]; /* x%, y%, tilt */
function introPhotos() {
  const box = $("floatIntro");
  (CONFIG.introPhotos || []).slice(0, SLOTS.length).forEach((src, i) => {
    const f = snap(src), s = SLOTS[i];
    f.style.setProperty("--x", s[0] + "%"); f.style.setProperty("--y", s[1] + "%");
    f.style.setProperty("--rot", s[2] + "deg"); f.style.setProperty("--d", (-i * 1.3) + "s");
    f.style.animationDelay = (i * .25) + "s, " + (-i * 1.3) + "s";
    box.appendChild(f);
  });
}
function letterPhotos() {
  const box = $("floatBack"), list = CONFIG.letterPhotos || [], n = list.length;
  list.forEach((src, i) => {
    const f = snap(src), dur = 28 + Math.random() * 12;
    const x = Math.min(80, (i / n) * 80 + Math.random() * (60 / n));
    f.style.setProperty("--x", x + "%"); f.style.setProperty("--y", (i / n) * 70 + 5 + "%");
    f.style.setProperty("--rot", (Math.random() * 12 - 6).toFixed(1) + "deg");
    f.style.setProperty("--dur", dur + "s"); f.style.setProperty("--delay", -(dur * i / n) + "s");
    box.appendChild(f);
  });
}
introPhotos();

/* ----- Open the envelope ----- */
let opened = false;
function openEnvelope() {
  if (opened) return; opened = true;
  $("envelope").classList.add("open");
  startMusic();
  setTimeout(() => {
    $("stage").classList.add("done");
    const l = $("letter"); l.classList.add("show"); l.setAttribute("aria-hidden", "false");
    $("music").classList.add("show");
    hearts();
    letterPhotos();
    reveal.forEach((el, i) => setTimeout(() => el.classList.add("in"), reduced ? 0 : 700 + i * 1300));
  }, reduced ? 300 : 2300);
}
$("envelope").addEventListener("click", openEnvelope);
