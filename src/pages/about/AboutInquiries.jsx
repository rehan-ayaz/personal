import React, { useState } from 'react';
import ContactSelect from '../../components/ContactSelect.jsx';
import ButtonLabel from "../../components/ButtonLabel";
import { useSiteSection, useSiteContent } from '../../data/SiteContent.jsx';

const assets = '/assets/images';



function InquirySelect({ name, label, placeholder, options, value, onChange }) {
  const id = `about-inquiry-${name}`;
  return (
    <div className="ra-contact-field-half contact-field-half">
      <div className="ra-interes-contact interes-contact">
        <label htmlFor={id}>{label}</label>
        <ContactSelect id={id} name={name} placeholder={placeholder} required
          options={options.map(option => ({ value: option, label: option }))}
          value={value} onChange={onChange} />
      </div>
    </div>
  );
}

export function AboutContact({ projectType, onProjectTypeChange }) {
  const copy = useSiteSection('AboutContact');
  const { personalInfo } = useSiteContent();
  const projectTypes = copy.listProjecttypes;
  const packageTypes = copy.listPackagetypes;
  const budgets = copy.listBudgets;
  const inquiryTypes = [...projectTypes, ...packageTypes];
  const [draft, setDraft] = useState(null);
  const [budget, setBudget] = useState('');

  function prepareInquiry(event) {
    event.preventDefault();
    const fields = new FormData(event.currentTarget);
    const message = [
      'Hi Rehan, I would like to discuss a project.',
      `Name: ${fields.get('name').trim()}`,
      `Email: ${fields.get('email').trim()}`,
      `Project: ${fields.get('project')}`,
      `Budget: ${fields.get('budget')}`,
      '',
      fields.get('message').trim(),
    ].join('\n');
    const url = new URL(personalInfo.whatsappUrl);
    url.searchParams.set('text', message);
    setDraft({ href: url.href, projectType });
  }

  return (
    <section className="contact overflow-hidden ra-about-contact" id="contact" aria-labelledby="about-contact-heading">
      <div className="data-padding">
        <div className="container">
          <div className="row contact-design">
            <div className="top-design-contact" aria-hidden="true"><img src={`${assets}/about/right-peack.png`} alt="" loading="lazy" /></div>
            <div className="right-design-contact" aria-hidden="true"><img src={`${assets}/about/bottom-right.png`} alt="" loading="lazy" /></div>
            <div className="center-image" aria-hidden="true"><img src={`${assets}/contact/top-center.png`} alt="" loading="lazy" /></div>
            <div className="wave-image" aria-hidden="true"><img src={`${assets}/contact/wave.png`} alt="" loading="lazy" /></div>

            <div className="col-lg-6 col-md-12 ra-contact-col-left">
              <div className="contact-data">
                <div className="ra-contact-top-data">
                  <h2 className="second-heading data-text fade_down" id="about-contact-heading">{copy.textHaveAProjectInMind}</h2>
                  <p className="contact-desc fade_down">{copy.textTellMeWhatYouDLike}</p>
                </div>
                <div className="ra-contact-bottom-data">
                  <a href={`mailto:${personalInfo.email}`} className="mail-contact fade_down">
                    <div className="image-contact"><img src={`${assets}/contact/mail.svg`} alt="" /></div>
                    <p>{personalInfo.email}</p>
                  </a>
                  <a href={personalInfo.whatsappUrl} target="_blank" rel="noopener noreferrer" className="mail-contact data-call fade_down" aria-label={`WhatsApp ${personalInfo.phone}`}>
                    <div className="image-contact"><img src={`${assets}/contact/call.svg`} alt="" /></div>
                    <p>{personalInfo.phone}</p>
                  </a>
                </div>
              </div>
            </div>

            <div className="col-lg-6 col-md-12 ra-contact-col-right">
              <div className="relative-box" id="about-inquiry">
                <form className="main-contact" data-cms-inquiry onSubmit={prepareInquiry} onChange={() => setDraft(null)} aria-labelledby="about-inquiry-heading">
                  <div className="contact-page">
                    <div className="title-contact-page">
                      <h3 id="about-inquiry-heading">{copy.textTellMeAboutYourProject}</h3>
                      <p>{copy.textFillInYourDetailsToPrepare}</p>
                    </div>
                    <div className="ra-contact-form-grid contact-form-grid">
                      <div className="ra-contact-field-half contact-field-half">
                        <input className="ra-input-fiels input-fiels" type="text" name="name" autoComplete="name" placeholder={copy.textYourName} aria-label={copy.textYourName} maxLength="100" required />
                      </div>
                      <div className="ra-contact-field-half contact-field-half">
                        <input className="ra-input-fiels input-fiels" type="email" name="email" autoComplete="email" placeholder={copy.textYourEmailAddress} aria-label={copy.textYourEmailAddress} maxLength="254" required />
                      </div>
                      <InquirySelect name="project" label={copy.textProjectType} placeholder={copy.textSelectAProjectType} options={inquiryTypes} value={projectType} onChange={value => { onProjectTypeChange(value); setDraft(null); }} />
                      <InquirySelect name="budget" label={copy.textBudgetInUsd} placeholder={copy.textSelectABudget} options={budgets} value={budget} onChange={value => { setBudget(value); setDraft(null); }} />
                      <div className="ra-contact-field-full contact-field-full">
                        <div className="ra-interes-contact interes-contact">
                          <label htmlFor="about-inquiry-message">{copy.textProjectDetails}</label>
                          <div className="selcted-area">
                            <textarea className="ra-custom-textarea custom-textarea border-0" id="about-inquiry-message" name="message" rows="4" maxLength="2000" placeholder={copy.textTellMeWhatYouNeed} required />
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                  <button type="submit" className="btn-mark" data-button-motion><ButtonLabel>{copy.textPrepareInquiry}</ButtonLabel></button>
                  <div className="ra-about-draft" aria-live="polite">
                    {draft?.projectType === projectType && <a className="btn-mark" data-button-motion href={draft.href} target="_blank" rel="noopener noreferrer"><ButtonLabel>{copy.textOpenWhatsapp}</ButtonLabel></a>}
                  </div>
                </form>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
