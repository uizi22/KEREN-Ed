/* ==========================================================================
   KEREN — main.js
   1. 画像プレースホルダ（ファイルを置けば自動で写真に切り替わる）
   3. ヘッダー（スクロール／ハンバーガー）
   4. 言語切替 JA / EN
   5. スクロールで現れる
   6. FAQ アコーディオン
   7. ヒーローのマーキー（スライドを複製して継ぎ目をなくす）
   ========================================================================== */
(function () {
  'use strict';

  var d = document;

  /* ------------------------------------------------------------------
     1. 画像プレースホルダ
     ------------------------------------------------------------------ */
  function initPlaceholders(scope) {
    var imgs = (scope || d).querySelectorAll('.ph > img');

    Array.prototype.forEach.call(imgs, function (img) {
      var show = function () {
        if (img.naturalWidth > 0) {
          img.classList.add('is-loaded');
          img.parentNode.classList.remove('is-empty');
        }
      };
      var hide = function () {
        img.parentNode.classList.add('is-empty');
        // ガラスの下は読めないので、保存先をガラスの上に出す
        var host = img.closest && img.closest('.hero, .gband');
        if (host) {
          var note = host.querySelector('[data-files]');
          if (note) note.hidden = false;
        }
      };

      if (img.complete) {
        img.naturalWidth > 0 ? show() : hide();
      }
      img.addEventListener('load', show);
      img.addEventListener('error', hide);
    });
  }

  /* ------------------------------------------------------------------
     7. ヒーローのマーキー
     ------------------------------------------------------------------ */
  function initMarquee() {
    var track = d.querySelector('[data-marquee]');
    if (!track) return;

    // 3セットに複製する。真ん中の1セット分だけを動かすので、
    // track の端が画面に入らず、ループのつなぎ目が出ない。
    var slides = Array.prototype.slice.call(track.children);
    for (var n = 0; n < 2; n++) {
      slides.forEach(function (el) {
        var clone = el.cloneNode(true);
        clone.setAttribute('aria-hidden', 'true');
        track.appendChild(clone);
      });
    }

    initPlaceholders(track);
  }

  /* ------------------------------------------------------------------
     3. ヘッダー
     ------------------------------------------------------------------ */
  function initHeader() {
    var hdr = d.querySelector('.hdr');
    var burger = d.querySelector('.burger');
    if (!hdr) return;

    var hero = d.querySelector('.hero');
    if (hero) hdr.classList.add('over-hero');   // 白抜きにする

    var trigger = hero ? Math.min(window.innerHeight * 0.7, 620) : 12;

    var onScroll = function () {
      hdr.classList.toggle('is-solid', window.scrollY > trigger);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', function () {
      trigger = hero ? Math.min(window.innerHeight * 0.7, 620) : 12;
      onScroll();
    });

    if (burger) {
      burger.addEventListener('click', function () {
        var open = d.body.classList.toggle('is-menu');
        burger.setAttribute('aria-expanded', open ? 'true' : 'false');
        d.body.style.overflow = open ? 'hidden' : '';
      });

      d.querySelectorAll('.hdr__nav a').forEach(function (a) {
        a.addEventListener('click', function () {
          d.body.classList.remove('is-menu');
          d.body.style.overflow = '';
          burger.setAttribute('aria-expanded', 'false');
        });
      });
    }
  }

  /* ------------------------------------------------------------------
     4. 言語切替
     日本語を初期値とし、data-en に英語を持たせて差し替える。
        <p data-en="English text">日本語</p>
        <input data-en-ph="Your name" placeholder="お名前">
     ------------------------------------------------------------------ */
  var KEY = 'keren-lang';
  var ja = new WeakMap();

  function applyLang(lang) {
    var en = lang === 'en';

    d.querySelectorAll('[data-en]').forEach(function (el) {
      if (!ja.has(el)) ja.set(el, el.innerHTML);
      el.innerHTML = en ? el.getAttribute('data-en') : ja.get(el);
    });

    d.querySelectorAll('[data-en-ph]').forEach(function (el) {
      if (!ja.has(el)) ja.set(el, el.getAttribute('placeholder') || '');
      el.setAttribute('placeholder', en ? el.getAttribute('data-en-ph') : ja.get(el));
    });

    d.documentElement.lang = en ? 'en' : 'ja';
    d.body.setAttribute('data-lang', en ? 'en' : 'ja');

    d.querySelectorAll('.lang button').forEach(function (b) {
      b.classList.toggle('is-on', b.getAttribute('data-lang') === (en ? 'en' : 'ja'));
    });

    try { localStorage.setItem(KEY, en ? 'en' : 'ja'); } catch (e) {}
  }

  function initLang() {
    var saved = 'ja';
    try { saved = localStorage.getItem(KEY) || 'ja'; } catch (e) {}
    applyLang(saved);

    d.querySelectorAll('.lang button').forEach(function (b) {
      b.addEventListener('click', function () {
        applyLang(b.getAttribute('data-lang'));
      });
    });
  }

  /* ------------------------------------------------------------------
     8. 字幅をそろえる
     Ephemerae Deliciae の字間を広げて、上の KEREN と同じ幅にする。
     文字数が違うので CSS だけではそろわない。
     ------------------------------------------------------------------ */
  function inkWidth(el) {
    var r = d.createRange();
    r.selectNodeContents(el);
    var w = r.getBoundingClientRect().width;
    // letter-spacing は最後の1文字のうしろにも入るので、その分を引く
    return w - (parseFloat(getComputedStyle(el).letterSpacing) || 0);
  }

  /* centered が true のときだけ text-indent を入れる。
     中央そろえでは末尾に余る字間の分を左にも入れて釣り合いを取るが、
     左そろえで入れると、上の行と左端がずれてしまう。 */
  function fitWidth(target, el, centered) {
    var chars = el.textContent.trim().length - 1;
    if (chars < 1 || !target) return;

    el.style.letterSpacing = '0px';
    el.style.textIndent = '0px';

    var ls = (target - inkWidth(el)) / chars;
    // 詰めるほうにも少しだけ許す（元が上の行より長いとき）
    var min = -0.06 * (parseFloat(getComputedStyle(el).fontSize) || 12);

    for (var i = 0; i < 3; i++) {
      if (ls < min) ls = min;
      el.style.letterSpacing = ls + 'px';
      if (centered) el.style.textIndent = ls + 'px';
      var diff = target - inkWidth(el);
      if (Math.abs(diff) < 0.4) break;
      ls += diff / chars;
    }
  }

  function initLockups() {
    [['.hero__mark',    '.hero__sub',     true],
     ['.hdr__brand b',  '.hdr__brand i',  false]].forEach(function (set) {
      var top = d.querySelector(set[0]);
      var btm = d.querySelector(set[1]);
      if (!top || !btm) return;

      var run = function () { fitWidth(inkWidth(top), btm, set[2]); };
      run();

      window.addEventListener('resize', run);
      if (d.fonts && d.fonts.ready) d.fonts.ready.then(run);
    });
  }

  /* ------------------------------------------------------------------
     5. スクロールで現れる
     ------------------------------------------------------------------ */
  function initReveal() {
    var targets = d.querySelectorAll('.rv');
    if (!targets.length) return;

    if (!('IntersectionObserver' in window)) {
      targets.forEach(function (el) { el.classList.add('is-in'); });
      return;
    }

    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) {
          e.target.classList.add('is-in');
          io.unobserve(e.target);
        }
      });
    }, { rootMargin: '0px 0px -12% 0px', threshold: 0.06 });

    targets.forEach(function (el) { io.observe(el); });
  }

  /* ------------------------------------------------------------------
     6. FAQ
     ------------------------------------------------------------------ */
  function initFaq() {
    d.querySelectorAll('.faq__q').forEach(function (q) {
      q.addEventListener('click', function () {
        var open = q.getAttribute('aria-expanded') === 'true';
        q.setAttribute('aria-expanded', open ? 'false' : 'true');
      });
    });
  }

  /* ------------------------------------------------------------------ */
  d.addEventListener('DOMContentLoaded', function () {
    initMarquee();
    initPlaceholders();
    initHeader();
    initLang();
    initLockups();
    initReveal();
    initFaq();
  });
})();
