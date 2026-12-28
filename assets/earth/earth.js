/* Earth emerging from the dark. One full-screen WebGL2 quad: the globe is ray-traced per pixel,
   so it stays sharp at any size. The air is a real scattering model (blue limb, warm light at sunset), the clouds shade themselves and the ground, and the sky has three depths of faint stars. Textures: NASA Blue Marble oceans and clouds (public domain); land and night lights at 8K from
   Solar System Scope (CC BY 4.0, colour-matched and composited).
   Falls back to the static poster when WebGL2 is missing or motion is reduced. */
(function () {
  var host = document.querySelector('.space');
  if (!host) return;
  var cv = host.querySelector('canvas');
  var still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var gl = cv.getContext('webgl2', { antialias: false, alpha: false, powerPreference: 'high-performance' });
  if (!gl) { host.classList.add('static'); return; }

  var base = cv.getAttribute('data-base') || 'assets/earth/';
  /* texture tier: 8K only on true desktop-class screens. Tablets/phones get 4K/2K, because
     iOS and iPadOS Safari cannot reliably decode the 33.6MP 8K JPEGs and silently fail. */
  var sLong = Math.max(screen.width, screen.height), sShort = Math.min(screen.width, screen.height);
  var px = sLong * (window.devicePixelRatio || 1);
  var maxTex = gl.getParameter(gl.MAX_TEXTURE_SIZE);
  var touch = (navigator.maxTouchPoints || 0) > 0;
  var iOS = /iP(hone|ad|od)/.test(navigator.userAgent) ||
            (navigator.platform === 'MacIntel' && (navigator.maxTouchPoints || 0) > 1);
  var mob = sShort < 600;
  var res = (mob || maxTex < 4096) ? '2k'
          : (!iOS && !touch && sShort >= 1100 && px >= 2600 && maxTex >= 8192) ? '8k'
          : '4k';
  /* if a tier's textures fail to decode, step down a tier rather than falling to the static poster */
  var CHAIN = res === '8k' ? ['8k', '4k', '2k'] : res === '4k' ? ['4k', '2k'] : ['2k'];

  var VS = '#version 300 es\nin vec2 p;void main(){gl_Position=vec4(p,0.,1.);}';
  var FS = [
    "#version 300 es",
    "precision highp float;",
    "uniform sampler2D uDay,uNight,uCloud,uSurf;",
    "uniform vec2 uRes;uniform vec3 uGeo;uniform float uSpin,uCloudSpin,uIntro,uTime,uDpr;uniform vec2 uTilt;uniform vec4 uBolt[3];",
    "out vec4 o;",
    "const float PI=3.14159265;",
    "const float HR=.0042,HM=.0018,RT=1.032,RC=1.004;",
    "const vec3 BR=vec3(.050,.118,.285);",
    "const vec3 BO=vec3(.018,.034,.002);",
    "const float BM=.012;",
    "float h21(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}",
    "float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y);}",
    "float fbm(vec2 p){float a=.5,s=0.;for(int i=0;i<4;i++){s+=a*vn(p);p=mat2(1.6,1.2,-1.2,1.6)*p+3.1;a*=.5;}return s;}",
    "mat3 rx(float a){float c=cos(a),s=sin(a);return mat3(1,0,0,0,c,s,0,-s,c);}",
    "mat3 ry(float a){float c=cos(a),s=sin(a);return mat3(c,0,-s,0,1,0,s,0,c);}",
    "mat3 rz(float a){float c=cos(a),s=sin(a);return mat3(c,s,0,-s,c,0,0,0,1);}",
    "vec2 wrapd(vec2 d){d.x-=floor(d.x+.5);return d;}",
    "float lum(vec3 c){return dot(c,vec3(.2126,.7152,.0722));}",
    "vec2 ll(vec3 w){return vec2(atan(w.x,w.z)/(2.*PI)+.5,.5-asin(clamp(w.y,-1.,1.))/PI);}",
    "/* stars: three depths, true-to-life brightness spread (many faint, few bright), a trace of the Milky Way */",
    "vec3 layer(vec2 f,float cell,float keep,float gain,float seed){",
    "  vec2 g=floor(f/cell);float h=h21(g+seed);if(h>keep)return vec3(0.);",
    "  vec2 at=(vec2(h21(g+seed+3.7),h21(g+seed+9.2))*.7+.15)*cell;",
    "  float r=length(f-g*cell-at)/uDpr,m=h21(g+seed+5.3),k=h21(g+seed+1.9);",
    "  float b=pow(m,5.)*1.5+.07,sz=.55+.5*pow(m,7.);",
    "  float tw=1.+.12*sin(uTime*(.5+k*1.3)+k*50.);",
    "  vec3 tint=k<.55?mix(vec3(.74,.84,1.),vec3(1.),k/.55):mix(vec3(1.),vec3(1.,.84,.66),(k-.55)/.45);",
    "  return tint*b*tw*gain*exp(-r*r/(sz*sz));}",
    "vec3 sky(vec2 f){",
    "  vec2 u=f/uRes.y,dr=vec2(uTime*.12,0.)*uDpr;vec2 pl=uTilt*uDpr;",
    "  float band=(u.y-.30-u.x*.42);float mw=exp(-band*band*9.);",
    "  float cl=fbm(u*3.2+4.),du=fbm(u*7.+11.);",
    "  vec3 c=vec3(.0006,.0011,.0027);",
    "  c+=mix(vec3(.55,.66,1.),vec3(1.,.86,.72),cl)*mw*smoothstep(.25,.85,cl)*(1.-.75*smoothstep(.45,.72,du))*.0085;",
    "  c+=layer(f+dr*.3+pl*40.,9.*uDpr,.05+.13*mw*cl,.22,1.);",
    "  c+=layer(f+dr*.6+pl*90.,26.*uDpr,.22,.6,17.);",
    "  c+=layer(f+dr+pl*160.,96.*uDpr,.34,1.25,41.);",
    "  /* quieter behind the words */",
    "  float wide=step(1.05,uRes.x/uRes.y);",
    "  return c*mix(1.,mix(.42,1.,smoothstep(.30,.56,f.x/uRes.x)),wide);}",
    "/* sunlight left after crossing the air (Chapman approximation) */",
    "float chap(float h,float r,float H,float c){float X=r/H,k=sqrt(1.5708*X),dn=exp(-h/H);",
    "  if(c>=0.)return dn*k/((k-1.)*c+1.);",
    "  float s=sqrt(max(1.-c*c,0.)),x0=s*X,r0=s*r;return 2.*sqrt(1.5708*x0)*exp(min((1.-r0)/H,30.))-dn*k/((k-1.)*-c+1.);}",
    "vec3 sunT(vec3 p,vec3 L){float r=length(p),h=max(r-1.,0.),c=dot(p,L)/r;float cr=min(chap(h,r,HR,c),200.),cm=min(chap(h,r,HM,c),200.);return exp(-(BR+BO)*cr-BM*cm*1.1);}",
    "/* light scattered by the air itself, stepped along the line of sight */",
    "void air(vec2 p,float z1,vec3 L,float j,out vec3 S,out vec3 T){",
    "  float zt=sqrt(max(RT*RT-dot(p,p),0.));float z0=zt,len=z0-z1;const int N=14;float ds=len/float(N);",
    "  float c=L.z,phR=.1875*(1.+c*c)*1.0,g=.72,phM=.25*(1.-g*g)/pow(1.+g*g+2.*g*c,1.5);",
    "  float a=0.,m=0.;S=vec3(0.);",
    "  for(int i=0;i<N;i++){vec3 q=vec3(p,z0-(float(i)+.5+(j-.5)*.35)*ds);float h=max(length(q)-1.,0.);",
    "    float dR=exp(-h/HR)*ds/HR,dM=exp(-h/HM)*ds/HM;a+=dR*.5;m+=dM*.5;",
    "    vec3 t=exp(-(BR+BO)*a-BM*m)*sunT(q,L);S+=t*(BR*dR*phR*1.55+BM*dM*phM);a+=dR*.5;m+=dM*.5;}",
    "  T=exp(-(BR+BO)*a-BM*m);}",
    "float dens(float c){return smoothstep(.015,.80,pow(c,.72));}",
    "float cloudAt(vec3 d,mat3 Mc,vec2 dx,vec2 dy){return dens(textureGrad(uCloud,ll(Mc*d),dx,dy).r);}",
    "vec3 aces(vec3 x){return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.);}",
    "void main(){",
    "  vec2 f=gl_FragCoord.xy,p=(f-uGeo.xy)/uGeo.z;",
    "  float r2=dot(p,p),r=sqrt(r2),I=smoothstep(0.,1.,uIntro),px1=1./uGeo.z;",
    "  float sa=mix(2.95,1.27,I);",
    "  vec3 L=normalize(vec3(-sin(sa),.30,cos(sa)));",
    "  vec3 col=sky(f)*smoothstep(.0,.6,uIntro);",
    "  mat3 T0=rx(uTilt.y)*rz(-.41+uTilt.x),M=ry(uSpin)*T0,Mc=ry(uSpin+uCloudSpin)*T0;",
    "  float jit=h21(f+fract(uTime)*61.);",
    "  float SUN=3.1;",
    "  vec3 g=vec3(0.);float edge=smoothstep(1.,1.-1.6*px1,r);",
    "  /* derivatives are taken for every pixel, so no seam appears at the limb */",
    "  float z=sqrt(max(1.-r2,1e-4));vec3 n=normalize(vec3(p,z)),w=M*n;",
    "  vec2 uv=ll(w),dx=wrapd(dFdx(uv)),dy=wrapd(dFdy(uv));",
    "  float zc=sqrt(max(RC*RC-r2,1e-4));vec3 cn=normalize(vec3(p,zc)),cw=Mc*cn;",
    "  vec2 cu=ll(cw),cx=wrapd(dFdx(cu)),cy=wrapd(dFdy(cu));",
    "  if(r<1.){",
    "    vec3 d0=textureGrad(uDay,uv,dx*.8,dy*.8).rgb,day=pow(d0,vec3(2.2));",
    "    vec4 sf=textureGrad(uSurf,uv,dx,dy);",
    "    float blue=smoothstep(.02,.12,d0.b-max(d0.r,d0.g*.92));",
    "    float water=smoothstep(.30,.70,sf.r*.75+blue*.35)*(1.-smoothstep(.42,.7,lum(d0)));",
    "    /* sea: deep water is a smooth navy, only the shallows show turquoise */",
    "    vec3 bl=textureGrad(uDay,uv,dx*7.+vec2(.0016,0.),dy*7.+vec2(0.,.0032)).rgb;",
    "    float sh=smoothstep(.20,.62,bl.b)*(1.-smoothstep(.3,.6,bl.r));",
    "    vec3 sea=mix(vec3(.0035,.0145,.043),vec3(.010,.060,.105),sh*sh);",
    "    /* land: lift the crushed greens, calm the oranges */",
    "    float ld=lum(day);vec3 land=mix(vec3(ld),day,.86);float gx=max(land.g-max(land.r,land.b),0.);land.g-=gx*.62;land.r+=gx*.12;land=land*1.06+vec3(.010,.014,.007)*(1.-smoothstep(0.,.12,ld));",
    "    vec3 alb=mix(land,sea,water);",
    "    float d=dot(n,L);",
    "    vec2 ts=vec2(1./2048.,1./1024.);",
    "    float he=textureGrad(uSurf,uv+vec2(ts.x,0.),dx,dy).g-textureGrad(uSurf,uv-vec2(ts.x,0.),dx,dy).g;",
    "    float hn=textureGrad(uSurf,uv-vec2(0.,ts.y),dx,dy).g-textureGrad(uSurf,uv+vec2(0.,ts.y),dx,dy).g;",
    "    float lon=(uv.x-.5)*2.*PI,lat=(.5-uv.y)*PI;",
    "    vec3 E=vec3(cos(lon),0.,-sin(lon)),N=vec3(-sin(lon)*sin(lat),cos(lat),-cos(lon)*sin(lat));",
    "    vec3 nw=normalize(w-(E*he+N*hn)*4.2*(1.-water)*smoothstep(.02,.45,d));",
    "    float dr=max(mix(d,dot(nw,M*L),.8),0.);",
    "    vec3 st=sunT(n*1.0005,L);",
    "    float shd=cloudAt(normalize(n+L*.010),Mc,cx*1.6,cy*1.6);",
    "    float shadow=1.-.62*shd;",
    "    g=alb*dr*st*shadow*SUN;",
    "    g+=alb*vec3(.10,.17,.30)*smoothstep(-.14,.25,d)*.5;",
    "    /* sun on the sea: a broad warm sheen roughened by wind */",
    "    vec3 H=normalize(L+vec3(0,0,1));float nh=max(dot(n,H),0.),wv=.65+.7*fbm(w.xy*9.+w.z*7.);",
    "    float fr=.02+.98*pow(1.-max(dot(H,L),0.),5.);",
    "    g+=st*water*shadow*SUN*vec3(1.,.90,.74)*(pow(nh,240.)*.10+pow(nh,52.)*.040+pow(nh,12.)*.012)*wv*(1.+fr*6.)*smoothstep(0.,.12,d);",
    "    /* city lights */",
    "    vec3 nt=pow(textureGrad(uNight,uv,dx*.8,dy*.8).rgb,vec3(2.2));float nl=lum(nt);",
    "    float nm=1.-smoothstep(-.16,.035,d);",
    "    float cv=cloudAt(n,Mc,cx,cy);",
    "    g+=mix(vec3(1.,.58,.24),vec3(1.,.84,.60),smoothstep(.15,.8,nl))*smoothstep(.02,.45,nl)*nl*nm*2.6*(1.-.85*cv);",
    "    g+=vec3(.0016,.0026,.0050)*nm*(1.+2.*cv);",
    "  }",
    "  /* clouds: soft at the edges, shaded by the cloud between them and the sun */",
    "  if(r<RC){",
    "    float c0=textureGrad(uCloud,cu,cx*.85,cy*.85).r,a=dens(c0);",
    "    float d=dot(cn,L);",
    "    float s1=cloudAt(normalize(cn+L*.0045),Mc,cx,cy),s2=cloudAt(normalize(cn+L*.013),Mc,cx*2.,cy*2.);",
    "    float self=exp(-max(s1-a*.55,0.)*1.0-max(s2-a*.5,0.)*.75);",
    "    vec3 st=sunT(cn*RC,L);float mu=max(d,0.);",
    "    vec3 cc=(mu*.88+.05*smoothstep(0.,.1,d))*st*self*SUN*.80+vec3(.10,.17,.32)*smoothstep(-.12,.3,d)*.26+vec3(.34,.15,.07)*exp(-pow((d-.02)/.075,2.))*.11+vec3(.0022,.0034,.0062);",
    "    /* lightning, night side only: the cloud itself lights up from within, brightest where it is thick */",
    "    float fl=0.;",
    "    for(int i=0;i<3;i++){vec3 q=cw-uBolt[i].xyz;float e2=dot(q,q);fl+=uBolt[i].w*(exp(-e2/.00016)*1.5+exp(-e2/.0011)*.42+exp(-e2/.0060)*.05);}",
    "    cc+=vec3(.46,.62,1.)*fl*(.14+.95*c0*c0)*(1.-smoothstep(-.12,.02,d));",
    "    float al=a*mix(.80,.97,a);",
    "    al=1.-pow(1.-al,1./max(cn.z,.32));",
    "    g=mix(g,cc,al*smoothstep(RC,RC-1.6*px1,r));",
    "    edge=max(edge,al*smoothstep(RC,RC-1.6*px1,r)*step(1.,r));",
    "  }",
    "  if(r<RT){",
    "    vec3 S,T;float zb=r<1.?sqrt(1.-r2):-sqrt(RT*RT-r2);",
    "    air(p,zb,L,jit,S,T);",
    "    vec3 under=mix(col,g,r<RC?edge:0.);",
    "    float lim=smoothstep(.90,1.004,r);col=under*mix(vec3(1.),T,.75)+S*SUN*mix(.33,.80,lim);",
    "    /* faint airglow on the dark side */",
    "    float ag=(r-1.007)/.0035;col+=vec3(.10,.22,.12)*.018*exp(-ag*ag);",
    "  }",
    "  /* soft bloom, as a camera lens would show around the sunlit edge */",
    "  float dl=dot(normalize(vec3(p,.12)),L),e=max(r-1.,0.);",
    "  col+=vec3(.20,.42,1.)*smoothstep(-.1,.95,dl)*(.050*exp(-e*26.)+.016*exp(-e*6.))*step(1.,r);",
    "  col*=.25*smoothstep(0.,.35,uIntro)+.75*I;",
    "  col=aces(col*.80);",
    "  float l=lum(col);col=max(mix(vec3(l),col,1.20),0.);",
    "  col=pow(col,vec3(1./2.2));",
    "  col=mix(col,col*col*(3.-2.*col),.20);",
    "  col+=(h21(f+fract(uTime)*17.)+h21(f*1.3+fract(uTime)*29.)-1.)/255.;",
    "  o=vec4(col,1.);",
    "}"
  ].join('\n');

  function sh(t, s) { var x = gl.createShader(t); gl.shaderSource(x, s); gl.compileShader(x); if (!gl.getShaderParameter(x, gl.COMPILE_STATUS)) { console.warn(gl.getShaderInfoLog(x)); return null; } return x; }
  var vs = sh(gl.VERTEX_SHADER, VS), fs = sh(gl.FRAGMENT_SHADER, FS);
  if (!vs || !fs) { host.classList.add('static'); return; }
  var pr = gl.createProgram(); gl.attachShader(pr, vs); gl.attachShader(pr, fs); gl.linkProgram(pr); gl.useProgram(pr);
  var b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  var loc = gl.getAttribLocation(pr, 'p'); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
  var U = {}; ['uDay', 'uNight', 'uCloud', 'uSurf', 'uRes', 'uGeo', 'uSpin', 'uCloudSpin', 'uIntro', 'uTime', 'uDpr', 'uTilt', 'uBolt'].forEach(function (k) { U[k] = gl.getUniformLocation(pr, k); });

  var aniso = gl.getExtension('EXT_texture_filter_anisotropic');
  function load(unit, name, src) {
    return new Promise(function (ok, bad) {
      var im = new Image(); im.decoding = 'async';
      im.onload = function () {
        var t = gl.createTexture(); gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, t);
        gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, im);
        gl.generateMipmap(gl.TEXTURE_2D);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.REPEAT);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
        if (aniso) gl.texParameterf(gl.TEXTURE_2D, aniso.TEXTURE_MAX_ANISOTROPY_EXT, 8);
        if (name === 'uCloud') readClouds(im);
        gl.uniform1i(U[name], unit); ok();
      };
      im.onerror = bad; im.src = base + src;
    });
  }

  var W = 0, H = 0, dpr = 1, quality = 1;
  function geo() {
    /* the planet sits to the right, partly beyond the edge, as if drifting in */
    var mob = W / dpr < 760;
    if (mob) return [W * 0.64, Math.min(H * 0.30, W * 0.78), W * 0.62];
    return [W * 0.84, H * 0.50, Math.min(H * 0.54, W * 0.36)];
  }
  function size() {
    dpr = Math.min(2, window.devicePixelRatio || 1) * quality;
    var r = cv.getBoundingClientRect();
    W = Math.round(r.width * dpr); H = Math.round(r.height * dpr);
    if (cv.width !== W || cv.height !== H) { cv.width = W; cv.height = H; }
    gl.viewport(0, 0, W, H);
  }

  var prev = 0, slow = 0, count = 0;
  var t0 = 0, introDur = 4.2, spin0 = 2.2, tx = 0, ty = 0, cx = 0, cy = 0, run = true, ready = false;
  function frame(ts) {
    if (!t0) t0 = ts;
    var t = (ts - t0) / 1000;
    /* keep the motion smooth: if a machine cannot hold about 30 frames a second, draw fewer pixels */
    if (prev && ts - prev < 400) { slow += ts - prev; count++; }
    prev = ts;
    if (count >= 45) { if (slow / count > 34 && quality > 0.5) { quality *= 0.78; size(); } slow = 0; count = 0; }
    var intro = still ? 1 : Math.min(1, t / introDur);
    cx += (tx - cx) * 0.04; cy += (ty - cy) * 0.04;
    var g = geo();
    gl.uniform2f(U.uRes, W, H);
    gl.uniform3f(U.uGeo, g[0], H - g[1], g[2]);
    gl.uniform1f(U.uSpin, spin0 + (still ? 0 : t * 0.018));
    gl.uniform1f(U.uCloudSpin, 0.35 + (still ? 0 : t * 0.0075));
    gl.uniform1f(U.uIntro, intro);
    gl.uniform1f(U.uTime, still ? 0 : t);
    gl.uniform1f(U.uDpr, dpr);
    gl.uniform2f(U.uTilt, cx * 0.06, cy * 0.05);
    lightning(t, g);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    if (!ready) { ready = true; host.classList.add('live'); }
    if (run && !still) requestAnimationFrame(frame);
  }
  /* lightning: a few storms at a time, placed only where there is thick cloud on the visible night side.
     Each flash has at most two pulses, and flashes are kept apart, so nothing strobes. */
  var SA = 1.27, SL = Math.hypot(1, 0.30), SUN = [-Math.sin(SA) / SL, 0.30 / SL, Math.cos(SA) / SL];
  var cmap = null, storms = [{}, {}, {}], bolts = new Float32Array(12), lastFlash = -9;
  function readClouds(im) {
    try {
      var c = document.createElement('canvas'); c.width = 512; c.height = 256;
      var x = c.getContext('2d'); x.drawImage(im, 0, 0, 512, 256); cmap = x.getImageData(0, 0, 512, 256).data;
    } catch (e) { cmap = null; }
  }
  function toCloud(n, a) {
    var c = Math.cos(-0.41), s = Math.sin(-0.41), x = c * n[0] - s * n[1], y = s * n[0] + c * n[1], ca = Math.cos(a), sa = Math.sin(a);
    return [ca * x + sa * n[2], y, -sa * x + ca * n[2]];
  }
  function toScreen(w, a) {
    var ca = Math.cos(a), sa = Math.sin(a), x = ca * w[0] - sa * w[2], z = sa * w[0] + ca * w[2], c = Math.cos(-0.41), s = Math.sin(-0.41);
    return [c * x + s * w[1], -s * x + c * w[1], z];
  }
  function sunOn(n) { return n[0] * SUN[0] + n[1] * SUN[1] + n[2] * SUN[2]; }
  function place(st, t, a, g) {
    var best = 0, i;
    for (i = 0; i < 60; i++) {
      var px = Math.random() * 2 - 1, py = Math.random() * 2 - 1, r2 = px * px + py * py;
      if (r2 > 0.90) continue;
      var sx = g[0] + px * g[2], sy = g[1] - py * g[2];
      if (sx < W * 0.02 || sx > W * 0.98 || sy < H * 0.10 || sy > H * 0.96) continue;
      var n = [px, py, Math.sqrt(1 - r2)], d = sunOn(n);
      if (d > -0.13) continue;
      var w = toCloud(n, a), u = Math.floor((Math.atan2(w[0], w[2]) / (2 * Math.PI) + 0.5) * 512) & 511,
          v = Math.min(255, Math.floor((0.5 - Math.asin(w[1]) / Math.PI) * 256)), q = cmap[(v * 512 + u) * 4] / 255;
      if (q < 0.2) continue;
      /* most lightning is in the tropics */
      q = (0.4 + 0.6 * q) * (Math.abs(w[1]) < 0.57 ? 1 : 0.4) * (0.5 + 0.5 * Math.random());
      if (q > best) { best = q; st.at = w; }
    }
    st.ok = best > 0; st.end = t + 9 + Math.random() * 14; st.next = t + 0.6 + Math.random() * 3; st.f = -9;
  }
  function pulse(x, k) { return x < 0 ? 0 : (1 - Math.exp(-x / 0.018)) * Math.exp(-x / k); }
  function lightning(t, g) {
    if (cmap && !still && t > introDur) {
      var a = spin0 + t * 0.018 + 0.35 + t * 0.0075;
      for (var i = 0; i < 3; i++) {
        var st = storms[i];
        if (!st.end || t > st.end) place(st, t, a, g);
        var v = 0;
        if (st.ok) {
          if (sunOn(toScreen(st.at, a)) > -0.10) st.end = 0;
          if (t > st.next && t - lastFlash > 1.15) {
            st.f = t; lastFlash = t; st.p = 0.45 + Math.random() * 0.75; st.gap = 0.16 + Math.random() * 0.12; st.e = Math.random() < 0.6 ? 0.55 : 0;
            st.next = t + 1.6 + Math.random() * 5.5;
            var j = 0.018, m = [st.at[0] + (Math.random() - 0.5) * j, st.at[1] + (Math.random() - 0.5) * j, st.at[2] + (Math.random() - 0.5) * j], l = Math.hypot(m[0], m[1], m[2]);
            st.b = [m[0] / l, m[1] / l, m[2] / l];
          }
          if (st.b) v = st.p * (pulse(t - st.f, 0.11) + st.e * pulse(t - st.f - st.gap, 0.20));
          if (st.b) { bolts[i * 4] = st.b[0]; bolts[i * 4 + 1] = st.b[1]; bolts[i * 4 + 2] = st.b[2]; }
        }
        bolts[i * 4 + 3] = v;
      }
    }
    gl.uniform4fv(U.uBolt, bolts);
  }
  size();
  window.addEventListener('resize', function () { size(); if (still) requestAnimationFrame(frame); });
  host.addEventListener('pointermove', function (e) {
    var r = host.getBoundingClientRect();
    tx = (e.clientX - r.left) / r.width - 0.5; ty = (e.clientY - r.top) / r.height - 0.5;
  });
  new IntersectionObserver(function (es) {
    var vis = es[0].isIntersecting && !document.hidden;
    if (vis && !run) { run = true; requestAnimationFrame(frame); } else if (!vis) run = false;
  }).observe(host);
  document.addEventListener('visibilitychange', function () { if (!document.hidden && !run) { run = true; requestAnimationFrame(frame); } });

  function boot(i) {
    var r = CHAIN[i], cr = r === '8k' ? '4k' : r;
    Promise.all([
      load(0, 'uDay', 'day-' + r + '.jpg'),
      load(1, 'uNight', 'night-' + r + '.jpg'),
      load(2, 'uCloud', 'clouds-' + cr + '.jpg'),
      load(3, 'uSurf', 'surface-2k.png')
    ]).then(function () { t0 = 0; requestAnimationFrame(frame); })
      .catch(function () { if (i + 1 < CHAIN.length) boot(i + 1); else host.classList.add('static'); });
  }
  boot(0);
})();
