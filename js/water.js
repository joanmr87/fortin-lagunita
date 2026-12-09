/* Efectos de agua en WebGL, sin librerías.
   [data-water]    canvas sobre una foto: el río ondula y responde al mouse / al dedo con ondas.
   [data-caustics] canvas de fondo: la luz que hace el sol en el fondo de una pileta.
   Si no hay WebGL o la persona pidió menos movimiento, queda la foto quieta. */
(() => {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const DPR = Math.min(window.devicePixelRatio || 1, 1.5);

  const VERT = `attribute vec2 p; varying vec2 v; void main(){ v = p * .5 + .5; gl_Position = vec4(p, 0., 1.); }`;

  const WATER_FRAG = `
    precision highp float;
    varying vec2 v;
    uniform sampler2D tex;
    uniform vec2 res, img;
    uniform float t, horizon;
    uniform vec4 rip[10];           // x, y (uv de pantalla), inicio, fuerza
    // cover: misma encuadre que object-fit: cover; object-position: 50% 60%
    vec2 cover(vec2 uv){
      float rs = res.x / res.y, ri = img.x / img.y;
      vec2 s = rs > ri ? vec2(1., ri / rs) : vec2(rs / ri, 1.);
      vec2 o = vec2(.5, .6) * (1. - s);
      return vec2(uv.x * s.x + o.x, uv.y * s.y + o.y);
    }
    void main(){
      vec2 uv = vec2(v.x, 1. - v.y);           // y hacia abajo, como la foto
      vec2 tuv = cover(uv);
      float w = smoothstep(horizon - .015, horizon + .06, tuv.y);   // solo el agua
      float depth = (tuv.y - horizon) / (1. - horizon);
      vec2 off = vec2(0.);
      // oleaje suave: varias ondas cruzadas, más fuertes cerca de la orilla
      float a = .0016 + .0042 * depth;
      off.x += sin(tuv.y * 90. - t * 1.6 + sin(tuv.x * 6. + t * .4) * 2.) * a;
      off.y += sin(tuv.x * 26. + t * 1.1) * a * .7 + sin(tuv.y * 150. - t * 2.3) * a * .5;
      // ondas que deja el puntero
      float aspect = res.x / res.y;
      float glint = 0.;
      for (int i = 0; i < 10; i++) {
        vec4 r = rip[i];
        float age = t - r.z;
        if (r.w <= 0. || age < 0. || age > 4.) continue;
        vec2 d = uv - r.xy; d.x *= aspect;
        float dist = length(d);
        float ring = age * .22;
        float k = sin((dist - ring) * 70.) * exp(-abs(dist - ring) * 18.) * exp(-age * 1.1) * r.w;
        off += normalize(d + 1e-4) * k * .012;
        glint += max(k, 0.) * .35;
      }
      off *= w;
      vec3 col = texture2D(tex, tuv + off).rgb;
      // brillos del sol sobre el agua
      float sp = sin(tuv.x * 220. + t * 2.) * sin(tuv.y * 340. - t * 3.1) * sin(tuv.x * 90. - tuv.y * 120. + t);
      col += pow(max(sp, 0.), 14.) * .55 * w * (.4 + depth);
      col += glint * w * vec3(.85, .95, 1.);
      gl_FragColor = vec4(col, 1.);
    }`;

  const CAUSTIC_FRAG = `
    precision highp float;
    varying vec2 v;
    uniform vec2 res;
    uniform float t;
    float lines(vec2 p, float s){
      vec2 q = p;
      for (int k = 0; k < 4; k++) {
        float fk = float(k);
        q += .55 * vec2(sin(q.y * 1.6 + s * .8 + fk * 1.7), sin(q.x * 1.4 - s * .65 + fk * 1.1));
      }
      float val = sin(q.x) * sin(q.y);
      return pow(1. - abs(val), 7.);
    }
    void main(){
      vec2 p = v * res / 170.;
      float c = lines(p, t) * .7 + lines(p * 1.35 + 3.1, t * 1.2) * .45;
      vec3 col = mix(vec3(.43, .86, .88), vec3(1.), c * .6) * c;
      gl_FragColor = vec4(col, c * .9);
    }`;

  function gl3(canvas, frag) {
    const gl = canvas.getContext('webgl', { premultipliedAlpha: false, alpha: true, antialias: false, preserveDrawingBuffer: true });
    if (!gl) return null;
    const sh = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) { console.warn(gl.getShaderInfoLog(s)); return null; } return s; };
    const vs = sh(gl.VERTEX_SHADER, VERT), fs = sh(gl.FRAGMENT_SHADER, frag);
    if (!vs || !fs) return null;
    const pr = gl.createProgram(); gl.attachShader(pr, vs); gl.attachShader(pr, fs); gl.linkProgram(pr);
    if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) return null;
    gl.useProgram(pr);
    const buf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
    const loc = gl.getAttribLocation(pr, 'p'); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
    const u = name => gl.getUniformLocation(pr, name);
    return { gl, u };
  }

  function sizer(canvas, gl, onResize) {
    const fit = () => {
      const r = canvas.getBoundingClientRect();
      const w = Math.max(1, Math.round(r.width * DPR)), h = Math.max(1, Math.round(r.height * DPR));
      if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; gl.viewport(0, 0, w, h); onResize(w, h); }
    };
    new ResizeObserver(fit).observe(canvas); fit();
  }

  function loop(canvas, draw) {
    let on = true, raf = 0; const t0 = performance.now();
    const tick = now => { draw((now - t0) / 1000); raf = on ? requestAnimationFrame(tick) : 0; };
    new IntersectionObserver(([e]) => {
      on = e.isIntersecting && !document.hidden;
      if (on && !raf) raf = requestAnimationFrame(tick);
    }).observe(canvas);
    document.addEventListener('visibilitychange', () => { on = !document.hidden; if (on && !raf) raf = requestAnimationFrame(tick); });
    raf = requestAnimationFrame(tick);
    return () => (performance.now() - t0) / 1000;
  }

  // Río del hero
  document.querySelectorAll('canvas[data-water]').forEach(canvas => {
    if (reduce) return;
    const ctx = gl3(canvas, WATER_FRAG); if (!ctx) return;
    const { gl, u } = ctx;
    const image = new Image();
    image.onload = () => {
      const tex = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, tex);
      gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, image);
      [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T].forEach(p => gl.texParameteri(gl.TEXTURE_2D, p, gl.CLAMP_TO_EDGE));
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
      gl.uniform2f(u('img'), image.naturalWidth, image.naturalHeight);
      gl.uniform1f(u('horizon'), parseFloat(canvas.dataset.horizon || '.55'));
      sizer(canvas, gl, (w, h) => gl.uniform2f(u('res'), w, h));
      const rips = new Float32Array(40); let next = 0;
      const add = (x, y, s) => { rips.set([x, y, now(), s], next * 4); next = (next + 1) % 10; };
      const uT = u('t'), uR = u('rip');
      const now = loop(canvas, time => { gl.uniform1f(uT, time); gl.uniform4fv(uR, rips); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); });
      canvas.classList.add('is-ready');
      // el canvas no recibe eventos (el texto va encima): escuchamos en el hero
      const host = canvas.closest('section') || canvas;
      let last = 0;
      const pos = e => { const r = canvas.getBoundingClientRect(); return [(e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height]; };
      host.addEventListener('pointermove', e => { const t = performance.now(); if (t - last < 140) return; last = t; const [x, y] = pos(e); add(x, y, .45); }, { passive: true });
      host.addEventListener('pointerdown', e => { const [x, y] = pos(e); add(x, y, 1.1); }, { passive: true });
      // gotas sueltas para que el agua no quede quieta
      setInterval(() => { if (!document.hidden) add(.1 + Math.random() * .8, .66 + Math.random() * .26, .35 + Math.random() * .3); }, 1700);
    };
    image.src = canvas.dataset.src;
  });

  // Cáusticas de fondo
  document.querySelectorAll('canvas[data-caustics]').forEach(canvas => {
    const ctx = gl3(canvas, CAUSTIC_FRAG); if (!ctx) return;
    const { gl, u } = ctx;
    gl.enable(gl.BLEND); gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
    sizer(canvas, gl, (w, h) => gl.uniform2f(u('res'), w, h));
    const uT = u('t');
    const draw = time => { gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); gl.uniform1f(uT, time * .6); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); };
    if (reduce) { draw(4); return; }
    loop(canvas, draw);
  });
})();
