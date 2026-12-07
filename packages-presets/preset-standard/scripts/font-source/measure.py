import base64
import hashlib
import io
import json
import platform
import shutil
import sys
import tarfile
import urllib.request
from datetime import datetime, timezone
from pathlib import Path

import brotli
import fontTools
import uharfbuzz as hb
from fontTools import subset
from fontTools.pens.boundsPen import BoundsPen
from fontTools.ttLib import TTCollection, TTFont

ROOT = Path(sys.argv[1]).resolve() if len(sys.argv) > 1 else Path.cwd() / ".cache/geist-font-source"
ROOT.mkdir(parents=True, exist_ok=True)
AS_OF = datetime(2026, 10, 19, tzinfo=timezone.utc)
FONTS = {'sans': 'geist-sans/Geist-Variable.woff2', 'mono': 'geist-mono/GeistMono-Variable.woff2'}
RANGES = {
    'latin': 'U+0000-00FF,U+0131,U+0152-0153,U+02BB-02BC,U+02C6,U+02DA,U+02DC,U+2000-206F,U+20AC,U+2122,U+2191,U+2193,U+2212,U+2215,U+FEFF,U+FFFD',
    'latin-ext': 'U+0100-02FF,U+0300-036F,U+1E00-1EFF,U+20A0-20CF,U+2113,U+2C60-2C7F,U+A720-A7FF',
}


def sha(path):
    return hashlib.sha256(path.read_bytes()).hexdigest()


def download(url, path):
    if not path.exists():
        path.write_bytes(urllib.request.urlopen(url).read())
    return path


def codepoints(value):
    result = set()
    for part in value.split(','):
        bounds = part.removeprefix('U+').split('-')
        result.update(range(int(bounds[0], 16), int(bounds[-1], 16) + 1))
    return result


def compact_ranges(points):
    spans = []
    for point in sorted(points):
        if spans and point == spans[-1][-1] + 1:
            spans[-1][-1] = point
        else:
            spans.append([point, point])
    return ','.join(f'U+{a:04X}' if a == b else f'U+{a:04X}-{b:04X}' for a, b in spans)


def names(font):
    return {str(i): font['name'].getDebugName(i) for i in [1, 2, 4, 6, 13, 14, 16, 17]}


def shape(font, text, features, weight=400):
    if not hasattr(font, '_shaping_data'):
        out = io.BytesIO()
        old_flavor = font.flavor
        font.flavor = None
        font.save(out)
        font.flavor = old_flavor
        font._shaping_data = out.getvalue()
    face = hb.Face(font._shaping_data)
    hfont = hb.Font(face)
    hb.ot_font_set_funcs(hfont)
    hfont.set_variations({'wght': weight})
    buffer = hb.Buffer()
    buffer.add_str(text)
    buffer.guess_segment_properties()
    hb.shape(hfont, buffer, features)
    return {'glyphs': [font.getGlyphName(x.codepoint) for x in buffer.glyph_infos], 'advances': [x.x_advance for x in buffer.glyph_positions]}


def portable(path):
    path = Path(path)
    if path.is_relative_to(ROOT):
        return path.relative_to(ROOT).as_posix()
    if path.is_relative_to(Path.home()):
        return '~/' + path.relative_to(Path.home()).as_posix()
    return str(path)


def measure(path, index=0):
    f = TTFont(path, fontNumber=index, recalcTimestamp=False)
    os2, hhea = f['OS/2'], f['hhea']
    upm = f['head'].unitsPerEm
    xbounds = {}
    for weight in ([400, 600, 700] if ord('x') in f.getBestCmap() else []):
        gs = f.getGlyphSet(location={'wght': weight} if 'fvar' in f else None)
        pen = BoundsPen(gs)
        gs[f.getBestCmap()[ord('x')]].draw(pen)
        xbounds[str(weight)] = list(pen.bounds)
    features = {tag: sorted(set(r.FeatureTag for r in f[tag].table.FeatureList.FeatureRecord)) for tag in ['GSUB', 'GPOS'] if tag in f and f[tag].table.FeatureList}
    return {
        'path': portable(path), 'sha256': sha(path), 'bytes': path.stat().st_size,
        'collectionIndex': index, 'names': names(f), 'unitsPerEm': upm,
        'sxHeight': getattr(os2, 'sxHeight', None), 'xBoundsByWeight': xbounds,
        'xHeightRatio': xbounds['400'][3] / upm if xbounds else None,
        'hhea': {'ascent': hhea.ascent, 'descent': hhea.descent, 'lineGap': hhea.lineGap},
        'OS2': {'typoAscender': os2.sTypoAscender, 'typoDescender': os2.sTypoDescender, 'typoLineGap': os2.sTypoLineGap, 'winAscent': os2.usWinAscent, 'winDescent': os2.usWinDescent, 'useTypoMetrics': bool(os2.fsSelection & 128)},
        'axes': [{'tag': a.axisTag, 'min': a.minValue, 'default': a.defaultValue, 'max': a.maxValue} for a in f['fvar'].axes] if 'fvar' in f else [],
        'featureTags': features,
        'digits': {str(weight): {label: shape(f, '0123456789', flags, weight) for label, flags in [('default', {}), ('tnum', {'tnum': True}), ('pnum', {'pnum': True}), ('zero', {'zero': True}), ('ss02', {'ss02': True})]} for weight in ([400, 600, 700] if ord('0') in f.getBestCmap() else [])},
        'coverage': compact_ranges(f.getBestCmap()),
    }


registry_path = download('https://registry.npmjs.org/geist', ROOT / 'registry.json')
registry = json.loads(registry_path.read_text())
report = {
    'asOf': AS_OF.isoformat(), 'environment': {'python': sys.version, 'platform': platform.platform(), 'fonttools': fontTools.__version__, 'brotli': brotli.__version__, 'uharfbuzz': hb.__version__},
    'formulas': {'xHeightRatio': 'glyph x yMax / unitsPerEm at wght 400; verify OS/2.sxHeight separately', 'monoSizeAdjust': '(Sans xHeight / Sans unitsPerEm) / (Mono xHeight / Mono unitsPerEm) * 100%', 'fallbackSizeAdjust': 'target xHeightRatio / fallback xHeightRatio * 100%', 'fallbackAscentOverride': '(target hhea.ascent / target unitsPerEm) / sizeAdjustFactor * 100%', 'fallbackDescentOverride': 'abs(target hhea.descent / target unitsPerEm) / sizeAdjustFactor * 100%', 'fallbackLineGapOverride': '(target hhea.lineGap / target unitsPerEm) / sizeAdjustFactor * 100%'},
    'registry': {'url': 'https://registry.npmjs.org/geist', 'snapshotSha256': sha(registry_path)},
    'versions': {}, 'subsets': {}, 'localFallbacks': {}, 'openFallbacks': {},
}
for version in ['1.7.2', '1.8.1']:
    package = registry['versions'][version]
    dist = package['dist']
    archive = download(dist['tarball'], ROOT / f'geist-{version}.tgz')
    payload = archive.read_bytes()
    assert hashlib.sha1(payload).hexdigest() == dist['shasum']
    assert 'sha512-' + base64.b64encode(hashlib.sha512(payload).digest()).decode() == dist['integrity']
    folder = ROOT / version
    if not folder.exists():
        with tarfile.open(archive) as bundle:
            bundle.extractall(folder, filter='data')
    license_path = folder / 'package/LICENSE.txt'
    publish = datetime.fromisoformat(registry['time'][version].replace('Z', '+00:00'))
    report['versions'][version] = {'published': registry['time'][version], 'eligibleAtAsOf': (AS_OF - publish).days >= 14, 'dist': dist, 'tarballSha256': sha(archive), 'license': {'source': 'package/LICENSE.txt', 'sha256': sha(license_path), 'declaration': package['license']}, 'fonts': {key: measure(folder / 'package/dist/fonts' / rel) for key, rel in FONTS.items()}}

assets = ROOT / 'assets'
assets.mkdir(exist_ok=True)
shutil.copyfile(ROOT / '1.7.2/package/LICENSE.txt', assets / 'OFL.txt')
base_points = codepoints(RANGES['latin'])
for family, rel in FONTS.items():
    source_path = ROOT / '1.7.2/package/dist/fonts' / rel
    original_cmap = TTFont(source_path).getBestCmap()
    family_subsets = {}
    emitted = set()
    for name, ranges in RANGES.items():
        points = codepoints(ranges) - (base_points if name == 'latin-ext' else set())
        font = TTFont(source_path, recalcTimestamp=False)
        options = subset.Options()
        options.flavor = 'woff2'
        options.layout_features = ['*']
        options.name_IDs = ['*']
        options.name_legacy = True
        options.name_languages = ['*']
        options.recalc_timestamp = False
        options.canonical_order = True
        worker = subset.Subsetter(options=options)
        worker.populate(unicodes=points)
        worker.subset(font)
        path = assets / f'geist-{family}-{name}.woff2'
        font.save(path)
        cmap = set(TTFont(path).getBestCmap())
        assert cmap == set(original_cmap) & points
        emitted.update(cmap)
        family_subsets[name] = {'definition': ranges, 'excludeLatinOverlap': name == 'latin-ext', 'unicodeRange': compact_ranges(cmap), 'codepointCount': len(cmap), 'measurement': measure(path)}
    family_subsets['excludedSourceCodepoints'] = compact_ranges(set(original_cmap) - emitted)
    report['subsets'][family] = family_subsets

for label, filename in {
    'SF Pro': '/System/Library/Fonts/SFNS.ttf',
    'SF Mono': '/System/Library/Fonts/SFNSMono.ttf',
    'Arial': '/System/Library/Fonts/Supplemental/Arial.ttf',
    'Roboto Local': str(Path.home() / 'Library/Fonts/Roboto-Regular.ttf'),
    'Arial Bold': '/System/Library/Fonts/Supplemental/Arial Bold.ttf',
    'Menlo': '/System/Library/Fonts/Menlo.ttc',
    'Monaco': '/System/Library/Fonts/Monaco.ttf',
    'Courier New': '/System/Library/Fonts/Supplemental/Courier New.ttf',
}.items():
    path = Path(filename)
    if path.exists():
        report['localFallbacks'][label] = measure(path)
    else:
        report['localFallbacks'][label] = {'available': False, 'path': portable(filename)}
report['localUnavailable'] = ['Segoe UI', 'Liberation Sans', 'Liberation Mono', 'Consolas']

fallbacks = ROOT / 'open-fallbacks'
fallbacks.mkdir(exist_ok=True)
commit_path = download('https://api.github.com/repos/google/fonts/commits?path=ofl/roboto&per_page=1', fallbacks / 'google-fonts-commit.json')
commit = '1c627bfa375fc51cf86fabeca4f6e08a95f0aa5c'
for label, folder, filename in [('Roboto', 'roboto', 'Roboto[wdth,wght].ttf'), ('Noto Sans', 'notosans', 'NotoSans[wdth,wght].ttf')]:
    prefix = f'https://raw.githubusercontent.com/google/fonts/{commit}/ofl/{folder}/'
    url = prefix + urllib.parse.quote(filename)
    path = download(url, fallbacks / filename)
    license_path = download(prefix + 'OFL.txt', fallbacks / f'{folder}-OFL.txt')
    report['openFallbacks'][label] = {'sourceUrl': url, 'commit': commit, 'licenseUrl': prefix + 'OFL.txt', 'licenseSha256': sha(license_path), 'measurement': measure(path)}

report['monoSizeAdjustByWeight'] = {weight: report['versions']['1.7.2']['fonts']['sans']['xBoundsByWeight'][weight][3] / report['versions']['1.7.2']['fonts']['mono']['xBoundsByWeight'][weight][3] * 100 for weight in ['400', '600', '700']}
report['monoSizeAdjustPercent'] = report['versions']['1.7.2']['fonts']['sans']['xHeightRatio'] / report['versions']['1.7.2']['fonts']['mono']['xHeightRatio'] * 100
report['fallbackDescriptors'] = {}
for label, measurement in {**report['localFallbacks'], **{k: v['measurement'] for k, v in report['openFallbacks'].items()}}.items():
    if 'xHeightRatio' not in measurement:
        continue
    target = report['versions']['1.7.2']['fonts']['sans']
    factor = target['xHeightRatio'] / measurement['xHeightRatio']
    report['fallbackDescriptors'][label] = {'sizeAdjustPercent': factor * 100, 'ascentOverridePercent': target['hhea']['ascent'] / target['unitsPerEm'] / factor * 100, 'descentOverridePercent': abs(target['hhea']['descent']) / target['unitsPerEm'] / factor * 100, 'lineGapOverridePercent': 0}
(ROOT / 'evidence.json').write_text(json.dumps(report, indent=2) + '\n')
print(json.dumps({'versions': {k: {'published': v['published'], 'eligible': v['eligibleAtAsOf']} for k, v in report['versions'].items()}, 'monoSizeAdjustPercent': report['monoSizeAdjustPercent'], 'assets': {family: {k: v['measurement']['bytes'] for k, v in items.items() if k != 'excludedSourceCodepoints'} for family, items in report['subsets'].items()}, 'fallbackDescriptors': report['fallbackDescriptors']}, indent=2))
