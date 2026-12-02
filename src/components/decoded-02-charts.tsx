import { chartData, optionScenario, type ChartName } from '@/content/decoded-02';
import styles from './decoded-02.module.css';

const number = (value: number) => value.toLocaleString('en-GB');

function Bars({ rows, max, unit }: { rows: readonly { label: string; value: number }[]; max: number; unit: string }) {
  return <div className={styles.bars}>{rows.map((row, i) => <div className={styles.barRow} key={row.label}>
    <div className={styles.barHeading}><span>{row.label}</span><strong>{number(row.value)} {unit}</strong></div>
    <div className={styles.barTrack} aria-hidden="true"><span style={{ width: `${row.value / max * 100}%` }} className={i === 0 ? styles.redBar : undefined} /></div>
  </div>)}<small>Scale: 0–{number(max)} {unit}</small></div>;
}

export function Decoded02Chart({ name, id }: { name: ChartName; id: string }) {
  switch (name) {
    case 'DecisionProcess':
      return <div className={styles.process}><ol>{chartData.process.map(item => <li key={item.label}><strong>{item.label}</strong><span>{item.detail}</span></li>)}</ol><p>↶ Use observed results to update assumptions and priorities</p></div>;
    case 'BarPair':
      return <Bars rows={chartData.dakar} max={100} unit="minutes" />;
    case 'LeakageBars':
      return <div><p className={styles.chartTitle}>Leakage as a share of distribution input</p><Bars rows={chartData.leakage} max={25} unit="%" /></div>;
    case 'SmallMultiples':
      return <div className={styles.multiples}>{chartData.readings.map(item => <div key={item.label}><p className={styles.chartTitle}>{item.label}</p><Bars rows={[{ label: 'June 2025 observed', value: item.actual }, { label: 'Closing target', value: item.target }]} max={item.max} unit={item.unit} /></div>)}</div>;
    case 'NpvLine': {
      const y = (value: number) => 210 - (value + 150000) / 250000 * 170;
      const x = (hours: number) => 100 + (hours - 12) / 12 * 420;
      return <div className={styles.lineChart} tabIndex={0} role="region" aria-label="Illustrative NPV chart, scroll horizontally on small screens">
        <svg viewBox="0 0 650 300" role="img" aria-labelledby={`${id}-title ${id}-description`}>
          <title id={`${id}-title`}>Illustrative economic NPV sensitivity</title>
          <desc id={`${id}-description`}>12 hours avoided: −USD 134,960. 18 hours: −USD 24,082. 24 hours: +USD 86,796. Break-even: 19.30 hours. Other annual benefits remain USD 75,000.</desc>
          <text x="30" y="24">Economic NPV (USD)</text>
          <path d={`M100 45V210H550 M100 ${y(0)}H550`} fill="none" stroke="#0d3251" />
          <text x="70" y={y(0)+5}>0</text>
          <polyline points={chartData.npv.map(point => `${x(point.hours)},${y(point.value)}`).join(' ')} fill="none" stroke="#991923" strokeWidth="3" />
          {chartData.npv.map(point => <g key={point.hours}><circle cx={x(point.hours)} cy={y(point.value)} r="5" fill="#991923" /><text x={x(point.hours)} y={y(point.value)-16} textAnchor="middle">{point.value > 0 ? '+' : '−'}{number(Math.abs(point.value))}</text><text x={x(point.hours)} y="238" textAnchor="middle">{point.hours}</text></g>)}
          <text x="325" y="275" textAnchor="middle">Annual delay hours avoided per affected user</text>
        </svg>
      </div>;
    }
    case 'OptionsBars':
      return <div className={styles.bars}><p className={styles.chartTitle}>Illustrative economic NPV · USD</p>{optionScenario.map(option => <div key={option.name} className={styles.barRow}><div className={styles.barHeading}><span>{option.name}</span><strong>{option.npv > 0 ? '+' : '−'}{number(Math.abs(option.npv))}</strong></div><div className={styles.signedTrack} aria-hidden="true"><span style={{ left: option.npv < 0 ? `${50 - Math.abs(option.npv) / 300000 * 50}%` : '50%', width: `${Math.abs(option.npv) / 300000 * 50}%`, background: option.npv < 0 ? '#991923' : '#0d3251' }} /></div></div>)}<div className={styles.axis}><span>−300,000</span><span>0</span><span>+300,000</span></div></div>;
    case 'DidMini':
      return <div className={styles.multiples}><Bars rows={[{ label: 'Treated · before', value: 12 }, { label: 'Treated · after', value: 7.5 }]} max={12} unit="hours" /><Bars rows={[{ label: 'Comparison · before', value: 11 }, { label: 'Comparison · after', value: 9.5 }]} max={12} unit="hours" /><p className={styles.result}>Illustrative treatment difference: <strong>−3.0 hours per event</strong></p></div>;
    case 'DisruptionFlow':
      return <div className={styles.process}><ol><li><strong>1,800 trips × 20 min</strong><span>600 delay hours</span></li><li><strong>600 trips × 35 min</strong><span>350 delay hours</span></li><li><strong>2,400 completed trips</strong><span>950 delay hours · 23.75 min mean</span></li><li><strong>250 isolated trips</strong><span>No viable path · reported separately</span></li></ol></div>;
  }
}
