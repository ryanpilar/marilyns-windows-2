import { useEffect, useRef } from "react";
import loadScriptOnce from "./loadScriptOnce";

export default function useMasonry(filter) {
  const grid = useRef(null);
  const instance = useRef(null);
  const currentFilter = useRef(filter);

  useEffect(() => {
    currentFilter.current = filter;
    instance.current?.arrange({ filter });
  }, [filter]);

  useEffect(() => {
    const element = grid.current;
    let disposed = false;
    let frame;
    function scheduleLayout() {
      if (frame) return;
      frame = requestAnimationFrame(() => {
        frame = null;
        instance.current?.layout();
      });
    }

    loadScriptOnce("/assets/js/isotope.pkgd.min.js").then(() => {
      if (disposed) return;
      instance.current = new window.Isotope(element, {
        itemSelector: ".masonry-item",
        transitionDuration: "1s",
        filter: currentFilter.current,
      });
      element.addEventListener("load", scheduleLayout, true);
    }).catch(error => console.error("Gallery layout unavailable", error));

    return () => {
      disposed = true;
      element.removeEventListener("load", scheduleLayout, true);
      cancelAnimationFrame(frame);
      instance.current?.destroy();
      instance.current = null;
    };
  }, []);

  return grid;
}
