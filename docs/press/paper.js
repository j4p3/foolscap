// Adapted from pitchpine_site/src/voronoi-bg.js. Keep the two original
// palettes and pattern settings. The pause button also stops the section dividers.
(() => {
  const page=document.documentElement;
  const button=document.querySelector('#ambient');
  const paper=document.querySelector('#paper');
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const key='foolscap-ambient-paused';
  let paused=false, mount;
  try {paused=sessionStorage.getItem(key)==='yes'} catch {}

  function syncMotion(){
    const stop=paused||reduced.matches;
    page.toggleAttribute('data-still',stop);
    button.hidden=reduced.matches;
    button.title=(paused?'Resume':'Pause')+' background and dividers';
    button.setAttribute('aria-label',button.title);
    mount?.setSpeed(stop?0:.3);
  }
  button.onclick=()=>{
    paused=!paused;
    try {sessionStorage.setItem(key,paused?'yes':'no')} catch {}
    syncMotion();
  };
  reduced.addEventListener('change',syncMotion);
  syncMotion();

  const palettes={
    light:{colors:['#F6F0E1','#F3ECDC','#F8F3E6','#F2EAD8'],gap:'#EEE6D1'},
    dark:{colors:['#081720','#0A1923','#07151D','#0B1B25'],gap:'#10222D'}
  };
  async function setup(){
    const {ShaderMount, ShaderFitOptions, defaultPatternSizing, getShaderColorFromString:color,
           getShaderNoiseTexture, voronoiFragmentShader}=PaperVoronoi;
    const noise=getShaderNoiseTexture();
    await noise.decode();
    const size=defaultPatternSizing;
    function palette(){
      const p=palettes[page.dataset.theme]||palettes.light;
      return {u_colors:p.colors.map(color),u_colorsCount:p.colors.length,u_colorGap:color(p.gap)};
    }
    const uniforms={
      ...palette(),u_stepsPerColor:2,u_colorGlow:color('#ffffff00'),u_distortion:.28,
      u_gap:.008,u_glow:0,u_noiseTexture:noise,u_fit:ShaderFitOptions[size.fit],
      u_scale:.55,u_rotation:size.rotation,u_offsetX:size.offsetX,u_offsetY:size.offsetY,
      u_originX:size.originX,u_originY:size.originY,u_worldWidth:size.worldWidth,u_worldHeight:size.worldHeight
    };
    mount=new ShaderMount(paper,voronoiFragmentShader,uniforms,undefined,0,0,1,1920*1080);
    syncMotion();
    document.addEventListener('fc:theme',()=>mount.setUniforms(palette()));
  }
  // The solid token ground remains available without GPU support.
  setup().catch(()=>paper.remove());
})();
