/**
 * @file Error404.jsx
 * @description Dedicated 404 Error page component featuring custom vector illustration,
 * interactive cyan smiley badge, dual-theme support, and full navigation fallback.
 */

import React from 'react';
import ButtonLabel from "./ButtonLabel";
import Header from './Header';
import Footer from './Footer';
import { notFoundMetadata, usePageMetadata } from './PageMetadata.jsx';
import { useSiteSection } from '../data/SiteContent.jsx';

export default function Error404({ onOpenTerms, onOpenPrivacy }) {
  const copy = useSiteSection('Error404');
  usePageMetadata(notFoundMetadata);
  return (
    <>
      <Header />
      <main id="main-content" role="main" aria-label={copy.text404ErrorPage}>
        <section className="ra-error-section" id="error-404">
          <div className="container">
            <div className="ra-error-container">
              {/* Central Visual with Floating Cyan Smiley Badge */}
              <div className="ra-error-visual-wrap">
                <img
                  src={copy.media404ErrorPageNotFoundDeveloper}
                  alt={copy.text404ErrorPageNotFoundDeveloper}
                  className="ra-error-illustration"
                  loading="eager"
                  fetchPriority="high"
                />
                <div className="ra-error-smilly-badge" title={copy.textDonTWorryLetSGet}>
                  <img
                    src={copy.mediaCyanSmiley}
                    alt={copy.textCyanSmiley}
                    className="ra-error-smilly-img"
                  />
                  <span className="ra-smilly-text">{copy.textZzzError404}</span>
                </div>
              </div>

              {/* Status Badge */}
              <div className="ra-error-tag">
                <span className="ra-tag-dot"></span>
                <span>{copy.textPageNotFound}</span>
              </div>

              {/* Main Headline */}
              <h1 className="ra-error-title">
                {copy.textThisPageTookACoffeeBreak}
              </h1>

              {/* Helpful Description */}
              <p className="ra-error-desc">
                {copy.multilineTheLinkYouFollowedMightBe}
              </p>

              {/* Action Buttons */}
              <div className="ra-error-actions">
                <a href={copy.linkundefined || '/'} className="ra-btn-primary" data-button-motion>
                  <i className="ri-arrow-left-line"></i>
                  <ButtonLabel>{copy.textBackToHomepage}</ButtonLabel>
                </a>
                <a href={copy.linkContact} className="ra-btn-secondary" data-button-motion>
                  <i className="ri-mail-send-line"></i>
                  <ButtonLabel>{copy.textGetInTouch}</ButtonLabel>
                </a>
              </div>

              {/* Quick Jump Links */}
              <div className="ra-error-quicklinks-box">
                <p className="ra-error-quicklinks-title">{copy.textOrExplorePopularSections}</p>
                <div className="ra-error-quicklinks">
                  <a href={copy.linkundefined || '/'} className="ra-quicklink-pill" data-button-motion><ButtonLabel>{copy.textHome}</ButtonLabel></a>
                  <a href={copy.linkServices} className="ra-quicklink-pill" data-button-motion><ButtonLabel>{copy.textServices}</ButtonLabel></a>
                  <a href={copy.linkProjects} className="ra-quicklink-pill" data-button-motion><ButtonLabel>{copy.textFeaturedProjects}</ButtonLabel></a>
                  <a href={copy.linkExperience} className="ra-quicklink-pill" data-button-motion><ButtonLabel>{copy.textExperience}</ButtonLabel></a>
                  <a href={copy.linkProcess} className="ra-quicklink-pill" data-button-motion><ButtonLabel>{copy.textWorkProcess}</ButtonLabel></a>
                  <a href={copy.linkTestimonials} className="ra-quicklink-pill" data-button-motion><ButtonLabel>{copy.textTestimonials}</ButtonLabel></a>
                  <a href={copy.linkFaq} className="ra-quicklink-pill" data-button-motion><ButtonLabel>{copy.textFaqs}</ButtonLabel></a>
                  <a href={copy.linkContact} className="ra-quicklink-pill" data-button-motion><ButtonLabel>{copy.textContact}</ButtonLabel></a>
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>
      <Footer onOpenTerms={onOpenTerms} onOpenPrivacy={onOpenPrivacy} />
    </>
  );
}

