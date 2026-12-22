// Takes one picture of each 3D drawing, for the lists of the panel and the menu:
// node drawings.mjs   (needs bun and Google Chrome)
import {execFileSync} from 'node:child_process';
import {mkdirSync, mkdtempSync, readFileSync, rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {chromium} from '@playwright/test';

const out = '../../backend/internal/web/assets/desenhos', tmp = mkdtempSync(join(tmpdir(), 'desenhos-'));
mkdirSync(out, {recursive: true});
execFileSync('bun', ['build', 'src/render/pictures.ts', '--outfile', join(tmp, 'p.js'), '--target', 'browser'], {stdio: 'inherit'});
const browser = await chromium.launch({channel: 'chrome', args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader']});
const page = await browser.newPage({viewport: {width: 240, height: 240}});
await page.setContent('<body style="margin:0;background:transparent"><canvas style="width:240px;height:240px;display:block"></canvas></body>');
await page.addScriptTag({content: readFileSync(join(tmp, 'p.js'), 'utf8')});
for (const name of await page.evaluate(() => window.FAMILIES)) {
  await page.evaluate(n => window.picture(n), name);
  await page.waitForTimeout(900);
  await page.locator('canvas').screenshot({path: `${out}/${name}.png`, omitBackground: true});
}
await browser.close();
rmSync(tmp, {recursive: true, force: true});
