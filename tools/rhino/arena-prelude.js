// Minimal KubeJS stand-ins for running 60_star_ward_arena.js in plain Rhino (no Minecraft classes).
var global = {}; var out = [];
var console = { info: function(m){ out.push('I '+m) }, warn: function(m){ out.push('W '+m) }, error: function(m){ out.push('E '+m) } };
var Java = { loadClass: function(n){ return { create: function(){ return {} } } } };
var ServerEvents = { tags: function(){}, recipes: function(){}, tick: function(){} };
var Text = {};
