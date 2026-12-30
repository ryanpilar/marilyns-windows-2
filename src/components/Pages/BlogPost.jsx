import "./BlogPost.css";
import { responsivePhoto } from "../../utils/responsiveCloudinaryImage";
import { useParams } from "react-router-dom";

import BlogBreadcrumbs from "../Common/BlogBreadcrumbs";
import EmblaCarousel from "../Common/EmblaCarousel";

import Header3 from "../Common/Header3";
import Footer from "../Common/Footer";
import Banner3 from "../Segments/Banner3";
import SEO from "../Segments/SEO";
import { RelatedBlogSection } from "../Segments/RelatedBlog";

import NotFound from "./NotFound";
import { posts, articleBanner, articleSizes } from "../../content/published";
import { normalizeAltText } from "../../utils/imageAlt";

const BlogPost = ({ postContent }) => {
  const { slug } = useParams();
  const post = posts.find(item => item.slug === slug);
  if (!post || !postContent?.html) return <NotFound />;
  const { descriptiveTitle, metaDescription, blogAuthor, images, dateCreated, path } = post;
  const hero = images[0];

  return (
    <>
      <SEO
        title={`Blog Post | ${post.title}`}
        description={metaDescription}
        location={path}
        breadcrumbs={[
          { name: "Home", path: "/" },
          { name: "Blog", path: "/blog" },
          { name: descriptiveTitle, path },
        ]}
        article={{
          headline: descriptiveTitle,
          description: metaDescription,
          author: blogAuthor,
          image: hero.src,
          datePublished: dateCreated,
          dateModified: post.updatedAt,
        }}
        imageAlt={normalizeAltText(hero.alt, descriptiveTitle)}
      />

      <Header3 />
      <main>
        <article>
          <div className="page-content">
            {articleBanner && (
              <Banner3
                title="Blog Posting"
                titleTag="div"
                titleDecorative={true}
                pagename="Blog Post"
                bgimage={articleBanner}
                posRight={true}
              />
            )}
            <div className="section-full p-b40 square_shape1 square_shape3 tm-blog-single-wrap">
              <div className="container">
                <div className="max-mid-container">
                  <BlogBreadcrumbs title={descriptiveTitle} />
                  <div className="blog-post blog-lg date-style-1 text-black">
                    <div className="wt-post-media">
                      <EmblaCarousel
                        ariaLabel="Blog post images"
                        autoplay={{ delay: 5000 }}
                        className="embla-blog-images"
                        options={{ duration: 25, loop: true }}
                        navigationClassName="embla-blog-images__navigation"
                        showNavigation
                      >
                        {images.map((item, index) => (
                          <div className="item" key={index}>
                            <div className="aon-thum-bx">
                              <img
                                {...responsivePhoto(item, articleSizes, 1000)}
                                loading={index === 0 ? "eager" : "lazy"}
                                alt={normalizeAltText(item.alt, `${descriptiveTitle} image`)}
                                data-pin-description={item.dataPin}
                                data-caption={item.caption}
                              />
                            </div>
                          </div>
                        ))}
                      </EmblaCarousel>
                    </div>
                    <div className="">
                      <div className="wt-post-info p-t30">
                        <div className="">
                          <div className="wt-post-title ">
                            <h1 className="post-title">
                              <span className="text-black font-45 letter-spacing-1">
                                {descriptiveTitle}
                              </span>
                            </h1>
                          </div>
                          <div className="wt-post-meta">
                            <ul>
                              <li className="post-date">
                                <strong><time dateTime={dateCreated}>{dateCreated}</time></strong>
                              </li>
                            </ul>
                          </div>
                        </div>
                        <div className="row">
                          <div
                            className="wt-post-text col-lg-12 col-md-12 col-sm-12"
                            dangerouslySetInnerHTML={{ __html: postContent.html }}
                          />
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </article>
        <RelatedBlogSection currentPath={path} />
      </main>
      <Footer />
    </>
  );
};

export default BlogPost;
