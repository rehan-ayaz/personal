/**
 * @file TermsModal.jsx
 * @description Handcrafted, animated Terms and Conditions modal dialog
 * matching the bespoke luxury portfolio design system of rehanayaz.com.
 */
import React, { useEffect, useRef } from 'react';
import { useSiteSection, useSiteContent } from '../data/SiteContent.jsx';

export default function TermsModal({ isOpen, onClose }) {
  const copy = useSiteSection('TermsModal');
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
      aria-labelledby="terms-modal-title"
      tabIndex={-1}
    >
      <div className="ra-terms-modal" ref={modalContentRef} tabIndex={0}>
        {/* Sticky Header Bar */}
        <div className="ra-terms-header">
          <div className="ra-terms-header-meta">
            <span className="ra-terms-badge">
              <span className="ra-terms-badge-dot" />
              {copy.textLegalCompliance}
            </span>
            <span className="ra-terms-read-time">
              <i className="ri-time-line" />{copy.text4MinRead}
            </span>
          </div>
          <div className="ra-terms-header-actions">
            <span className="ra-terms-esc-hint">{copy.textEsc}</span>
            <button
              type="button"
              className="ra-terms-close-btn"
              onClick={onClose}
              aria-label={copy.textCloseTermsAndConditionsPopup}
            >
              <i className="ri-close-line" />
            </button>
          </div>
        </div>

        {/* Modal Scrollable Body */}
        <div className="ra-terms-body">
          {/* Hero Section */}
          <div className="ra-terms-hero">
            <h2 className="ra-terms-title" id="terms-modal-title">{copy.textTermsAndConditions}</h2>
            <div className="ra-terms-updated">
              <i className="ri-calendar-check-line" />
              {copy.textLastUpdatedNovember072026}
            </div>
            <p className="ra-terms-intro-p">
              {copy.textWelcomeTo}<strong>{copy.textRehanAyaz}</strong>{copy.textundefined}<a href={copy.linkHttpsRehanayazCom} target="_blank" rel="noopener noreferrer" style={{ color: '#00C2FF', textDecoration: 'none' }}>{copy.textRehanayazCom}</a>{copy.multilineTheseTermsAndConditionsOutlineThe}
            </p>
            <div className="ra-terms-callout">
              <strong>{copy.textNoticeOfAcceptance}</strong>{copy.multilineByAccessingThisWebsiteOrHiring}
            </div>
          </div>

          {/* Structured Sections */}
          <div className="ra-terms-sections">
            {/* Section 1 */}
            <div className="ra-terms-section-block">
              <div className="ra-terms-sec-header">
                <span className="ra-terms-num">{copy.text01}</span>
                <h3 className="ra-terms-sec-title">{copy.textDefinitionsInterpretation}</h3>
              </div>
              <div className="ra-terms-def-grid">
                <div className="ra-terms-def-card">
                  <div className="ra-terms-def-term">
                    <h4>{copy.textClientYouYour}</h4>
                    <span className="ra-terms-def-tag">{copy.textEntity}</span>
                  </div>
                  <p className="ra-terms-def-desc">
                    {copy.multilineRefersToYouTheIndividualOr}
                  </p>
                </div>
                <div className="ra-terms-def-card">
                  <div className="ra-terms-def-term">
                    <h4>{copy.textTheCompanyWeUs}</h4>
                    <span className="ra-terms-def-tag">{copy.textDeveloper}</span>
                  </div>
                  <p className="ra-terms-def-desc">
                    {copy.multilineRefersToRehanAyazOperatingAs}
                  </p>
                </div>
                <div className="ra-terms-def-card">
                  <div className="ra-terms-def-term">
                    <h4>{copy.textServices}</h4>
                    <span className="ra-terms-def-tag">{copy.textDeliverables}</span>
                  </div>
                  <p className="ra-terms-def-desc">
                    {copy.multilineRefersToCustomWebsiteDesignWordpress}
                  </p>
                </div>
              </div>
            </div>

            {/* Section 2 */}
            <div className="ra-terms-section-block">
              <div className="ra-terms-sec-header">
                <span className="ra-terms-num">{copy.text02}</span>
                <h3 className="ra-terms-sec-title">{copy.textServicesProjectScope}</h3>
              </div>
              <div className="ra-terms-feature-cards">
                <div className="ra-terms-feature-card">
                  <div className="ra-terms-feature-head">
                    <span className="ra-terms-feature-icon"><i className="ri-file-text-line" /></span>
                    {copy.textProposalsQuotations}
                  </div>
                  <p className="ra-terms-feature-body">
                    {copy.multilineAllProjectScopesDeliverablesTimelinesAnd}
                  </p>
                </div>
                <div className="ra-terms-feature-card">
                  <div className="ra-terms-feature-head">
                    <span className="ra-terms-feature-icon"><i className="ri-refresh-line" /></span>
                    {copy.textRevisionsScopeManagement}
                  </div>
                  <p className="ra-terms-feature-body">
                    {copy.multilineEachServicePackageIncludesASpecified}
                  </p>
                </div>
                <div className="ra-terms-feature-card">
                  <div className="ra-terms-feature-head">
                    <span className="ra-terms-feature-icon"><i className="ri-user-follow-line" /></span>
                    {copy.textClientResponsibilities}
                  </div>
                  <p className="ra-terms-feature-body">
                    {copy.multilineClientsAreExpectedToProvideNecessary}
                  </p>
                </div>
              </div>
            </div>

            {/* Section 3 */}
            <div className="ra-terms-section-block">
              <div className="ra-terms-sec-header">
                <span className="ra-terms-num">{copy.text03}</span>
                <h3 className="ra-terms-sec-title">{copy.textPricingPaymentsRefundsPakistanInternational}</h3>
              </div>
              <div className="ra-terms-payment-grid">
                <div className="ra-terms-payment-box">
                  <span className="ra-terms-payment-badge local">
                    <i className="ri-map-pin-user-line" />{copy.textLocalClientsPakistan}
                  </span>
                  <p className="ra-terms-feature-body mb-2">
                    {copy.multilineForClientsWithinPakistanPaymentsCan}
                  </p>
                  <p className="ra-terms-feature-body" style={{ fontSize: '13px', opacity: 0.85 }}>
                    {copy.textInvoicingAvailableInEquivalentPkrPegged}
                  </p>
                </div>

                <div className="ra-terms-payment-box">
                  <span className="ra-terms-payment-badge intl">
                    <i className="ri-global-line" />{copy.textInternationalClientsGlobal}
                  </span>
                  <p className="ra-terms-feature-body mb-2">
                    {copy.multilineInternationalTransactionsAreProcessedThroughSecure}
                  </p>
                  <p className="ra-terms-feature-body" style={{ fontSize: '13px', opacity: 0.85 }}>
                    {copy.textStandardPricesListedOnTheSite}
                  </p>
                </div>
              </div>

              <div className="ra-terms-feature-card mt-2">
                <div className="ra-terms-feature-head">
                  <span className="ra-terms-feature-icon"><i className="ri-secure-payment-line" /></span>
                  {copy.textPaymentTerms}
                </div>
                <p className="ra-terms-feature-body">
                  {copy.multilineStandardProjectsRequireAnInitialDeposit}
                </p>
              </div>

              {/* Refund Policy Callout */}
              <div className="ra-terms-refund-card">
                <h4 className="ra-terms-refund-heading">
                  <i className="ri-alert-line" />{copy.textRefundPolicy}
                </h4>
                <p>
                  {copy.multilineDueToTheCustomNatureOf}
                </p>
              </div>
            </div>

            {/* Section 4 */}
            <div className="ra-terms-section-block">
              <div className="ra-terms-sec-header">
                <span className="ra-terms-num">{copy.text04}</span>
                <h3 className="ra-terms-sec-title">{copy.textIntellectualPropertyRights}</h3>
              </div>
              <div className="ra-terms-feature-cards">
                <div className="ra-terms-feature-card">
                  <div className="ra-terms-feature-head">
                    <span className="ra-terms-feature-icon"><i className="ri-copyright-line" /></span>
                    {copy.textOurWorkFrameworks}
                  </div>
                  <p className="ra-terms-feature-body">
                    {copy.multilineUnlessOtherwiseStatedRehanAyazAnd}
                  </p>
                </div>
                <div className="ra-terms-feature-card">
                  <div className="ra-terms-feature-head">
                    <span className="ra-terms-feature-icon"><i className="ri-shield-check-line" /></span>
                    {copy.textClientOwnershipPortfolioRights}
                  </div>
                  <p className="ra-terms-feature-body">
                    {copy.multilineUponFullAndFinalPaymentThe}
                  </p>
                </div>
              </div>
            </div>

            {/* Section 5 */}
            <div className="ra-terms-section-block">
              <div className="ra-terms-sec-header">
                <span className="ra-terms-num">{copy.text05}</span>
                <h3 className="ra-terms-sec-title">{copy.textLimitationOfLiability}</h3>
              </div>
              <div className="ra-terms-feature-card">
                <p className="ra-terms-feature-body mb-3">
                  {copy.multilineToTheMaximumExtentPermittedBy}
                </p>
                <p className="ra-terms-feature-body">
                  {copy.multilineWeProvidePostLaunchSupportAnd}
                </p>
              </div>
            </div>

            {/* Section 6 */}
            <div className="ra-terms-section-block">
              <div className="ra-terms-sec-header">
                <span className="ra-terms-num">{copy.text06}</span>
                <h3 className="ra-terms-sec-title">{copy.textGoverningLawJurisdiction}</h3>
              </div>
              <div className="ra-terms-feature-card">
                <div className="ra-terms-feature-head">
                  <span className="ra-terms-feature-icon"><i className="ri-scales-3-line" /></span>
                  {copy.textJurisdictionOfPakistan}
                </div>
                <p className="ra-terms-feature-body">
                  {copy.multilineTheseTermsAndConditionsAreGoverned}
                </p>
              </div>
            </div>

            {/* Section 7 */}
            <div className="ra-terms-section-block">
              <div className="ra-terms-sec-header">
                <span className="ra-terms-num">{copy.text07}</span>
                <h3 className="ra-terms-sec-title">{copy.textChangesToTheseTerms}</h3>
              </div>
              <div className="ra-terms-feature-card">
                <p className="ra-terms-feature-body">
                  {copy.multilineWeReserveTheRightAtOur}
                </p>
              </div>
            </div>

            {/* Section 8 */}
            <div className="ra-terms-section-block">
              <div className="ra-terms-sec-header">
                <span className="ra-terms-num">{copy.text08}</span>
                <h3 className="ra-terms-sec-title">{copy.textContactInformation}</h3>
              </div>
              <p className="ra-terms-feature-body">
                {copy.multilineIfYouHaveAnyQuestionsOr}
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

