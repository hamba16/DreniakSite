import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import { mkdir } from 'node:fs/promises';

const route = '/asset-management/insights/infrastructure-intelligence-reliable-services';

test('Issue 02 renders both layers, complete semantics, sources and metadata', async ({page, request}) => {
  expect((await page.goto(route))?.status()).toBe(200);
  await expect(page.locator('h1')).toHaveText('Infrastructure intelligence');
  for (const id of ['quick-read','your-decision','research-paper','sources']) await expect(page.locator(`#${id}`)).toHaveCount(1);
  await expect(page.locator('table')).toHaveCount(17);
  for (const table of await page.locator('table').all()) {
    await expect(table.locator('caption')).toHaveCount(1);
    expect(await table.locator('th[scope="col"]').count()).toBeGreaterThan(0);
  }
  await expect(page.locator('[data-chart]')).toHaveCount(13);
  for (const figure of await page.locator('[data-chart]').all()) await expect(figure.locator('figcaption')).not.toBeEmpty();
  for (const figure of await page.locator('[data-scenario]').all()) await expect(figure).toContainText(/Illustrative|scenario/);
  for (const link of await page.locator('article a[href^="#"]').all()) {
    const href = await link.getAttribute('href');
    await expect(page.locator(href!)).toHaveCount(1);
  }
  await expect(page.locator('#sources li')).toHaveCount(6);
  const text = await page.locator('article').innerText();
  expect(text).not.toMatch(/DRENIAK DECODED\s*\/|DRENIAK LIMITED\s*\/|\{\{|\uFFFD/);
  const levels = await page.locator('article h1,article h2,article h3').evaluateAll(nodes=>nodes.map(n=>Number(n.tagName.slice(1))));
  expect(levels.filter((n,i)=>i>0 && n>levels[i-1]+1)).toEqual([]);
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', new RegExp(route+'$'));
  await expect(page.locator('meta[property="og:image"]')).toHaveAttribute('content', /infrastructure-intelligence-og.jpg$/);
  await expect(page.locator('meta[name="twitter:card"]')).toHaveAttribute('content','summary_large_image');
  const data = (await page.locator('script[type="application/ld+json"]').allTextContents()).map(t=>JSON.parse(t)).find(d=>d['@type']==='Article');
  expect(data).toMatchObject({ datePublished:'2026-11-30', author:{name:'Dreniak Limited'}, publisher:{name:'Dreniak Limited'} });
  expect(await (await request.get('/sitemap.xml')).text()).toContain(route);
});

test('all three choices open on direct hash, hashchange and keyboard', async ({page}) => {
  for (const letter of ['a','b','c']) {
    await page.goto(`${route}#if-you-chose-${letter}`);
    const choice = page.locator(`#if-you-chose-${letter}`);
    await expect(choice).toHaveAttribute('open','');
    await choice.locator('summary').focus();
    await page.keyboard.press('Enter');
    await expect(choice).not.toHaveAttribute('open','');
    await page.evaluate(()=>{location.hash='quick-read';});
    await page.evaluate(id=>{location.hash=id;},`if-you-chose-${letter}`);
    await expect(choice).toHaveAttribute('open','');
  }
});

test('Issue 02 leads both Insights listings and retains Issue 01', async ({page}) => {
  for (const division of ['engineering','asset-management']) {
    await page.goto(`/${division}/insights`);
    const first=page.locator('article.insight-card').first();
    await expect(first).toContainText('Infrastructure intelligence');
    await expect(first.locator('a').first()).toHaveAttribute('href',route);
    if(division==='asset-management') await expect(page.locator('article.insight-card').nth(1)).toContainText('After the connection');
  }
});

test('Issue 02 fits target widths with accessible figures and stable imagery', async ({page}, info) => {
  test.setTimeout(120000);
  await page.emulateMedia({reducedMotion:'reduce'});
  await mkdir('doc/decoded-02/evidence',{recursive:true});
  for(const width of [360,768,1280]) {
    await page.setViewportSize({width,height:900});
    await page.goto(route);
    await page.evaluate(()=>document.fonts.ready);
    expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1)).toBe(true);
    const result=await new AxeBuilder({page}).include('main').withTags(['wcag2a','wcag2aa','wcag21aa','wcag22aa']).analyze();
    expect(result.violations).toEqual([]);
    if(info.project.name==='desktop') await page.screenshot({path:`doc/decoded-02/evidence/article-${width}.png`});
  }
});

test('weekly text and native choices remain readable without JavaScript', async ({browser}) => {
  const context=await browser.newContext({javaScriptEnabled:false});
  const page=await context.newPage();
  await page.goto(`${process.env.TEST_BASE_URL || 'http://localhost:3000'}${route}`);
  await expect(page.locator('#research-paper')).toContainText('11 | Implementation, limitations and sources');
  await page.locator('#if-you-chose-c summary').click();
  await expect(page.locator('#if-you-chose-c')).toHaveAttribute('open','');
  await expect(page.locator('#if-you-chose-c')).toContainText('unacceptable risk');
  await context.close();
});

test('signup retains Issue 02 attribution through the existing form request', async ({page}) => {
  let body: Record<string,unknown> | undefined;
  await page.route('**/api/newsletter',async route=>{
    body=route.request().postDataJSON();
    await route.fulfill({status:503,contentType:'application/json',body:JSON.stringify({error:'Local verification: signup unavailable.'})});
  });
  await page.goto(route);
  const form=page.locator('form').filter({has:page.locator('input[name="source"][value="insights-infrastructure-intelligence"]')});
  await form.locator('input[type="email"]').fill('decoded-check@example.com');
  const checkbox=form.locator('input[type="checkbox"]');
  if(await checkbox.count()) await checkbox.check();
  await form.getByRole('button', {name:'Subscribe to newsletter'}).click();
  await expect.poll(()=>body?.source).toBe('insights-infrastructure-intelligence');
});
