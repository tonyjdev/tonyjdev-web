// ===== Tema claro/oscuro (persistente) =====
(() => {
    const root = document.documentElement;
    const toggle = document.getElementById('themeToggle');
    const saved = localStorage.getItem('theme');
    const current = saved || root.getAttribute('data-bs-theme') || 'light';
    root.setAttribute('data-bs-theme', current);
    if (toggle) {
        toggle.checked = current === 'dark';
        toggle.addEventListener('change', () => {
            const next = toggle.checked ? 'dark' : 'light';
            root.setAttribute('data-bs-theme', next);
            localStorage.setItem('theme', next);
        });
    }
})();

// ===== Modal dinámico para relatos =====
(() => {
    const storyModal = document.getElementById('storyModal');
    if (!storyModal) return;
    storyModal.addEventListener('show.bs.modal', (event) => {
        const btn = event.relatedTarget;
        if (!btn) return;
        const title = btn.getAttribute('data-bs-title') || 'Relato';
        const content = btn.getAttribute('data-bs-content') || '<p>Contenido no disponible.</p>';
        document.getElementById('storyModalTitle').textContent = title;
        document.getElementById('storyModalBody').innerHTML = content;
    });
})();

// ===== Back to Top =====
(() => {
    const backToTop = document.getElementById('btnBackToTop');
    if (!backToTop) return;
    window.addEventListener('scroll', () => {
        backToTop.style.display = window.scrollY > 400 ? 'inline-flex' : 'none';
    });
    backToTop.addEventListener('click', () => {
        window.scrollTo({ top: 0, behavior: 'smooth' });
    });
})();

// ===== Scroll suave con offset por navbar =====
(() => {
    document.querySelectorAll('a.nav-link[href^="#"]').forEach(link => {
        link.addEventListener('click', (e) => {
            const targetId = link.getAttribute('href');
            const target = document.querySelector(targetId);
            if (!target) return;
            e.preventDefault();
            const y = target.getBoundingClientRect().top + window.pageYOffset - 70;
            window.scrollTo({ top: y, behavior: 'smooth' });
        });
    });
})();

// ===== Render dinámico desde data/content.json =====
(async function renderDynamicContent() {
    const relatosEl = document.getElementById('relatos-container');
    const juegosEl  = document.getElementById('videojuegos-container');
    const doblajeEl = document.getElementById('doblaje-container');
    if (!relatosEl || !juegosEl || !doblajeEl) return;

    // Skeletons (3 por sección)
    const skeletonCard = () => `
    <div class="col">
      <div class="card h-100">
        <div class="ratio ratio-16x9 bg-body-tertiary"></div>
        <div class="card-body">
          <h3 class="h5 card-title placeholder-glow"><span class="placeholder col-8"></span></h3>
          <p class="card-text placeholder-glow"><span class="placeholder col-12"></span><span class="placeholder col-10"></span></p>
        </div>
        <div class="card-footer d-flex justify-content-between align-items-center small bg-body-tertiary">
          <span class="placeholder-glow"><span class="placeholder col-6"></span></span>
          <span class="placeholder btn btn-sm disabled col-3"></span>
        </div>
      </div>
    </div>`;
    const skeletonRow = Array.from({length:3}).map(skeletonCard).join('');
    relatosEl.innerHTML = skeletonRow;
    juegosEl.innerHTML  = skeletonRow;
    doblajeEl.innerHTML = skeletonRow;

    try {
        const res = await fetch('data/content.json', { cache: 'no-store' });
        if (!res.ok) throw new Error('No se pudo cargar content.json');
        const data = await res.json();

        // Helpers
        const esc = (s) => String(s ?? '').replace(/[&<>"']/g, m => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[m]));
        const must = (obj, fields, ctx) => {
            const missing = fields.filter(f => !(f in obj) || obj[f] === null || obj[f] === '');
            if (missing.length) console.warn(`[content.json] Faltan campos en ${ctx}:`, missing, obj);
        };

        // Normaliza arrays: admite array o string "a, b, c"
        const toArr = (v) => {
          if (Array.isArray(v)) return v;
          if (v == null) return [];
          const s = String(v).trim();
          if (!s) return [];
          return s.split(',').map(x => x.trim()).filter(Boolean);
        };
        // Renderiza badges
        const renderBadges = (items, cls) =>
            toArr(items).map(t => `<span class="badge ${cls} me-1">${esc(t)}</span>`).join('');

        // Relatos
        relatosEl.innerHTML = (data.relatos || []).map((r, i) => {
            must(r, ['title','synopsis','words','genre','image','content'], `relatos[${i}]`);
            return `
              <div class="col">
                <div class="card h-100">
                  <img src="${esc(r.image || '')}" loading="lazy" class="card-img-top" alt="Portada del relato ${esc(r.title)}" />
                  <div class="card-body">
                    <h3 class="h5 card-title">${esc(r.title)}</h3>
                    <p class="card-text text-secondary">${esc(r.synopsis)}</p>
                  </div>
                  <div class="card-footer d-flex justify-content-between align-items-center small bg-body-tertiary">
                    <span>
                      <span class="badge text-bg-secondary me-1">≈ ${esc(r.words)} palabras</span>
                      ${renderBadges(r.genre, 'text-bg-info')}
                    </span>
                    <!--
                    <span>
                      <span class="badge text-bg-secondary">≈ ${esc(r.words)} palabras</span>
                      <span class="badge text-bg-info">${esc(r.genre)}</span>
                    </span>
                    -->
                    <button class="btn btn-sm btn-primary"
                            data-bs-toggle="modal"
                            data-bs-target="#storyModal"
                            data-bs-title="${esc(r.title)}"
                            data-bs-content="${(r.content || '').replace(/"/g,'&quot;')}">
                      Leer
                    </button>
                  </div>
                </div>
              </div>`;
            }).join('');

        // Videojuegos
        juegosEl.innerHTML = (data.videojuegos || []).map((g, i) => {
            must(g, ['title','description','genre','platform','image','url'], `videojuegos[${i}]`);
            return `
              <div class="col">
                <div class="card h-100">
                  <img src="${esc(g.image || '')}" loading="lazy" class="card-img-top" alt="Captura ${esc(g.title)}" />
                  <div class="card-body">
                    <h3 class="h5 card-title">${esc(g.title)}</h3>
                    <p class="card-text text-secondary">${esc(g.description)}</p>
                  </div>
                  <div class="card-footer d-flex justify-content-between align-items-center small bg-body-tertiary">
                    <span>
                      ${renderBadges(g.genre, 'text-bg-primary')}
                      ${renderBadges(g.platform, 'text-bg-secondary')}
                    </span>
                    <a class="btn btn-sm btn-outline-primary" href="${esc(g.url)}" target="_blank" rel="noopener">
                      itch.io <i class="bi bi-box-arrow-up-right ms-1"></i>
                    </a>
                  </div>
                </div>
              </div>`;
            }).join('');

        // Doblaje
        const networkBadge = (n) => {
            const name = (n || '').toLowerCase();
            if (name.includes('youtube'))   return '<span class="badge text-bg-danger me-1">YouTube</span>';
            if (name.includes('instagram')) return '<span class="badge text-bg-warning me-1">Instagram</span>';
            if (name.includes('tiktok'))    return '<span class="badge text-bg-dark me-1">TikTok</span>';
            return `<span class="badge text-bg-secondary me-1">${esc(n || 'Red')}</span>`;
        };
        doblajeEl.innerHTML = (data.doblaje || []).map((d, i) => {
            must(d, ['title','network','image','url'], `doblaje[${i}]`);
            // titleUrl (opcional): convierte el título en enlace externo
            const title = d.titleUrl
                ? `<a href="${esc(d.titleUrl)}" target="_blank" rel="noopener">${esc(d.title)} <i class="bi bi-box-arrow-up-right ms-1"></i></a>`
                : esc(d.title);
            return `
              <div class="col">
                <div class="card h-100">
                    <img src="${esc(d.image || '')}" loading="lazy" class="card-img-top" alt="Miniatura ${esc(d.title)}" />
                    <div class="card-body">
                        <h3 class="h5 card-title">${title}</h3>
                        ${d.description ? `<p class="card-text text-secondary">${esc(d.description)}</p>` : ''}
                    </div>
                    <div class="card-footer d-flex justify-content-between align-items-center small bg-body-tertiary">
                        <span>${
                          (Array.isArray(d.network) ? d.network : toArr(d.network))
                            .map(networkBadge).join('')
                        }</span>
                    <a class="btn btn-sm btn-outline-primary" href="${esc(d.url)}" target="_blank" rel="noopener">
                      Ver <i class="bi bi-box-arrow-up-right ms-1"></i>
                    </a>
                  </div>
                </div>
              </div>`;
            }).join('');
    } catch (err) {
        console.error(err);
        relatosEl.innerHTML  = '<div class="col"><div class="alert alert-warning">No se pudieron cargar los relatos.</div></div>';
        juegosEl.innerHTML   = '<div class="col"><div class="alert alert-warning">No se pudieron cargar los videojuegos.</div></div>';
        doblajeEl.innerHTML  = '<div class="col"><div class="alert alert-warning">No se pudo cargar el doblaje.</div></div>';
    }
})();
