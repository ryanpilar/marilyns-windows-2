import { useEffect, useRef, useState } from "react";

// Keep the prerendered content visible, and start optional work just once.
export default function useNearViewport(enabled = true) {
  const ref = useRef(null);
  const [near, setNear] = useState(false);
  useEffect(() => {
    if (!enabled || near) return;
    if (!window.IntersectionObserver) {
      setNear(true);
      return;
    }
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        setNear(true);
        observer.disconnect();
      }
    }, { rootMargin: "700px 0px" });
    observer.observe(ref.current);
    return () => observer.disconnect();
  }, [enabled, near]);
  return [ref, near];
}
