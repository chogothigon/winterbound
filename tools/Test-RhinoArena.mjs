// Runs the Star Ward arena logic in KubeJS's real Rhino build, which differs from Node in ways that broke the owner's
// beta.2 playtests (no Math.PI; overload resolution). Needs Java 17+ and a classpath with the pack's Rhino JAR
// (mods/rhino-forge-*.jar), Gson and Apache Commons Lang 3, given as WB_RHINO_CLASSPATH (path-separated).
// Without it the test is skipped, not failed: CI has no Minecraft JARs.
//   WB_RHINO_CLASSPATH="mods/rhino-forge-2001.2.3-build.10.jar:gson-2.10.1.jar:commons-lang3-3.12.0.jar" node tools/Test-RhinoArena.mjs
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
const cp = process.env.WB_RHINO_CLASSPATH;
if (!cp) { console.log('SKIP: Rhino arena test (set WB_RHINO_CLASSPATH to the Rhino, Gson and Commons Lang 3 JARs).'); process.exit(0); }
const out = fs.mkdtempSync(path.join(os.tmpdir(), 'wb-rhino-'));
execFileSync('javac', ['-cp', cp, '-d', out, 'tools/rhino/RhinoRun.java'], { stdio: 'inherit' });
const S = 'kubejs/server_scripts/';
const files = ['tools/rhino/arena-prelude.js', S + '60_longest_night_definitions.js', S + '60_star_ward_arena.js', 'tools/rhino/arena-drive.js'];
const res = execFileSync('java', ['-cp', cp + path.delimiter + out, 'RhinoRun', ...files], { encoding: 'utf8' });
const line = res.split('\n').find(l => l.startsWith('RESULT') || l.startsWith('THROW')) || res;
if (!/^RESULT PASS \d+/.test(line)) { console.error(line); process.exit(1); }
console.log(line.replace(/^RESULT /, 'PASS (Rhino): '));
