// The specs import `test` from here. Playwright keeps open, until the worker ends, the contexts a test opens
// with browser.newContext(): their pages go on drawing and polling (the 3D preview in software rendering takes
// whole cores), and the tests further down the run time out. Each test closes what it opened.
import {test as base} from '@playwright/test';

export * from '@playwright/test';

export const test = base.extend({
  closeOpenedContexts: [async ({browser}, use) => {
    const before = new Set(browser.contexts());
    await use();
    await Promise.all(browser.contexts().filter(c => !before.has(c)).map(c => c.close()));
  }, {auto: true}],
});
