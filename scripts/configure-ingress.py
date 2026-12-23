#!/usr/bin/env python3
"""Prepara una ruta host sin reemplazar las rutas existentes. Solo escribe con --apply."""
import argparse,json,subprocess
parser=argparse.ArgumentParser()
parser.add_argument('environment',choices=['dev','stg'])
parser.add_argument('--apply',action='store_true')
a=parser.parse_args()
cluster,ingress,domain={'dev':('develop','ingress','partners.seekerdev.com'),'stg':('staging','ingress-staging','partners.seekertest.com')}[a.environment]
k=['kubectl','--context','gke_essential-storm-453521-p9_us-central1_'+cluster,'-n','default']
d=json.loads(subprocess.check_output(k+['get','ingress',ingress,'-o','json']))
rule={'host':domain,'http':{'paths':[{'path':'/*','pathType':'ImplementationSpecific','backend':{'service':{'name':'portalafiliados-service','port':{'number':80}}}}]}}
existing=next((r for r in d['spec'].get('rules',[]) if r.get('host')==domain),None)
if existing:
 if existing!=rule:raise SystemExit('Ya existe una ruta distinta para '+domain+'; revisar sin sobrescribir')
 print('Ruta correcta ya existente: '+domain)
else:
 # Evitar aplicar si alguien modifica el ingress entre lectura y escritura.
 patch=[{'op':'test','path':'/metadata/resourceVersion','value':d['metadata']['resourceVersion']},{'op':'add','path':'/spec/rules/-','value':rule}]
 if a.apply:
  subprocess.run(k+['patch','ingress',ingress,'--type=json','--patch-file=/dev/stdin'],input=json.dumps(patch),text=True,check=True)
 else:
  print(json.dumps({'ingress':ingress,'context':k[2],'patch':patch},indent=2))
