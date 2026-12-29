(() => {
  const root = document.getElementById('tm-click-map');
  const links = root.querySelector('.tm-links');
  const canvas = root.querySelector('canvas');
  const context = canvas.getContext('2d');
  const legend = root.querySelector('#tm-scale');
  const toggle = root.querySelector('button');
  const names = [...links.querySelectorAll('.tm-name')];
  if (!context) return;

  // Anchors use fractions of each word so hotspots follow the type as it scales.
  // Each anchor specifies x, y, horizontal spread, vertical spread and peak density.
  const patterns = [
    [[.03,.27,6,5,.25],[.16,.16,10,8,.72],[.25,.35,12,10,1.04],
     [.33,.68,10,7,.81],[.44,.65,8,7,.51],[.58,.72,6,5,.18],
     [.7,.29,10,7,.35],[.78,.2,6,7,.62],[.88,.34,7,5,.28],[1.14,.86,6,5,.16]],
    [[.11,.61,6,6,.22],[.32,.19,7,5,.13],[.52,.68,10,6,.34],
     [.64,.44,8,8,.71],[.69,.84,8,8,.68],[.79,1.02,6,5,.43],[.93,.74,4,4,.19]],
    [[.16,.65,8,5,.46],[.25,.41,6,6,.21],[.42,.84,5,5,.14],
     [.61,.24,10,7,.6],[.71,.45,8,9,.85],[.82,.33,6,5,.33],[1.17,.23,5,5,.21]]
  ];
  const ramp = [[91,133,255,0],[82,139,255,88],[52,202,252,131],[43,226,178,151],
                [255,227,48,181],[255,137,32,211],[255,52,32,229]];

  function draw() {
    const bounds = canvas.getBoundingClientRect();
    if (!bounds.width || !bounds.height) return;
    const scale = Math.min(2,window.devicePixelRatio || 1);
    const w = canvas.width = Math.round(bounds.width * scale);
    const h = canvas.height = Math.round(bounds.height * scale);
    const density = new Float32Array(w*h);
    let seed = 1938;
    const random = () => {
      seed = (Math.imul(seed,1664525) + 1013904223) >>> 0;
      return seed / 4294967296;
    };

    function dab(x,y,rx,ry,value) {
      x *= scale; y *= scale; rx *= scale; ry *= scale;
      const start = Math.max(0,Math.floor(x-3*rx));
      const end = Math.min(w,Math.ceil(x+3*rx));
      for (let j=Math.max(0,Math.floor(y-3*ry));j<Math.min(h,y+3*ry);j++) {
        const offset = ((j-y)/ry)**2;
        for (let i=start;i<end;i++) {
          density[j*w+i] += value*Math.exp(-.5*(((i-x)/rx)**2+offset));
        }
      }
    }

    names.forEach((name,index)=>{
      const word = name.getBoundingClientRect();
      const unit = word.height/30;
      for (const [px,py,rx,ry,intensity] of patterns[index]) {
        const x = word.left - bounds.left + px*word.width;
        const y = word.top - bounds.top + py*word.height;
        dab(x,y,rx*unit*1.35,ry*unit*1.4,intensity*.45);
        for (let n=0;n<11;n++) {
          const angle = random()*Math.PI*2;
          const radius = (.15 + random()**1.5*1.9);
          const r = (2.5+random()*3.4)*unit;
          dab(x+Math.cos(angle)*radius*rx*unit,y+Math.sin(angle)*radius*ry*unit,
            r,r*(.77+random()*.42),intensity*(.07+random()*.19));
        }
      }
    });
    const image = context.createImageData(w,h);
    density.forEach((level,i)=>{
      if (level<.004) return;
      const p = Math.min(5.999,level*4.65);
      const slot = Math.floor(p);
      for(let c=0;c<4;c++){
        const start = ramp[slot][c];
        image.data[4*i+c] = start+(ramp[slot+1][c]-start)*(p-slot);
      }
    });
    context.putImageData(image,0,0);
  }

  function showMap(visible) {
    canvas.hidden=legend.hidden=!visible;
    toggle.textContent=visible?'Hide click map':'Show click map';
    toggle.setAttribute('aria-expanded',String(visible));
    if (visible) draw();
  }
  toggle.addEventListener('click', () => showMap(canvas.hidden));
  root.querySelector('.tm-map-controls').hidden = false;
  showMap(true);

  const observer = new ResizeObserver(draw);
  observer.observe(links);
  names.forEach(name => observer.observe(name));
})();
