import { responsivePhoto } from "../../utils/responsiveCloudinaryImage";
import { Link, useParams } from "react-router-dom";

import EmblaCarousel from "../Common/EmblaCarousel";

import Header3 from "../Common/Header3";
import Footer from "../Common/Footer";
import Banner3 from "../Segments/Banner3";
import SEO from "../Segments/SEO";
import RelatedBlog from "../Segments/RelatedBlog";

// Social Media Share Buttons:
import { documentToReactComponents } from "@contentful/rich-text-react-renderer";
import { BLOCKS } from "@contentful/rich-text-types";

import { posts, articleBanner as blogPostBanner } from "../../content/published";
import NotFound from "./NotFound";
import {
  createHeadingRenderer,
  normalizeAltText,
} from "../../utils/contentfulText";

const BlogPost = () => {

  const { slug } = useParams();
  const singleBlogPost = posts.find(post => post.fields.slug === slug);
  if (!singleBlogPost) return <NotFound />;
  const { descriptiveTitle, metaDescription, blogAuthor, blogImages, dateCreated } = singleBlogPost.fields;
  const path = "/blog/post/" + slug;
  const hero = blogImages[0];

  // Rich text config for data coming from Contenful
  const richTextConversion = () => {
    if (singleBlogPost?.fields?.postContent) {
      const contentfulOptions = {
        renderNode: {
          "embedded-asset-block": (node) => (
            (() => {
              const asset = node?.data?.target?.fields;
              const assetFile = asset?.file;
              const assetDetails = assetFile?.details?.image;
              const rawAlt = asset?.description || asset?.title;
              const fallbackAlt = singleBlogPost?.fields?.descriptiveTitle
                ? `${singleBlogPost.fields.descriptiveTitle} image`
                : "Blog post image";
              const altText = normalizeAltText(rawAlt, fallbackAlt);

              return (
                <img
                  className="blog-post-content-image m-t20 m-b30"
                  src={assetFile?.url}
                  loading="lazy" decoding="async"
                  alt={altText}
                  width={assetDetails?.width}
                  height={assetDetails?.height}
                />
              );
            })()
          ),
          [BLOCKS.HEADING_1]: createHeadingRenderer("h2"),
          [BLOCKS.HEADING_2]: createHeadingRenderer("h2"),
          [BLOCKS.HEADING_3]: createHeadingRenderer(slug === "creating-a-home-office-with-personality" ? "h2" : "h3"),
          [BLOCKS.HEADING_4]: createHeadingRenderer("h4"),
          [BLOCKS.HEADING_5]: createHeadingRenderer("h5"),
          [BLOCKS.HEADING_6]: createHeadingRenderer("h6"),
          [BLOCKS.QUOTE]: (node, children) => (
            <div className="p-4 m-lr30">
              <blockquote className="blockquote">
                <div className="p pt-2">{children}</div>
              </blockquote>
            </div>
          ),
          [BLOCKS.UL_LIST]: (node, children) => (
            <ul className="list-angle-right m-tb60 m-lr20">{children}</ul>
          ),
          [BLOCKS.OL_LIST]: (node, children) => (
            <ol className="list-num-count m-tb40 m-lr20">{children}</ol>
          ),
          [BLOCKS.LIST_ITEM]: (node, children) => (
            <li className="p-tb10">{children}</li>
          ),
        },
        renderText: (text) => {
          return text.split("\n").reduce((children, textSegment, index) => {
            return [...children, index > 0 && <br key={index} />, textSegment];
          }, []);
        },
      };
      return documentToReactComponents(
        singleBlogPost?.fields?.postContent,
        contentfulOptions
      );
    } else {
      console.log("NO CONTENT PRESENT");
    }
  };
  return (
    <>
        <SEO
          title={singleBlogPost.fields.title
            ? `Blog Post | ${singleBlogPost.fields.title}`
            : "Blog Post | Marilyn's Windows & Interiors"}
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
            image: hero.secure_url,
            datePublished: dateCreated,
            dateModified: singleBlogPost.sys.updatedAt,
          }}
          imageAlt={normalizeAltText(hero.context.custom.alt, descriptiveTitle)}
        />

        <Header3 />
        <main>
        <article>

        <div className="page-content">
          {blogPostBanner && (
            <Banner3
              title="Blog Posting"
              titleTag="div"
              titleDecorative={true}
              pagename="Blog Post"
              bgimage={blogPostBanner}
              // posLeft={true}
              posRight={true}
            />
          )}

          <div className="section-full p-b40 square_shape1 square_shape3 tm-blog-single-wrap">
            <div className="container">
              <div className="max-mid-container">
                <div className=" p-b30">
                  {/* BREADCRUMB START */}
                  <div className="">
                    <div className="p-t20 m-r20">
                      <nav aria-label="Breadcrumb">
                        <ul className="wt-breadcrumb breadcrumb-style-2">
                          <li>
                            <Link to={"/"}>Home</Link>
                          </li>
                          <li>
                            <Link to={"/blog"}>Blog</Link>
                          </li>
                          <li>
                            {singleBlogPost?.fields?.descriptiveTitle ||
                              singleBlogPost?.fields?.title ||
                              "Post"}
                          </li>
                        </ul>
                      </nav>
                    </div>
                  </div>
                  {/* BREADCRUMB END */}
                </div>

                {singleBlogPost?.fields?.blogImages && (
                  <div className="blog-post blog-lg date-style-1 text-black">
                    <div className="wt-post-media">

                      {/* IMAGE CAROUSEL START*/}
                      <EmblaCarousel
                        ariaLabel="Blog post images"
                        autoplay={{ delay: 5000 }}
                        className="embla-blog-images"
                        options={{ duration: 25, loop: true }}
                        navigationClassName="embla-blog-images__navigation"
                        showNavigation
                      >
                        {singleBlogPost?.fields?.blogImages?.map(
                          (item, index) => (
                            <div className="item" key={index}>
                              <div className="aon-thum-bx">

                                <img
                                  src={item.secure_url}
                                  {...responsivePhoto(item.secure_url, "(min-width: 1000px) 1000px, 100vw", 1000)}
                                  loading={index === 0 ? "eager" : "lazy"}
                                  alt={normalizeAltText(
                                    item?.context?.custom?.alt,
                                    singleBlogPost?.fields?.descriptiveTitle
                                      ? `${singleBlogPost.fields.descriptiveTitle} image`
                                      : "Blog post image"
                                  )}
                                  data-pin-description={
                                    item.context.custom.dataPin
                                  }
                                  data-caption={item.context.custom.caption}
                                  width="800"
                                  height="500"
                                />

                              </div>
                            </div>
                          )
                        )}
                      </EmblaCarousel>
                      {/* IMAGE CAROUSEL END*/}

                    </div>
                    <div className="">
                      <div className="wt-post-info p-t30">
                        <div className="">
                          {/* BLOG DETAILS */}
                          <div className="wt-post-title ">
                            <h1 className="post-title">
                              <span className="text-black font-45 letter-spacing-1">
                                {singleBlogPost?.fields?.descriptiveTitle}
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
                        {/* BLOG CONTENT */}
                        <div className="row">
                          <div className="wt-post-text col-lg-12 col-md-12 col-sm-12">
                            {richTextConversion()}
                          </div>
                        </div>

                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>

        </div>
        </article>
        <div className="page-content ">
          <div className="section-full p-tb90 tm-blog-single-wrap">
            <div className="container">
              <div className="max-mid-container">
                <RelatedBlog slug={slug} />
              </div>
            </div>
          </div>
        </div>
      </main>
        <Footer />
    </>
  );
};

export default BlogPost;
