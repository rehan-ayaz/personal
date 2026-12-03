/**
 * @file ContactPage.jsx
 * @description Authentic Bran Star Layout-2 Contact Page for Rehan Ayaz.
 * Restored to 100% template structural and visual parity:
 * 1. Global Inner Page Banner (InnerPageLayout)
 * 2. Interactive Direct Inquiry & Channels Section (.contact.overflow-hidden#contact)
 * 3. Office & Visual Map Showcase (.map-deta) with decorative corner assets and live interactive embed
 */

import React from 'react';
import InnerPageLayout from '../components/InnerPageLayout';
import { siteUrl } from '../data/site-seo.js';
import ContactCtaSection from '../components/ContactCtaSection';
import { useSiteSection, useSiteContent } from '../data/SiteContent.jsx';

export default function ContactPage() {
  const copy = useSiteSection('ContactPage');
  const { personalInfo } = useSiteContent();
  const contactSchema = {
    '@context': 'https://schema.org',
    '@type': 'ContactPage',
    name: 'Contact Rehan Ayaz - Full-Stack Developer & WordPress Specialist',
    url: siteUrl('/contact'),
    mainEntity: {
      '@type': 'Person',
      name: personalInfo.name,
      email: personalInfo.email,
      telephone: personalInfo.phone,
      url: siteUrl('/'),
      address: {
        '@type': 'PostalAddress',
        addressLocality: 'Islamabad',
        addressRegion: 'Federal Capital',
        addressCountry: 'Pakistan',
      },
    },
  };

  return (
    <InnerPageLayout
      title={copy.textContact}
      breadcrumb={copy.textContact}
      seoTitle={copy.textContactRehanAyazStartAProject}
      seoDesc={copy.multilineGetInTouchWithRehanAyaz}
      canonicalPath="/contact"
      schema={contactSchema}
    >
      {/* ==================== [ Section 1: Interactive Contact & Form ] ==================== */}
      <ContactCtaSection />

      {/* ==================== [ Section 2: Authentic Layout-2 Map & Visual Section ] ==================== */}
      <section className="map-deta data-padding pt-0">
        <h2 className="d-none">{copy.textLocationOfficeAvailability}</h2>
        <div className="container">
          <div className="row data-map-row align-items-center">
            {/* Left 6-Column: Portrait & Geometric Frames */}
            <div className="col-xl-6 col-lg-6 col-md-6 col-12">
              <div className="data-contact-image">
                <div className="image-contact-top">
                  <img src={copy.mediaTopRight} alt={copy.textTopRight} loading="lazy" />
                </div>
                <div className="image-contact-bottom">
                  <img src={copy.mediaTopLeft} alt={copy.textTopLeft} loading="lazy" />
                </div>
                <div className="img contact-last-image">
                  <div className="img-container">
                    <img
                      src={copy.mediaRehanAyazAvailability}
                      alt={copy.textRehanAyazAvailability}
                      className="img-fluid"
                      loading="lazy"
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* Right 6-Column: Embedded Location Map */}
            <div className="col-xl-6 col-lg-6 col-md-6 col-12 mt-4 mt-md-0">
              <div className="map-sec">
                <div className="map-img border" style={{ minHeight: '380px', overflow: 'hidden' }}>
                  <iframe
                    title={copy.textRehanAyazLocationMap}
                    src={copy.mediaEmbedPb1m181m121m31d212270}
                    width="100%"
                    height="380"
                    style={{ border: 0, display: 'block' }}
                    allowFullScreen=""
                    loading="lazy"
                    referrerPolicy="no-referrer-when-downgrade"
                  ></iframe>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </InnerPageLayout>
  );
}
