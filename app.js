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
