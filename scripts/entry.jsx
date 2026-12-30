import { renderToString } from "react-dom/server";
import { StaticRouter } from "react-router-dom";
import { HelmetProvider } from "react-helmet-async";
import App from "../src/App";
export { publicPaths, legalPaths } from "../src/components/Components";
export { projects } from "../src/content/gallery";
export { business, CANONICAL_ORIGIN } from "../src/content/business";

export function render(pathname) {
  const context = {};
  const body = renderToString(
    <HelmetProvider context={context}>
      <StaticRouter location={pathname}>
        <App />
      </StaticRouter>
    </HelmetProvider>
  );
  const { title, meta, link, script } = context.helmet;
  return { head: [title, meta, link, script].join(""), body };
}
