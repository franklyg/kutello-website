export const VERTEX = `attribute vec2 a_position; varying vec2 v_uv; void main(){v_uv=(a_position+1.0)*.5;gl_Position=vec4(a_position,0.,1.);}`;

export const LANDSCAPE_FRAGMENT = `precision highp float;
varying vec2 v_uv;
uniform sampler2D u_from;uniform sampler2D u_to;
uniform float u_imageRatio;
uniform bool u_studio;
uniform vec2 u_resolution;uniform vec2 u_pointer;
uniform float u_time;uniform float u_progress;uniform float u_motion;uniform float u_scroll;uniform float u_world;uniform float u_speed;uniform float u_atlas;
float hash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float noise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1.,0.)),f.x),mix(hash(i+vec2(0.,1.)),hash(i+vec2(1.,1.)),f.x),f.y);}
vec2 cover(vec2 uv){
  float screen=u_resolution.x/u_resolution.y;
  vec2 scale=min(vec2(screen/u_imageRatio,u_imageRatio/screen),vec2(1.));
  vec2 focus=u_imageRatio<1. ? vec2(.8,.25) : vec2(screen<.9?.64:.56,.5);
  if(u_studio && u_imageRatio>=1.)focus.x=.45;
  return (uv-.5)*scale*.966+.5+(1.-scale)*(focus-.5);
}
vec2 atmosphere(vec2 uv){
  float travel=u_scroll*u_motion;
  vec2 direction=(u_pointer-.5)*vec2(.012,.008)*u_motion;
  // Preserve straight edges on photographed screens and print proofs.
  if(u_studio){
    vec2 focus=u_imageRatio<1. ? vec2(.52,.36) : vec2(.72,.52);
    return focus+(uv-focus)/(1.+travel*.08)+direction;
  }
  vec2 centered=uv-vec2(.68,.52);
  uv=vec2(.68,.52)+centered/(1.+travel*.32);
  if(u_world<.5){
    float heat=sin(uv.y*70.+u_time*.65)+sin(uv.y*131.-u_time*.8);
    uv.x+=heat*.0015*(1.-smoothstep(.1,.7,uv.y))*(1.+travel*3.)*u_motion;
    uv.y+=noise(uv*6.+u_time*.03)*.002*u_motion;
  }else if(u_world<1.5){
    float dist=length((uv-u_pointer)*vec2(u_resolution.x/u_resolution.y,1.));
    float ring=sin(dist*55.-u_time*1.2)*exp(-dist*3.5);
    float water=sin(uv.y*90.+u_time*.9+uv.x*8.);
    uv+=normalize(uv-u_pointer+vec2(.0001))*ring*.004*u_motion;
    uv.x+=water*.0025*(1.-smoothstep(.2,.6,uv.y))*u_motion;
  }else{
    float bands=sin(uv.x*100.+travel*5.);
    float beam=exp(-pow((uv.x-.7-travel*.05)*5.,2.));
    uv.x+=bands*beam*.003*(1.+travel)*u_motion;
    uv.y+=sin(uv.x*15.+u_time*.2)*.001*u_motion;
  }
  uv.y+=u_speed*.0007*u_motion;
  return uv+direction;
}
void main(){
  vec2 uv=v_uv;
  if(u_atlas>.5){uv.x=(uv.x-.46)/.54;uv.x=uv.x*.7+.35;}
  uv=atmosphere(uv);
  float p=u_progress;float envelope=sin(p*3.14159265);
  if(u_studio){
    vec2 sampleUV=cover(uv);
    gl_FragColor=mix(texture2D(u_from,sampleUV),texture2D(u_to,sampleUV),p);
    return;
  }
  float n=noise(uv*vec2(5.,3.)+vec2(u_time*.04,0.));
  vec2 warp=vec2((n-.5)*.22,(n-.5)*.06)*envelope;
  float blend=smoothstep(0.,1.,p+(n-.5)*envelope*.7);
  vec3 color=mix(texture2D(u_from,cover(uv+warp*p)).rgb,texture2D(u_to,cover(uv-warp*(1.-p))).rgb,blend);
  if(u_world>1.5){float light=exp(-pow((v_uv.x-.7-u_scroll*.09)*7.,2.))*.055*u_scroll;color+=vec3(1.,.65,.2)*light;}
  gl_FragColor=vec4(color,1.);
}`;

export const OBJECT_FRAGMENT = `precision highp float;
varying vec2 v_uv;uniform sampler2D u_env;uniform vec2 u_resolution;uniform vec2 u_rotation;uniform float u_world;uniform float u_light;uniform float u_time;
mat2 turn(float a){float c=cos(a),s=sin(a);return mat2(c,-s,s,c);}
vec3 local(vec3 p){p.xz=turn(u_rotation.x)*p.xz;p.yz=turn(u_rotation.y)*p.yz;return p;}
float shape(vec3 p){
  p=local(p);
  if(u_world<.5){return length(vec2(length(p.xy)-.88,p.z))-.29;}
  if(u_world<1.5){return length(p)-.94+sin(p.x*17.)*sin(p.y*15.)*sin(p.z*19.)*.008;}
  vec3 q=abs(p)-vec3(.58,1.16,.13);float box=length(max(q,0.))+min(max(q.x,max(q.y,q.z)),0.)-.05;
  return box+sin(p.x*48.)*.006;
}
vec3 normalAt(vec3 p){vec2 e=vec2(.0015,0.);return normalize(vec3(shape(p+e.xyy)-shape(p-e.xyy),shape(p+e.yxy)-shape(p-e.yxy),shape(p+e.yyx)-shape(p-e.yyx)));}
vec3 environment(vec3 r){vec2 uv=vec2(atan(r.z,r.x)/6.283185+.5,asin(clamp(r.y,-1.,1.))/3.141593+.5);return texture2D(u_env,uv).rgb;}
void main(){
  vec2 uv=(v_uv-.5)*2.;uv.x*=u_resolution.x/u_resolution.y;
  vec3 origin=vec3(0.,0.,4.25);vec3 ray=normalize(vec3(uv*1.4,-3.6));
  float t=0.;float hit=0.;vec3 p;
  for(int i=0;i<80;i++){p=origin+ray*t;float d=shape(p);if(d<.001){hit=1.;break;}t+=d*.82;if(t>8.)break;}
  float radial=exp(-dot(uv,uv)*1.2);
  vec3 background=mix(vec3(.034,.047,.037),vec3(.075,.092,.073),radial);
  float shadow=exp(-pow(uv.x*2.,2.)-pow((uv.y+.86)*12.,2.));background*=1.-shadow*.35;
  vec3 color=background;
  if(hit>.5){
    vec3 n=normalAt(p);vec3 reflected=reflect(ray,n);
    vec3 key=normalize(vec3(-2.+u_light*3.,3.,3.));
    vec3 rim=normalize(vec3(3.,1.,-2.));
    float diffuse=max(dot(n,key),0.);
    float fresnel=pow(1.-max(dot(n,-ray),0.),3.);
    float spec=pow(max(dot(n,normalize(key-ray)),0.),90.);
    float edge=pow(max(dot(n,rim),0.),5.);
    vec3 env=environment(reflected);
    float intensity=.4+u_light*1.2;
    if(u_world<1.5){
      vec3 tint=u_world<.5?vec3(1.04,.97,.86):vec3(.74,1.,1.02);
      color=(env*.85+vec3(.1,.12,.11)*diffuse)*tint*intensity;
      color+=vec3(1.,.93,.78)*spec*intensity+vec3(.6,.76,.72)*edge*.55;
      color=mix(color,environment(reflected)*1.15,fresnel*.48);
      vec3 lp=local(p);float brushing=sin(lp.y*260.+sin(lp.x*40.)*.8)*.018;
      color+=brushing*diffuse;
    }else{
      vec3 refracted=refract(ray,n,.67);vec3 through=environment(refracted);
      vec3 lp=local(p);float rib=.7+.3*sin(lp.x*48.);
      color=through*vec3(1.35,.72,.17)*(.55+u_light*.6)*rib;
      color+=env*vec3(1.,.73,.28)*fresnel*.8;
      color+=vec3(1.,.73,.32)*(spec*1.5+edge*.8)*intensity;
      color+=vec3(.35,.12,.01)*pow(rib,6.)*diffuse;
    }
  }
  color=pow(max(color,vec3(0.)),vec3(.91));
  gl_FragColor=vec4(color,1.);
}`;

function createProgram(gl,fragment){
  const shaders=[gl.VERTEX_SHADER,gl.FRAGMENT_SHADER].map((type,i)=>{
    const shader=gl.createShader(type);gl.shaderSource(shader,i?fragment:VERTEX);gl.compileShader(shader);
    if(!gl.getShaderParameter(shader,gl.COMPILE_STATUS))throw new Error(gl.getShaderInfoLog(shader));
    return shader;
  });
  const program=gl.createProgram();shaders.forEach(s=>gl.attachShader(program,s));gl.linkProgram(program);
  if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw new Error(gl.getProgramInfoLog(program));
  gl.useProgram(program);shaders.forEach(s=>gl.deleteShader(s));
  const buffer=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,buffer);
  gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,-1,1,1,-1,1,1]),gl.STATIC_DRAW);
  const pos=gl.getAttribLocation(program,'a_position');gl.enableVertexAttribArray(pos);gl.vertexAttribPointer(pos,2,gl.FLOAT,false,0,0);
  return {program,buffer};
}
function texture(gl,image){
  const tex=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,tex);gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,true);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
  gl.texImage2D(gl.TEXTURE_2D,0,gl.RGB,gl.RGB,gl.UNSIGNED_BYTE,image);return tex;
}
function context(canvas){const gl=canvas.getContext('webgl',{alpha:false,antialias:false,depth:false,powerPreference:'low-power'});if(!gl)throw new Error('WebGL unavailable');return gl;}

export class LandscapeRenderer{
  constructor(canvas,images,state,{studio=false}={}){
    this.canvas=canvas;this.state=state;this.gl=context(canvas);const gl=this.gl;
    Object.assign(this,createProgram(gl,LANDSCAPE_FRAGMENT));
    gl.uniform1i(gl.getUniformLocation(this.program,'u_studio'),studio?1:0);
    gl.uniform1f(gl.getUniformLocation(this.program,'u_imageRatio'),images[0].naturalWidth/images[0].naturalHeight);
    this.textures=images.map(image=>texture(gl,image));
    this.u=Object.fromEntries(['from','to','resolution','pointer','time','progress','motion','scroll','world','speed','atlas'].map(x=>[x,gl.getUniformLocation(this.program,'u_'+x)]));
    gl.uniform1i(this.u.from,0);gl.uniform1i(this.u.to,1);
    this.from=state.world;this.to=state.world;this.started=-2000;this.frame=0;this.last=0;this.clock=0;this.pointer={x:.5,y:.5};this.dead=false;
    this.resizeObserver=new ResizeObserver(()=>{this.resize();this.request();});this.resizeObserver.observe(canvas.parentElement);this.resize();this.request();
  }
  resize(){const scale=Math.min(devicePixelRatio||1,1.35);this.canvas.width=Math.round(innerWidth*scale);this.canvas.height=Math.round(innerHeight*scale);this.gl.viewport(0,0,this.canvas.width,this.canvas.height);}
  setWorld(index){if(this.to===index)return;this.from=this.to;this.to=index;this.started=performance.now();this.request();}
  request(){if(!this.frame&&!this.dead&&!document.hidden)this.frame=requestAnimationFrame(time=>this.draw(time));}
  draw(now){
    this.frame=0;if(this.dead||document.hidden||this.gl.isContextLost())return;
    if(now-this.last<25&&this.state.motion){this.request();return;}
    if(this.state.motion)this.clock+=Math.min((now-this.last)/1000,.06);this.last=now;
    const s=this.state,gl=this.gl;this.pointer.x+=(s.pointer.x-this.pointer.x)*.09;this.pointer.y+=(s.pointer.y-this.pointer.y)*.09;
    let progress=s.motion?Math.min((now-this.started)/1300,1):1;progress=progress*progress*(3-2*progress);
    gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,this.textures[this.from]);gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,this.textures[this.to]);
    gl.uniform2f(this.u.resolution,this.canvas.width,this.canvas.height);gl.uniform2f(this.u.pointer,this.pointer.x,1-this.pointer.y);
    gl.uniform1f(this.u.time,this.clock);gl.uniform1f(this.u.progress,progress);gl.uniform1f(this.u.motion,s.motion?1:0);gl.uniform1f(this.u.scroll,s.scroll);gl.uniform1f(this.u.world,this.to);gl.uniform1f(this.u.speed,s.speed);gl.uniform1f(this.u.atlas,s.atlas?1:0);
    gl.drawArrays(gl.TRIANGLES,0,6);this.canvas.classList.add('is-ready');
    if(s.motion&&s.visible)this.request();
  }
  dispose(){this.dead=true;cancelAnimationFrame(this.frame);this.resizeObserver.disconnect();this.textures.forEach(t=>this.gl.deleteTexture(t));this.gl.deleteProgram(this.program);this.gl.deleteBuffer(this.buffer);}
}

export class ObjectRenderer{
  constructor(canvas,image,index,state){
    this.canvas=canvas;this.state=state;this.gl=context(canvas);this.index=index;const gl=this.gl;
    Object.assign(this,createProgram(gl,OBJECT_FRAGMENT));this.tex=texture(gl,image);
    this.u=Object.fromEntries(['env','resolution','rotation','world','light','time'].map(x=>[x,gl.getUniformLocation(this.program,'u_'+x)]));gl.uniform1i(this.u.env,0);
    this.rotation={x:index===2?-.4:.28,y:.15};this.light=.65;this.frame=0;this.last=0;this.clock=0;this.visible=false;this.dead=false;this.abort=new AbortController();
    this.observer=new IntersectionObserver(entries=>{this.visible=entries[0].isIntersecting;if(this.visible)this.request();},{rootMargin:'150px'});this.observer.observe(canvas);
    this.resizeObserver=new ResizeObserver(()=>{this.resize();this.request();});this.resizeObserver.observe(canvas.parentElement);this.resize();
    let down=null;
    canvas.addEventListener('pointerdown',e=>{if(e.button!==0)return;down={x:e.clientX,y:e.clientY};canvas.setPointerCapture(e.pointerId);},{signal:this.abort.signal});
    canvas.addEventListener('pointermove',e=>{if(!down)return;this.rotation.x+=(e.clientX-down.x)*.009;this.rotation.y=Math.max(-1.25,Math.min(1.25,this.rotation.y+(e.clientY-down.y)*.007));down={x:e.clientX,y:e.clientY};this.request();},{signal:this.abort.signal});
    for(const name of ['pointerup','pointercancel'])canvas.addEventListener(name,()=>{down=null;},{signal:this.abort.signal});
    canvas.addEventListener('keydown',e=>{if(['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','Home'].includes(e.key)){e.preventDefault();e.stopPropagation();if(e.key==='Home')this.reset();else if(e.key==='ArrowLeft')this.rotation.x-=.15;else if(e.key==='ArrowRight')this.rotation.x+=.15;else this.rotation.y+=e.key==='ArrowUp'?-.1:.1;this.request();}},{signal:this.abort.signal});
    canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();this.visible=false;canvas.parentElement.classList.remove('is-ready');const box=canvas.closest('.object-interactive');box.querySelector('.object-fallback-notice').hidden=false;box.querySelectorAll('input,button').forEach(control=>control.disabled=true);box.querySelector('.object-drag').hidden=true;canvas.tabIndex=-1;},{signal:this.abort.signal});
    this.request();
  }
  resize(){const rect=this.canvas.parentElement.getBoundingClientRect();const scale=Math.min(devicePixelRatio||1,1.3);this.canvas.width=Math.min(1100,Math.round(rect.width*scale));this.canvas.height=Math.round(this.canvas.width*rect.height/Math.max(rect.width,1));this.gl.viewport(0,0,this.canvas.width,this.canvas.height);}
  reset(){this.rotation={x:this.index===2?-.4:.28,y:.15};this.light=.65;this.request();}
  request(){if(!this.frame&&!this.dead&&!document.hidden)this.frame=requestAnimationFrame(time=>this.draw(time));}
  draw(now){
    this.frame=0;if(this.dead||document.hidden||this.gl.isContextLost())return;
    if(now-this.last<33&&this.state.motion){this.request();return;}
    if(this.state.motion)this.clock+=Math.min((now-this.last)/1000,.05);this.last=now;
    const gl=this.gl;gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,this.tex);
    gl.uniform2f(this.u.resolution,this.canvas.width,this.canvas.height);gl.uniform2f(this.u.rotation,this.rotation.x+Math.sin(this.clock*.17)*.13,this.rotation.y);
    gl.uniform1f(this.u.world,this.index);gl.uniform1f(this.u.light,this.light);gl.uniform1f(this.u.time,this.clock);gl.drawArrays(gl.TRIANGLES,0,6);
    this.canvas.parentElement.classList.add('is-ready');if(this.visible&&this.state.motion)this.request();
  }
  dispose(){this.dead=true;cancelAnimationFrame(this.frame);this.abort.abort();this.observer.disconnect();this.resizeObserver.disconnect();this.gl.deleteTexture(this.tex);this.gl.deleteProgram(this.program);this.gl.deleteBuffer(this.buffer);this.gl.getExtension('WEBGL_lose_context')?.loseContext();}
}
