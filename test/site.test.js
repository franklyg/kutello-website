import {test} from 'node:test';
import assert from 'node:assert/strict';
import {existsSync, readFileSync, readdirSync} from 'node:fs';
import {disciplines, services, packages, rates} from '../scripts/catalogue.js';

// The static export mirrors the same routes inside public/.
const files = readdirSync('.', {recursive:true})
  .filter(file => /(^|\/)index\.html$/.test(file) && !/^(node_modules|public)\//.test(file));
const pages = new Map(files.map(file => ['/' + file.slice(0, -'index.html'.length), readFileSync(file, 'utf8')]));

test('Each page has a single main heading, a unique title and sharing metadata', () => {
  const titles = new Set();
  for (const [route, html] of pages) {
    assert.equal(html.match(/<h1\b/g)?.length, 1, route);
    assert.ok(html.includes('lang="en-CA"'), route);
    const title = html.match(/<title>(.+?)<\/title>/)?.[1];
    const description = html.match(/name="description" content="([^"]+)"/)?.[1];
    assert.ok(title && description && !titles.has(title), route);
    titles.add(title);
    assert.ok(html.includes('property="og:title" content="' + title + '"'), route);
    assert.ok(html.includes('property="og:description" content="' + description + '"'), route);
    for (const [img] of html.matchAll(/<img\b[^>]*>/g)) assert.match(img, /\balt="/, route);
  }
});

test('Internal links, fragments, assets and slide destinations resolve', () => {
  const seen = new Set(['/']);
  for (const from of seen) {
    const html = pages.get(from);
    for (const [, ref] of html.matchAll(/(?:href|src)="([^"]+)"/g)) {
      if (/^(data:|mailto:|https?:)/.test(ref)) continue;
      const {pathname, hash} = new URL(ref, 'https://site.invalid' + from);
      if (pages.has(pathname)) {
        seen.add(pathname);
        if (hash) assert.ok(pages.get(pathname).includes('id="' + hash.slice(1) + '"'), from + ' → ' + ref);
      } else {
        assert.ok(!pathname.endsWith('/') && existsSync('.'+pathname), from + ' → ' + ref);
      }
    }
  }
  assert.deepEqual([...seen].sort(), [...pages.keys()].sort());
});

test('The homepage introduces the agency, disciplines, process, partnership and engagement options in order', () => {
  const home = pages.get('/');
  const sections = [...home.matchAll(/<section\b[^>]* id="([^"]+)"/g)].map(match => match[1]);
  assert.deepEqual(sections, ['a-little-further', 'services', 'process', 'partnership', 'engagements']);
  const grid = home.split('class="discipline-grid"')[1].split('</section>')[0];
  assert.deepEqual([...grid.matchAll(/href="([^"]+)"/g)].map(match => match[1]),
    disciplines.map(d => '/services/#' + d.id));
  for (const route of ['/', '/about/']) {
    const steps = pages.get(route).split('class="step-list"')[1].split('</ol>')[0];
    assert.deepEqual([...steps.matchAll(/<h3>([^<]+)<\/h3>/g)].map(match => match[1]),
      ['Understand','Define','Create','Refine','Evolve'], route);
  }
});

test('Every Kutello footer uses the supplied logo and links home', () => {
  for (const route of ['/', '/services/', '/pricing/', '/about/', '/contact/', ...services.map(s => '/services/' + s.id + '/')]) {
    const html = pages.get(route);
    const footer = html.match(/<footer\b[\s\S]+?<\/footer>/)?.[0];
    assert.ok(footer?.includes('href="/" class="footer-wordmark"'), route);
    assert.ok(footer.includes('src="/assets/kutello.svg" alt="Kutello"'), route);
    assert.match(html, /href="\/agency\.css(?:\?v=[a-f0-9]+)?"/, route);
  }
});

test('All services are reachable from the correct discipline and listed for inquiries', () => {
  assert.equal(disciplines.length, 4);
  assert.equal(services.length, 8);
  const index = pages.get('/services/');
  for (const discipline of disciplines) {
    const group = services.filter(s => s.group === discipline.id);
    assert.ok(group.length);
    const section = index.split('<section id="' + discipline.id + '"')[1].split('</section>')[0];
    for (const service of group) {
      const route = '/services/' + service.id + '/';
      assert.ok(section.includes('href="' + route + '"'), route);
      assert.ok(pages.get('/contact/').includes('<option>' + service.name.replaceAll('&','&amp;') + '</option>'), route);
    }
  }
});

test('Published package and standalone rates agree on both pricing and detail pages', () => {
  assert.equal(packages.length, 7);
  assert.equal(rates.length, 9);
  for (const row of [...packages, ...rates]) {
    for (const route of ['/pricing/', '/services/' + row.id + '/']) {
      const html = pages.get(route);
      assert.ok(html.includes('Canadian dollars, excluding applicable taxes'), route);
      if (row.prices) {
        assert.equal(row.prices.length, 3);
        const label = route === '/pricing/' ? row.name + '</a></th>' : '<caption>' + row.name + '</caption>';
        const table = html.split(label)[1]?.split('</table>')[0];
        const cells = [...table.matchAll(/<td data-tier="([^"]+)">([^<]+)(?:<small>([^<]+)<\/small>)?<\/td>/g)];
        const expected = ['Basic','Advanced','Premium'].map((tier,i) => [tier,row.prices[i],row.details?.[i]]);
        assert.deepEqual(cells.slice(0,3).map(match=>match.slice(1)),expected,route + ' ' + row.name);
        if (route !== '/pricing/' && row.comparison) {
          const scope = html.split(row.name + ' package inclusions</caption>')[1].split('</table>')[0];
          for (const [label,...values] of row.comparison) {
            assert.equal(values.length, 3);
            const detail = scope.split(label + '</th>')[1].split('</tr>')[0];
            assert.deepEqual([...detail.matchAll(/<td data-tier="[^"]+">([^<]+)/g)].map(m=>m[1]),values);
          }
        }
        if (row.terms && (route !== '/pricing/' || ['paid-media','video-production'].includes(row.id))) {
          assert.ok(html.includes(row.terms), route);
        }
      } else {
        assert.ok(html.includes(row.name + (route === '/pricing/' ? '</a>' : '') + '</th><td>' + row.price + '</td>'),route + ' ' + row.name);
      }
    }
  }
});
