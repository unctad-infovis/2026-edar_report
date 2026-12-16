import { useEffect, useRef, useState } from 'react';

import './FocusChartFrame.css';

const ARROW_PATH =
  'M11.4,289c-2.6,0-5.2-0.4-9.6-0.7c51.3-48.9,101.1-96.5,151.6-144.7C103.8,96.4,54.7,49.5,5.5,2.6C5.7,2.1,6,1.5,6.2,1C7.8,1,9.4,1,11,1C51,1,91,1.1,131,0.9c5.8,0,9.9,1.7,14,5.7c27.5,26.4,55.2,52.7,82.8,79c20.1,19.2,40.2,38.5,60.3,57.7c-0.7,1.1-1,1.9-1.6,2.4c-48.5,46.3-97.1,92.6-145.6,139c-3.5,3.4-7.2,4.5-11.9,4.5C89.8,289,50.6,289.1,11.4,289';

// Measures the figure's content box (padding excluded) so the SVG can be drawn at 1:1 scale.
export const useFigureWidth = () => {
  const figureRef = useRef(null);
  const [width, setWidth] = useState(0);
  useEffect(() => {
    const observer = new ResizeObserver(([entry]) => setWidth(Math.floor(entry.contentRect.width)));
    observer.observe(figureRef.current);
    return () => observer.disconnect();
  }, []);
  return [figureRef, Math.max(240, width)];
};

// Arrow title. Shown inside the sticky chart on large screens and above the story on small ones (see CSS).
export const FocusHeader = ({ className, title }) => (
  <div className={`focus_header ${className}`}>
    <svg viewBox="0 0 288.8 289.6" aria-hidden="true">
      <path d={ARROW_PATH} />
    </svg>
    <h3 aria-label={`${title.start} ${title.accent} ${title.end}`.trim()}>
      {title.start} <span className="focus_chart_accent">{title.accent}</span> {title.end}
    </h3>
  </div>
);

// Source and notes. Shown inside the sticky chart on large screens and after the story on small ones (see CSS).
export const FocusMeta = ({ className, notes = [], source }) => (
  <div className={`focus_meta ${className}`}>
    <div>
      <em>Source:</em> {source}
    </div>
    {notes.length > 0 && (
      <div>
        <em>Notes:</em>
        {notes.map(note => (
          <p key={note}>{note}</p>
        ))}
      </div>
    )}
  </div>
);

const FocusChartFrame = ({ className = '', description, figureRef, legend = [], notes = [], scope, source, state, title, children }) => (
  <figure className={`focus_chart ${className}`} data-chart-state={state} ref={figureRef}>
    <FocusHeader className="focus_chart_header" title={title} />
    {scope && <p className="focus_chart_scope">{scope}</p>}
    {description && <p className="focus_chart_description">{description}</p>}
    {legend.length > 0 && (
      <ul className="focus_chart_legend">
        {legend.map(item => (
          <li className={item.key} key={item.key}>
            <span />
            {item.label}
          </li>
        ))}
      </ul>
    )}
    {children}
    <FocusMeta className="focus_chart_meta" notes={notes} source={source} />
  </figure>
);

export default FocusChartFrame;

// Text centred on (cx, cy); lines are separated by "|".
export const Lines = ({ cx, cy, fs, text, className = 'bold' }) => {
  const parts = text.split('|');
  const lineHeight = fs + 3;
  const y0 = cy - ((parts.length - 1) * lineHeight) / 2 + fs * 0.35;
  return parts.map((part, index) => (
    <text className={className} key={part} textAnchor="middle" x={cx} y={y0 + index * lineHeight}>
      {part}
    </text>
  ));
};
