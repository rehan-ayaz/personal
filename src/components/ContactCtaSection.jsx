import ContactSelect from './ContactSelect.jsx';
import React, { useState } from 'react';
import ButtonLabel from "./ButtonLabel";
import { useSiteSection, useSiteContent } from '../data/SiteContent.jsx';

/**
 * @file ContactCtaSection.jsx
 * @description Authentic Bran Star Layout-2 Contact CTA section (.contact.overflow-hidden).
 * Used at the bottom of About, Services, Projects, Pricing, Resume, and FAQ pages.
 * Features verified Rehan Ayaz direct channels on the left and an interactive inquiry form on the right.
 */
export default function ContactCtaSection() {
  const copy = useSiteSection('ContactCtaSection');
  const { personalInfo } = useSiteContent();
  const [formData, setFormData] = useState({
    username: '',
    email: '',
    project_type: '',
    budget: '',
    message: '',
  });
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);

  function handleSubmit(event) {
    event.preventDefault();
    setLoading(true);
    setTimeout(() => {
      setLoading(false);
      setSubmitted(true);
      setFormData({ username: '', email: '', project_type: '', budget: '', message: '' });
    }, 600);
  }

  return (
    <section className="contact overflow-hidden" id="contact">
      <div className="data-padding">
        <div className="container">
          <div className="row contact-design">
            <div className="top-design-contact">
              <img src={copy.mediaRightPeack} alt={copy.textRightPeack} loading="lazy" />
            </div>
            <div className="right-design-contact">
              <img src={copy.mediaBottomRight} alt={copy.textBottomRight} loading="lazy" />
            </div>
            <div className="center-image">
              <img src={copy.mediaTopCenter} alt={copy.textTopCenter} loading="lazy" />
            </div>
            <div className="wave-image">
              <img src={copy.mediaWave} alt={copy.textWave} loading="lazy" />
            </div>

            {/* Left Column: Direct Inquiries */}
            <div className="col-lg-6 col-md-12 col-sm-12 ra-contact-col-left">
              <div className="contact-data">
                <div className="ra-contact-top-data">
                  <h2 className="second-heading data-text fade_down">{copy.textIfYouHaveAnyProjectIn}</h2>
                  <p className="contact-desc fade_down">
                    {copy.multilineHaveAWebDevelopmentProjectWordpress}
                  </p>
                </div>
                <div className="ra-contact-bottom-data">
                  <a href={`mailto:${personalInfo.email}`} className="mail-contact fade_down">
                    <div className="image-contact">
                      <img src={copy.mediaMail} alt={copy.textMail} />
                    </div>
                    <p>{personalInfo.email}</p>
                  </a>
                  <a href={personalInfo.whatsappUrl} target="_blank" rel="noopener noreferrer" className="mail-contact data-call fade_down">
                    <div className="image-contact">
                      <img src={copy.mediaCall} alt={copy.textCall} />
                    </div>
                    <p>{personalInfo.phone}</p>
                  </a>
                </div>
              </div>
            </div>

            {/* Right Column: Interactive Form */}
            <div className="col-lg-6 col-md-12 col-sm-12 ra-contact-col-right">
              <div className="relative-box">
                {submitted ? (
                  <div className="main-contact p-4 text-center">
                    <div className="mb-3">
                      <i className="ri-checkbox-circle-fill text-success" style={{ fontSize: '48px' }}></i>
                    </div>
                    <h3 className="h5 mb-2" style={{ fontFamily: '"Marcellus", serif' }}>{copy.textThankYou}</h3>
                    <p className="small text-muted mb-4">
                      {copy.textYourProjectInquiryHasBeenReceived}
                    </p>
                    <button
                      type="button"
                      onClick={() => setSubmitted(false)}
                      className="btn-mark" data-button-motion
                      style={{ cursor: 'pointer' }}
                    >
                      <ButtonLabel>{copy.textSendAnotherMessage}</ButtonLabel>
                    </button>
                  </div>
                ) : (
                  <form className="main-contact" data-cms-inquiry onSubmit={handleSubmit}>
                    <div className="contact-page">
                      <div className="title-contact-page">
                        <h3>{copy.textSendUsAMessage}</h3>
                        <p>{copy.textGiveUsAChanceToServe}</p>
                      </div>
                      <div className="ra-contact-form-grid contact-form-grid">
                        <div className="ra-contact-field-half contact-field-half">
                          <input type="text" name="username" autoComplete="name"
                            className="ra-input-fiels input-fiels" placeholder={copy.textEnterName}
                            aria-label={copy.textEnterName} required value={formData.username}
                            onChange={event => setFormData({ ...formData, username: event.target.value })} />
                        </div>
                        <div className="ra-contact-field-half contact-field-half">
                          <input type="email" name="email" autoComplete="email"
                            className="ra-input-fiels input-fiels" placeholder={copy.textEnterEmailAddress}
                            aria-label={copy.textEnterEmailAddress} required value={formData.email}
                            onChange={event => setFormData({ ...formData, email: event.target.value })} />
                        </div>
                        <div className="ra-contact-field-half contact-field-half">
                          <div className="ra-interes-contact interes-contact">
                            <label htmlFor="cta_project_type">{copy.textIMInterestedIn}</label>
                            <ContactSelect name="project_type" id="cta_project_type" required
                              placeholder={copy.textSelectYourInterestedProject} options={copy.projectOptions}
                              value={formData.project_type} onChange={value => setFormData({ ...formData, project_type: value })} />
                          </div>
                        </div>
                        <div className="ra-contact-field-half contact-field-half">
                          <div className="ra-interes-contact interes-contact">
                            <label htmlFor="cta_budget">{copy.textMyBudgetIs}</label>
                            <ContactSelect name="budget" id="cta_budget" required
                              placeholder={copy.textSelectYourProjectBudget} options={copy.budgetOptions}
                              value={formData.budget} onChange={value => setFormData({ ...formData, budget: value })} />
                          </div>
                        </div>
                        <div className="ra-contact-field-full contact-field-full">
                          <div className="ra-interes-contact interes-contact">
                            <label htmlFor="cta_textarea">{copy.textYourRequest}</label>
                            <div className="ra-selcted-area selcted-area">
                              <textarea rows="4" cols="50" placeholder={copy.textWriteHere}
                                className="ra-custom-textarea custom-textarea border-0" id="cta_textarea"
                                name="message" spellCheck="false" required value={formData.message}
                                onChange={event => setFormData({ ...formData, message: event.target.value })} />
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                    <button type="submit" className="btn-mark" data-button-motion disabled={loading}>
                      <ButtonLabel>{loading ? 'Submitting...' : 'Submit'}</ButtonLabel>
                    </button>
                  </form>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
