import { readFileSync, readdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import ts from 'typescript';
import { propertyTypes } from '../../backend/lib/property-types.ts';

const root = fileURLToPath(new URL('../', import.meta.url));
const origin = process.env.WEBSITE_URL || 'http://localhost:3000';
const response = await fetch(new URL('/api/properties', origin), { signal: AbortSignal.timeout(15000) });
if (!response.ok) throw new Error('The website API must be running before checking refresh routes.');
const properties = await response.json();
const seo = ts.createSourceFile('seo.ts', readFileSync(path.join(root, 'lib/seo.ts'), 'utf8'), ts.ScriptTarget.Latest, true);
const areas = [];
for (const statement of seo.statements) {
  if (!ts.isVariableStatement(statement)) continue;
  for (const variable of statement.declarationList.declarations) {
    if (variable.name.getText(seo) !== 'areaPages') continue;
    const object = ts.isAsExpression(variable.initializer) ? variable.initializer.expression : variable.initializer;
    if (object && ts.isObjectLiteralExpression(object)) for (const property of object.properties) areas.push(property.name.text);
  }
}
const patterns = [];
function pages(directory) {
  for (const entry of readdirSync(directory, { withFileTypes: true })) {
    const filename = path.join(directory, entry.name);
    if (entry.isDirectory()) pages(filename);
    else if (entry.name === 'page.tsx') patterns.push('/' + path.relative(path.join(root, 'app'), directory).split(path.sep).filter(Boolean).join('/'));
  }
}
pages(path.join(root, 'app'));
const routes = patterns.flatMap(pattern => pattern.includes('[id]') ? properties.map(property => pattern.replace('[id]', encodeURIComponent(property.id))) : pattern.includes('[area]') ? areas.map(area => pattern.replace('[area]', area)) : pattern.includes('[type]') ? Object.keys(propertyTypes).map(type => pattern.replace('[type]', type)) : [pattern]);
const failures = [];
for (let index = 0; index < routes.length; index += 4) {
  await Promise.all(routes.slice(index, index + 4).map(async route => {
    for (const refresh of [false, true]) {
      const url = new URL(route, origin);
      if (refresh) url.searchParams.set('refresh-check', '1');
      try {
        const result = await fetch(url, { cache: 'no-store', headers: { 'Cache-Control': 'no-cache' }, signal: AbortSignal.timeout(25000) });
        const html = await result.text();
        const notFound = html.includes('This address could not be found.</h1>');
        if (result.status !== 200 || notFound) failures.push(`${url.pathname}${url.search}: HTTP ${result.status}${notFound ? ', not-found view rendered' : ''}`);
      } catch { failures.push(`${url.pathname}: request failed`); }
    }
  }));
}
console.log(`Checked ${routes.length} existing page URLs with ${routes.length * 2} direct-load/refresh requests.`);
if (failures.length) { failures.forEach(failure => console.error(failure)); process.exitCode = 1; }
else console.log('All pages return HTTP 200 and no not-found view.');
