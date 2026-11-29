/**
 * @file PrivacyModal.jsx
 * @description Handcrafted, animated Privacy Policy modal dialog
 * matching the bespoke luxury portfolio design system of rehanayaz.com.
 */
import React, { useEffect, useRef } from 'react';
import { useSiteSection, useSiteContent } from '../data/SiteContent.jsx';

export default function PrivacyModal({ isOpen, onClose }) {
  const copy = useSiteSection('PrivacyModal');
  const profile = useSiteContent().personalInfo;
  const modalContentRef = useRef(null);

  // Background Scroll-Lock & Keyboard / Window Event Listeners
  useEffect(() => {
    if (!isOpen) return;

    // Calculate scrollbar width to prevent background layout shift
    const scrollbarWidth = window.innerWidth - document.documentElement.clientWidth;
    const originalOverflow = document.body.style.overflow;
    const originalPaddingRight = document.body.style.paddingRight;

    document.body.style.overflow = 'hidden';
    if (scrollbarWidth > 0) {
      document.body.style.paddingRight = `${scrollbarWidth}px`;
    }

    // Pause GSAP ScrollSmoother if initialized
    const sm = (window.ScrollSmoother && window.ScrollSmoother.get()) || window.smoother;
    if (sm && typeof sm.paused === 'function') {
      sm.paused(true);
    }

    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };

    window.addEventListener('keydown', handleKeyDown);

    // Auto-focus inside modal for accessibility
    if (modalContentRef.current) {
      modalContentRef.current.focus();
    }

    return () => {
      document.body.style.overflow = originalOverflow;
      document.body.style.paddingRight = originalPaddingRight;
      if (sm && typeof sm.paused === 'function') {
        sm.paused(false);
      }
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, onClose]);

  // Handle backdrop outside click
  const handleBackdropClick = (e) => {
    if (e.target === e.currentTarget) {
      onClose();
    }
  };

  return (
    <div
      className={`ra-terms-overlay ${isOpen ? 'is-open' : ''}`}
      onClick={handleBackdropClick}
      role="dialog"
      aria-modal="true"
      aria-labelledby="privacy-modal-title"
      tabIndex={-1}
    >
      <div className="ra-terms-modal" ref={modalContentRef} tabIndex={0}>
        {/* Sticky Header Bar */}
        <div className="ra-terms-header">
          <div className="ra-terms-header-meta">
            <span className="ra-terms-badge">
              <span className="ra-terms-badge-dot" />
              {copy.textPrivacyDataProtection}
            </span>
            <span className="ra-terms-read-time">
              <i className="ri-time-line" />{copy.text3MinRead}
            </span>
          </div>
          <div className="ra-terms-header-actions">
            <span className="ra-terms-esc-hint">{copy.textEsc}</span>
            <button
              type="button"
              className="ra-terms-close-btn"
              onClick={onClose}
              aria-label={copy.textClosePrivacyPolicyPopup}
            >
              <i className="ri-close-line" />
            </button>
          </div>
        </div>

        {/* Modal Scrollable Body */}
        <div className="ra-terms-body">
          {/* Hero Section */}
          <div className="ra-terms-hero">
            <h2 className="ra-terms-title" id="privacy-modal-title">{copy.textPrivacyPolicy}</h2>
            <div className="ra-terms-updated">
              <i className="ri-calendar-check-line" />
              {copy.textLastUpdatedNovember072026}
            </div>
            <p className="ra-terms-intro-p">
              {copy.textWelcomeTo}<strong>{copy.textRehanAyaz}</strong>{copy.textundefined}<a href={copy.linkHttpsRehanayazCom} target="_blank" rel="noopener noreferrer" style={{ color: '#00C2FF', textDecoration: 'none' }}>{copy.textRehanayazCom}</a>{copy.multilineThisPrivacyPolicyExplainsHowWe}
            </p>
            <div className="ra-terms-callout">
              <strong>{copy.textConsentAgreement}</strong>{copy.multilineByAccessingOurWebsiteOrEngaging}
            </div>
          </div>

          {/* Structured Sections */}
          <div className="ra-terms-sections">
            {/* Section 1 */}
            <div className="ra-terms-section-block">
              <div className="ra-terms-sec-header">
                <span className="ra-terms-num">{copy.text01}</span>
                <h3 className="ra-terms-sec-title">{copy.textInformationWeCollect}</h3>
              </div>
              <p className="ra-terms-feature-body">
                {copy.multilineWeMayCollectPersonalInformationThat}
              </p>
              <div className="ra-terms-def-grid">
                <div className="ra-terms-def-card">
                  <div className="ra-terms-def-term">
                    <h4>{copy.textPersonalContactDetails}</h4>
                    <span className="ra-terms-def-tag">{copy.textDirect}</span>
                  </div>
                  <p className="ra-terms-def-desc">
                    {copy.textFullNameEmailAddressEG}
                  </p>
                </div>
                <div className="ra-terms-def-card">
                  <div className="ra-terms-def-term">
                    <h4>{copy.textProjectRequirements}</h4>
                    <span className="ra-terms-def-tag">{copy.textScope}</span>
                  </div>
                  <p className="ra-terms-def-desc">
                    {copy.multilineInformationRegardingYourWebDevelopmentNeeds}
                  </p>
                </div>
                <div className="ra-terms-def-card">
                  <div className="ra-terms-def-term">
                    <h4>{copy.textTechnicalData}</h4>
                    <span className="ra-terms-def-tag">{copy.textAutomated}</span>
                  </div>
                  <p className="ra-terms-def-desc">
                    {copy.multilineStandardLogDataCollectedAutomaticallyWhen}
                  </p>
                </div>
              </div>
            </div>

            {/* Section 2 */}
            <div className="ra-terms-section-block">
              <div className="ra-terms-sec-header">
                <span className="ra-terms-num">{copy.text02}</span>
                <h3 className="ra-terms-sec-title">{copy.textHowWeUseYourInformation}</h3>
              </div>
              <p className="ra-terms-feature-body">
                {copy.textWeUseTheInformationWeCollect}
              </p>
              <div className="ra-terms-feature-cards">
                <div className="ra-terms-feature-card">
                  <div className="ra-terms-feature-head">
                    <span className="ra-terms-feature-icon"><i className="ri-chat-1-line" /></span>
                    {copy.textClientCommunication}
                  </div>
                  <p className="ra-terms-feature-body">
                    {copy.textToCommunicateWithYouRegardingProject}
                  </p>
                </div>
                <div className="ra-terms-feature-card">
                  <div className="ra-terms-feature-head">
                    <span className="ra-terms-feature-icon"><i className="ri-code-s-slash-line" /></span>
                    {copy.textProjectDeliverySolutions}
                  </div>
                  <p className="ra-terms-feature-body">
                    {copy.textToDeliverCustomWebDevelopmentWordpress}
                  </p>
                </div>
                <div className="ra-terms-feature-card">
                  <div className="ra-terms-feature-head">
                    <span className="ra-terms-feature-icon"><i className="ri-bill-line" /></span>
                    {copy.textAdministrativeMilestoneNotices}
                  </div>
                  <p className="ra-terms-feature-body">
                    {copy.textToSendAdministrativeInformationSuchAs}
                  </p>
                </div>
                <div className="ra-terms-feature-card">
                  <div className="ra-terms-feature-head">
                    <span className="ra-terms-feature-icon"><i className="ri-speed-up-line" /></span>
                    {copy.textExperiencePerformance}
                  </div>
                  <p className="ra-terms-feature-body">
                    {copy.textToImproveOurWebsitePerformanceUser}
                  </p>
                </div>
              </div>
            </div>

            {/* Section 3 */}
            <div className="ra-terms-section-block">
              <div className="ra-terms-sec-header">
                <span className="ra-terms-num">{copy.text03}</span>
                <h3 className="ra-terms-sec-title">{copy.textDataSharingDisclosure}</h3>
              </div>
              <p className="ra-terms-feature-body mb-2">
                {copy.textWeRespectYourPrivacyAnd}<strong>{copy.textDoNotSellTradeOrRent}</strong>{copy.multilineYourPersonalInformationToThirdParties}
              </p>
              <div className="ra-terms-payment-grid">
                <div className="ra-terms-payment-box">
                  <span className="ra-terms-payment-badge intl">
                    <i className="ri-cloud-line" />{copy.textServiceProviders}
                  </span>
                  <p className="ra-terms-feature-body">
                    {copy.multilineTrustedThirdPartyToolsAndHosting}
                  </p>
                </div>
                <div className="ra-terms-payment-box">
                  <span className="ra-terms-payment-badge local">
                    <i className="ri-scales-line" />{copy.textLegalObligations}
                  </span>
                  <p className="ra-terms-feature-body">
                    {copy.multilineIfRequiredToDoSoBy}
                  </p>
                </div>
              </div>
            </div>

            {/* Section 4 */}
            <div className="ra-terms-section-block">
              <div className="ra-terms-sec-header">
                <span className="ra-terms-num">{copy.text04}</span>
                <h3 className="ra-terms-sec-title">{copy.textDataSecurity}</h3>
              </div>
              <div className="ra-terms-feature-card">
                <div className="ra-terms-feature-head">
                  <span className="ra-terms-feature-icon"><i className="ri-lock-password-line" /></span>
                  {copy.textTechnicalOrganizationalSafeguards}
                </div>
                <p className="ra-terms-feature-body">
                  {copy.multilineWeImplementAppropriateTechnicalAndOrganizational}
                </p>
              </div>
            </div>

            {/* Section 5 */}
            <div className="ra-terms-section-block">
              <div className="ra-terms-sec-header">
                <span className="ra-terms-num">{copy.text05}</span>
                <h3 className="ra-terms-sec-title">{copy.textYourDataProtectionRights}</h3>
              </div>
              <div className="ra-terms-feature-card">
                <div className="ra-terms-feature-head">
                  <span className="ra-terms-feature-icon"><i className="ri-user-settings-line" /></span>
                  {copy.textAccessCorrectionDeletion}
                </div>
                <p className="ra-terms-feature-body">
                  {copy.multilineDependingOnYourLocationYouHave}
                </p>
              </div>
            </div>

            {/* Section 6 */}
            <div className="ra-terms-section-block">
              <div className="ra-terms-sec-header">
                <span className="ra-terms-num">{copy.text06}</span>
                <h3 className="ra-terms-sec-title">{copy.textChangesToThisPrivacyPolicy}</h3>
              </div>
              <div className="ra-terms-feature-card">
                <p className="ra-terms-feature-body">
                  {copy.multilineWeMayUpdateThisPrivacyPolicy}
                </p>
              </div>
            </div>

            {/* Section 7 */}
            <div className="ra-terms-section-block">
              <div className="ra-terms-sec-header">
                <span className="ra-terms-num">{copy.text07}</span>
                <h3 className="ra-terms-sec-title">{copy.textContactUs}</h3>
              </div>
              <p className="ra-terms-feature-body">
                {copy.multilineIfYouHaveAnyQuestionsConcerns}
              </p>
              <div className="ra-terms-contact-grid">
                <div className="ra-terms-contact-card">
                  <div className="ra-terms-contact-icon">
                    <i className="ri-mail-send-line" />
                  </div>
                  <div className="ra-terms-contact-info">
                    <span className="ra-terms-contact-label">{copy.textOfficialEmail}</span>
                    <a href={('mailto:' + profile.email)} className="ra-terms-contact-val">
                      {(profile.email)}
                    </a>
                  </div>
                </div>

                <div className="ra-terms-contact-card">
                  <div className="ra-terms-contact-icon">
                    <i className="ri-whatsapp-line" />
                  </div>
                  <div className="ra-terms-contact-info">
                    <span className="ra-terms-contact-label">{copy.textPhoneWhatsapp}</span>
                    <a
                      href={(profile.whatsappUrl)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="ra-terms-contact-val"
                    >
                      {(profile.phone)}
                    </a>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

