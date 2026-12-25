/* HOSSEIN NAFARIEH STUDIO — Live Static Content Sync (reads assets/data/site-content.json) */
(function () {
  'use strict';

  function safeUrl(u) {
    if (!u || typeof u !== 'string') return '';
    var s = u.trim();
    if (/^https:\/\//i.test(s)) return s;
    if (/^assets\/[a-zA-Z0-9._\-\/]+$/.test(s) && s.indexOf('..') === -1) return s;
    return '';
  }

  function el(tag, className, text) {
    var node = document.createElement(tag);
    if (className) node.className = className;
    if (typeof text === 'string') node.textContent = text;
    return node;
  }

  function openAddedPreview(item) {
    var lightbox = document.getElementById('hns-lightbox');
    if (!lightbox) return;
    var url = safeUrl(item.url);
    if (!url) return;

    lightbox.innerHTML = '';
    if (item.kind === 'website') {
      lightbox.className = 'm-auto w-auto bg-transparent p-0 border-0 shadow-none overflow-visible';
      var wrap = el('div', 'relative flex flex-col items-center gap-3');
      var closeBtn = el('button', 'inline-flex h-10 w-10 items-center justify-center rounded-full border border-[#C5A46D]/60 bg-[#0B0B0D]/95 text-[#F5F3EF] hover:text-[#C5A46D]', '×');
      closeBtn.type = 'button';
      closeBtn.setAttribute('aria-label', 'بستن پیش‌نمایش');
      closeBtn.addEventListener('click', function () { lightbox.close(); });
      var frame = document.createElement('iframe');
      frame.src = url;
      frame.title = item.title || 'پیش‌نمایش وب‌سایت';
      frame.style.width = 'min(92vw, 412px)';
      frame.style.height = 'min(82dvh, 844px)';
      frame.className = 'rounded-[28px] border-2 border-[#29292E] bg-[#0B0B0D] shadow-2xl';
      frame.setAttribute('sandbox', 'allow-scripts allow-same-origin allow-forms allow-popups');
      wrap.appendChild(closeBtn);
      wrap.appendChild(frame);
      lightbox.appendChild(wrap);
    } else {
      lightbox.className = 'm-auto w-[min(94vw,960px)] rounded-2xl border border-[#29292E] bg-[#151519] p-4 text-[#F5F3EF] shadow-2xl';
      var bar = el('div', 'mb-3 flex items-center justify-between gap-3');
      var title = el('h3', 'text-sm font-bold text-[#F5F3EF] truncate', item.title || 'پیش‌نمایش');
      var closeB = el('button', 'inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-[#29292E] bg-[#0B0B0D] text-[#F5F3EF]', '×');
      closeB.type = 'button';
      closeB.setAttribute('aria-label', 'بستن پیش‌نمایش');
      closeB.addEventListener('click', function () { lightbox.close(); });
      bar.appendChild(title);
      bar.appendChild(closeB);
      var vid = document.createElement('iframe');
      vid.src = url;
      vid.title = item.title || 'پیش‌نمایش ویدئو';
      vid.className = 'aspect-video w-full rounded-xl border-0 bg-[#0B0B0D]';
      vid.setAttribute('allow', 'accelerometer; autoplay; encrypted-media; gyroscope; picture-in-picture');
      vid.setAttribute('allowfullscreen', '');
      lightbox.appendChild(bar);
      lightbox.appendChild(vid);
    }
    if (typeof lightbox.showModal === 'function') lightbox.showModal();
  }

  function buildPortfolioCard(item) {
    var catLabels = {
      'video-reels': 'ویدئو و ریلز',
      'web-design': 'طراحی وب‌سایت',
      'virtual-tour-360': 'تور مجازی ۳۶۰ درجه',
    };
    var cat = item.category || 'video-reels';
    var card = el('article', 'group flex flex-col overflow-hidden rounded-2xl border border-[#29292E] bg-[#151519] hover:border-[#C5A46D]/60 transition-colors');
    card.setAttribute('data-portfolio-cat', cat);
    card.setAttribute('data-item-id', item.id || '');

    var media = el('div', 'relative h-56 overflow-hidden bg-[#0B0B0D]');
    var coverUrl = safeUrl(item.cover) || 'assets/images/studio/hero-studio-bg.webp';
    var img = el('img', 'h-full w-full object-cover object-center opacity-95 transition-transform duration-500 group-hover:scale-105');
    img.src = coverUrl;
    img.alt = (item.title || 'نمونه‌کار استودیو حسین نفریه') + ' — استودیو حسین نفریه';
    img.loading = 'lazy';
    img.decoding = 'async';
    img.width = 640;
    img.height = 360;
    media.appendChild(img);

    media.appendChild(el('div', 'absolute inset-0 bg-gradient-to-t from-[#151519] via-transparent to-[#0B0B0D]/30'));
    media.appendChild(el('span', 'absolute top-3 right-3 rounded-full border border-[#29292E] bg-[#0B0B0D]/85 px-3 py-1 text-xs text-[#F5F3EF]', catLabels[cat] || 'نمونه‌کار'));

    if (safeUrl(item.url)) {
      var btn = el('button', 'absolute bottom-3 left-3 inline-flex items-center gap-1.5 rounded-lg border border-[#C5A46D]/60 bg-[#0B0B0D]/90 px-3 py-1.5 text-xs font-medium text-[#C5A46D] hover:bg-[#C5A46D] hover:text-[#0B0B0D] transition-colors', 'پیش‌نمایش');
      btn.type = 'button';
      btn.addEventListener('click', function () {
        if (cat === 'virtual-tour-360' && /^https?:\/\//i.test(item.url) === false) {
          window.location.href = safeUrl(item.url) || 'virtual-tour.html';
        } else {
          openAddedPreview(item);
        }
      });
      media.appendChild(btn);
    }

    var body = el('div', 'flex flex-1 flex-col justify-between gap-3 p-5');
    var txt = el('div', 'space-y-1.5');
    txt.appendChild(el('h3', 'text-base font-bold text-[#F5F3EF]', item.title || 'نمونه‌کار جدید'));
    if (item.subtitle) txt.appendChild(el('p', 'text-xs leading-6 text-[#99999F]', item.subtitle));
    body.appendChild(txt);

    card.appendChild(media);
    card.appendChild(body);
    return card;
  }

  function buildBlogCard(item) {
    var card = el('article', 'grid grid-cols-1 gap-6 overflow-hidden rounded-3xl border border-[#29292E] bg-[#151519] lg:grid-cols-12');
    card.setAttribute('data-blog-id', item.id || '');
    if (item.id) card.id = item.id;

    var left = el('div', 'lg:col-span-4 bg-[#0B0B0D]');
    var img = el('img', 'h-full min-h-52 w-full object-cover');
    img.src = safeUrl(item.cover) || 'assets/images/blog/article-360-trust.webp';
    img.alt = item.title || 'مقاله مجله استودیو حسین نفریه';
    img.loading = 'lazy';
    img.decoding = 'async';
    img.width = 960;
    img.height = 540;
    left.appendChild(img);

    var right = el('div', 'lg:col-span-8 p-6 sm:p-8 space-y-3');
    if (item.category) {
      right.appendChild(el('span', 'inline-flex rounded-full border border-[#C5A46D]/40 bg-[#C5A46D]/10 px-3 py-1 text-xs font-medium text-[#C5A46D]', item.category));
    }
    right.appendChild(el('h2', 'text-xl sm:text-2xl font-bold leading-snug text-[#F5F3EF]', item.title || 'مقاله جدید'));
    if (item.excerpt) {
      right.appendChild(el('p', 'text-sm leading-7 text-[#99999F]', item.excerpt));
    }

    card.appendChild(left);
    card.appendChild(right);
    return card;
  }

  function applyContent(data) {
    if (!data || typeof data !== 'object') return;

    // 1. Showreel (index.html)
    var showreelBtn = document.querySelector('[data-showreel-play]');
    if (showreelBtn && data.showreel) {
      var sr = data.showreel;
      var bar = document.querySelector('.hns-showreel-bar');
      if (bar) {
        var spans = bar.querySelectorAll('span');
        if (spans[0] && sr.title) spans[0].textContent = sr.title;
        if (spans[1] && sr.badge) spans[1].textContent = sr.badge;
      }
      var safeEmbed = safeUrl(sr.embedUrl);
      if (safeEmbed) showreelBtn.setAttribute('data-embed-url', safeEmbed);
      var coverImg = showreelBtn.querySelector('img');
      var safeCover = safeUrl(sr.cover);
      if (coverImg && safeCover && coverImg.getAttribute('src') !== safeCover) {
        coverImg.setAttribute('src', safeCover);
      }
      if (coverImg && sr.alt) coverImg.setAttribute('alt', sr.alt);
    }

    // 2. Portfolio (portfolio.html)
    var pfCards = document.querySelectorAll('[data-portfolio-cat][data-item-id]');
    if (pfCards.length > 0 && data.portfolio) {
      var pfHidden = (data.portfolio.hiddenIds || []).concat(data.portfolio.deletedIds || []);
      var pfHiddenSet = {};
      pfHidden.forEach(function (id) { pfHiddenSet[id] = true; });

      var grid = pfCards[0].parentElement;
      pfCards.forEach(function (card) {
        var id = card.getAttribute('data-item-id');
        if (pfHiddenSet[id]) card.remove();
      });

      var activeTab = document.querySelector('[data-portfolio-tab][aria-selected="true"]');
      var activeSlug = activeTab ? activeTab.getAttribute('data-portfolio-tab') : 'video-reels';

      (data.portfolio.added || []).forEach(function (item) {
        if (!item || item.hidden || pfHiddenSet[item.id]) return;
        var card = buildPortfolioCard(item);
        if (item.category !== activeSlug) card.classList.add('hns-hidden');
        if (grid) grid.insertBefore(card, grid.firstChild);
      });
    }

    // 3. Blog (blog.html)
    var blogCards = document.querySelectorAll('[data-blog-id]');
    if (blogCards.length > 0 && data.blog) {
      var blHidden = (data.blog.hiddenIds || []).concat(data.blog.deletedIds || []);
      var blHiddenSet = {};
      blHidden.forEach(function (id) { blHiddenSet[id] = true; });
      var editedMap = data.blog.edited || {};
      var blogGrid = blogCards[0].parentElement;

      blogCards.forEach(function (card) {
        var id = card.getAttribute('data-blog-id');
        if (blHiddenSet[id]) {
          card.remove();
          return;
        }
        var ed = editedMap[id];
        if (ed) {
          var h = card.querySelector('h2, h3');
          if (h && ed.title) h.textContent = ed.title;
          var p = card.querySelector('p');
          if (p && ed.excerpt) p.textContent = ed.excerpt;
          var img = card.querySelector('img');
          var sc = safeUrl(ed.cover);
          if (img && sc) img.src = sc;
        }
      });

      (data.blog.added || []).forEach(function (item) {
        if (!item || item.hidden || blHiddenSet[item.id]) return;
        var card = buildBlogCard(item);
        if (blogGrid) blogGrid.insertBefore(card, blogGrid.firstChild);
      });
    }
  }

  // Only fetch when current page has sync targets
  if (
    !document.querySelector('[data-showreel-play]') &&
    !document.querySelector('[data-portfolio-cat]') &&
    !document.querySelector('[data-blog-id]')
  ) {
    return;
  }

  fetch('assets/data/site-content.json?t=' + Math.floor(Date.now() / 60000), { cache: 'no-store' })
    .then(function (r) { return r.ok ? r.json() : null; })
    .then(applyContent)
    .catch(function () { /* Keep static HTML intact on network error */ });
})();
