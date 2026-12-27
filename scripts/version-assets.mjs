import { createHash } from 'node:crypto';
import { readFileSync, writeFileSync } from 'node:fs';

// Change the request URL only when the referenced CSS or JavaScript changes.
const html = readFileSync('index.html', 'utf8');
const versioned = html.replace(
  /(href|src)="(assets\/[^"?]+\.(?:css|js))(?:\?v=[a-f0-9]+)?"/g,
  (_, attribute, path) => {
    const version = createHash('sha256').update(readFileSync(path)).digest('hex').slice(0, 12);
    return `${attribute}="${path}?v=${version}"`;
  },
);

if (versioned !== html) writeFileSync('index.html', versioned);
