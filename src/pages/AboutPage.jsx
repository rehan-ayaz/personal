import React, { useState } from 'react';
import InnerPageLayout from '../components/InnerPageLayout';
import { siteUrl } from '../data/site-seo.js';
import MarqueeRibbon from '../components/MarqueeRibbon';
import Pricing from '../components/Pricing';
import PrivacyModal from '../components/PrivacyModal';
import TermsModal from '../components/TermsModal';
import { AboutBanner, AboutBio, AboutProcess, AboutServices, AboutStats } from './about/AboutStory';
import { AboutContact } from './about/AboutInquiries';
import './about/about.css';
import { useSiteSection, useSiteContent } from '../data/SiteContent.jsx';

export default function AboutPage() {
  const copy = useSiteSection('AboutPage');
  const { personalInfo } = useSiteContent();
  const description = copy.searchDescription;
  const personSchema = {
    '@context': 'https://schema.org',
    '@type': 'Person',
    name: personalInfo.name,
    jobTitle: personalInfo.role,
    url: siteUrl('/about'),
    image: siteUrl('/assets/images/about/rehan/banner.webp'),
    description,
    sameAs: [personalInfo.social.facebook, personalInfo.social.linkedin, personalInfo.social.github, personalInfo.whatsappUrl],
  };
  const [legalDocument, setLegalDocument] = useState(null);
  const [projectType, setProjectType] = useState('');

  return (
    <>
      <InnerPageLayout
        title={copy.textAboutMe}
        seoTitle={copy.textAboutMeWebDeveloperWordpressSpecialist}
        seoDesc={description}
        canonicalPath="/about"
        schema={personSchema}
        banner={<AboutBanner />}
        onOpenTerms={() => setLegalDocument('terms')}
        onOpenPrivacy={() => setLegalDocument('privacy')}
      >
        <AboutBio />
        <AboutStats />
        <MarqueeRibbon />
        <AboutProcess />
        <AboutServices />
        <Pricing />
        <AboutContact projectType={projectType} onProjectTypeChange={setProjectType} />
      </InnerPageLayout>
      <TermsModal isOpen={legalDocument === 'terms'} onClose={() => setLegalDocument(null)} />
      <PrivacyModal isOpen={legalDocument === 'privacy'} onClose={() => setLegalDocument(null)} />
    </>
  );
}
