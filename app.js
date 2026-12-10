(function () {
  'use strict';

  var reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (location.search.indexOf('static') >= 0) {
    document.documentElement.classList.add('static');
    var hp = new URLSearchParams(location.search).get('h');
    if (hp) document.documentElement.style.setProperty('--vhpx', hp + 'px');
  }

  /* header state */
  var head = document.getElementById('head');
  var lastState = null;
  function headState() {
    var s = window.scrollY > 40;
    if (s !== lastState) {
      head.classList.toggle('scrolled', s);
      lastState = s;
    }
  }

  /* reveal on scroll */
  var items = Array.prototype.slice.call(document.querySelectorAll('.reveal'));
  if (!('IntersectionObserver' in window) || reduced) {
    items.forEach(function (el) { el.classList.add('in'); });
  } else {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) {
          e.target.classList.add('in');
          io.unobserve(e.target);
        }
      });
    }, { rootMargin: '0px 0px -12% 0px', threshold: 0.12 });
    items.forEach(function (el) { io.observe(el); });
  }

  /* parallax */
  var heroImg = document.querySelector('.hero-media img');
  var paras = Array.prototype.slice.call(document.querySelectorAll('[data-parallax]'));
  var vh = window.innerHeight;
  var ticking = false;

  function frame() {
    ticking = false;
    if (heroImg && window.scrollY < vh * 1.2) {
      heroImg.style.setProperty('--hero-y', (window.scrollY * 0.18).toFixed(1) + 'px');
    }
    for (var i = 0; i < paras.length; i++) {
      var el = paras[i];
      var r = el.getBoundingClientRect();
      if (r.bottom < -200 || r.top > vh + 200) continue;
      var speed = parseFloat(el.getAttribute('data-parallax')) || 0.08;
      var mid = r.top + r.height / 2 - vh / 2;
      el.style.setProperty('--py', (-mid * speed).toFixed(1) + 'px');
    }
  }

  function onScroll() {
    headState();
    if (reduced) return;
    if (!ticking) {
      ticking = true;
      window.requestAnimationFrame(frame);
    }
  }

  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', function () { vh = window.innerHeight; onScroll(); });

  /* brand link scrolls to top */
  var mark = document.querySelector('.wordmark');
  if (mark) {
    mark.addEventListener('click', function (e) {
      e.preventDefault();
      window.scrollTo({ top: 0, behavior: reduced ? 'auto' : 'smooth' });
    });
  }

  headState();
  if (!reduced) frame();
})();

/* ---------- cart ---------- */
(function () {
  'use strict';
  var KEY = 'oldlane_cart_v1';
  var bar = document.getElementById('cartbar');
  var openBtn = document.getElementById('cartOpen');
  var panel = document.getElementById('cartPanel');
  var linesEl = document.getElementById('cartLines');
  var emptyEl = document.getElementById('cartEmpty');
  var countEl = document.getElementById('cbCount');
  var copyBtn = document.getElementById('cartCopy');
  var copiedEl = document.getElementById('cartCopied');
  if (!bar || !panel || !linesEl) return;

  var names = {};
  Array.prototype.forEach.call(document.querySelectorAll('[data-add]'), function (b) {
    var id = b.getAttribute('data-add');
    var host = b.closest('.item');
    var n = host && host.querySelector('.n');
    if (id && n) names[id] = n.textContent.trim();
  });

  var cart = [];
  try {
    var raw = localStorage.getItem(KEY);
    if (raw) cart = JSON.parse(raw) || [];
  } catch (e) { cart = []; }
  cart = cart.filter(function (l) { return l && names[l.id] && l.qty > 0; });

  function save() {
    try { localStorage.setItem(KEY, JSON.stringify(cart)); } catch (e) {}
  }
  function ar(n) {
    return String(n).replace(/[0-9]/g, function (d) { return '٠١٢٣٤٥٦٧٨٩'[d]; });
  }
  function totalQty() {
    return cart.reduce(function (a, l) { return a + l.qty; }, 0);
  }
  function line(id) {
    for (var i = 0; i < cart.length; i++) if (cart[i].id === id) return cart[i];
    return null;
  }

  function render() {
    var q = totalQty();
    countEl.textContent = ar(q);
    bar.hidden = q === 0;
    document.body.classList.toggle('has-cart', q > 0);

    while (linesEl.firstChild) linesEl.removeChild(linesEl.firstChild);
    cart.forEach(function (l) {
      var row = document.createElement('div');
      row.className = 'cart-line';
      row.innerHTML = '<div class="cl-t"><span class="cl-n"></span><span class="cl-p">السعر من الفرع</span></div>' +
        '<div class="cl-q"><button class="q" type="button" data-dec="' + l.id + '" aria-label="أنقص الكمية">−</button>' +
        '<b>' + ar(l.qty) + '</b>' +
        '<button class="q" type="button" data-inc="' + l.id + '" aria-label="زد الكمية">+</button></div>' +
        '<button class="cl-x" type="button" data-rm="' + l.id + '" aria-label="احذف الصنف">×</button>';
      row.querySelector('.cl-n').textContent = names[l.id];
      linesEl.appendChild(row);
    });
    emptyEl.hidden = cart.length > 0;
    save();
  }

  function open() {
    panel.hidden = false;
    document.body.classList.add('cart-open');
    var x = panel.querySelector('.cart-x');
    if (x) x.focus({ preventScroll: true });
  }
  function close() {
    panel.hidden = true;
    document.body.classList.remove('cart-open');
  }

  document.addEventListener('click', function (e) {
    var t = e.target.closest ? e.target.closest('[data-add],[data-inc],[data-dec],[data-rm],[data-close]') : null;
    if (!t) return;
    if (t.hasAttribute('data-add')) {
      var id = t.getAttribute('data-add');
      var l = line(id);
      if (l) l.qty += 1; else cart.push({ id: id, qty: 1 });
      render();
      return;
    }
    if (t.hasAttribute('data-inc')) {
      var a = line(t.getAttribute('data-inc'));
      if (a) { a.qty += 1; render(); }
      return;
    }
    if (t.hasAttribute('data-dec')) {
      var b = line(t.getAttribute('data-dec'));
      if (b) {
        b.qty -= 1;
        if (b.qty < 1) cart = cart.filter(function (x) { return x.id !== b.id; });
        render();
      }
      return;
    }
    if (t.hasAttribute('data-rm')) {
      var rid = t.getAttribute('data-rm');
      cart = cart.filter(function (x) { return x.id !== rid; });
      render();
      return;
    }
    if (t.hasAttribute('data-close')) close();
  });

  if (openBtn) openBtn.addEventListener('click', open);
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && !panel.hidden) close();
  });

  if (copyBtn) copyBtn.addEventListener('click', function () {
    if (!cart.length) return;
    var txt = 'طلب من أولد لين:\n' + cart.map(function (l) {
      return ar(l.qty) + ' × ' + names[l.id] + ' — السعر من الفرع';
    }).join('\n') + '\n\nالإجمالي يُأكَّد في الفرع.';
    function done() {
      copiedEl.hidden = false;
      if (copiedEl.scrollIntoView) copiedEl.scrollIntoView({ block: 'nearest' });
      window.setTimeout(function () { copiedEl.hidden = true; }, 5000);
    }
    function fallback() {
      var ta = document.createElement('textarea');
      ta.value = txt;
      ta.setAttribute('readonly', '');
      ta.style.position = 'fixed';
      ta.style.top = '-1000px';
      document.body.appendChild(ta);
      ta.select();
      try { document.execCommand('copy'); } catch (e) {}
      document.body.removeChild(ta);
      done();
    }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(txt).then(done, fallback);
    } else {
      fallback();
    }
  });

  render();
})();
