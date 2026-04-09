export function renderArticle(container, { article, articles, navigate }) {
  if (article.status === 'stub' || article.status === undefined) {
    renderStub(container, { article, articles, navigate });
    return {};
  }

  const depChips = buildDepChips(article, articles);
  const dependedOnByChips = buildDependedOnByChips(article, articles);
  const hasDeps = depChips || dependedOnByChips;

  const urlBlurb = article.externalUrl
    ? `<div class="article-cta">
        <div>
          <div class="article-cta__text">The full illustrated article is ready to read.</div>
          <div class="article-cta__sub">Opens on joshmpollock.com</div>
        </div>
        <a href="${escHtml(article.externalUrl)}" target="_blank" rel="noopener" class="btn btn--primary btn--large">
          Read Article &rarr;
        </a>
      </div>`
    : `<div class="article-cta" style="background:var(--lavender-light);border-color:var(--lavender)">
        <div>
          <div class="article-cta__text" style="color:#5a5470">This article is still being typeset.</div>
          <div class="article-cta__sub">Check back soon — the rabbit hole is being dug.</div>
        </div>
        <span class="btn btn--ghost" style="cursor:default">Coming soon</span>
      </div>`;

  container.innerHTML = `
    ${renderHeader(navigate)}
    <main class="article-page">
      <div class="container--narrow">
        <a href="#/" class="back-link">
          ${arrowLeft()} Browse all articles
        </a>

        <div class="article-header">
          <h1 class="article-header__title">${escHtml(article.title)}</h1>
          ${article.subtitle ? `<p class="article-header__subtitle">${escHtml(article.subtitle)}</p>` : ''}
          <div class="article-header__byline">
            ${article.authors ? `<span><strong>Authors</strong> ${escHtml(article.authors)}</span>` : ''}
            ${article.sourcePaper ? `<span class="sep">&middot;</span><span><strong>Source</strong> <em>${escHtml(article.sourcePaper)}</em>${article.sourceYear ? ` (${article.sourceYear})` : ''}</span>` : ''}
          </div>

          ${article.tags && article.tags.length ? `
            <div style="margin-top:0.75rem;display:flex;flex-wrap:wrap;gap:0.4rem">
              ${article.tags.map(t => `<span class="tag">${escHtml(t)}</span>`).join('')}
            </div>` : ''}
        </div>

        <div class="article-divider"></div>
        ${urlBlurb}

        ${article.body ? `
          <div class="article-body" style="font-family:var(--serif);font-size:1.05rem;line-height:1.8">
            ${article.body}
          </div>
        ` : ''}

        ${hasDeps ? `
          <div class="deps-section">
            <div class="rule" style="margin-top:3rem">
              <div class="rule__diamond"></div>
              <span class="rule__label">Down the Rabbit Hole</span>
              <div class="rule__diamond"></div>
            </div>

            ${depChips ? `
              <p style="font-size:0.82rem;color:var(--text-muted);margin-bottom:0.6rem;font-family:var(--mono);letter-spacing:0.06em;text-transform:uppercase">Prerequisites</p>
              <div class="deps-grid">${depChips}</div>
            ` : ''}

            ${dependedOnByChips ? `
              <p style="font-size:0.82rem;color:var(--text-muted);margin:1.25rem 0 0.6rem;font-family:var(--mono);letter-spacing:0.06em;text-transform:uppercase">Appears in</p>
              <div class="deps-grid">${dependedOnByChips}</div>
            ` : ''}
          </div>
        ` : ''}

        <div style="margin-top:2.5rem;padding-top:1.5rem;border-top:1px solid var(--border);display:flex;gap:0.75rem">
          <a href="#/article/${escHtml(article.id)}/edit" class="btn btn--secondary">
            ${pencilIcon()} Edit article
          </a>
        </div>
      </div>
    </main>
    ${renderFooter()}
  `;

  // Wire header search
  wireHeaderSearch(container, navigate);

  // Render KaTeX if body has math
  if (article.body && window.renderMathInElement) {
    const bodyEl = container.querySelector('.article-body');
    if (bodyEl) {
      try {
        window.renderMathInElement(bodyEl, {
          delimiters: [
            { left: '$$', right: '$$', display: true },
            { left: '$', right: '$', display: false },
          ],
          throwOnError: false,
        });
      } catch (e) {}
    }
  }

  return {};
}

function renderStub(container, { article, articles, navigate }) {
  const dependedOnByChips = buildDependedOnByChips(article, articles);
  const depChips = buildDepChips(article, articles);

  container.innerHTML = `
    ${renderHeader(navigate)}
    <main class="stub-page">
      <div class="container--narrow">
        <a href="#/" class="back-link">
          ${arrowLeft()} Browse all articles
        </a>

        <div class="article-header">
          <h1 class="article-header__title">${escHtml(article.title)}</h1>
          ${article.subtitle ? `<p class="article-header__subtitle">${escHtml(article.subtitle)}</p>` : ''}
          ${article.tags && article.tags.length ? `
            <div style="margin-top:0.75rem;display:flex;flex-wrap:wrap;gap:0.4rem">
              ${article.tags.map(t => `<span class="tag">${escHtml(t)}</span>`).join('')}
            </div>` : ''}
        </div>

        <div class="stub-hero">
          <span class="stub-hero__icon">🕳️</span>
          <p class="stub-hero__msg">This article hasn't been written yet.</p>
          <p class="stub-hero__sub">The rabbit hole awaits.</p>
          <a href="#/create/${escHtml(article.id)}" class="btn btn--amber btn--large">
            Write this article
          </a>
        </div>

        ${depChips || dependedOnByChips ? `
          <div class="deps-section">
            <div class="rule">
              <div class="rule__diamond"></div>
              <span class="rule__label">Down the Rabbit Hole</span>
              <div class="rule__diamond"></div>
            </div>

            ${depChips ? `
              <p style="font-size:0.82rem;color:var(--text-muted);margin-bottom:0.6rem;font-family:var(--mono);letter-spacing:0.06em;text-transform:uppercase">Would depend on</p>
              <div class="deps-grid">${depChips}</div>
            ` : ''}

            ${dependedOnByChips ? `
              <p style="font-size:0.82rem;color:var(--text-muted);margin:1.25rem 0 0.6rem;font-family:var(--mono);letter-spacing:0.06em;text-transform:uppercase">Referenced by</p>
              <div class="deps-grid">${dependedOnByChips}</div>
            ` : ''}
          </div>
        ` : ''}
      </div>
    </main>
    ${renderFooter()}
  `;

  wireHeaderSearch(container, navigate);
}

function buildDepChips(article, articles) {
  if (!article.dependsOn || !article.dependsOn.length) return '';
  return article.dependsOn.map(id => {
    const dep = articles[id];
    if (!dep) return '';
    const isStub = dep.status === 'stub';
    return `<a href="#/article/${escHtml(id)}" class="dep-chip ${isStub ? 'dep-chip--stub' : ''}">
      <span class="dep-chip__label">${isStub ? 'stub' : 'article'}</span>
      <span class="dep-chip__title">${escHtml(dep.title)}</span>
    </a>`;
  }).join('');
}

function buildDependedOnByChips(article, articles) {
  if (!article.dependedOnBy || !article.dependedOnBy.length) return '';
  return article.dependedOnBy.map(id => {
    const dep = articles[id];
    if (!dep) return '';
    const isStub = dep.status === 'stub';
    return `<a href="#/article/${escHtml(id)}" class="dep-chip ${isStub ? 'dep-chip--stub' : ''}">
      <span class="dep-chip__label">${isStub ? 'stub' : 'article'}</span>
      <span class="dep-chip__title">${escHtml(dep.title)}</span>
    </a>`;
  }).join('');
}

function renderHeader(navigate) {
  return `
    <header class="site-header">
      <div class="site-header__inner">
        <a href="#/" class="site-logo">
          <img src="assets/favicon.svg" class="site-logo__icon" alt="" />
          <span class="site-logo__name">Rabbit <span>Hole</span></span>
        </a>
        <div class="header-search search-wrap">
          <svg class="search-wrap__icon" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5">
            <circle cx="6.5" cy="6.5" r="4.5"/><path d="M11 11l3 3" stroke-linecap="round"/>
          </svg>
          <input class="search-input header-search-input" type="search" placeholder="Search articles…" aria-label="Search articles" />
        </div>
      </div>
    </header>
  `;
}

function wireHeaderSearch(container, navigate) {
  let debounce = null;
  const input = container.querySelector('.header-search-input');
  if (!input) return;
  input.addEventListener('input', e => {
    clearTimeout(debounce);
    debounce = setTimeout(() => {
      window.location.hash = '/';
      // We need to trigger a search — store in sessionStorage and let home pick it up
      sessionStorage.setItem('rh-search', e.target.value);
      window.dispatchEvent(new HashChangeEvent('hashchange'));
    }, 200);
  });
}

function renderFooter() {
  return `<footer class="site-footer">
    <p>Rabbit Hole &mdash; illustrated mathematics &amp; computer science &mdash;
    <a href="https://joshmpollock.com" target="_blank" rel="noopener">joshmpollock.com</a></p>
  </footer>`;
}

function arrowLeft() {
  return `<svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round">
    <path d="M10 3L5 8l5 5"/>
  </svg>`;
}

function pencilIcon() {
  return `<svg width="14" height="14" viewBox="0 0 14 14" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">
    <path d="M9.5 1.5l3 3L4 13H1v-3L9.5 1.5z"/>
  </svg>`;
}

function escHtml(s) {
  return String(s || '').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
}
