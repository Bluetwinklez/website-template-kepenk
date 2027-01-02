'use strict';

const { test } = require('node:test');
const assert = require('node:assert/strict');
const { execFileSync } = require('node:child_process');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');

test('the legacy generator never overwrites the Firebase hosting tree', () => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'kepenk-preview-test-'));
  try {
    const write = (file, data) => fs.writeFileSync(path.join(root, file), data);
    for (const dir of ['templates', 'public/css']) fs.mkdirSync(path.join(root, dir), { recursive: true });
    write('constants.json', JSON.stringify({ whatsappMessage: 'example', regions: [{ slug: 'sample', name: 'Örnek' }] }));
    write('templates/index.html', '<html>{{regionChips}}</html>');
    write('templates/region.html', '<html>{{regionName}}</html>');
    write('style.css', '/* preview styles */');
    write('script.js', '// preview script');
    write('public/index.html', 'deployed home fixture');
    write('public/ek-panel.html', 'admin panel fixture');
    write('public/css/style.css', 'deployed CSS fixture');
    fs.copyFileSync(path.join(__dirname, '..', 'generate.js'), path.join(root, 'generate.js'));

    execFileSync(process.execPath, [path.join(root, 'generate.js')]);
    assert.equal(fs.readFileSync(path.join(root, 'public/index.html'), 'utf8'), 'deployed home fixture');
    assert.equal(fs.readFileSync(path.join(root, 'public/ek-panel.html'), 'utf8'), 'admin panel fixture');
    assert.equal(fs.readFileSync(path.join(root, 'public/css/style.css'), 'utf8'), 'deployed CSS fixture');
    let previews = fs.readdirSync(root).filter(name => name.startsWith('legacy-preview-'));
    assert.equal(previews.length, 1);
    assert.match(fs.readFileSync(path.join(root, previews[0], 'bolgeler/sample.html'), 'utf8'), /Örnek/);
    assert.ok(fs.existsSync(path.join(root, previews[0], 'script.js')));
    execFileSync(process.execPath, [path.join(root, 'generate.js')]);
    previews = fs.readdirSync(root).filter(name => name.startsWith('legacy-preview-'));
    assert.equal(previews.length, 2);
  } finally {
    fs.rmSync(root, { recursive: true, force: true });
  }
});
