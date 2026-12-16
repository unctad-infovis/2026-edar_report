import CircleFlag from '@unctad-infovis/general-tools/components/CircleFlag.jsx';
import useIsVisible from '@unctad-infovis/general-tools/helpers/UseIsVisible.js';
import { useEffect, useState } from 'react';

import './InNumbers.css';
import './InNumbersVisuals.css';

const ICONS = {
  bank: <path d="M3 9.5 12 4l9 5.5M5 10v8M9.5 10v8M14.5 10v8M19 10v8M3 20h18" />,
  banknote: (
    <>
      <rect height="12" rx="1.5" width="20" x="2" y="6" />
      <circle cx="12" cy="12" r="2.6" />
      <path d="M5.5 12h.01M18.5 12h.01" />
    </>
  ),
  chip: (
    <>
      <rect height="12" rx="1.5" width="12" x="6" y="6" />
      <rect height="4" width="4" x="10" y="10" />
      <path d="M9 2v4M15 2v4M9 18v4M15 18v4M2 9h4M2 15h4M18 9h4M18 15h4" />
    </>
  ),
  coins: (
    <>
      <circle cx="9" cy="9" r="6.5" />
      <path d="M8 7.5 9.3 6.5v5M15.2 9.8a6.5 6.5 0 1 1-5.4 5.4" />
    </>
  ),
  doc_check: (
    <>
      <path d="M14 2.5H6.5a1.5 1.5 0 0 0-1.5 1.5v16a1.5 1.5 0 0 0 1.5 1.5h11a1.5 1.5 0 0 0 1.5-1.5V7.5L14 2.5Z" />
      <path d="M14 2.5V7.5h5M9 14.5l2.2 2.2L15.5 12" />
    </>
  ),
  drop: <path d="M12 3c3.5 4.6 6 8.2 6 11.2A6 6 0 0 1 6 14.2C6 11.2 8.5 7.6 12 3Z" />,
  gem: <path d="M6 3h12l4 6-10 12L2 9l4-6ZM2 9h20M9 3 7.5 9 12 21l4.5-12L15 3" />,
  globe: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M3 12h18M12 3c2.5 2.7 3.7 5.7 3.7 9s-1.2 6.3-3.7 9c-2.5-2.7-3.7-5.7-3.7-9S9.5 5.7 12 3Z" />
    </>
  ),
  link: <path d="M10 14a4.5 4.5 0 0 0 6.4 0l3-3a4.5 4.5 0 0 0-6.4-6.4l-1.2 1.2M14 10a4.5 4.5 0 0 0-6.4 0l-3 3a4.5 4.5 0 0 0 6.4 6.4l1.2-1.2" />,
  mountain: <path d="m2 20 6-14 4 8 3-4 7 10H2Z" />,
  people: (
    <>
      <circle cx="9" cy="8" r="3.2" />
      <path d="M2.5 20a6.5 6.5 0 0 1 13 0M16 4.9a3.2 3.2 0 0 1 0 6.2M18 14a6.5 6.5 0 0 1 3.5 6" />
    </>
  ),
  pulse: <path d="M2 13h4l3-8 4 15 3-9 2 2h4" />,
  route: (
    <>
      <circle cx="6" cy="6" r="2.5" />
      <circle cx="18" cy="18" r="2.5" />
      <path d="M8.5 6H17a3 3 0 0 1 0 6H7a3 3 0 0 0 0 6h8.5" />
    </>
  ),
  scale: <path d="M12 3v18M7 21h10M4 7h16M4 7l-2.5 7a3.5 3.5 0 0 0 5 0L4 7ZM20 7l-2.5 7a3.5 3.5 0 0 0 5 0L20 7Z" />,
  swap: <path d="M3 8h17m-4-4 4 4-4 4M21 16H4m4-4-4 4 4 4" />,
  target: (
    <>
      <circle cx="12" cy="12" r="9" />
      <circle cx="12" cy="12" r="5" />
      <circle cx="12" cy="12" r="1.5" />
    </>
  ),
  trend_down: <path d="m3 7 6 6 4-4 8 8m0-6v6h-6" />
};

const Icon = ({ className, name }) =>
  ICONS[name] ? (
    <svg aria-hidden="true" className={className} viewBox="0 0 24 24">
      {ICONS[name]}
    </svg>
  ) : null;

const Bars = ({ bars, caption }) => {
  const maxBar = Math.max(...bars.map(b => b.value));
  return (
    <figure className="in_numbers_visual in_numbers_bars">
      <ul aria-label={caption}>
        {bars.map(bar => (
          <li className={bar.highlight ? 'highlight' : undefined} key={bar.label}>
            <span className="bar_area">
              <span className="bar_value">{bar.text ?? bar.value.toFixed(1)}</span>
              <span className="bar" style={{ '--bar-height': `${(bar.value / maxBar) * 128}px` }} />
            </span>
            <span className="bar_label">{bar.label}</span>
          </li>
        ))}
      </ul>
      {caption && <figcaption>{caption}</figcaption>}
    </figure>
  );
};

const FlagPair = ({ from, label, to }) => (
  <figure aria-label={label} className="in_numbers_visual in_numbers_pair" role="img">
    <div className="pair_flags">
      <CircleFlag className="pair_flag" countryCode={from} height={88} />
      <span className="pair_link" />
      <CircleFlag className="pair_flag" countryCode={to} height={88} />
    </div>
    <Icon className="pair_trend" name="trend_down" />
  </figure>
);

const Share = ({ caption, icon, label, value }) => (
  <figure className="in_numbers_visual in_numbers_share">
    <p className="share_name">
      {label}
      <Icon className="share_icon" name={icon} />
    </p>
    <div className="share_track">
      <span className="share_bar" style={{ '--share': `${value}%` }}>
        <span className="share_value">{`${value}%`}</span>
      </span>
    </div>
    {caption && <figcaption>{caption}</figcaption>}
  </figure>
);

const formatNumber = (n, decimals = 0) => n.toLocaleString('en-US', { maximumFractionDigits: decimals, minimumFractionDigits: decimals }).replace(/,/g, '\u00A0');

const range = length => Array.from({ length }, (_, i) => i);

const useCountUp = (target, inView, decimals = 0, duration = 1400) => {
  const [value, setValue] = useState(0);

  useEffect(() => {
    if (!inView) {
      return undefined;
    }
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setValue(target);
      return undefined;
    }
    let frame;
    let start;
    const tick = ts => {
      start ??= ts;
      const t = Math.min((ts - start) / duration, 1);
      setValue(target * (1 - (1 - t) ** 3));
      if (t < 1) {
        frame = requestAnimationFrame(tick);
      }
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [duration, inView, target]);

  return formatNumber(value, decimals);
};

const Count = ({ decimals = 0, inView, n }) => useCountUp(n, inView, decimals);

// A value is plain text or a list of strings and { n, decimals } numbers that count up.
const plainValue = value => (Array.isArray(value) ? value.map(part => (typeof part === 'string' ? part : formatNumber(part.n, part.decimals))).join('') : value);

const Value = ({ inView, value }) =>
  Array.isArray(value) ? (
    <>
      <span className="visually_hidden">{plainValue(value)}</span>
      <span aria-hidden="true">
        {value.map((part, index) =>
          typeof part === 'string' ? (
            // biome-ignore lint/suspicious/noArrayIndexKey: static list
            <span key={index}>{part}</span>
          ) : (
            // biome-ignore lint/suspicious/noArrayIndexKey: static list
            <Count decimals={part.decimals} inView={inView} key={index} n={part.n} />
          )
        )}
      </span>
    </>
  ) : (
    value
  );

const Ring = ({ caption, filled, labels = [], total = 100 }) => {
  const radius = 92;
  return (
    <figure className="in_numbers_visual in_numbers_ring">
      <svg aria-hidden="true" viewBox="-110 -110 220 220">
        {range(total).map(index => (
          <rect className={index < total - filled ? 'segment other' : 'segment'} height={17} key={index} rx={1} style={{ '--i': index }} transform={`rotate(${(index / total) * 360}) translate(0 -${radius})`} width={5} x={-2.5} />
        ))}
      </svg>
      <ul aria-label={caption}>
        {labels.map(label => (
          <li className={label.other ? 'other' : undefined} key={label.text}>
            {label.text}
          </li>
        ))}
      </ul>
      {caption && <figcaption>{caption}</figcaption>}
    </figure>
  );
};

const Waffle = ({ grids }) => (
  <ul className="in_numbers_waffle">
    {grids.map(grid => {
      // Blocks fill from the bottom row up: cost blocks first, then the paler upper end of the range.
      const solid = grid.solid ?? 0;
      const pale = grid.pale ?? 0;
      return (
        <li className={grid.highlight ? 'highlight' : undefined} key={grid.label}>
          <div aria-hidden="true" className="waffle_grid">
            {range(100).map(index => {
              const fromBottom = (9 - Math.floor(index / 10)) * 10 + (index % 10);
              let kind = '';
              if (fromBottom < solid) {
                kind = ' solid';
              } else if (fromBottom < solid + pale) {
                kind = ' pale';
              } else if (fromBottom === solid + pale && grid.half) {
                kind = ' half';
              }
              return <span className={`block${kind}`} key={index} style={{ '--i': kind ? fromBottom : 0 }} />;
            })}
          </div>
          <p className="waffle_value">{grid.label}</p>
          <p className="waffle_text">{grid.text}</p>
        </li>
      );
    })}
  </ul>
);

const Meters = ({ items }) => (
  <ul className="in_numbers_meters">
    {items.map((item, index) => (
      <li className={item.highlight ? 'highlight' : undefined} key={item.label} style={{ '--share': `${item.value}%`, '--i': index }}>
        <span className="meter_label">{item.label}</span>
        <span aria-hidden="true" className="meter_track">
          <span className="meter_fill" />
        </span>
        <span className="meter_value">{`${item.value}%`}</span>
      </li>
    ))}
  </ul>
);

const Dots = ({ caption, columns, filled, rows }) => (
  <figure className="in_numbers_dots">
    <svg aria-hidden="true" viewBox={`0 0 ${columns * 10} ${rows * 10}`}>
      {range(rows).map(row => (
        <g key={row} style={{ '--row': row }}>
          {range(columns).map(column => (
            <circle className={row * columns + column < filled ? 'dot active' : 'dot'} cx={column * 10 + 5} cy={row * 10 + 5} key={column} r={3.2} />
          ))}
        </g>
      ))}
    </svg>
    {caption && <figcaption>{caption}</figcaption>}
  </figure>
);

const Discs = ({ groups }) => (
  <ul className="in_numbers_discs">
    {groups.map(group => (
      <li key={group.label} style={{ flexGrow: group.discs.length }}>
        <p className="disc_value">
          {group.value} <span className="disc_label">{group.label}</span>
        </p>
        <p className="disc_sub">{group.sub}</p>
        <span aria-hidden="true" className="disc_list">
          {range(group.discs.length).map(index => (
            <span className={`disc ${group.discs[index]}`} key={index} style={{ '--i': index }} />
          ))}
        </span>
      </li>
    ))}
  </ul>
);

const Steps = ({ items }) => (
  <ol className="in_numbers_steps">
    {items.map((item, index) => (
      <li key={item} style={{ '--i': index }}>
        <span aria-hidden="true" className="step_number">
          {index + 1}
        </span>
        {item}
      </li>
    ))}
  </ol>
);

const Audiences = ({ items }) => (
  <ul className="in_numbers_audiences">
    {items.map(item => (
      <li key={item.text}>
        <Icon className="audience_icon" name={item.icon} />
        {item.text}
      </li>
    ))}
  </ul>
);

const Donut = ({ values }) => (
  <svg aria-hidden="true" className={`fact_donut${values.length > 1 ? ' nested' : ''}`} viewBox="0 0 48 48">
    {values.map((value, index) => (
      <g className={index === 0 ? 'outer' : 'inner'} key={value}>
        <circle className="track" cx={24} cy={24} r={index === 0 ? 19 : 11} />
        <circle className="arc" cx={24} cy={24} pathLength={100} r={index === 0 ? 19 : 11} style={{ '--value': value }} />
      </g>
    ))}
  </svg>
);

const People = ({ count }) => (
  <span aria-hidden="true" className="fact_people">
    {range(count + 1).map(index => (
      // biome-ignore lint/a11y/noSvgWithoutTitle: decorative
      <svg className={index === 0 ? 'person first' : 'person'} key={index} style={{ '--i': index }} viewBox="0 0 10 22">
        <circle cx={5} cy={3.2} r={2.8} />
        <rect height={12} rx={3} width={9} x={0.5} y={7.5} />
      </svg>
    ))}
  </span>
);

const SECTIONS = {
  audiences: ({ items }) => <Audiences items={items} />,
  discs: ({ groups }) => <Discs groups={groups} />,
  dots: props => <Dots {...props} />,
  meters: ({ items }) => <Meters items={items} />,
  steps: ({ items }) => <Steps items={items} />,
  waffle: ({ grids }) => <Waffle grids={grids} />
};

const InNumbers = ({ bars, barsCaption, facts = [], heading, headline, headlineDecimals = 0, headlineLabel, headlinePrefix = '', headlineText, headlineUnit = '', pair, ring, sections = [], share, source, title = 'In numbers' }) => {
  const [setNode, isVisible] = useIsVisible(0.3);

  return (
    <section className={`in_numbers${isVisible ? ' visible' : ''}`} ref={setNode}>
      <h3 className="in_numbers_title">
        <span className="in_numbers_arrow" aria-hidden="true" />
        {title}
      </h3>
      {heading && <h4 className="in_numbers_heading">{heading}</h4>}
      <div className="in_numbers_main">
        <div className="in_numbers_headline">
          <p className="in_numbers_value">
            <span className="visually_hidden">{headlineLabel ?? `${headlinePrefix}${headline}${headlineUnit}`}</span>
            <span aria-hidden="true">
              {headlinePrefix}
              <Count decimals={headlineDecimals} inView={isVisible} n={headline} />
              {headlineUnit && <span className="in_numbers_unit">{headlineUnit}</span>}
            </span>
          </p>
          <p className="in_numbers_text">{headlineText}</p>
        </div>
        {bars?.length > 0 && <Bars bars={bars} caption={barsCaption} />}
        {pair && <FlagPair {...pair} />}
        {share && <Share {...share} />}
        {ring && <Ring {...ring} />}
      </div>
      {sections.map(section => {
        const Section = SECTIONS[section.type];
        return (
          <div className={`in_numbers_section ${section.type}`} key={section.title ?? section.type}>
            {section.title && <h4>{section.title}</h4>}
            {section.note && <p className="section_note">{section.note}</p>}
            <Section {...section} />
          </div>
        );
      })}
      {facts.length > 0 && (
        <ul className="in_numbers_facts">
          {facts.map(fact => (
            <li className="fact" key={fact.text}>
              {fact.donut ? <Donut values={fact.donut} /> : <Icon className="fact_icon" name={fact.icon} />}
              {fact.people && <People count={fact.people} />}
              <p className="fact_value">
                {fact.from ? (
                  <>
                    {fact.from}
                    <span className="fact_arrow" aria-hidden="true">
                      →
                    </span>
                    <span className="visually_hidden"> to </span>
                    {fact.to}
                  </>
                ) : (
                  <Value inView={isVisible} value={fact.value} />
                )}
              </p>
              <p className="fact_text">{fact.text}</p>
            </li>
          ))}
        </ul>
      )}
      {source && (
        <p className="in_numbers_source">
          <em>Source:</em> {source}
        </p>
      )}
    </section>
  );
};

export default InNumbers;
