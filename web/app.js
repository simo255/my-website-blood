(function () {
  'use strict';

  var root = document.documentElement;
  var body = document.body;
  var page = body.dataset.page || 'home';
  var lang = root.lang === 'fr' ? 'fr' : 'en';
  var media = window.matchMedia('(prefers-color-scheme: dark)');
  var langButtons = Array.prototype.slice.call(document.querySelectorAll('.lang-btn'));
  var themeToggle = document.getElementById('theme-toggle');

  function getStorage(key) {
    try { return window.localStorage.getItem(key); } catch (e) { return null; }
  }
  function setStorage(key, value) {
    try { window.localStorage.setItem(key, value); } catch (e) {}
  }
  function removeStorage(key) {
    try { window.localStorage.removeItem(key); } catch (e) {}
  }

  function readStoredTheme() {
    var value = getStorage('color-scheme');
    return value === 'light' || value === 'dark' ? value : null;
  }

  function computeTheme() {
    var stored = readStoredTheme();
    if (stored) return stored;
    return media.matches ? 'dark' : 'light';
  }

  function setMetaTheme(value) {
    var meta = document.querySelector('meta[name="color-scheme"]');
    if (meta) meta.content = value;
  }

  function updateThemeButton() {
    if (!themeToggle) return;
    var dark = computeTheme() === 'dark';
    var label = dark
      ? (lang === 'fr' ? themeToggle.dataset.lightLabelFr : themeToggle.dataset.lightLabelEn)
      : (lang === 'fr' ? themeToggle.dataset.darkLabelFr : themeToggle.dataset.darkLabelEn);
    var title = dark
      ? (lang === 'fr' ? themeToggle.dataset.lightTitleFr : themeToggle.dataset.lightTitleEn)
      : (lang === 'fr' ? themeToggle.dataset.darkTitleFr : themeToggle.dataset.darkTitleEn);
    if (label) themeToggle.setAttribute('aria-label', label);
    if (title) themeToggle.setAttribute('title', title);
  }

  function applyStoredTheme() {
    var stored = readStoredTheme();
    var resolved = stored || (media.matches ? 'dark' : 'light');
    root.dataset.theme = resolved;
    setMetaTheme(stored || 'light dark');
    updateThemeButton();
  }

  function applyLang() {
    root.lang = lang;
    langButtons.forEach(function (button) {
      var active = button.dataset.lang === lang;
      button.classList.toggle('active', active);
      button.setAttribute('aria-pressed', active ? 'true' : 'false');
    });
    document.querySelectorAll('[data-label-en]').forEach(function (el) {
      var value = lang === 'fr' ? el.dataset.labelFr : el.dataset.labelEn;
      if (value) el.setAttribute('aria-label', value);
    });
    document.querySelectorAll('[data-title-en]').forEach(function (el) {
      var value = lang === 'fr' ? el.dataset.titleFr : el.dataset.titleEn;
      if (value) el.setAttribute('title', value);
    });
    document.querySelectorAll('[data-lang-heading]').forEach(function (el) {
      el.lang = lang;
    });
    document.querySelectorAll('[data-en-href]').forEach(function (el) {
      el.setAttribute('href', lang === 'fr' ? el.dataset.frHref : el.dataset.enHref);
    });
    document.title = lang === 'fr' ? body.dataset.pageTitleFr : body.dataset.pageTitleEn;
    updateThemeButton();
  }

  langButtons.forEach(function (button) {
    button.addEventListener('click', function () {
      lang = button.dataset.lang === 'fr' ? 'fr' : 'en';
      setStorage('mb-site-lang', lang);
      applyLang();
    });
  });

  if (themeToggle) {
    themeToggle.addEventListener('click', function () {
      var current = computeTheme();
      var target = current === 'dark' ? 'light' : 'dark';
      var system = media.matches ? 'dark' : 'light';
      if (target === system) {
        removeStorage('color-scheme');
        setMetaTheme('light dark');
      } else {
        setStorage('color-scheme', target);
        setMetaTheme(target);
      }
      root.dataset.theme = target;
      updateThemeButton();
    });
  }

  if (media.addEventListener) {
    media.addEventListener('change', function () {
      if (!readStoredTheme()) applyStoredTheme();
    });
  }
  window.addEventListener('storage', function (event) {
    if (event.key === 'color-scheme') applyStoredTheme();
  });

  var menuToggle = document.getElementById('menu-toggle');
  var nav = document.getElementById('navigation');
  var header = document.getElementById('site-header');
  var menuIcon = document.getElementById('menu-icon-path');

  function setMenu(open) {
    if (!nav || !menuToggle) return;
    nav.classList.toggle('open', open);
    menuToggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    if (menuIcon) menuIcon.setAttribute('d', open ? 'M5 5L19 19M19 5L5 19' : 'M3 6H21M3 12H21M3 18H21');
    if (open) {
      var first = nav.querySelector('.nav-link');
      if (first) first.focus();
    }
  }

  if (menuToggle && nav) {
    menuToggle.addEventListener('click', function () {
      setMenu(!nav.classList.contains('open'));
    });
  }
  document.addEventListener('keydown', function (event) {
    if (event.key === 'Escape' && nav && nav.classList.contains('open')) {
      setMenu(false);
      if (menuToggle) menuToggle.focus();
    }
  });
  if (header && nav) {
    header.addEventListener('focusout', function (event) {
      if (nav.classList.contains('open') && !header.contains(event.relatedTarget)) setMenu(false);
    });
    nav.addEventListener('click', function (event) {
      if (event.target.closest && event.target.closest('a')) setMenu(false);
    });
  }

  function setActiveSection(id) {
    document.querySelectorAll('.nav-link[data-section]').forEach(function (link) {
      var active = link.dataset.section === id;
      link.classList.toggle('active', active);
      if (active) link.setAttribute('aria-current', 'location');
      else link.removeAttribute('aria-current');
    });
  }

  var scrollObserver = null;
  function setupScrollSpy() {
    if (page !== 'home' || !('IntersectionObserver' in window)) return;
    if (scrollObserver) scrollObserver.disconnect();
    var ids = ['top', 'experience', 'about', 'projects', 'writing'];
    var elements = ids.map(function (id) { return document.getElementById(id); }).filter(Boolean);
    if (!elements.length) return;
    scrollObserver = new IntersectionObserver(function (entries) {
      var visible = entries.filter(function (entry) { return entry.isIntersecting; })
        .sort(function (a, b) { return b.intersectionRatio - a.intersectionRatio; });
      if (visible.length > 0) setActiveSection(visible[0].target.id);
    }, {
      rootMargin: '-110px 0px -' + Math.max(0, window.innerHeight - 112) + 'px 0px',
      threshold: 0
    });
    elements.forEach(function (el) { scrollObserver.observe(el); });
  }

  var resizeTimer = null;
  window.addEventListener('resize', function () {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(setupScrollSpy, 150);
  });

  var lastDialogTrigger = null;
  document.querySelectorAll('[data-dialog-open]').forEach(function (button) {
    button.addEventListener('click', function () {
      var dialog = document.getElementById(button.dataset.dialogOpen);
      if (dialog && typeof dialog.showModal === 'function') {
        lastDialogTrigger = button;
        dialog.showModal();
        document.body.style.overflow = 'hidden';
      }
    });
  });
  document.querySelectorAll('dialog.detail-dialog').forEach(function (dialog) {
    dialog.addEventListener('click', function (event) {
      if (event.target === dialog) dialog.close();
    });
    dialog.addEventListener('close', function () {
      document.body.style.overflow = '';
      if (lastDialogTrigger) {
        lastDialogTrigger.focus();
        lastDialogTrigger = null;
      }
    });
    dialog.querySelectorAll('[data-dialog-close]').forEach(function (button) {
      button.addEventListener('click', function () { dialog.close(); });
    });
  });

  var courseToggles = document.querySelectorAll('[data-course-toggle]');
  function setCourses(open) {
    root.dataset.courses = open ? 'open' : 'closed';
    courseToggles.forEach(function (button) {
      button.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
  }
  courseToggles.forEach(function (button) {
    button.addEventListener('click', function () {
      setCourses(root.dataset.courses !== 'open');
    });
  });

  var copyButton = document.getElementById('copy-email');
  var copyTimer = null;
  if (copyButton) {
    copyButton.addEventListener('click', function () {
      var email = body.dataset.email || '';
      var status = document.getElementById('copy-status');
      function showCopied() {
        copyButton.classList.add('copied');
        if (status) status.textContent = lang === 'fr' ? status.dataset.fr : status.dataset.en;
        clearTimeout(copyTimer);
        copyTimer = setTimeout(function () {
          copyButton.classList.remove('copied');
          if (status) status.textContent = '';
        }, 2200);
      }
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(email).then(showCopied).catch(function () {
          window.location.href = 'mailto:' + email;
        });
      } else {
        window.location.href = 'mailto:' + email;
      }
    });
  }

  document.querySelectorAll('[data-back-to-top]').forEach(function (link) {
    link.addEventListener('click', function (event) {
      event.preventDefault();
      window.scrollTo(0, 0);
    });
  });

  applyLang();
  applyStoredTheme();
  if (page === 'home') setTimeout(setupScrollSpy, 120);
})();
