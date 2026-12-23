(function () {
  var root = document.documentElement;
  var storageKey = 'weian-theme';
  var systemTheme = window.matchMedia('(prefers-color-scheme: dark)');
  var themeColor = document.querySelector('meta[name="theme-color"]');
  var choices = ['light', 'system', 'dark'];
  var choiceLabels = { light: '浅色模式', system: '跟随系统', dark: '深色模式' };
  var preference = 'system';

  try {
    preference = localStorage.getItem(storageKey);
  } catch (error) {}

  function applyTheme(choice) {
    preference = choices.indexOf(choice) !== -1 ? choice : 'system';
    root.setAttribute('data-theme', preference);

    var isDark = preference === 'dark' || (preference === 'system' && systemTheme.matches);
    themeColor.setAttribute('content', isDark ? '#181a1c' : '#ffffff');

    document.querySelectorAll('[data-theme-choice]').forEach(function (button) {
      button.setAttribute('aria-pressed', String(button.getAttribute('data-theme-choice') === preference));
    });

    var themeToggle = document.querySelector('.theme-toggle');
    if (themeToggle) {
      themeToggle.setAttribute('aria-label', '外观模式：' + choiceLabels[preference]);
    }
  }

  applyTheme(preference);

  document.addEventListener('DOMContentLoaded', function () {
    applyTheme(preference);

    var masthead = document.querySelector('.masthead');
    function updateMastheadHeight() {
      root.style.setProperty('--masthead-height', masthead.offsetHeight + 'px');
    }
    updateMastheadHeight();
    new ResizeObserver(updateMastheadHeight).observe(masthead);

    var switcher = document.querySelector('.theme-switcher');
    var themeToggle = switcher.querySelector('.theme-toggle');
    var themeOptions = switcher.querySelector('.theme-options');
    var nav = document.getElementById('site-nav');
    var navToggle = nav.querySelector('.nav-toggle');
    var visibleLinks = nav.querySelector('.visible-links');
    var navMenu = nav.querySelector('.hidden-links');
    var desktopLayout = window.matchMedia('(min-width: 48em)');
    var desktopHover = window.matchMedia('(hover: hover) and (pointer: fine)');
    var tappedLink;
    var tapTimeout;

    function setThemeMenu(open) {
      open = open && !desktopLayout.matches;
      themeToggle.setAttribute('aria-expanded', String(open));
      var optionsHidden = !desktopLayout.matches && !open;
      themeOptions.setAttribute('aria-hidden', String(optionsHidden));
      themeOptions.toggleAttribute('inert', optionsHidden);
    }

    function syncNavMenu() {
      var open = !navMenu.classList.contains('hidden') && !navToggle.classList.contains('hidden');
      navToggle.classList.toggle('close', open);
      navToggle.setAttribute('aria-expanded', String(open));
      navMenu.setAttribute('aria-hidden', String(!open));
      navMenu.toggleAttribute('inert', !open);
    }

    function closeNavMenu() {
      navMenu.classList.add('hidden');
      syncNavMenu();
    }

    setThemeMenu(false);
    syncNavMenu();

    new MutationObserver(syncNavMenu).observe(navMenu, { attributes: true, attributeFilter: ['class'] });

    themeToggle.addEventListener('click', function () {
      var open = themeToggle.getAttribute('aria-expanded') !== 'true';
      closeNavMenu();
      setThemeMenu(open);
    });

    navToggle.addEventListener('click', function () {
      setThemeMenu(false);
      syncNavMenu();
    });

    visibleLinks.addEventListener('click', function (event) {
      var link = event.target.closest('a');
      if (!link || desktopHover.matches) return;

      window.clearTimeout(tapTimeout);
      if (tappedLink && tappedLink !== link) tappedLink.classList.remove('is-tapped');
      tappedLink = link;
      tappedLink.classList.add('is-tapped');
      tapTimeout = window.setTimeout(function () {
        tappedLink.classList.remove('is-tapped');
        tappedLink = null;
      }, 400);
    });

    document.querySelectorAll('[data-theme-choice]').forEach(function (button) {
      button.addEventListener('click', function () {
        applyTheme(button.getAttribute('data-theme-choice'));

        try {
          localStorage.setItem(storageKey, preference);
        } catch (error) {}

        if (!desktopLayout.matches) {
          themeToggle.focus({ preventScroll: true });
          setThemeMenu(false);
        }
      });
    });

    document.addEventListener('click', function (event) {
      if (!switcher.contains(event.target)) {
        setThemeMenu(false);
      }
      if (!nav.contains(event.target) || navMenu.contains(event.target)) {
        closeNavMenu();
      }
    });

    document.addEventListener('keydown', function (event) {
      if (event.key !== 'Escape') return;

      if (themeToggle.getAttribute('aria-expanded') === 'true') {
        setThemeMenu(false);
        themeToggle.focus();
      } else if (navToggle.getAttribute('aria-expanded') === 'true') {
        closeNavMenu();
        navToggle.focus();
      }
    });

    window.addEventListener('resize', function () {
      if (desktopLayout.matches) setThemeMenu(false);
      else if (themeToggle.getAttribute('aria-expanded') !== 'true') setThemeMenu(false);
      syncNavMenu();
    });
  });

  function updateSystemTheme() {
    if (preference === 'system') {
      applyTheme(preference);
    }
  }

  if (systemTheme.addEventListener) {
    systemTheme.addEventListener('change', updateSystemTheme);
  } else {
    systemTheme.addListener(updateSystemTheme);
  }

  window.addEventListener('storage', function (event) {
    if (event.key === storageKey || event.key === null) {
      applyTheme(event.newValue);
    }
  });
})();
