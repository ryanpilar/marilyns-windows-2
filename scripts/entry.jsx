import { renderToString } from "react-dom/server";
import { StaticRouter } from "react-router-dom";
import { HelmetProvider } from "react-helmet-async";
import App from "../src/App";
import { pages, legal, loadPage } from "../src/components/routes";
import { projects } from "../src/content/gallery";
import { posts, blogEntries } from "../src/content/published";
export { projects, posts, blogEntries };
export * as maxxZipDetails from "../src/content/maxxZipDetails";
export { business, CANONICAL_ORIGIN } from "../src/content/business";

export const publicPaths = [
  ...pages.filter(page => !page.slug).map(page => page.path),
  ...posts.map(post => post.path),
  ...projects.map(project => project.path),
];
export const legalPaths = legal.map(page => page.path);

export async function render(pathname) {
  const page = await loadPage(pathname);
  const context = {};
  const body = renderToString(
    <HelmetProvider context={context}>
      <StaticRouter location={pathname}>
        <App initialPage={page} />
      </StaticRouter>
    </HelmetProvider>
  );
  const { title, meta, link, script } = context.helmet;
  return { head: [title, meta, link, script].join(""), body, chunks: page.chunks };
}
