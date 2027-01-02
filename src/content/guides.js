import veranda from "../generated/responsive/veranda";
import maxxZip from "./maxxZip.json";
import shutters from "./shutters.json";
import { articlePath } from "../utils/articlePath";

// A custom guide is both a lazy page and a published blog entry.
export const guides = [
  {
    ...maxxZip,
    name: "maxx-zip",
    image: { ...veranda, alt: maxxZip.imageAlt },
    load: () => import(/* webpackChunkName: "maxx-zip" */ "../components/Pages/MaxxZip"),
  },
  {
    ...shutters,
    path: articlePath(shutters.slug),
    name: "article-" + shutters.slug,
    image: shutters.images[0],
    load: () => import(/* webpackChunkName: "article-a-guide-to-choosing-custom-shutters" */ "../components/Pages/Shutters"),
  },
];
