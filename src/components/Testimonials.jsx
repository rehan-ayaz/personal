/**
 * @file Testimonials.jsx
 * @description Infinite scrolling marquee ticker showcasing comprehensive services,
 * technologies, and capabilities aligned with the new services showcase,
 * featuring seamless dual-track infinite looping and dual-class naming convention (ra-*).
 */
import React from 'react';
import { useSiteSection } from '../data/SiteContent.jsx';





export default function Testimonials(props) {
  const copy = useSiteSection('Testimonials');
  const primaryServices = copy.listPrimaryservices;
  const secondaryServices = copy.listSecondaryservices;
  return (
    <>
      {/* ==================== [ Logo Scroll Slider Section Start ] ==================== */}
      <section id="testimonials" className="ra-slider-logo slider-logo" aria-label={copy.textServicesAndCapabilitiesMarquee}>
        {/* Ribbon 1: Top / Dark Ribbon (Left Scroll) */}
        <div className="ra-logos-data logos-data ra-logos1 logos1">
          <div className="ra-logos-slide logos-slide">
            <div className="ra-marquee__content marquee__content">
              {primaryServices.map((text, idx) => (
                <div className="ra-marquee-img-main marquee-img-main" key={`p1-${idx}`}>
                  <h3>{text}</h3>
                  <span className="ra-marquee-separator marquee-separator">
                    <img
                      className="ra-marquue-flower marquue-flower"
                      src={copy.mediaFlowerPng}
                      alt=""
                      aria-hidden="true"
                      loading="lazy"
                      decoding="async"
                    />
                  </span>
                </div>
              ))}
            </div>
            <div className="ra-marquee__content marquee__content" aria-hidden="true">
              {primaryServices.map((text, idx) => (
                <div className="ra-marquee-img-main marquee-img-main" key={`p2-${idx}`}>
                  <h3>{text}</h3>
                  <span className="ra-marquee-separator marquee-separator">
                    <img
                      className="ra-marquue-flower marquue-flower"
                      src={copy.mediaFlowerPng}
                      alt=""
                      aria-hidden="true"
                      loading="lazy"
                      decoding="async"
                    />
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Ribbon 2: Bottom / Light Ribbon (Reverse Right Scroll) */}
        <div className="ra-logos-data logos-data ra-logos2 logos2">
          <div className="ra-logos-slide logos-slide ra-logos-slide2 logos-slide2">
            <div className="ra-marquee__content marquee__content">
              {secondaryServices.map((text, idx) => (
                <div className="ra-marquee-img-main marquee-img-main" key={`s1-${idx}`}>
                  <h3 className="ra-image-logos image-logos">{text}</h3>
                  <span className="ra-marquee-separator marquee-separator">
                    <img
                      className="ra-marquue-flower marquue-flower"
                      src={copy.mediaFlowerPng}
                      alt=""
                      aria-hidden="true"
                      loading="lazy"
                      decoding="async"
                    />
                  </span>
                </div>
              ))}
            </div>
            <div className="ra-marquee__content marquee__content" aria-hidden="true">
              {secondaryServices.map((text, idx) => (
                <div className="ra-marquee-img-main marquee-img-main" key={`s2-${idx}`}>
                  <h3 className="ra-image-logos image-logos">{text}</h3>
                  <span className="ra-marquee-separator marquee-separator">
                    <img
                      className="ra-marquue-flower marquue-flower"
                      src={copy.mediaFlowerPng}
                      alt=""
                      aria-hidden="true"
                      loading="lazy"
                      decoding="async"
                    />
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
