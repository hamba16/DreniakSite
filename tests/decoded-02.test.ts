import assert from 'node:assert/strict';
import { test } from 'node:test';
import { readFileSync } from 'node:fs';
import { weeklyBlocks, researchBlocks, decoded02Sources, optionScenario, chartData } from '../src/content/decoded-02';

test('Issue 02 preserves all research sections and the requested weekly order', () => {
  assert.deepEqual(researchBlocks.filter(b => b.type === 'heading' && /^\d+ \|/.test(b.text)).map(b => b.type === 'heading' ? Number(b.text.split(' |')[0]) : 0), Array.from({length:11}, (_,i) => i+1));
  const headings = weeklyBlocks.filter(b => b.type === 'heading').map(b => b.type === 'heading' ? b.text : '');
  assert.ok(headings.indexOf('Three readings from Dakar') < headings.indexOf('Who gains when a corridor works?'));
  assert.ok(headings.indexOf('The budget implication') < headings.indexOf('Where Dreniak comes in'));
  assert.equal([...weeklyBlocks, ...researchBlocks].filter(b => b.type === 'table').length, 16);
  for (const block of [...weeklyBlocks, ...researchBlocks]) {
    if (block.type === 'table') for (const row of block.rows) assert.equal(row.length, block.headers.length);
  }
});

test('Issue 02 citations use only the six extracted PDF annotations', () => {
  const annotations = JSON.parse(readFileSync('doc/decoded-02/links.json', 'utf8')) as {uri:string}[];
  assert.equal(decoded02Sources.length, 6);
  for (const source of decoded02Sources) assert.ok(annotations.some(a => a.uri === source.url));
  const content = JSON.stringify([weeklyBlocks, researchBlocks]);
  for (const match of content.matchAll(/\[(\d+)\]/g)) assert.ok(decoded02Sources.some(s => s.id === Number(match[1])));
  for (const forbidden of ['DRENIAK DECODED /', 'DRENIAK LIMITED /', '\uFFFD', '{{']) assert.equal(content.includes(forbidden), false);
});

test('Illustrative charts reconcile to the client model and distinguish observed data', () => {
  const annuity = (1 - Math.pow(1.12, -8)) / .12;
  for (const option of optionScenario) {
    const annual = option.hours * (160 * 12 + 1200 * 1.5) + option.benefits - option.operating;
    assert.ok(Math.abs(-option.upfront + annual * annuity - option.npv) < 1);
  }
  for (const point of chartData.npv) assert.ok(Math.abs(-620000 + (point.hours * 3720 + 75000 - 22000) * annuity - point.value) < 1);
  assert.deepEqual(chartData.dakar.map(v => v.value), [95,45]);
  assert.deepEqual(chartData.readings.map(v => [v.actual,v.target]), [[66,80],[60,100],[45,45]]);
  assert.equal((1800*20 + 600*35)/60,950);
  assert.equal((7.5-12)-(9.5-11),-3);
});
