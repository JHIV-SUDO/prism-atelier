'use strict';
(() => {
  const KEY = 'prism-atelier-theme';
  const THEMES = [
    {
      id: 'nature-teal',
      name: '自然青岚',
      sub: 'Nature Teal · 默认',
      meta: '#f4f7fb',
      swatches: ['#00869E', '#2C4A7E', '#7F72AE']
    },
    {
      id: 'swiss-editorial',
      name: '瑞士白金',
      sub: 'Swiss Editorial · 刊物',
      meta: '#faf9f7',
      swatches: ['#9F2B47', '#18181B', '#B47B2B']
    },
    {
      id: 'botanical-sage',
      name: '松影书院',
      sub: 'Botanical Sage · 护眼',
      meta: '#f3f6f4',
      swatches: ['#1F7A63', '#1C342B', '#B97317']
    },
    {
      id: 'royal-indigo',
      name: '星海靛蓝',
      sub: 'Royal Indigo · AI 顶会',
      meta: '#f5f6fc',
      swatches: ['#4F46E5', '#232B52', '#0D9488']
    },
    {
      id: 'midnight-obsidian',
      name: '暗夜科研',
      sub: 'Midnight · 专业深色',
      meta: '#0d1117',
      swatches: ['#22B8CF', '#0D1117', '#A78BFA']
    }
  ];

  const validIds = new Set(THEMES.map(t => t.id));

  function getSaved() {
    try {
      const v = localStorage.getItem(KEY);
      if (v && validIds.has(v)) return v;
    } catch {}
    return 'nature-teal';
  }

  function applyTheme(id) {
    const t = THEMES.find(x => x.id === id) || THEMES[0];
    document.body.classList.remove('theme-legacy-paper');
    document.body.dataset.theme = t.id;
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute('content', t.meta);
    const btn = document.getElementById('ac-theme-toggle');
    if (btn) {
      btn.innerHTML = `<span class="ac-swatch-trio" aria-hidden="true">${t.swatches.slice(0, 2).map(c => `<i style="background:${c}"></i>`).join('')}</span><span class="ac-theme-label">${t.name}</span><span class="ac-caret" aria-hidden="true">▾</span>`;
    }
    document.querySelectorAll('.ac-theme-option').forEach(opt => {
      const active = opt.dataset.themeId === t.id;
      opt.classList.toggle('active', active);
      opt.setAttribute('aria-checked', String(active));
    });
  }

  function mountThemePicker() {
    if (document.body.classList.contains('embedded')) return;
    if (document.getElementById('ac-theme-wrap')) return;
    const host = document.querySelector('.topbar, .masthead, .editor-header');
    if (!host) return;

    const wrap = document.createElement('div');
    wrap.id = 'ac-theme-wrap';
    wrap.className = 'ac-theme-wrap';

    const btn = document.createElement('button');
    btn.type = 'button';
    btn.id = 'ac-theme-toggle';
    btn.className = 'ac-theme-toggle';
    btn.setAttribute('aria-haspopup', 'menu');
    btn.setAttribute('aria-expanded', 'false');
    btn.title = '切换界面主题配色';

    const pop = document.createElement('div');
    pop.id = 'ac-theme-popover';
    pop.className = 'ac-theme-popover';
    pop.setAttribute('role', 'menu');
    pop.hidden = true;
    pop.innerHTML = `<div class="ac-theme-pop-head">界面审美主题 · 5 套顶刊配色</div>` + THEMES.map(t => `
      <button type="button" class="ac-theme-option" role="menuitemradio" data-theme-id="${t.id}" aria-checked="false">
        <span class="ac-opt-dots">${t.swatches.map(c => `<i style="background:${c}"></i>`).join('')}</span>
        <span class="ac-opt-text"><b>${t.name}</b><small>${t.sub}</small></span>
        <span class="ac-opt-check" aria-hidden="true">✓</span>
      </button>
    `).join('');

    btn.onclick = (e) => {
      e.stopPropagation();
      const open = pop.hidden;
      pop.hidden = !open;
      btn.setAttribute('aria-expanded', String(open));
    };

    pop.addEventListener('click', (e) => {
      const opt = e.target.closest('.ac-theme-option');
      if (!opt) return;
      const id = opt.dataset.themeId;
      try { localStorage.setItem(KEY, id); } catch {}
      applyTheme(id);
      pop.hidden = true;
      btn.setAttribute('aria-expanded', 'false');
    });

    document.addEventListener('click', (e) => {
      if (!pop.hidden && !wrap.contains(e.target)) {
        pop.hidden = true;
        btn.setAttribute('aria-expanded', 'false');
      }
    });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && !pop.hidden) {
        pop.hidden = true;
        btn.setAttribute('aria-expanded', 'false');
      }
    });

    wrap.append(btn, pop);
    const actions = host.querySelector('.header-actions, .editor-actions');
    if (actions) actions.prepend(wrap);
    else host.append(wrap);
  }

  function mountMobileBottomNav() {
    if (document.body.classList.contains('embedded')) return;
    if (document.getElementById('ac-mobile-nav')) return;
    const page = (location.pathname.split('/').pop() || 'index.html').toLowerCase();
    const isCloudLanding = document.body.classList.contains('cloud-arch-home');
    const archHref = isCloudLanding ? 'index.html' : 'architecture.html';
    const dataHref = isCloudLanding ? 'figures.html' : (document.querySelector('a[href="figures.html"]') ? 'figures.html' : 'index.html');
    const isArch = page === 'architecture.html' || (isCloudLanding && (page === '' || page === 'index.html'));
    const isData = page === 'figures.html' || (!isCloudLanding && (page === '' || page === 'index.html'));
    const isEdit = page === 'architecture-editor.html';

    const nav = document.createElement('nav');
    nav.id = 'ac-mobile-nav';
    nav.className = 'ac-mobile-nav';
    nav.setAttribute('aria-label', '移动端底部导航');
    nav.innerHTML = `
      <a href="${archHref}" class="${isArch ? 'active' : ''}">
        <svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" stroke-width="1.9" aria-hidden="true"><rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/></svg>
        <span>架构图</span>
      </a>
      <a href="${dataHref}" class="${isData ? 'active' : ''}">
        <svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" stroke-width="1.9" aria-hidden="true"><path d="M4 19h16M6 16V9m6 7V5m6 11v-5"/></svg>
        <span>数据图</span>
      </a>
      <a href="architecture-editor.html" class="${isEdit ? 'active' : ''}">
        <svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" stroke-width="1.9" aria-hidden="true"><path d="M12 20h9M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z"/></svg>
        <span>在线精修</span>
      </a>
      <button type="button" id="ac-mobile-fav-btn">
        <svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" stroke-width="1.9" aria-hidden="true"><polygon points="12 3 15.1 9.2 22 10.2 17 15 18.2 21.8 12 18.6 5.8 21.8 7 15 2 10.2 8.9 9.2 12 3"/></svg>
        <span>收藏</span>
      </button>
    `;
    document.body.append(nav);
    const favBtn = nav.querySelector('#ac-mobile-fav-btn');
    const pageFav = document.getElementById('favorites-tab');
    if (pageFav) {
      favBtn.onclick = () => {
        pageFav.click();
        favBtn.classList.toggle('active', pageFav.classList.contains('active'));
        window.scrollTo({ top: 0, behavior: 'smooth' });
      };
    } else {
      favBtn.onclick = () => { location.href = archHref; };
    }
  }

  async function detectCloudStaticMode() {
    if (document.body.classList.contains('cloud-static-mode') || location.protocol === 'file:') {
      document.body.classList.add('cloud-static-mode');
      const localPill = document.querySelector('.topbar .local');
      if (localPill) localPill.innerHTML = '<i></i> 云端在线版';
      return;
    }
    const ctrl = new AbortController();
    const tid = setTimeout(() => ctrl.abort(), 1100);
    try {
      const r = await fetch('/api/health', { signal: ctrl.signal });
      if (!r.ok) {
        document.body.classList.add('cloud-static-mode');
        return;
      }
      const d = await r.json();
      if (!d || d.app !== 'vivid-workbench') document.body.classList.add('cloud-static-mode');
    } catch {
      document.body.classList.add('cloud-static-mode');
    } finally {
      clearTimeout(tid);
      const localPill = document.querySelector('.topbar .local');
      if (localPill && document.body.classList.contains('cloud-static-mode')) {
        localPill.innerHTML = '<i></i> 云端在线版';
      }
    }
  }

  const boot = () => {
    mountThemePicker();
    applyTheme(getSaved());
    mountMobileBottomNav();
    detectCloudStaticMode();
  };

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
