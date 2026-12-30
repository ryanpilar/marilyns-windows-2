import { Route, Switch, useLocation } from "react-router-dom";
import ScrollToTopOnRoute from "./Segments/ScrollToTopOnRoute";
import Home from "./Pages/Home2";
import AboutMe from "./Pages/AboutMe";
import Blog from "./Pages/Blog";
import BlogPost from "./Pages/BlogPost";
import Gallery from "./Pages/Gallery22";
import GallerySingle from "./Pages/GallerySingle";
import Services from "./Pages/Services";
import MaxxZip from "./Pages/MaxxZip";
import Contact from "./Pages/ContactPage";
import Privacy from "./Pages/PrivacyPolicy";
import Terms from "./Pages/TermsOfService";
import NotFound from "./Pages/NotFound";
import { posts } from "../content/published";
import { projects } from "../content/gallery";

const pages = {
  "/": Home,
  "/aboutme": AboutMe,
  "/services": Services,
  "/maxx-zip-exterior-roller-shades": MaxxZip,
  "/contact": Contact,
  "/gallery": Gallery,
  "/blog": Blog,
};
export const publicPaths = [
  ...Object.keys(pages),
  ...posts.map(post => "/blog/post/" + post.fields.slug),
  ...projects.map(project => "/gallery/room/" + project.slug),
];
const legal = { "/terms": Terms, "/privacy": Privacy };
export const legalPaths = Object.keys(legal);

export default function Components() {
  const { pathname } = useLocation();
  return (
    <div className="page-wraper">
      <ScrollToTopOnRoute />
      <Switch key={pathname}>
        {Object.entries({ ...pages, ...legal }).map(([path, Page]) => (
          <Route key={path} path={path} exact component={Page} />
        ))}
        <Route exact path="/gallery/room/:slug" component={GallerySingle} />
        <Route exact path="/blog/post/:slug" component={BlogPost} />
        <Route component={NotFound} />
      </Switch>
    </div>
  );
}
