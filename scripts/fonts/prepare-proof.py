#!/usr/bin/env python3
"""Prepare temporary, frozen-content font proofs; never called by the build."""
import argparse,json,re,shutil
from pathlib import Path
ROOT=Path(__file__).resolve().parents[2]
p=argparse.ArgumentParser();p.add_argument('--captures',type=Path,required=True);p.add_argument('--candidate',action='append',default=[],help='name=/absolute/output-folder');p.add_argument('--inputs',type=Path,default=Path('/private/tmp/car360-font-inputs'));args=p.parse_args()
manifest=json.loads((ROOT/'scripts/fonts/sources.json').read_text());out=ROOT/'public/__font-proof';out.mkdir(exist_ok=True)
baseline=out/'baseline/fonts';baseline.mkdir(parents=True,exist_ok=True);baseline_css=manifest['baselineCss']
for record in manifest['baseline']:
 shutil.copyfile(args.inputs/record['file'],baseline/record['file']);baseline_css=baseline_css.replace(record['url'],'/__font-proof/baseline/fonts/'+record['file'])
variants={'baseline':(baseline_css,[])}
for value in args.candidate:
 name,directory=value.split('=',1);directory=Path(directory);dest=out/name/'fonts';dest.mkdir(parents=True,exist_ok=True)
 for source in directory.glob('*.woff2'):shutil.copyfile(source,dest/source.name)
 metrics=json.loads((directory/'metrics.json').read_text());css=(directory/'font-faces.css').read_text().replace('/fonts/',f'/__font-proof/{name}/fonts/');preloads=[f'/__font-proof/{name}/fonts/'+r['file'] for r in metrics['outputs'] if r['section']=='core' and r['font']!='mono-500'];variants[name]=(css,preloads)
about=json.loads((args.captures/'about.json').read_text());captures={name:json.loads((args.captures/(name+'.json')).read_text()) for name in ['home','parts','v8','about','walkthrough']}
specimen='''<main class="site-shell"><h1>Font rendering proof</h1><p>Code, italics, accents and component typography from the same frozen content.</p><section class="part-reference"><h2>Énergie mécanique — Français, Español, Português, Deutsch</h2><p style="font-size:24px">ÀV ÄV ÅT ÉT WÖ To AV fi fl ffi ff office efficient — “quotes” ‘apostrophes’ … © · ‐</p><p>áàâäãåæçèéêëìíîïñòóôöõøœùúûüýÿ Āā Ăă Ąą Ćć Čč Ďď Đđ Ęę Ğğ İı Łł Ńń Œœ Őő Řř Śś Şş Šš Ťť Ůů Űű Źź Żż Žž ẹ Ẹ ṣ Ṣ ọ Ọ</p><p>Combining marks: é Å ç İ ạ; nonbreaking hyphen: four‑stroke; automatic hyphen glyph: ‐.</p><p style="font-size:24px"><em>Italic text with <strong>bold inside italics</strong> and fi fl ffi: Électricité ÀV.</em></p><p style="font-weight:450;font-size:24px">450 override: efficient ÀV mécanique 0123456789.</p><p style="font-weight:550;font-size:24px">550 override: efficiency moteurs 0123456789.</p><p style="font-weight:650;font-size:24px">650 override: ÄV components 0123456789.</p><code class="revision">const torque = rpm * 2; // ± 12.5 → 1234567890</code><p style="font-family:'IBM Plex Mono',monospace;font-size:18px">Mono <em>italic <strong>bold within italic: ÀV fi ffi 019</strong></em></p><p style="font-variant-numeric:tabular-nums">Tabular setting: 0123456789 1111 8888.</p><p lang="de" style="width:180px;hyphens:auto">Kraftfahrzeugmechaniker Kraftübertragung Fahrzeugwartung</p><p style="font-size:24px">中文汽车零件 日本語の自動車 한국어 자동차 — CJK system fallback</p><div class="panel-heading">Component heading 550</div><div class="intro-status">YOUR CURIOSITY, IN 3D</div><div class="count">122</div></section></main>'''
css='\n'.join(about['css'])
def new_capture(body):return {'html':'<!doctype html><html lang="en" data-theme="dark"><head><meta charset="utf-8"></head><body>'+body+'</body></html>','css':[css]}
captures['specimens']=new_capture(specimen)
captures['core-only']=new_capture('<main class="site-shell"><h1>Understand what moves you.</h1><p>ASCII text — “curly quotes” … © · ‐</p><div class="intro-status">POWERTRAIN / 01</div></main>')
captures['extended']=new_capture('<main class="site-shell"><h1>Énergie ÀV mécanique Āā Łł Żż</h1><p>Español Português Français — ÉT WÖ Ğğ</p><div class="intro-status">MÉCANIQUE Ā Ł Ż</div></main>')
captures['cjk']=new_capture('<main class="site-shell"><h1>中文汽车零件</h1><p>日本語の自動車 한국어 자동차</p></main>')
ready_script='''<script>document.body.getBoundingClientRect();document.fonts.ready.then(()=>requestAnimationFrame(()=>requestAnimationFrame(()=>{const f=[];document.fonts.forEach(x=>f.push({family:x.family,weight:x.weight,range:x.unicodeRange,status:x.status}));const r={faces:f,resources:performance.getEntriesByType('resource').filter(x=>/\\.woff2/.test(x.name)).map(x=>({url:x.name,bytes:x.encodedBodySize,transfer:x.transferSize})),preloads:[...document.querySelectorAll('link[as=font]')].map(x=>x.href)};document.querySelector('#font-proof-report').textContent=JSON.stringify(r);document.querySelector('#font-proof-ready').hidden=false;})));</script>'''
for name,capture in captures.items():
 for theme in ['dark','light']:
  for variant,(faces,preloads) in variants.items():
   target=out/variant/(name+'-'+theme+'.html');target.parent.mkdir(exist_ok=True)
   css='\n'.join(capture['css']);css=re.sub(r'@import\s+(?:url\([^)]*fonts\.googleapis[^)]*\)|[\"\'][^\"\']*fonts\.googleapis[^\"\']*[\"\'])\s*;','',css)
   html=capture['html'];html=re.sub(r'data-theme="[^"]+"','data-theme="'+theme+'"',html);html=re.sub(r'<link[^>]+rel="(?:preload|prefetch|modulepreload)"[^>]*>','',html)
   head='<meta name="viewport" content="width=device-width, initial-scale=1">'+''.join('<link rel="preload" as="font" type="font/woff2" crossorigin="anonymous" href="'+u+'">' for u in preloads)+'<style>'+faces+'\n'+css+'\n*,*::before,*::after{animation:none!important;transition:none!important;caret-color:transparent!important}#font-proof-ready,#font-proof-report{display:none!important}</style>'
   html=html.replace('</head>',head+'</head>').replace('</body>','<span id="font-proof-ready" hidden></span><pre id="font-proof-report"></pre>'+ready_script+'</body>');target.write_text(html)
print('Prepared',len(captures)*2*len(variants),'frozen-content proof pages at /__font-proof/')
