import React from 'react';
import { useSiteSection, useSiteContent } from '../data/SiteContent.jsx';

/**
 * @file TrustStatsSection.jsx
 * @description Authentic Bran Star Layout-2 Trust & Experience section (.data-counder.data-padding).
 * Features skill visual mockups on the left, and 4 experience counters on the right.
 */
export default function TrustStatsSection({ title, description, stats } = {}) {
  const copy = useSiteSection('TrustStatsSection');
  const { personalInfo } = useSiteContent();
  const displayedStats = stats ?? copy.stats.map(({ metric, label, badge }) => ({
    number: personalInfo[metric].match(/^\d+/)[0], suffix: personalInfo[metric].replace(/^\d+/, ''), label, badge,
  }));

  return (
    <section className="data-counder data-padding">
      <div className="container">
        <div className="ra-stats-layout">
          <div className="main-second-heading-data">
            <h2 className="second-heading max-data-width mb-0 zoom_in wedsa">{title ?? copy.heading}</h2>
            <img src={copy.mediaRoundShape} alt={copy.textRoundShape} loading="lazy" />
          </div>

          <div className="ra-stats-content">
            <p className="heading-text-desc zoom_in">{description ?? copy.description}</p>
            <div className="design-exper-sciot">
              {displayedStats.map((st, sIdx) => (
                <div className="expeinece-area expeinece-area-coun zoom_in" key={sIdx}>
                  <div className="number-ex">
                    <div className="dot"></div>
                    <h3 className="expre-number-pot counter">
                      <span className="expre-number-pot min-js count">{st.number}</span>
                      {st.suffix}
                    </h3>
                  </div>
                  <div className="name-of-exper">
                    <p>{st.label}</p>
                    <span>{st.badge}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="ra-stats-visual expe-skill-data">
            <div className="img expe-skill-data-mock">
              <div className="img-container">
                <img
                  src={copy.mediaRehanAyazTechnicalSkillsAndTools}
                  alt={copy.textRehanAyazTechnicalSkillsAndTools}
                  className="img-fluid"
                  loading="lazy"
                />
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
