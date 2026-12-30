import { useEffect, useRef, useState } from "react";
import { NavLink } from "react-router-dom";
import Navigation from "./Navigation";
import Icon from "./Icon";
import logoDark from "../../images/logo-dark.webp";

export default function Header3() {
  const [isMenuActive, setMenuActive] = useState(false);
  const [sharing, setSharing] = useState(false);
  const header = useRef(null);
  const dropdown = useRef(null);
  const menuButton = useRef(null);
  const shareButton = useRef(null);

  function navigateSocialLinks(event) {
    if (event.key !== "ArrowDown" && event.key !== "ArrowUp") return;
    event.preventDefault();
    const links = Array.from(dropdown.current.querySelectorAll("a[href]"));
    const current = links.indexOf(event.target);
    const next = event.key === "ArrowDown"
      ? Math.min(current + 1, links.length - 1)
      : current === -1 ? links.length - 1 : Math.max(current - 1, 0);
    setSharing(true);
    // Wait for the menu to be displayed before moving keyboard focus.
    requestAnimationFrame(() => links[next]?.focus());
  }

  useEffect(() => {
    if (!isMenuActive && !sharing) return;
    function dismiss(event) {
      if (!dropdown.current?.contains(event.target)) setSharing(false);
      if (!header.current?.contains(event.target)) setMenuActive(false);
    }
    function escape(event) {
      if (event.key !== "Escape") return;
      if (sharing) {
        setSharing(false);
        shareButton.current?.focus();
      } else {
        setMenuActive(false);
        menuButton.current?.focus();
      }
    }
    document.addEventListener("click", dismiss);
    document.addEventListener("keydown", escape);
    return () => {
      document.removeEventListener("click", dismiss);
      document.removeEventListener("keydown", escape);
    };
  }, [isMenuActive, sharing]);

  return (
    <header
      ref={header}
      className={`${isMenuActive ? "active " : ""}site-header site-header-sticky header-style-1 nav-wide mobile-responsive-navigation`}
    >
      <div id="top" className="sticky-header main-bar-wraper">
        <div className="main-bar bg-white p-t10">
          <div className="container">
            <div className="logo-header">
              <div className="logo-header-inner logo-header-one">
                <NavLink to={"/"} aria-label="Home">
                  <img
                    className="site-header-logo"
                    src={logoDark}
                    width={320}
                    height={123}
                    alt="Marilyn's Logo"
                  />
                </NavLink>
              </div>
            </div>

            {/* NAV Toggle Button */}
            <button
              ref={menuButton}
              onClick={() => { setMenuActive(!isMenuActive); setSharing(false); }}
              id="mobile-responsive-drawer"
              aria-controls="site-navigation"
              aria-expanded={isMenuActive}
              type="button"
              className={isMenuActive ? "navbar-toggle" : "navbar-toggle collapsed"}
            >
              <span className="sr-only">Toggle navigation</span>
              <span className="icon-bar icon-bar-first" />
              <span className="icon-bar icon-bar-two" />
              <span className="icon-bar icon-bar-three" />
            </button>

            {/* ETRA Nav */}
            <div className="extra-nav">
              <div className="extra-cell"></div>
            </div>
            {/* ETRA Nav */}

            <div className="extra-nav">
              <div className="extra-cell">
                <div
                  ref={dropdown}
                  className={sharing ? "dropdown share-icon-btn open" : "dropdown share-icon-btn"}
                  onKeyDown={navigateSocialLinks}
                  onBlur={event => {
                    if (!event.currentTarget.contains(event.relatedTarget)) setSharing(false);
                  }}
                >
                  <button
                    type="button"
                    className="site-search-btn dropdown-toggle"
                    ref={shareButton}
                    onClick={() => setSharing(!sharing)}
                    aria-expanded={sharing}
                    aria-controls="social-links"
                    aria-label="Toggle My Social Media"
                  >
                    <Icon name="share-alt" />
                  </button>
                  <div id="social-links" className="dropdown-menu bg-white">
                    <div className="top-bar">
                      <ul className="social-bx list-inline">
                        <li>
                          <a
                            target="_blank"
                            rel="noreferrer noopener"
                            href="https://www.facebook.com/marilynswindows/"
                            onClick={() => setSharing(false)}
                            aria-label="My Facebook"
                          >
                            <Icon name="facebook" />
                          </a>
                        </li>
                        <li>
                          <a
                            target="_blank"
                            rel="noreferrer noopener"
                            href="https://www.instagram.com/marilynwindowsandinteriors/"
                            onClick={() => setSharing(false)}
                            aria-label="My Instagram"
                          >
                            <Icon name="instagram" />
                          </a>
                        </li>
                      </ul>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* MAIN Vav */}
            <div id="site-navigation" className={`header-nav navbar-collapse collapse${isMenuActive ? " in" : ""}`}>
              <Navigation onNavigate={() => setMenuActive(false)} />
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}
