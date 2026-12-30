import { matchPath } from "react-router-dom";
import articles from "../generated/blog/articles";
import maxxZip from "../content/maxxZip.json";
import { articlePattern } from "../utils/articlePath";

export const pages = [
  { name: "home", path: "/", load: () => import(/* webpackChunkName: "home" */ "./Pages/Home2") },
  { name: "about", path: "/aboutme", load: () => import(/* webpackChunkName: "about" */ "./Pages/AboutMe") },
  { name: "services", path: "/services", load: () => import(/* webpackChunkName: "services" */ "./Pages/Services") },
  { name: "maxx-zip", path: maxxZip.path, load: () => import(/* webpackChunkName: "maxx-zip" */ "./Pages/MaxxZip") },
  { name: "contact", path: "/contact", load: () => import(/* webpackChunkName: "contact" */ "./Pages/ContactPage") },
  { name: "gallery", path: "/gallery", load: () => import(/* webpackChunkName: "gallery" */ "./Pages/Gallery22") },
  { name: "blog", path: "/blog", load: () => import(/* webpackChunkName: "blog" */ "./Pages/Blog") },
];

export const legal = [
  { name: "privacy", path: "/privacy", load: () => import(/* webpackChunkName: "privacy" */ "./Pages/PrivacyPolicy") },
  { name: "terms", path: "/terms", load: () => import(/* webpackChunkName: "terms" */ "./Pages/TermsOfService") },
];

const routes = [
  ...pages,
  ...legal,
  { name: "project", path: "/gallery/room/:slug", load: () => import(/* webpackChunkName: "project" */ "./Pages/GallerySingle") },
  { name: "article", path: articlePattern, load: () => import(/* webpackChunkName: "article" */ "./Pages/BlogPost") },
];
const notFound = { name: "not-found", load: () => import(/* webpackChunkName: "not-found" */ "./Pages/NotFound") };

function matchPage(pathname) {
  for (const route of routes) {
    const match = matchPath(pathname, { path: route.path, exact: true });
    if (!match) continue;
    if (route.path !== articlePattern) return { route };
    const article = articles.get(match.params.slug);
    return article ? { route, article } : { route: notFound };
  }
  return { route: notFound };
}

// Webpack drops failed requests from its cache. Retry a transient download
// once, without reloading the document or retrying application errors.
async function loadChunk(load) {
  try {
    return await load();
  } catch (error) {
    if (error.name !== "ChunkLoadError" && error.code !== "CSS_CHUNK_LOAD_FAILED") throw error;
    return load();
  }
}

// Resolve the same component and data for prerendering, hydration and navigation.
export async function loadPage(pathname) {
  const { route, article } = matchPage(pathname);
  const [{ default: Page }, content] = await Promise.all([
    loadChunk(route.load),
    article ? loadChunk(article.load) : null,
  ]);
  const chunks = article ? [route.name, article.name] : [route.name];
  return { Page, path: route.path, pathname, chunks, postContent: content?.default };
}
