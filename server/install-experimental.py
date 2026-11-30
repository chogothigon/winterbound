"""Python 3 standard library. Download exact artifacts; never bundle them in source."""
import argparse
import hashlib
import json
import pathlib
import re
import shutil
import subprocess
import urllib.parse
import urllib.request

parser = argparse.ArgumentParser(description=__doc__)
parser.add_argument('destination', type=pathlib.Path)
parser.add_argument('--accept-eula', action='store_true', help='Confirm you accept https://aka.ms/MinecraftEULA')
args = parser.parse_args()
java_version = subprocess.run(['java', '-version'], text=True, capture_output=True, check=True)
major = re.search(r'version "(?:1\.)?(\d+)', java_version.stdout + java_version.stderr)
if not major or major.group(1) != '17':
    raise SystemExit('Use Java 17 for this Forge 1.20.1 candidate.')
bundle = pathlib.Path(__file__).resolve().parent
destination = args.destination.expanduser().resolve()
if destination == bundle or bundle in destination.parents or destination in bundle.parents:
    raise SystemExit('Use a separate empty installation directory.')
if destination.exists() and any(destination.iterdir()):
    raise SystemExit('Refusing a non-empty destination; this installer is not an upgrade tool.')
destination.mkdir(parents=True, exist_ok=True)
manifest_file = bundle / 'manifest.json'
if not manifest_file.exists():
    manifest_file = bundle / 'experimental-manifest.json'
manifest = json.loads(manifest_file.read_text(encoding='utf-8'))

def digest(file):
    value = hashlib.sha256()
    with file.open('rb') as stream:
        for chunk in iter(lambda: stream.read(1024 * 1024), b''):
            value.update(chunk)
    return value.hexdigest()

def download(artifact, folder):
    name = artifact['filename']
    parsed = urllib.parse.urlparse(artifact['downloadUrl'])
    if pathlib.PurePosixPath(name).name != name or '\\' in name or ':' in name:
        raise SystemExit('Unsafe artifact name')
    if parsed.scheme != 'https' or parsed.hostname not in {
        'cdn.modrinth.com', 'edge.forgecdn.net', 'mediafilez.forgecdn.net',
        'media.forgecdn.net', 'maven.minecraftforge.net'
    }:
        raise SystemExit('Unreviewed download host')
    folder.mkdir(parents=True, exist_ok=True)
    target = folder / name
    with urllib.request.urlopen(artifact['downloadUrl'], timeout=120) as source, target.open('xb') as output:
        shutil.copyfileobj(source, output)
    if digest(target) != artifact['sha256']:
        raise SystemExit('Checksum mismatch: ' + name)
    return target

installer = download(manifest['forge'], destination)
subprocess.run(['java', '-jar', str(installer), '--installServer'], cwd=destination, check=True)
for artifact in manifest['mods']:
    download(artifact, destination / 'mods')
for entry in manifest['overrides']:
    relative = pathlib.PurePosixPath(entry['path'])
    if relative.is_absolute() or '..' in relative.parts or '\\' in entry['path'] or ':' in entry['path']:
        raise SystemExit('Unsafe override path')
    source = bundle / 'overrides' / relative
    if not source.exists():
        source = bundle.parent / relative  # A complete source checkout also works.
    if digest(source) != entry['sha256']:
        raise SystemExit('Override checksum mismatch: ' + entry['path'])
    target = destination / relative
    target.parent.mkdir(parents=True, exist_ok=True)
    shutil.copyfile(source, target)
(destination / 'user_jvm_args.txt').write_text('-Xms2G\n-Xmx6G\n', encoding='utf-8')
if args.accept_eula:
    (destination / 'eula.txt').write_text('eula=true\n', encoding='utf-8')
print('Experimental installation complete. Review server settings; start with bash run.sh nogui.')
print('EULA accepted.' if args.accept_eula else 'Read the Minecraft EULA and set eula.txt deliberately before starting.')
