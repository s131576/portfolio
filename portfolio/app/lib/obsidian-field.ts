// De energiekern wordt rechtstreeks op de GPU gerenderd.
const vertex = `attribute vec2 aPosition; void main(){gl_Position=vec4(aPosition,0.,1.);}`;
const fragment = `
precision highp float;
uniform vec2 uResolution;
uniform vec2 uPointer;
uniform float uTime;
float hash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float noise(vec2 p){vec2 i=floor(p), f=fract(p); f=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){float f=0.,a=.5;for(int i=0;i<5;i++){f+=a*noise(p);p=mat2(1.6,1.2,-1.2,1.6)*p+4.7;a*=.5;}return f;}
vec2 rot(vec2 p,float a){float c=cos(a),s=sin(a);return mat2(c,-s,s,c)*p;}
void main(){
 vec2 uv=(2.*gl_FragCoord.xy-uResolution)/uResolution.y;
 vec2 p=uv-vec2(.06,.02)-uPointer*.045;
 float t=uTime*.18;
 float r=length(p), a=atan(p.y,p.x);
 vec3 col=vec3(.016,.008,.007);
 // Nevel, sterrenstof en subtiel volumetrisch licht.
 float neb=fbm(p*3.2+vec2(t*.07,0.));
 col+=vec3(.20,.041,.014)*exp(-r*r*1.8)*pow(neb,2.5);
 vec2 q=rot(p,-.34); q.y*=1.62;
 float rr=length(q), aa=atan(q.y,q.x);
 float swirl=fbm(vec2(rr*8.-t*.3, sin(aa)*4.+cos(aa)*3.+rr*5.-t));
 float warp=rr+.046*sin(aa*5.+t+rr*9.)+.032*sin(aa*9.-t*.7)+.07*(swirl-.5);
 float envelope=exp(-pow((rr-.57)/.26,2.))*smoothstep(.27,.42,rr);
 float strands=pow(.5+.5*sin(warp*102.+aa*2.+sin(aa*3.+t)*1.6),8.);
 float filaments=pow(.5+.5*sin(warp*168.-aa*3.+t*.8),14.);
 float hot=pow(max(0.,swirl+.17),3.8);
 float disk=envelope*(.13+strands*.9+filaments*.35)*hot;
 col+=vec3(1.20,.18,.032)*disk*1.65;
 col+=vec3(1.,.46,.20)*pow(disk,2.)*1.9;
 // Gebogen licht rond een donkere kern; de verre schijf loopt erachter.
 float edge=.325+.008*sin(a*5.+t)+.006*sin(a*11.-t*.7);
 float horizon=1.-smoothstep(edge-.012,edge+.012,r);
 col=mix(col,vec3(.003,.002,.002),horizon);
 float rim=exp(-abs(r-edge)*37.);
 float light=.23+.77*pow(.5+.5*sin(a+1.0+t*.15),2.);
 col+=vec3(.78,.23,.092)*rim*light*.95;
 col+=vec3(1.,.69,.42)*exp(-abs(r-edge-.013)*150.)*light*.68;
 // Voorste schijf en losse gloeiende deeltjes.
 float front=(1.-smoothstep(-.13,.01,q.y))*envelope*smoothstep(.23,.40,rr);
 col+=vec3(.85,.11,.015)*front*strands*hot*.52;
 vec2 starPos=rot(p,.035*t)*93.; vec2 cell=floor(starPos);vec2 fp=fract(starPos)-.5;
 float seed=hash(cell);float star=exp(-dot(fp,fp)*88.)*step(.974,seed)*(.45+.55*sin(seed*80.+t*2.)*.5);
 col+=vec3(1.,.52,.23)*star*exp(-r*r*.65)*smoothstep(.33,.42,r);
 float vignette=1.-smoothstep(.77,1.72,r);
 col*=vignette;
 gl_FragColor=vec4(1.-exp(-col*1.85),1.);
}`;

export function mountObsidianField(canvas: HTMLCanvasElement): (() => void) | null {
  const gl = canvas.getContext("webgl", { alpha: false, antialias: false, powerPreference: "low-power" });
  if (!gl) return null;
  function compile(type: number, source: string) {
    const shader = gl!.createShader(type);
    if (!shader) return null;
    gl!.shaderSource(shader, source);
    gl!.compileShader(shader);
    if (!gl!.getShaderParameter(shader, gl!.COMPILE_STATUS)) {
      gl!.deleteShader(shader);
      return null;
    }
    return shader;
  }
  const vs = compile(gl.VERTEX_SHADER, vertex), fs = compile(gl.FRAGMENT_SHADER, fragment);
  const program = gl.createProgram();
  if (!vs || !fs || !program) {
    if (vs) gl.deleteShader(vs);
    if (fs) gl.deleteShader(fs);
    if (program) gl.deleteProgram(program);
    return null;
  }
  gl.attachShader(program, vs); gl.attachShader(program, fs); gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    gl.deleteShader(vs); gl.deleteShader(fs); gl.deleteProgram(program);
    return null;
  }
  const buffer = gl.createBuffer();
  if (!buffer) { gl.deleteProgram(program); gl.deleteShader(vs); gl.deleteShader(fs); return null; }
  gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1,-1, 1,-1, -1,1, -1,1, 1,-1, 1,1]), gl.STATIC_DRAW);
  gl.useProgram(program);
  const position = gl.getAttribLocation(program, "aPosition");
  gl.enableVertexAttribArray(position); gl.vertexAttribPointer(position, 2, gl.FLOAT, false, 0, 0);
  const resolution = gl.getUniformLocation(program, "uResolution");
  const time = gl.getUniformLocation(program, "uTime");
  const pointer = gl.getUniformLocation(program, "uPointer");
  const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
  let frame = 0, visible = true, lost = false, targetX = 0, targetY = 0, x = 0, y = 0;
  const start = performance.now();
  function draw(now: number) {
    if (lost || !visible || document.hidden) return;
    x += (targetX - x) * .055; y += (targetY - y) * .055;
    gl!.viewport(0,0,canvas.width,canvas.height);
    gl!.uniform2f(resolution,canvas.width,canvas.height);
    gl!.uniform2f(pointer,motion.matches ? 0 : x,motion.matches ? 0 : y);
    gl!.uniform1f(time,motion.matches ? 0 : (now-start)/1000);
    gl!.drawArrays(gl!.TRIANGLES,0,6);
    canvas.dataset.ready = "true";
  }
  function tick(now: number) { draw(now); if (!motion.matches && visible && !document.hidden && !lost) frame=requestAnimationFrame(tick); }
  function refresh() { cancelAnimationFrame(frame); if (visible && !document.hidden && !lost) frame=requestAnimationFrame(tick); }
  function resize() {
    const rect=canvas.getBoundingClientRect();
    const scale=Math.min(window.devicePixelRatio || 1,1.35, 950/Math.max(rect.width,rect.height,1));
    canvas.width=Math.max(1,Math.round(rect.width*scale)); canvas.height=Math.max(1,Math.round(rect.height*scale)); refresh();
  }
  function move(e: PointerEvent) {const r=canvas.getBoundingClientRect();targetX=(e.clientX-r.left)/r.width*2-1;targetY=1-(e.clientY-r.top)/r.height*2;}
  function leave(){targetX=0;targetY=0;}
  function contextLost(e: Event){e.preventDefault();lost=true;cancelAnimationFrame(frame);delete canvas.dataset.ready;}
  const observer=new ResizeObserver(resize);observer.observe(canvas);
  const intersection=new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;refresh();});intersection.observe(canvas);
  canvas.addEventListener("pointermove",move);canvas.addEventListener("pointerleave",leave);canvas.addEventListener("webglcontextlost",contextLost);
  document.addEventListener("visibilitychange",refresh);motion.addEventListener("change",refresh);resize();
  return ()=>{cancelAnimationFrame(frame);observer.disconnect();intersection.disconnect();canvas.removeEventListener("pointermove",move);canvas.removeEventListener("pointerleave",leave);canvas.removeEventListener("webglcontextlost",contextLost);document.removeEventListener("visibilitychange",refresh);motion.removeEventListener("change",refresh);gl.deleteBuffer(buffer);gl.deleteProgram(program);gl.deleteShader(vs);gl.deleteShader(fs);delete canvas.dataset.ready;};
}

// Geanimeerd alternatief voor browsers zonder WebGL.
export function mountCanvasField(canvas: HTMLCanvasElement): () => void {
  const ctx = canvas.getContext("2d");
  if (!ctx) return () => {};
  const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
  let frame = 0, w = 0, h = 0, visible = true, mx = 0, my = 0, px = 0, py = 0;
  const start = performance.now();
  const rand = (i: number) => { const a = Math.sin(i * 127.1 + 3.7) * 43758.5453; return a - Math.floor(a); };
  const stars = Array.from({ length: 950 }, (_, i) => ({ a: rand(i * 7) * Math.PI * 2, r: .42 + rand(i * 7 + 1) * 1.2, s: .35 + rand(i * 7 + 2) * 1.05, phase: rand(i * 7 + 3) * 6.28 }));
  const strands = Array.from({length: 110}, (_,i)=>({r:.56+i*.007, phase:rand(i+450)*6.28, width:.3+rand(i+760)*1.3, opacity:.08+rand(i+910)*.26}));
  function draw(now: number) {
    if (!visible || document.hidden) return;
    const t = motion.matches ? 0 : (now-start)*.00023;
    px+=(mx-px)*.05; py+=(my-py)*.05;
    const c=ctx!, cx=w*.54+px*18, cy=h*.49+py*18, r=Math.min(w*.39,h*.46);
    c.clearRect(0,0,w,h); c.fillStyle="#080606"; c.fillRect(0,0,w,h);
    const glow=c.createRadialGradient(cx,cy,r*.14,cx,cy,r*1.65);
    glow.addColorStop(0,"#080403");glow.addColorStop(.24,"#1a0906");glow.addColorStop(.49,"#37110b");glow.addColorStop(.68,"#1b0b07");glow.addColorStop(1,"#080606");c.fillStyle=glow;c.fillRect(0,0,w,h);
    c.globalCompositeOperation="lighter";
    // De schijf bestaat uit afzonderlijke gekromde energiestromen.
    function arc(s: typeof strands[number], from: number, to: number, front=false) {
      c.beginPath();
      for(let j=0;j<=125;j++) {
        const a=from+(to-from)*j/125;
        const wave=.065*Math.sin(a*4+t*1.4+s.phase*.5)+.033*Math.sin(a*9-t*1.6+s.phase)+.019*Math.sin(a*17+t+s.phase);
        const rad=r*(s.r+wave), rot=-.31;
        const xx=Math.cos(a)*rad, yy=Math.sin(a)*rad*(.60+.06*Math.sin(s.phase));
        const x=cx+xx*Math.cos(rot)-yy*Math.sin(rot), y=cy+xx*Math.sin(rot)+yy*Math.cos(rot);
        if(j===0)c.moveTo(x,y);else c.lineTo(x,y);
      }
      const brightness=front?1.2:.8;
      c.strokeStyle=`rgba(255,${54+Math.round(s.r*70)},${20+Math.round(s.r*35)},${s.opacity*brightness})`;
      c.lineWidth=s.width; c.stroke();
    }
    for(const s of strands) { const a=t*.25+s.phase; arc(s,a,a+Math.PI*(.65+rand(s.phase)*1.35)); }
    c.globalCompositeOperation="source-over";
    // De donkere horizon bedekt de achterste helft van de schijf.
    const horizon=r*.44;
    const edge=c.createRadialGradient(cx,cy,horizon*.82,cx,cy,horizon*1.28);
    edge.addColorStop(0,"#040303");edge.addColorStop(.25,"#040303");edge.addColorStop(.49,"#170906");edge.addColorStop(.59,"#b75c38");edge.addColorStop(.65,"#7a351e99");edge.addColorStop(1,"transparent");
    c.fillStyle=edge;c.beginPath();c.arc(cx,cy,horizon*1.28,0,Math.PI*2);c.fill();
    c.globalCompositeOperation="lighter";
    for(const s of strands.slice(0,56))arc(s,.10,Math.PI-.12,true);
    for(const star of stars) {
      const a=star.a+t*(.2+1/star.r*.12), rr=r*star.r;
      const x=cx+Math.cos(a)*rr, y=cy+Math.sin(a)*rr*.83;
      if(Math.hypot(x-cx,y-cy)<horizon)continue;
      const alpha=(.12+.6*Math.pow(.5+.5*Math.sin(star.phase+t*3),3))*Math.max(.12,1-star.r*.42);
      c.fillStyle=`rgba(255,${100+Math.floor(star.r*65)},${48+Math.floor(star.r*30)},${alpha})`;c.beginPath();c.arc(x,y,star.s,0,Math.PI*2);c.fill();
    }
    c.globalCompositeOperation="source-over";
    canvas.dataset.ready="true";
  }
  function tick(now:number){draw(now);if(!motion.matches&&visible&&!document.hidden)frame=requestAnimationFrame(tick);}
  function refresh(){cancelAnimationFrame(frame);if(visible&&!document.hidden)frame=requestAnimationFrame(tick);}
  function resize(){const rect=canvas.getBoundingClientRect(),d=Math.min(window.devicePixelRatio||1,1.35,1000/Math.max(rect.width,rect.height,1));w=rect.width;h=rect.height;canvas.width=Math.max(1,Math.round(w*d));canvas.height=Math.max(1,Math.round(h*d));ctx!.setTransform(d,0,0,d,0,0);refresh();}
  function move(e:PointerEvent){const rect=canvas.getBoundingClientRect();mx=(e.clientX-rect.left)/rect.width*2-1;my=(e.clientY-rect.top)/rect.height*2-1;}
  function leave(){mx=0;my=0;}
  const resizeObserver=new ResizeObserver(resize);resizeObserver.observe(canvas);
  const intersection=new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;refresh();});intersection.observe(canvas);
  canvas.addEventListener("pointermove",move);canvas.addEventListener("pointerleave",leave);document.addEventListener("visibilitychange",refresh);motion.addEventListener("change",refresh);resize();
  return ()=>{cancelAnimationFrame(frame);resizeObserver.disconnect();intersection.disconnect();canvas.removeEventListener("pointermove",move);canvas.removeEventListener("pointerleave",leave);document.removeEventListener("visibilitychange",refresh);motion.removeEventListener("change",refresh);delete canvas.dataset.ready;};
}
