/* HOSSEIN NAFARIEH STUDIO — Secure GitHub-Backed Admin Panel
 * Security model:
 *  - ZERO credentials/tokens in repository code.
 *  - Real GitHub server-side authorization via Fine-Grained PAT (Contents: Read & Write).
 *  - Token lives in sessionStorage by default (wiped when tab closes); localStorage only if user checks opt-in.
 *  - Strict safe URL filtering & DOM textContent rendering to prevent XSS.
 */
(function () {
  'use strict';

  var OWNER = 'hosseinnafarieh1360-afk';
  var REPO = 'hossein-nafarieh-studio2';
  var BRANCH = 'main';
  var CONTENT_PATH = 'assets/data/site-content.json';
  var TOKEN_KEY = 'hns_admin_gh_pat';

  var state = {
    token: '',
    sha: null,
    dirty: false,
    catalog: { showreel: {}, portfolio: [], blog: [] },
    content: {
      version: 1,
      updatedAt: '',
      showreel: {},
      portfolio: { hiddenIds: [], deletedIds: [], added: [] },
      blog: { hiddenIds: [], deletedIds: [], edited: {}, added: [] },
    },
    editingBlogId: null,
    editingBlogIsAdded: false,
  };

  function $(id) { return document.getElementById(id); }

  function setStatus(msg, type) {
    var b = $('status-banner');
    if (!b) return;
    if (!msg) {
      b.className = 'status-bar hidden';
      b.textContent = '';
      return;
    }
    b.textContent = msg;
    b.className = 'status-bar ' + (type === 'err' ? 'status-err' : type === 'warn' ? 'status-warn' : 'status-ok');
  }

  function markDirty() {
    state.dirty = true;
    setStatus('تغییرات در پیش‌نویس ثبت شد. برای نمایش روی سایت واقعی، دکمه «ذخیره و انتشار روی سایت» را بزنید.', 'warn');
  }

  function normalizeAparatEmbed(raw) {
    if (!raw) return '';
    var s = raw.trim();
    var m1 = s.match(/aparat\.com\/v\/([a-zA-Z0-9]+)/i);
    if (m1) return 'https://www.aparat.com/video/video/embed/videohash/' + m1[1] + '/vt/frame';
    var m2 = s.match(/videohash\/([a-zA-Z0-9]+)/i);
    if (m2) return 'https://www.aparat.com/video/video/embed/videohash/' + m2[1] + '/vt/frame';
    return s;
  }

  function safeUrl(u) {
    if (!u || typeof u !== 'string') return '';
    var s = u.trim();
    if (/^https:\/\//i.test(s)) return s;
    if (/^assets\/[a-zA-Z0-9._\-\/]+$/.test(s) && s.indexOf('..') === -1) return s;
    return '';
  }

  function utf8ToBase64(str) {
    var bytes = new TextEncoder().encode(str);
    var bin = '';
    for (var i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
    return btoa(bin);
  }

  function base64ToUtf8(b64) {
    var bin = atob(b64.replace(/\s+/g, ''));
    var bytes = new Uint8Array(bin.length);
    for (var i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
    return new TextDecoder().decode(bytes);
  }

  function ghFetch(endpoint, opts) {
    opts = opts || {};
    var headers = Object.assign({
      'Accept': 'application/vnd.github+json',
      'Authorization': 'Bearer ' + state.token,
      'X-GitHub-Api-Version': '2022-11-28',
    }, opts.headers || {});
    return fetch('https://api.github.com' + endpoint, Object.assign({}, opts, { headers: headers }));
  }

  function getSavedToken() {
    try {
      return sessionStorage.getItem(TOKEN_KEY) || localStorage.getItem(TOKEN_KEY) || '';
    } catch (e) {
      return '';
    }
  }

  function saveToken(token, remember) {
    try {
      sessionStorage.removeItem(TOKEN_KEY);
      localStorage.removeItem(TOKEN_KEY);
      if (remember) localStorage.setItem(TOKEN_KEY, token);
      else sessionStorage.setItem(TOKEN_KEY, token);
    } catch (e) { /* ignore */ }
  }

  function clearToken() {
    state.token = '';
    try {
      sessionStorage.removeItem(TOKEN_KEY);
      localStorage.removeItem(TOKEN_KEY);
    } catch (e) { /* ignore */ }
  }

  function showLogin(errMsg) {
    $('admin-app').classList.add('hidden');
    $('login-screen').classList.remove('hidden');
    var err = $('login-error');
    if (errMsg) {
      err.textContent = errMsg;
      err.classList.remove('hidden');
    } else {
      err.classList.add('hidden');
    }
  }

  function showApp() {
    $('login-screen').classList.add('hidden');
    $('admin-app').classList.remove('hidden');
  }

  async function verifyAndLoad(token) {
    state.token = token.trim();
    if (!state.token) {
      showLogin('لطفاً توکن گیت‌هاب را وارد کنید.');
      return false;
    }

    var loginBtn = $('login-btn');
    loginBtn.disabled = true;
    loginBtn.textContent = 'در حال بررسی امنیت...';

    try {
      var repoRes = await ghFetch('/repos/' + OWNER + '/' + REPO);
      if (repoRes.status === 401 || repoRes.status === 403) {
        clearToken();
        showLogin('توکن نامعتبر است یا دسترسی لازم به این مخزن را ندارد.');
        return false;
      }
      if (!repoRes.ok) {
        clearToken();
        showLogin('خطا در ارتباط با گیت‌هاب (کد ' + repoRes.status + ').');
        return false;
      }
      var repoData = await repoRes.json();
      if (!repoData.permissions || !repoData.permissions.push) {
        clearToken();
        showLogin('این توکن دسترسی نوشتن (Contents: Read and write) روی مخزن را ندارد.');
        return false;
      }

      var userRes = await ghFetch('/user');
      var userLogin = userRes.ok ? (await userRes.json()).login : OWNER;
      $('admin-user-label').textContent = 'متصل با دسترسی امن: ' + userLogin;

      // Load read-only base catalog
      var catRes = await fetch('assets/data/base-catalog.json?t=' + Date.now(), { cache: 'no-store' });
      if (catRes.ok) state.catalog = await catRes.json();

      // Load latest site-content.json directly from GitHub API (always fresh + gets sha)
      var fileRes = await ghFetch('/repos/' + OWNER + '/' + REPO + '/contents/' + CONTENT_PATH + '?ref=' + BRANCH);
      if (fileRes.ok) {
        var fileJson = await fileRes.json();
        state.sha = fileJson.sha;
        var parsed = JSON.parse(base64ToUtf8(fileJson.content || ''));
        state.content = Object.assign({
          version: 1,
          updatedAt: '',
          showreel: state.catalog.showreel || {},
          portfolio: { hiddenIds: [], deletedIds: [], added: [] },
          blog: { hiddenIds: [], deletedIds: [], edited: {}, added: [] },
        }, parsed);
      } else {
        state.sha = null;
      }

      saveToken(state.token, $('remember-token').checked);
      showApp();
      renderShowreel();
      renderPortfolio();
      renderBlog();
      setStatus('اتصال امن برقرار شد. پس از اعمال تغییرات، دکمه «ذخیره و انتشار روی سایت» را بزنید.', 'ok');
      return true;
    } catch (e) {
      clearToken();
      showLogin('خطای شبکه در بررسی توکن. اتصال اینترنت را بررسی کنید.');
      return false;
    } finally {
      loginBtn.disabled = false;
      loginBtn.textContent = 'بررسی امنیت و ورود به پنل';
    }
  }

  async function uploadImageToGitHub(fileInput, folder) {
    var file = fileInput && fileInput.files && fileInput.files[0];
    if (!file) return null;
    if (file.size > 4 * 1024 * 1024) {
      setStatus('حجم تصویر نباید بیشتر از ۴ مگابایت باشد.', 'err');
      return null;
    }
    var ext = (file.name.split('.').pop() || 'jpg').toLowerCase().replace(/[^a-z0-9]/g, '');
    if (['webp', 'jpg', 'jpeg', 'png'].indexOf(ext) === -1) {
      setStatus('فرمت تصویر مجاز نیست (فقط WebP, JPG, PNG).', 'err');
      return null;
    }
    var fileName = folder + '-' + Date.now() + '.' + ext;
    var targetPath = 'assets/images/uploads/' + fileName;

    setStatus('در حال آپلود امن تصویر به گیت‌هاب...', 'warn');
    var dataUrl = await new Promise(function (resolve, reject) {
      var reader = new FileReader();
      reader.onload = function () { resolve(reader.result); };
      reader.onerror = reject;
      reader.readAsDataURL(file);
    });
    var b64 = String(dataUrl).split(',')[1];
    var res = await ghFetch('/repos/' + OWNER + '/' + REPO + '/contents/' + targetPath, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        message: 'chore(admin): upload image ' + fileName,
        content: b64,
        branch: BRANCH,
      }),
    });
    if (!res.ok) {
      setStatus('آپلود تصویر ناموفق بود (کد ' + res.status + ').', 'err');
      return null;
    }
    fileInput.value = '';
    setStatus('تصویر با موفقیت آپلود شد و مسیر آن ثبت گردید.', 'ok');
    return targetPath;
  }

  async function publishToGitHub() {
    var btn = $('publish-btn');
    btn.disabled = true;
    btn.textContent = 'در حال انتشار...';
    try {
      state.content.updatedAt = new Date().toISOString();
      var body = {
        message: 'chore(admin): update site-content.json from admin panel',
        content: utf8ToBase64(JSON.stringify(state.content, null, 2)),
        branch: BRANCH,
      };
      if (state.sha) body.sha = state.sha;

      var res = await ghFetch('/repos/' + OWNER + '/' + REPO + '/contents/' + CONTENT_PATH, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      });
      if (!res.ok) {
        var txt = await res.text();
        setStatus('خطا در ذخیره روی گیت‌هاب (کد ' + res.status + '). لطفاً دوباره تلاش کنید.', 'err');
        console.error('Publish failed:', txt);
        return;
      }
      var out = await res.json();
      state.sha = out.content && out.content.sha ? out.content.sha : state.sha;
      state.dirty = false;
      setStatus('منتشر شد! تغییرات روی گیت‌هاب ذخیره شدند و ظرف حدود ۳۰ تا ۶۰ ثانیه روی hossein-nafarieh.ir نمایش داده می‌شوند.', 'ok');
    } catch (e) {
      setStatus('خطای شبکه هنگام انتشار تغییرات.', 'err');
    } finally {
      btn.disabled = false;
      btn.textContent = 'ذخیره و انتشار روی سایت';
    }
  }

  // --- Showreel ---
  function renderShowreel() {
    var sr = Object.assign({}, state.catalog.showreel || {}, state.content.showreel || {});
    $('sr-title').value = sr.title || '';
    $('sr-badge').value = sr.badge || '';
    $('sr-embed').value = sr.embedUrl || '';
    $('sr-cover').value = sr.cover || '';
    $('sr-alt').value = sr.alt || '';
    $('sr-prev-title').textContent = sr.title || '—';
    $('sr-prev-badge').textContent = sr.badge || '—';
    var img = safeUrl(sr.cover);
    if (img) $('sr-prev-img').src = img;
  }

  // --- Portfolio ---
  function catLabel(cat) {
    return cat === 'video-reels' ? 'ویدئو و ریلز'
      : cat === 'web-design' ? 'طراحی وب‌سایت'
      : cat === 'virtual-tour-360' ? 'تور مجازی ۳۶۰°'
      : cat;
  }

  function renderPortfolio() {
    var filter = $('pf-filter-cat').value;
    var q = ($('pf-search').value || '').trim().toLowerCase();
    var hidden = state.content.portfolio.hiddenIds || [];
    var deleted = state.content.portfolio.deletedIds || [];
    var added = state.content.portfolio.added || [];

    var combined = [];
    added.forEach(function (it) { combined.push(Object.assign({ _added: true }, it)); });
    (state.catalog.portfolio || []).forEach(function (it) { combined.push(Object.assign({ _added: false }, it)); });

    var filtered = combined.filter(function (it) {
      if (filter !== 'all' && it.category !== filter) return false;
      if (q && (it.title || '').toLowerCase().indexOf(q) === -1 && (it.subtitle || '').toLowerCase().indexOf(q) === -1) return false;
      return true;
    });

    $('pf-count').textContent = String(filtered.length);
    var list = $('pf-list');
    list.innerHTML = '';

    filtered.forEach(function (item) {
      var isHidden = hidden.indexOf(item.id) !== -1 || Boolean(item.hidden);
      var isDeleted = deleted.indexOf(item.id) !== -1;

      var row = document.createElement('div');
      row.className = 'item-row' + (isDeleted ? ' is-deleted' : isHidden ? ' is-hidden' : '');

      var img = document.createElement('img');
      img.className = 'item-thumb';
      img.src = safeUrl(item.cover) || 'assets/images/studio/hero-studio-bg.webp';
      img.alt = item.title || '';
      img.loading = 'lazy';
      row.appendChild(img);

      var meta = document.createElement('div');
      meta.className = 'item-meta';
      var t = document.createElement('div');
      t.className = 'item-title';
      t.textContent = (item.title || '') + (item._added ? ' (جدید)' : '');
      var s = document.createElement('div');
      s.className = 'item-sub';
      s.textContent = catLabel(item.category) + (isDeleted ? ' • حذف‌شده' : isHidden ? ' • غیرفعال' : ' • فعال');
      meta.appendChild(t);
      meta.appendChild(s);
      row.appendChild(meta);

      var actions = document.createElement('div');
      actions.className = 'item-actions';

      if (isDeleted) {
        var restoreBtn = document.createElement('button');
        restoreBtn.type = 'button';
        restoreBtn.className = 'btn btn-ok btn-sm';
        restoreBtn.textContent = 'بازگردانی';
        restoreBtn.addEventListener('click', function () {
          state.content.portfolio.deletedIds = deleted.filter(function (id) { return id !== item.id; });
          markDirty();
          renderPortfolio();
        });
        actions.appendChild(restoreBtn);
      } else {
        var toggleBtn = document.createElement('button');
        toggleBtn.type = 'button';
        toggleBtn.className = 'btn btn-dark btn-sm';
        toggleBtn.textContent = isHidden ? 'فعال‌سازی' : 'غیرفعال کردن';
        toggleBtn.addEventListener('click', function () {
          if (item._added) {
            item.hidden = !item.hidden;
            var target = state.content.portfolio.added.find(function (x) { return x.id === item.id; });
            if (target) target.hidden = !target.hidden;
          } else if (isHidden) {
            state.content.portfolio.hiddenIds = hidden.filter(function (id) { return id !== item.id; });
          } else {
            state.content.portfolio.hiddenIds.push(item.id);
          }
          markDirty();
          renderPortfolio();
        });
        actions.appendChild(toggleBtn);

        var delBtn = document.createElement('button');
        delBtn.type = 'button';
        delBtn.className = 'btn btn-danger btn-sm';
        delBtn.textContent = 'حذف';
        delBtn.addEventListener('click', function () {
          if (item._added) {
            state.content.portfolio.added = state.content.portfolio.added.filter(function (x) { return x.id !== item.id; });
          } else {
            state.content.portfolio.deletedIds.push(item.id);
          }
          markDirty();
          renderPortfolio();
        });
        actions.appendChild(delBtn);
      }

      row.appendChild(actions);
      list.appendChild(row);
    });
  }

  // --- Blog ---
  function resetBlogForm() {
    state.editingBlogId = null;
    state.editingBlogIsAdded = false;
    $('bl-form-heading').textContent = 'افزودن مقاله جدید به مجله';
    $('bl-save-btn').textContent = '+ افزودن مقاله به مجله';
    $('bl-cancel-edit').classList.add('hidden');
    $('bl-new-cat').value = '';
    $('bl-new-title').value = '';
    $('bl-new-excerpt').value = '';
    $('bl-new-cover').value = '';
  }

  function renderBlog() {
    var hidden = state.content.blog.hiddenIds || [];
    var deleted = state.content.blog.deletedIds || [];
    var edited = state.content.blog.edited || {};
    var added = state.content.blog.added || [];

    var combined = [];
    added.forEach(function (it) { combined.push(Object.assign({ _added: true }, it)); });
    (state.catalog.blog || []).forEach(function (it) {
      var merged = Object.assign({}, it, edited[it.id] || {}, { _added: false });
      combined.push(merged);
    });

    $('bl-count').textContent = String(combined.length);
    var list = $('bl-list');
    list.innerHTML = '';

    combined.forEach(function (item) {
      var isHidden = hidden.indexOf(item.id) !== -1 || Boolean(item.hidden);
      var isDeleted = deleted.indexOf(item.id) !== -1;

      var row = document.createElement('div');
      row.className = 'item-row' + (isDeleted ? ' is-deleted' : isHidden ? ' is-hidden' : '');

      var img = document.createElement('img');
      img.className = 'item-thumb';
      img.src = safeUrl(item.cover) || 'assets/images/blog/article-360-trust.webp';
      img.alt = item.title || '';
      img.loading = 'lazy';
      row.appendChild(img);

      var meta = document.createElement('div');
      meta.className = 'item-meta';
      var t = document.createElement('div');
      t.className = 'item-title';
      t.textContent = (item.title || '') + (item._added ? ' (جدید)' : '');
      var s = document.createElement('div');
      s.className = 'item-sub';
      s.textContent = (item.category || 'مقاله') + (isDeleted ? ' • حذف‌شده' : isHidden ? ' • غیرفعال' : ' • فعال');
      meta.appendChild(t);
      meta.appendChild(s);
      row.appendChild(meta);

      var actions = document.createElement('div');
      actions.className = 'item-actions';

      if (isDeleted) {
        var restoreBtn = document.createElement('button');
        restoreBtn.type = 'button';
        restoreBtn.className = 'btn btn-ok btn-sm';
        restoreBtn.textContent = 'بازگردانی';
        restoreBtn.addEventListener('click', function () {
          state.content.blog.deletedIds = deleted.filter(function (id) { return id !== item.id; });
          markDirty();
          renderBlog();
        });
        actions.appendChild(restoreBtn);
      } else {
        var editBtn = document.createElement('button');
        editBtn.type = 'button';
        editBtn.className = 'btn btn-dark btn-sm';
        editBtn.textContent = 'ویرایش';
        editBtn.addEventListener('click', function () {
          state.editingBlogId = item.id;
          state.editingBlogIsAdded = item._added;
          $('bl-form-heading').textContent = 'ویرایش مقاله: ' + (item.title || '');
          $('bl-save-btn').textContent = 'ثبت ویرایش مقاله';
          $('bl-cancel-edit').classList.remove('hidden');
          $('bl-new-cat').value = item.category || '';
          $('bl-new-title').value = item.title || '';
          $('bl-new-excerpt').value = item.excerpt || '';
          $('bl-new-cover').value = item.cover || '';
          window.scrollTo({ top: 0, behavior: 'smooth' });
        });
        actions.appendChild(editBtn);

        var toggleBtn = document.createElement('button');
        toggleBtn.type = 'button';
        toggleBtn.className = 'btn btn-dark btn-sm';
        toggleBtn.textContent = isHidden ? 'فعال‌سازی' : 'غیرفعال کردن';
        toggleBtn.addEventListener('click', function () {
          if (item._added) {
            var target = state.content.blog.added.find(function (x) { return x.id === item.id; });
            if (target) target.hidden = !target.hidden;
          } else if (isHidden) {
            state.content.blog.hiddenIds = hidden.filter(function (id) { return id !== item.id; });
          } else {
            state.content.blog.hiddenIds.push(item.id);
          }
          markDirty();
          renderBlog();
        });
        actions.appendChild(toggleBtn);

        var delBtn = document.createElement('button');
        delBtn.type = 'button';
        delBtn.className = 'btn btn-danger btn-sm';
        delBtn.textContent = 'حذف';
        delBtn.addEventListener('click', function () {
          if (item._added) {
            state.content.blog.added = state.content.blog.added.filter(function (x) { return x.id !== item.id; });
          } else {
            state.content.blog.deletedIds.push(item.id);
          }
          markDirty();
          renderBlog();
        });
        actions.appendChild(delBtn);
      }

      row.appendChild(actions);
      list.appendChild(row);
    });
  }

  // --- Wire Events ---
  $('login-btn').addEventListener('click', function () {
    verifyAndLoad($('gh-token-input').value);
  });
  $('gh-token-input').addEventListener('keydown', function (e) {
    if (e.key === 'Enter') verifyAndLoad($('gh-token-input').value);
  });
  $('logout-btn').addEventListener('click', function () {
    clearToken();
    $('gh-token-input').value = '';
    showLogin('');
  });
  $('publish-btn').addEventListener('click', publishToGitHub);
  $('download-json-btn').addEventListener('click', function () {
    var blob = new Blob([JSON.stringify(state.content, null, 2)], { type: 'application/json' });
    var a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'site-content.json';
    a.click();
    setTimeout(function () { URL.revokeObjectURL(a.href); }, 1000);
  });

  // Tabs
  document.querySelectorAll('.tab-btn').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var id = btn.getAttribute('data-tab');
      document.querySelectorAll('.tab-btn').forEach(function (b) { b.classList.toggle('active', b === btn); });
      ['showreel', 'portfolio', 'blog'].forEach(function (k) {
        $('tab-' + k).classList.toggle('hidden', k !== id);
      });
    });
  });

  // Showreel apply + upload
  $('sr-cover-upload').addEventListener('change', async function () {
    var uploaded = await uploadImageToGitHub($('sr-cover-upload'), 'showreel');
    if (uploaded) {
      $('sr-cover').value = uploaded;
      $('sr-prev-img').src = uploaded;
    }
  });
  $('sr-apply-btn').addEventListener('click', function () {
    var embedUrl = normalizeAparatEmbed($('sr-embed').value);
    var cover = $('sr-cover').value.trim();
    if (!safeUrl(embedUrl)) {
      setStatus('لینک ویدئوی شوریل معتبر نیست (باید https:// باشد).', 'err');
      return;
    }
    state.content.showreel = {
      title: $('sr-title').value.trim() || 'شوریل رسمی استودیو حسین نفریه',
      badge: $('sr-badge').value.trim() || '4K · CINEMA',
      embedUrl: embedUrl,
      cover: safeUrl(cover) || 'assets/images/portfolio/aparat/tYFL5.webp',
      alt: $('sr-alt').value.trim() || 'پخش شوریل رسمی استودیو حسین نفریه',
    };
    renderShowreel();
    markDirty();
  });

  // Portfolio add + filters + upload
  $('pf-new-upload').addEventListener('change', async function () {
    var uploaded = await uploadImageToGitHub($('pf-new-upload'), 'pf');
    if (uploaded) $('pf-new-cover').value = uploaded;
  });
  $('pf-add-btn').addEventListener('click', function () {
    var cat = $('pf-new-cat').value;
    var title = $('pf-new-title').value.trim();
    if (!title) {
      setStatus('عنوان نمونه‌کار الزامی است.', 'err');
      return;
    }
    var rawUrl = $('pf-new-url').value.trim();
    var finalUrl = cat === 'video-reels' ? normalizeAparatEmbed(rawUrl) : rawUrl;
    var item = {
      id: 'pf-new-' + Date.now(),
      category: cat,
      title: title,
      subtitle: $('pf-new-sub').value.trim(),
      kind: cat === 'web-design' ? 'website' : 'embed',
      url: finalUrl,
      cover: $('pf-new-cover').value.trim() || 'assets/images/studio/hero-studio-bg.webp',
      hidden: false,
    };
    state.content.portfolio.added.unshift(item);
    $('pf-new-title').value = '';
    $('pf-new-sub').value = '';
    $('pf-new-url').value = '';
    $('pf-new-cover').value = '';
    renderPortfolio();
    markDirty();
  });
  $('pf-filter-cat').addEventListener('change', renderPortfolio);
  $('pf-search').addEventListener('input', renderPortfolio);

  // Blog add/edit + upload
  $('bl-new-upload').addEventListener('change', async function () {
    var uploaded = await uploadImageToGitHub($('bl-new-upload'), 'blog');
    if (uploaded) $('bl-new-cover').value = uploaded;
  });
  $('bl-cancel-edit').addEventListener('click', resetBlogForm);
  $('bl-save-btn').addEventListener('click', function () {
    var title = $('bl-new-title').value.trim();
    if (!title) {
      setStatus('عنوان مقاله الزامی است.', 'err');
      return;
    }
    var payload = {
      category: $('bl-new-cat').value.trim() || 'مقاله تخصصی',
      title: title,
      excerpt: $('bl-new-excerpt').value.trim(),
      cover: $('bl-new-cover').value.trim() || 'assets/images/blog/article-360-trust.webp',
    };
    if (state.editingBlogId) {
      if (state.editingBlogIsAdded) {
        var target = state.content.blog.added.find(function (x) { return x.id === state.editingBlogId; });
        if (target) Object.assign(target, payload);
      } else {
        state.content.blog.edited[state.editingBlogId] = payload;
      }
    } else {
      state.content.blog.added.unshift(Object.assign({ id: 'bl-new-' + Date.now(), hidden: false }, payload));
    }
    resetBlogForm();
    renderBlog();
    markDirty();
  });

  // Warn before closing tab with unpublished changes
  window.addEventListener('beforeunload', function (e) {
    if (state.dirty) {
      e.preventDefault();
      e.returnValue = '';
    }
  });

  // Auto-login if token exists in sessionStorage/localStorage
  var existingToken = getSavedToken();
  if (existingToken) {
    $('remember-token').checked = Boolean(localStorage.getItem(TOKEN_KEY));
    verifyAndLoad(existingToken);
  }
})();
