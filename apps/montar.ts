// Puts each front, and what more than one of them uses, into the folder Go embeds. The copies are
// generated and versioned, so `go build` needs no front tooling; edit the sources, never the copies.
import {Glob} from 'bun';
import {cpSync, mkdirSync, rmSync} from 'node:fs';
import {join} from 'node:path';

const root = join(import.meta.dir, '..');
const out = join(root, 'backend/internal/web/assets');

// Folder served by Go → where it comes from.
const folders: Record<string, string[]> = {
  usuario: ['apps/usuario/telas'],
  loja: ['apps/loja'],
  painel: ['apps/painel'],
  admin: ['apps/admin'],
  comum: ['packages/marca', 'packages/comum'],
};

// All of it goes first, so a file removed from a source does not linger.
rmSync(out, {recursive: true, force: true});
// Where each file of each folder came from.
const from = new Map<string, string>();
for (const [folder, sources] of Object.entries(folders)) {
  mkdirSync(join(out, folder), {recursive: true});
  for (const source of sources) {
    for (const file of new Glob('**/*').scanSync({cwd: join(root, source)})) {
      const key = `${folder}/${file}`;
      if (from.has(key)) throw new Error(`${file} está em ${from.get(key)} e em ${source}`);
      from.set(key, source);
    }
    cpSync(join(root, source), join(out, folder), {recursive: true});
  }
}
// An area serves its own files and the common ones under one address: names cannot repeat.
for (const [key, source] of from) {
  const [folder, ...rest] = key.split('/');
  const common = from.get(`comum/${rest.join('/')}`);
  if (folder !== 'comum' && common) throw new Error(`${rest.join('/')} está em ${source} e em ${common}`);
}
console.log(`${from.size} arquivos de tela montados`);
