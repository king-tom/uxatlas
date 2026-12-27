
(function () {
'use strict';
var base = window.AtlasDemos; if (!base) return;
var IDS = { 'pinch-spread': pinch, 'pinch-zoom': pinch, 'long-press-menu-peek': longPress };
var own = new WeakMap();
var RM = window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)') : { matches: false };
var CSS = [
'.ax{--ax-edge:color-mix(in srgb,var(--text-primary) 55%,var(--bg-surface));--ax-dur:var(--dur-m,200ms);--ax-ease:var(--ease-out,ease-out);font:400 14px/1.45 var(--demo-font);color:var(--text-primary);max-width:28rem;margin:0 auto;display:grid;gap:12px}',
'.ax button{font:var(--demo-btn-weight) 14px/1.2 var(--demo-font);color:var(--text-primary);background:var(--bg-surface);border:1px solid var(--ax-edge);border-radius:var(--demo-radius-sm);min-height:36px;padding:6px 12px;cursor:pointer}',
'.ax button:hover{border-color:var(--accent)}',
'.ax button:focus-visible,.ax input:focus-visible,.ax [tabindex]:focus-visible{outline:3px solid var(--focus-ring);outline-offset:2px}',
'.ax button:disabled{opacity:.45;cursor:default}',
'.ax .pri{background:var(--accent);border-color:var(--accent);color:#fff}',
'.dark .ax .pri{color:#0f172a}',
'.ax .stage{position:relative;overflow:hidden;border:1px solid var(--border-default);border-radius:var(--demo-radius-lg);background:var(--bg-subtle)}',
'.ax .note{margin:0;font-size:13px;color:var(--text-secondary)}',
'.ax .row{display:flex;flex-wrap:wrap;align-items:center;gap:8px}',
'.ax .sr{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap}',
'.ax .zoom{height:176px;display:grid;place-items:center;touch-action:none;user-select:none;-webkit-user-select:none}',
'.ax .map{display:grid;justify-items:center;gap:4px;padding:14px;border:1px solid var(--border-strong);border-radius:var(--demo-radius-md);background:var(--bg-surface);box-shadow:var(--demo-shadow-sm);transform-origin:center;transition:transform var(--ax-dur) var(--ax-ease)}',
'.ax .map svg{width:160px;height:80px;display:block}',
'.ax .map span{font-size:13px;font-weight:600}',
'.ax .pct{position:absolute;top:10px;right:10px;padding:2px 10px;border:1px solid var(--border-default);border-radius:var(--demo-radius-pill);background:var(--bg-surface);font:600 13px/1.4 ui-monospace,monospace}',
'.ax input[type=range]{flex:1;min-width:120px;accent-color:var(--accent)}',
'.ax .list{padding:12px;display:grid;min-height:180px}',
'.ax .list>*{grid-area:1/1}',
'.ax .list .dim{transition:filter var(--ax-dur) var(--ax-ease),opacity var(--ax-dur) var(--ax-ease)}',
'.ax .list.open .dim{filter:blur(2.5px);opacity:.45}',
'.ax .card{display:flex;align-items:center;justify-content:space-between;gap:12px;width:100%;text-align:left;padding:12px;border-radius:var(--demo-radius-md);box-shadow:var(--demo-shadow-sm);user-select:none;-webkit-user-select:none;-webkit-touch-callout:none;touch-action:manipulation}',
'.ax .card b{display:block;font-size:14px}',
'.ax .card small,.ax .item small{display:block;font-size:13px;font-weight:400;color:var(--text-secondary)}',
'.ax .ring{width:36px;height:36px;flex:none;transform:rotate(-90deg)}',
'.ax .item{margin-top:8px;padding:10px 12px;border:1px solid var(--border-default);border-radius:var(--demo-radius-md);background:var(--bg-surface)}',
'.ax .peek{position:relative;z-index:2;display:flex;flex-direction:column;justify-content:space-between;gap:8px;padding:12px;border:1.5px solid var(--accent);border-radius:var(--demo-radius-md);background:var(--bg-surface);box-shadow:var(--demo-shadow-md)}',
'.ax .peek[hidden]{display:none}',
'.ax .peek h3{margin:0;font-size:14px}',
'.ax .peek p{margin:2px 0 0;font-size:13px;color:var(--text-secondary)}',
'.ax .tag{display:inline-block;margin-bottom:4px;padding:1px 8px;border-radius:var(--demo-radius-pill);background:var(--accent-soft);color:var(--accent-text);font-size:12px;font-weight:600}',
'.ax .acts{display:flex;flex-wrap:wrap;gap:6px;padding-top:8px;border-top:1px solid var(--border-default)}',
'.ax.rm .map,.ax.rm .list .dim{transition:none}'
].join('\n');
function mount(host, opts) {
var make = IDS[opts && opts.id];
if (!make) return base.mount(host, opts);
if (own.has(host)) return update(host, opts);
base.mount(host, opts);
var scope = host.shadowRoot.querySelector('.atlas-demo-scope');
scope.firstChild.style.display = 'none';
var st = document.createElement('style'); st.textContent = CSS; host.shadowRoot.appendChild(st);
var surf = document.createElement('div'); surf.className = 'demo-surface p-4'; surf.setAttribute('data-platform', opts.look || 'neutral');
var box = document.createElement('div'); box.className = 'ax demo-renderer-root'; surf.appendChild(box); scope.appendChild(surf);
var rm = function () { box.classList.toggle('rm', !!RM.matches); }; rm();
if (RM.addEventListener) RM.addEventListener('change', rm);
var stop = make(box) || function () {};
own.set(host, { surf: surf, stop: function () { stop(); if (RM.removeEventListener) RM.removeEventListener('change', rm); } });
}
function update(host, opts) {
base.update(host, opts);
var o = own.get(host); if (o && opts && opts.look) o.surf.setAttribute('data-platform', opts.look);
}
function unmount(host) {
var o = own.get(host); if (o) { o.stop(); own.delete(host); }
base.unmount(host);
}
function pinch(box) {
var MIN = 50, MAX = 200, pct = 100;
box.innerHTML =
'<div class="stage zoom" role="group" aria-label="Kartenausschnitt Wien, Donaukanal">' +
'<div class="map" aria-hidden="true"><svg viewBox="0 0 180 90"><rect width="180" height="90" rx="8" fill="var(--bg-subtle)"/><path d="M10 70 Q65 20 120 45 T170 25" fill="none" stroke="var(--accent)" stroke-width="4"/><circle cx="65" cy="36" r="5" fill="var(--accent)"/><circle cx="122" cy="45" r="5" fill="var(--text-primary)"/></svg><span>Wien · Donaukanal</span></div>' +
'<span class="pct" aria-hidden="true">100 %</span>' +
'</div>' +
'<div class="row"><button type="button" data-z="-25">− Verkleinern</button>' +
'<input type="range" min="' + MIN + '" max="' + MAX + '" step="5" value="100" aria-label="Zoom in Prozent">' +
'<button type="button" data-z="25">+ Vergrößern</button><button type="button" data-z="0">100 %</button></div>' +
'<p class="note">Auf dem Touchscreen: zwei Finger auf der Karte auseinander- oder zusammenführen. Ohne Geste: mit den Knöpfen oder dem Regler.</p>' +
'<p class="sr" aria-live="polite"></p>';
var zone = box.querySelector('.zoom'), map = box.querySelector('.map'), badge = box.querySelector('.pct'),
range = box.querySelector('input'), live = box.querySelector('.sr'), btns = box.querySelectorAll('button');
function set(v, say) {
pct = Math.round(Math.max(MIN, Math.min(MAX, v)));
map.style.transform = 'scale(' + pct / 100 + ')';
badge.textContent = pct + ' %'; range.value = pct;
btns[0].disabled = pct <= MIN; btns[1].disabled = pct >= MAX;
if (say) live.textContent = 'Zoom ' + pct + ' %';
}
btns.forEach(function (b) { b.addEventListener('click', function () { var d = +b.getAttribute('data-z'); set(d ? pct + d : 100, true); }); });
range.addEventListener('input', function () { set(+range.value, false); });
var pts = {}, startD = 0, startP = 100;
function dist() { var k = Object.keys(pts); if (k.length < 2) return 0; var a = pts[k[0]], b = pts[k[1]]; return Math.hypot(a.x - b.x, a.y - b.y); }
zone.addEventListener('pointerdown', function (e) { pts[e.pointerId] = { x: e.clientX, y: e.clientY }; try { zone.setPointerCapture(e.pointerId); } catch (x) {} if (Object.keys(pts).length === 2) { startD = dist(); startP = pct; } });
zone.addEventListener('pointermove', function (e) { if (!pts[e.pointerId]) return; pts[e.pointerId] = { x: e.clientX, y: e.clientY }; if (Object.keys(pts).length === 2 && startD > 0) set(startP * dist() / startD, false); });
function up(e) { if (!pts[e.pointerId]) return; delete pts[e.pointerId]; if (Object.keys(pts).length < 2 && startD) { startD = 0; live.textContent = 'Zoom ' + pct + ' %'; } }
['pointerup', 'pointercancel', 'lostpointercapture'].forEach(function (t) { zone.addEventListener(t, up); });
zone.addEventListener('wheel', function (e) { if (!e.ctrlKey && !e.metaKey) return; e.preventDefault(); set(pct + (e.deltaY < 0 ? 10 : -10), false); }, { passive: false });
set(100, false);
}
function longPress(box) {
var HOLD = 450, C = 2 * Math.PI * 14, raf = 0, t0 = 0, fired = false, open = false, lastHow = '';
box.innerHTML =
'<div class="stage list">' +
'<div class="dim">' +
'<button type="button" class="card" aria-haspopup="dialog" aria-describedby="lp-hint"><span><b>Jahresbericht 2026</b><small>18.05.2026 · 14:15 · 2,4 MB</small></span>' +
'<svg class="ring" viewBox="0 0 36 36" aria-hidden="true"><circle cx="18" cy="18" r="14" fill="none" stroke="var(--border-strong)" stroke-width="3"/><circle class="arc" cx="18" cy="18" r="14" fill="none" stroke="var(--accent)" stroke-width="3" stroke-linecap="round" stroke-dasharray="' + C + '" stroke-dashoffset="' + C + '"/></svg></button>' +
'<div class="item"><span>Protokoll Design-Review</span><small>15.05.2026 · 09:40</small></div>' +
'</div>' +
'<div class="peek" role="dialog" aria-labelledby="lp-t" hidden>' +
'<div><span class="tag">Vorschau</span><h3 id="lp-t">Jahresbericht 2026</h3><p>Kennzahlen, Barrierefreiheit und Meilensteine für Q2.</p></div>' +
'<div class="acts">' + ['Öffnen', 'Merken', 'Teilen', 'Löschen'].map(function (a) { return '<button type="button" data-a="' + a + '">' + a + '</button>'; }).join('') + '<button type="button" data-a="">Schließen</button></div>' +
'</div>' +
'</div>' +
'<div class="row"><button type="button" class="pri alt">Schnellaktionen zeigen</button></div>' +
'<p class="note" id="lp-hint">Karte gedrückt halten (Maus oder Finger). Ohne Halten: Rechtsklick, Kontextmenü-Taste, Umschalt+F10 oder der Knopf darunter.</p>' +
'<p class="note" aria-live="polite">Noch nichts ausgelöst.</p>';
var list = box.querySelector('.list'), card = box.querySelector('.card'), arc = box.querySelector('.arc'),
peek = box.querySelector('.peek'), alt = box.querySelector('.alt'), msg = box.querySelectorAll('.note')[1];
function ring(p) { arc.setAttribute('stroke-dashoffset', String(C * (1 - p))); }
function stopHold() { if (raf) cancelAnimationFrame(raf); raf = 0; ring(0); }
function show(how, from) {
stopHold(); open = true; lastHow = from || card; peek.hidden = false; list.classList.add('open');
card.setAttribute('aria-expanded', 'true'); alt.textContent = 'Schnellaktionen schließen';
msg.textContent = 'Vorschau geöffnet (' + how + ').';
peek.querySelector('button').focus();
}
function hide(text) {
open = false; peek.hidden = true; list.classList.remove('open'); card.setAttribute('aria-expanded', 'false');
alt.textContent = 'Schnellaktionen zeigen'; if (text) msg.textContent = text;
if (lastHow && lastHow.focus) lastHow.focus();
}
card.setAttribute('aria-expanded', 'false');
card.addEventListener('pointerdown', function (e) {
if (open || (e.pointerType === 'mouse' && e.button !== 0)) return;
fired = false; stopHold(); t0 = performance.now();
var tick = function (now) { var p = Math.min(1, (now - t0) / HOLD); ring(p); if (p >= 1) { raf = 0; fired = true; show('gedrückt gehalten', card); } else raf = requestAnimationFrame(tick); };
raf = requestAnimationFrame(tick);
});
['pointerup', 'pointerleave', 'pointercancel'].forEach(function (t) { card.addEventListener(t, function () { if (raf) stopHold(); }); });
card.addEventListener('click', function (e) { if (fired) { fired = false; e.preventDefault(); return; } if (!open) msg.textContent = 'Kurz angetippt: In einer echten App öffnet das den Bericht. Für die Schnellaktionen gedrückt halten.'; });
card.addEventListener('contextmenu', function (e) { e.preventDefault(); if (!open) show('Kontextmenü', card); });
card.addEventListener('keydown', function (e) { if ((e.key === 'F10' && e.shiftKey) || e.key === 'ContextMenu') { e.preventDefault(); show('Tastatur', card); } });
alt.addEventListener('click', function () { if (open) hide('Vorschau geschlossen.'); else show('Knopf', alt); });
peek.addEventListener('click', function (e) { var b = e.target.closest('button'); if (!b) return; var a = b.getAttribute('data-a'); hide(a ? 'Aktion ausgeführt: ' + a + '.' : 'Vorschau geschlossen.'); });
box.addEventListener('keydown', function (e) { if (e.key === 'Escape' && open) { e.stopPropagation(); hide('Vorschau geschlossen.'); } });
return stopHold;
}
window.AtlasDemos = { mount: mount, update: update, unmount: unmount };
})();
