import { generatePath } from "react-router-dom";

export const articlePattern = "/blog/post/:slug";
export const articlePath = slug => generatePath(articlePattern, { slug });
