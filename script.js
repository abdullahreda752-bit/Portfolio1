/* ============================================================
   Abdullah Reda Abdullah · portfolio script
   ============================================================ */
(function () {
  'use strict';
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var root = document.documentElement;

  /* ---------------------------------------------------------
     1. INTRO · voxel "AR" on a grid
     --------------------------------------------------------- */
  (function intro() {
    var el = document.getElementById('intro');
    if (!el) return;
    var cv = document.getElementById('introCanvas');
    var skip = document.getElementById('introSkip');
    var done = false;

    function finish() {
      if (done) return;
      done = true;
      el.classList.add('done');
      setTimeout(function () { if (el.parentNode) el.parentNode.removeChild(el); }, 1200);
    }

    if (reduce) { finish(); return; }

    var ctx = cv.getContext('2d');
    var A = ['01110', '10001', '10001', '11111', '10001', '10001', '10001'];
    var R = ['11110', '10001', '10001', '11110', '10100', '10010', '10001'];
    var cubes = [];
    var W = 0, H = 0, R0 = 0, dpr = Math.min(window.devicePixelRatio || 1, 2);

    function build() {
      W = cv.clientWidth; H = cv.clientHeight;
      cv.width = Math.floor(W * dpr); cv.height = Math.floor(H * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      var cols = 11;                        // 5 + gap + 5
      var r = Math.min(W / (cols * 1.92), H / 9.2);
      R0 = r;
      var ox = W / 2 - (cols - 1) * r * 0.96 / 2;
      var oy = H / 2 + r * 1.2;
      cubes = [];
      var letters = [A, R], colOffset = 0;
      letters.forEach(function (letter, li) {
        letter.forEach(function (row, ry) {
          row.split('').forEach(function (bit, cx) {
            if (bit !== '1') return;
            var gx = colOffset + cx;
            cubes.push({
              tx: ox + gx * r * 1.92 + li * r * 0.02,
              ty: oy + ry * r * 0.99,
              sx: (Math.random() - 0.5) * W * 1.4,
              sy: -H * (0.6 + Math.random() * 1.2),
              d: (gx * 0.035) + Math.random() * 0.18
            });
          });
        });
        colOffset += 6;
      });
      cubes.sort(function (a, b) { return a.ty - b.ty; });
    }

    function cube(x, y, r, alpha, lift) {
      var w = r, h = r * 0.56, hh = r * 1.02;
      ctx.globalAlpha = alpha;
      // shadow side (right)
      ctx.beginPath();
      ctx.moveTo(x + w, y - h); ctx.lineTo(x, y); ctx.lineTo(x, y + hh); ctx.lineTo(x + w, y + hh - h);
      ctx.closePath();
      ctx.fillStyle = '#A9B0C6'; ctx.fill();
      // light side (left)
      ctx.beginPath();
      ctx.moveTo(x - w, y - h); ctx.lineTo(x, y); ctx.lineTo(x, y + hh); ctx.lineTo(x - w, y + hh - h);
      ctx.closePath();
      ctx.fillStyle = '#C8CEDD'; ctx.fill();
      // top
      ctx.beginPath();
      ctx.moveTo(x, y - h * 2); ctx.lineTo(x + w, y - h); ctx.lineTo(x, y); ctx.lineTo(x - w, y - h);
      ctx.closePath();
      ctx.fillStyle = '#E9ECF3'; ctx.fill();
      // purple rim light
      if (lift > 0.2) {
        ctx.globalAlpha = alpha * lift * 0.35;
        ctx.beginPath();
        ctx.moveTo(x, y - h * 2); ctx.lineTo(x + w, y - h); ctx.lineTo(x, y); ctx.lineTo(x - w, y - h);
        ctx.closePath();
        ctx.strokeStyle = '#8E7BFF'; ctx.lineWidth = 1; ctx.stroke();
      }
      ctx.globalAlpha = 1;
    }

    function grid() {
      ctx.clearRect(0, 0, W, H);
      var g = ctx.createRadialGradient(W / 2, H * 0.58, 0, W / 2, H * 0.58, Math.max(W, H) * 0.7);
      g.addColorStop(0, 'rgba(96,70,220,0.55)');
      g.addColorStop(0.45, 'rgba(60,40,140,0.18)');
      g.addColorStop(1, 'rgba(23,21,31,0)');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, W, H);
      ctx.strokeStyle = 'rgba(255,255,255,0.055)';
      ctx.lineWidth = 1;
      var step = 34;
      for (var x = (W / 2) % step; x < W; x += step) {
        ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, H); ctx.stroke();
      }
      for (var y = (H / 2) % step; y < H; y += step) {
        ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke();
      }
    }

    var t0 = 0, DUR = 1350, HOLD = 900;
    function ease(p) { return 1 - Math.pow(1 - p, 3); }

    function frame(now) {
      if (!t0) t0 = now;
      var t = now - t0;
      grid();
      var allIn = true;
      for (var i = 0; i < cubes.length; i++) {
        var c = cubes[i];
        var p = Math.min(1, Math.max(0, (t / DUR - c.d) / (1 - c.d)));
        if (p < 1) allIn = false;
        var e = ease(p);
        var x = c.sx + (c.tx - c.sx) * e;
        var y = c.sy + (c.ty - c.sy) * e;
        cube(x, y, R0 * (0.55 + 0.45 * e), Math.min(1, p * 2.2), e);
      }
      if (t > DUR + HOLD && allIn) { finish(); return; }
      if (done) return;
      requestAnimationFrame(frame);
    }

    build();
    window.addEventListener('resize', function () { if (!done) build(); });
    skip.addEventListener('click', finish);
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') finish(); });
    requestAnimationFrame(frame);
    // hard stop in case something stalls
    setTimeout(finish, 4200);
  })();

  /* ---------------------------------------------------------
     2. THEME
     --------------------------------------------------------- */
  var SUN = '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"><circle cx="12" cy="12" r="4.2"/><path d="M12 2.6v2.2M12 19.2v2.2M2.6 12h2.2M19.2 12h2.2M5.3 5.3l1.6 1.6M17.1 17.1l1.6 1.6M18.7 5.3l-1.6 1.6M6.9 17.1l-1.6 1.6"/></svg>';
  var MOON = '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M20 14.2A8.2 8.2 0 1 1 9.8 4a6.6 6.6 0 0 0 10.2 10.2z"/></svg>';
  var themeBtn = document.getElementById('themeBtn');

  function applyTheme(mode) {
    root.setAttribute('data-theme', mode);
    try { localStorage.setItem('abdullah-theme', mode); } catch (e) {}
    if (themeBtn) {
      themeBtn.innerHTML = mode === 'dark' ? MOON : SUN;
      themeBtn.setAttribute('aria-pressed', mode === 'dark' ? 'true' : 'false');
      themeBtn.setAttribute('aria-label', mode === 'dark' ? 'Light mode' : 'Dark mode');
    }
    navTone();
  }
  var saved = null;
  try { saved = localStorage.getItem('abdullah-theme'); } catch (e) {}
  applyTheme(saved === 'dark' ? 'dark' : 'light');
  if (themeBtn) {
    themeBtn.addEventListener('click', function () {
      applyTheme(root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark');
    });
  }

  /* ---------------------------------------------------------
     3. NAV · tone + active link
     --------------------------------------------------------- */
  var nav = document.getElementById('nav');
  var zones = [].slice.call(document.querySelectorAll('.hero,.about,.philo,.panel,.skills,.workword,.work,.career,.contact,.foot'));

  function navTone() {
    if (!nav) return;
    var dark = root.getAttribute('data-theme') === 'dark';
    if (!dark) {
      var hit = null;
      for (var i = 0; i < zones.length; i++) {
        var r = zones[i].getBoundingClientRect();
        if (r.top <= 74 && r.bottom > 74) hit = zones[i];
      }
      if (hit && hit.classList.contains('tone-dark')) dark = true;
    }
    nav.classList.toggle('nav--on-dark', dark);
  }

  var links = [].slice.call(document.querySelectorAll('.nav__links a'));
  var targets = links.map(function (a) { return document.querySelector(a.getAttribute('href')); });
  function activeLink() {
    var best = -1, bestTop = Infinity;
    targets.forEach(function (t, i) {
      if (!t) return;
      var r = t.getBoundingClientRect();
      if (r.top <= 140 && r.bottom > 140 && r.top < bestTop) { bestTop = r.top; best = i; }
    });
    var contactEl = document.getElementById('contact');
    if (contactEl && contactEl.getBoundingClientRect().top <= 140) best = -1;
    links.forEach(function (a, i) { a.classList.toggle('is-active', i === best); });
  }

  var ticking = false;
  function onScroll() {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(function () {
      navTone(); activeLink(); words(); workWord();
      ticking = false;
    });
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll);

  /* ---------------------------------------------------------
     4. MOBILE MENU
     --------------------------------------------------------- */
  var burger = document.getElementById('burger');
  var mnav = null;
  if (burger) {
    mnav = document.createElement('div');
    mnav.className = 'mnav';
    mnav.id = 'mnav';
    links.forEach(function (a) {
      var c = document.createElement('a');
      c.href = a.getAttribute('href');
      c.textContent = a.textContent;
      mnav.appendChild(c);
    });
    var cta = document.createElement('a');
    cta.href = '#contact';
    cta.textContent = "Let's talk";
    mnav.appendChild(cta);
    document.body.appendChild(mnav);
    burger.addEventListener('click', function () {
      var open = mnav.classList.toggle('open');
      burger.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
    mnav.addEventListener('click', function (e) {
      if (e.target.tagName === 'A') {
        mnav.classList.remove('open');
        burger.setAttribute('aria-expanded', 'false');
      }
    });
  }

  /* ---------------------------------------------------------
     5. ABOUT · word by word reveal
     --------------------------------------------------------- */
  var bc = document.getElementById('bigcopy');
  var spans = [];
  if (bc) {
    var wordList = bc.textContent.trim().split(/\s+/);
    bc.innerHTML = wordList.map(function (w) { return '<span class="w">' + w + '</span>'; }).join(' ');
    spans = [].slice.call(bc.querySelectorAll('.w'));
  }
  function words() {
    if (!spans.length) return;
    var r = bc.getBoundingClientRect();
    var vh = window.innerHeight;
    var start = vh * 0.88, end = vh * 0.28;
    var total = r.height + (start - end);
    var p = (start - r.top) / total;
    p = Math.max(0, Math.min(1, p));
    var n = Math.round(p * spans.length * 1.06);
    for (var i = 0; i < spans.length; i++) {
      spans[i].classList.toggle('on', i < n);
    }
  }

  /* ---------------------------------------------------------
     6. STATS · counters
     --------------------------------------------------------- */
  function fmt(n) {
    return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
  }
  var counters = [].slice.call(document.querySelectorAll('.stat__n'));
  if (counters.length && !reduce) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        io.unobserve(en.target);
        var el = en.target, to = parseInt(el.getAttribute('data-count'), 10) || 0;
        var suf = el.getAttribute('data-suffix') || '';
        var t0 = null, dur = 1100;
        function step(ts) {
          if (!t0) t0 = ts;
          var p = Math.min(1, (ts - t0) / dur);
          var e = 1 - Math.pow(1 - p, 3);
          el.textContent = fmt(Math.round(to * e)) + suf;
          if (p < 1) requestAnimationFrame(step);
        }
        requestAnimationFrame(step);
      });
    }, { threshold: 0.5 });
    counters.forEach(function (c) { io.observe(c); });
  }

  /* ---------------------------------------------------------
     7. REVEALS · roles / certs
     --------------------------------------------------------- */
  var revealables = [].slice.call(document.querySelectorAll('.role,.cert'));
  if ('IntersectionObserver' in window) {
    var io2 = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add('in'); io2.unobserve(en.target); }
      });
    }, { threshold: 0.25 });
    revealables.forEach(function (el, i) {
      el.style.transitionDelay = (i % 4) * 70 + 'ms';
      io2.observe(el);
    });
  } else {
    revealables.forEach(function (el) { el.classList.add('in'); });
  }

  /* ---------------------------------------------------------
     8. HERO PORTRAIT · scan
     --------------------------------------------------------- */
  var portrait = document.getElementById('portrait');
  if (portrait && !reduce) {
    portrait.addEventListener('mousemove', function (e) {
      var r = portrait.getBoundingClientRect();
      portrait.style.setProperty('--mx', (e.clientX - r.left) + 'px');
      portrait.style.setProperty('--my', (e.clientY - r.top) + 'px');
    });
    portrait.addEventListener('mouseleave', function () {
      portrait.style.setProperty('--mx', '50%');
      portrait.style.setProperty('--my', '40%');
    });
  }

  /* ---------------------------------------------------------
     9. WORK WORD · parallax
     --------------------------------------------------------- */
  var ww = document.getElementById('workWord');
  var wwSec = document.querySelector('.workword');
  function workWord() {
    if (!ww || !wwSec) return;
    var r = wwSec.getBoundingClientRect();
    var vh = window.innerHeight;
    var p = (vh - r.top) / (vh + r.height);
    p = Math.max(0, Math.min(1, p));
    ww.style.transform = 'translateX(' + (-8 + p * 26) + '%)';
  }


  /* ---------------------------------------------------------
     10. 3D DEPTH · pointer tilt + scroll parallax
     --------------------------------------------------------- */
  var cards = [].slice.call(document.querySelectorAll('.wcard'));
  var heroName = document.getElementById('heroName');
  var heroPortrait = document.getElementById('portrait');
  var devices = [].slice.call(document.querySelectorAll('.device'));
  var heroSec = document.getElementById('hero');

  function depth() {
    if (reduce) return;
    var vh = window.innerHeight;
    var wide = window.innerWidth > 1100;

    for (var i = 0; i < cards.length; i++) {
      var r = cards[i].getBoundingClientRect();
      var p = (r.top + r.height / 2 - vh / 2) / vh;
      p = Math.max(-1, Math.min(1, p));
      cards[i].style.transform = 'perspective(1700px) rotateX(' + (p * 7).toFixed(2) + 'deg)';
    }

    if (wide && heroSec) {
      var hb = heroSec.getBoundingClientRect();
      if (hb.bottom > -200) {
        var y = Math.max(0, -hb.top);
        if (heroName) heroName.style.transform = 'translate3d(0,' + (y * 0.18).toFixed(1) + 'px,0)';
        if (heroPortrait) heroPortrait.style.transform = 'translateX(-50%) translate3d(0,' + (y * 0.07).toFixed(1) + 'px,0)';
      }
    }

    for (var j = 0; j < devices.length; j++) {
      var dr = devices[j].getBoundingClientRect();
      var dp = (dr.top + dr.height / 2 - vh / 2) / vh;
      dp = Math.max(-1, Math.min(1, dp));
      devices[j].style.setProperty('--ry', (-dp * 7).toFixed(2) + 'deg');
    }
  }

  function bindTilt(el, max) {
    if (!el || reduce) return;
    var raf = null;
    el.addEventListener('pointermove', function (e) {
      var r = el.getBoundingClientRect();
      var px = (e.clientX - r.left) / r.width - 0.5;
      var py = (e.clientY - r.top) / r.height - 0.5;
      if (raf) cancelAnimationFrame(raf);
      raf = requestAnimationFrame(function () {
        el.style.setProperty('--ty', (px * max).toFixed(2) + 'deg');
        el.style.setProperty('--tx', (-py * max).toFixed(2) + 'deg');
      });
    });
    el.addEventListener('pointerleave', function () {
      el.style.setProperty('--ty', '0deg');
      el.style.setProperty('--tx', '0deg');
    });
  }
  [].slice.call(document.querySelectorAll('.device')).forEach(function (d) { bindTilt(d, 10); });
  [].slice.call(document.querySelectorAll('.shot,.mini,.frames')).forEach(function (d) { bindTilt(d, 8); });

  var dTick = false;
  window.addEventListener('scroll', function () {
    if (dTick) return;
    dTick = true;
    requestAnimationFrame(function () { depth(); dTick = false; });
  }, { passive: true });
  window.addEventListener('resize', depth);
  depth();


  /* ---------------------------------------------------------
     11. SKILL BARS + CONTACT FORM
     --------------------------------------------------------- */
  var panels = [].slice.call(document.querySelectorAll('.panel'));
  if (panels.length && 'IntersectionObserver' in window) {
    var io3 = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) en.target.classList.add('in');
      });
    }, { threshold: 0.35 });
    panels.forEach(function (p) { io3.observe(p); });
  } else {
    panels.forEach(function (p) { p.classList.add('in'); });
  }

  var form = document.getElementById('contactForm');
  var statusEl = document.getElementById('formStatus');
  var submitBtn = document.getElementById('submitBtn');
  function setStatus(t, err) {
    if (!statusEl) return;
    statusEl.textContent = t;
    statusEl.classList.toggle('error', !!err);
  }
  if (form) {
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      setStatus('');
      if (submitBtn) { submitBtn.disabled = true; submitBtn.textContent = 'Sending…'; }
      var url = form.action.replace('formsubmit.co/', 'formsubmit.co/ajax/');
      fetch(url, { method: 'POST', headers: { Accept: 'application/json' }, body: new FormData(form) })
        .then(function (res) { if (!res.ok) throw new Error('failed'); form.reset(); setStatus('Thanks, your message is on its way!'); })
        .catch(function () { setStatus('Something went wrong. You can email me directly at abdullahreda752@gmail.com.', true); })
        .then(function () { if (submitBtn) { submitBtn.disabled = false; submitBtn.textContent = 'Send message'; } });
    });
  }

  /* boot */
  words(); navTone(); activeLink(); workWord(); depth();
})();

/* ---------- 12. fit long display names to one line ---------- */
function textWidthAt(el, size){
  var prevFS = el.style.fontSize;
  el.style.fontSize = size + 'px';
  var r = document.createRange();
  r.selectNodeContents(el);
  var w = r.getBoundingClientRect().width;
  if (r.detach) r.detach();
  el.style.fontSize = prevFS;
  return w;
}
function fitText(el, avail, max, min){
  var w = textWidthAt(el, 100);
  if (!w || !avail) return;
  var size = Math.max(min, Math.min(max, Math.floor(100 * avail / w)));
  el.style.fontSize = size + 'px';
}
function fitNames(){
  var hero = document.getElementById('heroName');
  if (hero){
    if (window.matchMedia('(min-width: 861px)').matches){
      fitText(hero, Math.min(window.innerWidth, 1680) - 92, 138, 44);
    } else {
      hero.style.fontSize = '';
    }
  }
  var wm = document.querySelector('.wordmark');
  if (wm){
    if (window.matchMedia('(min-width: 861px)').matches){
      var p = wm.parentElement, ps = getComputedStyle(p);
      var avail = p.clientWidth - (parseFloat(ps.paddingLeft) || 0) - (parseFloat(ps.paddingRight) || 0);
      fitText(wm, avail - 8, 150, 24);
    } else {
      wm.style.fontSize = '';
    }
  }
}
fitNames();
window.addEventListener('load', fitNames);
if (document.fonts && document.fonts.ready) document.fonts.ready.then(fitNames);
var _fitT;
window.addEventListener('resize', function(){
  clearTimeout(_fitT); _fitT = setTimeout(fitNames, 120);
});
