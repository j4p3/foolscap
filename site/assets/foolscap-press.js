/* Foolscap press runtime: the behaviour behind foolscap-press.css, lifted from
   the docs/press proofs. No dependencies, except that the paper ground needs
   the PaperVoronoi bundle (site/assets/press/paper-voronoi.js) loaded first;
   without it the solid token ground simply stays.

   Markup it looks for (fcPress.scan(root) re-runs it on inserted content):
     .fc-matrix                    short label -> five-by-seven dot-matrix cut
     svg.fc-wave                   animated thread divider
     .fc-paper                     drifting Voronoi ground (first one only)
     [data-fc-ambient]             pause / resume button for ground and dividers
     .fc-glitch > img              split-ink image treatment
     [data-fc-glitch-toggle]       button toggling the treatment on the page
   Theme changes are picked up from the "fc:theme" event the kit dispatches. */
(function () {
  "use strict";
  const page = document.documentElement;
  const svgNS = "http://www.w3.org/2000/svg";
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  const still = () => page.hasAttribute("data-still");

  /* ---- Dot-matrix labels ------------------------------------------------
     Five-column type cut for short identifiers. The source text stays in the
     DOM for selection, screen readers, forced colors and unsupported glyphs. */
  const glyphs = {
    A: "0e11111f111111", B: "1e11111e11111e", C: "0f10101010100f",
    D: "1e11111111111e", E: "1f10101e10101f", F: "1f10101e101010",
    G: "0f10101711110f", H: "1111111f111111", I: "1f04040404041f",
    J: "0702020212120c", K: "11121418141211", L: "1010101010101f",
    M: "111b1515111111", N: "11191915131311", O: "0e11111111110e",
    P: "1e11111e101010", Q: "0e11111115120d", R: "1e11111e141211",
    S: "0f10100e01011e", T: "1f040404040404", U: "1111111111110e",
    V: "11111111110a04", W: "1111111515150a", X: "11110a040a1111",
    Y: "11110a04040404", Z: "1f01020408101f",
    0: "0e11131519110e", 1: "040c040404040e", 2: "0e11010204081f",
    3: "1e01010e01011e", 4: "02060a121f0202", 5: "1f10101e01011e",
    6: "0708101e11110e", 7: "1f010204080808", 8: "0e11110e11110e",
    9: "0e11110f01021c", ".": "00000000000c0c", " ": "00000000000000",
    "-": "0000001f000000", "/": "01010204081010", ":": "000c0c000c0c00",
    "+": "0004041f040400", "%": "19190204081313", "'": "04040800000000",
  };
  function matrixLabel(label) {
    if (label.dataset.fcReady) return;
    const source = label.textContent.trim();
    if (!source) return;
    let dots = "", x = 0;
    for (const ch of source.toUpperCase()) {
      const rows = glyphs[ch] && glyphs[ch].match(/../g);
      if (!rows) return; // leave anything outside the cut as plain mono text
      rows.forEach((bits, y) => {
        for (let k = 0; k < 5; k++) {
          if (parseInt(bits, 16) & (16 >> k)) dots += "M" + (x + k * 10) + " " + y * 10 + "h8v8h-8Z";
        }
      });
      x += ch === " " ? 40 : ch === "." || ch === ":" || ch === "'" ? 36 : 65;
    }
    const svg = document.createElementNS(svgNS, "svg");
    svg.setAttribute("viewBox", "0 0 " + (x - 14) + " 68");
    svg.setAttribute("aria-hidden", "true");
    const path = document.createElementNS(svgNS, "path");
    path.setAttribute("d", dots);
    svg.append(path);
    const text = document.createElement("span");
    text.textContent = source;
    label.replaceChildren(text, svg);
    label.dataset.fcReady = "1";
  }

  /* ---- Wave dividers ----------------------------------------------------
     A small bundle of threads twisting around the horizontal rule. It only
     relocates while every thread coincides, so the straight line never jumps. */
  const turn = 2 * Math.PI;
  const threadCount = 8;
  const samples = Array.from({ length: 65 }, (_, i) => {
    const u = i / 32 - 1;
    return { u, weight: Math.cos((u * Math.PI) / 2) ** 2 };
  });
  const smoothStep = (t) => {
    const x = Math.max(0, Math.min(1, t));
    return x * x * (3 - 2 * x);
  };
  function createDivider(svg, index) {
    svg.setAttribute("viewBox", "0 -10 1000 20");
    svg.setAttribute("preserveAspectRatio", "none");
    svg.setAttribute("aria-hidden", "true");
    const threads = Array.from({ length: threadCount }, (_, i) => {
      const path = document.createElementNS(svgNS, "path");
      if (i === 2 || i === 6) path.classList.add("fc-wave-spot");
      svg.append(path);
      return path;
    });
    const period = 28 + Math.random() * 6;
    let phase = 0.32 + 0.24 * Math.random();
    let location = Math.random();
    let radius = 100, abscissas = [];
    function locate() {
      const center = radius + 20 + location * (960 - 2 * radius);
      abscissas = samples.map(({ u }) => "L" + (center + radius * u).toFixed(2) + " ");
    }
    function draw() {
      const rotation = turn * (phase * 1.65 + index * 0.3);
      threads.forEach((path, i) => {
        const t = phase - (0.18 * i) / (threadCount - 1);
        const open = smoothStep(t / 0.28) * smoothStep((0.8 - t) / 0.28);
        let d = "M0 0";
        if (open > 0) {
          const angle = rotation + (turn * i) / threadCount;
          samples.forEach(({ u, weight }, j) => {
            const twist = angle + u * 5.8;
            const depth = 1 + 0.12 * Math.cos(twist);
            d += abscissas[j] + (7.4 * open * weight * Math.sin(twist) * depth).toFixed(2);
          });
        }
        path.setAttribute("d", d + "L1000 0");
      });
    }
    function resize() {
      const width = Math.max(1, svg.clientWidth);
      // Aim for 22% of the line, capped at 260px and 36% on small screens.
      const span = Math.min(260, Math.max(100, width * 0.22), width * 0.36);
      radius = (500 * span) / width;
      locate();
      draw();
    }
    resize();
    new ResizeObserver(resize).observe(svg);
    return (seconds) => {
      phase += seconds / period;
      if (phase >= 1) {
        phase -= 1;
        location = (location + 0.24 + 0.52 * Math.random()) % 1;
        locate();
      }
      draw();
    };
  }
  const dividers = new Map();
  const visibleRules = new Set();
  let ruleRequest = 0, lastTick = 0, ruleCount = 0;
  function stepRules(now) {
    if (!lastTick) lastTick = now;
    const elapsed = now - lastTick;
    if (elapsed >= 1000 / 20) {
      for (const svg of visibleRules) {
        if (svg.isConnected) dividers.get(svg)(Math.min(elapsed, 150) / 1000);
        else { visibleRules.delete(svg); dividers.delete(svg); }
      }
      lastTick = now;
    }
    ruleRequest = requestAnimationFrame(stepRules);
  }
  function syncRules() {
    const run = visibleRules.size && !document.hidden && !still();
    if (run && !ruleRequest) ruleRequest = requestAnimationFrame(stepRules);
    if (!run && ruleRequest) {
      cancelAnimationFrame(ruleRequest);
      lastTick = ruleRequest = 0;
    }
  }
  const ruleObserver = new IntersectionObserver((entries) => {
    for (const { target, isIntersecting } of entries) {
      if (isIntersecting) visibleRules.add(target);
      else visibleRules.delete(target);
    }
    syncRules();
  });
  function wave(svg) {
    if (svg.dataset.fcReady) return;
    svg.dataset.fcReady = "1";
    dividers.set(svg, createDivider(svg, ruleCount++));
    ruleObserver.observe(svg);
  }
  /* Build a whole divider: number, wave, register mark. */
  function divider(number) {
    const el = document.createElement("div");
    el.className = "fc-divider";
    el.setAttribute("aria-hidden", "true");
    if (number != null && number !== "") {
      const n = document.createElement("span");
      n.className = "fc-matrix";
      n.textContent = typeof number === "number" ? String(number).padStart(2, "0") : number;
      el.append(n);
    }
    const svg = document.createElementNS(svgNS, "svg");
    svg.classList.add("fc-wave");
    const mark = document.createElement("span");
    mark.className = "fc-register";
    el.append(svg, mark);
    return el;
  }

  /* ---- Ambient motion: one switch for the ground and the dividers ------- */
  const ambientKey = "foolscap-ambient-paused";
  let paused = false, mount = null;
  try { paused = sessionStorage.getItem(ambientKey) === "yes"; } catch {}
  const paperSpeed = 0.3;
  function syncMotion() {
    const stop = paused || reduced.matches;
    page.toggleAttribute("data-still", stop);
    document.querySelectorAll("[data-fc-ambient]").forEach((button) => {
      button.hidden = reduced.matches;
      button.title = (paused ? "Resume" : "Pause") + " background and dividers";
      button.setAttribute("aria-label", button.title);
      button.setAttribute("aria-pressed", String(paused));
    });
    if (mount) mount.setSpeed(stop ? 0 : paperSpeed);
    syncRules();
    syncGlitch();
  }
  document.addEventListener("click", (event) => {
    const target = event.target instanceof Element ? event.target : null;
    if (!target) return;
    if (target.closest("[data-fc-ambient]")) {
      paused = !paused;
      try { sessionStorage.setItem(ambientKey, paused ? "yes" : "no"); } catch {}
      syncMotion();
    } else if (target.closest("[data-fc-glitch-toggle]")) {
      setGlitch(!glitchOn);
    }
  });
  reduced.addEventListener("change", syncMotion);

  /* ---- Paper ground -----------------------------------------------------
     Adapted from pitchpine_site/src/voronoi-bg.js: four shades per theme,
     0.55 scale, 0.28 distortion, 0.008 gap, 0.3 speed, 1920x1080 pixel budget.
     Override fcPress.palettes before DOMContentLoaded for another palette. */
  const palettes = {
    light: { colors: ["#F6F0E1", "#F3ECDC", "#F8F3E6", "#F2EAD8"], gap: "#EEE6D1" },
    dark: { colors: ["#081720", "#0A1923", "#07151D", "#0B1B25"], gap: "#10222D" },
  };
  let paperStarted = false;
  function paper(el) {
    if (paperStarted || !el) return;
    paperStarted = true;
    el.setAttribute("aria-hidden", "true");
    const lib = window.PaperVoronoi;
    if (!lib) return el.remove();
    (async () => {
      const { ShaderMount, ShaderFitOptions, defaultPatternSizing: size, getShaderColorFromString: color,
              getShaderNoiseTexture, voronoiFragmentShader } = lib;
      const noise = getShaderNoiseTexture();
      await noise.decode();
      const palette = () => {
        const p = palettes[page.dataset.theme === "dark" ? "dark" : "light"];
        return { u_colors: p.colors.map(color), u_colorsCount: p.colors.length, u_colorGap: color(p.gap) };
      };
      mount = new ShaderMount(el, voronoiFragmentShader, {
        ...palette(), u_stepsPerColor: 2, u_colorGlow: color("#ffffff00"), u_distortion: 0.28,
        u_gap: 0.008, u_glow: 0, u_noiseTexture: noise, u_fit: ShaderFitOptions[size.fit],
        u_scale: 0.55, u_rotation: size.rotation, u_offsetX: size.offsetX, u_offsetY: size.offsetY,
        u_originX: size.originX, u_originY: size.originY, u_worldWidth: size.worldWidth, u_worldHeight: size.worldHeight,
      }, undefined, 0, 0, 1, 1920 * 1080);
      mount.setSpeed(still() ? 0 : paperSpeed);
      document.addEventListener("fc:theme", () => mount.setUniforms(palette()));
    })().catch(() => el.remove()); // the solid token ground remains without GPU support
  }

  /* ---- Glitch images ----------------------------------------------------
     The split-ink pass of the plate shader, for any readable image. One
     shared WebGL2 context renders every figure; each figure shows a 2D copy.
     Still by default; it moves only while the pointer or focus is on it. */
  const glitchKey = "foolscap-glitch";
  let glitchOn = true;
  try { glitchOn = sessionStorage.getItem(glitchKey) !== "off"; } catch {}
  const figures = new Map(); // figure -> { img, canvas, seed }
  let gl = null, glCanvas = null, glState = null, glFailed = false;
  let hot = null, glitchFrame = 0, glitchTime = 0, glitchPrev = 0;

  function pipeline() {
    if (glState || glFailed) return glState;
    try {
      glCanvas = document.createElement("canvas");
      gl = glCanvas.getContext("webgl2", { alpha: true, antialias: false, premultipliedAlpha: true, preserveDrawingBuffer: true });
      if (!gl) throw Error("no webgl2");
      const program = gl.createProgram();
      const compile = (type, code) => {
        const s = gl.createShader(type);
        gl.shaderSource(s, code);
        gl.compileShader(s);
        if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(s));
        gl.attachShader(program, s);
        gl.deleteShader(s);
      };
      compile(gl.VERTEX_SHADER, `#version 300 es
      out vec2 uv;
      void main(){
        vec2 p=vec2(float((gl_VertexID<<1)&2),float(gl_VertexID&2));
        uv=vec2(p.x,1.-p.y);
        gl_Position=vec4(2.*p-1.,0.,1.);
      }`);
      compile(gl.FRAGMENT_SHADER, `#version 300 es
      precision highp float;
      uniform sampler2D plate;
      uniform vec2 size;
      uniform float t;
      uniform float seed;
      in vec2 uv;
      out vec4 col;
      float hash(vec2 p){
        vec3 p3=fract(p.xyx*vec3(.1031,.1030,.0973));
        p3+=dot(p3,p3.yzx+33.33);
        return fract((p3.x+p3.y)*p3.z);
      }
      vec4 ink(vec2 p){
        vec4 c=texture(plate,clamp(p,.001,.999));
        return vec4(c.rgb*c.a,c.a);
      }
      void main(){
        vec2 p=uv;
        // Work in plate units so bands keep their weight at any image size.
        vec2 xy=p*vec2(900.,900.*size.y/size.x);
        float grain=hash(floor(xy*1.6)+seed)-.5;
        // Offset a few scan lines, independently of the page theme.
        float key=hash(vec2(floor(xy.y/7.),1.+seed));
        float phase=.64+.36*sin(t*2.8+key*20.);
        float shift=step(.81,key)*sin(key*95.)*.077*phase;
        shift+=.008*sin(xy.y*.075+t*2.)*smoothstep(.6,.9,p.y);
        p.x+=shift;
        vec4 c=ink(p);
        // Separate the colour channels, wider where a band has moved.
        float s=.0033+.38*abs(shift);
        vec4 l=ink(p-vec2(s,.001)), h=ink(p+vec2(s,.001));
        vec4 separated=vec4(l.r,c.g,h.b,max(c.a,max(l.a,h.a)));
        c=mix(c,separated,.70+.30*smoothstep(.001,.024,abs(shift)));
        float amount=c.a*(1.-.5*dot(c.rgb,vec3(.299,.587,.114)));
        float row=mod(floor(xy.y*1.5),4.);
        c.rgb+=amount*(grain*.13-.07*step(2.8,row));
        vec2 block=floor(xy/vec2(24.,3.));
        if(hash(block+seed)>.978 && uv.y>.24 && uv.y<.89 && amount>.18)c=mix(c,vec4(.07,.87,.9,1.),.88);
        col=vec4(clamp(c.rgb,0.,1.),clamp(c.a,0.,1.));
      }`);
      gl.linkProgram(program);
      if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(program));
      gl.useProgram(program);
      gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
      for (const p of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, p, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
      const u = (name) => gl.getUniformLocation(program, name);
      glState = { size: u("size"), t: u("t"), seed: u("seed"), bound: null };
      glCanvas.addEventListener("webglcontextlost", () => { glState = null; glFailed = true; setGlitch(glitchOn); });
    } catch (error) {
      glFailed = true;
      glState = null;
    }
    return glState;
  }
  function render(figure, time) {
    const entry = figures.get(figure);
    const state = pipeline();
    if (!entry || !state) return false;
    const { img, canvas, seed } = entry;
    const box = img.getBoundingClientRect();
    if (!box.width || !img.naturalWidth) return false;
    const w = Math.min(1800, img.naturalWidth, Math.round(box.width * Math.max(1.5, devicePixelRatio || 1)));
    const h = Math.max(1, Math.round((w * img.naturalHeight) / img.naturalWidth));
    try {
      if (glCanvas.width !== w || glCanvas.height !== h) { glCanvas.width = w; glCanvas.height = h; }
      if (state.bound !== img) {
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img); // throws on cross-origin
        state.bound = img;
      }
      gl.viewport(0, 0, w, h);
      gl.uniform2f(state.size, w, h);
      gl.uniform1f(state.t, time);
      gl.uniform1f(state.seed, seed);
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; }
      const c = canvas.getContext("2d");
      c.clearRect(0, 0, w, h);
      c.drawImage(glCanvas, 0, 0);
      return true;
    } catch (error) {
      state.bound = null;
      return false;
    }
  }
  /* Images the shader may not read (another origin without CORS, or no WebGL2)
     get the same band shift and channel split from an SVG filter instead. */
  let filterHost = null, filterCount = 0;
  function filterFor(entry) {
    if (entry.filter) return entry.filter;
    if (!filterHost) {
      filterHost = document.createElementNS(svgNS, "svg");
      filterHost.setAttribute("aria-hidden", "true");
      filterHost.setAttribute("width", "0");
      filterHost.setAttribute("height", "0");
      filterHost.style.position = "absolute";
      document.body.append(filterHost);
    }
    const id = "fc-glitch-filter-" + ++filterCount;
    filterHost.insertAdjacentHTML("beforeend",
      `<filter id="${id}" x="-6%" y="0" width="112%" height="100%" color-interpolation-filters="sRGB">
        <feTurbulence type="fractalNoise" baseFrequency="0.00001 0.045" numOctaves="1" seed="${entry.seed}" result="noise"/>
        <feComponentTransfer in="noise" result="bands">
          <feFuncR type="discrete" tableValues=".5 .5 .5 .5 .5 .22 .5 .5 .5 .5 .5 .8 .5 .5 .5 .5 .5 .5"/>
          <feFuncG type="discrete" tableValues=".5 .5"/>
        </feComponentTransfer>
        <feDisplacementMap in="SourceGraphic" in2="bands" scale="30" xChannelSelector="R" yChannelSelector="G" result="moved"/>
        <feColorMatrix in="moved" type="matrix" values="1 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 1 0" result="red"/>
        <feOffset in="red" dx="-2" dy="0" result="redShift"/>
        <feColorMatrix in="moved" type="matrix" values="0 0 0 0 0  0 1 0 0 0  0 0 0 0 0  0 0 0 1 0" result="green"/>
        <feColorMatrix in="moved" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 1 0 0  0 0 0 1 0" result="blue"/>
        <feOffset in="blue" dx="2" dy="1" result="blueShift"/>
        <feBlend in="redShift" in2="green" mode="screen" result="rg"/>
        <feBlend in="rg" in2="blueShift" mode="screen"/>
      </filter>`);
    entry.filter = filterHost.lastElementChild;
    return entry.filter;
  }
  function show(figure) {
    const entry = figures.get(figure);
    if (!entry) return;
    let mode = "off";
    if (glitchOn) mode = render(figure, 0) ? "on" : "filter";
    entry.img.style.filter = mode === "filter" ? `url(#${filterFor(entry).id})` : "";
    if (mode === "filter") entry.filter.firstElementChild.setAttribute("seed", entry.seed);
    figure.dataset.fcGlitch = mode;
  }
  function tickGlitch(stamp) {
    glitchFrame = 0;
    if (!hot || !glitchOn || still() || document.hidden || !hot.isConnected) return;
    if (stamp - glitchPrev >= 1000 / 30) {
      glitchTime += Math.min(0.08, (stamp - glitchPrev) / 1000);
      glitchPrev = stamp;
      const entry = figures.get(hot);
      if (hot.dataset.fcGlitch === "filter") {
        entry.filter.firstElementChild.setAttribute("seed", entry.seed + Math.floor(glitchTime * 7));
      } else render(hot, glitchTime);
    }
    glitchFrame = requestAnimationFrame(tickGlitch);
  }
  function syncGlitch() {
    if (hot && glitchOn && !still() && !document.hidden) {
      if (!glitchFrame) glitchFrame = requestAnimationFrame(tickGlitch);
    } else if (glitchFrame) {
      cancelAnimationFrame(glitchFrame);
      glitchFrame = 0;
    }
  }
  function setGlitch(value) {
    glitchOn = !!value;
    try { sessionStorage.setItem(glitchKey, glitchOn ? "on" : "off"); } catch {}
    for (const figure of figures.keys()) {
      if (figure.isConnected) show(figure);
      else figures.delete(figure);
    }
    document.querySelectorAll("[data-fc-glitch-toggle]").forEach((b) => {
      b.setAttribute("aria-pressed", String(glitchOn));
      b.hidden = !figures.size;
    });
    syncGlitch();
  }
  const glitchResize = new ResizeObserver((entries) => {
    for (const { target } of entries) {
      const figure = target.closest(".fc-glitch");
      if (figure && figures.has(figure) && figure !== hot) show(figure);
    }
  });
  function glitch(figure) {
    if (figures.has(figure)) return;
    const img = figure.querySelector(":scope > img, :scope > a > img, :scope > picture > img");
    if (!img) return;
    const canvas = document.createElement("canvas");
    canvas.setAttribute("aria-hidden", "true");
    img.after(canvas);
    figures.set(figure, { img, canvas, seed: Math.floor(Math.random() * 97) });
    const start = () => { if (figure.isConnected) { show(figure); glitchResize.observe(img); } };
    if (img.complete && img.naturalWidth) start();
    else img.addEventListener("load", start, { once: true });
    const enter = () => { hot = figure; glitchPrev = performance.now(); syncGlitch(); };
    const leave = () => { if (hot === figure) { hot = null; syncGlitch(); show(figure); } };
    figure.addEventListener("pointerenter", enter);
    figure.addEventListener("pointerleave", leave);
    figure.addEventListener("focusin", enter);
    figure.addEventListener("focusout", leave);
  }
  /* Wrap bare images (Markdown output, say) so they take the treatment. */
  function wrapImages(selector, root) {
    (root || document).querySelectorAll(selector).forEach((img) => {
      if (img.closest(".fc-glitch")) return;
      const figure = document.createElement("span");
      figure.className = "fc-glitch";
      img.replaceWith(figure);
      figure.append(img);
      glitch(figure);
    });
    setGlitch(glitchOn);
  }

  /* ---- Scan -------------------------------------------------------------- */
  function scan(root) {
    const scope = root || document;
    scope.querySelectorAll(".fc-matrix").forEach(matrixLabel);
    scope.querySelectorAll("svg.fc-wave").forEach(wave);
    scope.querySelectorAll(".fc-glitch").forEach(glitch);
    paper(document.querySelector(".fc-paper"));
    syncMotion();
    if (figures.size || document.querySelector("[data-fc-glitch-toggle]")) setGlitch(glitchOn);
  }
  new MutationObserver(syncRules).observe(page, { attributes: true, attributeFilter: ["data-still"] });
  document.addEventListener("visibilitychange", () => { syncRules(); syncGlitch(); });

  window.fcPress = { scan, matrixLabel, divider, wrapImages, setGlitch, palettes };
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", () => scan());
  else scan();
})();
