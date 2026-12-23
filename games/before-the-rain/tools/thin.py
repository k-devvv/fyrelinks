# Thins a .gvrm's points and drops its view-dependent colour. python -I thin.py in.gvrm out.gvrm <points to keep, 0 = all>
import sys,struct,json,gzip,numpy as np
src,out,keep=sys.argv[1],sys.argv[2],int(sys.argv[3]);b=open(src,'rb').read();n=struct.unpack('<I',b[12:16])[0];j=json.loads(b[20:20+n]);B=b[28+n:]
V=[B[v['byteOffset']:v['byteOffset']+v['byteLength']] for v in j['bufferViews']];ext=j['meshes'][0]['primitives'][0]['extensions']['KHR_gaussian_splatting']['extensions'];z=next(iter(ext.values()))['bufferView'];assert z==0
r=gzip.decompress(V[0]);magic,ver,N,sh,fb,fl,_=struct.unpack('<4sIIBBBB',r[:16]);rb=4 if ver>=3 else 3;S={0:0,1:9,2:24,3:45}[sh];assert len(r)==16+N*(16+rb+S),(ver,sh,len(r),N)
p=16;P=[]
for w in (9,1,3,3,rb):P.append(np.frombuffer(r,np.uint8,N*w,p).reshape(N,w).copy());p+=N*w
pos,al,col,sc,rot=P
if keep and keep<N:
    s=np.sort(np.exp(sc/16-10),1);a=al[:,0]/255;w=np.sqrt(s[:,2]*s[:,1])*a**.7+1e-7;c=1.0
    for _ in range(40):c*=keep/np.minimum(1,c*w).sum()
    q=np.minimum(1,c*w);rng=np.random.default_rng(3);u=np.cumsum(q)+rng.random()  # even picking along the file's own (spatial) order
    raw=pos.reshape(N,3,3).astype(np.int32);xyz=raw[:,:,0]|raw[:,:,1]<<8|raw[:,:,2]<<16;xyz=np.where(xyz>=1<<23,xyz-(1<<24),xyz)/(1<<fb);g=np.floor((xyz-xyz.min(0))/.02).astype(np.int64);o=np.lexsort((xyz[:,1],g[:,2],g[:,0],g[:,1]));u=np.empty(N);cu=np.cumsum(q[o])+rng.random();u[o]=np.floor(cu)-np.floor(cu-q[o])
    k=u>0;m=np.minimum(1.55,q[k]**-.42);sc2=np.clip(sc[k]+np.round(16*np.log(m))[:,None],0,255).astype(np.uint8);pos,al,col,sc,rot=pos[k],al[k],col[k],sc2,rot[k]
else:k=np.ones(N,bool)
M=int(k.sum());raw=struct.pack('<4sIIBBBB',magic,ver,M,0,fb,fl,0)+b''.join(x.tobytes() for x in (pos,al,col,sc,rot))
V[0]=gzip.compress(raw,9)
for i in (1,2,3):V[i]=np.frombuffer(V[i],np.uint8).reshape(N,-1)[k].tobytes()
off=0;blob=b''
for v,d in zip(j['bufferViews'],V):v['byteOffset']=off;v['byteLength']=len(d);d+=b'\0'*(-len(d)%4);blob+=d;off+=len(d)
for a in j['accessors']:
    if a.get('count')==N:a['count']=M
j['buffers'][0]['byteLength']=len(blob);h=json.dumps(j,separators=(',',':')).encode();h+=b' '*(-len(h)%4)
open(out,'wb').write(b'glTF'+struct.pack('<II',2,28+len(h)+len(blob))+struct.pack('<I4s',len(h),b'JSON')+h+struct.pack('<I4s',len(blob),b'BIN\0')+blob);print(out,N,'->',M,'v',ver,'sh',sh,len(b),'->',28+len(h)+len(blob))
