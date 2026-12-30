import { articlePath } from "../utils/articlePath";
import articles from "../generated/blog/articles";
import { loadPage, pages } from "./routes";

// Tests can run before fetching the Contentful snapshot.
jest.mock("../generated/blog/articles", () => new Map(), { virtual: true });
jest.mock("./Pages/BlogPost", () => () => null);
jest.mock("./Pages/NotFound", () => () => null);

const contact = pages.find(page => page.name === "contact");
const chunkError = Object.assign(new Error("Download interrupted"), { name: "ChunkLoadError" });

afterEach(() => {
  jest.restoreAllMocks();
  articles.clear();
});

test("retry a transient route download without a full page reload", async () => {
  const Page = () => null;
  const load = jest.spyOn(contact, "load").mockRejectedValueOnce(chunkError)
    .mockResolvedValueOnce({ default: Page });
  expect((await loadPage("/contact")).Page).toBe(Page);
  expect(load).toHaveBeenCalledTimes(2);
});

test("stop after one retry and let the static page take over", async () => {
  const load = jest.spyOn(contact, "load").mockRejectedValue(chunkError);
  await expect(loadPage("/contact")).rejects.toBe(chunkError);
  expect(load).toHaveBeenCalledTimes(2);
});

test("do not retry application errors", async () => {
  const load = jest.spyOn(contact, "load").mockRejectedValue(new Error("Module error"));
  await expect(loadPage("/contact")).rejects.toThrow("Module error");
  expect(load).toHaveBeenCalledTimes(1);
});

test("load only the matched article, including on trailing-slash URLs", async () => {
  const load = jest.fn().mockResolvedValue({ default: { content: [] } });
  articles.set("window-seat", { name: "article-window-seat", load });
  const page = await loadPage(articlePath("window-seat") + "/");
  expect(page.chunks).toEqual(["article", "article-window-seat"]);
  expect(page.postContent).toEqual({ content: [] });
  expect((await loadPage(articlePath("missing"))).chunks).toEqual(["not-found"]);
  expect(load).toHaveBeenCalledTimes(1);
});
