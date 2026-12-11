/* ===================================================================
   视觉特效 effects.js —— 无依赖、渐进增强
   深色模式 / 阅读进度 / 滚动淡入 / 卡片光斑 / 目录高亮 /
   代码复制 / 阅读时长 / 回到顶部 / 吸顶阴影
   =================================================================== */
(function () {
  'use strict';

  var doc = document;
  var root = doc.documentElement;
  var reduceMotion =
    window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var $ = function (sel, ctx) {
    return (ctx || doc).querySelector(sel);
  };
  var $$ = function (sel, ctx) {
    return Array.prototype.slice.call((ctx || doc).querySelectorAll(sel));
  };

  /* ---------------- 1. 深色模式 ---------------- */
  var THEME_KEY = 'fx-theme';

  function currentTheme() {
    return root.getAttribute('data-theme') === 'dark' ? 'dark' : 'light';
  }

  function syncGiscus(theme) {
    var frame = doc.querySelector('iframe.giscus-frame');
    if (frame && frame.contentWindow) {
      try {
        frame.contentWindow.postMessage(
          { giscus: { setConfig: { theme: theme === 'dark' ? 'dark' : 'light' } } },
          'https://giscus.app'
        );
      } catch (e) {}
    }
  }

  function setTheme(theme) {
    root.setAttribute('data-theme', theme);
    try {
      localStorage.setItem(THEME_KEY, theme);
    } catch (e) {}

    var btn = $('.theme-toggle');
    if (btn) {
      btn.textContent = theme === 'dark' ? '\u2600' : '\u263E';
      btn.setAttribute('aria-label', theme === 'dark' ? '切换到浅色模式' : '切换到深色模式');
      btn.setAttribute('title', theme === 'dark' ? '切换到浅色模式' : '切换到深色模式');
    }
    var meta = $('meta[name="theme-color"]');
    if (meta) meta.setAttribute('content', theme === 'dark' ? '#0d1117' : '#ffffff');
    var cs = $('meta[name="color-scheme"]');
    if (cs) cs.setAttribute('content', theme === 'dark' ? 'dark light' : 'light dark');

    syncGiscus(theme);
  }

  (function initTheme() {
    var btn = $('.theme-toggle');
    if (!btn) return;
    if (!root.getAttribute('data-theme')) {
      var saved = null;
      try {
        saved = localStorage.getItem(THEME_KEY);
      } catch (e) {}
      if (!saved) {
        saved =
          window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches
            ? 'dark'
            : 'light';
      }
      root.setAttribute('data-theme', saved);
    }
    setTheme(currentTheme());
    btn.addEventListener('click', function () {
      setTheme(currentTheme() === 'dark' ? 'light' : 'dark');
    });
  })();

  /* ---------------- 2. 阅读进度条 ---------------- */
  var progress = doc.createElement('div');
  progress.id = 'fx-progress';
  doc.body.appendChild(progress);

  /* ---------------- 3. 回到顶部 ---------------- */
  var toTop = doc.createElement('button');
  toTop.id = 'fx-top';
  toTop.type = 'button';
  toTop.setAttribute('aria-label', '回到顶部');
  toTop.setAttribute('title', '回到顶部');
  toTop.textContent = '\u2191';
  doc.body.appendChild(toTop);
  toTop.addEventListener('click', function () {
    window.scrollTo({ top: 0, behavior: reduceMotion ? 'auto' : 'smooth' });
  });

  /* ---------------- 4. 文章目录 + 滚动高亮 ---------------- */
  var content = $('.post-content');
  var spyTargets = [];
  var spyLinks = [];

  if (content) {
    var headings = $$('h2, h3', content);
    if (headings.length >= 3) {
      var nav = doc.createElement('nav');
      nav.className = 'fx-toc';
      nav.setAttribute('aria-label', '文章目录');

      var head = doc.createElement('div');
      head.className = 'fx-toc-head';
      head.setAttribute('role', 'button');
      head.setAttribute('tabindex', '0');
      head.setAttribute('aria-expanded', 'true');
      head.innerHTML =
        '<span>目录</span><span class="fx-toc-caret" aria-hidden="true">\u25BE</span>';

      var body = doc.createElement('div');
      body.className = 'fx-toc-body';

      var list = doc.createElement('ol');
      headings.forEach(function (h, i) {
        if (!h.id) h.id = 'fx-sec-' + (i + 1);
        var li = doc.createElement('li');
        li.className = h.tagName === 'H3' ? 'fx-lvl-3' : 'fx-lvl-2';
        var a = doc.createElement('a');
        a.href = '#' + h.id;
        a.textContent = h.textContent.replace(/^\s+|\s+$/g, '');
        a.addEventListener('click', function () {
          $$('a', list).forEach(function (x) {
            x.classList.remove('fx-active');
          });
          a.classList.add('fx-active');
        });
        li.appendChild(a);
        list.appendChild(li);
        spyTargets.push(h);
        spyLinks.push(a);
      });

      body.appendChild(list);
      nav.appendChild(head);
      nav.appendChild(body);

      var toggleToc = function () {
        var collapsed = nav.classList.toggle('fx-collapsed');
        head.setAttribute('aria-expanded', collapsed ? 'false' : 'true');
      };
      head.addEventListener('click', toggleToc);
      head.addEventListener('keydown', function (e) {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          toggleToc();
        }
      });

      if (content.parentNode) content.parentNode.insertBefore(nav, content);
    }
  }

  function updateSpy() {
    if (!spyTargets.length) return;
    var offset = 110;
    var active = 0;
    for (var i = 0; i < spyTargets.length; i++) {
      if (spyTargets[i].getBoundingClientRect().top <= offset) active = i;
    }
    // 滚动到底部时高亮最后一节
    if (
      window.innerHeight + window.pageYOffset >=
      doc.documentElement.scrollHeight - 4
    ) {
      active = spyTargets.length - 1;
    }
    spyLinks.forEach(function (a, i) {
      a.classList.toggle('fx-active', i === active);
    });
  }

  /* ---------------- 5. 滚动淡入 ---------------- */
  if (!reduceMotion && 'IntersectionObserver' in window) {
    var revealSelectors = [
      '.post-list > li',
      '.post-header',
      '.post-content > h2',
      '.post-content > h3',
      '.table-wrap',
      '.post-content > blockquote',
      '.cat-heading'
    ];
    var revealEls = $$(revealSelectors.join(','));
    if (revealEls.length) {
      var io = new IntersectionObserver(
        function (entries) {
          entries.forEach(function (entry) {
            if (entry.isIntersecting) {
              entry.target.classList.add('fx-in');
              io.unobserve(entry.target);
            }
          });
        },
        { rootMargin: '0px 0px -6% 0px', threshold: 0.04 }
      );
      revealEls.forEach(function (el, i) {
        el.classList.add('fx-reveal');
        el.style.transitionDelay = (i % 5) * 45 + 'ms';
        io.observe(el);
      });
    }
  }

  /* ---------------- 6. 卡片跟随光斑 ---------------- */
  $$('.post-list > li').forEach(function (card) {
    card.addEventListener('mousemove', function (e) {
      var r = card.getBoundingClientRect();
      card.style.setProperty('--mx', e.clientX - r.left + 'px');
      card.style.setProperty('--my', e.clientY - r.top + 'px');
    });
  });

  /* ---------------- 7. 代码块复制 ---------------- */
  $$('.post-content pre, .page-content pre').forEach(function (pre) {
    var btn = doc.createElement('button');
    btn.type = 'button';
    btn.className = 'fx-copy';
    btn.textContent = '复制';

    btn.addEventListener('click', function () {
      var codeEl = pre.querySelector('code');
      var text = codeEl ? codeEl.innerText : pre.innerText;
      var done = function () {
        btn.textContent = '已复制';
        btn.classList.add('fx-done');
        setTimeout(function () {
          btn.textContent = '复制';
          btn.classList.remove('fx-done');
        }, 1800);
      };
      var fallback = function () {
        var ta = doc.createElement('textarea');
        ta.value = text;
        ta.style.position = 'fixed';
        ta.style.top = '-1000px';
        ta.style.opacity = '0';
        doc.body.appendChild(ta);
        ta.select();
        try {
          doc.execCommand('copy');
          done();
        } catch (e) {
          btn.textContent = '复制失败';
        }
        doc.body.removeChild(ta);
      };
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(done, fallback);
      } else {
        fallback();
      }
    });

    pre.appendChild(btn);
  });

  /* ---------------- 8. 阅读时长 ---------------- */
  if (content) {
    var meta = $('.post-meta');
    if (meta) {
      var text = content.innerText || content.textContent || '';
      var cn = (text.match(/[\u4e00-\u9fa5]/g) || []).length;
      var words = (text.match(/[A-Za-z0-9]+/g) || []).length;
      var minutes = Math.max(1, Math.round(cn / 400 + words / 200));
      var span = doc.createElement('span');
      span.className = 'fx-readtime';
      span.textContent = ' \u00B7 \u7EA6 ' + minutes + ' \u5206\u949F\u8BFB\u5B8C';
      meta.appendChild(span);
    }
  }

  /* ---------------- 9. 滚动联动（进度 / 吸顶阴影 / 回顶 / 目录） ---------------- */
  var header = $('.site-header');
  var ticking = false;

  function onFrame() {
    ticking = false;
    var y = window.pageYOffset || doc.documentElement.scrollTop || 0;
    var max = doc.documentElement.scrollHeight - window.innerHeight;
    var pct = max > 0 ? Math.min(100, Math.max(0, (y / max) * 100)) : 0;

    progress.style.width = pct + '%';

    if (header) header.classList.toggle('fx-scrolled', y > 6);
    toTop.classList.toggle('fx-show', y > 420);

    updateSpy();
  }

  function requestFrame() {
    if (ticking) return;
    ticking = true;
    window.requestAnimationFrame(onFrame);
  }

  window.addEventListener('scroll', requestFrame, { passive: true });
  window.addEventListener('resize', requestFrame);
  requestFrame();

  /* ---------------- 10. 让 giscus 跟随主题 ---------------- */
  window.addEventListener('load', function () {
    syncGiscus(currentTheme());
    setTimeout(function () {
      syncGiscus(currentTheme());
    }, 2200);
  });
})();
