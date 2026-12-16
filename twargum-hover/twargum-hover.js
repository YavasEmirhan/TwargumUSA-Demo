/* TWARGUM maskotu: hafif hover derinlik efekti. Bağımlılık yok (WebGL2).
   <div class="twargum" data-twargum data-maps="assets/maps.webp"> içindeki iki <img> üstüne çizer.
   WebGL yoksa ya da kullanıcı hareketi azaltmışsa görseller olduğu gibi kalır. */
(() => {
  'use strict';

  // Ayarlar: data-strength="1" ile topluca artırılıp azaltılabilir.
  const DEPTH = [0.031, 0.018]; // en fazla kayma (genişliğin oranı)
  const SPIN = [0.26, 0.16]; // Dünya'nın dönüşü (radyan)
  const SPRING = { stiffness: 90, damping: 17 };
  const EARTH = { x: 186.75 / 1024, y: 396.19 / 1024, r: 123.86 / 1024, tex: 123.86 / 260 };

  const VERT = `#version 300 es
  in vec2 p; out vec2 uv;
  void main(){ uv = vec2(p.x, -p.y) * .5 + .5; gl_Position = vec4(p, 0., 1.); }`;

  const FRAG = `#version 300 es
  precision highp float;
  in vec2 uv; out vec4 outc;
  uniform sampler2D body, earth, maps;
  uniform vec2 tilt, depthAmt, spin, light;
  uniform float hover;
  uniform vec4 globe; // x, y, yarıçap, dokudaki yarıçap

  vec2 at(float d){
    vec2 o = tilt * depthAmt;
    o.y *= smoothstep(0., .22, 1. - uv.y); // ayaklar yere sabit
    return uv - o * (d - .45);
  }
  float depth(vec2 q){ return texture(maps, q).r; }

  void main(){
    // Derinlik boyunca yakından uzağa ilerle, yüzeye ilk değdiği yeri bul.
    float hi = 1., lo = 0.;
    for (int i = 1; i <= 24; i++){
      float d = 1. - float(i) / 24.;
      if (depth(at(d)) >= d){ lo = d; break; }
      hi = d;
    }
    for (int i = 0; i < 5; i++){
      float m = (hi + lo) * .5;
      if (depth(at(m)) >= m) lo = m; else hi = m;
    }
    vec2 q = at(lo);
    vec4 c = textureGrad(body, q, dFdx(uv), dFdy(uv)); // önceden alfa ile çarpılmış

    vec3 n; n.xy = texture(maps, q).gb * 2. - 1.;
    n.z = sqrt(max(0., 1. - dot(n.xy, n.xy)));
    vec2 toL = light - uv;
    vec3 l = normalize(vec3(toL, .32));
    float fall = exp(-dot(toL, toL) * 5.);
    float diff = max(dot(n, l), 0.) * fall;
    float spec = pow(max(dot(n, normalize(l + vec3(0., 0., 1.))), 0.), 24.) * fall;
    float lum = dot(c.rgb, vec3(.3, .6, .1));
    c.rgb *= 1. + hover * .6 * diff;
    c.rgb += hover * spec * (.05 * c.a + .45 * lum);

    // Turuncu çizgiler ve yıldızlar: hover'da biraz daha parlar, çevresine ışık verir.
    float line = smoothstep(.22, .6, c.r - c.b);
    vec3 b = textureLod(body, q, 3.5).rgb * .6 + textureLod(body, q, 5.).rgb * .4;
    float bloom = max(0., b.r - b.b - .04);
    c.rgb += hover * (line * vec3(.2, .09, .01) + bloom * vec3(.75, .33, .05)) * c.a;
    c.rgb = min(c.rgb, c.a);

    // Dünya: gerçek küre gibi döner, elle birlikte kayar.
    vec2 gc = globe.xy + tilt * depthAmt * .5;
    vec2 g = (uv - gc) / globe.z;
    float gr = length(g), aa = fwidth(gr);
    if (gr < 1. + aa){
      vec3 P = vec3(g, sqrt(max(0., 1. - gr * gr)));
      vec3 gn = P;
      vec2 s = tilt * spin, cs = cos(s), sn = sin(s);
      P = vec3(cs.x * P.x - sn.x * P.z, P.y, sn.x * P.x + cs.x * P.z);
      P = vec3(P.x, cs.y * P.y - sn.y * P.z, sn.y * P.y + cs.y * P.z);
      if (P.z < 0.) P.xy = normalize(P.xy);
      vec3 e = texture(earth, .5 + P.xy * .985 * globe.w).rgb;
      e *= 1. + hover * .28 * max(dot(gn, l), 0.) * fall;
      float ea = 1. - smoothstep(1. - aa, 1. + aa * .2, gr);
      c = vec4(min(e, 1.) * ea, ea) + c * (1. - ea);
    }
    outc = c;
  }`;

  const loaded = (img) => img.decode ? img.decode().catch(() => new Promise((ok, no) => {
    if (img.complete && img.naturalWidth) return ok();
    img.onload = ok; img.onerror = no;
  })) : Promise.resolve();

  async function start(root) {
    const [bodyImg, earthImg] = root.querySelectorAll('img');
    const mapsImg = new Image();
    mapsImg.src = root.dataset.maps;
    await Promise.all([bodyImg, earthImg, mapsImg].map(loaded));

    const canvas = document.createElement('canvas');
    canvas.setAttribute('aria-hidden', 'true');
    const gl = canvas.getContext('webgl2', { premultipliedAlpha: true, antialias: false });
    if (!gl) return;

    const prog = gl.createProgram();
    for (const [type, src] of [[gl.VERTEX_SHADER, VERT], [gl.FRAGMENT_SHADER, FRAG]]) {
      const s = gl.createShader(type);
      gl.shaderSource(s, src); gl.compileShader(s);
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s));
      gl.attachShader(prog, s);
    }
    gl.bindAttribLocation(prog, 0, 'p');
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(prog));
    gl.useProgram(prog);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);

    const U = (n) => gl.getUniformLocation(prog, n);
    [['body', bodyImg, true], ['earth', earthImg, false], ['maps', mapsImg, false]].forEach(([name, img, pre], i) => {
      gl.activeTexture(gl.TEXTURE0 + i);
      gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
      gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, pre);
      gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL, gl.NONE);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      if (name === 'maps') gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
      else { gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); }
      gl.uniform1i(U(name), i);
    });
    const k = Number(root.dataset.strength || 1);
    gl.uniform2f(U('depthAmt'), DEPTH[0] * k, DEPTH[1] * k);
    gl.uniform2f(U('spin'), SPIN[0] * k, SPIN[1] * k);
    gl.uniform4f(U('globe'), EARTH.x, EARTH.y, EARTH.r, EARTH.tex);
    const uTilt = U('tilt'), uLight = U('light'), uHover = U('hover');

    // Yay: [eğim x, eğim y, ışık x, ışık y, hover]
    const pos = [0, 0, 0.5, 0.35, 0], vel = [0, 0, 0, 0, 0], to = [0, 0, 0.5, 0.35, 0];
    let raf = 0, last = 0, visible = true;

    const draw = () => {
      gl.uniform2f(uTilt, pos[0], pos[1]);
      gl.uniform2f(uLight, pos[2], pos[3]);
      gl.uniform1f(uHover, Math.min(1, Math.max(0, pos[4])));
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    };
    const tick = (now) => {
      let dt = Math.min(0.05, last ? (now - last) / 1000 : 1 / 60), moving = false;
      last = now;
      for (; dt > 0; dt -= 1 / 240) {
        const h = Math.min(dt, 1 / 240);
        for (let i = 0; i < 5; i++) {
          vel[i] += ((to[i] - pos[i]) * SPRING.stiffness - vel[i] * SPRING.damping) * h;
          pos[i] += vel[i] * h;
        }
      }
      for (let i = 0; i < 5; i++) {
        if (Math.abs(to[i] - pos[i]) > 4e-4 || Math.abs(vel[i]) > 4e-4) moving = true;
      }
      if (!moving) for (let i = 0; i < 5; i++) { pos[i] = to[i]; vel[i] = 0; }
      draw();
      raf = moving && visible ? requestAnimationFrame(tick) : 0; // durunca işlemci kullanmaz
    };
    const wake = () => { if (!raf && visible) { last = 0; raf = requestAnimationFrame(tick); } };

    const resize = () => {
      const px = Math.round(Math.min(1280, root.clientWidth * Math.min(2, devicePixelRatio || 1)));
      if (!px || canvas.width === px) return;
      canvas.width = canvas.height = px;
      gl.viewport(0, 0, px, px);
      draw();
    };

    const area = root.closest('[data-twargum-area]') || root;
    const clamp = (v) => Math.max(-1, Math.min(1, v));
    if (matchMedia('(hover: hover) and (pointer: fine)').matches) {
      area.addEventListener('pointermove', (e) => {
        const r = root.getBoundingClientRect();
        const x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
        to[0] = clamp((x - 0.5) * 1.6); to[1] = clamp((y - 0.45) * 1.6);
        to[2] = x; to[3] = y; to[4] = 1;
        wake();
      }, { passive: true });
      area.addEventListener('pointerleave', () => { to[0] = to[1] = to[4] = 0; wake(); });
    } else {
      // Dokunmatik ekranda hover yok: sayfa kayarken çok hafif derinlik.
      addEventListener('scroll', () => {
        if (!visible) return;
        const r = root.getBoundingClientRect();
        const c = clamp((r.top + r.height / 2) / innerHeight * 2 - 1);
        to[0] = c * 0.6; to[1] = c * 0.5;
        wake();
      }, { passive: true });
    }

    new ResizeObserver(resize).observe(root);
    new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible) wake(); }).observe(root);
    canvas.addEventListener('webglcontextlost', () => { visible = false; root.classList.remove('is-live'); canvas.remove(); });

    root.append(canvas);
    resize();
    root.classList.add('is-live');
  }

  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const io = new IntersectionObserver((entries) => entries.forEach((e) => {
    if (!e.isIntersecting) return;
    io.unobserve(e.target);
    start(e.target).catch((err) => console.warn('twargum-hover:', err));
  }), { rootMargin: '200px' });
  // React/Next gibi sonradan eklenen öğeler için: öğe sayfaya gelince window.twargumInit() çağır.
  const init = () => document.querySelectorAll('[data-twargum]:not([data-twargum-ready])').forEach((el) => {
    el.dataset.twargumReady = '';
    io.observe(el);
  });
  window.twargumInit = init;
  init();
})();
