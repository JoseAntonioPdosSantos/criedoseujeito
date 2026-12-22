// Words and rounding for the size of a cake. The shop sets the weights and the
// tiers on sale; the server checks them again at every price and order.
export const kgText = (g: number) => `${(g / 1000).toLocaleString('pt-BR')} kg`;
export const tiersText = (n: number) => (n === 1 ? '1 andar' : `${n} andares`);
export const roundUp = (grams: number, step: number) => Math.ceil(grams / step) * step;
