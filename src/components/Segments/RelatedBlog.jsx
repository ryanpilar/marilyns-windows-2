import { useMemo } from "react";
import { posts } from "../../content/published";
import { useShuffledEntries } from "../../utils/useShuffledEntries";
import BlogCard2 from "./BlogCard2";

import EmblaCarousel from "../Common/EmblaCarousel";

const RelatedBlog = ({ slug }) => {

  const related = useMemo(() => posts.filter(post => post.fields.slug !== slug), [slug]);
  const blogPost = useShuffledEntries(related);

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
            {blogPost && (
              <div className="">
                <EmblaCarousel
                  ariaLabel="More blog posts"
                  className="embla-related-blog p-lr10"
                  options={{ duration: 25, loop: true }}
                  navigationClassName="embla-related-blog__navigation"
                  showNavigation
                >
                  {blogPost.map((item, index) => (
                    <BlogCard2 item={item} key={index} />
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
