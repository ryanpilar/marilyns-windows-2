import { useEffect } from "react";
import { useLocation, useHistory } from "react-router-dom";

export default function ScrollToTopOnRoute() {
  const { pathname, hash } = useLocation();
  const history = useHistory();
  useEffect(() => {
    if (!hash) {
      if (history.action !== "POP") window.scrollTo(0, 0);
      return;
    }
    // All destinations exist at first render. Leave ordinary history restoration alone.
    const frame = requestAnimationFrame(() => {
      document.getElementById(hash.slice(1))?.scrollIntoView();
    });
    return () => cancelAnimationFrame(frame);
  }, [history, pathname, hash]);
  return null;
}
