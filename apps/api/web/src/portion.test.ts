import {expect, test} from 'bun:test';
import {advise, blankPlan, perGuest, restorePlan} from './portion';

const sizes = [
  {id: 'a', name: '1 andar', servings: 15, tierWeightsG: [1500]},
  {id: 'b', name: '2 andares', servings: 35, tierWeightsG: [2300, 1200]},
];

test('100 g per guest is the usual party', () => {
  expect(perGuest(blankPlan())).toBe(100);
  const a = advise({...blankPlan(), guests: 30}, sizes)!;
  expect(a.kg).toBe(3);
  expect(a.size?.id).toBe('b');
  expect(a.spare).toBe(5);
});
test('context and slice change the portion', () => {
  expect(perGuest({...blankPlan(), party: 'only'})).toBe(150);
  expect(perGuest({...blankPlan(), party: 'feast'})).toBe(60);
  expect(perGuest({...blankPlan(), slice: 'large'})).toBe(125);
  expect(perGuest({...blankPlan(), kids: true})).toBe(80);
});
test('smallest size that is enough, and what is missing when none is', () => {
  expect(advise({...blankPlan(), guests: 10}, sizes)!.size?.id).toBe('a');
  expect(advise({...blankPlan(), guests: 15}, sizes)!.size?.id).toBe('a');
  expect(advise({...blankPlan(), guests: 16}, sizes)!.size?.id).toBe('b');
  const big = advise({...blankPlan(), guests: 50}, sizes)!;
  expect(big.size).toBeUndefined();
  expect(big.short).toBe(15);
});
test('says so when even the smallest size is far more than needed', () => {
  expect(advise({...blankPlan(), guests: 4}, sizes)!.roomy).toBe(true);
  expect(advise({...blankPlan(), guests: 10}, sizes)!.roomy).toBe(false);
});
test('shows the tight option when a smaller size is only a little short', () => {
  const three = [{id: 'm', name: 'Mini', servings: 8, tierWeightsG: [800]}, ...sizes];
  const a = advise({...blankPlan(), guests: 9}, three)!;
  expect(a.size?.id).toBe('a');
  expect(a.tight?.id).toBe('m');
  expect(advise({...blankPlan(), guests: 12}, three)!.tight).toBeUndefined();
});
test("a shop's own grams change the answer", () => {
  const rules = {sliceG: 120, onlyG: 180, sweetsG: 120, feastG: 70};
  expect(perGuest(blankPlan(), rules)).toBe(120);
  expect(advise({...blankPlan(), guests: 30}, sizes, rules)!.slices).toBe(30);
});
test('no guests, no advice; a bad draft is not trusted', () => {
  expect(advise(blankPlan(), sizes)).toBeUndefined();
  expect(restorePlan({guests: -4, party: 'x', slice: 9, kids: 'yes'})).toEqual(blankPlan());
  expect(restorePlan({guests: '25.4', party: 'feast'}).guests).toBe(25);
});
