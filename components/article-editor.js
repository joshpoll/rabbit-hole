export function renderEditor(container, { article, articles, navigate, onSave, isNew }) {
  // Working copy
  const draft = { ...article };
  if (!draft.tags) draft.tags = [];
  if (!draft.dependsOn) draft.dependsOn = [];
  if (!draft.dependedOnBy) draft.dependedOnBy = [];

  // All possible dependency options (all articles except self)
  const depsOptions = Object.values(articles).filter(a => a.id !== draft.id);

  container.innerHTML = `
    ${renderHeader(navigate, draft, isNew)}
    <div class="editor-page">
      <div class="editor-page__header">
        <a href="${isNew ? '#/' : `#/article/${encodeURIComponent(draft.id)}`}" class="back-link" style="margin-bottom:0">
          ${arrowLeft()} ${isNew ? 'Cancel' : 'Back to article'}
        </a>
        <h2 class="editor-page__title">${isNew ? 'New Article' : 'Editing: ' + escHtml(draft.title)}</h2>
        <div class="editor-page__actions">
          <button class="btn btn--ghost" id="btn-save-draft">Save Draft</button>
          <button class="btn btn--primary" id="btn-publish">Publish</button>
        </div>
      </div>

      <div class="editor-split">
        <!-- LEFT: Form -->
        <div class="editor-pane" id="form-pane">
          <p class="editor-pane__label">Edit</p>

          ${isNew ? `
            <div class="field">
              <label for="f-id">Article ID (slug)</label>
              <input id="f-id" type="text" placeholder="e.g. bellman-ford" value="${escHtml(draft.id || '')}" />
            </div>
          ` : ''}

          <div class="field">
            <label for="f-title">Title</label>
            <input id="f-title" type="text" placeholder="Article title" value="${escHtml(draft.title || '')}" />
          </div>

          <div class="field">
            <label for="f-subtitle">Subtitle</label>
            <input id="f-subtitle" type="text" placeholder="A short tagline" value="${escHtml(draft.subtitle || '')}" />
          </div>

          <div class="field">
            <label for="f-authors">Authors</label>
            <input id="f-authors" type="text" placeholder="e.g. Dijkstra" value="${escHtml(draft.authors || '')}" />
          </div>

          <div class="field">
            <label for="f-paper">Source paper</label>
            <input id="f-paper" type="text" placeholder="Paper title" value="${escHtml(draft.sourcePaper || '')}" />
          </div>

          <div class="field">
            <label for="f-year">Year</label>
            <input id="f-year" type="text" placeholder="e.g. 1959" value="${escHtml(draft.sourceYear || '')}" style="max-width:120px" />
          </div>

          <div class="field">
            <label for="f-url">External article URL</label>
            <input id="f-url" type="url" placeholder="https://…" value="${escHtml(draft.externalUrl || '')}" />
          </div>

          <div class="field">
            <label>Tags <span style="font-weight:400;color:var(--text-muted)">(click tag to remove, type + Enter to add)</span></label>
            <div class="tags-input-wrap" id="tags-wrap">
              ${draft.tags.map(t => `<span class="tag" data-tag="${escHtml(t)}">${escHtml(t)}</span>`).join('')}
              <input id="tag-input" type="text" placeholder="Add tag…" style="border:none;outline:none;padding:0.15rem 0.3rem;flex:1;min-width:100px;font-size:0.82rem;background:transparent" />
            </div>
          </div>

          <div class="field">
            <label>Dependencies</label>
            <div class="deps-checklist" id="deps-checklist">
              ${depsOptions.map(a => `
                <label>
                  <input type="checkbox" value="${escHtml(a.id)}"
                    ${draft.dependsOn.includes(a.id) ? 'checked' : ''} />
                  ${escHtml(a.title)}
                </label>
              `).join('')}
            </div>
          </div>

          <div class="field">
            <label for="f-body">
              Body
              <span style="font-weight:400;color:var(--text-muted)"> — HTML supported; use $…$ for inline math, $$…$$ for display</span>
            </label>
            <textarea id="f-body" class="body-area" placeholder="Write the article body here…">${escHtml(draft.body || '')}</textarea>
          </div>
        </div>

        <!-- RIGHT: Preview -->
        <div class="editor-pane">
          <p class="editor-pane__label">Preview</p>
          <div class="preview-pane" id="preview-pane">
            <p style="color:var(--text-muted);font-style:italic;font-size:0.9rem">Fill in the fields on the left to see a preview.</p>
          </div>
        </div>
      </div>
    </div>
    ${renderFooter()}
  `;

  // ── Wire interactions ──────────────────────────────────────
  const fields = {
    id:       container.querySelector('#f-id'),
    title:    container.querySelector('#f-title'),
    subtitle: container.querySelector('#f-subtitle'),
    authors:  container.querySelector('#f-authors'),
    paper:    container.querySelector('#f-paper'),
    year:     container.querySelector('#f-year'),
    url:      container.querySelector('#f-url'),
    body:     container.querySelector('#f-body'),
  };

  function readDraft() {
    if (fields.id) draft.id = fields.id.value.trim();
    draft.title      = fields.title?.value.trim() || '';
    draft.subtitle   = fields.subtitle?.value.trim() || '';
    draft.authors    = fields.authors?.value.trim() || '';
    draft.sourcePaper = fields.paper?.value.trim() || '';
    draft.sourceYear = fields.year?.value.trim() || '';
    draft.externalUrl = fields.url?.value.trim() || null;
    draft.body       = fields.body?.value || '';
    // deps
    draft.dependsOn  = [...container.querySelectorAll('#deps-checklist input:checked')].map(el => el.value);
  }

  function updatePreview() {
    readDraft();
    const pane = container.querySelector('#preview-pane');
    if (!pane) return;
    pane.innerHTML = `
      <h1>${escHtml(draft.title || 'Untitled')}</h1>
      ${draft.subtitle ? `<p class="preview-subtitle">${escHtml(draft.subtitle)}</p>` : ''}
      <p class="preview-byline">${[draft.authors, draft.sourcePaper, draft.sourceYear].filter(Boolean).join(' · ')}</p>
      ${draft.body || '<p style="color:var(--text-muted);font-style:italic">No body yet.</p>'}
    `;
    if (window.renderMathInElement) {
      try {
        window.renderMathInElement(pane, {
          delimiters: [
            { left: '$$', right: '$$', display: true },
            { left: '$', right: '$', display: false },
          ],
          throwOnError: false,
        });
      } catch(e) {}
    }
  }

  // Live preview on any field change
  Object.values(fields).forEach(el => {
    if (el) el.addEventListener('input', updatePreview);
  });

  container.querySelectorAll('#deps-checklist input').forEach(el => {
    el.addEventListener('change', updatePreview);
  });

  // Tags
  const tagInput = container.querySelector('#tag-input');
  const tagsWrap = container.querySelector('#tags-wrap');

  function renderTags() {
    // Remove all existing tag spans, keep the input
    tagsWrap.querySelectorAll('.tag').forEach(el => el.remove());
    draft.tags.forEach(t => {
      const span = document.createElement('span');
      span.className = 'tag';
      span.dataset.tag = t;
      span.textContent = t;
      span.style.cursor = 'pointer';
      span.addEventListener('click', () => {
        draft.tags = draft.tags.filter(x => x !== t);
        renderTags();
        updatePreview();
      });
      tagsWrap.insertBefore(span, tagInput);
    });
  }

  tagInput.addEventListener('keydown', e => {
    if (e.key === 'Enter' || e.key === ',') {
      e.preventDefault();
      const val = tagInput.value.trim().replace(/,$/, '');
      if (val && !draft.tags.includes(val)) {
        draft.tags.push(val);
        renderTags();
        updatePreview();
      }
      tagInput.value = '';
    }
  });

  // Make existing tag spans clickable
  container.querySelectorAll('#tags-wrap .tag').forEach(span => {
    span.style.cursor = 'pointer';
    span.addEventListener('click', () => {
      draft.tags = draft.tags.filter(t => t !== span.dataset.tag);
      renderTags();
      updatePreview();
    });
  });

  // Save / publish buttons
  container.querySelector('#btn-save-draft').addEventListener('click', () => {
    readDraft();
    onSave(draft, false);
  });

  container.querySelector('#btn-publish').addEventListener('click', () => {
    readDraft();
    if (!draft.title) { alert('Please add a title.'); return; }
    if (!draft.id)    { alert('Please add an article ID.'); return; }
    onSave(draft, true);
  });

  // Initial preview
  updatePreview();

  // Wire header search
  wireHeaderSearch(container, navigate);

  return {};
}

function renderHeader(navigate, draft, isNew) {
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
          <input class="search-input header-search-input" type="search" placeholder="Search articles…" aria-label="Search" />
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
      sessionStorage.setItem('rh-search', e.target.value);
      window.location.hash = '/';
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

function escHtml(s) {
  return String(s || '').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
}
