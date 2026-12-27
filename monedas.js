// The coins that fall on the cover: real relief (img/monedas.webp holds the normals and the dirt of four coins) lit as old gold.
// Without WebGL, or with "reduce motion", two still ones are shown (.still in the CSS).
{
  const hero = document.querySelector('.hero'), canvas = hero.querySelector('.coins');
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  const VS = `attribute vec2 q; uniform vec2 at, size; varying vec2 p; void main(){ p = q * 1.12; gl_Position = vec4(at + q * size, 0., 1.); }`;
  const FS = `precision highp float; varying vec2 p;
  uniform mat3 m; uniform sampler2D atlas; uniform vec2 sides; uniform float soft, px, silver, fade, far;
  const float H = .085;
  // What the metal reflects: a dark room with a big window, a strip of light and the purple of the page.
  vec3 room(vec3 d, float r){
    float w = mix(.05, .55, r);
    vec3 c = mix(vec3(.030,.016,.030), vec3(.20,.13,.17), smoothstep(-.9, .9, d.y));
    c += vec3(.30,.10,.36) * smoothstep(.2, -1., d.y) * .55;
    float a = smoothstep(.62 - w, .62 + w, dot(d, normalize(vec3(-.55,.62,.56))));
    float b = smoothstep(.80 - w, .80 + w, dot(d, normalize(vec3(.75,.10,.65))));
    float s = smoothstep(.10 + w, .0, abs(d.x * .8 + d.y * .35 - .28)) * step(0., d.z);
    return c + vec3(1.,.93,.80) * (a * 1.15 + s * .26) + vec3(1.,.72,.50) * b * .40;
  }
  float ring(vec2 v){ float a = atan(v.y, v.x); return 1. - .010 * sin(a * 3. + 1.) - .007 * sin(a * 7. + 2.6) - .004 * sin(a * 17.); }
  vec4 coin(vec2 s){
    vec3 o = vec3(s, 3.) * m, d = vec3(0., 0., -1.) * m, n = vec3(0.); float t = 1e5, cav = 1.; vec3 q; bool side = false;
    float f = d.z < 0. ? 1. : -1.;
    if (abs(d.z) > 1e-4){ float k = (f * H - o.z) / d.z; q = o + d * k; if (length(q.xy) < ring(q.xy)) t = k; }
    if (t > 1e4){
      float a = dot(d.xy, d.xy), b = dot(o.xy, d.xy), c = dot(o.xy, o.xy) - .985, e = b * b - a * c;
      if (e > 0. && a > 1e-5){ float k = (-b - sqrt(e)) / a; q = o + d * k; if (abs(q.z) < H){ t = k; side = true; } }
    }
    if (t > 1e4) return vec4(0.);
    if (side){
      float a = atan(q.y, q.x); n = normalize(vec3(q.xy, 0.)); n = normalize(n + vec3(-n.y, n.x, 0.) * .55 * sin(a * 110.) * smoothstep(H, H * .6, abs(q.z)));
      n.z += .35 * sin(q.z * 40.); cav = .62 + .3 * sin(a * 110. + 1.5);
    } else {
      float which = f > 0. ? sides.x : sides.y; vec2 uv = vec2(q.x * f, -q.y) * .5 + .5;
      uv = (clamp(uv, .004, .996) + vec2(mod(which, 2.), floor(which / 2.))) * .5;
      vec3 c = texture2D(atlas, uv, soft).rgb; vec2 k = (c.xy * 2. - 1.) ;
      n = normalize(vec3(k.x * f, -k.y, f * sqrt(max(.05, 1. - dot(k, k))))); cav = c.z;
    }
    n = normalize(m * n);
    vec3 v = vec3(0., 0., 1.); float nv = max(dot(n, v), 0.);
    float worn = smoothstep(.45, .95, cav), r = mix(.62, .20, worn);
    vec3 metal = mix(mix(vec3(.50,.23,.045), vec3(1.,.62,.17), worn), mix(vec3(.36,.33,.34), vec3(.93,.90,.86), worn), silver);
    vec3 spec = metal + (1. - metal) * pow(1. - nv, 5.) * .6;
    float key = max(dot(n, normalize(vec3(-.45,.60,.66))), 0.);
    vec3 col = room(reflect(-v, n), r) * spec + metal * (key * .30 + .05);
    vec3 h = normalize(normalize(vec3(-.45,.60,.66)) + v); col += spec * pow(max(dot(n, h), 0.), mix(12., 90., worn)) * mix(.06, .80, worn);
    float dirt = smoothstep(.56, .14, cav); col = mix(col * mix(.30, 1.06, smoothstep(.10, .66, cav)), vec3(.050,.022,.014), dirt * .82);
    col = col * (2.51 * col + .03) / (col * (2.43 * col + .59) + .14);
    return vec4(mix(pow(clamp(col, 0., 1.), vec3(.4545)), vec3(.50,.12,.62), far), 1.); // the far ones sink into the purple
  }
  void main(){
    vec4 c = vec4(0.); float e = px * .25;
    c += coin(p + vec2(e, e * .5)); c += coin(p + vec2(-e, -e * .5)); c += coin(p + vec2(-e * .5, e)); c += coin(p + vec2(e * .5, -e));
    c *= .25;
    gl_FragColor = c * fade;
  }`;
  const start = (gl, canvas, img, coins) => {
    const make = (type, text) => { const s = gl.createShader(type); gl.shaderSource(s, text); gl.compileShader(s); return s; };
    const prog = gl.createProgram(); gl.attachShader(prog, make(gl.VERTEX_SHADER, VS)); gl.attachShader(prog, make(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) { console.warn(gl.getProgramInfoLog(prog)); return; }
    gl.useProgram(prog);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0); gl.bindAttribLocation(prog, 0, 'q'); gl.vertexAttribPointer(gl.getAttribLocation(prog, 'q'), 2, gl.FLOAT, false, 0, 0);
    gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL, gl.NONE);
    gl.bindTexture(gl.TEXTURE_2D, gl.createTexture()); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, img); gl.generateMipmap(gl.TEXTURE_2D);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
    const u = {}; for (const n of ['at', 'size', 'm', 'sides', 'soft', 'px', 'silver', 'fade', 'far']) u[n] = gl.getUniformLocation(prog, n);
    gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);

    let W = 0, Hh = 0, D = 1, seen = true, last = 0;
    const fit = () => { D = Math.min(devicePixelRatio || 1, 2); W = hero.clientWidth; Hh = hero.clientHeight; canvas.width = W * D; canvas.height = Hh * D; gl.viewport(0, 0, canvas.width, canvas.height); };
    const draw = (x, y, r, ax, ay, az, front, back, silver, soft, blur, far, fade) => {
      const [a, b, c, d, e, f] = [Math.cos(ax), Math.sin(ax), Math.cos(ay), Math.sin(ay), Math.cos(az), Math.sin(az)];
      gl.uniformMatrix3fv(u.m, false, [c * e, a * f + b * d * e, b * f - a * d * e, -c * f, a * e - b * d * f, b * e + a * d * f, d, -b * c, a * c]);
      gl.uniform2f(u.at, x / W * 2 - 1, 1 - y / Hh * 2); gl.uniform2f(u.size, r * 1.12 / W * 2, r * 1.12 / Hh * 2);
      gl.uniform2f(u.sides, front, back); gl.uniform1f(u.silver, silver); gl.uniform1f(u.soft, soft); gl.uniform1f(u.px, blur / (r * D)); gl.uniform1f(u.fade, fade); gl.uniform1f(u.far, far);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    };
    const paint = (now) => {
      const t = now / 1000, phone = W < 820, top = phone ? Hh - 395 : 60;
      gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
      for (const [x, xPhone, z, wait, f, b, silver] of coins) {
        // Near is large, quick and sharp; far is small, slow, a little blurred and tinted by the purple.
        const r = (10 + 66 * z * z) * (phone ? .74 : 1), path = Hh - top + r * 2, time = path / (26 + 92 * z);
        const k = ((t + wait * time) % time) / time, y = top - r * .2 + k * path, away = 1 - z;
        const px = (phone ? xPhone : x) * W + Math.sin(t * .45 + wait * 40) * 14 * z + mx * 60 * z;
        draw(px, y, r, .35 + Math.sin(t * .6 + wait * 30) * .45 + my * .5, t * (.75 + .5 * Math.abs(Math.sin(wait * 90))) + wait * 20, wait * 25 + Math.sin(t * .3) * .3, f, b, silver, away * 1.4 - .6, 1 + away * away * 5, away * away * .52, Math.min(1, k * 5));
      }
    };
    const loop = (now) => { if (seen && !document.hidden && now - last > 15) { last = now; paint(now); } requestAnimationFrame(loop); };
    fit(); addEventListener('resize', fit); new ResizeObserver(fit).observe(hero);
    new IntersectionObserver(([e]) => { seen = e.isIntersecting; }).observe(hero);
    requestAnimationFrame(loop);
  };

  // x on a computer, x on a phone, how near (0 to 1), when it starts, its two sides (0 eye, 1 moon, 2 sun, 3 key), silver or gold.
  // The large ones fall where the phones leave room: beside them and over the dark one.
  const all = [
    [.60, .20, .16, .10, 2, 1, 0], [.68, .40, .24, .62, 1, 3, 1], [.76, .60, .32, .30, 3, 0, 0], [.86, .86, .20, .85, 2, 1, 0], [.985, .97, .30, .48, 0, 2, 0],
    [.505, .30, .42, .78, 0, 3, 0], [.955, .76, .55, .05, 1, 2, 1], [.535, .05, .66, .36, 2, 0, 0],
    [.80, .66, .78, .60, 0, 1, 0], [.975, .96, 1, .20, 0, 2, 0], [.515, .02, .88, .90, 1, 3, 0],
  ];
  let mx = 0, my = 0;
  hero.addEventListener('pointermove', (e) => { if (e.pointerType === 'mouse') { mx += (e.clientX / innerWidth - .5 - mx) * .12; my += (e.clientY / innerHeight - .5 - my) * .12; } });
  const still = () => { hero.classList.add('still'); };
  if (calm.matches) still(); else {
    const img = new Image();
    img.onerror = still;
    img.onload = () => {
      try {
        const gl = canvas.getContext('webgl', { alpha: true, premultipliedAlpha: true, antialias: false });
        if (gl) start(gl, canvas, img, all); else still();
      } catch (e) { still(); }
    };
    img.src = canvas.dataset.src;
  }
}
