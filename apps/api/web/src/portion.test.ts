import {expect, test} from 'bun:test';
import {advise, blankPlan, perGuest, restorePlan} from './portion';

const sizing = {stepG: 500, minG: 1000, maxG: 6000, tiers: []};

test('100 g per guest is the usual party', () => {
  expect(perGuest(blankPlan())).toBe(100);
  const a = advise({...blankPlan(), guests: 30}, sizing)!;
  expect(a.weightG).toBe(3000);
  expect(a.spare).toBe(0);
  expect(a.roomy).toBe(false);
});
test('context and slice change the portion', () => {
  expect(perGuest({...blankPlan(), party: 'only'})).toBe(150);
  expect(perGuest({...blankPlan(), party: 'feast'})).toBe(60);
  expect(perGuest({...blankPlan(), slice: 'large'})).toBe(125);
  expect(perGuest({...blankPlan(), kids: true})).toBe(80);
});
test('the weight rounds up to the step and stays inside the shop limits', () => {
  expect(advise({...blankPlan(), guests: 9}, sizing)!.weightG).toBe(1000);
  expect(advise({...blankPlan(), guests: 11}, sizing)!.weightG).toBe(1500);
  expect(advise({...blankPlan(), guests: 11}, sizing)!.spare).toBe(4);
  const big = advise({...blankPlan(), guests: 80}, sizing)!;
  expect(big.weightG).toBe(6000);
  expect(big.over).toBe(true);
  expect(big.short).toBe(20);
});
test('says so when the lightest cake is far more than needed', () => {
  expect(advise({...blankPlan(), guests: 4}, sizing)!.roomy).toBe(true);
  expect(advise({...blankPlan(), guests: 10}, sizing)!.roomy).toBe(false);
});
test("a shop's own grams change the answer", () => {
  const rules = {sliceG: 120, onlyG: 180, sweetsG: 120, feastG: 70};
  expect(perGuest(blankPlan(), rules)).toBe(120);
  expect(advise({...blankPlan(), guests: 30}, sizing, rules)!.slices).toBe(30);
});
test('no guests, no advice; a bad draft is not trusted', () => {
  expect(advise(blankPlan(), sizing)).toBeUndefined();
  expect(restorePlan({guests: -4, party: 'x', slice: 9, kids: 'yes'})).toEqual(blankPlan());
  expect(restorePlan({guests: '25.4', party: 'feast'}).guests).toBe(25);
});
