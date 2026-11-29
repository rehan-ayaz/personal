import React, { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { useSiteSection } from '../data/SiteContent.jsx';

/**
 * @file WorkProcess.jsx
 * @description Work Process ("Our Process") interactive section featuring:
 * 1. 2-column responsive header: Left-aligned "Our Process" heading, Right-aligned description.
 * 2. 1-by-1 card stacking into the exact same center position with dynamic offset calculations.
 * 3. Cards 1, 2, 3, 4 stack cleanly in 1 spot, followed by a smooth unfold into 4 grid columns.
 * 4. Ticker-synchronized pinning in 100% lockstep with GSAP ScrollSmoother.
 */
export default function WorkProcess() {
  const copy = useSiteSection('WorkProcess');
  const spacerRef = useRef(null);
  const pinnedBoxRef = useRef(null);
  const [pinDistance, setPinDistance] = useState(2600);

  useEffect(() => {
    if (typeof window === 'undefined') return;

    const g = window.gsap || gsap;
    const spacer = spacerRef.current;
    const pinnedBox = pinnedBoxRef.current;
    if (!spacer || !pinnedBox) return;

    const grid = pinnedBox.querySelector('.process-grid');
    const blocks = [...pinnedBox.querySelectorAll('.process-block')];
    if (!grid || !blocks.length) { setPinDistance(0); return; }

    const isDesktop = () => window.innerWidth > 991;

    const dist = 2600;
    setPinDistance(dist);

    const tl = g.timeline({ paused: true });

    const setupTimeline = () => {
      tl.clear();
      if (!isDesktop()) { g.set(blocks, { clearProps: 'all' }); return; }
      const center = (grid.offsetWidth - blocks[0].offsetWidth) / 2;
      blocks.forEach((block, index) => {
        const first = index === 0;
        g.set(block, { x: center - block.offsetLeft, y: first ? 0 : 380, opacity: first ? 1 : 0, scale: 1, force3D: true });
        const start = first ? 0 : 1.4 + (index - 1) * 1.6;
        tl.to(block, { y: 0, opacity: 1, duration: first ? 1.4 : 1.6, ease: first ? 'power1.out' : 'power2.out' }, start);
      });
      const unfold = 1.4 + (blocks.length - 1) * 1.6 + 1.4;
      tl.set({}, {}, unfold);
      tl.to(blocks, { x: 0, y: 0, opacity: 1, scale: 1, force3D: true, duration: 1.6, ease: 'power2.inOut' }, unfold);
      tl.set({}, {}, unfold + 2.9);
    };

    setupTimeline();

    // Ticker-synchronized pinning loop: executes in lockstep with ScrollSmoother
    const updatePin = () => {
      if (!isDesktop()) {
        pinnedBox.style.transform = '';
        g.set(blocks, { clearProps: 'transform' });
        return;
      }

      const spacerRect = spacer.getBoundingClientRect();
      const targetTop = 95;

      const scrollY = -(spacerRect.top - targetTop);
      const progress = Math.max(0, Math.min(1, scrollY / dist));

      // Precision Pinning
      if (spacerRect.top <= targetTop && scrollY <= dist) {
        pinnedBox.style.transform = `translate3d(0, ${scrollY}px, 0)`;
      } else if (spacerRect.top > targetTop) {
        pinnedBox.style.transform = 'translate3d(0, 0, 0)';
      } else {
        pinnedBox.style.transform = `translate3d(0, ${dist}px, 0)`;
      }

      // Scrub timeline
      tl.progress(progress);

      // Active card highlight indicator based on progress
      const activeIdx = blocks.length === 4
        ? [0.14, 0.30, 0.46, 0.76].findIndex(limit => progress < limit)
        : (progress < 0.76 ? Math.floor(progress / 0.76 * blocks.length) : -1);
      blocks.forEach((block, index) => block.classList.toggle('is-active', index === activeIdx));
    };

    g.ticker.add(updatePin);

    const handleResize = () => {
      if (!isDesktop()) {
        setPinDistance(0);
        pinnedBox.style.transform = '';
        g.set(blocks, { clearProps: 'all' });
      } else {
        setPinDistance(dist);
        setupTimeline();
      }
    };

    window.addEventListener('resize', handleResize);

    return () => {
      g.ticker.remove(updatePin);
      window.removeEventListener('resize', handleResize);
      tl.kill();
    };
  }, []);

  return (
    <section
      ref={spacerRef}
      id="process"
      data-w-id="18310118-f7db-88f2-b959-19eed8c6aab2"
      className="ra-alex-process ra-process-spacer pin-spacer section border-top overflow-visible"
      style={{ paddingBottom: `${pinDistance}px`, position: 'relative' }}
    >
      {/* Pinned Viewport Container */}
      <div
        ref={pinnedBoxRef}
        className="ra-process-sticky-box process-sticky-box"
        style={{ willChange: 'transform' }}
      >
        <div className="w-layout-blockcontainer container w-container">
          {/* Section Header: Left Heading, Right Description */}
          <div className="ra-process-header section-header-split d-flex flex-column flex-md-row justify-content-between align-items-start align-items-md-end gap-4 mb-5">
            <div className="ra-process-header-left">
              <h2 className="ra-second-heading second-heading m-0 text-start">
                {copy.textOur}<span className="ra-colored colored">{copy.textProcess}</span>
              </h2>
            </div>
            <div className="ra-process-header-right">
              <p
                className="ra-heading-descr heading-descr m-0 text-start text-md-end"
                style={{ maxWidth: '480px', fontSize: '16px', lineHeight: '26px' }}
              >
                {copy.multilineAStructuredResultsDrivenEngineeringRoadmap}
              </p>
            </div>
          </div>

          {/* 4 Process Blocks Grid */}
          <div className="w-layout-grid ra-process-grid process-grid">
            {copy.steps.map((step, index) => (
            <div
              key={index}
              className={'ra-process-block process-block _' + (index + 1)}
              style={{
                willChange: 'transform, opacity',
                transformStyle: 'preserve-3d',
              }}
            >
              <div className="ra-image-right image-right">
                <img src={copy.mediaTopRightPng} alt="" loading="lazy" decoding="async" />
              </div>
              <p className="ra-process-count process-count">{step.number}</p>
              <div className="ra-process-content process-content">
                <h3 className="ra-process-title process-title">{step.title}</h3>
                <p className="ra-process-text process-text">
                  {step.description}
                </p>
              </div>
            </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
