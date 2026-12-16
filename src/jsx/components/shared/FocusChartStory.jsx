import { useEffect, useRef, useState } from 'react';
import { flushSync } from 'react-dom';

import { FocusHeader, FocusMeta } from './FocusChartFrame.jsx';

import './FocusChartStory.css';

// Below this width the text cards overlay the lower part of the sticky chart, so the trigger line sits lower.
const NARROW_QUERY = '(max-width: 768px)';

const FocusChartStory = ({ label, meta, printStep, stages, title, renderChart, className = '' }) => {
  const [activeStep, setActiveStep] = useState(0);
  const [printing, setPrinting] = useState(false);
  const panelRefs = useRef([]);
  const stepCount = stages.filter(stage => !stage.closing).length;

  useEffect(() => {
    let frame = null;
    let resizeTimer;
    const updateStep = () => {
      frame = null;
      const trigger = window.innerHeight * (window.matchMedia(NARROW_QUERY).matches ? 0.8 : 0.55);
      let next = 0;
      let nearestDistance = Infinity;
      for (const [index, panel] of panelRefs.current.entries()) {
        if (!panel) continue;
        const card = panel.firstElementChild.getBoundingClientRect();
        const distance = Math.abs(card.top + card.height / 2 - trigger);
        if (distance < nearestDistance) {
          nearestDistance = distance;
          next = index;
        }
      }
      setActiveStep(next);
    };
    const onScroll = () => {
      if (frame === null) frame = requestAnimationFrame(updateStep);
    };
    const onResize = () => {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(onScroll, 150);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onResize);
    window.visualViewport?.addEventListener('resize', onResize);
    const observer = new ResizeObserver(onScroll);
    const article = panelRefs.current[0]?.closest('.app');
    if (article) observer.observe(article);
    for (const panel of panelRefs.current) {
      if (panel) observer.observe(panel);
    }
    updateStep();
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onResize);
      window.visualViewport?.removeEventListener('resize', onResize);
      observer.disconnect();
      if (frame !== null) cancelAnimationFrame(frame);
      clearTimeout(resizeTimer);
    };
  }, []);

  // A printed page cannot scroll, so print the chart in one chosen state (the last step unless `printStep` says otherwise).
  useEffect(() => {
    const before = () => flushSync(() => setPrinting(true));
    const after = () => setPrinting(false);
    window.addEventListener('beforeprint', before);
    window.addEventListener('afterprint', after);
    return () => {
      window.removeEventListener('beforeprint', before);
      window.removeEventListener('afterprint', after);
    };
  }, []);
  const shownStep = printing ? (printStep ?? stages.length - 1) : activeStep;

  return (
    <section className={`focus_story ${className}`} aria-label={label} data-active-step={stages[shownStep].key}>
      <FocusHeader className="focus_story_header" title={title} />
      <div className="focus_story_layout">
        <div className="focus_story_visual">{renderChart(shownStep)}</div>
        <div className="focus_story_panels">
          {stages.map((stage, index) => (
            <div
              className={`focus_story_panel${index === activeStep ? ' active' : ''}`}
              key={stage.key}
              data-step={stage.key}
              ref={node => {
                panelRefs.current[index] = node;
              }}
            >
              <div className="focus_story_text">
                <p className="focus_story_step">{stage.closing ? 'In closing' : `${index + 1} / ${stepCount}`}</p>
                <h3 className="focus_story_headline">{stage.headline}</h3>
                {stage.body && <p>{stage.body}</p>}
              </div>
            </div>
          ))}
        </div>
      </div>
      {meta && <FocusMeta className="focus_story_meta" notes={meta.notes} source={meta.source} />}
    </section>
  );
};

export default FocusChartStory;
