import React from 'react';
import { useSiteSection } from '../data/SiteContent.jsx';

/**
 * Preloader component displayed during initial asset hydration.
 * Animates initial kinetic brand lettering and reveals underlying viewport.
 */
export default function Preloader({ isLoaded = false }) {
  const copy = useSiteSection('Preloader');
  return (
    <div
      id="preloader"
      className={`ra-preloader preloader ${isLoaded ? 'loaded' : ''}`}
      style={isLoaded ? { display: 'none', pointerEvents: 'none', opacity: 0, visibility: 'hidden', zIndex: -1 } : {}}
      aria-hidden="true"
    >
      <div className="ra-animation-preloader animation-preloader">
        <div className="ra-spinner spinner"></div>
        <div className="ra-txt-loading txt-loading">
          <span data-text-preloader="R" className="ra-letters-loading letters-loading">{copy.textR}</span>
          <span data-text-preloader="E" className="ra-letters-loading letters-loading">{copy.textE}</span>
          <span data-text-preloader="H" className="ra-letters-loading letters-loading">{copy.textH}</span>
          <span data-text-preloader="A" className="ra-letters-loading letters-loading">{copy.textA}</span>
          <span data-text-preloader="N" className="ra-letters-loading letters-loading ra-letter-space letter-space">{copy.textN}</span>
          <span data-text-preloader="A" className="ra-letters-loading letters-loading">{copy.textA}</span>
          <span data-text-preloader="Y" className="ra-letters-loading letters-loading">{copy.textY}</span>
          <span data-text-preloader="A" className="ra-letters-loading letters-loading">{copy.textA}</span>
          <span data-text-preloader="Z" className="ra-letters-loading letters-loading">{copy.textZ}</span>
        </div>
        <p className="text-center">{copy.textLoading}</p>
      </div>
      <div className="ra-loader loader">
        <div className="row">
          <div className="col-3 ra-loader-section loader-section ra-section-left section-left">
            <div className="ra-bg bg"></div>
          </div>
          <div className="col-3 ra-loader-section loader-section ra-section-left section-left">
            <div className="ra-bg bg"></div>
          </div>
          <div className="col-3 ra-loader-section loader-section ra-section-right section-right">
            <div className="ra-bg bg"></div>
          </div>
          <div className="col-3 ra-loader-section loader-section ra-section-right section-right">
            <div className="ra-bg bg"></div>
          </div>
        </div>
      </div>
    </div>
  );
}
