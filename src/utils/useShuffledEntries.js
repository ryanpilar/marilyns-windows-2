import { useEffect, useState } from "react";

// Match the generated HTML on first render, then shuffle as the original carousels did.
export function useShuffledEntries(entries, count = entries.length) {
  const [selection, setSelection] = useState(() => entries.slice(0, count));
  useEffect(() => {
    const items = [...entries];
    for (let i = items.length - 1; i > 0; i -= 1) {
      const j = Math.floor(Math.random() * (i + 1));
      [items[i], items[j]] = [items[j], items[i]];
    }
    setSelection(items.slice(0, count));
  }, [entries, count]);
  return selection;
}
