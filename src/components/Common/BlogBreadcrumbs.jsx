import { Link } from "react-router-dom";

export default function BlogBreadcrumbs({ title }) {
  return (
    <nav className="p-t20 m-r20 p-b30" aria-label="Breadcrumb">
      <ul className="wt-breadcrumb breadcrumb-style-2">
        <li><Link to="/">Home</Link></li>
        <li><Link to="/blog">Blog</Link></li>
        <li aria-current="page">{title}</li>
      </ul>
    </nav>
  );
}
