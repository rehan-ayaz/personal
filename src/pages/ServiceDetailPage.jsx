/**
 * @file ServiceDetailPage.jsx
 * @description Authentic Bran Star Layout-2 Service Detail page.
 * Restored to 100% template structural and visual parity:
 * 1. 2-Column Split Layout (.services-detail-seprate#seprate-services)
 *    - Left 8-col: Headline, overview, hero image (image-under.png), 6 process cards, 2 sub-images (image-under-1.png, image-under-2.png), benefit checklist (arrow-tic.png), interactive FAQ accordion
 *    - Right 4-col sticky sidebar: "More Services" nav widget (arrow-1.png/arrow-hover.png) and "Get In Touch" direct card
 * 2. Dual-Track Marquee Ribbon (.slider-logo)
 * 3. Relevant Case Studies Showcase (.project)
 * 4. Lead Generation Contact CTA (.contact.overflow-hidden)
 */

import React, { useState } from 'react';
import ButtonLabel from "../components/ButtonLabel";
import { useParams, Link } from 'react-router-dom';
import InnerPageLayout from '../components/InnerPageLayout';
import Error404 from '../components/Error404.jsx';
import { siteUrl } from '../data/site-seo.js';
import MarqueeRibbon from '../components/MarqueeRibbon';
import ContactCtaSection from '../components/ContactCtaSection';

import { useSiteSection, useSiteContent } from '../data/SiteContent.jsx';

export default function ServiceDetailPage() {
  const copy = useSiteSection('ServiceDetailPage');
  const { services, projects, personalInfo } = useSiteContent();
  const { slug } = useParams();
  const currentService = services.find((s) => s.slug === slug);
  const [openFaq, setOpenFaq] = useState(0);

  if (!currentService) {
    return <Error404 />;
  }

  const relatedProjectList = projects.filter(
    (p) =>
      currentService.relatedProjects?.includes(p.slug) ||
      currentService.relatedProjects?.includes(p.id)
  );

  const serviceSchema = {
    '@context': 'https://schema.org',
    '@type': 'Service',
    name: currentService.title,
    description: currentService.detail.introduction,
    provider: {
      '@type': 'Person',
      name: personalInfo.name,
      url: siteUrl('/'),
    },
    serviceType: currentService.category,
    url: siteUrl(`/services/${currentService.slug}`),
  };

  const content = currentService.detail;
  const processItems = content.process;
  const faqs = content.faqs;
  const imagePath = index => content.images[index].image;

  return (
    <InnerPageLayout
      title={currentService.shortTitle || currentService.title}
      parentLink={copy.linkServices}
      parentTitle={copy.textServices}
      seoTitle={`${currentService.title} | Rehan Ayaz`}
      seoDesc={currentService.shortDesc || content.introduction}
      canonicalPath={`/services/${currentService.slug}`}
      schema={serviceSchema}
    >
      {/* ==================== [ Section 1: 2-Column Split Service Detail ] ==================== */}
      <section className="services-detail-seprate" id="seprate-services">
        <div className="container">
          <div className="row data-page-service">
            {/* Left 8-Column Main Content */}
            <div className="col-xl-8 col-lg-8 col-md-12">
              <div className="heading-data-princing">
                <h2 className="second-heading zoom_in">
                  {content.heading}
                </h2>
                <img src={copy.mediaRoundShape} alt={copy.textRoundShape} loading="lazy" />
              </div>

              <p className="text-services-descr fade_down">
                {content.introduction}
              </p>
              <p className="text-services-descr fade_down mt-4">
                {content.approach}
              </p>

              {/* Main Service Hero Mockup */}
              <div className="img services-main-detail-img">
                <div className="img-container">
                  <img
                    src={imagePath(0)}
                    alt={content.images[0].alt}
                    className="img-fluid w-100"
                    loading="eager"
                  />
                </div>
              </div>

              <h2 className="services-sec-heading-sec fade_down">{content.processHeading}</h2>
              <p className="text-services-descr text-start">
                {content.processIntro}
              </p>

              {/* 6 Process Cards Grid */}
              <div className="box-design-services-under">
                {processItems.map((prc, idx) => (
                  <div className="design-box-project zoom_in" key={idx}>
                    <h3 className="data-font">{prc.title || prc.step}</h3>
                    <span className="data-desc-font">{prc.desc}</span>
                  </div>
                ))}
              </div>

              {/* 2 Detail Sub-Images */}
              <div className="box-image-design row">
                <div className="col-xl-6 col-lg-6 col-md-6">
                  <div className="detail-image">
                    <div className="img-container">
                      <img
                        src={imagePath(1)}
                        alt={content.images[1].alt}
                        className="img-fluid"
                        loading="lazy"
                      />
                    </div>
                  </div>
                </div>
                <div className="col-xl-6 col-lg-6 col-md-6">
                  <div className="detail-image img">
                    <div className="img-container">
                      <img
                        src={imagePath(2)}
                        alt={content.images[2].alt}
                        className="img-fluid"
                        loading="lazy"
                      />
                    </div>
                  </div>
                </div>
              </div>

              <p className="text-services-descr text-start">
                {content.delivery}
              </p>

              {/* Why Choose Us & Checkmarks */}
              <div className="sec-text-desc">
                <h3 className="services-sec-heading-sec fade_down">
                  {content.benefitsHeading}
                </h3>
              </div>
              <p className="text-services-descr text-start">
                {content.benefitsIntro}
              </p>

              <div className="data-mail-all">
                <div className="peralax-data-seted fade_down">
                  <div className="image-tick">
                    <img src={copy.mediaCheck} alt={copy.textCheck} />
                  </div>
                  <div className="text-tick">
                    <h2 className="data-font-sky">{content.benefits[0].title}</h2>
                    <span className="data-desc-font">
                      {content.benefits[0].desc}
                    </span>
                  </div>
                </div>

                <div className="peralax-data-seted fade_down">
                  <div className="image-tick">
                    <img src={copy.mediaCheck} alt={copy.textCheck} />
                  </div>
                  <div className="text-tick">
                    <h2 className="data-font-sky">{content.benefits[1].title}</h2>
                    <span className="data-desc-font">
                      {content.benefits[1].desc}
                    </span>
                  </div>
                </div>

                <div className="peralax-data-seted fade_down">
                  <div className="image-tick">
                    <img src={copy.mediaCheck} alt={copy.textCheck} />
                  </div>
                  <div className="text-tick">
                    <h2 className="data-font-sky">{content.benefits[2].title}</h2>
                    <span className="data-desc-font">
                      {content.benefits[2].desc}
                    </span>
                  </div>
                </div>
              </div>

              <p className="text-services-descr text-start">
                {content.closing}
              </p>

              {/* Service FAQs Accordion */}
              <div className="faq-servicece-title">
                <h2 className="services-sec-heading-sec mb-0">{copy.textFrequentlyAskedQuestions}</h2>
              </div>
              <div className="faq-data-services">
                {faqs.map((faq, fIdx) => {
                  const isOpen = openFaq === fIdx;
                  return (
                    <div
                      className={`faq-services-question ${isOpen ? 'active' : ''}`}
                      key={fIdx}
                      onClick={() => setOpenFaq(isOpen ? -1 : fIdx)}
                      style={{ cursor: 'pointer' }}
                    >
                      <button type="button" className="question-data-faq" aria-expanded={isOpen}>
                        <span className="rount-services-arrow" aria-hidden="true">
                          <i
                            className={
                              isOpen ? 'ri-arrow-up-s-line' : 'ri-arrow-down-s-line'
                            }
                          ></i>
                        </span>
                        <span className="question-services">{faq.q}</span>
                      </button>
                      {isOpen && <p className="answer-question-faq">{faq.a}</p>}
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Right 4-Column Sticky Sidebar */}
            <div className="col-xl-4 col-lg-4 col-md-7 col-sm-12">
              <div className="right-services-data-tickey">
                <p className="services-sec-heading-sec">{copy.textMoreServices}</p>
                <div className="box-design-faq">
                  {services.map((s, idx) => {
                    const isCurrent = s.slug === currentService.slug;
                    const paddedNum = String(idx + 1).padStart(2, '0');
                    return (
                      <Link
                        to={`/services/${s.slug}`}
                        className={`data-faq-join text-decoration-none ${
                          idx === services.length - 1 ? 'border-0 pb-0' : ''
                        }`}
                        key={s.id}
                      >
                        <div className="data-name-faq-num">
                          <h2>{paddedNum}</h2>
                          <h2
                            style={{
                              color: isCurrent ? 'var(--theme-data)' : undefined,
                            }}
                          >
                            {s.shortTitle || s.title}
                          </h2>
                        </div>
                        <div className="image-faq-data">
                          <img
                            src={copy.mediaArrow1}
                            className="data-arrow"
                            alt={copy.textArrow1}
                          />
                          <img
                            src={copy.mediaArrowHover}
                            className="data-hider"
                            alt={copy.textArrowHover}
                          />
                        </div>
                      </Link>
                    );
                  })}
                </div>

                {/* Direct Consultation Box matching Layout-2 */}
                <div className="get-touch-design-box">
                  <Link to={copy.linkundefined} className="logo-service text-decoration-none">
                    <p>{copy.textRehan}</p>{copy.textAyaz}
                  </Link>
                  <p className="services-sec-heading-sec mb-4">
                    {content.inquiry}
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
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ==================== [ Section 2: Dual-Track Marquee Ribbon ] ==================== */}
      <MarqueeRibbon />

      {/* ==================== [ Section 3: Related Case Studies ] ==================== */}
      <section className="project data-padding pb-0" id="project">
        <div className="container">
          <div className="row project-top align-items-center mb-5">
            <div className="col-xl-6 col-lg-6 col-md-12">
              <div className="title-design">
                <h2 className="second-heading mb-0 fade_down">{copy.textSelectedCaseStudies}</h2>
                <img src={copy.mediaRoundShape} alt={copy.textRoundShape} loading="lazy" />
              </div>
            </div>
            <div className="col-xl-6 col-lg-6 col-md-12">
              <div className="data-left">
                <span className="heading fade_down">
                  {content.related}
                </span>
              </div>
            </div>
          </div>

          <div className="row g-4">
            {(relatedProjectList.length ? relatedProjectList : projects)
              .slice(0, 3)
              .map((prj, pIdx) => (
                <div className="col-lg-4 col-md-6" key={prj.id}>
                  <Link
                    to={`/projects/${prj.slug}`}
                    className="data-project-detail-made text-decoration-none d-block h-100"
                  >
                    <div className="project-slider-image">
                      <div className="img image-project-data">
                        <div className="img-container">
                          <img
                            src={prj.desktopImg}
                            alt={prj.title}
                            className="img-fluid w-100"
                            style={{ minHeight: '260px', objectFit: 'cover' }}
                            loading="lazy"
                          />
                        </div>
                      </div>
                    </div>
                    <div className="project-data-cond">
                      <div className="num-project-slider">
                        <h3>{String(pIdx + 1).padStart(2, '0')}</h3>
                        <img src={copy.mediaArrow} alt={copy.textArrow} />
                      </div>
                      <div className="name-slider-project">
                        <h3>{prj.title}</h3>
                        <div className="detail-data-main">
                          <span className="name-contru">{prj.category}</span>
                          <span className="name-contru">
                            {prj.tag}
                          </span>
                        </div>
                      </div>
                    </div>
                  </Link>
                </div>
              ))}
          </div>
        </div>
      </section>

      {/* ==================== [ Section 4: Lead Gen Contact CTA ] ==================== */}
      <ContactCtaSection />
    </InnerPageLayout>
  );
}
