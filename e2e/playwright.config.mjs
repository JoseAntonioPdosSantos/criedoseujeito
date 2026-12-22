import {defineConfig} from '@playwright/test';

export default defineConfig({
  testDir: 'specs',
  workers: 1,
  timeout: 60_000,
  reporter: 'list',
  use: {
    baseURL: 'http://127.0.0.1:8099',
    channel: 'chrome',
    // The shops of the tests are in this zone: what they expect to read must not depend on the machine.
    timezoneId: 'America/Sao_Paulo',
    viewport: {width: 390, height: 844},
    hasTouch: true,
    // WebGL without a graphics card, so 3D can be tested on any machine.
    launchOptions: {args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader']},
  },
});
