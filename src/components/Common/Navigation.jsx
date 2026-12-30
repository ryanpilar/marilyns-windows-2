import { useState } from "react";
import { NavLink } from "react-router-dom";
import { HashLink } from "react-router-hash-link";
import Icon from "./Icon";

export default function Navigation({ onNavigate }) {
  const [expanded, setExpanded] = useState(false);
  return (
    <ul className="nav navbar-nav" onClick={event => {
      if (event.target.closest("a")) onNavigate?.();
    }}>
      <li>
        <NavLink to="/">Home</NavLink>
      </li>

      <li>
        <NavLink to="/aboutme">My Story</NavLink>
      </li>

      <li className={expanded ? "has-child nav-active" : "has-child"}>
        <NavLink to={"/services"}>Services</NavLink>
        <button
          type="button"
          className="submenu-toogle"
          aria-label="Toggle services menu"
          aria-controls="service-links"
          aria-expanded={expanded}
          onClick={() => setExpanded(!expanded)}
        >
          <Icon name="angle-right" />
        </button>
        <div className="sub-menu v-sub-menu">
          <ul id="service-links">
            <li>
              <HashLink smooth to={"/services#overview"}>Overview</HashLink>
            </li>
            <li>
              <HashLink smooth to={"/services#locations"}>Location</HashLink>
            </li>
            <li>
              <HashLink smooth to={"/services#selectServices"}>Select Services</HashLink>
            </li>
            <li>
              <HashLink smooth to={"/services#designProcess"}>The Design Process</HashLink>
            </li>
            <li>
              <HashLink smooth to={"/services#faq"}>FAQ</HashLink>
            </li>
          </ul>
        </div>
      </li>

      <li>
        <NavLink to="/gallery">Gallery</NavLink>
      </li>

      <li>
        <NavLink to="/blog">Blog</NavLink>
      </li>

      <li>
        <NavLink to="/contact">Contact</NavLink>
      </li>
    </ul>
  );
}
