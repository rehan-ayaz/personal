/**
 * @file Footer.jsx
 * @description Site footer component matching Bran Star Layout-2 design.
 * Features dual-column navigation links, social profile links, copyright details,
 * and terms/privacy modal triggers.
 */
import React from 'react';
import { Link } from 'react-router-dom';
import { useSiteSection } from '../data/SiteContent.jsx';

export default function Footer(props) {
  const copy = useSiteSection('Footer');
  const menuLeft = copy.listMenuleft;
  const menuRight = copy.listMenuright;
  return (
    <>
      {/* ==================== [ Footer section start ] ==================== */}
      <footer className="ra-footer-data footer-data" id="footer">
        <div className="container">
          <div className="row minxsedser align-items-center mb-4">
            <div className="col-lg-6 col-md-12 col-sm-12">
              <div className="ra-footer-text footer-text">
                <h2 className="ra-second-heading second-heading text-start">{copy.textHelpingStartUpsScaleGrow}</h2>
                <p className="ra-footer-descr footer-descr micketd mosko text-start" style={{ fontSize: '18px', lineHeight: '1.4rem' }}>
                  {copy.multilineProfessionalWebDeveloperWordpressSpecialistAvailable}
                </p>
              </div>
            </div>
            <div className="col-lg-6 col-md-12 col-sm-12">
              <div className="meantioned">
                <ul className="one-left">
                  {menuLeft.map(({ href, label }, index) => <li key={index}><Link to={href} className="page-link-data">{label}</Link></li>)}
                </ul>
                <ul className="one-left">
                  {menuRight.map(({ href, label }, index) => <li key={index}><Link to={href} className="page-link-data">{label}</Link></li>)}
                </ul>
              </div>
            </div>
          </div>

          <div className="ra-created-data created-data pt-4" style={{ borderTop: '1px solid var(--princing-box-border)' }}>
            <p className="ra-copy-right copy-right mb-0" style={{ fontSize: '18px', lineHeight: '1.4rem' }}>{copy.text2026RehanAyazAllRightsReserved}</p>
            <div className="ra-data-copy data-copy">
              <button
                type="button"
                onClick={(e) => {
                  e.preventDefault();
                  if (typeof props.onOpenTerms === 'function') {
                    props.onOpenTerms();
                  } else {
                    window.dispatchEvent(new CustomEvent('open-terms-modal'));
                  }
                }}
                className="ra-copy-right copy-right ra-terms-link-btn"
                style={{ fontSize: '18px', lineHeight: '1.4rem' }}
                aria-label={copy.textOpenTermsAndConditions}
              >
                {copy.textTermsAndConditions}
              </button>
              <button
                type="button"
                onClick={(e) => {
                  e.preventDefault();
                  if (typeof props.onOpenPrivacy === 'function') {
                    props.onOpenPrivacy();
                  } else {
                    window.dispatchEvent(new CustomEvent('open-privacy-modal'));
                  }
                }}
                className="ra-copy-right copy-right ra-terms-link-btn"
                style={{ fontSize: '18px', lineHeight: '1.4rem' }}
                aria-label={copy.textOpenPrivacyPolicy}
              >
                {copy.textPrivacyPolicy}
              </button>
            </div>
          </div>
        </div>

        <div className="ra-bran-stark bran-stark">
          <div className="ra-data-round-image data-round-image" style={{ left: "54.2%", top: "50%", transform: "translate(-50%, -50%)" }}>
            <img src={copy.mediaRightRoundPng} alt="" loading="lazy" decoding="async" />
          </div>
          <img src={copy.mediaRehanAyaz} alt={copy.textRehanAyaz} className="ra-bran-stark-img bran-stark-img" loading="lazy" decoding="async" />
        </div>
      </footer>
    </>
  );
}
