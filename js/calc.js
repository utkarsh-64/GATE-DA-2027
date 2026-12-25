/* Scientific calculator modelled on the GATE virtual calculator: same key set, Deg/Rad, memory, mouse-first.
   Calc.evaluate(text, {deg}) is the engine (no eval); the panel is added to pages that load this file. */
(function (root) {
  'use strict';
  const FUN = {
    'sin⁻¹': (x, d) => ang(Math.asin(dom(x, -1, 1)), d, true), 'cos⁻¹': (x, d) => ang(Math.acos(dom(x, -1, 1)), d, true), 'tan⁻¹': (x, d) => ang(Math.atan(x), d, true),
    'sinh⁻¹': Math.asinh, 'cosh⁻¹': x => Math.acosh(dom(x, 1, Infinity)), 'tanh⁻¹': x => Math.atanh(dom(x, -1, 1)),
    sinh: Math.sinh, cosh: Math.cosh, tanh: Math.tanh,
    sin: (x, d) => trig('sin', x, d), cos: (x, d) => trig('cos', x, d), tan: (x, d) => trig('tan', x, d),
    'log₂': x => Math.log2(pos(x)), ln: x => Math.log(pos(x)), log: x => Math.log10(pos(x)),
    '√': x => Math.sqrt(dom(x, 0, Infinity)), '∛': Math.cbrt, abs: Math.abs
  };
  const NAMES = Object.keys(FUN).concat(['mod', 'yroot', 'logbase', 'π', 'e']).sort((a, b) => b.length - a.length);
  function err(m) { const e = new Error(m); e.calc = true; throw e; }
  function dom(x, lo, hi) { if (x < lo || x > hi) err('Domain error'); return x; }
  function pos(x) { if (x <= 0) err('Domain error'); return x; }
  function ang(r, d, inv) { return inv && d ? r * 180 / Math.PI : r; }
  // Exact values at multiples of 90° in degree mode, so sin(180) is 0 and tan(90) is an error
  function trig(f, x, d) {
    if (d) {
      const r = ((x % 360) + 360) % 360;
      if (r % 90 === 0) { const k = r / 90, s = [0, 1, 0, -1][k], c = [1, 0, -1, 0][k]; if (f === 'sin') return s; if (f === 'cos') return c; if (c === 0) err('Undefined'); return s / c; }
      x = x * Math.PI / 180;
    }
    return Math[f](x);
  }
  function fact(n) { if (n < 0 || !Number.isInteger(n)) err('n! needs a whole number ≥ 0'); if (n > 170) err('Overflow'); let r = 1; for (let i = 2; i <= n; i++) r *= i; return r; }

  function tokens(s) {
    const t = []; let i = 0;
    while (i < s.length) {
      const c = s[i];
      if (c === ' ') { i++; continue; }
      const num = /^(\d+\.?\d*|\.\d+)(E[+\-−]?\d+)?/.exec(s.slice(i));
      if (num) { t.push({ k: 'n', v: parseFloat(num[0].replace('−', '-')) }); i += num[0].length; continue; }
      const nm = NAMES.find(n => s.startsWith(n, i));
      if (nm) { i += nm.length; if (nm === 'π') t.push({ k: 'n', v: Math.PI }); else if (nm === 'e') t.push({ k: 'n', v: Math.E }); else if (FUN[nm]) t.push({ k: 'f', v: nm }); else t.push({ k: 'o', v: nm }); continue; }
      if ('+−-×*÷/^()!%'.includes(c)) { t.push({ k: 'o', v: { '-': '−', '*': '×', '/': '÷' }[c] || c }); i++; continue; }
      err('Syntax error');
    }
    return t;
  }

  function evaluate(src, opt) {
    const deg = !opt || opt.deg !== false, t = tokens(String(src)); let p = 0;
    if (!t.length) return 0;
    const peek = () => t[p], is = v => t[p] && t[p].k === 'o' && t[p].v === v;
    const startsPrimary = x => x && (x.k === 'n' || x.k === 'f' || (x.k === 'o' && x.v === '('));
    function expr() { let v = term(); while (is('+') || is('−')) { const o = t[p++].v, r = term(); v = o === '+' ? v + r : v - r; } return v; }
    function term() {
      let v = unary();
      for (;;) {
        if (is('×') || is('÷') || is('mod')) {
          const o = t[p++].v, r = unary();
          if (o === '×') v *= r; else if (o === '÷') { if (r === 0) err('Cannot divide by zero'); v /= r; } else { if (r === 0) err('Cannot divide by zero'); v = v - r * Math.floor(v / r); }
        } else if (startsPrimary(peek())) v *= unary(); // 2π, 3(4+5), 2sin(30)
        else return v;
      }
    }
    function unary() { if (is('−')) { p++; return -unary(); } if (is('+')) { p++; return unary(); } return power(); }
    function power() {
      const b = post();
      if (is('^')) { p++; const x = unary(), v = Math.pow(b, x); if (isNaN(v)) err('Domain error'); return v; }
      if (is('yroot')) { p++; const n = unary(); if (n === 0) err('Domain error'); if (b < 0) { if (Math.abs(n % 2) === 1) return -Math.pow(-b, 1 / n); err('Domain error'); } return Math.pow(b, 1 / n); }
      if (is('logbase')) { p++; const y = unary(); pos(b); pos(y); if (y === 1) err('Domain error'); return Math.log(b) / Math.log(y); }
      return b;
    }
    function post() { let v = prim(); for (;;) { if (is('!')) { p++; v = fact(v); } else if (is('%')) { p++; v /= 100; } else return v; } }
    function prim() {
      const x = t[p];
      if (!x) err('Syntax error');
      if (x.k === 'n') { p++; return x.v; }
      if (x.k === 'f') { p++; if (!is('(')) err('Syntax error'); p++; const v = expr(); if (is(')')) p++; else if (p < t.length) err('Syntax error'); return FUN[x.v](v, deg); }
      if (is('(')) { p++; const v = expr(); if (is(')')) p++; else if (p < t.length) err('Syntax error'); return v; } // a missing ")" at the end is closed for you
      err('Syntax error');
    }
    const v = expr();
    if (p < t.length) err('Syntax error');
    if (!isFinite(v)) err(isNaN(v) ? 'Math error' : 'Overflow');
    return v;
  }
  // 12 significant figures, the way a 10–12 digit calculator shows them
  function fmt(v) { if (v === 0) return '0'; const s = String(Number(v.toPrecision(12))); return s.replace('e', 'E').replace('E+', 'E'); }

  const api = { evaluate, fmt };
  if (typeof module !== 'undefined') module.exports = api;
  root.Calc = api;
  if (typeof document === 'undefined') return;

  /* ---------------- panel ---------------- */
  // [label, text to insert | action, class]
  const K = [
    ['mod', ' mod '], ['%', '%'], ['1/x', 'inv'], ['MC', 'mc', 'mem'], ['MR', 'mr', 'mem'], ['MS', 'ms', 'mem'], ['M+', 'mp', 'mem'], ['M−', 'mm', 'mem'], ['Deg', 'deg', 'dr'], ['Rad', 'rad', 'dr'],
    ['sinh', 'sinh('], ['cosh', 'cosh('], ['tanh', 'tanh('], ['Exp', 'E'], ['(', '('], [')', ')'], ['⌫', 'bs', 'act'], ['C', 'clr', 'act'], ['±', 'neg'], ['√', '√('],
    ['sinh⁻¹', 'sinh⁻¹('], ['cosh⁻¹', 'cosh⁻¹('], ['tanh⁻¹', 'tanh⁻¹('], ['log₂x', 'log₂('], ['ln', 'ln('], ['log', 'log('], ['7', '7', 'd'], ['8', '8', 'd'], ['9', '9', 'd'], ['÷', '÷', 'op'],
    ['π', 'π'], ['e', 'e'], ['n!', '!'], ['logᵧx', ' logbase '], ['eˣ', 'e^('], ['10ˣ', '10^('], ['4', '4', 'd'], ['5', '5', 'd'], ['6', '6', 'd'], ['×', '×', 'op'],
    ['sin', 'sin('], ['cos', 'cos('], ['tan', 'tan('], ['xʸ', '^'], ['x³', '^3'], ['x²', '^2'], ['1', '1', 'd'], ['2', '2', 'd'], ['3', '3', 'd'], ['−', '−', 'op'],
    ['sin⁻¹', 'sin⁻¹('], ['cos⁻¹', 'cos⁻¹('], ['tan⁻¹', 'tan⁻¹('], ['ʸ√x', ' yroot '], ['∛', '∛('], ['|x|', 'abs('], ['0', '0', 'd'], ['.', '.', 'd'], ['=', 'eq', 'eq'], ['+', '+', 'op']
  ];
  const TIPS = { mod: 'Remainder: 17 mod 5 = 2', 'logᵧx': 'x logbase y: 8 logbase 2 = 3', 'ʸ√x': 'x yroot y: 27 yroot 3 = 3', Exp: 'Powers of ten: 6.02 Exp 23', '±': 'Change the sign of the last number', '1/x': 'Reciprocal of the expression', 'n!': 'Factorial', MS: 'Store the result in memory', MR: 'Recall memory', 'M+': 'Add the result to memory', 'M−': 'Subtract the result from memory', MC: 'Clear memory' };
  const LS = 'gate-calc';
  let st = {}; try { st = JSON.parse(localStorage.getItem(LS)) || {}; } catch (e) { st = {}; }
  let expr = '', last = '', done = false, deg = st.deg !== false, mem = +st.mem || 0;
  const save = () => { try { localStorage.setItem(LS, JSON.stringify({ deg, mem, x: st.x, y: st.y })); } catch (e) { /* private mode */ } };

  const box = document.createElement('div'); box.className = 'calc'; box.hidden = true; box.tabIndex = -1;
  box.setAttribute('role', 'dialog'); box.setAttribute('aria-label', 'Scientific calculator');
  box.innerHTML = `<div class="calc-h"><b>Scientific Calculator</b><span class="calc-m" title="Memory in use">M</span><button class="calc-x" aria-label="Close calculator">✕</button></div>
    <div class="calc-d"><div class="calc-e" aria-label="Expression"></div><div class="calc-r" aria-live="polite"></div></div>
    <div class="calc-k">${K.map(([l, a, c]) => `<button type="button" data-a="${a}" class="${c || 'fn'}"${TIPS[l] ? ` title="${TIPS[l]}"` : ''}>${l}</button>`).join('')}</div>
    <p class="calc-n">Like the GATE calculator, use the mouse; the keyboard also works here. A missing “)” at the end is closed for you.</p>`;
  const $ = s => box.querySelector(s), E = $('.calc-e'), R = $('.calc-r');

  function draw() {
    E.textContent = expr || ' '; R.textContent = last || '0';
    $('.calc-m').style.visibility = mem ? 'visible' : 'hidden';
    box.querySelectorAll('.dr').forEach(b => b.classList.toggle('on', (b.dataset.a === 'deg') === deg));
    E.scrollLeft = E.scrollWidth;
  }
  function value() { try { return evaluate(expr || last || '0', { deg }); } catch (e) { last = e.calc ? e.message : 'Error'; done = true; return null; } }
  function press(a) {
    const isOp = /^(\+|−|×|÷|\^|!|%| mod | logbase | yroot |\^2|\^3)$/.test(a);
    if (a === 'deg' || a === 'rad') { deg = a === 'deg'; save(); return draw(); }
    if (a === 'clr') { expr = ''; last = ''; done = false; return draw(); }
    if (a === 'bs') { if (done) { done = false; return draw(); } const m = /( mod | logbase | yroot |[a-zA-Z₂⁻¹√∛]+\($|.)$/.exec(expr); expr = m ? expr.slice(0, -m[0].length) : ''; return draw(); }
    if (a === 'eq') { if (!expr) return draw(); const v = value(); if (v !== null) { last = fmt(v); done = true; } return draw(); }
    if (/^m[crspm]$/.test(a)) {
      if (a === 'mc') mem = 0;
      else if (a === 'mr') { if (done) { expr = ''; done = false; } expr += fmt(mem); }
      else { const v = expr ? value() : (+last.replace('E', 'e') || 0); if (v === null || isNaN(v)) return draw(); mem = a === 'ms' ? v : a === 'mp' ? mem + v : mem - v; }
      save(); return draw();
    }
    // after "=", an operator continues from the answer and anything else starts afresh
    if (done) { expr = isOp && /^[-\d.E]/.test(last) ? last.replace(/^-/, '−') : ''; done = false; }
    if (a === 'inv') { expr = expr ? `1÷(${expr})` : ''; return draw(); }
    if (a === 'neg') {
      const m = /(^|[(+\−×÷^ ]|mod |base |root )(−?)(\d*\.?\d+(?:E[+−]?\d+)?|π|e)$/.exec(expr);
      if (m) { const head = expr.slice(0, expr.length - m[2].length - m[3].length); expr = head + (m[2] ? '' : '−') + m[3]; }
      else expr += '−';
      return draw();
    }
    expr += a; draw();
  }
  // keep focus on the panel, so Space or Enter never re-presses the last key clicked
  box.addEventListener('mousedown', e => { if (e.target.closest('.calc-k button')) { e.preventDefault(); box.focus({ preventScroll: true }); } });
  box.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; if (b.classList.contains('calc-x')) return show(false); press(b.dataset.a); });
  box.addEventListener('keydown', e => {
    e.stopPropagation(); // keep quiz shortcuts (A–D, arrows, Enter) from firing while typing here
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    const k = e.key, map = { '*': '×', '/': '÷', '-': '−', 'x': '×' };
    let a = null;
    if (/^[0-9.+()^!%]$/.test(k)) a = k; else if (map[k]) a = map[k]; else if (k === 'Enter' || k === '=') a = 'eq'; else if (k === 'Backspace') a = 'bs'; else if (k === 'Delete') a = 'clr';
    else if (k === 'Escape') return show(false);
    else if (k === ' ') e.preventDefault();
    if (a) { e.preventDefault(); press(a); }
  });

  // drag by the title bar
  const head = $('.calc-h');
  function place(x, y) { const w = box.offsetWidth, h = box.offsetHeight; x = Math.max(4, Math.min(innerWidth - w - 4, x)); y = Math.max(4, Math.min(innerHeight - h - 4, y)); box.style.left = x + 'px'; box.style.top = y + 'px'; box.style.right = box.style.bottom = 'auto'; st.x = x; st.y = y; }
  head.addEventListener('pointerdown', e => {
    if (e.target.closest('button') || matchMedia('(max-width:560px)').matches) return;
    const r = box.getBoundingClientRect(), dx = e.clientX - r.left, dy = e.clientY - r.top;
    head.setPointerCapture(e.pointerId);
    const mv = ev => place(ev.clientX - dx, ev.clientY - dy), up = () => { head.removeEventListener('pointermove', mv); head.removeEventListener('pointerup', up); save(); };
    head.addEventListener('pointermove', mv); head.addEventListener('pointerup', up);
  });

  const btn = document.createElement('button'); btn.className = 'calcb'; btn.type = 'button';
  btn.innerHTML = '🧮<span> Calculator</span>'; btn.title = 'Scientific calculator'; btn.setAttribute('aria-expanded', 'false');
  function show(on) {
    box.hidden = !on; btn.setAttribute('aria-expanded', String(on)); btn.classList.toggle('on', on);
    if (on) { if (st.x != null && !matchMedia('(max-width:560px)').matches) place(st.x, st.y); draw(); box.focus({ preventScroll: true }); }
  }
  btn.onclick = () => show(box.hidden);
  function mount() { const h = document.querySelector('header'); if (!h) return; h.insertBefore(btn, h.querySelector('.theme')); document.body.appendChild(box); draw(); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mount); else mount();
  api.open = () => show(true); api.press = press;
})(typeof self !== 'undefined' ? self : this);
