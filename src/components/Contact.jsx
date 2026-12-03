/**
 * @file Contact.jsx
 * @description Direct contact section with custom accessible selects, responsive form grid,
 * and standardized dual-class naming convention (ra-*).
 */
import React, { useState } from 'react';
import CustomSelect from './ContactSelect.jsx';
import ButtonLabel from "./ButtonLabel";
import { useSiteSection, useSiteContent } from '../data/SiteContent.jsx';


export default function Contact(props) {
  const copy = useSiteSection('Contact');
  const profile = useSiteContent().personalInfo;
  function sendToWhatsApp(event) {
    event.preventDefault();
    const fields = new FormData(event.currentTarget);
    const name = fields.get('username') || '';
    const email = fields.get('email') || '';
    const project = fields.get('interested_project');
    const budget = fields.get('budget');
    const message = fields.get('message');
    let text = 'Hello ' + profile.brandFirstName + ', my name is ' + name + ' (' + email + ').';
    if (project) text += ' Interested in: ' + project + '.';
    if (budget) text += ' Budget: ' + budget + '.';
    if (message) text += ' Message: ' + message;
    window.open(profile.whatsappUrl.replace(/\/$/, '') + '?text=' + encodeURIComponent(text), '_blank', 'noopener,noreferrer');
  }
  const [interestedProject, setInterestedProject] = useState('');
  const [budget, setBudget] = useState('');

  const projectOptions = copy.listProjectoptions;

  const budgetOptions = copy.listBudgetoptions;

  return (
    <>
      {/* ==================== [ Contact section Start ] ==================== */}
      <section className="ra-contact contact overflow-hidden" id="contact">
        <div className="ra-data-padding data-padding">
          <div className="container">
            <div className="row ra-contact-design contact-design ">
              <div className="ra-top-design-contact top-design-contact">
                <img src={copy.mediaRightPeackPng} alt="" loading="lazy" decoding="async" />
              </div>
              <div className="ra-right-design-contact right-design-contact">
                <img src={copy.mediaBottomRightPng} alt="" loading="lazy" decoding="async" />
              </div>
              <div className="ra-center-image center-image">
                <img src={copy.mediaTopCenterPng} alt="" loading="lazy" decoding="async" />
              </div>
              <div className="ra-wave-image wave-image">
                <img src={copy.mediaWavePng} alt="" loading="lazy" decoding="async" />
              </div>
              <div className="col-lg-6 col-md-12 col-sm-12 ra-contact-col-left">
                <div className="ra-contact-data contact-data">
                  <div className="ra-contact-top-data">
                    <h2 className="ra-second-heading second-heading ra-data-text data-text">{copy.textIfYouHaveAnyProjectIn}</h2>
                    <p className="ra-contact-desc contact-desc fade_down">{copy.textHaveAProjectInMindA}</p>
                  </div>
                  <div className="ra-contact-bottom-data">
                    <a href={('mailto:' + profile.email)} className="ra-mail-contact mail-contact fade_down">
                      <div className="ra-image-contact image-contact">
                        <img src={copy.mediaMail} alt={copy.textMail} loading="lazy" decoding="async" />
                      </div>
                      <p>{(profile.email)}</p>
                    </a>
                    <a href={('tel:' + profile.phone.replace(/[^+\d]/g, ''))} className="ra-mail-contact mail-contact ra-data-call data-call fade_down">
                      <div className="ra-image-contact image-contact">
                        <img src={copy.mediaCall} alt={copy.textCall} loading="lazy" decoding="async" />
                      </div>
                      <p>{(profile.phone)}</p>
                    </a>
                  </div>
                </div>
              </div>
              <div className="col-lg-6 col-md-12 col-sm-12 ra-contact-col-right">
                <div className="ra-relative-box relative-box">
                  <form className="ra-main-contact main-contact" onSubmit={sendToWhatsApp}>
                    <div className="ra-contact-page contact-page">
                      <div className="ra-title-contact-page title-contact-page">
                        <h3>{copy.textSendUsAMessage}</h3>
                        <p>{copy.textGiveUsAChanceToServe}</p>
                      </div>

                      {/* Contact Form Grid: Half-Half for Name, Email, Interested In, Budget; Full Width for Your Request */}
                      <div className="ra-contact-form-grid contact-form-grid">
                        {/* Row 1, Left: Name */}
                        <div className="ra-contact-field-half contact-field-half">
                          <input
                            type="text"
                            name="username"
                            autoComplete="name"
                            aria-label={copy.textEnterName}
                            className="ra-input-fiels input-fiels"
                            placeholder={copy.textEnterName}
                            required
                          />
                        </div>

                        {/* Row 1, Right: Email */}
                        <div className="ra-contact-field-half contact-field-half">
                          <input
                            type="email"
                            name="email"
                            autoComplete="email"
                            aria-label={copy.textEnterEmailAddress}
                            className="ra-input-fiels input-fiels"
                            placeholder={copy.textEnterEmailAddress}
                            required
                          />
                        </div>

                        {/* Row 2, Left: Interested In */}
                        <div className="ra-contact-field-half contact-field-half">
                          <div className="ra-interes-contact interes-contact">
                            <label htmlFor="interested_project">{copy.textIMInterestedIn}</label>
                            <CustomSelect
                              name="interested_project"
                              id="interested_project"
                              placeholder={copy.textSelectProject}
                              options={projectOptions}
                              value={interestedProject}
                              onChange={setInterestedProject}
                            />
                          </div>
                        </div>

                        {/* Row 2, Right: Budget */}
                        <div className="ra-contact-field-half contact-field-half">
                          <div className="ra-interes-contact interes-contact">
                            <label htmlFor="budget">{copy.textMyBudgetIs}</label>
                            <CustomSelect
                              name="budget"
                              id="budget"
                              placeholder={copy.textSelectBudget}
                              options={budgetOptions}
                              value={budget}
                              onChange={setBudget}
                            />
                          </div>
                        </div>

                        {/* Row 3, Full Width: Your Request */}
                        <div className="ra-contact-field-full contact-field-full">
                          <div className="ra-interes-contact interes-contact">
                            <label htmlFor="message">{copy.textYourRequest}</label>
                            <div className="ra-selcted-area selcted-area">
                              <textarea
                                rows="4"
                                cols="50"
                                placeholder={copy.textWriteHere}
                                className="ra-custom-textarea custom-textarea border-0"
                                name="message"
                                id="message"
                                spellCheck="false"
                              ></textarea>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                    <button className="ra-btn-mark btn-mark" data-button-motion type="submit"><ButtonLabel>{copy.textSubmit}</ButtonLabel></button>
                  </form>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
