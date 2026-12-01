// WinterBound content curation (original). Epic Knights' tin, bronze and silver tiers need forge:ingots/tin,
// forge:ingots/bronze and forge:ingots/silver, which no installed mod produces (no tin or silver ore), so those
// 87 items were permanent dead ends in JEI. Steel (blasted iron) and the vanilla metals remain the supported tiers.
// See docs/DECISIONS.md (ADR-030). Hidden in JEI by client_scripts/50_curation.js.
ServerEvents.recipes(event => {
  event.remove({ output: /^magistuarmory:(tin|bronze|silver)_.+/ })
})
