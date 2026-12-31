/* HOSSEIN NAFARIEH STUDIO — Pure Vanilla JS (zero dependencies, works via file:// and GitHub Pages) */
(function () {
  'use strict';

  var WHATSAPP_NUMBER = '989192627119';

  function buildWaUrl(text) {
    return 'https://wa.me/' + WHATSAPP_NUMBER + '?text=' + encodeURIComponent(text);
  }

  // 1. Mobile Navigation Drawer
  var menuBtn = document.querySelector('[data-menu-open]');
  var drawer = document.getElementById('mobile-nav-drawer');
  var menuCloseBtns = document.querySelectorAll('[data-menu-close]');

  if (menuBtn && drawer) {
    menuBtn.addEventListener('click', function () {
      if (typeof drawer.showModal === 'function') {
        if (!drawer.open) drawer.showModal();
      } else {
        drawer.setAttribute('open', '');
      }
      menuBtn.setAttribute('aria-expanded', 'true');
    });
    drawer.addEventListener('close', function () {
      menuBtn.setAttribute('aria-expanded', 'false');
    });
    drawer.addEventListener('click', function (e) {
      if (e.target === drawer) drawer.close();
    });
    menuCloseBtns.forEach(function (btn) {
      btn.addEventListener('click', function () {
        drawer.close();
      });
    });
  }

  // 2. Hero Showreel click-to-play
  var showreelBtn = document.querySelector('[data-showreel-play]');
  if (showreelBtn) {
    showreelBtn.addEventListener('click', function () {
      var wrap = showreelBtn.parentElement;
      var src = showreelBtn.getAttribute('data-embed-url');
      if (!wrap || !src) return;
      wrap.innerHTML =
        '<iframe src="' +
        src +
        '" title="شوریل رسمی استودیو حسین نفریه" class="h-full w-full border-0" allow="accelerometer; autoplay; encrypted-media; gyroscope; picture-in-picture" allowfullscreen></iframe>';
    });
  }

  // 3. Portfolio Category Filter Tabs (only Video, Web Design, 360 Virtual Tour)
  var portfolioTabs = document.querySelectorAll('[data-portfolio-tab]');
  var portfolioCards = document.querySelectorAll('[data-portfolio-cat]');
  if (portfolioTabs.length > 0 && portfolioCards.length > 0) {
    function activatePortfolioTab(slug) {
      portfolioTabs.forEach(function (t) {
        var active = t.getAttribute('data-portfolio-tab') === slug;
        t.setAttribute('aria-selected', active ? 'true' : 'false');
        t.classList.toggle('hns-tab-active', active);
      });
      document.querySelectorAll('[data-portfolio-cat]').forEach(function (c) {
        var cat = c.getAttribute('data-portfolio-cat');
        c.classList.toggle('hns-hidden', cat !== slug);
      });
    }
    portfolioTabs.forEach(function (tab) {
      tab.addEventListener('click', function () {
        activatePortfolioTab(tab.getAttribute('data-portfolio-tab'));
      });
    });
    activatePortfolioTab('video-reels');
  }

  // 4. Blog Category Filter Tabs
  var blogTabs = document.querySelectorAll('[data-blog-tab]');
  var blogCards = document.querySelectorAll('[data-blog-cat]');
  if (blogTabs.length > 0 && blogCards.length > 0) {
    blogTabs.forEach(function (tab) {
      tab.addEventListener('click', function () {
        var slug = tab.getAttribute('data-blog-tab');
        blogTabs.forEach(function (t) {
          var active = t === tab;
          t.setAttribute('aria-selected', active ? 'true' : 'false');
          t.classList.toggle('hns-tab-active', active);
        });
        blogCards.forEach(function (c) {
          var show = slug === 'all' || c.getAttribute('data-blog-cat') === slug;
          c.classList.toggle('hns-hidden', !show);
        });
      });
    });
  }

  // 5. Lightbox Preview Modal (bare 412x844 mobile view + single exit button for websites)
  var lightbox = document.getElementById('hns-lightbox');
  function closeLightbox() {
    if (!lightbox) return;
    lightbox.innerHTML = '';
    if (lightbox.open) lightbox.close();
  }
  if (lightbox) {
    lightbox.addEventListener('click', function (e) {
      if (e.target === lightbox) closeLightbox();
    });
    lightbox.addEventListener('close', function () {
      lightbox.innerHTML = '';
    });
  }

  document.querySelectorAll('[data-preview-trigger]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      if (!lightbox) return;
      var kind = btn.getAttribute('data-kind') || 'image';
      var url = btn.getAttribute('data-url') || '';
      var title = btn.getAttribute('data-title') || 'پیش‌نمایش';
      var subtitle = btn.getAttribute('data-subtitle') || '';

      if (kind === 'website') {
        lightbox.className =
          'relative h-[min(92dvh,844px)] w-[min(95vw,412px)] overflow-hidden rounded-2xl border border-[#29292E] bg-[#0B0B0D] p-0 text-[#F5F3EF] shadow-2xl';
        lightbox.innerHTML =
          '<div class="relative h-full w-full bg-[#0B0B0D]">' +
          '<button type="button" data-lightbox-close aria-label="خروج" title="خروج" class="absolute top-3 left-3 z-10 inline-flex h-10 w-10 items-center justify-center rounded-full border border-[#C5A46D]/70 bg-[#0B0B0D]/90 text-[#F5F3EF] shadow-lg backdrop-blur-sm hover:bg-[#C5A46D] hover:text-[#0B0B0D] transition-colors">✕</button>' +
          '<iframe src="' +
          url +
          '" title="' +
          title +
          '" class="h-full w-full border-0 bg-[#0B0B0D]" allowfullscreen></iframe></div>';
      } else {
        lightbox.className =
          'w-[min(94vw,980px)] rounded-2xl border border-[#29292E] bg-[#151519] p-0 text-[#F5F3EF] shadow-2xl';
        var body =
          kind === 'embed'
            ? '<div class="aspect-video w-full overflow-hidden rounded-xl border border-[#29292E] bg-[#0B0B0D]"><iframe src="' +
              url +
              '" title="' +
              title +
              '" class="h-full w-full border-0" allowfullscreen></iframe></div>'
            : '<img src="' +
              url +
              '" alt="' +
              title +
              '" class="mx-auto max-h-[72dvh] w-auto rounded-xl object-contain" />';
        lightbox.innerHTML =
          '<div class="flex flex-col">' +
          '<div class="flex items-center justify-between gap-4 border-b border-[#29292E] px-5 py-4">' +
          '<div class="min-w-0"><h2 class="truncate text-base sm:text-lg font-bold text-[#F5F3EF]">' +
          title +
          '</h2>' +
          (subtitle ? '<p class="truncate text-xs sm:text-sm text-[#99999F] mt-0.5">' + subtitle + '</p>' : '') +
          '</div>' +
          '<button type="button" data-lightbox-close aria-label="بستن پیش‌نمایش" class="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-[#29292E] bg-[#1D1D22] text-[#F5F3EF] hover:border-[#C5A46D]">✕</button>' +
          '</div><div class="bg-[#0B0B0D] p-3 sm:p-5">' +
          body +
          '</div></div>';
      }

      var closeBtn = lightbox.querySelector('[data-lightbox-close]');
      if (closeBtn) closeBtn.addEventListener('click', closeLightbox);
      if (typeof lightbox.showModal === 'function') lightbox.showModal();
    });
  });

  // 6. Consultation Modal Form (dropdown service + required 11-digit phone -> WhatsApp)
  function normalizeDigits(str) {
    return (str || '')
      .replace(/[۰-۹]/g, function (d) { return String(d.charCodeAt(0) - 1776); })
      .replace(/[٠-٩]/g, function (d) { return String(d.charCodeAt(0) - 1632); })
      .replace(/[^\d+]/g, '');
  }

  function normalizePhone(raw) {
    var s = normalizeDigits(raw);
    if (s.indexOf('+98') === 0) s = '0' + s.slice(3);
    else if (s.indexOf('0098') === 0) s = '0' + s.slice(4);
    else if (s.indexOf('98') === 0 && s.length === 12) s = '0' + s.slice(2);
    return s;
  }

  function isValidIranMobile(raw) {
    var p = normalizePhone(raw);
    return /^09\d{9}$/.test(p);
  }

  var estimateForm = document.querySelector('[data-quick-estimate]');
  if (estimateForm) {
    var estService = estimateForm.querySelector('[data-est-service]');
    var estName = estimateForm.querySelector('[data-est-name]');
    var estPhone = estimateForm.querySelector('[data-est-phone]');
    var estNotes = estimateForm.querySelector('[data-est-notes]');
    var estError = estimateForm.querySelector('[data-est-error]');
    var estSubmit = estimateForm.querySelector('[data-est-whatsapp]');

    function updateEstimateLink(showError) {
      var serviceVal = estService ? estService.value : 'مشاوره عمومی';
      var phoneRaw = estPhone ? estPhone.value : '';
      var phoneOk = isValidIranMobile(phoneRaw);
      var cleanPhone = normalizePhone(phoneRaw);

      if (estSubmit) {
        estSubmit.classList.toggle('hns-btn-disabled', !phoneOk);
        estSubmit.setAttribute('aria-disabled', phoneOk ? 'false' : 'true');
      }
      if (estPhone) {
        estPhone.classList.toggle('hns-input-invalid', Boolean(showError && !phoneOk));
      }
      if (estError) {
        estError.classList.toggle('hns-hidden', !(showError && !phoneOk));
      }

      var lines = [
        'سلام استودیو حسین نفریه، درخواست مشاوره رایگان دارم:',
        'خدمت موردنظر: ' + serviceVal,
      ];
      if (estName && estName.value.trim()) lines.push('نام و نام خانوادگی: ' + estName.value.trim());
      if (phoneOk) lines.push('شماره تماس: ' + cleanPhone);
      if (estNotes && estNotes.value.trim()) lines.push('توضیحات: ' + estNotes.value.trim());
      if (estSubmit) estSubmit.setAttribute('href', buildWaUrl(lines.join('\n')));
      return phoneOk;
    }

    if (estService) estService.addEventListener('change', function () { updateEstimateLink(false); });
    if (estName) estName.addEventListener('input', function () { updateEstimateLink(false); });
    if (estNotes) estNotes.addEventListener('input', function () { updateEstimateLink(false); });
    if (estPhone) {
      estPhone.addEventListener('input', function () {
        var ok = updateEstimateLink(false);
        if (ok && estError) estError.classList.add('hns-hidden');
      });
    }
    if (estSubmit) {
      estSubmit.addEventListener('click', function (e) {
        if (!updateEstimateLink(true)) {
          e.preventDefault();
          if (estPhone) estPhone.focus();
        } else if (estError) {
          estError.textContent = 'درخواست شما آماده شد؛ در حال انتقال به واتساپ...';
          estError.className = 'hns-success';
          setTimeout(function () {
            estError.textContent = 'لطفاً شماره تماس معتبر ۱۱ رقمی (شروع با 09) وارد کنید.';
            estError.className = 'hns-error hns-hidden';
          }, 3000);
        }
      });
    }
    updateEstimateLink(false);
  }

  // 7. WhatsApp-only Consultation Form (contact.html & virtual-tour.html)
  document.querySelectorAll('[data-wa-form]').forEach(function (form) {
    var topic = form.getAttribute('data-wa-topic') || 'مشاوره و ارسال پیام در واتساپ';
    var cta = form.querySelector('[data-wa-submit]');
    var inputs = form.querySelectorAll('input, textarea, select');

    function updateWaForm() {
      var lines = ['سلام استودیو حسین نفریه،', 'خدمت / موضوع: ' + topic];
      inputs.forEach(function (el) {
        var val = (el.value || '').trim();
        var label = el.getAttribute('data-field-label');
        if (val && label) lines.push(label + ': ' + val);
      });
      if (cta) cta.setAttribute('href', buildWaUrl(lines.join('\n')));
    }
    inputs.forEach(function (el) {
      el.addEventListener('input', updateWaForm);
      el.addEventListener('change', updateWaForm);
    });
    updateWaForm();
  });

  // 8. Copy Phone Button
  document.querySelectorAll('[data-copy-phone]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var phone = btn.getAttribute('data-copy-phone') || '09192627119';
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(phone).then(function () {
          var original = btn.textContent;
          btn.textContent = 'کپی شد ✓';
          setTimeout(function () {
            btn.textContent = original;
          }, 2200);
        });
      }
    });
  });

  // 9. Interactive Pannellum 360° Virtual Tour Viewer (lazy-initialized on viewport entry or click)
  document.querySelectorAll('[data-tour-viewer]').forEach(function (container) {
    var scenesRaw = container.getAttribute('data-scenes');
    if (!scenesRaw) return;
    var scenesList;
    try {
      scenesList = JSON.parse(scenesRaw);
    } catch (e) {
      return;
    }
    var mountEl = container.querySelector('[data-pano-canvas]');
    if (!mountEl || !scenesList[0]) return;

    var initialized = false;
    var viewer = null;
    var pendingSceneKey = null;

    function initViewer(initialKey) {
      if (initialized || typeof window.pannellum === 'undefined') return;
      initialized = true;
      var scenesMap = {};
      scenesList.forEach(function (sc) {
        scenesMap[sc.key] = {
          title: sc.title,
          type: 'equirectangular',
          panorama: sc.panorama,
          hfov: 100,
          pitch: 0,
          yaw: 0,
          hotSpots: (sc.hotspots || []).map(function (hs) {
            return {
              pitch: hs.pitch || 0,
              yaw: hs.yaw || 0,
              type: hs.target ? 'scene' : 'info',
              text: hs.text,
              sceneId: hs.target || undefined,
            };
          }),
        };
      });
      viewer = window.pannellum.viewer(mountEl, {
        default: {
          firstScene: initialKey || scenesList[0].key,
          sceneFadeDuration: 700,
          autoLoad: true,
          showControls: true,
          compass: true,
        },
        scenes: scenesMap,
      });
      if (pendingSceneKey && viewer.loadScene) {
        viewer.loadScene(pendingSceneKey);
        pendingSceneKey = null;
      }
    }

    var sceneButtons = container.querySelectorAll('[data-scene-btn]');
    sceneButtons.forEach(function (btn) {
      btn.addEventListener('click', function () {
        var key = btn.getAttribute('data-scene-btn');
        if (!initialized) {
          initViewer(key);
        } else if (key && viewer && viewer.loadScene) {
          viewer.loadScene(key);
        } else {
          pendingSceneKey = key;
        }
        sceneButtons.forEach(function (b) {
          var active = b === btn;
          b.setAttribute('aria-pressed', active ? 'true' : 'false');
          b.classList.toggle('hns-tab-active', active);
        });
      });
    });

    container.addEventListener('pointerdown', function () {
      if (!initialized) initViewer(scenesList[0].key);
    }, { once: true, passive: true });

    if (typeof IntersectionObserver !== 'undefined') {
      var panoIo = new IntersectionObserver(function (entries, obs) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            initViewer(scenesList[0].key);
            obs.unobserve(entry.target);
          }
        });
      }, { rootMargin: '250px 0px' });
      panoIo.observe(container);
    } else {
      initViewer(scenesList[0].key);
    }
  });

  // 10. Consultation Modal Popup (open from any [data-open-consult], close via X / backdrop / ESC)
  (function () {
    var modal = document.getElementById('hns-consult-modal');
    if (!modal) return;
    var closeBtn = modal.querySelector('[data-consult-close]');

    function openConsultModal(serviceLabel) {
      if (serviceLabel) {
        var sel = modal.querySelector('[data-est-service]');
        if (sel) {
          sel.value = serviceLabel;
          sel.dispatchEvent(new Event('change', { bubbles: true }));
        }
      }
      if (typeof modal.showModal === 'function') {
        if (!modal.open) modal.showModal();
      } else {
        modal.setAttribute('open', '');
      }
    }

    function closeConsultModal() {
      if (typeof modal.close === 'function' && modal.open) {
        modal.close();
      } else {
        modal.removeAttribute('open');
      }
    }

    document.querySelectorAll('[data-open-consult]').forEach(function (trigger) {
      trigger.addEventListener('click', function (e) {
        e.preventDefault();
        openConsultModal(trigger.getAttribute('data-consult-service') || '');
      });
    });

    if (closeBtn) {
      closeBtn.addEventListener('click', closeConsultModal);
    }

    modal.addEventListener('click', function (e) {
      if (e.target === modal) closeConsultModal();
    });

    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && modal.open) closeConsultModal();
    });
  })();

  // 11. Homepage Featured Portfolio Filter Tabs
  var homeTabs = document.querySelectorAll('[data-home-tab]');
  var homeCards = document.querySelectorAll('[data-home-cat]');
  if (homeTabs.length > 0 && homeCards.length > 0) {
    homeTabs.forEach(function (tab) {
      tab.addEventListener('click', function () {
        var cat = tab.getAttribute('data-home-tab');
        homeTabs.forEach(function (t) {
          var active = t === tab;
          t.setAttribute('aria-selected', active ? 'true' : 'false');
          t.classList.toggle('hns-tab-active', active);
        });
        homeCards.forEach(function (c) {
          var show = cat === 'all' || c.getAttribute('data-home-cat') === cat;
          c.classList.toggle('hns-hidden', !show);
        });
      });
    });
  }

  // 12. Lock background scroll while mobile drawer is open & auto-close on link click
  var mDrawer = document.getElementById('mobile-nav-drawer');
  if (mDrawer) {
    var obs = new MutationObserver(function () {
      document.body.style.overflow = mDrawer.hasAttribute('open') ? 'hidden' : '';
    });
    obs.observe(mDrawer, { attributes: true, attributeFilter: ['open'] });
    mDrawer.querySelectorAll('[data-drawer-link]').forEach(function (lnk) {
      lnk.addEventListener('click', function () {
        if (mDrawer.open) mDrawer.close();
        document.body.style.overflow = '';
      });
    });
  }


  // 13. Floating multi-option quick contact menu (WhatsApp / Telegram / Phone)
  var floatToggle = document.querySelector('[data-float-toggle]');
  var floatMenu = document.getElementById('hns-float-menu');
  var floatWrap = document.querySelector('.hns-float-wrap');
  if (floatToggle && floatMenu && floatWrap) {
    var setFloatOpen = function (open) {
      floatMenu.classList.toggle('hns-hidden', !open);
      floatToggle.classList.toggle('is-open', open);
      floatToggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    };
    floatToggle.addEventListener('click', function (e) {
      e.stopPropagation();
      var isOpen = floatToggle.getAttribute('aria-expanded') === 'true';
      setFloatOpen(!isOpen);
    });
    document.addEventListener('click', function (e) {
      if (!floatWrap.contains(e.target) && floatToggle.getAttribute('aria-expanded') === 'true') {
        setFloatOpen(false);
      }
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && floatToggle.getAttribute('aria-expanded') === 'true') {
        setFloatOpen(false);
        floatToggle.focus();
      }
    });
    floatMenu.querySelectorAll('a').forEach(function (a) {
      a.addEventListener('click', function () {
        setFloatOpen(false);
      });
    });
  }

  // 14. Virtual Tour Narration Audio (auto-play on tour click, auto-stop when leaving section/page)
  document.querySelectorAll('[data-audio-tour-card]').forEach(function (card) {
    var audio = card.querySelector('[data-tour-audio]');
    var toggle = card.querySelector('[data-tour-audio-toggle]');
    var label = card.querySelector('[data-audio-btn-label]');
    var status = card.querySelector('[data-audio-status]');
    var viewer = card.querySelector('[data-audio-tour-viewer]');
    if (!audio || !toggle) return;

    var userPaused = false;

    function syncAudioUi() {
      var playing = !audio.paused && !audio.ended;
      toggle.setAttribute('aria-pressed', playing ? 'true' : 'false');
      if (label) label.textContent = playing ? 'توقف توضیحات صوتی' : 'پخش توضیحات صوتی';
      if (status) {
        status.textContent = playing
          ? 'در حال پخش توضیحات صوتی معرفی واحد...'
          : 'با کلیک روی تور، توضیحات صوتی معرفی واحد پخش می‌شود و با خروج از این بخش متوقف می‌گردد.';
      }
    }

    function playAudio() {
      if (!audio.paused) return;
      var p = audio.play();
      if (p && typeof p.then === 'function') {
        p.then(syncAudioUi).catch(function () { /* Autoplay blocked until direct interaction */ });
      } else {
        syncAudioUi();
      }
    }

    function stopAudio(reset) {
      if (!audio.paused) audio.pause();
      if (reset) {
        try { audio.currentTime = 0; } catch (e) { /* ignore */ }
      }
      syncAudioUi();
    }

    toggle.addEventListener('click', function (e) {
      e.stopPropagation();
      if (audio.paused) {
        userPaused = false;
        playAudio();
      } else {
        userPaused = true;
        stopAudio(false);
      }
    });

    if (viewer) {
      viewer.addEventListener('pointerdown', function () {
        if (!userPaused) playAudio();
      }, { passive: true });
      viewer.querySelectorAll('[data-scene-btn]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          if (!userPaused) playAudio();
        });
      });
    }

    document.querySelectorAll('[data-tour-viewer]').forEach(function (other) {
      if (other !== viewer) {
        other.addEventListener('pointerdown', function () {
          stopAudio(false);
        }, { passive: true });
      }
    });

    if (typeof IntersectionObserver !== 'undefined') {
      var io = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (!entry.isIntersecting && !audio.paused) {
            stopAudio(false);
          }
        });
      }, { threshold: 0.12 });
      io.observe(card);
    }

    document.addEventListener('visibilitychange', function () {
      if (document.hidden) stopAudio(false);
    });
    window.addEventListener('pagehide', function () {
      stopAudio(true);
    });
    audio.addEventListener('ended', syncAudioUi);
    audio.addEventListener('pause', syncAudioUi);
    audio.addEventListener('play', syncAudioUi);
    syncAudioUi();
  });


  // 15. Smooth staggered scroll reveal with prefers-reduced-motion support
  var reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var revealTargets = document.querySelectorAll('main section article, main section .rounded-2xl, main section .rounded-3xl');
  if (revealTargets.length > 0) {
    if (reduceMotion || typeof IntersectionObserver === 'undefined') {
      revealTargets.forEach(function (el) { el.classList.add('is-visible'); });
    } else {
      var revObs = new IntersectionObserver(function (entries, observer) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target);
          }
        });
      }, { threshold: 0.08, rootMargin: '0px 0px -30px 0px' });

      revealTargets.forEach(function (el, idx) {
        // Keep hero elements immediately visible (zero CLS/LCP delay)
        if (el.closest('main > section:first-child')) return;
        el.classList.add('hns-reveal');
        el.style.setProperty('--hns-delay', ((idx % 4) * 70) + 'ms');
        revObs.observe(el);
      });
    }
  }

  // 16. Apple-style Light / Dark Theme Toggle (default: light, persisted in localStorage)
  var THEME_KEY = 'hns_theme';
  var themeMeta = document.querySelector('meta[name="theme-color"]');
  function applyTheme(t) {
    var mode = t === 'dark' ? 'dark' : 'light';
    document.documentElement.setAttribute('data-theme', mode);
    if (themeMeta) themeMeta.setAttribute('content', mode === 'dark' ? '#0B0D14' : '#F5F5F7');
    document.querySelectorAll('[data-theme-toggle]').forEach(function (btn) {
      btn.setAttribute('aria-pressed', mode === 'dark' ? 'true' : 'false');
      btn.setAttribute('title', mode === 'dark' ? 'تغییر به حالت روشن' : 'تغییر به حالت تاریک');
    });
  }
  var initialTheme = document.documentElement.getAttribute('data-theme') || 'light';
  applyTheme(initialTheme);
  document.querySelectorAll('[data-theme-toggle]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var cur = document.documentElement.getAttribute('data-theme') === 'dark' ? 'dark' : 'light';
      var next = cur === 'dark' ? 'light' : 'dark';
      applyTheme(next);
      try { localStorage.setItem(THEME_KEY, next); } catch (e) { /* ignore */ }
    });
  });

  // 17. Editable Trust / Partner Brands & Testimonials loader (renders ONLY when enabled:true in trust-content.json)
  var trustSection = document.querySelector('[data-trust-section]');
  if (trustSection) {
    fetch('assets/data/trust-content.json', { cache: 'no-store' })
      .then(function (r) { return r.ok ? r.json() : null; })
      .then(function (d) {
        if (!d || !d.enabled) return;
        var brandsWrap = trustSection.querySelector('[data-trust-brands]');
        var testsWrap = trustSection.querySelector('[data-trust-testimonials]');
        var titleEl = trustSection.querySelector('[data-trust-title]');
        if (titleEl && d.testimonialsTitle) titleEl.textContent = d.testimonialsTitle;
        if (brandsWrap && Array.isArray(d.partnerBrands) && d.partnerBrands.length) {
          brandsWrap.innerHTML = '';
          d.partnerBrands.forEach(function (b) {
            var card = document.createElement('div');
            card.className = 'rounded-2xl border border-[#29292E] bg-[#151519] p-4 text-center';
            var n = document.createElement('p');
            n.className = 'text-sm font-bold text-[#F5F3EF]';
            n.textContent = b.name || '';
            var sub = document.createElement('p');
            sub.className = 'mt-1 text-xs text-[#99999F]';
            sub.textContent = [b.industry, b.city].filter(Boolean).join(' • ');
            card.appendChild(n);
            card.appendChild(sub);
            brandsWrap.appendChild(card);
          });
        }
        if (testsWrap && Array.isArray(d.testimonials) && d.testimonials.length) {
          testsWrap.innerHTML = '';
          d.testimonials.forEach(function (t) {
            var art = document.createElement('article');
            art.className = 'rounded-2xl border border-[#29292E] bg-[#151519] p-6 space-y-3';
            var q = document.createElement('p');
            q.className = 'text-sm leading-7 text-[#F5F3EF]';
            q.textContent = '«' + (t.quote || '') + '»';
            var by = document.createElement('p');
            by.className = 'text-xs font-semibold text-[#C5A46D]';
            by.textContent = [t.author, t.role].filter(Boolean).join(' — ');
            art.appendChild(q);
            art.appendChild(by);
            testsWrap.appendChild(art);
          });
        }
        trustSection.classList.remove('hns-hidden');
      })
      .catch(function () { /* keep hidden if unavailable */ });
  }

})();
