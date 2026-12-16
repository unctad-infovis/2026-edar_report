import FocusChartFrame, { Lines, useFigureWidth } from '../shared/FocusChartFrame.jsx';
import FocusChartStory from '../shared/FocusChartStory.jsx';

import './ChartFocusMadini.css';

const TITLE = { accent: 'track a mineral batch', end: '', start: 'How Madini is designed to' };
const TITLE_TEXT = `${TITLE.start} ${TITLE.accent}`;
const SCOPE = 'A simplified view of how the platform is designed to work, not demonstrated results.';
const SOURCE = 'UN Trade and Development (UNCTAD), based on the Africa Minerals Strategy Group and Verichain Technologies (2024).';
const NOTES = [
  'Simplified illustration of the platform’s intended operation. It doesn’t show adoption, reduced illicit trade or higher miner incomes.',
  'Arrows show recorded transfers of ownership, not shipping routes. Madini’s incentive token isn’t shown. A blockchain preserves records but can’t tell whether they’re correct.'
];
const LEGEND = [
  { key: 'batch', label: 'Batch of minerals' },
  { key: 'entry', label: 'Record on the blockchain' },
  { key: 'authority', label: 'Recognized authority' }
];
const NAMES = ['Mine', 'Trader', 'Processor', 'Buyer'];
const ENTRIES = ['Certificate|created', 'Transfer|to trader', 'Transfer|to processor', 'Transfer|to buyer'];
const ENTRIES_NARROW = ['Certificate|created', 'Transfer to|trader', 'Transfer to|processor', 'Transfer to|buyer'];
// Animation timings in ms. Content that leaves fades quickly; what replaces it waits for that, then enters.
// The batch travels along a line that draws first, and each node and ledger entry appears as the batch arrives.
const EXIT = 250;
const ENTRY_DELAYS = [450, 800, 800, 800];
const NODE_DELAY = 500;
const delay = ms => ({ '--enter-delay': `${ms}ms` });
// `state` is the animation state shown for each scroll step; see `view` below.
const STAGES = [
  {
    key: 'origin',
    headline: 'Why minerals’ origin matters',
    body: 'Buyers may require proof of responsible sourcing; producers who can’t show it can struggle to reach them. Madini is designed to help, but digital records still rely on checks outside the system.',
    state: 0
  },
  {
    key: 'checks',
    headline: 'Checks on the mine and production',
    body: 'Madini starts with a physical batch of minerals from one mine. A recognized authority, such as a government agency or accredited auditor, first checks the mine and its production.',
    state: 2
  },
  {
    key: 'certificate',
    headline: 'A digital certificate is created',
    body: 'Madini uses a blockchain, a shared digital record that’s very hard to alter. It holds a certificate for the batch, with supporting papers. The certificate is the first entry.',
    state: 4
  },
  {
    key: 'trader',
    headline: 'The trader acquires the batch',
    body: 'A trader, a business that buys minerals to sell on, acquires the batch. The transfer of the certificate is added to the record, so the trader appears in the batch’s ownership history.',
    state: 5
  },
  {
    key: 'processor',
    headline: 'The processor is next',
    body: 'The trader sells to a processor, a company that refines minerals or turns them into products, for example copper into cables. A second transfer is recorded. Earlier entries stay on record.',
    state: 6
  },
  {
    key: 'buyer',
    headline: 'The buyer receives the certificate',
    body: 'The processor sells to a buyer, a company further along the supply chain such as a manufacturer, not an end consumer. The buyer can follow the recorded transfers back to the mine.',
    state: 7
  },
  {
    key: 'record',
    headline: 'Why the record matters',
    body: 'A record of every owner that can’t easily be altered lets buyers and regulators check a batch’s history. That is what makes proof of responsible sourcing possible.',
    state: 7.5
  },
  {
    key: 'limits',
    headline: 'What the records can’t check',
    body: 'Records can’t show that entries are true: Where minerals came from, or their quality and quantity. That takes checks by recognized authorities, such as government agencies or accredited auditors.',
    state: 9
  },
  {
    key: 'closing',
    closing: true,
    headline: 'Madini could make mineral histories easier to follow. A trustworthy history still needs accurate information about the minerals themselves.',
    state: 9
  }
];

const MadiniChart = ({ step }) => {
  const [figureRef, w] = useFigureWidth();
  const i = STAGES[step].state;
  const narrow = w < 520;
  const fs = narrow ? 12 : 14;
  const pad = w < 330 ? 38 : narrow ? 44 : 80;
  const xs = [0, 1, 2, 3].map(index => pad + (index * (w - 2 * pad)) / 3);
  const physY = narrow ? 134 : 150;
  const nodeR = 20;
  const ledgerTop = physY + 86;
  const entryY = physY + 122;
  const height = physY + 212;
  const entryWidth = Math.min(narrow ? 80 : 120, (w - 2 * pad) / 3 - 4, 2 * pad - 4);
  const entries = narrow ? ENTRIES_NARROW : ENTRIES;
  const at = i >= 7 ? 3 : i >= 6 ? 2 : i >= 5 ? 1 : 0;
  const authorityWidth = narrow ? 164 : 190;
  const authorityX = Math.max(authorityWidth / 2 + 4, xs[0]);
  const certificateWidth = narrow ? 128 : 140;
  // Keeps the certificate tag inside the chart when the batch reaches the last node.
  const certShift = Math.min(0, w - 4 - (xs[at] + certificateWidth / 2));
  const vis = on => (on ? ' visible' : '');

  return (
    <FocusChartFrame className="madini_chart" figureRef={figureRef} legend={LEGEND} notes={NOTES} source={SOURCE} scope={SCOPE} state={i} title={TITLE}>
      <svg
        aria-label="Madini platform, certification and ownership-transfer steps for one illustrative mineral batch from mine to buyer; process diagram with no numerical or time scale"
        className={`focus_chart_plot madini_plot${narrow ? '' : ' wide'}`}
        height={height}
        role="img"
        viewBox={`0 0 ${w} ${height}`}
        width={w}
      >
        <text className="bold grey" textAnchor="end" x={w - 4} y={14}>
          REAL WORLD
        </text>

        {[0, 1, 2].map(k => (
          <path className={`madini_draw madini_link${vis(i >= 5 + k)}`} d={`M${xs[k] + nodeR},${physY}H${xs[k + 1] - nodeR}`} key={k} pathLength={1} />
        ))}
        <g className={`madini_fade${vis(i === 0)}`} style={delay(EXIT)}>
          <line className="madini_question_line" x1={xs[0] + nodeR + 4} x2={xs[3] - nodeR - 4} y1={physY} y2={physY} />
          <text className="bold" textAnchor="middle" x={(xs[0] + xs[3]) / 2} y={physY - 12}>
            Where did it come from?
          </text>
        </g>

        {NAMES.map((name, k) => (
          <g className={`madini_fade${vis(k === 0 || k === 3 || i >= 4 + k)}`} key={name} style={delay(NODE_DELAY)}>
            <circle className="madini_node" cx={xs[k]} cy={physY} r={nodeR} />
            <text className="bold" textAnchor="middle" x={xs[k]} y={physY + 40}>
              {name}
            </text>
          </g>
        ))}
        <text className={`bold madini_fade madini_qmark${vis(i === 0)}`} style={delay(EXIT)} textAnchor="middle" x={xs[3]} y={physY + 6}>
          ?
        </text>

        <g className={`madini_fade${vis(i >= 2)}`} style={delay(EXIT)}>
          <line className="madini_authority_line" x1={xs[0]} x2={xs[0]} y1={52} y2={physY - nodeR - 2} />
          <rect className="madini_authority" height={32} rx={4} width={authorityWidth} x={authorityX - authorityWidth / 2} y={22} />
          <text className="bold white" textAnchor="middle" x={authorityX} y={42}>
            ✓ Recognized authority
          </text>
        </g>

        <g className={`madini_fade${vis(i >= 4)}`} style={delay(200)}>
          <rect className="madini_lane" height={118} width={w} x={0} y={ledgerTop} />
          <text className="bold blue" x={8} y={ledgerTop + 110}>
            {narrow ? 'BLOCKCHAIN: SHARED, HARD-TO-ALTER RECORD' : 'BLOCKCHAIN: A SHARED DIGITAL RECORD, HARD TO ALTER'}
          </text>
        </g>
        {entries.map((text, k) => (
          <g className={`madini_fade${vis(i >= 4 + k)}`} key={text} style={delay(ENTRY_DELAYS[k])}>
            <line className="madini_drop" x1={xs[k]} x2={xs[k]} y1={physY + 62} y2={entryY} />
            <rect className="madini_entry" height={42} rx={4} width={entryWidth} x={xs[k] - entryWidth / 2} y={entryY} />
            <Lines cx={xs[k]} cy={entryY + 21} fs={fs} text={text} />
          </g>
        ))}
        <g className={`madini_fade${vis(i === 7.5)}`}>
          <path className={`madini_draw madini_trace${vis(i === 7.5)}`} d={`M${xs[3] - 6},${ledgerTop + 24}H${xs[0] + 14}`} pathLength={1} />
          <polygon className={`madini_fade madini_trace_head${vis(i === 7.5)}`} style={delay(800)} points={`${xs[0] + 4},${ledgerTop + 24} ${xs[0] + 16},${ledgerTop + 18} ${xs[0] + 16},${ledgerTop + 30}`} />
          <text className="bold blue" textAnchor="middle" x={(xs[0] + xs[3]) / 2} y={ledgerTop + 16}>
            Trace back to the mine
          </text>
        </g>

        <g className="madini_batch" style={{ transform: `translate(${xs[at]}px, ${physY}px)` }}>
          <rect className="madini_batch_box" height={20} rx={3} width={20} x={-10} y={-10} />
          <text className={`grey madini_fade${vis(i >= 1 && i <= 3)}`} style={delay(EXIT)} textAnchor="middle" x={0} y={58}>
            Batch of minerals
          </text>
          <g className={`madini_fade${vis(i >= 3)}`}>
            <line className="madini_cert_line" x1={0} x2={0} y1={-52} y2={-14} />
            <g className="madini_cert_shift" style={{ transform: `translateX(${certShift}px)` }}>
              <rect className="madini_cert" height={24} rx={4} width={certificateWidth} x={-certificateWidth / 2} y={-76} />
              <text className="bold white" textAnchor="middle" x={0} y={-60}>
                Digital certificate
              </text>
            </g>
          </g>
        </g>

        <g className={`madini_fade${vis(i === 9)}`} style={delay(EXIT)}>
          <rect className="madini_limit" height={54} rx={6} width={Math.min(w - 8, 300)} x={w / 2 - Math.min(w - 8, 300) / 2} y={physY + 62} />
          <Lines className="bold red" cx={w / 2} cy={physY + 89} fs={fs} text={narrow ? 'Not checked by the blockchain:|origin · quality · quantity' : 'Not checked by the blockchain:|real origin · quality · quantity'} />
        </g>
      </svg>
    </FocusChartFrame>
  );
};

const ChartFocusMadini = () => <FocusChartStory className="madini_focus_story" label={TITLE_TEXT} title={TITLE} meta={{ notes: NOTES, source: SOURCE }} renderChart={step => <MadiniChart step={step} />} stages={STAGES} />;

export default ChartFocusMadini;
