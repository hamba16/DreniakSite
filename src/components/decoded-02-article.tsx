import Image from 'next/image';
import Link from 'next/link';
import { Newsletter } from './forms';
import { Breadcrumb } from './shared';
import { DecodedChoiceAnchor } from './decoded-choice-anchor';
import { Decoded02Chart } from './decoded-02-charts';
import { decoded02, decoded02Labels as labels, weeklyBlocks, researchBlocks, decoded02Sources, decisionExplanations, optionScenario, type ArticleBlock } from '@/content/decoded-02';
import styles from './decoded-article.module.css';
import issue from './decoded-02.module.css';

function RichText({ text, id }: { text: string; id: string }) {
  return text.split(/(\[\d\])/g).map((part, index) => /^\[\d\]$/.test(part)
    ? <sup className={styles.citation} id={`${id}-cite-${index}`} key={index}><a href={`#source-${part[1]}`} aria-label={`Source ${part[1]}`}>{part}</a></sup>
    : part);
}

const serviceLinks: Record<string, string> = {
  'Asset Intelligence & Strategy': '/asset-management/services#service-0',
  'Lifecycle Engineering': '/asset-management/services#service-1',
  'Capital Planning & Investment': '/asset-management/services#service-2',
  'Digital Asset Management': '/asset-management/services#service-3',
  'Risk & Resilience': '/asset-management/services#service-4',
  'Infrastructure & Economic Strategy': '/asset-management/services#service-5',
  'Link condition, incident history and customer exposure. Compare repair, renewal and expansion.': '/asset-management/services#service-2',
  'Test usable capacity, demand timing, service constraints and operating costs.': '/asset-management/services#service-5',
  'Agree a baseline and review results after delivery.': '/asset-management/services#service-0',
};

function DataTable({ caption, headers, rows, services = false, id }: { caption: string; headers: readonly string[]; rows: readonly (readonly string[])[]; services?: boolean; id: string }) {
  return <div className={styles.tableScroller} role="region" aria-label={caption} tabIndex={0}>
    <table className={`${styles.dataTable} ${issue.table}`}>
      <caption>{caption}</caption>
      <thead><tr>{headers.map((header, i) => <th scope="col" key={i}>{header}</th>)}</tr></thead>
      <tbody>{rows.map((row, r) => <tr key={r}>{row.map((cell, c) => <td key={c}>{services && serviceLinks[cell]
        ? <Link href={serviceLinks[cell]}>{cell}</Link>
        : <RichText text={cell} id={`${id}-r${r}c${c}`} />}</td>)}</tr>)}</tbody>
    </table>
  </div>;
}

function SeriesLabel() {
  return <span className={styles.seriesIdentity} aria-label="Dreniak Decoded"><strong>Dreniak Limited</strong><Image src="/brand/decoded/wordmark.svg" alt="Decoded" width={126} height={28} /></span>;
}

export function Decoded02Card() {
  return <article className={`insight-card ${styles.featuredCard}`}>
    <Link href={decoded02.path} className={styles.cardImage} aria-label={`Read ${decoded02.title}`}><Image src={decoded02.thumbnail} alt={decoded02.imageAlt} width={640} height={360} sizes="(max-width: 760px) 100vw, 480px" /><span className={styles.thumbnailCaption}>Illustration</span></Link>
    <div className={styles.cardCopy}><SeriesLabel /><span className="eyebrow">{labels.issue} · {decoded02.date}</span><h2><Link href={decoded02.path}>{decoded02.title}</Link></h2><p>{decoded02.excerpt}</p><p>Engineering · Asset Management</p></div>
  </article>;
}

function YourDecision() {
  if (!decoded02.showDecision) return null;
  return <section id="your-decision" className={styles.section}>
    <h2>Your decision</h2><p className={issue.scenarioLabel}>Illustrative scenario</p>
    <p>An illustrative scenario: you can fund one of three options to cut flood delay on a corridor serving 160 businesses and 1,200 households. All three are modelled over eight years at a 12% discount rate.</p>
    <DataTable id="decision-options" caption="Illustrative options · USD; annual hours saved, benefits and operating costs" headers={optionScenario.map(o => o.name)} rows={[
      optionScenario.map(o => `USD ${o.upfront.toLocaleString('en-GB')} upfront`),
      optionScenario.map(o => `${o.hours} hours saved per affected user annually`),
      optionScenario.map(o => `USD ${o.benefits.toLocaleString('en-GB')} other benefits per year`),
      optionScenario.map(o => `USD ${o.operating.toLocaleString('en-GB')} operating cost per year`),
    ]} />
    <div className={styles.choices}>{optionScenario.map((option, i) => <details key={option.name} id={`if-you-chose-${'abc'[i]}`} className={styles.choice}>
      <summary><strong>{'ABC'[i]} / {option.name}</strong></summary>
      {i === 0 && <p>{decisionExplanations[0][0]}</p>}
      <p>Illustrative economic NPV: {option.npv > 0 ? '+' : '−'}USD {Math.abs(option.npv).toLocaleString('en-GB')}</p>
      {decisionExplanations[i].slice(i === 0 ? 1 : 0).map(text => <p key={text}>{text}</p>)}
    </details>)}</div>
    <figure id="weekly-options" className={issue.chart} data-chart="OptionsBars" data-scenario="true"><Decoded02Chart name="OptionsBars" id="weekly-options" /><figcaption>Figure 6. Economic NPV for the alternative measures. All values are scenario outputs.</figcaption></figure>
  </section>;
}

const modelCharts = new Set(['NpvLine', 'OptionsBars', 'DidMini', 'DisruptionFlow']);

function Blocks({ blocks, prefix }: { blocks: ArticleBlock[]; prefix: string }) {
  return blocks.map((block, index) => {
    const id = `${prefix}-${index}`;
    switch (block.type) {
      case 'paragraph': return <p key={id}><RichText text={block.text} id={id} /></p>;
      case 'heading': {
        const Heading = block.level === 3 ? 'h3' : 'h2';
        const text = block.text === 'The question for this week' ? labels.question : block.text === 'This week’s discussion' ? labels.discussion : block.text;
        return <Heading className={issue.anchor} key={id} id={block.text === 'Where Dreniak comes in' ? 'how-we-work' : id}>{text}</Heading>;
      }
      case 'label': return <p key={id} className={issue.scenarioLabel}>{block.text}</p>;
      case 'table': return <DataTable key={id} {...block} id={id} />;
      case 'chart': return <figure key={id} id={id} className={issue.chart} data-chart={block.name} data-scenario={modelCharts.has(block.name) || undefined}>
        {modelCharts.has(block.name) && <p className={issue.scenarioLabel}>Illustrative scenario</p>}
        <Decoded02Chart name={block.name} id={id} /><figcaption><RichText text={block.caption} id={id} /></figcaption>
      </figure>;
      case 'decision': return <YourDecision key={id} />;
      case 'contact': return <p key={id}><Link className={styles.primaryLink} href={decoded02.contact}>Talk to Dreniak about an asset intelligence review</Link></p>;
      case 'researchLink': return <p key={id}><a href="#research-paper">Read the research paper ↓</a></p>;
    }
  });
}

function sourceBacklinks(source: number) {
  return [['weekly', weeklyBlocks], ['research', researchBlocks]].flatMap(([prefix, items]) => (items as ArticleBlock[]).flatMap((block, i) => {
    const text = 'text' in block ? block.text : 'caption' in block ? block.caption : '';
    return text.split(/(\[\d\])/g).flatMap((part, n) => part === `[${source}]` ? [`${prefix}-${i}-cite-${n}`] : []);
  }));
}

export function Decoded02Article() {
  return <main id="main" className={`page-container ${styles.page}`}><Breadcrumb division="asset-management" label="Insights" />
    <article className={styles.article}>
      <header className={styles.articleHeader}><div className={styles.seriesLine}><SeriesLabel /><span className={styles.issueLine}>Dreniak Decoded · {labels.issue} · {decoded02.date}</span></div>
        <h1>{decoded02.title}</h1><p className={styles.standfirst}>{decoded02.standfirst}</p><p className={styles.secondaryStandfirst}>{decoded02.subtitle}</p>
        <figure className={styles.heroFigure}><Image src={decoded02.image} alt={decoded02.imageAlt} width={1600} height={900} loading="eager" fetchPriority="high" className={styles.heroImage} sizes="(max-width: 760px) 100vw, 680px" /><figcaption>Illustration</figcaption></figure>
      </header>
      <nav className={styles.contents} aria-label="In this article"><details><summary>On this page</summary><ul>
        <li><a href="#quick-read">Quick read</a></li>{decoded02.showDecision && <li><a href="#your-decision">Your decision</a></li>}<li><a href="#how-we-work">Where Dreniak comes in</a></li><li><a href="#research-paper">Research paper</a></li><li><a href="#sources">Sources</a></li>
      </ul></details></nav>
      <p className={styles.partLabel}>Part one · {labels.edition}</p><section id="quick-read" className={styles.section}><h2>Quick read</h2><Blocks blocks={weeklyBlocks} prefix="weekly" /></section>
      <p className={styles.partLabel}>Part two</p><section id="research-paper" className={styles.researchSection}>
        <p>Want the evidence behind this? The full research paper follows.</p>
        <header className={issue.plate}><Image src="/brand/logo-light.svg" alt="Dreniak Limited" width={300} height={56} /><h2>Infrastructure intelligence and growth</h2><p>{decoded02.subtitle}</p><p>Research paper | Dreniak Limited | 30 November 2026</p></header>
        <Blocks blocks={researchBlocks} prefix="research" />
      </section>
      <section id="sources" className={`${styles.section} ${styles.sources}`}><h2>Sources</h2><ol>{decoded02Sources.map(source => <li id={`source-${source.id}`} key={source.id}><a href={source.url} target="_blank" rel="noopener noreferrer">{source.text}</a><span> </span><span className={styles.sourceBacklinks}>{sourceBacklinks(source.id).map((id, i) => <a key={id} href={`#${id}`} aria-label={`Back to source ${source.id} citation ${i+1}`}>↩{i+1}</a>)}</span></li>)}</ol></section>
      <section className={`${styles.section} ${styles.newsletter}`}><h2>Keep the conversation going</h2><Newsletter source={decoded02.signupSource} description="Get Dreniak Decoded in your inbox, once a month." /></section>
      <nav className={styles.nextInSeries} aria-label="Dreniak Decoded series"><Link href="/asset-management/insights/after-the-connection-africa-electricity">Previously: Issue 01 — After the connection</Link></nav>
    </article><DecodedChoiceAnchor />
  </main>;
}
