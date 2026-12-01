// Hide uncraftable Epic Knights tin/bronze/silver tiers in JEI (server_scripts/50_curation.js explains why).
JEIEvents.hideItems(event => {
  event.hide(/^magistuarmory:(tin|bronze|silver)_.+/)
})
