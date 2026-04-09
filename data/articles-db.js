// Built-in article metadata. User-created articles are merged in from localStorage at runtime.

export const BUILT_IN_ARTICLES = {
  "dijkstra": {
    id: "dijkstra",
    title: "Dijkstra's Algorithm",
    subtitle: "Finding shortest paths in weighted graphs",
    authors: "Edsger W. Dijkstra",
    sourcePaper: "A Note on Two Problems in Connexion with Graphs",
    sourceYear: "1959",
    status: "published",
    externalUrl: "https://joshmpollock.com/dijkstras-algorithm-article/",
    tags: ["graph theory", "shortest path", "greedy"],
    dependsOn: [],
    dependedOnBy: ["sorting-barrier"],
    createdAt: "2026-02-10",
    updatedAt: "2026-03-28",
  },
  "median-of-medians": {
    id: "median-of-medians",
    title: "Median of Medians",
    subtitle: "Deterministic linear-time selection",
    authors: "Blum, Floyd, Pratt, Rivest, Tarjan",
    sourcePaper: "Time Bounds for Selection",
    sourceYear: "1973",
    status: "published",
    externalUrl: null, // not yet uploaded — intentional broken link
    tags: ["selection", "divide and conquer", "linear time"],
    dependsOn: [],
    dependedOnBy: ["st-bottleneck"],
    createdAt: "2026-01-22",
    updatedAt: "2026-03-15",
  },
  "kahn-kalai": {
    id: "kahn-kalai",
    title: "Proof of the Kahn-Kalai Conjecture",
    subtitle: "Thresholds and expectation thresholds in random structures",
    authors: "Jinyoung Park, Huy Tuan Pham",
    sourcePaper: "A Proof of the Kahn-Kalai Conjecture",
    sourceYear: "2024",
    status: "published",
    externalUrl: "https://joshmpollock.com/kahn-kalai/",
    tags: ["probability", "combinatorics", "thresholds", "random graphs"],
    dependsOn: ["sunflower-conjecture"],
    dependedOnBy: [],
    createdAt: "2026-03-01",
    updatedAt: "2026-04-05",
  },
  "sorting-barrier": {
    id: "sorting-barrier",
    title: "Breaking the Sorting Barrier",
    subtitle: "Beyond comparison-based lower bounds",
    authors: null,
    sourcePaper: null,
    sourceYear: null,
    status: "stub",
    externalUrl: null,
    tags: ["sorting", "lower bounds", "complexity"],
    dependsOn: ["st-bottleneck", "dijkstra", "bellman-ford"],
    dependedOnBy: [],
    createdAt: null,
    updatedAt: null,
  },
  "st-bottleneck": {
    id: "st-bottleneck",
    title: "S-T Bottleneck Algorithms",
    subtitle: "Minimax path problems in networks",
    authors: null,
    sourcePaper: null,
    sourceYear: null,
    status: "stub",
    externalUrl: null,
    tags: ["graph theory", "bottleneck", "network flow"],
    dependsOn: ["median-of-medians"],
    dependedOnBy: ["sorting-barrier"],
    createdAt: null,
    updatedAt: null,
  },
  "sunflower-conjecture": {
    id: "sunflower-conjecture",
    title: "Proof of the Sunflower Conjecture",
    subtitle: "Improved bounds on sunflower-free set families",
    authors: null,
    sourcePaper: null,
    sourceYear: null,
    status: "stub",
    externalUrl: null,
    tags: ["combinatorics", "extremal set theory", "sunflowers"],
    dependsOn: [],
    dependedOnBy: ["kahn-kalai"],
    createdAt: null,
    updatedAt: null,
  },
  "bellman-ford": {
    id: "bellman-ford",
    title: "The Bellman-Ford Algorithm",
    subtitle: "Shortest paths with negative-weight edges",
    authors: null,
    sourcePaper: null,
    sourceYear: null,
    status: "stub",
    externalUrl: null,
    tags: ["graph theory", "shortest path", "dynamic programming"],
    dependsOn: [],
    dependedOnBy: ["sorting-barrier"],
    createdAt: null,
    updatedAt: null,
  },
};

// Merge user articles from localStorage over built-ins
export function loadArticles() {
  const articles = { ...BUILT_IN_ARTICLES };
  try {
    const stored = localStorage.getItem("rabbit-hole-articles");
    if (stored) {
      const userArticles = JSON.parse(stored);
      Object.assign(articles, userArticles);
    }
  } catch (e) {
    // ignore parse errors
  }
  return articles;
}

export function saveUserArticle(article) {
  try {
    const stored = localStorage.getItem("rabbit-hole-articles");
    const userArticles = stored ? JSON.parse(stored) : {};
    userArticles[article.id] = article;
    localStorage.setItem("rabbit-hole-articles", JSON.stringify(userArticles));
  } catch (e) {
    // ignore
  }
}
