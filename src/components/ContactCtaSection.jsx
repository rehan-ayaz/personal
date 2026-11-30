import React, { useState } from 'react';
import { sendWebsiteInquiry } from '../data/site-api.js';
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
  const [failure, setFailure] = useState('');

  async function handleSubmit(event) {
    event.preventDefault();
    setFailure('');
    setLoading(true);
    try {
      await sendWebsiteInquiry({
        name: formData.username, email: formData.email, message: formData.message,
        project: copy.projectOptions.find(item => item.value === formData.project_type)?.label,
        budget: copy.budgetOptions.find(item => item.value === formData.budget)?.label,
      });
      setSubmitted(true);
      setFormData({ username: '', email: '', project_type: '', budget: '', message: '' });
    } catch (error) {
      setFailure(error.message);
    } finally {
      setLoading(false);
    }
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
                        <span>{copy.textGiveUsAChanceToServe}</span>
                      </div>
                      <div className="input-form-first">
                        <input
                          type="text"
                          name="username"
                          autoComplete="name"
                          className="input-fields"
                          placeholder={copy.textEnterName}
                          required
                          value={formData.username}
                          onChange={(e) => setFormData({ ...formData, username: e.target.value })}
                        />
                        <input
                          type="email"
                          name="email"
                          autoComplete="email"
                          className="input-fields"
                          placeholder={copy.textEnterEmailAddress}
                          required
                          value={formData.email}
                          onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                        />
                        <div className="interes-contact">
                          <label htmlFor="cta_project_type">{copy.textIMInterestedIn}</label>
                          <div className="selcted-area">
                            <select
                              name="project_type"
                              className="selected"
                              id="cta_project_type"
                              required
                              value={formData.project_type}
                              onChange={(e) => setFormData({ ...formData, project_type: e.target.value })}
                            >
                              <option value="" disabled>{copy.textSelectYourInterestedProject}</option>
                              {copy.projectOptions.map(({ value, label }) => <option key={value} value={value}>{label}</option>)}
                            </select>
                            <img src={copy.mediaArrowDown} alt={copy.textArrowDown} />
                          </div>
                        </div>
                        <div className="interes-contact">
                          <label htmlFor="cta_budget">{copy.textMyBudgetIs}</label>
                          <div className="selcted-area">
                            <select
                              name="budget"
                              className="selected"
                              id="cta_budget"
                              required
                              value={formData.budget}
                              onChange={(e) => setFormData({ ...formData, budget: e.target.value })}
                            >
                              <option value="" disabled>{copy.textSelectYourProjectBudget}</option>
                              {copy.budgetOptions.map(({ value, label }) => <option key={value} value={value}>{label}</option>)}
                            </select>
                            <img src={copy.mediaArrowDown} alt={copy.textArrowDown} />
                          </div>
                        </div>
                        <div className="interes-contact">
                          <label htmlFor="cta_textarea">{copy.textYourRequest}</label>
                          <div className="selcted-area">
                            <textarea
                              rows="4"
                              cols="50"
                              placeholder={copy.textWriteHere}
                              className="custom-textarea border-0"
                              id="cta_textarea"
                              spellCheck="false"
                              required
                              value={formData.message}
                              onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                            ></textarea>
                          </div>
                        </div>
                      </div>
                    </div>
                    {failure && <p className="text-danger" role="alert">{failure}</p>}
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
