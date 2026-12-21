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
      portfolioCards.forEach(function (c) {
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

  // 6. Quick Estimate Form (HomePage -> WhatsApp)
  var estimateForm = document.querySelector('[data-quick-estimate]');
  if (estimateForm) {
    var checkboxes = estimateForm.querySelectorAll('input[type="checkbox"]');
    var estName = estimateForm.querySelector('[data-est-name]');
    var estNotes = estimateForm.querySelector('[data-est-notes]');
    var estSubmit = estimateForm.querySelector('[data-est-whatsapp]');

    function updateEstimateLink() {
      var selected = [];
      checkboxes.forEach(function (cb) {
        var label = cb.closest('label');
        if (label) label.classList.toggle('hns-svc-chip-active', cb.checked);
        var box = label ? label.querySelector('.hns-chip-box') : null;
        if (box) box.textContent = cb.checked ? '✓' : '';
        if (cb.checked) selected.push(cb.value);
      });
      var lines = [
        'سلام استودیو حسین نفریه، درخواست برآورد هزینه و مشاوره سریع دارم:',
        selected.length > 0 ? 'خدمات موردنظر: ' + selected.join('، ') : 'خدمت موردنظر: مشاوره عمومی',
      ];
      if (estName && estName.value.trim()) lines.push('نام: ' + estName.value.trim());
      if (estNotes && estNotes.value.trim()) lines.push('توضیحات: ' + estNotes.value.trim());
      if (estSubmit) estSubmit.setAttribute('href', buildWaUrl(lines.join('\n')));
    }

    checkboxes.forEach(function (cb) {
      cb.addEventListener('change', updateEstimateLink);
    });
    if (estName) estName.addEventListener('input', updateEstimateLink);
    if (estNotes) estNotes.addEventListener('input', updateEstimateLink);
    updateEstimateLink();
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

  // 9. Interactive Pannellum 360° Virtual Tour Viewer
  document.querySelectorAll('[data-tour-viewer]').forEach(function (container) {
    if (typeof window.pannellum === 'undefined') return;
    var scenesRaw = container.getAttribute('data-scenes');
    if (!scenesRaw) return;
    var scenesList;
    try {
      scenesList = JSON.parse(scenesRaw);
    } catch (e) {
      return;
    }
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

    var mountEl = container.querySelector('[data-pano-canvas]');
    if (!mountEl || !scenesList[0]) return;
    var viewer = window.pannellum.viewer(mountEl, {
      default: {
        firstScene: scenesList[0].key,
        sceneFadeDuration: 700,
        autoLoad: true,
        showControls: true,
        compass: true,
      },
      scenes: scenesMap,
    });

    var sceneButtons = container.querySelectorAll('[data-scene-btn]');
    sceneButtons.forEach(function (btn) {
      btn.addEventListener('click', function () {
        var key = btn.getAttribute('data-scene-btn');
        if (key && viewer.loadScene) viewer.loadScene(key);
        sceneButtons.forEach(function (b) {
          var active = b === btn;
          b.setAttribute('aria-pressed', active ? 'true' : 'false');
          b.classList.toggle('hns-tab-active', active);
        });
      });
    });
  });

  // 10. Consultation Modal Popup (open from any [data-open-consult], close via X / backdrop / ESC)
  (function () {
    var modal = document.getElementById('hns-consult-modal');
    if (!modal) return;
    var closeBtn = modal.querySelector('[data-consult-close]');

    function openConsultModal(serviceLabel) {
      if (serviceLabel) {
        var checkboxes = modal.querySelectorAll('input[type="checkbox"]');
        checkboxes.forEach(function (cb) {
          cb.checked = cb.value === serviceLabel;
          cb.dispatchEvent(new Event('change', { bubbles: true }));
        });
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
})();
