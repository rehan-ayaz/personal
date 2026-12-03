/**
 * @file BlogDetailPage.jsx
 * @description Authentic Bran Star Layout-2 Blog Detail Page for Rehan Ayaz.
 * Restored to 100% template structural and visual parity:
 * 1. Global Inner Page Banner (InnerPageLayout)
 * 2. 2-Column Article Split (.blog-detail#blog-detail):
 *    - Left 8-col: Meta pills, hero image (image-under-1.png), article body, sub-images (image-under-2.png, image-under-3.png), blockquote (quite-detail), checklist, next post link, author review (with /assets/images/favicon.ico)
 *    - Right 4-col sticky sidebar: Search widget, Recent articles list, Categories, Tags, and direct consultation card (get-touch-design-box)
 * 3. Lead Generation Contact CTA (.contact.overflow-hidden)
 */

import React from 'react';
import ButtonLabel from "../components/ButtonLabel";
import FormattedText from '../components/FormattedText.jsx';
import { useParams, Link } from 'react-router-dom';
import InnerPageLayout from '../components/InnerPageLayout';
import Error404 from '../components/Error404.jsx';
import { siteUrl, socialImageUrl } from '../data/site-seo.js';
import ContactCtaSection from '../components/ContactCtaSection';
import { useSiteSection, useSiteContent } from '../data/SiteContent.jsx';

export default function BlogDetailPage() {
  const copy = useSiteSection('BlogDetailPage');
  const { blogs, personalInfo } = useSiteContent();
  const { slug } = useParams();
  const blogIndex = blogs.findIndex((b) => b.slug === slug || b.id === slug);
  const currentPost = blogs[blogIndex];

  if (!currentPost) {
    return <Error404 />;
  }

  const article = currentPost.body;
  const nextPost = blogs[(blogIndex + 1) % blogs.length];
  const recentPosts = blogs.filter((b) => b.id !== currentPost.id).slice(0, 3);
  const date = currentPost.date || '';
  const dateTime = /^(?:\d{4}-\d{2}-\d{2}|[A-Za-z]+ \d{1,2}, \d{4})$/.test(date)
    ? Date.parse(date.includes(',') ? `${date} UTC` : date)
    : NaN;

  const articleSchema = {
    '@context': 'https://schema.org',
    '@type': 'BlogPosting',
    headline: currentPost.title,
    description: currentPost.excerpt,
    ...(Number.isFinite(dateTime) && { datePublished: new Date(dateTime).toISOString().slice(0, 10) }),
    image: socialImageUrl(currentPost.coverImg),
    author: {
      '@type': 'Person',
      name: currentPost.author || personalInfo.name,
      image: siteUrl('/assets/images/header/mens.webp'),
    },
    url: siteUrl(`/blog/${currentPost.slug}`),
  };

  return (
    <InnerPageLayout
      title={copy.textBlogDetails}
      breadcrumb={copy.textBlogDetails}
      parentLink={copy.linkBlog}
      parentTitle={copy.textBlogsGrid}
      seoTitle={`${currentPost.title} | Rehan Ayaz`}
      seoDesc={currentPost.excerpt}
      canonicalPath={`/blog/${currentPost.slug}`}
      schema={articleSchema}
    >
      {/* ==================== [ Section 1: Authentic Layout-2 Blog Detail Body ] ==================== */}
      <div className="blog-detail" id="blog-detail">
        <div className="container">
          <div className="row deta-blog-detail-separate">
            {/* Left 8-Column Main Article */}
            <div className="col-xl-8 col-lg-8 col-md-12">
              <h2 className="second-heading zoom_in">{currentPost.title}</h2>

              {/* Meta Pills matching Layout-2 */}
              <div className="lebal-data-set my-4">
                <div className="data-fact-block">
                  <div className="blog-filed">
                    <img src={copy.mediaCategory} alt={copy.textCategory} />
                    <p>{currentPost.category}</p>
                  </div>
                  <div className="blog-filed">
                    <img src={copy.mediaReadTime} alt={copy.textReadTime} />
                    <p>{currentPost.readTime || '6 min read'}</p>
                  </div>
                </div>
                <div className="data-fact-block">
                  <div className="blog-filed">
                    <img src={copy.mediaDate} alt={copy.textDate} />
                    <p>{currentPost.date || 'November 2026'}</p>
                  </div>
                  <div className="blog-filed">
                    <img
                      src={copy.mediaAuthorAvatar}
                      alt={copy.textAuthorAvatar}
                      style={{ width: '18px', height: '18px', borderRadius: '50%' }}
                    />
                    <p>{currentPost.author || 'Rehan Ayaz'}</p>
                  </div>
                </div>
              </div>

              {/* Main Cover Illustration */}
              <div className="image-design-under data-blogred p-0 mb-4">
                <div className="blog-ledt">
                  <img src={copy.mediaLeftDetaPng} alt="" loading="lazy" />
                </div>
                <div className="img services-main-detail-img">
                  <div className="img-container">
                    <img
                      src={currentPost.coverImg || '/assets/images/blog/image-under-1.png'}
                      alt={currentPost.title}
                      className="img-fluid w-100"
                      style={{ maxHeight: '480px', objectFit: 'cover' }}
                      loading="eager"
                    />
                  </div>
                </div>
                <div className="blog-ledt-bottom">
                  <img src={copy.mediaLeftDetaPng} alt="" loading="lazy" />
                </div>
              </div>

              {/* Article Paragraphs */}
              <p className="text-services-descr fade_down">
                {currentPost.excerpt ||
                  "Modern web architectures demand uncompromising speed, resilient component isolation, and intuitive user experiences. In this deep dive, we explore production-tested strategies to optimize web platforms for conversion and scale."}
              </p>

              <div className="sec-text-desc my-4">
                <h3 className="services-sec-heading-sec text-blog-desc fade_down">
                  {article.heading}
                </h3>
              </div>

              <p className="text-services-descr fade_down">
                <FormattedText value={article.firstParagraph} />
              </p>

              {/* 2 Sub-Images matching Layout-2 */}
              <div className="box-image-design padding-thtin row my-4">
                <div className="col-xl-6 col-lg-6 col-md-6">
                  <div className="detail-image">
                    <div className="img-container">
                      <img
                        src={article.leftImage}
                        alt={article.leftAlt}
                        className="img-fluid w-100"
                        loading="lazy"
                      />
                    </div>
                  </div>
                </div>
                <div className="col-xl-6 col-lg-6 col-md-6">
                  <div className="detail-image img">
                    <div className="img-container">
                      <img
                        src={article.rightImage}
                        alt={article.rightAlt}
                        className="img-fluid w-100"
                        loading="lazy"
                      />
                    </div>
                  </div>
                </div>
              </div>

              <p className="text-services-descr fade_down">
                <FormattedText value={article.secondParagraph} />
              </p>

              {/* Layout-2 Blockquote */}
              <div className="quite-detail data-mices my-4">
                <img src={copy.mediaQuote} alt={copy.textQuote} loading="lazy" />
                <div className="bloger-quite">
                  <h3 className="text-quite">
                    {article.quote}
                  </h3>
                  <div className="design-bloger-name">
                    <div className="line-bloger"></div>
                    <p>{article.quoteAuthor}</p>
                  </div>
                </div>
              </div>

              <div className="sec-text-desc my-4">
                <h3 className="services-sec-heading-sec text-blog-desc fade_down">
                  {article.takeawaysHeading}
                </h3>
              </div>

              {/* Checklist matching Layout-2 */}
              <div className="click-text mb-4">
                {article.takeaways.map((item, index) => (
                  <div className="data-click" key={index}>
                    <img src={copy.mediaCheck} alt={copy.textCheck} />
                    <p>{item}</p>
                  </div>
                ))}
              </div>

              <p className="text-services-descr fade_down">
                <FormattedText value={article.closing} />
              </p>

              {/* Next Post Link matching Layout-2 */}
              <Link
                to={`/blog/${nextPost.slug}`}
                className="image-transpodirt text-decoration-none d-block my-5"
              >
                <p>{copy.textNextPost}</p>
                <h2 className="second-heading mb-0 color-mode">{nextPost.title}</h2>
              </Link>

              {/* Author Overview Box using /assets/images/favicon.ico */}
              <div className="sec-text-desc my-4">
                <h3 className="services-sec-heading-sec text-blog-desc fade_down">{copy.textAboutTheAuthor}</h3>
              </div>
              <div className="comment-deta mb-5">
                <div className="comment-detail d-flex align-items-start gap-3 p-4 border" style={{ backgroundColor: 'var(--sub-background)' }}>
                  <div className="image-comment">
                    <img
                      src={copy.mediaAuthorAvatar}
                      alt={copy.textRehanAyaz}
                      style={{ width: '56px', height: '56px', borderRadius: '50%' }}
                    />
                  </div>
                  <div className="design-dated-comment">
                    <div className="top-data-comment mb-2">
                      <p className="fw-bold m-0">{copy.textWrittenByRehanAyaz}</p>
                      <span className="small text-muted">{copy.textFullStackWebDeveloperWordpressSpecialist}</span>
                    </div>
                    <p className="comment-data-desc m-0 small text-muted" style={{ lineHeight: '24px' }}>
                      {copy.multilineRehanAyazSpecializesInModernReact}
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Right 4-Column Sticky Sidebar */}
            <div className="col-xl-4 col-lg-4 col-md-12">
              <aside className="position-sticky" style={{ top: '100px' }}>
                {/* Recent Articles Widget */}
                <div className="border p-4 mb-4" style={{ backgroundColor: 'var(--sub-background)' }}>
                  <p className="services-sec-heading-sec mb-3">{copy.textRecentArticles}</p>
                  <div className="d-flex flex-column gap-3">
                    {recentPosts.map((rPost) => (
                      <Link
                        to={`/blog/${rPost.slug}`}
                        key={rPost.id}
                        className="text-decoration-none text-current pb-2 border-bottom"
                      >
                        <span className="small text-muted d-block">{rPost.date}</span>
                        <h4 className="h6 m-0 mt-1 fw-bold">{rPost.title}</h4>
                      </Link>
                    ))}
                  </div>
                </div>

                {/* Tags Widget */}
                <div className="border p-4 mb-4" style={{ backgroundColor: 'var(--sub-background)' }}>
                  <p className="services-sec-heading-sec mb-3">{copy.textArticleTags}</p>
                  <div className="d-flex flex-wrap gap-2">
                    {(currentPost.tags || ['React', 'WordPress', 'Next.js', 'SEO', 'Architecture']).map(
                      (tag, tIdx) => (
                        <span
                          key={tIdx}
                          className="px-3 py-1 border small font-monospace"
                          style={{ backgroundColor: 'var(--princing-box-border)' }}
                        >
                          {tag}
                        </span>
                      )
                    )}
                  </div>
                </div>

                {/* Direct Consultation Box matching Layout-2 */}
                <div className="get-touch-design-box">
                  <Link to={copy.linkundefined} className="logo-service text-decoration-none">
                    <p>{copy.textRehan}</p>{copy.textAyaz}
                  </Link>
                  <p className="services-sec-heading-sec mb-4">
                    {copy.textHaveQuestionsAboutArchitectingYourNext}
                  </p>
                  <Link to={copy.linkContact} className="get-touch-btn text-decoration-none text-center" data-button-motion>
                    <ButtonLabel>{copy.textGetInTouch}</ButtonLabel>
                  </Link>
                  <img
                    src={copy.mediaBottomLeft}
                    alt={copy.textBottomLeft}
                    loading="lazy"
                  />
                </div>
              </aside>
            </div>
          </div>
        </div>
      </div>

      {/* ==================== [ Section 2: Lead Gen Contact CTA ] ==================== */}
      <ContactCtaSection />
    </InnerPageLayout>
  );
}
