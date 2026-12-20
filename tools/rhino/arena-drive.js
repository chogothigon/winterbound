// Arena logic driven inside the real KubeJS Rhino (see tools/Test-RhinoArena.mjs). Plain ES5-style JS on purpose.
var A = global.wbArena, D = global.WB_NIGHT, K = A.kinds; var res = [];
function ok(c, m) { if (!c) throw new Error('FAIL ' + m); res.push(m) }
var SITE = { dim: 'o', x: 1000, y: 64, z: -1000 };
var hills = function (x, z) { return 64 + Math.round(4 * Math.sin(x / 9) + 3 * Math.cos(z / 7)) };
var mk = function (h, at) { return { loaded: function () { return true }, cell: function (x, y, z) { var o = at ? at(x, y, z) : undefined; if (o !== undefined) return o; return y <= h(x, z) ? K.SOLID : K.OPEN }, top: function (x, z) { return h(x, z) + 1 } } };
ok(A.validate(D).length === 0, 'definitions valid');
['compact', 'standard', 'grand'].forEach(function (p) {
  var job = A.newJob(D, { id: 't', kind: 'approval', key: 'k', site: SITE, arena: A.preset(D, p) });
  var g = 0; while (!A.step(D, job, mk(hills), 64) && g++ < 1e6) { var pr = A.progress(job); if (!(pr >= 0 && pr <= 1)) throw new Error('progress ' + pr) }
  var s = job.result.summary;
  ok(s.status === 'approved' && s.validSectors === 8, p + ' approved 8/8 (' + s.suitable + '/' + s.reachable + '/' + s.total + ')');
  if (p === 'standard') {
    var site = { dim: 'o', x: 1000, y: 64, z: -1000, arena: A.preset(D, 'standard') };
    var cache = A.cacheFrom(D, '1000,64,-1000', site, s, job.result.positions, 5);
    var text = JSON.stringify(A.encode(cache));
    var back = A.decode(D, JSON.parse(text));
    ok(back && A.cacheSize(back) === A.cacheSize(cache), 'cache round trip ' + A.cacheSize(back));
    ok(A.cacheValid(back, '1000,64,-1000', site), 'cache valid after round trip');
    var seed = 1; var rnd = function () { seed = (seed * 16807) % 2147483647; return seed / 2147483647 };
    var plan = A.wavePlan(D, back, 1, 6, rnd); ok(plan.sectors.length >= 1 && plan.sectors.length <= 2, 'wave 1 directions ' + plan.sectors.length);
    var plan6 = A.wavePlan(D, back, 6, 6, rnd); ok(plan6.sectors.length >= 4, 'wave 6 directions ' + plan6.sectors.length);
    var pick = A.pick(D, back, plan, rnd, function () { return 'ok' }); ok(pick.pos !== null, 'pick a position ' + JSON.stringify(A.unpack(pick.pos)));
    var u = A.unpack(pick.pos); var d = Math.hypot(u.dx, u.dz); ok(d > 24 && d <= 48, 'picked position in ring ' + d.toFixed(1));
    ok(A.sectorName(D, 6) === 'N', 'sector names');
  }
});
var wall = function (x, y, z) { var d = Math.hypot(x - SITE.x, z - SITE.z); return d >= 10 && d < 11.5 && y >= 65 && y <= 70 ? K.SOLID : undefined };
var wj = A.newWardJob(D, SITE, A.preset(D, 'standard'), { id: 'w', now: 0 }); var g2 = 0; while (!A.stepWard(D, wj, mk(function () { return 64 }, wall), 64) && g2++ < 1e6) {}
ok(wj.result.open === false, 'closed wall: ward route closed');
var wj2 = A.newWardJob(D, SITE, A.preset(D, 'standard'), { id: 'w2', now: 0 }); var g3 = 0; while (!A.stepWard(D, wj2, mk(function () { return 64 }), 64) && g3++ < 1e6) {}
ok(wj2.result.open === true, 'open ground: ward route open');
ok(A.stopText('error: x').indexOf('internal script error') >= 0, 'stop text');
'PASS ' + res.length + ': ' + res.join('; ')
