#!/usr/bin/env python3
"""WinterBound dedicated-server release installer (Python 3.8+ standard library only).

Builds one complete, verified server release from a WinterBound server bundle:

  preflight  check Java 17, the bundle, the manually obtained JARs, disk space and the target layout; change nothing
  stage      download the pinned Forge installer and mods into a content-addressed cache, check every SHA-256,
             install Forge and the mods into <root>/staging/<version>, copy the authored overrides, verify the result,
             then move it to <root>/releases/<version>. The live server and its world are never touched.
  verify     re-check an installed release: exactly the expected mods with the expected bytes, every override,
             the Forge launcher files, and no developer or client-only files

Third-party JARs are never part of the bundle. Four server-required JARs have CurseForge's third-party distribution
switched off; download those yourself from the official CurseForge pages listed in RESTRICTED-ARTIFACTS.md and pass
the folder with --manual. The installer checks their exact hashes and refuses any other JAR in that folder.

A failed stage leaves only <root>/staging/<version> behind (marked as WinterBound staging); running stage again
replaces that staging directory. Nothing outside the staging directory, the cache and the new release is written.
"""
import argparse
import datetime
import hashlib
import json
import os
import pathlib
import platform
import re
import shutil
import subprocess
import sys
import time
import urllib.parse
import urllib.request

BUNDLE = pathlib.Path(__file__).resolve().parent
ALLOWED_HOSTS = {'edge.forgecdn.net', 'mediafilez.forgecdn.net', 'cdn.modrinth.com', 'maven.minecraftforge.net'}
STAGING_MARKER = '.winterbound-staging.json'
RELEASE_RECORD = 'winterbound-release.json'
# Paths the release links to the persistent data directory (see wbctl); verify never treats them as release files.
STATE_PATHS = ['world', 'server.properties', 'whitelist.json', 'ops.json', 'banned-ips.json', 'banned-players.json',
               'usercache.json', 'eula.txt', 'logs', 'crash-reports', 'journeymap', 'local']
MIN_FREE_BYTES = 4 * 1024 ** 3


class Failure(Exception):
    pass


def log(msg):
    print(msg, flush=True)


def sha256(path):
    h = hashlib.sha256()
    with open(path, 'rb') as f:
        for chunk in iter(lambda: f.read(1 << 20), b''):
            h.update(chunk)
    return h.hexdigest()


def load_manifest(path=None):
    path = pathlib.Path(path) if path else BUNDLE / 'server-manifest.json'
    if not path.exists():
        raise Failure('server-manifest.json not found next to install.py: use a complete WinterBound server bundle')
    m = json.loads(path.read_text(encoding='utf-8'))
    if m.get('schemaVersion') != 2:
        raise Failure('unsupported server manifest (schemaVersion %r); use the install.py from the same bundle' % m.get('schemaVersion'))
    return m


def safe_name(name):
    return pathlib.PurePosixPath(name).name == name and '\\' not in name and ':' not in name and name not in ('', '.', '..')


def safe_rel(rel):
    p = pathlib.PurePosixPath(rel)
    return not p.is_absolute() and '..' not in p.parts and '\\' not in rel and ':' not in rel


def java_major(java):
    try:
        out = subprocess.run([java, '-version'], capture_output=True, text=True, timeout=60)
    except (OSError, subprocess.SubprocessError) as e:
        raise Failure('cannot run Java (%s): %s. Install Java 17 (Ubuntu: apt install openjdk-17-jre-headless) or pass --java' % (java, e))
    m = re.search(r'version "(?:1\.)?(\d+)', out.stdout + out.stderr)
    return int(m.group(1)) if m else None


def free_bytes(path):
    p = pathlib.Path(path)
    while not p.exists():
        p = p.parent
    return shutil.disk_usage(str(p)).free


def check_manual(manifest, manual_dir, errors, notes):
    """Every manual artifact present with its exact bytes; nothing else that looks like a mod."""
    wanted = {m['filename']: m for m in manifest['mods'] if m['delivery'] == 'manual'}
    if not wanted:
        return
    if manual_dir is None:
        errors.append('this release needs %d manually downloaded JARs; pass --manual <folder> (see RESTRICTED-ARTIFACTS.md)' % len(wanted))
        return
    d = pathlib.Path(manual_dir)
    if not d.is_dir():
        errors.append('--manual folder does not exist: %s' % d)
        return
    for name, m in sorted(wanted.items()):
        f = d / name
        if not f.is_file():
            errors.append('missing manual artifact %s (download it from %s)' % (name, m.get('officialPage', 'CurseForge')))
        elif f.stat().st_size != m['bytes'] or sha256(f) != m['sha256']:
            errors.append('manual artifact %s has different bytes than the lock (wrong version or a corrupt download); expected SHA-256 %s' % (name, m['sha256']))
        else:
            notes.append('manual artifact ok: %s' % name)
    for f in sorted(d.iterdir()):
        if f.name not in wanted and f.suffix.lower() in ('.jar', '.zip'):
            errors.append('unexpected file in --manual folder: %s (remove stale or extra JARs; only the listed files are accepted)' % f.name)


def check_bundle(manifest, errors):
    for o in manifest['overrides']:
        if not safe_rel(o['path']):
            errors.append('unsafe override path in manifest: %s' % o['path'])
            continue
        src = BUNDLE / 'overrides' / o['path']
        if not src.is_file():
            errors.append('bundle is missing override %s' % o['path'])
        elif sha256(src) != o['sha256']:
            errors.append('bundle override differs from the manifest: %s' % o['path'])
    for m in manifest['mods']:
        if not safe_name(m['filename']):
            errors.append('unsafe artifact name %r' % m['filename'])
        if m['delivery'] == 'download':
            host = urllib.parse.urlparse(m['downloadUrl']).hostname
            if urllib.parse.urlparse(m['downloadUrl']).scheme != 'https' or host not in ALLOWED_HOSTS:
                errors.append('unreviewed download host for %s: %s' % (m['filename'], host))
    f = manifest['forge']
    if urllib.parse.urlparse(f['downloadUrl']).hostname not in ALLOWED_HOSTS:
        errors.append('unreviewed Forge download host')
    for name in ('defaults/server.properties', 'defaults/user_jvm_args.txt'):
        if not (BUNDLE / name).is_file():
            errors.append('bundle is missing %s' % name)


def preflight(args, manifest, quiet=False):
    errors, notes = [], []
    version = manifest['packVersion']
    if sys.version_info < (3, 8):
        errors.append('Python 3.8 or newer is required')
    if platform.system() != 'Linux':
        notes.append('note: running on %s; the supported target is Ubuntu 24.04' % platform.system())
    major = java_major(args.java)
    if major != 17:
        errors.append('Java 17 is required for Forge %s (found %s at %s)' % (manifest['platform']['forge'], major, args.java))
    else:
        notes.append('Java 17 ok: %s' % args.java)
    check_bundle(manifest, errors)
    check_manual(manifest, args.manual, errors, notes)
    root = pathlib.Path(args.root)
    release = root / 'releases' / version
    if release.exists():
        errors.append('release %s is already installed at %s; check it with: install.py verify %s' % (version, release, release))
    staging = root / 'staging' / version
    if staging.exists() and not (staging / STAGING_MARKER).exists():
        errors.append('%s exists and is not a WinterBound staging directory; move it aside first' % staging)
    elif staging.exists():
        notes.append('an earlier staging attempt for %s exists and will be replaced' % version)
    for sub in ('releases', 'staging'):
        d = root / sub
        if d.exists() and not os.access(str(d), os.W_OK):
            errors.append('%s is not writable by this user' % d)
    free = free_bytes(root)
    if free < MIN_FREE_BYTES:
        errors.append('only %.1f GiB free under %s; at least %.0f GiB is needed' % (free / 1024 ** 3, root, MIN_FREE_BYTES / 1024 ** 3))
    cache = pathlib.Path(args.cache) if args.cache else root / 'cache'
    cached = sum(1 for m in manifest['mods'] if m['delivery'] == 'download' and (cache / 'mods' / m['sha256']).is_file())
    notes.append('pack %s from commit %s: %d server mods (%d to download, %d already cached, %d manual), %d overrides' % (
        version, manifest['source']['commit'][:12], len(manifest['mods']),
        sum(1 for m in manifest['mods'] if m['delivery'] == 'download') - cached, cached,
        sum(1 for m in manifest['mods'] if m['delivery'] == 'manual'), len(manifest['overrides'])))
    if not quiet or errors:
        for n in notes:
            log('  ' + n)
        for e in errors:
            log('  FAIL: ' + e)
    return errors


def download(url, target, expected_sha, expected_bytes=None, attempts=4):
    target.parent.mkdir(parents=True, exist_ok=True)
    if target.is_file() and sha256(target) == expected_sha:
        return 'cached'
    part = target.with_name(target.name + '.part')
    host = urllib.parse.urlparse(url).hostname
    if urllib.parse.urlparse(url).scheme != 'https' or host not in ALLOWED_HOSTS:
        raise Failure('refusing unreviewed download host %s' % host)
    last = None
    for i in range(attempts):
        try:
            req = urllib.request.Request(url, headers={'User-Agent': 'WinterBound-server-installer'})
            with urllib.request.urlopen(req, timeout=180) as src, open(part, 'wb') as out:
                shutil.copyfileobj(src, out, 1 << 20)
            got = sha256(part)
            if got != expected_sha:
                raise Failure('checksum mismatch for %s: expected %s, got %s' % (url, expected_sha, got))
            if expected_bytes and part.stat().st_size != expected_bytes:
                raise Failure('size mismatch for %s' % url)
            os.replace(part, target)
            return 'downloaded'
        except Failure:
            if part.exists():
                part.unlink()
            raise
        except Exception as e:  # network errors: retry with backoff
            last = e
            if part.exists():
                part.unlink()
            time.sleep(2 ** i * 3)
    raise Failure('download failed after %d attempts: %s (%s)' % (attempts, url, last))


def forge_files(manifest):
    v = '%s-%s' % (manifest['platform']['minecraft'], manifest['platform']['forge'])
    return ['run.sh', 'libraries/net/minecraftforge/forge/%s/unix_args.txt' % v]


def verify_release(release, overlay=None, quiet=False):
    release = pathlib.Path(release)
    errors, warnings = [], []
    mf = release / 'server-manifest.json'
    if not mf.is_file():
        return ['%s has no server-manifest.json; it was not installed by this installer' % release], []
    manifest = load_manifest(mf)
    overlay = pathlib.Path(overlay) if overlay else None
    for f in forge_files(manifest):
        if not (release / f).is_file():
            errors.append('Forge launcher file missing: %s' % f)
    want = {m['filename']: m for m in manifest['mods']}
    mods = release / 'mods'
    have = {f.name: f for f in mods.iterdir()} if mods.is_dir() else {}
    for name in sorted(set(have) - set(want)):
        errors.append('unexpected file in mods/: %s (stale or client-only; a release must contain exactly the manifest mods)' % name)
    for name, m in sorted(want.items()):
        f = have.get(name)
        if f is None:
            errors.append('missing mod %s' % name)
        elif not f.is_file() or f.stat().st_size != m['bytes'] or sha256(f) != m['sha256']:
            errors.append('mod bytes differ from the lock: %s' % name)
    managed = set()
    for o in manifest['overrides']:
        managed.add(o['path'])
        f = release / o['path']
        expected = o['sha256']
        if overlay is not None and (overlay / o['path']).is_file():
            expected = sha256(overlay / o['path'])
        if not f.is_file():
            errors.append('missing override %s' % o['path'])
        elif sha256(f) != expected:
            warnings.append('override changed since install: %s (a mod may have rewritten it; an intended local change belongs in data/overlay)' % o['path'])
    for d in ('kubejs/server_scripts', 'kubejs/startup_scripts'):
        base = release / d
        if base.is_dir():
            for f in sorted(base.rglob('*')):
                rel = f.relative_to(release).as_posix()
                if f.is_file() and rel not in managed:
                    errors.append('unexpected script %s (developer probes and fixtures never belong on a server)' % rel)
    sp = release / 'shaderpacks'
    if sp.is_dir() and any(sp.iterdir()):
        errors.append('shaderpacks/ is not empty: shader packs are client-only')
    if not quiet:
        for w in warnings:
            log('  warning: ' + w)
        for e in errors:
            log('  FAIL: ' + e)
    return errors, warnings


def stage(args, manifest):
    log('Preflight')
    errors = preflight(args, manifest)
    if errors:
        raise Failure('preflight failed; nothing was changed')
    version = manifest['packVersion']
    root = pathlib.Path(args.root)
    cache = pathlib.Path(args.cache) if args.cache else root / 'cache'
    staging = root / 'staging' / version
    release = root / 'releases' / version
    (root / 'releases').mkdir(parents=True, exist_ok=True)
    if staging.exists():
        log('Replacing the earlier staging attempt %s' % staging)
        shutil.rmtree(staging)
    staging.mkdir(parents=True)
    (staging / STAGING_MARKER).write_text(json.dumps({'packVersion': version, 'started': now()}) + '\n', encoding='utf-8')

    f = manifest['forge']
    log('Forge installer %s' % f['filename'])
    cached_forge = cache / 'forge' / f['sha256']
    download(f['downloadUrl'], cached_forge, f['sha256'])
    installer = staging / f['filename']
    shutil.copyfile(cached_forge, installer)
    with open(staging / 'forge-installer.log', 'w', encoding='utf-8') as out:
        r = subprocess.run([args.java, '-jar', installer.name, '--installServer', str(staging)], cwd=str(staging),
                           stdout=out, stderr=subprocess.STDOUT)
    if r.returncode != 0:
        raise Failure('the Forge installer failed (exit %d); see %s' % (r.returncode, staging / 'forge-installer.log'))
    installer.unlink()
    for extra in ('run.bat', installer.name + '.log'):
        if (staging / extra).exists():
            (staging / extra).unlink()

    log('Mods: %d' % len(manifest['mods']))
    (staging / 'mods').mkdir(exist_ok=True)
    counts = {'downloaded': 0, 'cached': 0, 'manual': 0}
    for m in manifest['mods']:
        dest = staging / 'mods' / m['filename']
        if m['delivery'] == 'manual':
            src = pathlib.Path(args.manual) / m['filename']
            shutil.copyfile(src, dest)
            if sha256(dest) != m['sha256']:
                raise Failure('manual artifact changed while installing: %s' % m['filename'])
            counts['manual'] += 1
            continue
        c = cache / 'mods' / m['sha256']
        counts[download(m['downloadUrl'], c, m['sha256'], m['bytes'])] += 1
        shutil.copyfile(c, dest)
    log('  %(downloaded)d downloaded, %(cached)d from cache, %(manual)d manual' % counts)

    log('Overrides: %d' % len(manifest['overrides']))
    for o in manifest['overrides']:
        dest = staging / o['path']
        dest.parent.mkdir(parents=True, exist_ok=True)
        shutil.copyfile(BUNDLE / 'overrides' / o['path'], dest)
    shutil.copyfile(BUNDLE / 'defaults' / 'user_jvm_args.txt', staging / 'user_jvm_args.txt')
    defaults = staging / 'winterbound-defaults'
    defaults.mkdir()
    shutil.copyfile(BUNDLE / 'defaults' / 'server.properties', defaults / 'server.properties')
    shutil.copyfile(BUNDLE / 'server-manifest.json', staging / 'server-manifest.json')
    if (staging / 'run.sh').exists():
        os.chmod(staging / 'run.sh', 0o755)

    record = {
        'packVersion': version, 'sourceCommit': manifest['source']['commit'], 'lockSha256': manifest['source']['lockSha256'],
        'installedAt': now(), 'installedBy': 'install.py stage', 'java': args.java,
        'bundleManifestSha256': sha256(BUNDLE / 'server-manifest.json'),
        'mods': len(manifest['mods']), 'manual': counts['manual'], 'overrides': len(manifest['overrides'])
    }
    (staging / RELEASE_RECORD).write_text(json.dumps(record, indent=2) + '\n', encoding='utf-8')

    log('Verify')
    errors, _ = verify_release(staging)
    if errors:
        raise Failure('the staged release failed verification; it stays in %s for inspection' % staging)
    (staging / STAGING_MARKER).unlink()
    os.rename(str(staging), str(release))
    log('Installed release %s at %s (not active yet).' % (version, release))
    log('Next: sudo /srv/winterbound/bin/wbctl activate %s' % version)


def now():
    return datetime.datetime.now(datetime.timezone.utc).strftime('%Y-%m-%dT%H:%M:%SZ')


def main():
    p = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    sub = p.add_subparsers(dest='cmd', required=True)
    for name in ('preflight', 'stage'):
        s = sub.add_parser(name)
        s.add_argument('--root', default='/srv/winterbound', help='installation root (default /srv/winterbound)')
        s.add_argument('--manual', help='folder holding the manually downloaded restricted JARs')
        s.add_argument('--cache', help='download cache (default <root>/cache)')
        s.add_argument('--java', default=os.environ.get('WB_JAVA') or shutil.which('java') or 'java', help='Java 17 executable')
    v = sub.add_parser('verify')
    v.add_argument('release', help='installed release directory, e.g. /srv/winterbound/releases/<version>')
    v.add_argument('--overlay', help='data/overlay directory whose files intentionally replace overrides')
    args = p.parse_args()
    for attr in ('root', 'manual', 'cache'):
        if getattr(args, attr, None):
            setattr(args, attr, str(pathlib.Path(getattr(args, attr)).expanduser().resolve()))
    try:
        if args.cmd == 'verify':
            errors, warnings = verify_release(args.release, args.overlay)
            log('verify: %s (%d warnings)' % ('FAILED' if errors else 'ok', len(warnings)))
            return 1 if errors else 0
        manifest = load_manifest()
        if args.cmd == 'preflight':
            errors = preflight(args, manifest)
            log('preflight: %s' % ('FAILED' if errors else 'ok'))
            return 1 if errors else 0
        stage(args, manifest)
        return 0
    except Failure as e:
        log('ERROR: %s' % e)
        return 1


if __name__ == '__main__':
    sys.exit(main())
