export function searchArticles(query, articlesMap) {
  const q = query.toLowerCase().trim();
  const all = Object.values(articlesMap);
  if (!q) return all;
  return all
    .map(a => {
      let score = 0;
      if (a.title.toLowerCase().includes(q)) score += 10;
      if (a.tags && a.tags.some(t => t.toLowerCase().includes(q))) score += 5;
      if (a.subtitle && a.subtitle.toLowerCase().includes(q)) score += 3;
      if (a.authors && a.authors.toLowerCase().includes(q)) score += 2;
      return { ...a, _score: score };
    })
    .filter(a => a._score > 0)
    .sort((a, b) => b._score - a._score);
}
