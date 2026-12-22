# Builds assets/pack.json from the Fusion export (manifest.json + meshes.bin).
# Output frame: millimetres, Y-up, satellite centred on X/Z, bottom plate underside at Y=0.
#   three.x = fusion.x - 300 ; three.y = fusion.z ; three.z = -(fusion.y - 50)
import json, base64, os, re, sys
ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
import numpy as np
A=ROOT+'/assets/'
man=json.load(open(A+'manifest.json')); blob=open(A+'meshes.bin','rb').read()
def load(e):
    o=e['off']; nv=e['nv']; nt=e['nt']
    pos=np.frombuffer(blob,dtype='<f4',count=nv*3,offset=o).reshape(-1,3)*10.0
    nrm=np.frombuffer(blob,dtype='<f4',count=nv*3,offset=o+nv*12).reshape(-1,3)
    idx=np.frombuffer(blob,dtype='<u4',count=nt*3,offset=o+nv*24).reshape(-1,3)
    return pos.copy(),nrm.copy(),idx.copy()
def yup(p,off=(300.0,50.0)):
    return np.stack([p[:,0]-off[0], p[:,2], -(p[:,1]-off[1])],1)
def yupn(n): return np.stack([n[:,0], n[:,2], -n[:,1]],1)
def b64(a): return base64.b64encode(a.tobytes()).decode()
def enc(pos,nrm,idx):
    mn=pos.min(0); mx=pos.max(0); ext=np.maximum(mx-mn,1e-6)
    q=np.round((pos-mn)/ext*65535).astype('<u2')
    n8=np.clip(np.round(nrm*127),-127,127).astype('i1')
    it=idx.astype('<u2') if len(pos)<65536 else idx.astype('<u4')
    return {'min':[round(float(v),3) for v in mn],'max':[round(float(v),3) for v in mx],'nv':int(len(pos)),'nt':int(len(idx)),
            'pos':b64(q),'nrm':b64(n8),'idx':b64(it),'idx32':bool(len(pos)>=65536)}
parts=[]
ID={ 'нижняя плита':'plate_bottom','средняя плита':'plate_mid','верхняя плита':'plate_top'}
def pid(name):
    n=name.replace('Сборка 2U - ','')
    f=None
    m=re.match(r'этаж (\d) - (.*)',n)
    if m: f=int(m.group(1)); n=m.group(2)
    c=''
    m2=re.search(r'(X[+-]Y[+-]|X[+-]|Y[+-])$',n)
    if m2: c=m2.group(1).replace('+','p').replace('-','m'); n=n[:m2.start()].strip()
    table={'нижняя плита':'plate_bottom','средняя плита':'plate_mid','верхняя плита':'plate_top','панель':'panel','оргстекло':'plexi',
           'держатель батареи':'batt_holder','рейка':'rail','держатель платы':'board_holder','аккумуляторный блок (BMS)':'batt_block',
           'плата 1 (болванка)':'board2_pcb','плата 2 (болванка)':'board3_pcb','плата 0 на средней плите (болванка)':'board1_pcb',
           'LM2596S - плата':'lm_pcb','LM2596S - микросхема':'lm_ic','LM2596S - дроссель':'lm_inductor','LM2596S - потенциометр':'lm_pot',
           'LM2596S - конденсатор вход':'lm_cap_in','LM2596S - конденсатор выход':'lm_cap_out',
           '18650 3S - ячейка 1':'cell1','18650 3S - ячейка 2':'cell2','18650 3S - ячейка 3':'cell3','стальной стержень ø6':'rod'}
    base=table[n]
    s=base+(f'_f{f}' if f and base in('panel','plexi','rail') else '')+(('_'+c) if c else '')
    return s,f
for e in man:
    if e['group']=='root' and e['name'].startswith('Сборка 2U'):
        p,n,i=load(e); s,f=pid(e['name'])
        d=enc(yup(p),yupn(n),i); d.update(id=s,src=e['name'],floor=f,color=e['color'][:3],appearance=e['appearance'])
        parts.append(d)
# ---- Board 1 detail components (local frames: origin = footprint centre on the board top surface, Y up, +X = fusion X, +Z = -fusion Y)
occ={}
for e in man:
    if e['group']!='root': occ.setdefault(e['group'].split('+')[-1],[]).append(e)
pcb=occ['cubesat1_PCB:1'][0]; pb=np.array(pcb['bb'])*10
pc=np.array([(pb[0]+pb[3])/2,(pb[1]+pb[4])/2]); ptop=pb[5]; pbot=pb[2]
print('PCB bb mm',pb)
comp={}
def addcomp(key,ents,classify=None):
    P=[];N=[];I=[];groups={}
    for e in ents:
        p,n,i=load(e)
        g=classify(e,p) if classify else 'main'
        groups.setdefault(g,[]).append((p,n,i))
    allp=np.concatenate([p for g in groups.values() for p,_,_ in g])
    mn=allp.min(0); mx=allp.max(0)
    info={'fusion_bb_mm':[round(float(v),2) for v in np.concatenate([mn,mx])],
          'rel_to_pcb_centre_xy':[round(float((mn[0]+mx[0])/2-pc[0]),2), round(float((mn[1]+mx[1])/2-pc[1]),2)],
          'z_rel_pcb_top':[round(float(mn[2]-ptop),2), round(float(mx[2]-ptop),2)], 'sub':{}}
    org=np.array([(mn[0]+mx[0])/2,(mn[1]+mx[1])/2,0.0])
    for g,lst in groups.items():
        off=0;PP=[];NN=[];II=[]
        for p,n,i in lst:
            q=p-org; PP.append(np.stack([q[:,0],q[:,2]-ptop,-q[:,1]],1)); NN.append(yupn(n)); II.append(i+off); off+=len(p)
        info['sub'][g]=enc(np.concatenate(PP),np.concatenate(NN),np.concatenate(II))
    comp[key]=info
def esp_class(e,p):
    d=p.max(0)-p.min(0); dx,dy,dz=d
    if dx>40 and dy>20 and dz<2.2: return 'pcb'
    if dz<1.2 and dx>10 and dy>10: return 'pcb'
    if 12<dx<20 and 10<dy<20 and 2<dz<4.5: return 'shield'
    if dz>6 and dx<1.2 and dy<1.2: return 'pin'
    if dz>1.5 and (dx>30 or dy>30) and min(dx,dy)<3.2: return 'header_plastic'
    return 'smd'
addcomp('esp32',occ['ESP32-DEVKIT-V1:1'],esp_class)
addcomp('header_1x10',occ['PinHeader_1x10_P254mm_Vertical:1'])
addcomp('header_1x07',occ['PinHeader_1x07_P254mm_Vertical:1'])
caps=occ['CP_Radial_D63mm_P250mm:1']
addcomp('cap_a',[caps[0]]); addcomp('cap_b',[caps[1]])
from collections import Counter
import collections
cls=collections.Counter()
for e in occ['ESP32-DEVKIT-V1:1']:
    p,_,_=load(e); cls[esp_class(e,p)]+=1
print(cls)
for k,v in comp.items(): print(k,v['rel_to_pcb_centre_xy'],v['z_rel_pcb_top'],v['fusion_bb_mm'],{g:s['nt'] for g,s in v['sub'].items()})
# loose printed parts that are not in the 2U assembly but exist in the file (kept for reference only)
out={'units':'mm','frame':'Y-up; X=fusionX-300; Y=fusionZ; Z=-(fusionY-50)','parts':parts,'board1_components':comp,
     'pcb_size_mm':[round(float(pb[3]-pb[0]),2),round(float(pb[4]-pb[1]),2),round(float(ptop-pbot),2)]}
recs=[{'kind':'meta','units':'mm','frame':out['frame'],'pcb_size_mm':out['pcb_size_mm'],'satellite_bbox':{'min':[-50,0,-50],'max':[50,194,50]}}]
for p in parts: recs.append(dict(kind='part',**p))
for k,v in comp.items():
    for g,sv in v['sub'].items():
        recs.append(dict(kind='comp',key=k,sub=g,centre_on_board_xz=[v['rel_to_pcb_centre_xy'][0],-v['rel_to_pcb_centre_xy'][1]],cad_y_rel_board_top=v['z_rel_pcb_top'],**sv))
with open(ROOT+'/site/assets/pack.json','w') as f:
    f.write('[\n'+',\n'.join(json.dumps(r,ensure_ascii=False,separators=(',',':')) for r in recs)+'\n]\n')
A=ROOT+'/site/assets/'
import os; print('pack bytes',os.path.getsize(A+'pack.json'),'parts',len(parts),'tris',sum(p['nt'] for p in parts))
print([p['id'] for p in parts])
