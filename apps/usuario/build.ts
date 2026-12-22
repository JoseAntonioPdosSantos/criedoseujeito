// Builds the customer's page into the folder Go embeds. File names carry a
// hash of the content, so they can be cached for good.
import {createHash} from 'node:crypto';
import {mkdirSync, readFileSync, rmSync, writeFileSync} from 'node:fs';

const out = '../../backend/internal/web/assets/app';
const hash = (content: Buffer | string) => createHash('sha256').update(content).digest('hex').slice(0, 10);
rmSync(out, {recursive: true, force: true});
mkdirSync(out, {recursive: true});

const result = await Bun.build({
  entrypoints: ['src/main.ts'], outdir: out, target: 'browser', format: 'esm', minify: true, splitting: true,
  naming: {entry: '[name]-[hash].[ext]', chunk: 'chunk-[hash].[ext]'},
});
if (!result.success) {
  for (const message of result.logs) console.error(message);
  process.exit(1);
}
const entry = result.outputs.find(o => o.kind === 'entry-point')!.path.split('/').pop()!;

// The colours and the font come from the shared tokens (assets/marca.css).
const css = readFileSync('../../backend/internal/web/assets/marca.css', 'utf8') + readFileSync('src/styles.css', 'utf8');
const cssFile = `styles-${hash(css)}.css`;
writeFileSync(`${out}/${cssFile}`, css);

writeFileSync(`${out}/index.html`, readFileSync('src/index.html', 'utf8').replace('{{css}}', cssFile).replace('{{js}}', entry));
writeFileSync(`${out}/LICENSES.txt`,
  `three.js\n${readFileSync('node_modules/three/LICENSE', 'utf8')}\nPlus Jakarta Sans: SIL Open Font License 1.1\n`);
for (const o of result.outputs) console.log(o.path.split('/').pop(), `${(o.size / 1024).toFixed(0)} KB`);
