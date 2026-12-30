import { responsivePhoto } from "../../utils/responsiveCloudinaryImage";
import React from "react";
import { Link } from "react-router-dom";
import { normalizeAltText } from "../../utils/contentfulText";


const BlogCard2 = ({ item }) => {
  const { image, path, title } = item;
  const postTitle = item.descriptiveTitle || title;
  const postLinkLabel = `Read blog post: ${postTitle}`;

  const [blackOpacity, setBlackOpacity] = React.useState({
    isHover: false,
  });

  const handleHover = () => {
    setBlackOpacity({ isHover: !blackOpacity.isHover });
  };

  return (
    <div>
      <div className="item">
        <div className="blog-post blog-grid date-style-1 add-box-shadow m-r15">
          <div className="wt-post-media wt-img-effect zoom-slow bg-black ">
            <div
              className={blackOpacity.isHover ? "" : "wt-img-black-bg"}
              onMouseEnter={handleHover}
              onMouseLeave={handleHover}
            >
              <div className={blackOpacity.isHover ? "" : "img-opacity"}>
                <Link
                  to={path}
                  aria-label={postLinkLabel}
                >
                  <img
                    {...responsivePhoto(image, "(max-width: 640px) 92vw, 360px", 1000)}
                    loading="lazy" decoding="async"
                    alt={normalizeAltText(
                      image.alt,
                      title
                        ? `${title} image`
                        : "Blog post image"
                    )}
                  />
                </Link>
              </div>
            </div>
          </div>
          <div className="wt-post-info p-a20 bg-gray text-black">
            <div className="wt-post-title ">
              <h3 className="post-title">
                <Link
                  to={path}
                  className="text-black letter-spacing-1 font-weight-600 "
                  aria-label={postLinkLabel}
                >
                  <span className="font-16 no-line-height">{title}</span>
                </Link>
              </h3>
            </div>
            <div className="wt-post-meta ">
              <ul>
                <li className="post-date">
                  <strong> {item.dateCreated}</strong>{" "}
                </li>
              </ul>
            </div>
            <div className="wt-post-text">
              <p>{item.blogSummary}</p>
            </div>
            <Link
              to={path}
              className="site-button black radius-no text-uppercase"
              aria-label={postLinkLabel}
            >
              <span className="font-12 letter-spacing-5"> Read Post </span>{" "}
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default BlogCard2;
