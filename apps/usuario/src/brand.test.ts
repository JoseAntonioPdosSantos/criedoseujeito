import {expect, test} from 'bun:test';
import {initials, safeLogo, safeTokens} from './brand';

test('only known keys with #RRGGBB values become tokens', () => {
  const out = safeTokens({
    '--primary-action': '#713453', '--background': 'url(https://x/y.png)', '--evil': '#000000', '--focus': 'red',
    '--accent': '#C58B68;}body{display:none', '--text-primary': '#29132f',
  });
  expect(out).toEqual({'--primary-action': '#713453', '--text-primary': '#29132f'});
  expect(safeTokens(null)).toEqual({});
  expect(safeTokens('x')).toEqual({});
});

test('the logo must be this page\'s own image route', () => {
  expect(safeLogo('/api/v1/public/branding/assets/3f2c1a4e-0000-4000-8000-000000000001?v=2')).not.toBeNull();
  for (const bad of ['https://evil.test/logo.png', '//evil.test/a', 'javascript:alert(1)', '/api/v1/shop/branding/assets/x',
    '/api/v1/public/branding/assets/../../me', '/api/v1/public/branding/assets/a" onerror="x', null, 3]) {
    expect(safeLogo(bad)).toBeNull();
  }
});

test('initials of a shop without a logo', () => {
  expect(initials('Aurora Confeitaria')).toBe('AC');
  expect(initials('Brisa')).toBe('B');
  expect(initials('  ')).toBe('?');
});
