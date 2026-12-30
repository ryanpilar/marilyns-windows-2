import { useMemo } from "react";
import { blogEntries } from "../../content/published";
import { useShuffledEntries } from "../../utils/useShuffledEntries";
import BlogCard2 from "./BlogCard2";

import EmblaCarousel from "../Common/EmblaCarousel";

export function RelatedBlogSection({ currentPath }) {
  return (
    <div className="page-content">
      <div className="section-full p-tb90 tm-blog-single-wrap">
        <div className="container">
          <div className="max-mid-container">
            <RelatedBlog currentPath={currentPath} />
          </div>
        </div>
      </div>
    </div>
  );
}

const RelatedBlog = ({ currentPath }) => {
  const related = useMemo(() => blogEntries.filter(post => post.path !== currentPath), [currentPath]);
  const posts = useShuffledEntries(related);

  return (
    <>
      <div>
        <div className="section-content">
          {/* TITLE START */}
          <div className="text-left">
            <h2 className="text-uppercase font-34 font-weight-400">
              More From Marilyn
            </h2>
            <div className="wt-separator-outer">
              <div className="wt-separator bg-black" />
            </div>
          </div>
          {/* TITLE END */}

          <div className="section-content ">
            {posts.length > 0 && (
              <div className="">
                <EmblaCarousel
                  ariaLabel="More blog posts"
                  className="embla-related-blog p-lr10"
                  options={{ duration: 25, loop: true }}
                  navigationClassName="embla-related-blog__navigation"
                  showNavigation
                >
                  {posts.map(item => (
                    <BlogCard2 item={item} key={item.path} />
                  ))}
                </EmblaCarousel>
              </div>
            )}
          </div>
        </div>
      </div>
    </>
  );
};

export default RelatedBlog;
