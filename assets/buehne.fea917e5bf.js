
(function (K) {
'use strict';
var FOKUS = 'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex="0"]';
function vorrang() { return K.menuOffen() || !!document.querySelector('.sug:not([hidden])'); }
function insBild(ziel) {
for (var a = ziel.parentElement; a; a = a.parentElement) {
if (!/auto|scroll/.test(getComputedStyle(a).overflowY)) continue;
var q = a.getBoundingClientRect(), z = ziel.getBoundingClientRect();
if (z.top < q.top) a.scrollTop -= q.top - z.top; else if (z.bottom > q.bottom) a.scrollTop += z.bottom - q.bottom;
}
}
function fokus(ziel) {
ziel.focus({ preventScroll: true }); insBild(ziel);
var r =ziel.getBoundingClientRect(), kopf = document.querySelector('.mbar').offsetHeight;
if (r.top < kopf || r.bottom > window.innerHeight) ziel.scrollIntoView({ block: 'center' });
}
function binde(el, o) {
var wurzel = el.getRootNode(), unten = false, oben = false, tab = false;
function ziele() { return Array.prototype.filter.call(el.querySelectorAll(FOKUS), function (x) { return x.getClientRects().length; }); }
function schliesse() { o.zu(); if (o.ausloeser) fokus(o.ausloeser); }
function taste(ev) {
if (!el.isConnected) return weg();
tab = ev.key === 'Tab';
if (ev.isComposing || vorrang()) return;
if (ev.key === 'Escape') { ev.preventDefault(); return schliesse(); }
if (ev.key !== 'Tab') return;
var f = ziele(), i = f.indexOf(wurzel.activeElement), rand = ev.shiftKey ? 0 : f.length - 1;
if (f.length && (i < 0 || i === rand)) { ev.preventDefault(); fokus(f[ev.shiftKey ? f.length - 1 : 0]); }
}
function drin(ev) { if (tab) insBild(ev.target); tab = false; }
function runter(ev) { unten = ev.target === el; oben = false; }
function rauf(ev) { oben = ev.target === el; }
function klick(ev) { if (ev.target === el && unten && oben) schliesse(); }
function weg() {
document.removeEventListener('keydown', taste, true);
el.removeEventListener('focusin', drin); el.removeEventListener('mousedown', runter); el.removeEventListener('mouseup', rauf); el.removeEventListener('click', klick);
}
document.addEventListener('keydown', taste, true); el.addEventListener('focusin', drin);
el.addEventListener('mousedown', runter); el.addEventListener('mouseup', rauf); el.addEventListener('click', klick);
var start = o.start || el.querySelector('input, select, textarea') || ziele()[0] || el;
start.focus({ preventScroll: true });
return weg;
}
var SCHALTER = '.bctl, .theme';
function leicht(el, o) {
var innen = [el, o.ausloeser].concat(Array.prototype.slice.call(o.ausloeser.labels || [])), unten = false, tab = false;
function daneben(ev) {
return !ev.composedPath().some(function (x) { return innen.indexOf(x) > -1 || (x.matches && x.matches(SCHALTER)); });
}
function taste(ev) {
if (!el.isConnected) return weg();
tab = ev.key === 'Tab';
if (ev.key !== 'Escape' || ev.isComposing || vorrang()) return;
ev.preventDefault(); o.zu(); fokus(o.ausloeser);
}
function losgelassen() { tab = false; }
function woanders(ev) { if (tab && el.isConnected && daneben(ev)) o.zu(); }
function runter(ev) { unten = !ev.button && daneben(ev); }
function rauf(ev) {
if (!el.isConnected) return weg();
if (!unten || !daneben(ev)) return;
o.zu();
if (document.activeElement.tabIndex < 0) o.ausloeser.focus({ preventScroll: true });
}
function weg() {
document.removeEventListener('keydown', taste, true);
document.removeEventListener('pointerdown', runter, true); document.removeEventListener('pointerup', rauf, true);
document.removeEventListener('keyup', losgelassen, true); document.removeEventListener('focusin', woanders, true);
}
if (o.tabZu) { document.addEventListener('keyup', losgelassen, true); document.addEventListener('focusin', woanders, true); }
document.addEventListener('keydown', taste, true);
document.addEventListener('pointerdown', runter, true); document.addEventListener('pointerup', rauf, true);
return weg;
}
function menue(el, o) {
var los = leicht(el, { zu: o.zu, ausloeser: o.ausloeser, tabZu: true }), wurzel = el.getRootNode(), e = Array.prototype.slice.call(el.querySelectorAll('[role="menuitem"]'));
function taste(ev) {
var i = e.indexOf(wurzel.activeElement), n = e.length, z;
if (ev.key === 'ArrowDown') z = (i + 1) % n;
else if (ev.key === 'ArrowUp') z = i > 0 ? i - 1 : n - 1;
else if (ev.key === 'Home' && i > -1) z = 0;
else if (ev.key === 'End' && i > -1) z = n - 1;
else return;
ev.preventDefault(); fokus(e[z]);
}
el.addEventListener('keydown', taste); o.ausloeser.addEventListener('keydown', taste);
fokus(e[o.letzter ? e.length - 1 : 0]);
return function () { los(); el.removeEventListener('keydown', taste); o.ausloeser.removeEventListener('keydown', taste); };
}
var WISCHWEG = 40;
var TIPPWEG = 10;
function wischen(el, zu) {
var y = null, gezogen = false, knopf = null, rolle = el.querySelector('[data-rolle]'), t0 = 0, eigen = null;
function finger(ev) { t0 = ev.touches[0].clientY; eigen = null; }
function fingerZieht(ev) {
var d = ev.touches[0].clientY - t0;
if (eigen === null && d) eigen = d > 0 ? rolle.scrollTop <= 0 : rolle.scrollTop + rolle.clientHeight >= rolle.scrollHeight - 1;
if (eigen && ev.cancelable) ev.preventDefault();
}
if (rolle) { rolle.addEventListener('touchstart', finger, { passive: true }); rolle.addEventListener('touchmove', fingerZieht, { passive: false }); }
function runter(ev) {
knopf = ev.target.closest('button'); gezogen = false;
if (ev.button || (knopf && !knopf.hasAttribute('data-zug'))) return;
if (ev.target === rolle && ev.offsetX > rolle.clientWidth) return;
y = ev.clientY; (knopf || el).setPointerCapture(ev.pointerId);
}
function zieh(ev) {
if (y === null) return;
if (Math.abs(ev.clientY - y) > TIPPWEG) gezogen = true;
el.style.transform = 'translateY(' + Math.max(0, ev.clientY - y) + 'px)';
}
function klick(ev) { if (gezogen && ev.detail) { gezogen = false; ev.stopPropagation(); } }
function los(ev) {
if (y === null) return;
var weit = ev.type === 'pointerup' && ev.clientY - y > WISCHWEG;
if (knopf) { var r = knopf.getBoundingClientRect(); if (ev.clientX < r.left || ev.clientX > r.right) gezogen = true; }
y = null; el.style.transform = ''; if (weit) zu();
}
el.addEventListener('pointerdown', runter); el.addEventListener('pointermove', zieh);
el.addEventListener('pointerup', los); el.addEventListener('pointercancel', los); el.addEventListener('click', klick, true);
return function () {
if (rolle) { rolle.removeEventListener('touchstart', finger); rolle.removeEventListener('touchmove', fingerZieht); }
el.removeEventListener('click', klick, true);
el.removeEventListener('pointerdown', runter); el.removeEventListener('pointermove', zieh);
el.removeEventListener('pointerup', los); el.removeEventListener('pointercancel', los);
};
}
window.AtlasOverlay = { binde: binde, leicht: leicht, menue: menue, wischen: wischen };
})(window.AtlasApp);


(function (K) {
'use strict';
var esc = K.esc, fmt = K.fmt, link = K.link, PRIN = K.PRIN, tx = K.tx, TB = K.T.band, TD = K.T.demo, TL = K.T.dialog;
function capOf(s) { return s.cap ? esc(s.cap) : (s.capWarum && s.warum ? esc(s.warum) : ''); }
var DEMOH = window.ATLAS_DEMOH || {};
function hostStyle(s) { var h = (DEMOH[s.id] || [s.h || 240, s.h || 240, s.h || 240, s.h || 240]).map(function (x) { return x / 16 + 'rem'; });  return '--h-d:' + h[0] + ';--h-m:' + h[1] + ';--h-t:' + h[2] + ';--h-p:' + h[3]; }
var NOTOUCH = { 'roach-motel': 1 };
var bandCount = 0;
function resetBands() { bandCount = 0; }
function band(o) {
if (!o.nonum) bandCount++;
var cap = o.caption ? '<figcaption>' + (o.nonum ? '' : '<b>' + tx(TB.abb, { n: bandCount }) + '</b> ') + o.caption + '</figcaption>' : '';
return '<figure class="band k-' + o.kind + (o.flat ? ' flat' : '') + (o.js ? ' nur-js' : '') + '"><span class="ruler" aria-hidden="true"></span>' +
'<div class="band-side"><p class="band-kind"><span class="tag">' + esc(o.label) + '</span>' + (o.title || '') + '</p><p class="band-sub">' + esc(o.sub) + '</p>' + (o.controls || '') + cap + '</div>' +
'<div class="band-stage' + (o.tafel === 'real' ? ' ctr' : '') + '"><div class="tafel' + (o.tafel ? ' ' + o.tafel : '') + '">' + o.inner + '</div></div></figure>';
}
function seg(name, items, cur, legend) {
return '<fieldset class="bctl"><legend>' + legend + '</legend><div class="seg">' + items.map(function (a) {
return '<label><input type="radio" name="' + name + '" value="' + a[0] + '"' + (a[0] === cur ? ' checked' : '') + '><span>' + a[1] + '</span></label>';
}).join('') + '</div></fieldset>';
}
var demoState = { look: 'neutral', theme: 'light' }, demoTouched = false, demoHost = null;
function resetDemo() { unmountDemo(); demoTouched = false; demoState = { look: 'neutral', theme: K.siteTheme() }; }
function syncDemoControls() {
document.querySelectorAll('input[name=rlook]').forEach(function (r) { r.checked = r.value === demoState.look; });
document.querySelectorAll('input[name=rtheme]').forEach(function (r) { r.checked = r.value === demoState.theme; });
}
function updateDemo() { if (demoHost && window.AtlasDemos) window.AtlasDemos.update(demoHost, { look: demoState.look, theme: demoState.theme }); }
function unmountDemo() { if (demoHost && window.AtlasDemos) { try { window.AtlasDemos.unmount(demoHost); } catch (e) {} } demoHost = null; }
K.onTheme = function () { if (demoHost && !demoTouched) { demoState.theme = K.siteTheme(); syncDemoControls(); updateDemo(); } };
var DEMO_FILES = ['demos/demos.js', 'demos/gesten.js'];
var demosWait = null;
function withDemos(cb) {
if (window.AtlasDemos && !demosWait) return cb();
if (!demosWait) {
demosWait = [];
var done = function (failed) { var q = demosWait; demosWait = null; q.forEach(function (f) { f(failed); }); };
(function next(i) {
if (i === DEMO_FILES.length) return done(false);
var sc = document.createElement('script'); sc.src = K.adr(DEMO_FILES[i]);
sc.onload = function () { next(i + 1); }; sc.onerror = function () { done(true); };
document.head.appendChild(sc);
})(0);
}
demosWait.push(cb);
}
function mountReal(host, id) {
if (!window.AtlasDemos || demosWait) {
withDemos(function (failed) {
if (!host.isConnected) return;
if (failed || !window.AtlasDemos) { host.innerHTML = '<p class="tbd">' + TB.demosFehlen + '</p>'; return; }
mountReal(host, id);
});
return;
}
requestAnimationFrame(function () { setTimeout(function () { if (host.isConnected) mountNow(host, id); }, 0); });
}
var propsDa = false;
function meldeProps(host) {
if (propsDa || !host.shadowRoot) return;
var css = ''; host.shadowRoot.querySelectorAll('style').forEach(function (s) { css += s.textContent; });
var regeln = css.match(/@property\s+--[\w-]+\s*\{[^}]*\}/g); if (!regeln) return;
var st = document.createElement('style'); st.textContent = regeln.join('\n'); document.head.appendChild(st); propsDa = true;
}
function ordneUeberschriften(root) {
var offen = [];
root.querySelectorAll('h1,h2,h3,h4,h5,h6').forEach(function (h) {
var l = +h.tagName.charAt(1);
while (offen.length && offen[offen.length - 1][0] >= l) offen.pop();
var neu = offen.length + 2; offen.push([l, neu]);
if (neu === l) h.removeAttribute('aria-level'); else h.setAttribute('aria-level', String(neu));
});
}
function mountNow(host, id) {
demoHost = host;
window.AtlasDemos.mount(host, { id: id, look: demoState.look, theme: demoState.theme });
meldeProps(host);
if (host.shadowRoot && window.MutationObserver) {
new MutationObserver(function () { ordneUeberschriften(host.shadowRoot); }).observe(host.shadowRoot, { childList: true, subtree: true });
ordneUeberschriften(host.shadowRoot);
}
if (host.shadowRoot) { var cs = document.createElement('style'); cs.textContent = 'input::placeholder, textarea::placeholder { color: var(--text-secondary); opacity: 1; } .demo-renderer-root > * { margin-left: auto; margin-right: auto; } @media (max-width: 600px) { [aria-label="Strukturierte Einträge"] .min-w-0 > .flex { flex-wrap: wrap; row-gap: 0; } }'; host.shadowRoot.appendChild(cs); }
document.querySelectorAll('input[name=rlook],input[name=rtheme]').forEach(function (r) {
r.addEventListener('change', function () { if (r.name === 'rtheme') demoTouched = true; demoState[r.name === 'rlook' ? 'look' : 'theme'] = r.value; updateDemo(); });
});
}
var AMOUNTS = ['20', '250', '5000'], FRICTION_LIMIT = 1000;
var KURVEN = [['linear', 0, 0, 1, 1], ['ease-in', .42, 0, 1, 1], ['ease-out', 0, 0, .58, 1], ['ease-in-out', .42, 0, .58, 1]];
var EASING_MS = 1200, STAGGER_MS = 300;
function ruhig() { return window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches; }
function wegBei(k, x) {
var b = function (a, c, t) { return 3 * (1 - t) * (1 - t) * t * a + 3 * (1 - t) * t * t * c + t * t * t; }, lo = 0, hi = 1, m;
for (var i = 0; i < 30; i++) { m = (lo + hi) / 2; if (b(k[1], k[3], m) < x) lo = m; else hi = m; }
return b(k[2], k[4], (lo + hi) / 2);
}
function demoHtml(fn) {
var chk = function (name, items) { return items.map(function (a, i) { return '<label class="opt"><input type="radio" name="' + name + '" value="' + a[0] + '"' + (i === 0 ? ' checked' : '') + '><span>' + a[1] + '</span></label>'; }).join(''); };
var t;
if (fn === 'cta') { t = TD.cta; return '<fieldset class="row"><legend>' + t.legende + '</legend>' + chk('cs', t.zustaende.map(function (s) { return [s, s]; })) + '</fieldset><p><button class="wf-btn" id="cta" type="button">' + t.knopf + '</button></p>'; }
if (fn === 'rail') { t = TD.rail; return '<div class="drail"><nav aria-label="' + t.name + '">' + t.ziele.map(function (s, i) { return '<button type="button"' + (i === 0 ? ' aria-current="true"' : '') + '>' + s + '</button>'; }).join('') + '</nav><div class="pane" id="rpane"><strong>' + t.ziele[0] + '</strong><p>' + tx(t.inhalt, { ziel: t.ziele[0] }) + '</p></div></div>'; }
if (fn === 'snackbar') return '<button class="wf-btn" type="button" id="sbbtn">' + TD.snackbar.knopf + '</button><div id="sbarea" role="status" aria-live="polite"></div>';
if (fn === 'skeleton') return '<button class="wf-btn" type="button" id="skbtn">' + TD.skeleton.knopf + '</button><div id="skarea" style="margin-top:12px"></div>';
if (fn === 'disclosure') { t = TD.disclosure; return '<button class="wf-btn wf-btn-2" type="button" id="pdbtn" aria-expanded="false" aria-controls="pdarea">' + t.knopf + '</button><div id="pdarea" hidden class="box" style="margin-top:8px">' + t.optionen.map(function (o) { return '<label><input type="checkbox"> ' + o + '</label>'; }).join('<br>') + '</div>'; }
if (fn === 'friction') { t = TD.friction; return '<fieldset class="row"><legend>' + t.legende + '</legend>' + chk('am', AMOUNTS.map(function (v, i) { return [v, t.betraege[i]]; })) + '</fieldset><p><button class="wf-btn" id="fbtn" type="button">' + t.knopf + '</button></p><div id="farea" role="status" aria-live="polite"></div><p class="s">' + fmt(t.hinweis) + '</p>'; }
if (fn === 'fitts') return '<div class="regler"><label><span>' + TD.fitts.abstand + '</span> <input type="range" id="fd" min="80" max="400" value="200"><output for="fd" id="fdw" aria-hidden="true"></output></label><label><span>' + TD.fitts.breite + '</span> <input type="range" id="fw" min="10" max="120" value="40"><output for="fw" id="fww" aria-hidden="true"></output></label></div><button class="wf-btn" type="button" id="fgo">' + TD.fitts.knopf + '</button><div class="track" id="ftrack"><div class="dot" style="left:10px"></div><div class="tgt" id="ftgt"></div></div><p id="fout" aria-live="polite"></p>' +
'<div class="fz" aria-hidden="true"><span>' + TD.fitts.zuletzt + '</span><i><b id="fz1"></b></i><span>' + TD.fitts.davor + '</span><i><b id="fz2"></b></i></div>' +
'<p class="s">' + TD.fitts.hinweis + '</p>' + '<p class="s ruhig">' + TD.fitts.ruhig + '</p>';
if (fn === 'proximity') return '<label>' + TD.proximity.regler + ' <input type="range" id="pg" min="2" max="60" value="6"></label><div id="pbox" style="display:flex;gap:40px;margin-top:12px"><div class="pgrp" style="display:flex"><span class="sq"></span><span class="sq"></span><span class="sq"></span></div><div class="pgrp" style="display:flex"><span class="sq"></span><span class="sq"></span><span class="sq"></span></div></div><p id="pout" aria-live="polite"></p>';
if (fn === 'hick') return '<label>' + TD.hick.regler + ' <input type="range" id="hn" min="2" max="24" value="4"></label><div id="hbar"></div><p id="hout" aria-live="polite"></p>';
if (fn === 'easing') { t = TD.easing; return '<p><button class="wf-btn" type="button" id="ezbtn">' + t.knopf + '</button></p>' + KURVEN.map(function (k) {
var marken = ''; for (var i = 0; i <= 10; i++) marken += '<i style="left:' + (wegBei(k, i / 10) * 100).toFixed(2) + '%"></i>';
return '<div class="ez"><code>' + k[0] + '</code><svg viewBox="-3 -3 46 46" role="img" aria-label="' + tx(t.kurve, { name: k[0] }) + '"><path class="ez-ax" d="M0 0V40H40"/><path d="M0 40C' + k[1] * 40 + ' ' + (1 - k[2]) * 40 + ' ' + k[3] * 40 + ' ' + (1 - k[4]) * 40 + ' 40 0"/></svg>' +
'<div class="ez-bahn" aria-hidden="true"><div class="ez-weg">' + marken + '<div class="ez-lauf"><b></b></div></div></div></div>';
}).join('') + '<p class="s ruhig">' + t.ruhig + '</p>'; }
if (fn === 'duration') { t = TD.duration; return '<fieldset class="row"><legend>' + t.legende + '</legend>' + chk('dms', [['100', '100 ms'], ['300', '300 ms'], ['500', '500 ms']]) + '</fieldset><p><button class="wf-btn" type="button" id="dubtn" aria-expanded="false" aria-controls="dumenu">' + t.auf + '</button></p><div class="du-platz"><ul class="box du-menu" id="dumenu" hidden>' + t.punkte.map(function (x) { return '<li>' + x + '</li>'; }).join('') + '</ul></div>' + '<p class="s ruhig">' + t.ruhig + '</p>'; }
if (fn === 'stagger') { t = TD.stagger; return '<fieldset class="row"><legend>' + t.legende + '</legend>' + chk('sms', [['100', '100 ms'], ['20', '20 ms'], ['0', '0 ms']]) + '</fieldset><p><button class="wf-btn" type="button" id="stbtn">' + t.knopf + '</button></p><ul class="st-liste" id="stliste">' + t.punkte.map(function (x) { return '<li>' + x + '</li>'; }).join('') + '</ul>' + '<p class="s ruhig">' + t.ruhig + '</p>'; }
if (fn === 'commonFate') { t = TD.commonFate; return '<p><button class="wf-btn" type="button" id="cfbtn">' + t.knopf + '</button></p><div class="cf" role="img" aria-label="' + t.bild + '">' + [0, 1, 0, 0, 1, 0, 1, 0].map(function (m) { return '<i' + (m ? ' class="mit"' : '') + '></i>'; }).join('') + '</div><p id="cfout" aria-live="polite">' + t.start + '</p>' + '<p class="s ruhig">' + t.ruhig + '</p>'; }
if (fn === 'token') { t = TD.token; return '<fieldset class="row"><legend>' + t.legende + '</legend>' + chk('th', [['light', t.hell], ['dark', t.dunkel]]) + '</fieldset><div class="tok" id="tokbox" data-theme="light"><strong>' + t.flaeche + '</strong><p>' + t.text + '</p></div><table class="tt"><thead><tr><th scope="col">' + t.token + '</th><th scope="col">' + t.wert + '</th></tr></thead><tbody><tr><td>' + t.namen[0] + '</td><td id="t1">#ffffff</td></tr><tr><td>' + t.namen[1] + '</td><td id="t2">#222222</td></tr></tbody></table>'; }
return '';
}
function initOwn(s) {
var $ = function (x) { return document.getElementById(x); }, fn = s.fn;
if (fn === 'cta') { var z = TD.cta.zustaende;
document.querySelectorAll('input[name=cs]').forEach(function (r) { r.addEventListener('change', function () { var b = $('cta'); b.className = 'wf-btn'; b.disabled = false; b.textContent = TD.cta.knopf; b.removeAttribute('aria-busy'); if (r.value === z[1]) b.classList.add('is-hover'); if (r.value === z[2]) b.classList.add('is-focus'); if (r.value === z[3]) b.classList.add('is-pressed'); if (r.value === z[4]) b.disabled = true; if (r.value === z[5]) { b.textContent = TD.cta.laedt; b.setAttribute('aria-busy', 'true'); } }); }); }
if (fn === 'rail') { var rb = document.querySelectorAll('.drail nav button'); rb.forEach(function (b) { b.addEventListener('click', function () { rb.forEach(function (o) { o.removeAttribute('aria-current'); }); b.setAttribute('aria-current', 'true'); $('rpane').innerHTML = '<strong>' + esc(b.textContent) + '</strong><p>' + tx(TD.rail.inhalt, { ziel: esc(b.textContent) }) + '</p>'; }); }); }
if (fn === 'snackbar') { var tm, sb = TD.snackbar; $('sbbtn').addEventListener('click', function () { clearTimeout(tm); $('sbarea').innerHTML = '<div class="snack"><span>' + sb.meldung + '</span><button type="button" id="undo">' + sb.rueckgaengig + '</button></div>'; $('undo').addEventListener('click', function () { clearTimeout(tm); $('sbarea').innerHTML = '<div class="snack"><span>' + sb.wieder + '</span></div>'; tm = setTimeout(function () { $('sbarea').innerHTML = ''; }, 2500); }); tm = setTimeout(function () { $('sbarea').innerHTML = ''; }, 5000); }); }
if (fn === 'skeleton') { var sk = TD.skeleton; $('skarea').innerHTML = '<p>' + sk.leer + '</p>'; $('skbtn').addEventListener('click', function () { var a = $('skarea'); a.setAttribute('aria-busy', 'true'); a.innerHTML = '<div class="skel big"></div><div class="skel" style="width:70%"></div><div class="skel" style="width:90%"></div>'; setTimeout(function () { a.removeAttribute('aria-busy'); a.innerHTML = '<div class="box" style="height:80px">' + sk.bild + '</div><p><strong>' + sk.titel + '</strong></p><p>' + sk.text + '</p>'; }, 1800); }); }
if (fn === 'disclosure') $('pdbtn').addEventListener('click', function () { var x = $('pdarea'), o = x.hidden; x.hidden = !o; this.setAttribute('aria-expanded', o ? 'true' : 'false'); });
if (fn === 'friction') { var fr = TD.friction; $('fbtn').addEventListener('click', function () { var am = +document.querySelector('input[name=am]:checked').value, a = $('farea'); if (am < FRICTION_LIMIT) { a.innerHTML = '<div class="box">' + tx(fr.ohneFrage, { betrag: am }) + '</div>'; return; } a.innerHTML = '<div class="box"><strong>' + fr.frage + '</strong><p>' + tx(fr.frageText, { betrag: am.toLocaleString('de-AT') }) + '</p><button type="button" class="wf-btn" id="fok">' + fr.ja + '</button> <button type="button" class="wf-btn wf-btn-2" id="fno">' + fr.abbrechen + '</button></div>'; $('fok').addEventListener('click', function () { a.innerHTML = '<div class="box">' + tx(fr.erledigt, { betrag: am }) + '</div>'; }); $('fno').addEventListener('click', function () { a.innerHTML = '<div class="box">' + fr.abgebrochen + '</div>'; }); $('fok').focus(); }); }
if (fn === 'fitts') {
var START = 18, FITTS_A = 250, FITTS_B = 200, bahn = $('ftrack'), punkt = bahn.querySelector('.dot'), ziel = $('ftgt'), lauf = [], zuletzt = 0, davor = 0;
var idx = function (d, w) { return Math.log(d / w + 1) / Math.LN2; }, dauer = function (d, w) { return FITTS_A + FITTS_B * idx(d, w); };
var voll = +$('fd').max + $('fw').max / 2, laengste = dauer(+$('fd').max, +$('fw').min);
var massstab = function () { return Math.min(0.8, (bahn.clientWidth - START - 10) / voll); };
var halt = function () { lauf.forEach(function (a) { a.onfinish = null; a.cancel(); }); lauf = []; };
var up = function () {
var d = +$('fd').value, w = +$('fw').value, m = massstab(); halt(); punkt.style.transform = 'none';
$('fdw').textContent = d; $('fww').textContent = w; ziel.style.left = (START + (d - w / 2) * m) + 'px'; ziel.style.width = (w * m) + 'px';
$('fout').innerHTML = tx(TD.fitts.ausgabe, { d: d, w: w, id: idx(d, w).toLocaleString('de-AT', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) });
};
$('fd').addEventListener('input', up); $('fw').addEventListener('input', up); up();
if (window.ResizeObserver) new ResizeObserver(function (es, ro) { if (bahn.isConnected) up(); else ro.disconnect(); }).observe(bahn);
$('fgo').addEventListener('click', function () {
halt(); davor = zuletzt;
var d = +$('fd').value, w = +$('fw').value, ms = dauer(d, w), weg = 'translateX(' + d * massstab() + 'px)';
zuletzt = ms / laengste;
punkt.style.transform = weg; $('fz1').style.transform = 'scaleX(' + zuletzt + ')'; $('fz2').style.transform = 'scaleX(' + davor + ')';
if (ruhig()) return;
lauf = [punkt.animate([{ transform: 'none' }, { transform: weg }], { duration: ms, easing: 'ease-in-out' }),
$('fz1').animate([{ transform: 'scaleX(0)' }, { transform: 'scaleX(' + zuletzt + ')' }], { duration: ms, easing: 'linear' })];
lauf[0].onfinish = function () { lauf.push(ziel.animate([{ backgroundColor: getComputedStyle(ziel).borderTopColor }, {}], { duration: 300, easing: 'ease-out' })); };
}); }
if (fn === 'proximity') { var pu = function () { var g = +$('pg').value; document.querySelectorAll('.pgrp').forEach(function (x) { x.style.gap = g + 'px'; }); $('pout').textContent = tx(g < 40 ? TD.proximity.gruppen : TD.proximity.keine, { g: g }); }; $('pg').addEventListener('input', pu); pu(); }
if (fn === 'hick') { var hu = function () { var n = +$('hn').value, t = Math.log(n + 1) / Math.LN2; $('hbar').innerHTML = '<div class="bar" aria-hidden="true" style="width:' + Math.round(t / Math.log(25) * Math.LN2 * 100) + '%"></div>'; $('hout').textContent = tx(TD.hick.ausgabe, { n: n, t: t.toLocaleString('de-AT', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) }); }; $('hn').addEventListener('input', hu); hu(); }
if (fn === 'easing') $('ezbtn').addEventListener('click', function () {
document.querySelectorAll('.ez-lauf').forEach(function (l, i) {
l.getAnimations().forEach(function (a) { a.cancel(); });
l.style.transform = 'translateX(100%)';
if (!ruhig()) l.animate([{ transform: 'translateX(0)' }, { transform: 'translateX(100%)' }], { duration: EASING_MS, easing: KURVEN[i][0] });
});
});
if (fn === 'duration') { var offen = false, lauf = null; $('dubtn').addEventListener('click', function () {
var m = $('dumenu'), ms = +document.querySelector('input[name=dms]:checked').value;
offen = !offen; this.setAttribute('aria-expanded', String(offen)); this.textContent = offen ? TD.duration.zu : TD.duration.auf;
if (lauf) lauf.cancel(); lauf = null;
if (ruhig()) { m.hidden = !offen; return; }
m.hidden = false;
var zu = { opacity: 0, transform: 'translateY(-12px)' }, auf = { opacity: 1, transform: 'none' };
lauf = m.animate(offen ? [zu, auf] : [auf, zu], { duration: ms, easing: 'ease-out' });
lauf.onfinish = function () { m.hidden = !offen; lauf = null; };
}); }
if (fn === 'stagger') $('stbtn').addEventListener('click', function () {
if (ruhig()) return;
var v = +document.querySelector('input[name=sms]:checked').value;
document.querySelectorAll('#stliste li').forEach(function (li, i) {
li.getAnimations().forEach(function (a) { a.cancel(); });
li.animate([{ opacity: 0, transform: 'translateY(12px)' }, { opacity: 1, transform: 'none' }], { duration: STAGGER_MS, delay: i * v, easing: 'ease-out', fill: 'backwards' });
});
});
if (fn === 'commonFate') $('cfbtn').addEventListener('click', function () {
var p = document.querySelectorAll('.cf .mit'), oben = false;
if (ruhig()) p.forEach(function (x) { oben = x.classList.toggle('oben'); });
else p.forEach(function (x) { x.getAnimations().forEach(function (a) { a.cancel(); }); x.animate([{ transform: 'none' }, { transform: 'translateY(-28px)' }, { transform: 'none' }], { duration: 1200, iterations: 3, easing: 'ease-in-out' }); });
$('cfout').textContent = ruhig() && !oben ? TD.commonFate.start : TD.commonFate.lauf;
});
if (fn === 'token') document.querySelectorAll('input[name=th]').forEach(function (r) { r.addEventListener('change', function () { var d = r.value === 'dark'; $('tokbox').setAttribute('data-theme', r.value); $('t1').textContent = d ? '#222222' : '#ffffff'; $('t2').textContent = d ? '#eeeeee' : '#222222'; }); });
}
function initStage(s) {
if (s.k === 'real') mountReal(document.getElementById('realhost'), s.id);
else if (s.k === 'demo') initOwn(s);
else if (s.k === 'vn') {
var seiten = document.querySelectorAll('#vn > [data-k]');
document.querySelectorAll('input[name=vnv]').forEach(function (b) { b.addEventListener('change', function () { seiten.forEach(function (p) { p.toggleAttribute('data-off', p.getAttribute('data-k') !== b.value); }); }); });
} else if (s.k === 'steps') {
var btns = document.querySelectorAll('#steps button'), parts = document.querySelectorAll('#stepdetail > [data-i]');
btns.forEach(function (b) {
b.addEventListener('click', function () {
var i = +b.getAttribute('data-i');
btns.forEach(function (x, j) { if (j === i) x.setAttribute('aria-current', 'step'); else x.removeAttribute('aria-current'); });
parts.forEach(function (p, j) { p.toggleAttribute('data-off', j !== i); });
document.getElementById('stepsay').textContent = [].map.call(parts[i].children, function (c) { return c.textContent.replace(/[.:]?$/, '.'); }).join(' ');
});
});
}
}
function hostHtml(s) { return '<div class="host" id="realhost" style="' + hostStyle(s) + '"></div>'; }
function stageOf(e, flatFirst) {
var s = e.stage, r = { html: '', init: function () { initStage(s); } }, cap = capOf(s);
if (s.k === 'real') {
r.html = band({ kind: 'demo', label: TB.art.demo, sub: NOTOUCH[e.id] ? TB.unter.abbildung : TB.unter.bedienbar, caption: cap,
controls: lookSeg() + seg('rtheme', [['light', TB.hell], ['dark', TB.dunkel]], demoState.theme, TB.darstellung),
inner: hostHtml(s), tafel: 'real', flat: flatFirst, js: true });
} else if (s.k === 'demo') {
var eigen = demoHtml(s.fn), regler = eigen.indexOf('<div class="regler">') === 0 ? ' hat-regler' : '';
r.html = band({ kind: 'demo', label: TB.art.demo, sub: TB.unter.bedienbar, caption: cap, inner: '<div class="own' + regler + '">' + eigen + '</div>', flat: flatFirst, js: true });
} else if (s.k === 'vn') {
var zn = (window.ATLAS_VN || {})[e.id] || {};
r.html = band({ kind: 'demo', label: TB.art.vn, sub: TB.unter.vn, caption: cap, controls: seg('vnv', [['v', esc(s.vl)], ['n', esc(s.nl)]], 'v', TB.variante),
inner: '<div class="own stack" id="vn"><div data-k="v" data-l="' + esc(s.vl) + '">' + (s.v || zn.v || '') + '</div><div data-k="n" data-l="' + esc(s.nl) + '" data-off>' + (s.n || zn.n || '') + '</div></div>', flat: flatFirst });
} else if (s.k === 'steps') {
r.html = band({ kind: 'diagram', label: TB.art.diagramm, sub: TB.unter.bedienbar, caption: cap, flat: flatFirst,
inner: '<div class="own"><ol class="steps" id="steps">' + s.steps.map(function (st, i) { return '<li>' + (i ? '<span class="conn" aria-hidden="true"></span>' : '') + '<button type="button" data-i="' + i + '"' + (i ? '' : ' aria-current="step"') + '><span class="no">' + (i + 1) + '</span><span class="lbl">' + esc(st.t) + '</span></button></li>'; }).join('') + '</ol>' +
'<div class="stdet stack" id="stepdetail">' + s.steps.map(function (st, i) {
return '<div data-i="' + i + '"' + (i ? ' data-off' : '') + '><h2>' + (i + 1) + '. ' + esc(st.t) + '</h2><p>' + esc(st.d) + '</p>' + (st.b.length ? '<p class="st-c"><span>' + TB.schrittBausteine + '</span> ' + st.b.map(link).join(' ') + '</p>' : '') + (st.p.length ? '<p class="st-c"><span>' + TB.schrittPrinzipien + '</span> ' + st.p.map(link).join(' ') + '</p>' : '') + '</div>';
}).join('') + '</div><p class="sr" id="stepsay" aria-live="polite"></p></div>' });
} else if (s.k === 'funnel') {
var d = s.data, topv = d[0][1];
var inner = '<div class="own"><div class="fun">' + d.map(function (x) { return '<div class="fl">' + esc(x[0]) + ' · ' + x[1] + '</div><div class="bar" aria-hidden="true" style="width:' + Math.round(x[1] / topv * 100) + '%"></div>'; }).join('') + '</div>' +
'<table class="tt"><caption class="sr">' + TB.funnel.name + '</caption><thead><tr><th scope="col">' + TB.funnel.schritt + '</th><th scope="col">' + TB.funnel.nutzer + '</th><th scope="col">' + TB.funnel.anteil + '</th><th scope="col">' + TB.funnel.verlust + '</th></tr></thead><tbody>' +
d.map(function (x, i) { return '<tr><td>' + esc(x[0]) + '</td><td>' + x[1] + '</td><td>' + Math.round(x[1] / topv * 100) + ' %</td><td>' + (i ? Math.round((1 - x[1] / d[i - 1][1]) * 100) + ' %' : '–') + '</td></tr>'; }).join('') + '</tbody></table></div>';
r.html = band({ kind: 'diagram', label: TB.art.diagramm, sub: TB.unter.funnel, caption: cap, inner: inner, flat: flatFirst });
} else if (s.k === 'target') {
r.html = band({ kind: 'diagram', label: TB.art.diagramm, sub: TB.unter.abbildung, caption: cap, flat: flatFirst,
inner: '<div class="own targets">' + [20, 24, 44].map(function (px, i) { return '<div><div class="sqt" style="width:' + px + 'px;height:' + px + 'px"></div><p>' + fmt(TB.ziel[i]) + '</p></div>'; }).join('') + '</div>' });
} else {
r.html = PRIN[e.id] ? '' : '<p class="noband-line">' + TB.ohne + '</p>';
}
return r;
}
function shotSvg() {
var f = ' font-family="system-ui, Arial, sans-serif"', w = TL.screenshotTexte;
return '<svg class="shot" viewBox="0 0 520 290" role="img" aria-label="' + TL.screenshotName + '"><rect width="520" height="290" fill="#fff"/><rect width="520" height="26" fill="#eef1f5"/><circle cx="14" cy="13" r="4" fill="#c5ccd6"/><circle cx="28" cy="13" r="4" fill="#c5ccd6"/><circle cx="42" cy="13" r="4" fill="#c5ccd6"/><rect y="26" width="110" height="264" fill="#f6f8fa"/><rect x="14" y="44" width="70" height="8" rx="4" fill="#c5ccd6"/><rect x="14" y="64" width="56" height="8" rx="4" fill="#dde2e9"/><rect x="14" y="84" width="64" height="8" rx="4" fill="#dde2e9"/><text x="130" y="58"' + f + ' font-size="15" font-weight="700" fill="#1f2937">' + w.liste + '</text><g fill="#f3f5f8"><rect x="130" y="76" width="370" height="38" rx="6"/><rect x="130" y="124" width="370" height="38" rx="6"/><rect x="130" y="172" width="370" height="38" rx="6"/></g><g fill="#c5ccd6"><rect x="144" y="91" width="120" height="8" rx="4"/><rect x="144" y="139" width="90" height="8" rx="4"/><rect x="144" y="187" width="140" height="8" rx="4"/></g><rect y="26" width="520" height="264" fill="#0f172a" opacity=".5"/><rect x="110" y="82" width="300" height="132" rx="12" fill="#fff"/><text x="132" y="116"' + f + ' font-size="15" font-weight="700" fill="#111827">' + w.titel + '</text><text x="132" y="140"' + f + ' font-size="12" fill="#4b5563">' + w.zeile1 + '</text><text x="132" y="156"' + f + ' font-size="12" fill="#4b5563">' + w.zeile2 + '</text><rect x="132" y="172" width="86" height="28" rx="14" fill="#fff" stroke="#9ca3af"/><text x="175" y="190" text-anchor="middle"' + f + ' font-size="12" font-weight="600" fill="#374151">' + w.abbrechen + '</text><rect x="228" y="172" width="104" height="28" rx="14" fill="#d92d20"/><text x="280" y="190" text-anchor="middle"' + f + ' font-size="12" font-weight="600" fill="#fff">' + w.loeschen + '</text></svg>';
}
function anatomySvg() {
function m(n, x, y) { return '<circle cx="' + x + '" cy="' + y + '" r="11" fill="currentColor" stroke="none"/><text x="' + x + '" y="' + (y + 4) + '" text-anchor="middle" font-family="inherit" font-size="12" font-weight="700" fill="var(--tafel)">' + n + '</text>'; }
return '<div class="anat"><svg class="dia" viewBox="0 0 520 250" role="img" aria-label="' + TL.aufbauName + '"><rect x="10" y="10" width="500" height="230" rx="6" fill="none" stroke="currentColor" stroke-dasharray="4 5" opacity=".55"/><rect x="130" y="50" width="260" height="150" rx="10" fill="var(--tafel)" stroke="currentColor" stroke-width="2"/><path d="M150 84h110" stroke="currentColor" stroke-width="6" stroke-linecap="round"/><path d="M150 112h200M150 128h150" stroke="currentColor" stroke-width="3" stroke-linecap="round" opacity=".5"/><rect x="258" y="162" width="56" height="24" rx="12" fill="none" stroke="currentColor" stroke-width="2"/><rect x="322" y="162" width="56" height="24" rx="12" fill="currentColor"/><path d="M366 68l12 12m0-12l-12 12" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"/>' + m(1, 36, 36) + m(2, 104, 84) + m(3, 104, 120) + m(4, 424, 174) + m(5, 424, 74) + '<path d="M114 84h20M114 120h20M413 174h-35M413 74h-35" stroke="currentColor" stroke-width="1.5"/></svg>' +
'<ol class="legend">' + TL.legende.map(function (l) { return '<li><span><b>' + l[0] + '</b> ' + l[1] + '</span></li>'; }).join('') + '</ol></div>';
}
function lookSeg() { return seg('rlook', [['neutral', TB.neutral], ['material', TB.material], ['ios', TB.ios]], demoState.look, TB.look); }
K.band = band; K.seg = seg; K.resetBands = resetBands; K.hostStyle = hostStyle; K.mountReal = mountReal; K.resetDemo = resetDemo;
K.demoLook = function () { return demoState.look; };
K.syncDemo = syncDemoControls; K.initStage = initStage; K.hostHtml = hostHtml; K.stageOf = stageOf; K.shotSvg = shotSvg; K.anatomySvg = anatomySvg; K.lookSeg = lookSeg;
})(window.AtlasApp);


(function (K) {
'use strict';
K.resetDemo(); K.syncDemo();
K.initStage(JSON.parse(document.body.getAttribute('data-buehne')));
})(window.AtlasApp);
