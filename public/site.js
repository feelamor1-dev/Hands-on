{
// ---------- Fill these in ----------
const LINKS = { whatsapp: '', x: '', instagram: '', email: '', privacy: '', x1: '', x2: '' }; // e.g. x1 = Godreings on X, x2 = Lotanna on X
const START = new Date('2027-01-12T00:00:00+01:00');
// -----------------------------------
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const still = matchMedia('(prefers-reduced-motion:reduce)').matches, clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const store = (area, key) => ({ get() { try { return JSON.parse(window[area].getItem(key)) } catch { return null } }, set(v) { try { v ? window[area].setItem(key, JSON.stringify(v)) : window[area].removeItem(key) } catch {} } });
const memberBox = store('localStorage', 'handson.member'), draftBox = store('sessionStorage', 'handson.draft');
let member = memberBox.get();
const TRACKS = [['software', 'Software', 'Websites, apps and tools people on campus can actually use.', 'Web / Mobile / AI'], ['hardware', 'Hardware', 'Circuits, sensors and devices you can hold in your hand.', 'Electronics / Robotics / IoT'], ['art', 'Art & Design', 'Design, illustration and visual art that make people stop and look.', 'Design / Illustration / Art'], ['marketing', 'Marketing & Sales', 'Telling the story of what we build and getting it to people.', 'Content / Brand / Social / Sales'], ['research', 'Research', 'Asking good questions, testing them and writing down what we find.', 'Surveys / Experiments / Reports']];

let toastT; const toast = m => { $('#toast').textContent = m; $('#toast').classList.add('on'); clearTimeout(toastT); toastT = setTimeout(() => $('#toast').classList.remove('on'), 2600) };
for (const a of $$('[data-soon]')) { const u = LINKS[a.dataset.soon]; if (u) a.href = u; else a.addEventListener('click', e => { e.preventDefault(); toast('This link is coming soon.') }) }

// Marquee
const strip = '<div aria-hidden="true">' + ['Build apps', 'Solder circuits', 'Design gadgets', 'Tell stories'].map(t => `<span>${t}</span><svg><use href="#hand"/></svg>`).join('') + '</div>';
$('#marq').innerHTML = strip.repeat(3);

// Menu
const burger = $('.burger'), menu = $('#menu'), setMenu = o => { burger.setAttribute('aria-expanded', o); menu.classList.toggle('open', o) };
burger.onclick = () => setMenu(burger.getAttribute('aria-expanded') !== 'true'); menu.onclick = e => e.target.closest('a') && setMenu(false);
addEventListener('keydown', e => e.key === 'Escape' && setMenu(false));

// Photos that stream past the 3,000: [image, side, offset %, top % of section, width vw, extra drift]
const PEOPLE = [['p1', 'left', 5, 12, 15, .05], ['p2', 'right', 13, 20, 13, -.06], ['p3', 'left', 17, 32, 13, -.05], ['p4', 'right', 3, 41, 17, .07], ['p5', 'left', 3, 52, 15, .06], ['p6', 'right', 16, 61, 13, -.07], ['p7', 'left', 19, 72, 13, -.04], ['p8', 'right', 4, 80, 16, .05]];
const goal = $('#goal'); goal.insertAdjacentHTML('afterbegin', PEOPLE.map(([n, s, o, t, w]) => `<img src="img/${n}.jpg" alt="" style="${s}:${o}%;top:${t}%;--o:${o}vw;--w:${w}vw">`).join(''));
const faces = [...goal.querySelectorAll('img')], [gLabel, gBig, gSub] = goal.querySelector('.mid').children;

// Everything tied to scroll. It runs backwards when you scroll up.
const pin = $('#pin'), [oldA, oldB] = $$('.theory .old span'), news = $$('.theory .new');
function onScroll() {
  if ($('#main').hidden) return;
  const vh = innerHeight, r = pin.getBoundingClientRect(), p = still ? 1 : clamp(-(r.top - 72) / (r.height - vh));
  const span = (a, b) => clamp((p - a) / (b - a));
  oldA.style.setProperty('--s', span(.06, .28)); oldB.style.setProperty('--s', span(.28, .4)); oldA.parentNode.style.setProperty('--g', span(.36, .48));
  news[0].style.setProperty('--r', 1 - (1 - span(.46, .64)) ** 3); news[1].style.setProperty('--r', 1 - (1 - span(.62, .82)) ** 3);
  const g = goal.getBoundingClientRect(); if (g.bottom < -200 || g.top > vh + 200) return;
  const q = still ? 1 : clamp(-g.top / (g.height - vh)), e = q * q * (3 - 2 * q), s = .36 + .64 * e, slack = gBig.offsetHeight * (1 - s) / 2;
  gBig.style.transform = `scale(${s})`; gLabel.style.transform = `translateY(${slack}px)`; gSub.style.transform = `translateY(${-slack}px)`;
  if (!still) faces.forEach((f, i) => { const mid = g.top + f.offsetTop + f.offsetHeight / 2 - vh / 2; f.style.transform = `translateY(${mid * PEOPLE[i][5] * 3}px)` });
}
let ticking = 0; const queue = () => { if (!ticking) { ticking = 1; requestAnimationFrame(() => { ticking = 0; onScroll() }) } };
addEventListener('scroll', queue, { passive: true }); addEventListener('resize', queue); document.fonts?.ready.then(queue);

// Reveal on scroll
const seen = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); seen.unobserve(e.target) } }), { rootMargin: '0px 0px -8% 0px' }); $$('.rv').forEach(e => seen.observe(e));

// Track panels
const pan = $('#pan'); pan.innerHTML = TRACKS.map(([k, n, d, t], i) => `<button class="track" aria-expanded="${!i}"><img src="img/track-${k}.jpg" alt=""><span class="t">${n}</span><span class="in"><b>${n}</b><span>${d}</span><i>${t}</i></span></button>`).join('');
const openTrack = b => b && [...pan.children].forEach(c => c.setAttribute('aria-expanded', c === b));
pan.addEventListener('click', e => openTrack(e.target.closest('.track'))); pan.addEventListener('pointerover', e => e.pointerType === 'mouse' && innerWidth >= 960 && openTrack(e.target.closest('.track'))); pan.addEventListener('focusin', e => e.target.matches(':focus-visible') && openTrack(e.target));

// Questions
$('#faq').innerHTML = [['Do I need experience?', 'No. Pick the track where you hope to be.'], ['Is it only for engineering students?', 'No. Anyone can fill the form.'], ['Where are we?', 'At UNN first, then other campuses.'], ['What happens after I sign up?', 'You get your builder number and a link to the WhatsApp community.']].map(([q, a], i) => `<div class="qa"><button aria-expanded="${!i}" aria-controls="a${i}">${q}<i></i></button><div id="a${i}" class="${i ? '' : 'open'}"><p>${a}</p></div></div>`).join('');
$('#faq').onclick = e => { const b = e.target.closest('button'); if (!b) return; const was = b.getAttribute('aria-expanded') === 'true'; for (const c of $$('#faq button')) { const o = c === b && !was; c.setAttribute('aria-expanded', o); c.nextElementSibling.classList.toggle('open', o) } };

// Tags you can grab, swing and throw
const deck = $('#deck'), ICON = { apps: '<path d="m8 7-5 5 5 5M16 7l5 5-5 5M13.500 4l-3 16"/>', robots: '<path d="M12 8V4M5 8h14v11H5zM2 12v3M22 12v3M9 12.500v1M15 12.500v1"/>', designs: '<path d="m4 20 1-5L16 4l4 4L9 19zM13.500 6.500l4 4"/>', brands: '<path d="M3 10v4l3 .500L18 20V4L6 9.500zM7 14.500 8 20h3l-1-4M21 10v4"/>' };
const tags = [['apps', '#0e1528', '#fff', .023, .1, -10], ['robots', '#ad99fc', '', .97, .13, 8], ['designs', '#ffd23f', '', .037, .77, 8], ['brands', '#ff6a3d', '', .965, .745, -9]].map(([n, c, k, hx, hy, a]) => {
  const el = document.createElement('div'); el.className = 'tag'; el.tabIndex = 0; el.setAttribute('role', 'img'); el.setAttribute('aria-label', `Build ${n}. Drag it, or move it with the arrow keys.`); el.style.cssText = `--c:${c};${k ? '--k:' + k : ''}`; el.innerHTML = `<i><svg viewBox="0 0 24 24">${ICON[n]}</svg></i>Build ${n}`; deck.append(el);
  return { el, hx, hy, home: a, a, va: 0, x: 0, y: 0, vx: 0, vy: 0, w: 0, h: 0, moved: false, drag: null };
});
let zTop = 3, W = 0, H = 0, looping = 0, last = 0;
const place = t => t.el.style.transform = `translate3d(${t.x}px,${t.y}px,0) rotate(${t.a}deg) scale(${t.drag ? 1.08 : 1})`;
function layout() { W = deck.clientWidth; H = deck.clientHeight; const k = W < 960; for (const t of tags) { t.w = t.el.offsetWidth; t.h = t.el.offsetHeight; if (!t.moved) { t.x = t.hx * W - (t.hx > .5 ? t.w : 0); t.y = (k ? (t.hy < .5 ? .06 + (t.hx > .5 ? .03 : 0) : .84 + (t.hx > .5 ? -.01 : 0)) : t.hy) * H } t.x = clamp(t.x, 0, Math.max(0, W - t.w)); t.y = clamp(t.y, 0, Math.max(0, H - t.h)); place(t) } }
new ResizeObserver(layout).observe(deck); document.fonts?.ready.then(layout);
function step(now) {
  const dt = Math.min(.032, (now - last) / 1000 || .016); last = now; let busy = false;
  for (const t of tags) {
    if (t.drag) { // loose spring to the finger, so it lags and swings
      const ax = (t.drag.x - t.x) * 420 - t.vx * 30, ay = (t.drag.y - t.y) * 420 - t.vy * 30; t.vx += ax * dt; t.vy += ay * dt;
      const lean = clamp(t.vx * .022 + t.vy * .012 * t.drag.arm, -38, 38); t.va += ((t.home * .3 + lean - t.a) * 130 - t.va * 11) * dt; busy = true;
    } else { const f = Math.exp(-1.15 * dt); t.vx *= f; t.vy *= f; t.va *= Math.exp(-1.6 * dt); const rest = t.home + Math.round((t.a - t.home) / 360) * 360; t.va += (rest - t.a) * 5 * dt }
    t.x += t.vx * dt; t.y += t.vy * dt; t.a += t.va * dt;
    if (!t.drag) { // bounce off the walls
      if (t.x < 0 || t.x > W - t.w) { t.x = clamp(t.x, 0, W - t.w); t.vx *= -.72; t.va += t.vy * .18 } if (t.y < 0 || t.y > H - t.h) { t.y = clamp(t.y, 0, H - t.h); t.vy *= -.72; t.va -= t.vx * .18 }
      if (Math.hypot(t.vx, t.vy) > 4 || Math.abs(t.va) > 1) busy = true;
    }
    place(t);
  }
  looping = busy ? requestAnimationFrame(step) : 0;
}
const wake = () => { if (!looping) { last = performance.now(); looping = requestAnimationFrame(step) } };
for (const t of tags) {
  const at = e => { const r = deck.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top] };
  t.el.addEventListener('pointerdown', e => { if (e.button) return; e.preventDefault(); t.el.focus({ preventScroll: true }); t.el.setPointerCapture(e.pointerId); const [x, y] = at(e), dx = x - t.x, dy = y - t.y; t.drag = { dx, dy, x: t.x, y: t.y, arm: clamp((t.w / 2 - dx) / (t.w / 2), -1, 1) }; t.vx = t.vy = 0; t.moved = true; t.el.style.zIndex = ++zTop; t.el.classList.add('on'); wake() });
  t.el.addEventListener('pointermove', e => { if (!t.drag) return; const [x, y] = at(e); t.drag.x = x - t.drag.dx; t.drag.y = y - t.drag.dy });
  const drop = () => { if (!t.drag) return; t.drag = null; t.el.classList.remove('on'); const v = Math.hypot(t.vx, t.vy), m = 2800; if (v > m) { t.vx *= m / v; t.vy *= m / v } t.va += t.vx * .12; if (still) t.vx = t.vy = t.va = 0; wake() };
  t.el.addEventListener('pointerup', drop); t.el.addEventListener('pointercancel', drop); t.el.addEventListener('lostpointercapture', drop);
  t.el.addEventListener('keydown', e => { const d = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key]; if (!d) return; e.preventDefault(); t.moved = true; t.vx += d[0] * 260; t.vy += d[1] * 260; wake() });
}

// Build something right here
const DEMO = { software: ['Software', [['Start with the code', 'Open a laptop, pick a problem, write the first line.'], ['Sketch the screens', 'Wireframes on paper before pixels on screen.'], ['Ship it to real users', 'Your app, in someone’s hand.']], ['New builder joined', 'Software, UNN']], hardware: ['Hardware', [['Lay out the parts', 'Boards, sensors, wires and a plan.'], ['Solder it together', 'Hands on the iron, mistakes included.'], ['Switch it on', 'A working prototype, built by students.']], ['Prototype ready', 'Hardware team']], art: ['Art & Design', [['Mix your palette', 'Colour first. Everything else follows.'], ['Paint it live', 'Brush, canvas, light and patience.'], ['Hang it on the wall', 'Show your work to people who stop and look.']], ['Gallery night', 'Art and Design']], marketing: ['Marketing', [['Plan the story', 'Ideas, dates and who it is for.'], ['Shoot the content', 'Phone, light and a product worth showing.'], ['Post it and watch it travel', 'Get what we build in front of people.']], ['Campaign live', 'Marketing']] };
let dt = 'software', ds = 0; const shot = $('#shot');
$('#tabs').innerHTML = Object.entries(DEMO).map(([k, v]) => `<button role="tab" data-k="${k}">${v[0]}</button>`).join('');
function demo() {
  const [, steps, done] = DEMO[dt];
  $$('#tabs button').forEach(b => b.setAttribute('aria-selected', b.dataset.k === dt)); $$('#prog i').forEach((b, i) => b.classList.toggle('on', i <= ds)); $('#hint').textContent = ds < 2 ? 'Tap the photo to see the next step' : 'Built it. Tap to start again';
  shot.querySelectorAll('img').forEach(i => i.classList.toggle('on', i.dataset.i == ds));
  shot.querySelector('.x0').innerHTML = `<span class="n">Step ${ds + 1} of 3</span>${ds == 2 ? `<span class="to pop"><span style="color:inherit"><b>${done[0]}</b><span>${done[1]}</span></span></span>` : ''}<span class="c"><b>${steps[ds][0]}</b>${steps[ds][1]}</span>`;
}
const loadDemo = () => { shot.innerHTML = [0, 1, 2].map(i => `<img data-i="${i}" src="img/demo-${dt}-${i + 1}.jpg" alt="">`).join('') + '<span class="x0"></span>'; demo() };
$('#tabs').onclick = e => { const k = e.target.dataset.k; if (k) { dt = k; ds = 0; loadDemo() } }; shot.onclick = () => { ds = (ds + 1) % 3; demo() }; loadDemo();

// Form
$('#picks').innerHTML = TRACKS.map(([k, n]) => `<label class="pick"><input type="radio" name="track" value="${n}"><img src="img/card-${k}.jpg" alt=""><span>${n}</span></label>`).join('');
$$('[data-opts]').forEach(o => o.innerHTML = o.dataset.v.split('|').map(v => `<label class="opt"><input type="radio" name="${o.dataset.opts}" value="${v}">${v}</label>`).join(''));
const TEXT = ['name', 'phone', 'email', 'dept', 'level', 'build', 'before', 'link', 'post', 'why'], CHECK = ['agree', 'news'], RADIO = ['track', 'hours', 'device'];
const read = () => { const d = {}; TEXT.forEach(i => d[i] = $('#' + i).value.trim()); CHECK.forEach(i => d[i] = $('#' + i).checked); RADIO.forEach(n => d[n] = $(`[name=${n}]:checked`)?.value || ''); return d };
const old = draftBox.get(); if (old) { TEXT.forEach(i => $('#' + i).value = old[i] || ''); CHECK.forEach(i => $('#' + i).checked = !!old[i]); RADIO.forEach(n => $$(`[name=${n}]`).forEach(r => r.checked = r.value === old[n])) }
for (const f of ['#f1', '#f2', '#f3']) $(f).addEventListener('input', e => { draftBox.set({ ...read(), key }); const w = e.target.closest('.f'); if (w?.classList.contains('bad')) { w.classList.remove('bad'); w.querySelector('.err').textContent = '' } if (e.target.id === 'agree') $('#agree-err').textContent = ''; if (e.target.name === 'track') $('#track-err').textContent = '' });
const RULES = { name: v => v ? '' : 'Tell us your name.', phone: v => /^(\+?234|0)[789][01]\d{8}$/.test(v.replace(/[\s()-]/g, '')) ? '' : 'Enter a Nigerian number, like 0803 123 4567.', email: v => /^\S+@\S+\.\S+$/.test(v) ? '' : 'Enter an email like you@example.com.', dept: v => v ? '' : 'Tell us your department.', level: v => v ? '' : 'Tell us your level.' };
function check(show) { const d = read(); let first; for (const [k, r] of Object.entries(RULES)) { const m = r(d[k]), i = $('#' + k); if (m && !first) first = i; if (show) { i.closest('.f').classList.toggle('bad', !!m); i.nextElementSibling.textContent = m; i.setAttribute('aria-invalid', !!m) } } if (!d.agree) { first ||= $('#agree'); if (show) $('#agree-err').textContent = 'Tick this so we can add you to the group.' } if (show) first?.focus(); return !first }
$('#f1').onsubmit = e => { e.preventDefault(); if (check(true)) location.hash = 'pick-track' };
$('#f2').onsubmit = e => { e.preventDefault(); if (!read().track) { $('#track-err').textContent = 'Pick a track to continue.'; $('#picks').scrollIntoView({ block: 'center' }); return } location.hash = 'about-you' };
const newKey = () => { const b = crypto.getRandomValues(new Uint8Array(16)); b[6] = b[6] & 15 | 64; b[8] = b[8] & 63 | 128; return [...b].map(n => n.toString(16).padStart(2, '0')).join('').replace(/^(.{8})(.{4})(.{4})(.{4})/, '$1-$2-$3-$4-') };
let key = old?.key || newKey(); // kept through retries, so nobody gets two numbers
const sendButtons = [$('#skip'), $('#f3 .go .btn:last-child')];
function sendFailed(field, message) {
  const step1 = [...Object.keys(RULES), 'agree'].includes(field);
  if (!step1 && field !== 'track') { $('#send-err').textContent = message; return }
  location.hash = step1 ? 'join' : 'pick-track';
  if (!step1) { $('#track-err').textContent = message; return }
  const i = $('#' + field); if (field === 'agree') $('#agree-err').textContent = message; else { i.closest('.f').classList.add('bad'); i.nextElementSibling.textContent = message }
  setTimeout(() => i.focus(), 60);
}
async function finish(skip) {
  const d = { ...read(), key }; if (skip) for (const k of ['before', 'link', 'post', 'device', 'why']) d[k] = '';
  $('#send-err').textContent = ''; sendButtons.forEach(b => b.disabled = true); sendButtons[1].textContent = 'Saving...';
  try {
    const r = await fetch('/api/signup', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(d) }), out = await r.json();
    if (!r.ok) return sendFailed(out.field, out.error);
    member = out; memberBox.set(member); draftBox.set(null); key = newKey(); ['#f1', '#f2', '#f3'].forEach(f => $(f).reset()); fill(); location.hash = 'welcome';
  } catch { sendFailed('', 'That did not go through. Check your internet and try again.') }
  finally { sendButtons.forEach(b => b.disabled = false); sendButtons[1].textContent = 'Finish' }
}
$('#f3').onsubmit = e => { e.preventDefault(); finish(false) }; $('#skip').onclick = () => finish(true);

// Member state
const myLink = () => `${location.origin}/#me-${member.key}`;
$('#copy').onclick = async () => { try { await navigator.clipboard.writeText(myLink()); toast('Link copied.') } catch { toast('Copying is blocked here. Use the WhatsApp button.') } };
function fill() {
  $('#back').hidden = !member; $$('[data-join]').forEach(a => { a.href = member ? '#welcome' : '#join'; a.textContent = member ? (a.classList.contains('cta') ? 'My name tag' : 'View my name tag') : 'Join the builders' });
  if (!member) return; $$('[data-first]').forEach(e => e.textContent = member.first); $$('[data-num]').forEach(e => e.textContent = member.number); $$('[data-track]').forEach(e => e.textContent = member.track);
  $('#nm').style.fontSize = Math.min(66, 440 / Math.max(5, member.first.length)) + 'px'; $('#wa').href = 'https://wa.me/?text=' + encodeURIComponent(`I’m builder ${member.number} at Hands On. My name tag: ${myLink()}`);
}
$('#forget').onclick = () => { member = null; memberBox.set(null); fill(); location.hash = 'top' };

// Countdown
const cells = $$('#clock b'); function clock() { const s = Math.max(0, Math.floor((START - Date.now()) / 1000)), v = [s / 86400, s / 3600 % 24, s / 60 % 60, s % 60].map(n => String(Math.floor(n)).padStart(2, '0')); if (!s) $('#on').textContent = 'Hands On has started'; $('#mini').textContent = s ? `${v[0]}d ${v[1]}h ${v[2]}m` : 'It’s on'; cells.forEach((c, i) => { if (c.textContent !== v[i]) c.innerHTML = `<span class="t">${v[i]}</span>` }) } clock(); setInterval(clock, 1000);

// Which screen is showing
const VIEWS = { 'pick-track': '#v2', 'about-you': '#v3', welcome: '#v4' };
async function openLink(k) { // a personal link: /#me-<key>
  history.replaceState(null, '', location.pathname);
  try { const r = await fetch('/api/member/' + encodeURIComponent(k)); if (!r.ok) return toast(r.status === 404 ? 'We could not find that name tag.' : 'Something went wrong. Open the link again.'); member = await r.json(); memberBox.set(member); fill(); location.hash = 'welcome' } catch { toast('Check your internet, then open the link again.') }
}
function route() {
  if (location.hash.startsWith('#me-')) return openLink(location.hash.slice(4));
  let h = location.hash.slice(1), v = VIEWS[h]; if ((h === 'welcome' && !member) || (h === 'pick-track' && !check()) || (h === 'about-you' && !(check() && read().track))) { v = null; h = 'join'; history.replaceState(null, '', '#join') }
  const was = $('#main').hidden; $('#main').hidden = !!v; for (const s of Object.values(VIEWS)) $(s).hidden = s !== v;
  if (v) scrollTo({ top: 0, behavior: 'instant' }); else if (was || h === 'join') { layout(); onScroll(); (document.getElementById(h) || document.body).scrollIntoView({ behavior: was ? 'instant' : 'smooth' }) }
}
addEventListener('hashchange', route); fill(); if (location.hash) route(); onScroll();

// Share picture
let pic; async function draw() {
  await Promise.all(['60px Anton', '60px "Permanent Marker"', '600 40px "Space Grotesk"', '30px "Space Mono"'].map(f => document.fonts.load(f)));
  const c = document.createElement('canvas'), x = c.getContext('2d'); c.width = c.height = 1080; x.fillStyle = '#6a4be8'; x.fillRect(0, 0, 1080, 1080); x.save(); x.translate(540, 500); x.rotate(.052); x.shadowColor = '#0e152866'; x.shadowBlur = 50; x.shadowOffsetY = 24; x.fillStyle = '#fff'; x.beginPath(); x.roundRect(-430, -310, 860, 620, 46); x.fill(); x.shadowColor = 'transparent'; x.clip(); x.fillStyle = '#ff6a3d'; x.fillRect(-430, -310, 860, 206);
  x.fillStyle = '#fff'; x.font = '116px Anton'; x.fillText('HELLO', -372, -138); x.font = '600 42px "Space Grotesk"'; x.textAlign = 'right'; x.fillText('my name is', 366, -138); x.fillStyle = '#d3d4d8'; x.fillRect(-372, 128, 744, 6); x.fillStyle = '#0e1528'; x.textAlign = 'center'; let s = 170; do x.font = `${s -= 4}px "Permanent Marker"`; while (x.measureText(member.first).width > 700); x.fillText(member.first, 0, 92);
  x.textAlign = 'left'; x.fillStyle = '#6a4be8'; x.font = '66px Anton'; x.fillText('BUILDER ' + member.number, -372, 216); x.fillStyle = '#6f7380'; x.font = '30px "Space Mono"'; x.fillText(member.track + ' / UNN', -372, 266); x.restore(); x.fillStyle = '#fff'; x.textAlign = 'center'; x.font = '64px Anton'; x.fillText('HANDS ON. BUILD IT FOR REAL.', 540, 980);
  return new Promise(r => c.toBlob(r, 'image/png'));
}
const downloads = window.claude?.use ? window.claude.use('downloads').catch(() => null) : null;
$('#share').onclick = async () => { pic = await draw(); const file = new File([pic], 'hands-on-name-tag.png', { type: 'image/png' }); try { if (navigator.canShare?.({ files: [file] })) return await navigator.share({ files: [file], text: 'I’m in. Hands On, build it for real.' }) } catch (e) { if (e.name === 'AbortError') return } $('#dimg').src = URL.createObjectURL(pic); $('#dlg').showModal() };
$('#save').onclick = async () => { if (downloads) { const d = await Promise.race([downloads, new Promise(r => setTimeout(r, 1500))]); if (!d) return toast('Press and hold the picture to save it.'); try { await d.save({ filename: 'hands-on-name-tag.png', data: pic }) } catch { toast('The picture was not saved.') } } else { const a = document.createElement('a'); a.href = $('#dimg').src; a.download = 'hands-on-name-tag.png'; a.click() } };
$('#shut').onclick = () => $('#dlg').close();
}
