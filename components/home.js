import { searchArticles } from '../lib/search.js';
import { renderCard } from './article-card.js';

export function renderHome(container, { articles, searchQuery, navigate, onSearch }) {
  const isSearching = searchQuery && searchQuery.trim().length > 0;
  const results = searchArticles(searchQuery, articles);
  const published = Object.values(articles).filter(a => a.status === 'published');

  container.innerHTML = `
    ${renderHeader(searchQuery, navigate)}
    <main>
      ${isSearching ? renderSearchResults(results, searchQuery) : renderBrowse(articles, published)}
    </main>
    ${renderFooter()}
  `;

  // Wire search
  wireSearch(container, searchQuery, onSearch);

  // Wire card clicks
  container.querySelectorAll('[data-article-id]').forEach(el => {
    el.addEventListener('click', e => {
      e.preventDefault();
      navigate(`/article/${el.dataset.articleId}`);
    });
  });

  return {};
}

function renderHeader(searchQuery, navigate) {
  return `
    <header class="site-header">
      <div class="site-header__inner">
        <a href="#/" class="site-logo">
          <img src="assets/favicon.svg" class="site-logo__icon" alt="" />
          <span class="site-logo__name">Rabbit <span>Hole</span></span>
        </a>
        <div class="header-search search-wrap">
          ${searchIcon()}
          <input
            class="search-input"
            type="search"
            placeholder="Search papers, algorithms, authors…"
            value="${escHtml(searchQuery || '')}"
            aria-label="Search articles"
          />
        </div>
      </div>
    </header>
  `;
}

function renderBrowse(articles, published) {
  const all = Object.values(articles);
  const stubs = all.filter(a => a.status === 'stub');
  const drafts = all.filter(a => a.status === 'draft');

  return `
    <section class="hero">
      <p class="hero__eyebrow">A Searchable Warren of Knowledge</p>
      <h1 class="hero__title">Rabbit <em>Hole</em></h1>
      <p class="hero__subtitle">
        Illustrated explorations of computer science and mathematics—
        from elegant proofs to essential algorithms.
        Follow the dependencies and see how deep it goes.
      </p>
      <div class="hero__search search-wrap">
        ${searchIcon()}
        <input
          class="search-input hero-search-input"
          type="search"
          placeholder="Try "shortest path", "combinatorics", "Dijkstra"…"
          aria-label="Search articles"
        />
      </div>
    </section>

    <div class="container">
      ${published.length > 0 ? `
        <div class="rule">
          <div class="rule__diamond"></div>
          <span class="rule__label">Published Articles</span>
          <div class="rule__diamond"></div>
        </div>
        <div class="article-grid article-grid--featured">
          ${published.map(a => renderCard(a)).join('')}
        </div>
      ` : ''}

      ${drafts.length > 0 ? `
        <div class="rule">
          <div class="rule__diamond"></div>
          <span class="rule__label">Your Drafts</span>
          <div class="rule__diamond"></div>
        </div>
        <div class="article-grid">
          ${drafts.map(a => renderCard(a)).join('')}
        </div>
      ` : ''}

      <div class="rule">
        <div class="rule__diamond"></div>
        <span class="rule__label">Stubs — Waiting to be Written</span>
        <div class="rule__diamond"></div>
      </div>
      <div class="article-grid">
        ${stubs.map(a => renderCard(a)).join('')}
      </div>
    </div>
  `;
}

function renderSearchResults(results, query) {
  return `
    <div class="search-results-header">
      <h2>${results.length} result${results.length !== 1 ? 's' : ''} for <em>"${escHtml(query)}"</em></h2>
    </div>
    <div class="container" style="padding-top:1.5rem">
      ${results.length === 0
        ? `<p class="no-results">No articles found. Perhaps you should write one.</p>`
        : `<div class="article-grid">${results.map(a => renderCard(a)).join('')}</div>`
      }
    </div>
  `;
}

function renderFooter() {
  return `
    <footer class="site-footer">
      <p>Rabbit Hole &mdash; illustrated mathematics &amp; computer science &mdash;
      <a href="https://joshmpollock.com" target="_blank" rel="noopener">joshmpollock.com</a></p>
    </footer>
  `;
}

function wireSearch(container, currentQuery, onSearch) {
  let debounce = null;
  container.querySelectorAll('.search-input').forEach(input => {
    input.value = currentQuery || '';
    input.addEventListener('input', e => {
      // Keep all search inputs in sync
      container.querySelectorAll('.search-input').forEach(other => {
        if (other !== e.target) other.value = e.target.value;
      });
      clearTimeout(debounce);
      debounce = setTimeout(() => onSearch(e.target.value), 200);
    });
  });
}

function searchIcon() {
  return `<svg class="search-wrap__icon" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5">
    <circle cx="6.5" cy="6.5" r="4.5"/><path d="M11 11l3 3" stroke-linecap="round"/>
  </svg>`;
}

function escHtml(s) {
  return String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
}
