// Fondo shader tipo aurora / niebla de luz (SaaS, tech, nocturno). WebGL puro, sin Three.js.
//   <canvas data-aurora data-colors="#0b0f0c,#9bff5a,#1d6b4a" data-speed="0.3" data-intensity="1"></canvas>
// Si no se pasan colores usa --bg, --accent y --accent-2.
import { prefersReduced, opt, cssVar } from '../core.js';

const VERT = `attribute vec2 p; void main(){ gl_Position = vec4(p,0.,1.); }`;
const FRAG = `precision highp float;
uniform vec2 uRes; uniform float uTime; uniform vec3 c0; uniform vec3 c1; uniform vec3 c2; uniform float uInt; uniform float uScroll;
float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1,311.7)))*43758.5453); }
float noise(vec2 p){ vec2 i=floor(p), f=fract(p); vec2 u=f*f*(3.-2.*f);
  return mix(mix(hash(i),hash(i+vec2(1,0)),u.x), mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),u.x), u.y); }
float fbm(vec2 p){ float v=0., a=.5; for(int i=0;i<5;i++){ v+=a*noise(p); p*=2.02; a*=.5; } return v; }
void main(){
  vec2 uv = gl_FragCoord.xy / uRes.xy; vec2 p = uv; p.x *= uRes.x/uRes.y;
  float t = uTime;
  float band = 0.;
  for(int i=0;i<3;i++){
    float fi = float(i);
    float y = 0.55 + 0.18*sin(p.x*1.3 + t*0.6 + fi*2.1) + 0.12*fbm(vec2(p.x*1.5 - t*0.2, fi + uScroll*0.5));
    band += smoothstep(0.22, 0.0, abs(uv.y - y + fi*0.08)) * (0.7 - fi*0.18);
  }
  float n = fbm(p*2.5 + vec2(t*0.05, -t*0.08));
  vec3 col = mix(c0, c2, n*0.6);
  col = mix(col, c1, clamp(band*uInt*(0.6+n), 0., 1.));
  col += c1 * pow(band, 3.) * 0.35 * uInt;
  col *= 1.0 - 0.55*length(uv - vec2(0.5, 0.45));            // viñeteado
  col += (hash(gl_FragCoord.xy + t) - 0.5) * 0.035;          // grano
  gl_FragColor = vec4(col, 1.);
}`;

const toRGB = (hex) => {
  const c = hex.replace('#', '');
  const n = parseInt(c.length === 3 ? c.split('').map((x) => x + x).join('') : c, 16);
  return [(n >> 16 & 255) / 255, (n >> 8 & 255) / 255, (n & 255) / 255];
};

export default function initAurora(root = document) {
  root.querySelectorAll('canvas[data-aurora]').forEach((canvas) => {
    const gl = canvas.getContext('webgl', { antialias: false, premultipliedAlpha: false });
    if (!gl) return;
    const sh = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); return s; };
    const prog = gl.createProgram();
    gl.attachShader(prog, sh(gl.VERTEX_SHADER, VERT));
    gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, FRAG));
    gl.linkProgram(prog);
    gl.useProgram(prog);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const loc = gl.getAttribLocation(prog, 'p');
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);

    const u = (n) => gl.getUniformLocation(prog, n);
    const colors = (canvas.dataset.colors || `${cssVar('--bg')},${cssVar('--accent')},${cssVar('--accent-2')}`)
      .split(',').map((c) => toRGB(c.trim() || '#000000'));
    ['c0', 'c1', 'c2'].forEach((n, i) => gl.uniform3fv(u(n), colors[i] || colors[0]));
    gl.uniform1f(u('uInt'), opt(canvas, 'intensity', 1));

    const speed = opt(canvas, 'speed', 0.3);
    const scale = 0.5; // renderiza a media resolución: es niebla, no necesita más
    const resize = () => {
      canvas.width = canvas.clientWidth * scale;
      canvas.height = canvas.clientHeight * scale;
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.uniform2f(u('uRes'), canvas.width, canvas.height);
    };
    addEventListener('resize', resize);
    resize();

    let visible = true;
    new IntersectionObserver(([e]) => { visible = e.isIntersecting; }).observe(canvas);
    const start = performance.now();
    const frame = (now) => {
      if (visible) {
        gl.uniform1f(u('uTime'), prefersReduced ? 4 : ((now - start) / 1000) * speed);
        gl.uniform1f(u('uScroll'), scrollY / innerHeight);
        gl.drawArrays(gl.TRIANGLES, 0, 3);
      }
      if (!prefersReduced) requestAnimationFrame(frame);
    };
    requestAnimationFrame(frame);
  });
}
