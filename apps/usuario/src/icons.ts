// Line icons of the customer's page, one for each role a question can have.
// Drawn here, so nothing comes from outside the page.
import type {Role} from './looks';

const PATHS: Record<Role | 'size' | 'other' | 'sparkle' | 'cake', string> = {
  cake: 'M5 20V12h14v8M3 20h18M5 15c1.2 1.6 2.3 1.6 3.5 0s2.3-1.6 3.5 0 2.3 1.6 3.5 0 2.3-1.6 3.5 0M12 12V8M12 3.500c1.4 1.500 1.4 2.8 0 2.800s-1.4-1.300 0-2.800',
  sponge: 'M5 9a7 3 0 0 1 14 0M4 9h16v4H4zM5 13v6h14v-6M5 16h14',
  filling: 'M3 12h18a9 8 0 0 1-18 0zM9 9c0-3 2-4 4-4M13 9l6-6',
  frosting: 'M4 18V9c0-5 16-5 16 0v4c0 2.500-3 2.500-3 0v-1c0-2-3-2-3 0v4c0 2.500-3 2.500-3 0v-3c0-2-3-2-3 0v1c0 2-4 2-4 0',
  color: 'M12 3a9 9 0 1 0 0 18c1.500 0 2.200-.800 2.200-1.800s-.900-1.400-.900-2.400 1-1.600 2.200-1.600H18a3 3 0 0 0 3-3.200C20.700 6.800 16.800 3 12 3zM7.500 11h.010M10 7.500h.010M14.500 7.500h.010',
  finish: 'M14 4l6 6-8 8H6v-6zM6 18l-3 3M11 7l6 6',
  decoration: 'M12 3l2.700 5.600 6.100.900-4.400 4.300 1 6.100-5.400-2.900-5.400 2.900 1-6.100L3.200 9.500l6.100-.900z',
  shape: 'M3 4h8v8H3zM17 3.500l4.500 8h-9zM12 17.500a4 4 0 1 0 8 0 4 4 0 1 0-8 0M3 16h6v5H3z',
  layers: 'M12 3l9 5-9 5-9-5zM3 12.500l9 5 9-5M3 17l9 5 9-5',
  package: 'M4 8l8-4 8 4v9l-8 4-8-4zM4 8l8 4 8-4M12 12v9',
  syrup: 'M12 3c4 5 6 8 6 11a6 6 0 0 1-12 0c0-3 2-6 6-11z',
  theme: 'M5 21V4M5 5h13l-3 4 3 4H5',
  accessory: 'M9 21h6M10 21V10h4v11M12 3c2 2 2 4 0 4s-2-2 0-4',
  structure: 'M4 21h16M5 4h14M7 4v17M17 4v17M12 4v17',
  size: 'M4 4h6M4 4v6M20 20h-6M20 20v-6M4 4l6 6M20 20l-6-6',
  other: 'M5 7h14M5 12h14M5 17h9',
  sparkle: 'M11 4l1.700 5.300L18 11l-5.300 1.700L11 18l-1.700-5.300L4 11l5.300-1.700zM18.500 3v4M16.500 5h4',
};

export type IconName = keyof typeof PATHS;

export function icon(name: string): SVGSVGElement {
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  svg.setAttribute('viewBox', '0 0 24 24');
  svg.setAttribute('aria-hidden', 'true');
  svg.setAttribute('class', 'icon');
  const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
  path.setAttribute('d', PATHS[name as IconName] ?? PATHS.other);
  svg.append(path);
  return svg;
}
