export function renderCard(article) {
  const cls = article.status === 'stub' ? 'card card--stub'
            : article.status === 'draft' ? 'card card--draft'
            : 'card';

  const badge = article.status === 'stub'
    ? `<span class="card__badge card__badge--stub">stub</span>`
    : article.status === 'draft'
    ? `<span class="card__badge card__badge--draft">draft</span>`
    : `<span class="card__badge card__badge--published">illustrated</span>`;

  const meta = article.authors
    ? `<span class="card__meta">${escHtml(article.authors)}${article.sourceYear ? ` &middot; ${article.sourceYear}` : ''}</span>`
    : '';

  const tags = article.tags && article.tags.length
    ? `<div class="card__tags">${article.tags.map(t => `<span class="tag">${escHtml(t)}</span>`).join('')}</div>`
    : '';

  return `
    <article class="${cls}" data-article-id="${escHtml(article.id)}" role="link" tabindex="0">
      ${badge}
      <h2 class="card__title">${escHtml(article.title)}</h2>
      ${article.subtitle ? `<p class="card__subtitle">${escHtml(article.subtitle)}</p>` : ''}
      ${tags}
      ${meta}
    </article>
  `;
}

function escHtml(s) {
  return String(s || '').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
}
