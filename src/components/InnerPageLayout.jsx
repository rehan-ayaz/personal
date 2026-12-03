/**
 * @file InnerPageLayout.jsx
 * @description Standardized layout wrapper for all multi-page inner routes.
 * Implements Bran Star Layout-2 top applicant banner, breadcrumb hierarchy,
 * dynamic SEO metadata, canonical URLs, and consistent Header/Footer integration.
 */

import React, { useEffect, useRef } from 'react';
import { useLocation } from 'react-router-dom';
import Header from './Header';
import Footer from './Footer';
import InnerPageBanner from './InnerPageBanner';
import { usePageMetadata } from './PageMetadata.jsx';
import { siteUrl } from '../data/site-seo.js';

const revealSelector = '.fade_up, .fade_down, .zoom_in, .zoom_out, .fade_right, .fade_left, .flip_left, .flip_right, .flip_up, .flip_down';

export default function InnerPageLayout({
  title,
  breadcrumb,
  parentLink = null,
  parentTitle = null,
  seoTitle,
  seoDesc,
  canonicalPath,
  schema = null,
  banner,
  children,
  onOpenTerms,
  onOpenPrivacy
}) {
  const mainRef = useRef(null);
  const { pathname } = useLocation();
  const path = canonicalPath || pathname;

  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
  }, [title, seoTitle, seoDesc, canonicalPath]);

  useEffect(() => {
    const main = mainRef.current;
    if (!main) return;

    const elements = main.querySelectorAll(revealSelector);
    if (!('IntersectionObserver' in window)) {
      for (const element of elements) element.classList.add('show');
      return;
    }

    const observer = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting) {
          entry.target.classList.add('show');
          observer.unobserve(entry.target);
        }
      }
    }, { threshold: 0.2 });

    for (const element of elements) observer.observe(element);

    return () => observer.disconnect();
  }, [canonicalPath]);

  // Generate BreadcrumbList Schema
  const breadcrumbList = [
    {
      "@type": "ListItem",
      "position": 1,
      "name": "Home",
      "item": siteUrl()
    }
  ];

  if (parentLink && parentTitle) {
    breadcrumbList.push({
      "@type": "ListItem",
      "position": 2,
      "name": parentTitle,
      "item": siteUrl(parentLink)
    });
    breadcrumbList.push({
      "@type": "ListItem",
      "position": 3,
      "name": breadcrumb || title,
      "item": siteUrl(path)
    });
  } else {
    breadcrumbList.push({
      "@type": "ListItem",
      "position": 2,
      "name": breadcrumb || title,
      "item": siteUrl(path)
    });
  }

  const breadcrumbSchema = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    "itemListElement": breadcrumbList
  };

  usePageMetadata({
    title: seoTitle
      ? `${seoTitle.replace(/ \| Rehan Ayaz$/, '')} | Rehan Ayaz`
      : `${title} | Rehan Ayaz - Professional Web Developer & WordPress Specialist`,
    description: seoDesc || 'Rehan Ayaz is a professional full-stack web developer and WordPress specialist creating high-performance, conversion-driven websites and scalable web applications.',
    path,
    type: schema?.['@type'] === 'BlogPosting' ? 'article' : 'website',
    image: schema?.image,
    imageAlt: schema?.headline || schema?.name,
    schema: schema ? [breadcrumbSchema, schema] : [breadcrumbSchema],
  });

  return (
    <div className="ra-inner-page-wrapper inner-page-wrapper">

      {/* Header and Slide-out Navigation */}
      <Header />

      <main id="inner-page-main" className="ra-inner-main-content" ref={mainRef}>
        {/* ==================== [ Global Inner Pages Banner ] ==================== */}
        {banner ?? (
          <InnerPageBanner
            title={title}
            breadcrumb={breadcrumb}
            parentLink={parentLink}
            parentTitle={parentTitle}
          />
        )}

        {/* Dynamic Page Content */}
        {children}
      </main>

      {/* Footer Branding & Legal */}
      <Footer onOpenTerms={onOpenTerms} onOpenPrivacy={onOpenPrivacy} />
    </div>
  );
}
