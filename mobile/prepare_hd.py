"""Validate and stage original HamSet-HD GIFs and posters. Never modify originals."""
import argparse, json, os, shutil
from pathlib import Path
from hashlib import sha256

base=Path(__file__).resolve().parent
load=lambda path: json.loads(path.read_text(encoding="utf-8"))
def main():
    parser=argparse.ArgumentParser()
    parser.add_argument('source',type=Path)
    parser.add_argument('--link',action='store_true',help='Use local hard links. Treat output as read-only.')
    args=parser.parse_args()
    source=args.source.resolve()
    rows=load(source/'manifest.json')
    index={x['id']:x for x in rows}
    if len(index)!=len(rows): raise ValueError('duplicate HD IDs')
    matches=load(base/'hd.matches.json')
    ids=set(load(base/'planfit.videos.json').values()) | set(matches['native'].values()) | set(matches['extra'].values())
    output=base/'media/hamset-hd'
    output.mkdir(exist_ok=True)
    records={}
    for key in sorted(ids):
        row=index[key]
        if not key.isdecimal() or row['src']!='gif/'+row['name']+'.gif': raise ValueError(key)
        for suffix,relative in [('gif',row['src']),('webp','preview/'+row['name']+'.webp')]:
            src=(source/relative).resolve()
            if not src.is_relative_to(source) or not src.is_file(): raise ValueError(relative)
            if suffix=='gif':
                with src.open('rb') as f: header=f.read(10)
                if (src.stat().st_size!=row['bytes'] or header[:3]!=b'GIF' or
                    int.from_bytes(header[6:8],'little')!=row['width'] or
                    int.from_bytes(header[8:10],'little')!=row['height']): raise ValueError(key)
            dst=output/(key+'.'+suffix)
            if dst.exists():
                if not src.samefile(dst) and sha256(src.read_bytes()).digest()!=sha256(dst.read_bytes()).digest():
                    raise ValueError('Conflicting file: '+str(dst))
            elif args.link: os.link(src,dst)
            else: shutil.copyfile(src,dst)
        records[key]=row
    (base/'hd.assets.json').write_text(json.dumps(records,indent=2)+'\n',encoding='utf-8')
    print(len(records),'unique animations;',sum(x['bytes'] for x in records.values()),'bytes')
if __name__=='__main__': main()
