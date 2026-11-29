import React from 'react';
import ButtonLabel from "./ButtonLabel";
import { useSiteSection } from '../data/SiteContent.jsx';

/**
 * About component highlighting biography, professional experience counters,
 * verified background, and dynamic scroll text reveal.
 */
export default function About() {
  const copy = useSiteSection('About');
  return (
    <section className="ra-about about ra-data-padding data-padding" id="about">
      <div className="ra-botter-left botter-left">
        <img src={copy.mediaBottomLeftPng} alt="" loading="lazy" decoding="async" />
      </div>
      <div className="container">
        <div className="row ra-design-about design-about">
          <div className="col-xl-5 col-lg-6 col-md-12">
            <div className="ra-main-second-heading-data main-second-heading-data">
              <h2 className="ra-second-heading second-heading">{copy.textAboutMe}</h2>
              <p className="ra-description-heading description-heading ra-fade-down fade_down">
                {copy.multilineProfessionalWebDeveloperWordpressSpecialistCreating}
              </p>
              <img src={copy.mediaRoundShapePng} alt="" loading="lazy" decoding="async" />
            </div>
            <div className="ra-img img">
              <div className="ra-img-container img-container">
                <img src={copy.mediaLaptopAndNotebookOnADesk} alt={copy.textLaptopAndNotebookOnADesk} loading="lazy" decoding="async" />
              </div>
            </div>
          </div>
          <div className="col-xl-7 col-lg-6 col-md-12">
            <div className="ra-data-self data-self">
              <div className="ra-men-xxper-data men-xxper-data">
                <div className="ra-experience-data experience-data">
                  <h3 className="ra-ex-number ex-number">{copy.text2}</h3>
                  <span className="ra-ex-name ex-name">{copy.textYearsOfExperience}</span>
                </div>
                <div className="ra-box-design-right box-design-right">
                  <div className="ra-data-round-data data-round-data">
                    <img src={copy.mediaRightMen} alt={copy.textRightMen} loading="lazy" decoding="async" style={{ width: "680px", maxWidth: "680px" }} />
                  </div>
                </div>
                <div className="ra-round-image-about round-image-about">
                  <img src={copy.mediaRightRoundPng} alt="" loading="lazy" decoding="async" />
                </div>
              </div>
              <a
                href={copy.linkContact}
                className="ra-btn-main btn-main" data-button-motion
                aria-label={copy.textConnectWithMe}
                style={{ textDecoration: "none", display: "inline-flex", alignItems: "center", justifyContent: "center" }}
              >
                <ButtonLabel>{copy.textLetSConnect}</ButtonLabel>
              </a>
              <p className="ra-self-intro self-intro ra-zoom-in zoom_in ra-show show">
                {copy.textHello}<img src={copy.mediaSmiley} alt={copy.textSmiley} className="ra-smily smily" style={{ display: 'inline-block', verticalAlign: 'middle', width: '38px', height: '38px', margin: '0 6px 4px 6px' }} />{copy.multilineIMRehanAyazAProfessional}
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
