import React from 'react';
import ButtonLabel from "./ButtonLabel";
import { useSiteSection, useSiteContent } from '../data/SiteContent.jsx';

/**
 * Hero component showcasing main introduction, availability status indicator,
 * avatar visual composition, and social contact links.
 */
export default function Hero() {
  const copy = useSiteSection('Hero');
  const profile = useSiteContent().personalInfo;
  return (
    <section className="ra-hero hero" id="hero">
      <div className="ra-bottom-dummy-data bottom-dummy-data">
        <img src={copy.mediaBottomDataHeroPng} alt="" />
      </div>
      <div className="container">
        <h1 className="ra-heading-one heading-one up-down-2">{copy.textWebDeveloper}</h1>
        <div className="ra-all-mens all-mens">
          <div className="ra-left-blue left-blue">
            <img src={copy.mediaBottomTdPng} alt="" />
          </div>
          <div className="ra-left-black left-black">
            <img src={copy.mediaTopLeftPng} alt="" />
          </div>
          <div className="ra-data-men-boy data-men-boy">
            <img
              src={copy.mediaRehanAyaz}
              alt={profile.name}
              fetchpriority="high"
              loading="eager"
              decoding="async"
            />
          </div>
          <div className="ra-right-black right-black">
            <img src={copy.mediaTopRightPng} alt="" />
          </div>
          <div className="ra-right-blue right-blue">
            <img src={copy.mediaBottomDtPng} alt="" />
          </div>
          <a
            href={(profile.whatsappUrl)}
            className="ra-btn-design btn-design" data-button-motion
            aria-label={copy.textHireMe}
            style={{ textDecoration: "none", display: "flex", alignItems: "center", justifyContent: "center" }}
          >
            <ButtonLabel>{copy.textHireMe2}</ButtonLabel>
          </a>
          <div className="ra-online-free online-free">
            <div className="ra-online-dot online-dot" />
            <p>{copy.textAvailableForFreelance}</p>
          </div>
        </div>
        <div className="row justify-content-between align-items-center ra-data-name-lofter data-name-lofter">
          <div className="col-lg-6 col-md-12 col-12">
            <div className="ra-main-scokted main-scokted">
              <h2 className="ra-data-name-med data-name-med">{copy.textHeyIM}</h2>
              <h3 className="ra-data-name-high data-name-high">{profile.name}</h3>
            </div>
          </div>
          <div className="col-lg-6 col-md-12 col-12">
            <div className="ra-main-desc main-desc">
              {copy.multilineProfessionalWebDeveloperWordpressSpecialistWith}
            </div>
          </div>
        </div>
      </div>
      <a href={('mailto:' + profile.email)} className="ra-rotate rotate">{(profile.email)}</a>
      <div className="ra-hero-social-media hero-social-media">
        <a href={(profile.social.facebook)} target="_blank" rel="noopener noreferrer" aria-label={copy.textFacebook}>
          <i className="ri-facebook-fill" />
        </a>
        <a href={(profile.social.linkedin)} target="_blank" rel="noopener noreferrer" aria-label={copy.textLinkedin}>
          <i className="ri-linkedin-fill" />
        </a>
        <a href={(profile.whatsappUrl)} target="_blank" rel="noopener noreferrer" aria-label={copy.textWhatsapp}>
          <i className="ri-whatsapp-line" />
        </a>
        <a href={(profile.social.google)} target="_blank" rel="noopener noreferrer" aria-label={copy.textGoogleBusinessProfile}>
          <i className="ri-google-fill" />
        </a>
      </div>
    </section>
  );
}
