import { renderToString } from "react-dom/server";
import { StaticRouter } from "react-router-dom";
import { HelmetProvider } from "react-helmet-async";
import App from "../src/App";
import { pages, legal, loadPage } from "../src/components/routes";
import { projects } from "../src/content/gallery";
import { contentfulPosts } from "../src/content/published";
import { articlePath } from "../src/utils/articlePath";
export { projects };
export { business, CANONICAL_ORIGIN } from "../src/content/business";

export const publicPaths = [
  ...pages.map(page => page.path),
  ...contentfulPosts.map(post => articlePath(post.fields.slug)),
  ...projects.map(project => "/gallery/room/" + project.slug),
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
