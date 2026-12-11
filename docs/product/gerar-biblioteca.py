#!/usr/bin/env python3
"""Gera biblioteca.json (a biblioteca de tipos do painel) a partir de biblioteca-de-tipos.md.

Uso: python3 docs/product/gerar-biblioteca.py
"""
import json, re, unicodedata, pathlib

root = pathlib.Path(__file__).resolve().parents[2]
GROUPS = {'1': 'shape', '2': 'sponge', '3': 'filling', '4': 'frosting', '5': 'color', '6': 'finish', '7': 'decoration',
          '8': 'structure', '9': 'layers', '10': 'size', '11': 'accessory', '12': 'syrup'}

def slug(text):
    text = unicodedata.normalize('NFKD', text).encode('ascii', 'ignore').decode().lower()
    return re.sub(r'[^a-z0-9]+', '-', text).strip('-')

library, group, section, seen = {}, None, None, set()
for line in (root / 'docs/product/biblioteca-de-tipos.md').read_text(encoding='utf-8').splitlines():
    m = re.match(r'## (\d+)\.', line)
    if m:
        group, section = GROUPS.get(m.group(1)), None
        if group:
            library[group] = []
            seen = set()
        continue
    if not group:
        continue
    if line.startswith('### '):
        section = {'title': line[4:].strip(), 'items': []}
        library[group].append(section)
    elif line.startswith('- '):
        if section is None:  # a list with no subheadings
            section = {'title': 'Tipos', 'items': []}
            library[group].append(section)
        name = line[2:].strip()
        if f'{group}:{slug(name)}' in seen:
            continue  # the same type listed under two headings
        seen.add(f'{group}:{slug(name)}')
        section['items'].append({'id': f'{group}:{slug(name)}', 'name': name})

out = root / 'apps/api/internal/web/assets/biblioteca.json'
out.write_text(json.dumps(library, ensure_ascii=False, separators=(',', ':')), encoding='utf-8')
print({g: sum(len(s['items']) for s in sections) for g, sections in library.items()})
