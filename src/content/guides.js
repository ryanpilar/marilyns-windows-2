import veranda from "../generated/responsive/veranda";
import maxxZip from "./maxxZip.json";

// A custom guide is both a lazy page and a published blog entry.
export const guides = [
  {
    ...maxxZip,
    name: "maxx-zip",
    image: { ...veranda, alt: maxxZip.imageAlt },
    load: () => import(/* webpackChunkName: "maxx-zip" */ "../components/Pages/MaxxZip"),
  },
];
