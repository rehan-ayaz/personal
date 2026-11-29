/**
 * @file Pricing.jsx
 * @description Pricing plans component with transparent service packages and
 * standardized dual-class naming convention (ra-*).
 */
import React, { useEffect, useRef } from 'react';
import ButtonLabel from './ButtonLabel';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SplitText } from 'gsap/SplitText';
import { useSiteSection, useSiteContent } from '../data/SiteContent.jsx';

export default function Pricing() {
  const copy = useSiteSection('Pricing');
  const { whatsappUrl } = useSiteContent().personalInfo;
  const sectionRef = useRef(null);
  const headingRef = useRef(null);

  useEffect(() => {
    const section = sectionRef.current;
    const heading = headingRef.current;
    const animation = window.gsap || gsap;
    const splitText = window.SplitText || SplitText;
    animation.registerPlugin(window.ScrollTrigger || ScrollTrigger, splitText);

    const context = animation.context(() => {
      splitText.create(heading, {
        type: 'lines,words,chars',
        linesClass: 'split-line',
        autoSplit: true,
        onSplit: ({ chars }) => {
          const wrapper = section.closest('#smooth-wrapper');
          const scroller = window.smoother?.wrapper() === wrapper ? wrapper : window;
          return animation.fromTo(chars, { opacity: 0.3, x: -7 }, {
            scrollTrigger: { trigger: heading, scroller, start: 'top 92%', end: 'top 60%', scrub: 1 },
            x: 0,
            y: 0,
            opacity: 1,
            duration: 0.7,
            stagger: 0.2,
          });
        },
      });
    }, section);

    const revealElements = section.querySelectorAll('.ra-fade-down, .ra-zoom-in');
    const observer = 'IntersectionObserver' in window ? new IntersectionObserver((entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        entry.target.classList.add('show');
        observer.unobserve(entry.target);
      }
    }, { threshold: 0.2 }) : null;
    for (const element of revealElements) {
      if (observer) observer.observe(element);
      else element.classList.add('show');
    }

    return () => {
      observer?.disconnect();
      context.revert();
    };
  }, []);

  return (
    <>
        {/* ==================== [ Pricing section Start ] ==================== */}
        <section className="ra-pricing pricing ra-data-padding data-padding" id="pricing" ref={sectionRef} style={{ '--princ-box': 'transparent' }}>
            <div className="container">
                <div className="row">
                    <div className="col-lg-6 col-md-12">
                        <div className="ra-heading-data-princing heading-data-princing">
                            {/* The shared component initializes these animations for every route. */}
                            <h2 className="ra-second-heading second-heading" ref={headingRef} data-split-initialized="true">{copy.textMyPricingPlans}</h2>
                            <p className="ra-heading-descr heading-descr ra-fade-down">{copy.multilineTransparentAndCompetitivePricingPackagesTailored}</p>
                            <img src={copy.mediaRoundShapePng} alt="" loading="lazy" decoding="async" />
                        </div>
                    </div>
                </div>
                <div className="row pricing-detail">
                  {copy.plans.map((plan, index) => (
                    <div className="col-xl-4 col-lg-6 col-md-6 col-sm-6" key={index}>
                      <div className="ra-pricing-box pricing-box ra-zoom-in">
                        <div className="ra-image-right image-right">
                          <img src={copy.mediaTopRightPng} alt="" loading="lazy" decoding="async" />
                        </div>
                        <div>
                          <p className="ra-type-box type-box">{plan.title}</p>
                          <div className="ra-price-tag price-tag">
                            <p className="ra-price-number price-number">{plan.price}</p>
                            <span className="ra-type-box type-box">{plan.period}</span>
                          </div>
                          <div className="ra-line-data line-data"></div>
                          <div className="ra-list-prince list-prince">
                            {plan.features.map((feature, featureIndex) => (
                              <div className="ra-clicke-area clicke-area" key={featureIndex}>
                                <img src={copy.mediaCheckIcon} alt={copy.textCheckIcon} loading="lazy" decoding="async" />
                                <p className="ra-availble availble">{feature}</p>
                              </div>
                            ))}
                          </div>
                        </div>
                        <a href={whatsappUrl.replace(/\/$/, '') + '?text=' + encodeURIComponent(plan.whatsappMessage)} target="_blank" rel="noopener noreferrer" className="ra-btn-princ btn-princ" data-button-motion style={{ textDecoration: "none", display: "flex", alignItems: "center", justifyContent: "center" }}><ButtonLabel>{plan.button}</ButtonLabel></a>
                      </div>
                    </div>
                  ))}
                </div>
            </div>
        </section>

    </>
  );
}
