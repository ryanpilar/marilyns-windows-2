import snapshot from "../generated/blog/index.json";
import veranda from "../generated/responsive/veranda";
import { articlePath } from "../utils/articlePath";
import maxxZip from "./maxxZip.json";

export const { posts: contentfulPosts, blogBanner, articleBanner } = snapshot;

// Cards link to a page's existing URL. Only Contentful articles need a generated article route.
export const blogEntries = [
  { ...maxxZip, image: { ...veranda, alt: maxxZip.imageAlt } },
  ...contentfulPosts.map(({ fields }) => ({
    path: articlePath(fields.slug),
    title: fields.title || fields.descriptiveTitle,
    descriptiveTitle: fields.descriptiveTitle,
    dateCreated: fields.dateCreated,
    blogSummary: fields.blogSummary,
    image: fields.blogImages[0],
  })),
].sort((a, b) => Date.parse(b.dateCreated) - Date.parse(a.dateCreated));
