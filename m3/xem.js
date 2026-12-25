// Bộ xem máy 3D: ghép từng chi tiết, cắt đôi, bung rời, bấm chọn cụm, đường gió.
// Dùng: const v=await May3D.mo(canvas,'g4',CAU_HINH); v.k=0..1 (ghép), v.ex=0..1 (bung), v.cut=0..1 (cắt)
{
const VS=`#version 300 es
in vec3 p;uniform mat4 VP;uniform vec3 lo,off;uniform float sp;out vec3 w;void main(){w=lo+p*sp;vec3 q=w+off;gl_Position=VP*vec4(q,1.);}`;
const GS=`#version 300 es
precision highp float;in vec3 w;uniform vec3 col;uniform float id;uniform vec4 cut;uniform vec3 eye,off;layout(location=0)out vec4 A;layout(location=1)out vec4 N;
void main(){if(cut.w<9e5&&dot(w,cut.xyz)>cut.w)discard;vec3 q=w+off;vec3 n=normalize(cross(dFdx(q),dFdy(q)));float f=0.;if(dot(n,eye-q)<0.)n=-n;
 if(cut.w<9e5&&!gl_FrontFacing){n=cut.xyz;f=1.;}A=vec4(col,id/255.);N=vec4(n*.5+.5,f);}`;
const SS=`#version 300 es
precision mediump float;in vec3 w;uniform vec4 cut;out vec4 o;void main(){if(cut.w<9e5&&dot(w,cut.xyz)>cut.w)discard;o=vec4(1.);}`;
const QS=`#version 300 es
in vec3 p;void main(){gl_Position=vec4(p.xy,0.,1.);}`;
const CS=`#version 300 es
precision highp float;uniform sampler2D A,N,D,D0,F;uniform vec2 res;uniform mat4 IV,VP;uniform vec3 eye,bg;uniform vec4 fl;uniform float sel,al,rad;uniform int shell,trong;out vec4 o;
float dz(vec2 u){float d=texture(D,u).r*2.-1.;return IV[2][3]*d+IV[3][3];}
vec3 wp(vec2 u,float d){vec4 q=IV*vec4(u*2.-1.,d*2.-1.,1.);return q.xyz/q.w;}
float h(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
void main(){vec2 u=gl_FragCoord.xy/res,e=1./res;float d=texture(D,u).r;vec4 a=texture(A,u),n4=texture(N,u);
 if(shell==1){float d0=texture(D0,u).r;if(d>=1.||d>d0)discard;}
 // nét viền: khác cụm, gãy sâu, gãy hướng
 float ed=0.;vec3 n=n4.xyz*2.-1.;vec3 P=wp(u,d);float z=length(P-eye);
 for(int i=0;i<4;i++){vec2 s=(i<2?vec2(i*2-1,0):vec2(0,i*2-5))*e*1.;float d2=texture(D,u+s).r;vec3 P2=wp(u+s,d2);vec3 n2=texture(N,u+s).xyz*2.-1.;float g=0.;
  if((d<1.)!=(d2<1.))g=1.;else if(d<1.){if(abs(dot(P2-P,n))>z*.006)g=1.;if(dot(n,n2)<.72)g=max(g,.75);}ed=max(ed,g);}
 if(d>=1.){float da=0.;vec3 c=bg;vec3 r=normalize(wp(u,.9)-eye);if(r.y<-.001){vec3 q=eye+r*((fl.w-eye.y)/r.y);vec2 f=(q.xz-fl.xy)/fl.z+.5;float s=0.;for(int i=0;i<20;i++){float t=float(i)*2.4+h(gl_FragCoord.xy)*6.28,k=sqrt(float(i)/20.)*.05;s+=texture(F,f+vec2(cos(t),sin(t))*k).r;}
   vec2 m=smoothstep(vec2(0.),vec2(.06),f)*smoothstep(vec2(0.),vec2(.06),1.-f);da=.3*s/20.*m.x*m.y;c*=1.-da;}
  if(trong==1){float aa=max(da,ed*.85);o=vec4(vec3(.04,.12,.16)*(ed*.85)*1.,aa);return;}o=vec4(mix(c,vec3(.04,.12,.16),ed*.85),1.);return;}
 vec3 c=a.rgb;c*=c;
 float ao=0.;if(shell==0){float r0=h(gl_FragCoord.xy)*6.28;for(int i=0;i<24;i++){float t=float(i)*2.4+r0,k=(float(i)+.5)/24.;vec2 s=vec2(cos(t),sin(t)*res.x/res.y)*k*rad/z;float ds=texture(D,u+s).r;if(ds>=1.)continue;vec3 v=wp(u+s,ds)-P;float l=length(v);ao+=max(0.,dot(v/l,n)-.08)*smoothstep(rad*2.5,0.,l);}ao=clamp(ao/24.*2.4,0.,.7);}
 vec3 L=normalize(vec3(.45,.85,.5)),V=normalize(eye-P);L=normalize(L+.35*V);float df=max(0.,dot(n,L));float hs=.5+.5*n.y;
 vec3 lit=c*(.34+.3*hs+.62*df)*(1.-ao)+.10*pow(max(0.,dot(reflect(-L,n),V)),24.);
 if(n4.w>.5)lit=c*.55;
 lit=sqrt(lit);float id=floor(a.a*255.+.5);
 if(sel>0.){if(abs(id-sel)>.5)lit=mix(lit,bg,.72);}
 lit=mix(lit,vec3(.03,.10,.14),ed*(sel>0.&&abs(id-sel)>.5?.25:.72));
 o=vec4(lit,shell==1?max(al,ed*.8):1.);}`;
const sub=(a,b)=>a.map((v,i)=>v-b[i]),dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],nor=a=>{const l=Math.hypot(...a);return a.map(v=>v/l)};
const mul=(a,b)=>{const o=new Float32Array(16);for(let i=0;i<4;i++)for(let j=0;j<4;j++){let s=0;for(let k=0;k<4;k++)s+=a[k*4+j]*b[i*4+k];o[i*4+j]=s}return o};
const inv=m=>{const n=16,a=Array.from({length:4},(_,r)=>[m[r],m[4+r],m[8+r],m[12+r],r===0?1:0,r===1?1:0,r===2?1:0,r===3?1:0]);for(let i=0;i<4;i++){let p=i;for(let r=i+1;r<4;r++)if(Math.abs(a[r][i])>Math.abs(a[p][i]))p=r;[a[i],a[p]]=[a[p],a[i]];const d=a[i][i];for(let c=0;c<8;c++)a[i][c]/=d;for(let r=0;r<4;r++)if(r!==i){const f=a[r][i];for(let c=0;c<8;c++)a[r][c]-=f*a[i][c]}}const o=new Float32Array(16);for(let r=0;r<4;r++)for(let c=0;c<4;c++)o[c*4+r]=a[r][4+c];return o};
const ease=t=>1-(1-t)**3,clamp=t=>Math.max(0,Math.min(1,t));
const script=u=>new Promise((ok,no)=>{const s=document.createElement('script');s.src=u;s.onload=ok;s.onerror=no;document.head.append(s)});
async function giai(D){if(D.pos)return;const b=Uint8Array.from(atob(D.d),c=>c.charCodeAt(0));D.d=null;const u=new Uint8Array(await new Response(new Blob([b]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).arrayBuffer());
 const N=D.nv,M=D.ni,pos=new Uint16Array(N*4);for(let j=0;j<3;j++){let p=0;for(let i=0;i<N;i++){p=(p+(u[j*2*N+i]|u[(j*2+1)*N+i]<<8))&65535;pos[i*4+j]=p}}
 const ix=new Uint32Array(M),o=N*6;let p=0;for(let i=0;i<M;i++){const z=u[o+i]|u[o+M+i]<<8|u[o+2*M+i]<<16;p+=z&1?-(z+1)/2:z/2;ix[i]=p}D.pos=pos;D.ix=ix}
class Xem{
 constructor(cv,D,C){this.cv=cv;this.D=D;this.C=C;this.k=1;this.ex=0;this.cut=0;this.sel=0;this.yaw=C.yaw??.6;this.pit=C.pit??.42;this.zoom=1;this.xray=0;this.bg=C.bg||[.663,.859,.914];
  const g=this.g=cv.getContext('webgl2',{antialias:false,alpha:!!C.nen0,preserveDrawingBuffer:!!C.giu});if(!g)throw Error('webgl2');
  const pr=(v,f)=>{const p=g.createProgram();for(const[t,s]of[[g.VERTEX_SHADER,v],[g.FRAGMENT_SHADER,f]]){const h=g.createShader(t);g.shaderSource(h,s);g.compileShader(h);if(!g.getShaderParameter(h,g.COMPILE_STATUS))throw Error(g.getShaderInfoLog(h));g.attachShader(p,h)}g.bindAttribLocation(p,0,'p');g.linkProgram(p);const u={};for(let i=0,n=g.getProgramParameter(p,g.ACTIVE_UNIFORMS);i<n;i++){const a=g.getActiveUniform(p,i).name;u[a]=g.getUniformLocation(p,a)}return{p,u}};
  this.pg=pr(VS,GS);this.ps=pr(VS,SS);this.pc=pr(QS,CS);
  this.va=g.createVertexArray();g.bindVertexArray(this.va);g.bindBuffer(g.ARRAY_BUFFER,g.createBuffer());g.bufferData(g.ARRAY_BUFFER,D.pos,g.STATIC_DRAW);g.enableVertexAttribArray(0);g.vertexAttribPointer(0,3,g.UNSIGNED_SHORT,true,8,0);g.bindBuffer(g.ELEMENT_ARRAY_BUFFER,g.createBuffer());g.bufferData(g.ELEMENT_ARRAY_BUFFER,D.ix,g.STATIC_DRAW);
  this.vq=g.createVertexArray();g.bindVertexArray(this.vq);g.bindBuffer(g.ARRAY_BUFFER,g.createBuffer());g.bufferData(g.ARRAY_BUFFER,new Float32Array([-1,-1,0,3,-1,0,-1,3,0]),g.STATIC_DRAW);g.enableVertexAttribArray(0);g.vertexAttribPointer(0,3,g.FLOAT,false,0,0);
  this.sf=this.fbo(256,256,1);this.chia();this.size()}
 tex(w,h,i,f,t){const g=this.g,x=g.createTexture();g.bindTexture(g.TEXTURE_2D,x);g.texImage2D(g.TEXTURE_2D,0,i,w,h,0,f,t,null);const q=i===g.DEPTH_COMPONENT24?g.NEAREST:g.LINEAR;g.texParameteri(g.TEXTURE_2D,g.TEXTURE_MIN_FILTER,g.NEAREST);g.texParameteri(g.TEXTURE_2D,g.TEXTURE_MAG_FILTER,g.NEAREST);g.texParameteri(g.TEXTURE_2D,g.TEXTURE_WRAP_S,g.CLAMP_TO_EDGE);g.texParameteri(g.TEXTURE_2D,g.TEXTURE_WRAP_T,g.CLAMP_TO_EDGE);return x}
 fbo(w,h,n){const g=this.g,f=g.createFramebuffer(),c=[];for(let i=0;i<n;i++)c.push(this.tex(w,h,g.RGBA8,g.RGBA,g.UNSIGNED_BYTE));const d=this.tex(w,h,g.DEPTH_COMPONENT24,g.DEPTH_COMPONENT,g.UNSIGNED_INT);g.bindFramebuffer(g.FRAMEBUFFER,f);c.forEach((x,i)=>g.framebufferTexture2D(g.FRAMEBUFFER,g.COLOR_ATTACHMENT0+i,g.TEXTURE_2D,x,0));g.framebufferTexture2D(g.FRAMEBUFFER,g.DEPTH_ATTACHMENT,g.TEXTURE_2D,d,0);g.drawBuffers(c.map((_,i)=>g.COLOR_ATTACHMENT0+i));return{f,c,d,w,h}}
 size(){const g=this.g,r=this.cv.getBoundingClientRect(),q=this.C.ss||Math.min(2,Math.max(1.5,devicePixelRatio||1)),w=Math.max(2,Math.round((this.C.w||r.width)*q)),h=Math.max(2,Math.round((this.C.h||r.height)*q));if(this.W===w&&this.H===h)return;this.W=w;this.H=h;this.cv.width=w;this.cv.height=h;for(const f of[this.f1,this.f2])if(f){g.deleteFramebuffer(f.f);[...f.c,f.d].forEach(t=>g.deleteTexture(t))}this.f1=this.fbo(w,h,2);this.f2=this.fbo(w,h,2)}
 // chia lịch lắp: cụm theo thứ tự C.cum, trong cụm lắp lần lượt từng chi tiết
 chia(){const D=this.D,C=this.C,P=D.p,box=P.map(([,v,n])=>{const lo=[1e9,1e9,1e9],hi=[-1e9,-1e9,-1e9];for(let i=v;i<v+n;i++)for(let j=0;j<3;j++){const x=D.lo[j]+D.pos[i*4+j]/65535*D.span;if(x<lo[j])lo[j]=x;if(x>hi[j])hi[j]=x}return{lo,hi}});
  const all=q=>{const lo=[1e9,1e9,1e9],hi=[-1e9,-1e9,-1e9];q.forEach(b=>{for(let j=0;j<3;j++){lo[j]=Math.min(lo[j],b.lo[j]);hi[j]=Math.max(hi[j],b.hi[j])}});return{lo,hi,c:lo.map((v,j)=>(v+hi[j])/2)}};
  this.hop=all(box);this.R=Math.hypot(...sub(this.hop.hi,this.hop.lo))/2;const n=C.cum.length;this.part=[];
  C.cum.forEach((c,ci)=>{const ids=P.map((p,i)=>i).filter(i=>c.g.includes(D.g[P[i][0]].replace(/^\D*\d*\D*?(?=\d\d_)/,'').slice(0,2))),B=all(ids.map(i=>box[i]));c.hop=B;c.n=ids.length;const d=c.d.map(v=>v*this.R);
   const key=i=>dot(box[i].lo.map((v,j)=>v+box[i].hi[j]),c.d);ids.sort((a,b)=>key(a)-key(b));const m=ids.length;
   ids.forEach((i,j)=>{const s=(ci+.62*(m>1?j/(m-1):0))/n,e=s+.38/n,ce=box[i].lo.map((v,a)=>(v+box[i].hi[a])/2);const sp=sub(ce,B.c).map(v=>v*(c.xoe??.35));this.part.push({i:P[i][3],n:P[i][4],id:ci+1,s,e,d,sp,vo:!!c.vo,col:mau(c,P[i].slice(5))})})})}
 off(p){const u=ease(clamp((this.k-p.s)/(p.e-p.s))),a=(1-u)*.8,b=this.ex;return p.d.map((v,j)=>v*(a+b)+p.sp[j]*b)}
 cam(){const c=this.hop.c,C=this.C,asp=this.W/this.H,f=1/Math.tan(.25),R=this.R*(1+this.ex*(C.exz??.95));const dist=R*(C.gan??.84)*f/Math.min(1,asp/(C.rong??1))/this.zoom*1.02;const cy=Math.cos(this.yaw),sy=Math.sin(this.yaw),cp=Math.cos(this.pit),sp=Math.sin(this.pit);
  const t=C.nhin?c.map((v,i)=>v+C.nhin[i]*this.R):c,e=[t[0]+dist*cp*sy,t[1]+dist*sp,t[2]+dist*cp*cy];const z=nor(sub(e,t)),x=nor(cross([0,1,0],z)),y=cross(z,x);const N=Math.max(.05,dist-R*2.2),F=dist+R*3;
  const V=new Float32Array([x[0],y[0],z[0],0,x[1],y[1],z[1],0,x[2],y[2],z[2],0,-dot(x,e),-dot(y,e),-dot(z,e),1]),P=new Float32Array([f/asp,0,0,0,0,f,0,0,0,0,(F+N)/(N-F),-1,0,0,2*F*N/(N-F),0]);
  this.eye=e;this.VP=mul(P,V);this.IV=inv(this.VP)}
 chieu(p){const m=this.VP,w=m[3]*p[0]+m[7]*p[1]+m[11]*p[2]+m[15];return[(m[0]*p[0]+m[4]*p[1]+m[8]*p[2]+m[12])/w*.5+.5,.5-(m[1]*p[0]+m[5]*p[1]+m[9]*p[2]+m[13])/w*.5]}
 ve(){const g=this.g,D=this.D,C=this.C;this.size();this.cam();const ax=C.cat||[0,0,1],h=this.hop,ends=[dot(h.hi,ax),dot(h.lo,ax)],hi=Math.max(...ends),lo=Math.min(...ends);const cd=this.cut>0?hi-(hi-lo)*this.cut*(C.catsau??.42)+.001:1e6;
  const vis=this.part.filter(p=>this.k>p.s),cum=C.cum;
  const pass=(pr,list,VP)=>{g.useProgram(pr.p);g.uniformMatrix4fv(pr.u.VP,false,VP);g.uniform3fv(pr.u.lo,D.lo);g.uniform1f(pr.u.sp,D.span);if(pr.u.eye)g.uniform3fv(pr.u.eye,this.eye);g.bindVertexArray(this.va);for(const p of list){const o=this.off(p);g.uniform3fv(pr.u.off,o);const c=cum[p.id-1];g.uniform4f(pr.u.cut,ax[0],ax[1],ax[2],c.khongcat?1e6:cd);if(pr.u.col){g.uniform3fv(pr.u.col,p.col);g.uniform1f(pr.u.id,p.id)}g.drawElements(g.TRIANGLES,p.n,g.UNSIGNED_INT,p.i*4)}};
  g.enable(g.DEPTH_TEST);g.disable(g.BLEND);g.disable(g.CULL_FACE);g.clearColor(0,0,0,0);
  // bóng đổ nền: nhìn từ trên xuống
  const S=this.R*3.2,c=h.c;g.bindFramebuffer(g.FRAMEBUFFER,this.sf.f);g.viewport(0,0,256,256);g.clear(g.COLOR_BUFFER_BIT|g.DEPTH_BUFFER_BIT);
  pass(this.ps,vis,new Float32Array([2/S,0,0,0,0,0,1/S,0,0,2/S,0,0,-2*c[0]/S,-2*c[2]/S,-c[1]/S,1]));
  const sh=this.xray>0?vis.filter(p=>p.vo):[],op=this.xray>0?vis.filter(p=>!p.vo):vis;
  for(const[f,l]of[[this.f1,op],[this.f2,sh]]){g.bindFramebuffer(g.FRAMEBUFFER,f.f);g.viewport(0,0,this.W,this.H);g.clear(g.COLOR_BUFFER_BIT|g.DEPTH_BUFFER_BIT);if(l.length)pass(this.pg,l,this.VP)}
  g.bindFramebuffer(g.FRAMEBUFFER,null);g.viewport(0,0,this.W,this.H);g.disable(g.DEPTH_TEST);const u=this.pc.u;g.useProgram(this.pc.p);g.bindVertexArray(this.vq);
  const T=(n,t,l)=>{g.activeTexture(g.TEXTURE0+n);g.bindTexture(g.TEXTURE_2D,t);g.uniform1i(l,n)};g.uniform2f(u.res,this.W,this.H);g.uniformMatrix4fv(u.IV,false,this.IV);g.uniform3fv(u.eye,this.eye);g.uniform3fv(u.bg,this.bg);g.uniform4f(u.fl,c[0],c[2],S,h.lo[1]-.002);g.uniform1f(u.sel,this.sel);g.uniform1i(u.trong,C.nen0&&C.nentrong?1:0);g.uniform1f(u.rad,this.R*.09);T(4,this.sf.c[0],u.F);T(3,this.f1.d,u.D0);
  const comp=(f,s)=>{T(0,f.c[0],u.A);T(1,f.c[1],u.N);T(2,f.d,u.D);g.uniform1i(u.shell,s);g.uniform1f(u.al,s?1-this.xray*.84:1);g.drawArrays(g.TRIANGLES,0,3)};comp(this.f1,0);if(sh.length){g.enable(g.BLEND);g.blendFuncSeparate(g.SRC_ALPHA,g.ONE_MINUS_SRC_ALPHA,g.ONE,g.ONE_MINUS_SRC_ALPHA);comp(this.f2,1);g.disable(g.BLEND)}}
 cham(x,y){const g=this.g,b=new Uint8Array(4),X=Math.round(x*this.W),Y=Math.round((1-y)*this.H);for(const f of this.xray>0?[this.f1,this.f2]:[this.f1]){g.bindFramebuffer(g.FRAMEBUFFER,f.f);g.readBuffer(g.COLOR_ATTACHMENT0);g.readPixels(X,Y,1,1,g.RGBA,g.UNSIGNED_BYTE,b);if(b[3])break}g.bindFramebuffer(g.FRAMEBUFFER,null);return b[3]}
 dang(){const n=this.C.cum.length,i=Math.min(n-1,Math.floor(this.k*n));return{i,ten:this.C.cum[i].ten,xong:this.k>=1}}
}
const hx=s=>[1,3,5].map(i=>parseInt(s.slice(i,i+2),16)/255);
const mau=(c,o)=>{const m=c.mau;if(typeof m==='string')return hx(m);const k=o.slice(0,3).join();return hx(m[k]||m['*'])};
window.May3D={goc:'m3/',tai:{},async mo(cv,ten,C){await(this.tai[ten]??=(async()=>{if(!window.M3?.[ten])await script(this.goc+ten+'.js');await giai(M3[ten])})());return new Xem(cv,M3[ten],C)}};
}
