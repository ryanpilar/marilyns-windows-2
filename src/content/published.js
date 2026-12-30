import { useEffect, useState } from "react";
import snapshot from "../generated/site.json";

export const {
  year, posts, rooms, about, affiliates, slides, galleryBanner, blogBanner,
  articleBanner, serviceBanner, designProcess,
} = snapshot;

// Match the generated HTML on first render, then shuffle as the original carousels did.
export function useShuffledEntries(entries, exclude, count = entries.length) {
  const [selection, setSelection] = useState(() =>
    entries.filter(item => item.fields.slug !== exclude).slice(0, count)
  );
  useEffect(() => {
    const items = entries.filter(item => item.fields.slug !== exclude);
    for (let i = items.length - 1; i > 0; i -= 1) {
      const j = Math.floor(Math.random() * (i + 1));
      [items[i], items[j]] = [items[j], items[i]];
    }
    setSelection(items.slice(0, count));
  }, [entries, exclude, count]);
  return selection;
}
