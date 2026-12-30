import { useEffect, useState } from "react";
import { Route, useLocation } from "react-router-dom";
import { loadPage } from "./components/routes";
import ScrollToTopOnRoute from "./components/Segments/ScrollToTopOnRoute";
import ScrolToTop from "./components/Segments/ScrolToTop";

export default function App({ initialPage }) {
  const location = useLocation();
  const [page, setPage] = useState(initialPage);
  const { Page, path, pathname, postContent } = page;

  useEffect(() => {
    if (location.pathname === pathname) return;
    let cancelled = false;
    loadPage(location.pathname).then(next => {
      if (!cancelled) setPage(next);
    }).catch(() => {
      // A deployment may have replaced this tab's old chunk URLs.
      if (!cancelled) window.location.reload();
    });
    return () => { cancelled = true; };
  }, [location.pathname, pathname]);

  // Retain the previous page and its route parameters until the new chunk is ready.
  return (
    <div className="App">
      <div className="page-wraper">
        <Route exact path={path} location={pathname === location.pathname ? location : { pathname }}>
          <ScrollToTopOnRoute />
          <Page key={pathname} postContent={postContent} />
        </Route>
      </div>
      <ScrolToTop />
    </div>
  );
}
