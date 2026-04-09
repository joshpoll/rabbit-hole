import { loadArticles, saveUserArticle } from './data/articles-db.js';
import { renderHome } from './components/home.js';
import { renderArticle } from './components/article-view.js';
import { renderEditor } from './components/article-editor.js';

// ── State ──────────────────────────────────────────────────
let articles = loadArticles();
let searchQuery = '';
let currentView = null;

// ── Router ─────────────────────────────────────────────────
function parseRoute(hash) {
  const path = hash.replace(/^#/, '') || '/';
  if (path === '/' || path === '') return { name: 'home' };
  const articleMatch = path.match(/^\/article\/([^/]+)\/edit$/);
  if (articleMatch) return { name: 'edit', id: articleMatch[1] };
  const viewMatch = path.match(/^\/article\/([^/]+)$/);
  if (viewMatch) return { name: 'article', id: viewMatch[1] };
  const createMatch = path.match(/^\/create\/([^/]+)$/);
  if (createMatch) return { name: 'create', id: createMatch[1] };
  return { name: 'home' };
}

function navigate(path) {
  window.location.hash = path;
}

function render() {
  articles = loadArticles(); // re-merge in case user saved something
  const route = parseRoute(window.location.hash);
  const app = document.getElementById('app');

  // Teardown previous
  if (currentView && currentView.destroy) currentView.destroy();

  // Wrapper with transition
  app.innerHTML = '';
  const wrap = document.createElement('div');
  wrap.className = 'page-enter';
  app.appendChild(wrap);

  if (route.name === 'home') {
    currentView = renderHome(wrap, { articles, searchQuery, navigate, onSearch });
  } else if (route.name === 'article') {
    const article = articles[route.id];
    if (!article) { navigate('/'); return; }
    currentView = renderArticle(wrap, { article, articles, navigate });
  } else if (route.name === 'edit') {
    const article = articles[route.id];
    if (!article) { navigate('/'); return; }
    currentView = renderEditor(wrap, { article, articles, navigate, onSave });
  } else if (route.name === 'create') {
    // Pre-fill from stub metadata if available
    const stub = articles[route.id] || { id: route.id };
    const draft = {
      ...stub,
      status: 'draft',
      body: '',
      createdAt: new Date().toISOString().slice(0, 10),
      updatedAt: new Date().toISOString().slice(0, 10),
    };
    currentView = renderEditor(wrap, { article: draft, articles, navigate, onSave, isNew: true });
  }
}

function onSearch(q) {
  searchQuery = q;
  // If not on home, go home to show results
  const route = parseRoute(window.location.hash);
  if (route.name !== 'home') {
    navigate('/');
  } else {
    render();
  }
}

function onSave(article, publish) {
  article.status = publish ? 'published' : 'draft';
  article.updatedAt = new Date().toISOString().slice(0, 10);
  saveUserArticle(article);
  navigate(`/article/${article.id}`);
}

// ── Boot ───────────────────────────────────────────────────
window.addEventListener('hashchange', () => {
  // Pick up search query passed from non-home pages via sessionStorage
  const stored = sessionStorage.getItem('rh-search');
  if (stored !== null) {
    searchQuery = stored;
    sessionStorage.removeItem('rh-search');
  }
  render();
});

// Also handle back-link search state on initial load
const initSearch = sessionStorage.getItem('rh-search');
if (initSearch !== null) {
  searchQuery = initSearch;
  sessionStorage.removeItem('rh-search');
}

render();
