import React from 'react';
import { useSiteSection } from '../data/SiteContent.jsx';

/**
 * ToolsMarquee component rendering the infinite auto-scrolling technology marquee.
 */
export default function ToolsMarquee() {
  const copy = useSiteSection('ToolsMarquee');
  const tools = copy.listTools;
  return (
    <section className="ra-logos logos">
      <h2 className="d-none">{copy.textTechnologiesTools}</h2>
      <div className="ra-logos-slide logos-slide">
        {tools.concat(tools).map(({ title, src }, index) => (
          <img key={index} src={src} alt={title} title={title} height="50" loading="lazy" />
        ))}
      </div>
      <div className="ra-data-gradient data-gradient" aria-hidden="true" />
    </section>
  );
}
