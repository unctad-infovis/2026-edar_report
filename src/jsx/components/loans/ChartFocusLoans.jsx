import FocusChartFrame, { Lines, useFigureWidth } from '../shared/FocusChartFrame.jsx';
import FocusChartStory from '../shared/FocusChartStory.jsx';

import './ChartFocusLoans.css';

const TITLE = { accent: '43%', end: '', start: 'Fees can push an illustrative loan’s annual cost to' };
const TITLE_TEXT = `${TITLE.start} ${TITLE.accent}`;
const SCOPE = 'Illustrative examples – not typical borrowing costs across Africa.';
const SOURCE = 'UN Trade and Development (UNCTAD), based on published fee schedules and lending rates, as of September 2026.';
const NOTES = [
  'Annual cost is lifetime fees as a percentage of the loan, divided by its duration in years, plus the annual interest rate. No compounding.',
  'Fee cases: blockchain fees of $1, $5 and $20 per transaction; other charges of 0.08%, 0.28% and 5.00% of the loan per application. Each is applied twice. Other charges cover moving between blockchains, swapping tokens, exchange commissions and converting to everyday money.',
  'Excludes collateral costs, liquidation costs and other unlisted expenses. Actual costs depend on the transaction path and market conditions.'
];
const LEGEND = [
  { key: 'interest', label: 'Interest' },
  { key: 'increase', label: 'Fees' }
];
const LOANS = [
  { fees: '$1 + 0.08%', fee: 0.09, interest: 3, name: 'Example 1:', sub: '$10,000 loan for 2 years', total: '3.09%' },
  { fees: '$5 + 0.28%', fee: 0.76, interest: 6, name: 'Example 2:', sub: '$5,000 loan for 1 year', total: '6.76%' },
  { fees: '$20 + 5%', fee: 28, interest: 15, name: 'Example 3:', sub: '$1,000 loan for 6 months', total: '43%' }
];
const FLOW = ['A small business|needs finance', 'Blockchain loan:|another option', 'It borrows stablecoins|(steady-value digital tokens)', 'Lenders deposit stablecoins in a pool|on an online lending platform', 'The business repays|with interest'];
const FLOW_NARROW = [...FLOW.slice(0, 3), 'Lenders deposit stablecoins in|a pool on an online platform', FLOW[4]];
const STRIPS = {
  7: ['2 × $20 fee|= 4% of $1\u00A0000', 'Other charges:|2 × 5% = 10%', 'Total fees:|14% of the loan'],
  8: ['14% of the loan|in 6 months', 'Per year:|28 points', 'Plus 15%|interest: 43%']
};
const STRIPS_NARROW = {
  7: ['2 × $20 fee|= 4% of loan', 'Other charges:|2 × 5% = 10%', 'Total fees:|14% of loan'],
  8: ['14% of loan|in 6 months', 'Per year:|28 points', 'Plus 15%|interest: 43%']
};
// Animation timings in ms. Content that leaves fades quickly; what replaces it waits for that, then enters.
const EXIT = 250;
const STAGGER = 150;
const GROW = 600;
const FLOW_SHOWN = [1, 2, 5];
// `state` is the animation state shown for each scroll step.
const STAGES = [
  {
    key: 'need',
    headline: 'Small businesses need finance',
    body: 'Small African businesses often struggle to get bank finance. Blockchain lending could offer another way, but the interest rate alone doesn’t show the full cost, and pledged assets can limit access.',
    state: 0
  },
  {
    key: 'option',
    headline: 'Blockchain loans offer another option',
    body: 'A blockchain is a shared digital record of transactions that’s very hard to alter. Blockchain lending runs on one: Lenders and borrowers deal through an online platform, not a bank.',
    state: 1
  },
  {
    key: 'pool',
    headline: 'Where does the money come from?',
    body: 'Lenders deposit stablecoins, digital tokens designed to hold a steady value, into a shared pool on the platform to earn returns. The business borrows from the pool, then repays with interest.',
    state: 2
  },
  {
    key: 'examples',
    headline: 'Three example loans',
    body: 'The report simulates three loans with different amounts, lengths and fees. Yearly interest of 3%, 6% and 15% is a scenario input: In lending pools, rates follow supply and demand, not the borrower.',
    state: 3
  },
  {
    key: 'charges',
    headline: 'What are the extra charges?',
    body: 'Fees cover processing transactions, moving between blockchains, swapping tokens, trading on an exchange and converting to everyday money. Some are fixed amounts, so they weigh most on small, short loans. Interest rates leave them out.',
    state: 4
  },
  {
    key: 'total',
    headline: 'Add the fees to the interest',
    body: 'With fees included, the yearly cost becomes 3.09%, 6.76% and 43%. Loans 1 and 2 barely change. Loan 3 jumps. The next slides show why.',
    state: 5
  },
  {
    key: 'cases',
    headline: 'Each loan assumes different fees',
    body: 'Each loan uses a different fee case: Low, base and high, informed by published fee schedules. Loan 1: $1 blockchain fee, 0.08% other charges. Loan 2: $5, 0.28%. Loan 3: $20, 5%.',
    state: 6
  },
  {
    key: 'fees',
    headline: 'Loan 3’s fees add up to 14%',
    body: 'Each fee is charged twice. Two $20 blockchain fees equal 4% of $1,000. The 5% of other charges, mostly for converting to everyday money, is charged twice: 10%. Together, 14%.',
    state: 7
  },
  {
    key: 'why',
    headline: 'Why loan 3 reaches 43%',
    body: 'Fees of 14% over six months equal 28 percentage points a year. Adding 15% interest gives 43%. Loan 3 is the smallest and shortest, so its fixed fees weigh most. The simulation excludes other costs, such as pledging extra assets.',
    state: 8
  },
  {
    key: 'closing',
    closing: true,
    headline: 'A low interest rate doesn’t make a blockchain loan cheap. Clear disclosure of every fee, and stronger financial literacy, would help borrowers compare the true cost.',
    state: 8
  }
];

const LoansChart = ({ step }) => {
  const [figureRef, w] = useFigureWidth();
  const state = STAGES[step].state;
  const narrow = w < 520;
  const fs = narrow ? 12 : 14;
  const margin = { left: 4, right: narrow ? 52 : 64 };
  const stripHeight = 54;
  const rowHeight = narrow ? 78 : 84;
  const top = 30;
  const flowBoxHeight = 40;
  const flowGap = 24;
  const flowWidth = Math.min(w - 40, 340);
  const barsEnd = top + (LOANS.length - 1) * rowHeight + (narrow ? 42 : 44) + 26;
  const stripY = barsEnd + 14;
  const height = Math.max(stripY + stripHeight, 4 + FLOW.length * (flowBoxHeight + flowGap));
  const x = value => margin.left + (value / 45) * (w - margin.left - margin.right);
  const flow = narrow ? FLOW_NARROW : FLOW;
  const showInterest = state >= 3;
  const showFees = state >= 5;
  const dimTop = state === 7 || state === 8;
  const stripInset = narrow ? 0 : 16;
  const strips = narrow ? STRIPS_NARROW : STRIPS;

  return (
    <FocusChartFrame className="loans_chart" figureRef={figureRef} legend={showInterest ? LEGEND : []} notes={NOTES} scope={SCOPE} source={SOURCE} state={state} title={TITLE}>
      <svg
        aria-label="Annualized borrowing costs of three illustrative stablecoin loans with different amounts, maturities and fees, percentage of loan principal per year, assumptions as of September 2026. Loan 1: interest 3%, with fees 3.09%. Loan 2: interest 6%, with fees 6.76%. Loan 3: interest 15%, with fees 43%."
        className={`focus_chart_plot loans_plot${narrow ? '' : ' wide'}`}
        height={height}
        role="img"
        viewBox={`0 0 ${w} ${height}`}
        width={w}
      >
        <g className={`loans_fade${showInterest ? ' visible' : ''}`} style={{ '--enter-delay': `${EXIT}ms` }}>
          {[0, 10, 20, 30, 40].map(tick => (
            <g key={tick}>
              <line className="loans_grid" x1={x(tick)} x2={x(tick)} y1={top} y2={barsEnd + 4} />
              <text className="grey" textAnchor={tick === 0 ? 'start' : 'middle'} x={x(tick)} y={top - 12}>
                {tick}%
              </text>
            </g>
          ))}
          <text className="grey" x={w - margin.right + 4} y={top - 12}>
            a year
          </text>
        </g>

        {Object.entries(strips).map(([key, items]) => (
          <g className={`loans_fade${state === Number(key) ? ' visible' : ''}`} key={key} style={{ '--enter-delay': `${EXIT}ms` }}>
            {items.map((text, index) => {
              const gap = key === '7' ? (narrow ? 18 : 28) : 4;
              const boxWidth = (w - 2 * stripInset - 2 * gap) / 3;
              const bx = stripInset + index * (boxWidth + gap);
              return (
                <g key={text}>
                  <rect className="loans_box" height={44} rx={4} width={boxWidth} x={bx} y={stripY} />
                  <Lines cx={bx + boxWidth / 2} cy={stripY + 22} fs={fs} text={text} />
                  {key === '7' && index > 0 && (
                    <text className="bold" style={{ fontSize: 22 }} textAnchor="middle" x={bx - gap / 2} y={stripY + 30}>
                      {index === 1 ? '+' : '='}
                    </text>
                  )}
                </g>
              );
            })}
          </g>
        ))}

        {flow.map((text, index) => {
          const y = 4 + index * (flowBoxHeight + flowGap);
          const shown = state <= 2 && index < FLOW_SHOWN[state];
          const firstNew = state >= 1 ? FLOW_SHOWN[state - 1] : 0;
          return (
            <g className={`loans_fade${shown ? ' visible' : ''}`} key={text} style={{ '--enter-delay': `${Math.max(0, index - firstNew) * STAGGER}ms` }}>
              <rect className={`loans_box${index === 1 ? ' highlight' : ''}`} height={flowBoxHeight} rx={4} width={flowWidth} x={(w - flowWidth) / 2} y={y} />
              <Lines className={`bold${index === 1 ? ' white' : ''}`} cx={w / 2} cy={y + flowBoxHeight / 2} fs={fs} text={text} />
              {index > 0 && (
                <text className="bold" textAnchor="middle" x={w / 2} y={y - 7}>
                  ↓
                </text>
              )}
            </g>
          );
        })}

        {LOANS.map((loan, index) => {
          const y0 = top + index * rowHeight;
          const barY = y0 + (narrow ? 42 : 44);
          const barHeight = 26;
          const dim = dimTop && index < 2;
          // Bars grow one after another, after the previous content has left.
          const rowDelay = EXIT + index * STAGGER;
          const feesDelay = index * STAGGER;
          const totalDelay = feesDelay + GROW;
          return (
            <g className={`loans_row${showInterest ? ' visible' : ''}`} key={loan.name} style={{ '--enter-delay': `${rowDelay}ms` }}>
              <g className={`loans_dim${dim ? ' dimmed' : ''}`}>
                <text className="bold" x={margin.left} y={y0 + 14}>
                  {loan.name}
                  <tspan dx={6}>{loan.sub}</tspan>
                </text>
                <text className={`grey loans_fee_case${state >= 6 ? ' visible' : ''}`} style={{ '--enter-delay': `${index * STAGGER}ms` }} x={margin.left} y={y0 + 32}>
                  Fees: {loan.fees} per transaction
                </text>
                <rect className={`loans_interest${showInterest ? ' visible' : ''}`} height={barHeight} style={{ '--enter-delay': `${rowDelay + 150}ms` }} width={x(loan.interest) - x(0)} x={x(0)} y={barY} />
                <rect className={`loans_fees${showFees ? ' visible' : ''}`} height={barHeight} style={{ '--enter-delay': `${feesDelay}ms` }} width={x(loan.interest + loan.fee) - x(loan.interest)} x={x(loan.interest)} y={barY} />
                <text className={`bold blue loans_value${showFees ? '' : ' visible'}`} style={{ '--enter-delay': `${rowDelay + GROW}ms` }} x={x(loan.interest) + 8} y={barY + barHeight / 2 + 5}>
                  {loan.interest}%
                </text>
                <text className={`bold blue loans_value${showFees ? ' visible' : ''}`} style={{ '--enter-delay': `${totalDelay}ms` }} x={x(loan.interest + loan.fee) + 8} y={barY + barHeight / 2 + 5}>
                  {loan.total}
                </text>
                {index === 2 && (
                  <text className={`bold dark loans_inner${showFees ? ' visible' : ''}`} style={{ '--enter-delay': `${totalDelay}ms` }} x={x(loan.interest) + 8} y={barY + barHeight / 2 + 4}>
                    {narrow ? '+28 points' : '+28 percentage points'}
                  </text>
                )}
              </g>
            </g>
          );
        })}
      </svg>
    </FocusChartFrame>
  );
};

const ChartFocusLoans = () => <FocusChartStory className="loans_focus_story" label={TITLE_TEXT} printStep={5} title={TITLE} meta={{ notes: NOTES, source: SOURCE }} renderChart={step => <LoansChart step={step} />} stages={STAGES} />;

export default ChartFocusLoans;
