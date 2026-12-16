import {test} from 'node:test';
import assert from 'node:assert/strict';
import {existsSync, readFileSync, readdirSync} from 'node:fs';
import {disciplines, services, packages, rates} from '../scripts/catalogue.js';
import {clients, projects} from '../scripts/portfolio.js';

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
  // /themes/ is a private, unlinked library page and should stay off the public graph.
  assert.deepEqual(
    [...seen].sort(),
    [...pages.keys()].filter(route => !route.startsWith('/themes')).sort()
  );
});

test('The homepage introduces the agency, clients, services and work before the process and engagement options', () => {
  const home = pages.get('/');
  const sections = [...home.matchAll(/<section\b[^>]* id="([^"]+)"/g)].map(match => match[1]);
  assert.deepEqual(sections, ['a-little-further', 'clients', 'services', 'portfolio', 'process', 'partnership', 'engagements']);
  const grid = home.split('class="discipline-grid"')[1].split('</section>')[0];
  assert.deepEqual([...grid.matchAll(/href="([^"]+)"/g)].map(match => match[1]),
    disciplines.map(d => '/services/#' + d.id));
  for (const route of ['/', '/about/']) {
    const steps = pages.get(route).split('class="step-list"')[1].split('</ol>')[0];
    assert.deepEqual([...steps.matchAll(/<h3>([^<]+)<\/h3>/g)].map(match => match[1]),
      ['Understand','Define','Create','Refine','Evolve'], route);
  }
});

test('Portfolio links, client logos and case study sequence are complete', () => {
  assert.equal(clients.length,14);
  assert.equal(new Set(clients.map(([slug])=>slug)).size,clients.length);
  const routes = projects.map(p => '/portfolio/'+p.slug+'/');
  assert.deepEqual(routes,['/portfolio/nvgtn/', '/portfolio/glass-warehouse/', '/portfolio/bench-brewing/']);
  for (const route of ['/', '/portfolio/']) {
    const html = pages.get(route);
    assert.deepEqual([...html.matchAll(/class="work-card reveal" href="([^"]+)"/g)].map(m=>m[1]),routes);
    const track = html.split('class="logo-track"')[1].split('</div>')[0];
    const lists = [...track.matchAll(/<ul(.*?)>(.*?)<\/ul>/g)];
    assert.equal(lists.length,2);
    assert.equal(lists[0][2],lists[1][2]);
    assert.match(lists[1][1],/aria-hidden="true"/);
    assert.deepEqual([...lists[0][2].matchAll(/alt="([^"]+)"/g)].map(m=>m[1]),clients.map(c=>c[1]));
    assert.match(html,/class="logo-toggle"/);
  }
  projects.forEach((p,i)=>{
    const html = pages.get(routes[i]);
    assert.ok(html.includes(p.scope));
    assert.ok(html.includes('href="'+p.url+'"'));
    assert.ok(html.includes('href="'+routes[(i+1)%routes.length]+'"'));
    assert.equal((html.match(/src="\/assets\/portfolio\//g)||[]).length,2);
  });
});

test('Every Kutello footer uses the supplied logo and links home', () => {
  for (const route of ['/', '/services/', '/pricing/', '/about/', '/contact/', '/portfolio/', ...projects.map(p=>'/portfolio/'+p.slug+'/'), ...services.map(s => '/services/' + s.id + '/')]) {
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
