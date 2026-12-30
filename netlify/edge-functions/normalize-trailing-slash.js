import routes from "../generated/routes.js";

const known = new Set(routes);

export default function normalize(request) {
  // Netlify's manifest method list does not accept HEAD.
  if (request.method !== "GET" && request.method !== "HEAD") return;
  const url = new URL(request.url);
  const path = url.pathname.toLowerCase().replace(/\/+$/, "").replace(/\.html$/, "") || "/";
  const target = path === "/index" ? "/" : path;
  if (known.has(target) && url.pathname !== target) {
    url.pathname = target;
    return Response.redirect(url, 301);
  }
}

export const config = {
  path: "/*",
  excludedPath: ["/assets/*", "/static/*", "/.netlify/*"],
};
