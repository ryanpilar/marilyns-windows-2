import blog from "../generated/blog/index.json";
import banners from "./blog/banners.json";
import { guides } from "./guides";
import { articlePath } from "../utils/articlePath";

export const { blogBanner, articleBanner } = banners;
export const { articleSizes } = blog;

export const blogEntries = [
  ...guides,
  ...blog.posts.map(post => ({
    ...post,
    path: articlePath(post.slug),
    image: post.images[0],
  })),
].sort((a, b) => Date.parse(b.dateCreated) - Date.parse(a.dateCreated));

// A guide with a slug retains its original blog URL and date in the sitemap.
export const posts = blogEntries.filter(entry => entry.slug);
