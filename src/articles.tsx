import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import type { Home } from "./model";
import type { Article } from "@kismet-tech/sdk/entities";
import { stories } from "./stories";
import { region } from "./site";

// Bundled stories use the same blocks as the SDK article reader.
function escape(text: string) {
  return text
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;");
}
const bundled: Article[] = stories.map((s) => ({
  id: s.slug,
  slug: s.slug,
  title: s.title,
  resourceType: "content",
  type: "article",
  displayType: "guide",
  excerpt: s.intro,
  hero: { url: s.image, alt: s.region },
  categories: [s.guide],
  links: { self: "/blog/" + s.slug },
  publication: {
    publishedAt: "2026-12-10T00:00:00Z",
    updatedAt: "2026-12-10T00:00:00Z",
  },
  bodyFormat: "kismet-blocks@1",
  body: s.sections.map((x) => ({
    type: "prose",
    html: "<h2>" + escape(x.title) + "</h2><p>" + escape(x.body) + "</p>",
  })),
}));
const context = createContext(bundled);
export const useArticles = () => useContext(context);
export function Articles({ children }: { children: ReactNode }) {
  const live = process.env.NEXT_PUBLIC_ARTICLE_MODE === "connected";
  const [data, setData] = useState<Article[]>(live ? [] : bundled),
    [failed, setFailed] = useState(false);
  useEffect(() => {
    if (!live) return;
    const abort = new AbortController();
    fetch("/api/articles", { signal: abort.signal })
      .then(async (r) => {
        if (!r.ok) throw Error();
        return r.json();
      })
      .then(setData)
      .catch(() => {
        if (!abort.signal.aborted) setFailed(true);
      });
    return () => abort.abort();
  }, [live]);
  return (
    <context.Provider value={data}>
      {failed && location.pathname.startsWith("/blog") && (
        <p role="alert">The guidebook is temporarily unavailable.</p>
      )}
      {children}
    </context.Provider>
  );
}
export function articleRegion(article: Article) {
  return article.hero?.alt || article.categories[0] || region;
}
function prose(html: string) {
  const doc = new DOMParser().parseFromString(html, "text/html");
  return [...doc.body.childNodes].map((node, i) => {
    const tag = node.nodeName.toLowerCase(),
      text = node.textContent || "";
    if (!text.trim() || tag === "script" || tag === "style") return null;
    if (/^h[1-6]$/.test(tag)) return <h2 key={i}>{text}</h2>;
    return <p key={i}>{text}</p>;
  });
}
export function ArticleBody({
  article,
  homes,
}: {
  article: Article;
  homes: Home[];
}) {
  return (
    <>
      {article.body.map((block, i) => {
        switch (block.type) {
          case "prose":
            return <section key={i}>{prose(block.html)}</section>;
          case "image":
            return (
              <figure key={i}>
                <img src={block.url} alt={block.alt || ""} />
                <figcaption>{block.caption}</figcaption>
              </figure>
            );
          case "pullquote":
            return (
              <blockquote key={i}>
                {block.text}
                <cite>{block.cite}</cite>
              </blockquote>
            );
          case "faq":
            return (
              <section key={i}>
                {block.items.map((f) => (
                  <details key={f.q}>
                    <summary>{f.q}</summary>
                    <p>{f.a}</p>
                  </details>
                ))}
              </section>
            );
          case "property": {
            const home = homes.find((h) => h.id === block.vacationRentalId);
            return home ? (
              <a key={i} href={"/stays/" + encodeURIComponent(home.slug)}>
                {home.name}
              </a>
            ) : null;
          }
        }
      })}
    </>
  );
}
