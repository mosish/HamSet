"""Validate the supplied male library and prepare matching posters outside Git."""
import argparse
import hashlib
import json
from pathlib import Path
import subprocess
from concurrent.futures import ThreadPoolExecutor

ROOT = Path(__file__).resolve().parent


def prepare(row):
    sources = [args.source / (key + '.mp4') for key in [row['file'], *row['aliases']]]
    for path in sources:
        if hashlib.sha256(path.read_bytes()).hexdigest() != row['sha256']:
            raise ValueError('Review changed media before import: ' + str(path))
    target = args.output / ('m28-' + row['sha256'][:16] + '.mp4')
    poster = target.with_suffix('.webp')
    source = sources[0]
    ff = [args.ffmpeg, '-n', '-v', 'error', '-xerror', '-threads', '1', '-i', str(source)]
    if not target.exists():
        if args.compact_extras and not row['ids']:
            subprocess.run(ff + ['-an', '-vf', 'scale=640:480', '-threads', '2', '-c:v',
                                 'libx264', '-crf', '25', '-preset', 'fast', '-movflags',
                                 '+faststart', str(target)], check=True)
        else:
            with target.open('xb') as stream:
                stream.write(source.read_bytes())
    if not poster.exists():
        subprocess.run(ff + ['-vf', 'thumbnail=30,scale=360:270', '-frames:v', '1',
                             '-quality', '82', str(poster)], check=True)


if __name__ == '__main__':
    parser = argparse.ArgumentParser()
    parser.add_argument('source', type=Path)
    parser.add_argument('--output', type=Path, default=ROOT.parent.parent / 'mobile/media/male28')
    parser.add_argument('--ffmpeg', default='ffmpeg')
    parser.add_argument('--compact-extras', action='store_true')
    args = parser.parse_args()
    args.output.mkdir(exist_ok=False, parents=True)
    rows = json.loads((ROOT / 'src/maleMedia.json').read_text(encoding='utf8'))
    with ThreadPoolExecutor(4) as pool:
        list(pool.map(prepare, rows))
    print('Verified', sum(1 + len(r['aliases']) for r in rows), 'files,', len(rows), 'distinct clips')
