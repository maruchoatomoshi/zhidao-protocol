"use strict";
/* Живые обои магазина: механика «Живой бухты» — час, погода, движение — и мелкий пиксель.
   Неподвижная часть считается попиксельно (облака, скалы, камень, вода) и кэшируется,
   поверх каждый кадр рисуются отражения и всё, что движется.
   LiveWalls.make(canvas)(сцена, час 0..24, погода 0..2, секунды). */
(function () {
  const inWorker = typeof document === "undefined";
  const source = !inWorker && document.currentScript?.src;
  const surface = () => inWorker ? new OffscreenCanvas(1,1) : document.createElement("canvas");

  function renderer(SCALE) { // Координаты сцены в точках, растровые слои в физических пикселях.
  const TAU = Math.PI * 2, sin = Math.sin, cos = Math.cos, abs = Math.abs, floor = Math.floor, round = Math.round, max = Math.max, min = Math.min, pow = Math.pow;
  const clamp = (x, a = 0, b = 1) => (x < a ? a : x > b ? b : x);
  const smooth = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
  const rgb = (s) => [parseInt(s.slice(0, 2), 16), parseInt(s.slice(2, 4), 16), parseInt(s.slice(4, 6), 16)];
  const mix = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
  const mul = (a, k) => [a[0] * k, a[1] * k, a[2] * k];
  const css = (a, al = 1) => `rgba(${a[0] | 0},${a[1] | 0},${a[2] | 0},${al})`;
  const rng = (n) => () => ((n = (Math.imul(n, 1664525) + 1013904223) >>> 0) / 4294967296);
  // шум
  const hash = (x, y) => { let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263); h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
  function noise(x, y) {
    const xi = floor(x), yi = floor(y), xf = x - xi, yf = y - yi, u = xf * xf * (3 - 2 * xf), v = yf * yf * (3 - 2 * yf);
    const a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a + (a - b - c + d) * u) * v;
  }
  // Частоты дискретизации не меняются. Повторяющиеся профили считаем один раз на столбец.
  function profile(w, sample) {
    const data = new Float64Array(w*SCALE);
    for(let i=0;i<data.length;i++) data[i]=sample(i/SCALE);
    return data;
  }
  function fbm(x, y, n = 4) { let s = 0, a = .5; for (let i = 0; i < n; i++) { s += a * noise(x, y); x = x * 2.03 + 17.1; y = y * 2.01 + 9.2; a *= .5; } return s / (1 - 1/(1 << n)); }

 const SKY=[
 [0,'030b29 141d5a 353481 9a69ab 282960 616696 032355 131a42 020e24'],
 [5,'081135 35377c 865590 ffa485 55396a b47893 052950 1a2954 030f25'],
 [6.5,'254a96 948ac4 fba384 ffe59f da7482 fff2ca 065777 614969 172048'],
 [8,'0764b3 52c7f7 fde7ba fffae1 9baacd fffbed 00788c 346688 053d47'],
 [12,'0046aa 009eed 6de2ff e5fcff 79b9e2 ffffff 0062a1 096489 003b4e'],
 [16,'0750a2 30a8ed a7e7fa fff8c7 759acb fffbe1 03689b 205e85 063950'],
 [17.5,'1c398c 9886cf ff967f ffd875 a75680 ffe2a3 144687 4f406b 111f46'],
 [18.5,'132668 63499c f06580 ffaf53 75315d ffab76 102865 352452 0b163a'],
 [19.5,'040e36 272571 854184 fc906e 432361 a95792 09184e 23194d 050c2b'],
 [21,'030b29 141d5a 353481 9a69ab 282960 616696 032355 131a42 020e24'],
 [24,'030b29 141d5a 353481 9a69ab 282960 616696 032355 131a42 020e24']
 ].map(([t,s])=>[t,s.split(' ').map(rgb)])
  function light(hour, weather, w, hz) {
    hour=((hour%24)+24)%24;
    let j = SKY.findIndex((v) => v[0] > hour); if (j < 1) j = SKY.length - 1;
    const [a, p] = SKY[j - 1], [b, q] = SKY[j];
    let c = p.map((v, i) => mix(v, q[i], clamp((hour - a) / (b - a || 1))));
    const day=clamp(min(hour-5,20-hour)*.61);
    if(weather)c=c.map(col=>{
      const g=(col[0]+col[1]+col[2])/3;
      return mix(col,[g*.48,g*.63,g*.76],weather*.425);
    });
    const up=hour>=5.6&&hour<=19.3, phase=up?(hour-5.6)/13.7:((hour+5)%24)/11;
    const sx=w*(.29+.44*phase), sy=hz*(.97-.55*sin(Math.PI*phase));
    const low=1-clamp(sin(phase*Math.PI)*1.4);
    const sunCol=up?mix([255,250,221],c[5],low):[184,216,255];
    return { hour, lamps:clamp((.9-day)*2+weather*.18+(hour>=17.5&&hour<=19.5?.7:0)), zen: c[0], mid: c[1], lowSky:c[2], hor:c[3], shade:c[4], lit:c[5], sea:c[6], ridge:c[7], ink:c[8], day, night: 1 - day, dusk: up ? low : 0, up, sx, sy, sun: sunCol, weather, wet: weather === 2 };
  }
  // цвет поверхности: освещение (0..1) + дымка по расстоянию
  function toned(base, p, k, far = 0) {
    // Тени принимают цвет неба, освещённые поверхности — цвет облаков.
    const v=clamp(k), rim=p.dusk, lum=(base[0]+2*base[1]+base[2])/1020;

    const power=.24+.76*p.day;
    const shadow=clamp(.48-.47*v+.26*rim+.17*p.night,.08,.8);
    const out=[0,0,0];
    for(let i=0;i<3;i++){
      const tint=p.mid[i]+(p.lit[i]-p.mid[i])*v;
      const shade=p.ink[i]+(p.ridge[i]-p.ink[i])*lum*.72;
      const value=base[i]*(.32+k*.81)*power*(.58+.52*tint/255);
      out[i]=(value+(shade-value)*shadow)*(1-far)+(p.hor[i]*.62+p.ridge[i]*.38)*far;
    }
    return out;
  }

  // --- растр ---
  function raster(c, x0, y0, x1, y1, fn) {
    x0*=SCALE; y0*=SCALE; x1*=SCALE; y1*=SCALE;
    x0 = max(0, floor(x0)); y0 = max(0, floor(y0)); x1 = min(c.canvas.width, Math.ceil(x1)); y1 = min(c.canvas.height, Math.ceil(y1));
    if (x1 <= x0 || y1 <= y0) return;
    const im = c.getImageData(x0, y0, x1 - x0, y1 - y0), d = im.data, out = [0, 0, 0, 0];
    for (let y = y0, i = 0; y < y1; y++) for (let x = x0; x < x1; x++, i += 4) {
      if (!fn(x/SCALE, y/SCALE, out)) continue;
      if(out[3]===1){
        d[i]=out[0]; d[i+1]=out[1]; d[i+2]=out[2]; d[i+3]=255;
        continue;
      }
      const a = out[3], b = 1 - a;
      d[i] = d[i] * b + out[0] * a; d[i + 1] = d[i + 1] * b + out[1] * a; d[i + 2] = d[i + 2] * b + out[2] * a; d[i + 3] = max(d[i + 3], a * 255);
    }
    c.putImageData(im, x0, y0);
  }
  const put = (out, col, a = 1) => { out[0] = col[0]; out[1] = col[1]; out[2] = col[2]; out[3] = a; return true; };

  // Используем те же девять цветов, что и makeBay17. Карта облаков у каждого места своя.
  const weatherSeed = {market:11, karst:37, city:51, beach:67, terraces:81, rocket:93, forest:105, reef:121};
  const cloudMaps=new Map();
  function sky(ctx,width,hz,p) {
    const w=width*SCALE,H=round(hz*SCALE),S=w/690,wet=p.weather/2;
    const cloud=surface(),L=[p.zen,p.mid,p.lowSky,p.hor,p.shade,p.lit];
    const color=col=>css(col), light=p.day,night=!p.up,hour=p.hour,X=p.sx*SCALE,Y=p.sy*SCALE;
    let star;
    const rand=rng;
 function gradient(c,a,b,pairs){
  const g=c.createLinearGradient(0,a,0,b)
  for(const [k,col] of pairs)g.addColorStop(k,col)
  return g
 }
 function glow(c,x,y,r,col,alpha=1){
  let g=c.createRadialGradient(x,y,0,x,y,r)
  g.addColorStop(0,col);g.addColorStop(1,'transparent')
  c.save();c.globalAlpha*=alpha;c.fillStyle=g;c.fillRect(x-r,y-r,2*r,2*r);c.restore()
 }
 function disk(c,x,y,s,col){c.beginPath();c.arc(x,y,s,0,TAU);c.fillStyle=col;c.fill()}
 function clouds(){
  let W=cloud.width=Math.min(560,Math.round(w*.65)),B=cloud.height=Math.max(50,Math.round(H*.56))
  const c=cloud.getContext('2d'),im=c.createImageData(W,B)
  const key=p.seed+":"+W+":"+B;
  let cloudMap=cloudMaps.get(key);
  if(!cloudMap){
 const r=rand(745+p.seed),data=Float32Array.from({length:65536},r)
 function noise(x,y){
  let a=Math.floor(x),b=Math.floor(y),u=x-a,v=y-b
  u=u*u*(3-2*u);v=v*v*(3-2*v)
  let i=(a+256*b)&65535
  return (data[i]*(1-u)+data[(i+1)&65535]*u)*(1-v)+(data[(i+256)&65535]*(1-u)+data[(i+257)&65535]*u)*v
 }
   cloudMap=new Float32Array(W*B*2)
   for(let j=0;j<B;j++)for(let i=0;i<W;i++){
   let x=i/W,y=j/B,d=1/(1.65-y),a=x*4.6*d,b=y*6*d,f=0,k=1
   for(let z=0;z<7;z++){f+=noise(a+11,b+36)*k;k*=.55;a=a*2.08+3;b=b*2.08-7}
   let pos=(i+j*W)*2;cloudMap[pos]=f;cloudMap[pos+1]=noise(a/42,b/42)
   }
   cloudMaps.set(key,cloudMap);
   if(cloudMaps.size>2)cloudMaps.delete(cloudMaps.keys().next().value);
  }
  for(let j=0;j<B;j++)for(let i=0;i<W;i++){
   let x=i/W,y=j/B,f=cloudMap[2*(i+j*W)]
   let q=clamp((f-1.13+wet*.28+Math.abs(x-.5)*.23)*4.3)*clamp((1-y)*9)
   let m=clamp(.24+1.6*(cloudMap[2*(i+j*W)+1]-.45)*.34+(f-1.16)*1.24+(1-y)*.27)
   if(!wet)m=clamp(m+.25)
   const pos=4*(i+W*j)
   for(let n=0;n<3;n++)im.data[pos+n]=L[4][n]+(L[5][n]-L[4][n])*m
   im.data[pos+3]=255*q*(wet?.91:.68)
  }
  c.putImageData(im,0,0)
 }
  const c=ctx,g=L.map(color);
  c.save();c.setTransform(1,0,0,1,0,0);
  c.fillStyle=gradient(c,0,H,[[0,g[0]],[.44,g[1]],[.79,g[2]],[1,g[3]]]);c.fillRect(0,0,w,H)
  let stars=rand(123)
  if(light<1)for(let i=0;i<290;i++){
   c.globalAlpha=stars()*(1-light)*(1-wet)*.96
   disk(c,stars()*w,stars()*H*.77,stars()*1.7*S,'white')
  }
  c.globalAlpha=1
  const radius=S*(night?27:33)
  star=night?'#e6faff':'#ffffe4'
  c.globalAlpha=1-wet*.94
  c.globalCompositeOperation='lighter'
  glow(c,X,Y,S*270,night?'#4c9aff':'#ffb33a',night?.4:.5)
  glow(c,X,Y,radius*2.3,star,.72)
  c.globalCompositeOperation='source-over'
  disk(c,X,Y,radius,star)
  if(night)for(let i=0;i<36;i++){let a=stars()*TAU,d=stars()*.78*radius;disk(c,X+cos(a)*d,Y+sin(a)*d,stars()*.18*radius,'#5daadd1c')}
  c.globalAlpha=1
  clouds();c.drawImage(cloud,0,0,w,H)
  if(!night&&hour>6&&hour<19)glow(c,X,Y,radius*3,'#fff7a4',.36*(1-wet))
  c.restore();
  }

  // горный хребет: top(x) — линия вершин; фактура скал и зарослей, свет по склону, дымка
  function ridge(c, w, base, top, p, o) {
    const tops = new Float32Array(w + 8); for (let x = -4; x < w + 4; x++) tops[x + 4] = top(x);
    let high = base; for (const v of tops) if (v < high) high = v;
    const side = p.sx < w / 2 ? -1 : 1;
    raster(c, 0, high - 6, w, base, (x, y, out) => {
      const t = (tops[floor(x)+4]+tops[Math.ceil(x)+4])*.5;
      const bumps = (noise(x * .35, y * .35) - .5) * 7 + (noise(x * .9, y * .9) - .5) * 3;   // кроны по краю
      if (y < t + bumps * o.leaf) return false;
      const slope = clamp((tops[floor(x)+7] - tops[floor(x)+1]) * -side * .07, -1, 1);
      const clump = fbm(x * .11, y * .13, 4), fine = noise(x * .55, y * .6);
      const cliff = smooth(.55, .68, fbm(x * .07, y * .014, 4));                             // вертикальные обнажения
      let k = .5 + slope * .32 + (clump - .5) * 1.1 + (fine - .5) * .35 + (y - t < 3 ? .22 : 0);
      let col = mix(o.leafCol, o.rockCol, cliff * o.rock * (.6 + .4 * noise(x * .3, y * .05)));
      col = toned(col, p, clamp(k, .05, 1.15), 0);
      const depth = (y - t) / max(1, base - t);
      const haze = clamp(o.far + pow(depth, 3) * o.mist * (.7 + .6 * noise(x * .03, y * .08)));
      const air=mix(p.hor,p.ridge,clamp(.96-haze*.92));
      const tint=mix(air,p.lit,clamp(k-.48)*.22);
      return put(out,mix(col,tint,.42+.52*haze));
    });
  }
  const towers = (seed, n, w, base, amp) => {                 // карстовые башни
    const r = rng(seed), list = [];
    for (let i = 0; i < n; i++) list.push([(i + r() * .9 - .3) * w / (n - 1), w * (.07 + r() * .12), amp * (.45 + r() * .55), r() * 9]);
    return (x) => { let h = amp * .12; for (const [cx, wd, ht, ph] of list) { const u = abs((x - cx) / wd); if (u < 1.35) { const v = ht * pow(max(0, 1 - pow(u / 1.35, 2.6)), 1.4); if (v > h) h = v; } } return base - h - (fbm(x * .06, seed, 4) - .5) * amp * .22; };
  };
  // крона: сотни точек-листьев, светлее с солнечной стороны
  function foliage(c, x, y, rx, ry, col, p, seed, far = 0) {
    const r = rng(seed), side = p.sx < c.canvas.width / (2*SCALE) ? -1 : 1, n = round(rx * ry * 1.45);
    for (let i = 0; i < n; i++) {
      const a = r() * TAU, d = Math.sqrt(r()), dx = cos(a) * d, dy = sin(a) * d;
      const k = clamp(.55 + dx * side * .3 - dy * .45 + (r() - .5) * .5, .08, 1.1);
      c.fillStyle = css(toned(col, p, k, far)); c.fillRect(x + dx * rx, y + dy * ry, r() > .7 ? 1.8 : .85, .8);
    }
  }
  const box = (c, x, y, w, h, col, al = 1) => { c.fillStyle = css(col, al); c.fillRect(round(x*2)/2, round(y*2)/2, max(.5,w), max(.5,h)); };
  const poly = (c, col, pts, al = 1) => { c.beginPath(); c.moveTo(pts[0], pts[1]); for (let i = 2; i < pts.length; i += 2) c.lineTo(pts[i], pts[i + 1]); c.closePath(); c.fillStyle = css(col, al); c.fill(); };
  const line = (c, col, lw, x0, y0, x1, y1, al = 1) => { c.strokeStyle = css(col, al); c.lineWidth = lw; c.beginPath(); c.moveTo(x0, y0); c.lineTo(x1, y1); c.stroke(); };
  function glow(c, x, y, r, col, al) {
    if (al <= .01) return;
    const g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, css(col, al)); g.addColorStop(.35, css(col, al * .35)); g.addColorStop(1, css(col, 0));
    c.fillStyle = g; c.fillRect(x - r, y - r, r * 2, r * 2);
  }
  // человек обычных пропорций, высотой s
  function walker(c, x, y, s, coat, p, step) {
    const dark = toned([40, 36, 48], p, .5), body = toned(coat, p, .7), skin = toned([222, 176, 140], p, .8), side = p.sx < c.canvas.width / (2*SCALE) ? -1 : 1;
    line(c, dark, max(1, s * .09), x - s * .04, y - s * .42, x - s * .1 - step * s * .12, y);
    line(c, dark, max(1, s * .09), x + s * .04, y - s * .42, x + s * .1 + step * s * .12, y);
    poly(c, body, [x - s * .14, y - s * .76, x + s * .14, y - s * .76, x + s * .12, y - s * .38, x - s * .12, y - s * .38]);
    box(c, x + side * s * .07, y - s * .74, max(1, s * .06), s * .34, toned(coat, p, 1.1));
    line(c, body, max(1, s * .07), x - s * .14, y - s * .72, x - s * .19 + step * s * .08, y - s * .45);
    line(c, body, max(1, s * .07), x + s * .14, y - s * .72, x + s * .19 - step * s * .08, y - s * .45);
    c.beginPath(); c.ellipse(x, y - s * .85, max(.8, s * .06), max(1, s * .075), 0, 0, TAU); c.fillStyle = css(skin); c.fill();
    c.beginPath(); c.ellipse(x - side * s * .008, y - s * .875, max(1, s * .07), max(.8, s * .062), 0, Math.PI, TAU); c.fillStyle = "rgb(30,22,26)"; c.fill();
    if (s > 34) { box(c, x - side * s * .17, y - s * .66, s * .09, s * .2, toned([70, 56, 50], p, .7)); line(c, dark, 1, x - side * s * .12, y - s * .66, x + side * s * .02, y - s * .74); box(c, x - s * .12, y - s * .4, s * .24, s * .03, dark); }
    c.fillStyle = "rgba(0,0,0,.28)"; c.fillRect(round(x - s * .16), round(y), round(s * .34), max(1, round(s * .04)));
  }
  // отражение в воде: строки берутся из уже нарисованного кадра и ломаются рябью
  function reflect(c, p, hz, t, o) {
    const W = c.canvas.width/SCALE, H = c.canvas.height/SCALE, deep = mix(toned(o.deep,p,.6),p.sea,.72);
    const g=c.createLinearGradient(0,hz,0,H);
    g.addColorStop(0, css(mix(p.hor,p.sea,.44)));
    g.addColorStop(.34,css(mix(p.sea,p.mid,.26)));
    g.addColorStop(1,css(mix(p.ink,p.sea,.48)));
    c.fillStyle = g; c.fillRect(0, hz, W, H - hz);
    for (let y = hz; y < min(H, hz + o.depth); y++) {
      const d = y - hz, src = floor(hz - 1 - d * o.squash); if (src < 0) break;
      const from = o.src || c.canvas;
      const amp = .6 + d * .045, off = sin(y * .42 + t * 1.6) * amp * .55 + sin(y * 1.31 - t * 2.3) * amp * .3 + (noise(y * .23, t * .9) - .5) * amp * 1.6;
      c.globalAlpha = (1 - d / o.depth) * .62;
      c.drawImage(from, 0, src*SCALE, W*SCALE, SCALE, round(off), y, W, 1);
    }
    c.globalAlpha = 1;
    const r = rng(o.seed || 5);
    for (let i = 0; i < 1480; i++) {                             // блики и тени волн
      const v = pow(r(), 1.7), y = hz + 2 + v * (H - hz - 2), len = .6 + v * 8 * r(), x = (r() * W + sin(t * .5 + i) * 6 * (1 + v) + W) % W;
      const flick = sin(t * (1 + r() * 2) + i * 1.7);
      if (flick > .2) box(c, x, y, len, .5, mix(p.hor, p.lit, .4), .1 + .2 * flick * (1 - v * .6)); else box(c, x, y, len * 1.4, .5, mul(deep, .45), .22);
    }
    if (p.weather < 2) for (let i = 0; i < 150; i++) {          // солнечная (лунная) дорожка
      const v = pow(r(), 1.3), y = hz + 1 + v * (H - hz), x = p.sx + (r() - .5) * W * (.04 + v * .22) + sin(t * 2 + i) * 2;
      if (sin(t * 3 + i * 2.3) > -.1) box(c, x, y, 1 + v * 7 * r(), 1, mix(p.sun, [255, 255, 255], .25), (p.up ? .75 : .45) * (1 - v * .5));
    }
  }

  // ------------------------------------------------------------------ Река Лицзян
  function house(c, x, y, w, h, p, seed) {
    const r = rng(seed), wall = [224, 218, 204], tile = [58, 62, 78], side = p.sx < c.canvas.width / (2*SCALE) ? -1 : 1;
    box(c, x, y - h, w, h, toned(wall, p, .62)); box(c, side < 0 ? x : x + w * .72, y - h, w * .28, h, toned(wall, p, .9));
    for (let i = 0; i < w * h * .06; i++) box(c, x + r() * w, y - h + r() * h, 1, 2, toned([150, 140, 130], p, .6), .5);
    const rh = h * .55, over = w * .12;                                                       // черепичная крыша с коньком
    poly(c, toned(tile, p, .55), [x - over, y - h + 2, x + w * .14, y - h - rh, x + w * .86, y - h - rh, x + w + over, y - h + 2]);
    for (let j = 1; j < rh; j += 2) { const k = j / rh, a = x - over + (w * .14 + over) * k, b = x + w + over - (w * .14 + over) * k; for (let xx = a; xx < b; xx += 3) box(c, xx + (j % 4 ? 1 : 0), y - h - j + 1, 2, 1, toned(tile, p, .85 + r() * .25)); }
    box(c, x + w * .1, y - h - rh - 1, w * .8, 2, toned([30, 30, 42], p, .6)); box(c, x + w * .06, y - h - rh - 3, 2, 3, toned([30, 30, 42], p, .6)); box(c, x + w * .92, y - h - rh - 3, 2, 3, toned([30, 30, 42], p, .6));
    box(c, x - over, y - h + 2, w + over * 2, 1, [20, 14, 20], .55);
    for (let i = 0; i < 3; i++) { const wx = x + w * (.12 + i * .3), lit = p.night > .35 && r() > .35; box(c, wx - 1, y - h * .72 - 1, w * .14 + 2, h * .26 + 2, toned([80, 54, 40], p, .6)); box(c, wx, y - h * .72, w * .14, h * .26, lit ? [255, 204, 112] : toned([54, 66, 86], p, .6)); box(c, wx + w * .065, y - h * .72, 1, h * .26, toned([80, 54, 40], p, .5)); if (lit) glow(c, wx + w * .07, y - h * .6, w * .4, [255, 180, 80], .35 * p.night); }
    box(c, x + w * .42, y - h * .36, w * .16, h * .36, toned([112, 46, 36], p, .7)); box(c, x + w * .495, y - h * .36, 1, h * .36, toned([50, 20, 18], p, .6));
    if (r() > .4) { box(c, x + w * .34, y - h * .34, 2, 4, [220, 50, 40]); box(c, x + w * .64, y - h * .34, 2, 4, [220, 50, 40]); if (p.night > .3) glow(c, x + w * .5, y - h * .25, w * .5, [255, 90, 50], .4 * p.night); }
  }
  const karst = {
    hz: .56, focus: .56,
    still(c, w, H, p, hz) {
      sky(c, w, hz, p);
      const leaf = [70, 112, 74], rock = [176, 166, 150];
      ridge(c, w, hz, towers(3, 7, w, hz, H * .25), p, { leafCol: leaf, rockCol: rock, rock: .5, leaf: .2, far: .76, mist: .2 });
      ridge(c, w, hz, towers(8, 6, w, hz, H * .2), p, { leafCol: leaf, rockCol: rock, rock: .7, leaf: .45, far: .52, mist: .45 });
      ridge(c, w, hz, towers(19, 5, w, hz + 4, H * .15), p, { leafCol: [62, 104, 56], rockCol: rock, rock: .9, leaf: .8, far: .24, mist: .5 });
      ridge(c, w, hz + 3, towers(41, 4, w, hz + 6, H * .075), p, { leafCol: [56, 96, 46], rockCol: [150, 130, 100], rock: .4, leaf: 1, far: .06, mist: .25 });
      for (let k = 0; k < 2; k++) { const my = hz - H * (.03 + k * .075); raster(c, 0, my - 16, w, my + 16, (x, y, o) => { const a = smooth(.42, .75, fbm(x * .018 + k * 9, y * .09, 4)) * (1 - abs(y - my) / 16); return a > .02 && put(o, mix(p.hor, p.lit, .5), a * .6); }); }
      const r = rng(77), base = hz + H * .012;
      for (let i = 0; i < 46; i++) foliage(c, r() * w, base - H * .012 - r() * 5, 7 + r() * 8, 7 + r() * 7, r() > .85 ? [150, 132, 60] : [58, 102, 56], p, 200 + i);
      for (let i = 0; i < 9; i++) { const hw = 17 + (i * 7) % 11; house(c, w * (.19 + i * .062) + (i % 3), base - (i % 3) * 5, hw, 11 + (i * 5) % 6, p, 300 + i); }
      const px = w * .83;                                                                     // пагода
      for (let i = 0; i < 5; i++) { const pw = 30 - i * 4, y = base - 3 - i * 12; box(c, px - pw * .3, y - 9, pw * .6, 9, toned([150, 70, 52], p, .7)); box(c, px - pw * .3, y - 9, pw * .2, 9, toned([190, 104, 70], p, .9)); for (let k = -1; k <= 1; k++) box(c, px + k * pw * .16 - 1, y - 7, 2, 5, p.night > .3 ? [255, 206, 110] : toned([50, 30, 30], p, .5)); poly(c, toned([54, 66, 72], p, .75), [px - pw * .62, y - 8, px - pw * .5, y - 10, px - pw * .3, y - 13, px + pw * .3, y - 13, px + pw * .5, y - 10, px + pw * .62, y - 8]); box(c, px - pw * .5, y - 9, pw, 1, [20, 14, 20], .5); }
      line(c, toned([200, 160, 80], p, .9), 1, px, base - 63, px, base - 76); if (p.night > .3) glow(c, px, base - 30, 40, [255, 180, 90], .35 * p.night);
      for (let i = 0; i < 40; i++) { const x = r() * w; foliage(c, x, base + 1, 5 + r() * 7, 3 + r() * 3, [66, 108, 50], p, 500 + i); }
      box(c, 0, base + 2, w, hz + H * .022 - base, toned([92, 80, 62], p, .5));
    },
    move(c, w, H, p, hz, t) {
      const wl = round(hz + H * .022);
      reflect(c, p, wl, t, { deep: [34, 92, 96], depth: H * .26, squash: 1.15, src: this.src });
      const stone = [168, 160, 146], bx0 = w * .3, bx1 = w * .72, by = H * .665;                // каменный мост в три пролёта
      for (let a = 0; a < 3; a++) { const x0 = bx0 + (bx1 - bx0) * a / 3, x1 = x0 + (bx1 - bx0) / 3, m = (x0 + x1) / 2, rad = (x1 - x0) / 2 - 4, rise = [15, 21, 15][a];
        c.beginPath(); c.moveTo(x0, by + 4); c.lineTo(x0, by - rise - 7); c.quadraticCurveTo(m, by - rise - 14, x1, by - rise - 7); c.lineTo(x1, by + 4); c.lineTo(x1 - 4, by + 4); c.ellipse(m, by + 4, rad, rise, 0, 0, Math.PI, true); c.closePath(); c.fillStyle = css(toned(stone, p, .7)); c.fill();
        for (let i = 0; i <= 12; i++) { const an = Math.PI + i / 12 * Math.PI; line(c, toned([92, 86, 80], p, .6), 1, m + cos(an) * rad, by + 4 + sin(an) * rise, m + cos(an) * (rad + 4), by + 4 + sin(an) * (rise + 4)); }
        for (let i = 0; i < 26; i++) box(c, x0 + hash(a, i) * (x1 - x0 - 4), by - rise - 6 + hash(i, a) * 6, 3, 1, toned(hash(i, i) > .5 ? [190, 184, 170] : [112, 108, 100], p, .7));
        for (let i = 0; i <= 6; i++) { const x = x0 + (x1 - x0) * i / 6, y = by - rise - 7 - sin(i / 6 * Math.PI) * 3.5; box(c, x - 1, y - 7, 2, 7, toned(stone, p, .9)); box(c, x - 1, y - 8, 3, 1, toned([215, 208, 192], p, 1)); if (i < 6) line(c, toned(stone, p, .85), 1, x, y - 5, x + (x1 - x0) / 6, by - rise - 12 - sin((i + 1) / 6 * Math.PI) * 3.5); }
        c.save(); c.globalAlpha = .3; c.beginPath(); c.ellipse(m + sin(t + a) * 1.5, by + 5, rad, rise * .8, 0, 0, Math.PI); c.strokeStyle = css(toned(stone, p, .7)); c.lineWidth = 3; c.stroke(); c.restore(); }
      const x = ((t * .012 + .16) % 1.3 - .15) * w, y = H * .745 + sin(t * 1.2), s = 50, dk = toned([48, 34, 30], p, .55);   // лодочник с бакланами
      c.save(); c.translate(x, y);
      c.beginPath(); c.moveTo(-s * .75, -s * .05); c.quadraticCurveTo(0, s * .15, s * .78, -s * .09); c.quadraticCurveTo(0, s * .04, -s * .75, -s * .05); c.fillStyle = css(dk); c.fill();
      line(c, toned([150, 120, 70], p, .8), 1, -s * .72, -s * .03, s * .74, -s * .07);
      walker(c, -s * .34, -s * .02, s * .36, [66, 74, 96], p, 0); poly(c, toned([176, 142, 80], p, .9), [-s * .43, -s * .33, -s * .34, -s * .4, -s * .25, -s * .33]);
      line(c, dk, 1, -s * .2, -s * .4, -s * .62, s * .16);
      for (const k of [.1, .24, .38]) { box(c, s * k, -s * .09, 3, 4, dk); box(c, s * k + 2, -s * .14, 1, 3, dk); box(c, s * k + 3, -s * .14, 2, 1, toned([230, 170, 60], p, .9)); }
      glow(c, s * .55, -s * .16, 8 + 22 * p.night, [255, 170, 70], .3 + .55 * p.night); box(c, s * .55 - 1, -s * .19, 3, 4, [255, 214, 130]); line(c, dk, 1, s * .55, -s * .07, s * .55, -s * .19);
      c.restore();
      c.globalAlpha = .28; c.drawImage(c.canvas, max(0, x - 40)*SCALE, (y - 20)*SCALE, 80*SCALE, 22*SCALE, max(0, x - 40) + sin(t * 2), y + 3, 80, 16); c.globalAlpha = 1;
      const r = rng(33);
      for (let i = 0; i < 26; i++) { const lx = i < 13 ? r() * w * .3 : w * (.72 + r() * .28), ly = H * (.86 + r() * .13), rr = 4 + r() * 6;      // лотосы
        c.beginPath(); c.ellipse(lx, ly, rr, rr * .34, 0, .5, TAU + .1); c.lineTo(lx, ly); c.fillStyle = css(toned([74, 138, 84], p, .5 + r() * .35)); c.fill(); line(c, toned([140, 190, 120], p, .8), 1, lx, ly, lx - rr * .8, ly);
        if (i % 4 === 0) { for (let k = -2; k <= 2; k++) poly(c, toned(k % 2 ? [255, 214, 222] : [240, 140, 168], p, .95), [lx + k - 2, ly - 1, lx + k * 2.6, ly - 8 + abs(k), lx + k + 2, ly - 1]); box(c, lx - 1, ly - 3, 2, 2, [250, 214, 90]); } }
      const b = rng(12);                                                                        // бамбук на берегах
      for (const [bx, dir, n] of [[0, 1, 9], [w, -1, 8]]) for (let i = 0; i < n; i++) {
        const sx = bx + dir * b() * w * .11, lean = dir * (6 + b() * 26) + sin(t * .7 + i) * 2, top = H * (.5 + b() * .26), k = .3 + b() * .55, col = toned([92, 140, 70], p, k);
        c.strokeStyle = css(col); c.lineWidth = 2 + (i % 2); c.beginPath(); c.moveTo(sx, H); c.quadraticCurveTo(sx, (H + top) / 2, sx + lean, top); c.stroke();
        for (let j = 1; j < 14; j++) { const q = j / 14; box(c, sx + lean * q * q - 2, H - (H - top) * q, 4, 1, toned([170, 196, 110], p, k)); }
        for (let j = 0; j < 46; j++) { const q = .25 + b() * .75, lx = sx + lean * q * q, ly = H - (H - top) * q, an = (dir > 0 ? 0 : Math.PI) + (b() - .35) * 2.2 + sin(t + j) * .05, l = 6 + b() * 9; line(c, toned([80, 132, 66], p, k + b() * .4), 1.4, lx, ly, lx + cos(an) * l, ly + sin(an) * l * .6 + 2); }
      }
      for (let i = 0; i < 3; i++) { const ex = ((-t * .016 - i * .07 + 2.3) % 1.3 - .15) * w, ey = H * (.3 + i * .022) + sin(t + i) * 2, f = sin(t * 3.2 + i * 2) * 5, col = toned([244, 244, 238], p, 1); line(c, col, 1.5, ex, ey, ex - 8, ey - f); line(c, col, 1.5, ex, ey, ex + 8, ey - f); line(c, col, 2, ex - 3, ey, ex + 4, ey + 1); }
      if (p.night > .5) for (let i = 0; i < 40; i++) { const fx = hash(i, 21) * w + sin(t * .6 + i) * 9, fy = H * (.62 + hash(i, 22) * .34) + cos(t * .8 + i) * 6, a = p.night * abs(sin(t * 1.4 + i)); glow(c, fx, fy, 4, [200, 255, 120], a * .7); box(c, fx, fy, 1, 1, [232, 255, 170], a); }
    },
  };

  // ------------------------------------------------------------------ Ночной квартал: улица в перспективе
  const WALL = [[150, 66, 52], [120, 92, 74], [78, 96, 104], [138, 110, 70], [100, 58, 62]];
  const SIGNS = ["茶馆", "面馆", "奶茶", "书店", "药房", "小吃", "夜市", "糖水"];
  const street = {
    hz: .54, focus: .42,
    proj(w, H, hz) { const f = w * .72; return { f, at: (X, Y, Z) => [w / 2 + X * f / Z, hz + (1.6 - Y) * f / Z] }; },
    still(c, w, H, p, hz) {
      sky(c, w, hz + 12, p);
      ridge(c, w, hz + 12, towers(62, 5, w, hz + 12, H * .11), p, { leafCol: [64, 100, 72], rockCol: [150, 140, 130], rock: .3, leaf: .4, far: .62, mist: .5 });
      const { f, at } = this.proj(w, H, hz), r = rng(9);
      for (let i = 0; i < 7; i++) { const pw = 46 - i * 5, y = hz + 8 - i * 14; box(c, w / 2 - pw * .3, y - 11, pw * .6, 11, toned([140, 78, 62], p, .6, .3)); if (p.lamps > .3) for (let k = -2; k <= 2; k++) box(c, w / 2 + k * pw * .11 - 1, y - 8, 2, 4, [255, 204, 112]); poly(c, toned([56, 76, 84], p, .7, .25), [w / 2 - pw * .66, y - 9, w / 2 - pw * .34, y - 15, w / 2 + pw * .34, y - 15, w / 2 + pw * .66, y - 9]); }
      // мостовая: каменные плиты в перспективе
      const wet = p.wet ? 1 : .67;
      raster(c, 0, hz, w, H, (x, y, o) => {
        const Z = 1.6 * f / (y - hz + .5), X = (x - w / 2) * Z / f;
        const row = floor(Z / .24), off = (row & 1) * .21, cx = floor((X + off) / .42), u = (X + off) / .42 - cx, v = Z / .24 - row;
        const gap = u < .022 + Z * .003 || v < .031 + Z * .004;
        const tone = .4 + hash(cx, row) * .34 + (fbm(X * 7, Z * 7, 3) - .5) * .7 + (noise(X * 26, Z * 26) - .5) * .22 + (!gap && (u < .17 || v > .83) ? .17 : 0) - .2 * smooth(.6, .85, fbm(X * 1.3 + 9, Z * 1.1, 3));
        let col = toned([128, 116, 112], p, gap ? .12 : tone, clamp((Z - 14) / 45) * .8);
        const warm = max(0, 1 - abs(abs(X) - 2.9) / 2.4) * (.55 + .45 * noise(Z * .9, 3.1));
        col = mix(col, [255, 160, 74], warm * p.lamps * .5 * (gap ? .25 : 1));
        const sheen = smooth(.52, .72, fbm(X * .7, Z * .28, 4)) * wet;
        if (sheen > .02) col = mix(col, noise(X * 14, Z * .8) > .5 ? mix(p.hor, [255, 140, 70], p.lamps * .7) : mul(p.mid, .5), sheen * .42);
        return put(o, col);
      });
      // стены домов: для каждого столбца считаем расстояние, по нему — этажи, окна, кладку и крыши
      for (const side of [-1, 1]) {
        const X = 3.5;
        raster(c, side < 0 ? 0 : w / 2 + 1, 0, side < 0 ? w / 2 - 1 : w, H, (x, y, o) => {
          const Z = X * f / abs(x - w / 2); if (Z > 34) return false;
          const Y = 1.6 - (y - hz) * Z / f;
          const bi = floor(Z / 3.4) + (side > 0 ? 40 : 0), u = Z / 3.4 - floor(Z / 3.4), tall = 4.4 + hash(bi, 7) * 2.6;
          if (Y < 0) return false;
          const lx = u * 3.4, aa = Z / f;                        // размер пикселя в метрах
          const roofY = tall + .55 - .25 * pow(abs(u - .5) * 2, 4) * -1;
          if (Y > roofY) return false;
          const fog = clamp((Z - 10) / 34) * .75, wallC = WALL[(bi * 3 + 1) % WALL.length];
          let col, lit = 0;
          if (Y > tall - .12) {                                  // черепица
            const k = (lx + Math.floor(Y / .13) % 2 * .08) % .17 / .17;
            col = toned([54, 62, 74], p, .35 + .5 * sin(k * Math.PI) + (noise(lx * 9, Y * 9) - .5) * .4, fog);
            if (Y > roofY - .1) col = toned([190, 150, 92], p, .9, fog);
            if (Y < tall + .02) col = toned([30, 20, 22], p, .3, fog);
          } else if (lx < .14 || lx > 3.26) col = toned([92, 44, 36], p, lx < .07 || lx > 3.33 ? .45 : .75, fog);
          else if (Y > 2.55) {                                   // верхние этажи: окна с переплётом и балкон
            const fy = (Y - 2.75) % 1.7, wu = (lx - .3) % 1.02, inWin = lx > .3 && lx < 3.3 && wu < .72 && fy > .38 && fy < 1.38 && Y < tall - .35;
            if (inWin) {
              const id = hash(bi * 13 + floor((lx - .3) / 1.02), floor((Y - 2.75) / 1.7)), frame = wu < .06 || wu > .66 || fy < .45 || fy > 1.31 || abs(wu - .36) < max(.022, aa * .5) || abs(fy - 1.02) < max(.022, aa * .5);
              if (frame) col = toned([96, 52, 36], p, .7, fog);
              else if (id > .42 && p.lamps > .25) { col = mix([255, 190, 96], [255, 232, 170], noise(wu * 7, fy * 4)); col = mix(col, [120, 50, 40], wu < .2 || wu > .54 ? .45 : 0); if (id > .82 && abs(wu - .36) < .14 && fy < .95) col = mix(col, [70, 30, 40], .7); lit = 1; }
              else col = mix(toned([46, 62, 86], p, .8, fog), mix(p.mid, p.hor, .5), .28 + .3 * smooth(.5, .7, noise(wu * 2 + bi, fy * 2 - wu * 3)));
            } else if (fy < .38 && fy > .06 && Y < tall - .35) col = toned([120, 60, 44], p, fy > .32 || fy < .1 ? 1 : (lx % .16 < .06 ? .8 : .3), fog);
            else {
              const brick = ((Y % .14) < max(.025, aa * .6)) || (((lx + floor(Y / .14) % 2 * .17) % .34) < max(.02, aa * .5));
              col = toned(wallC, p, (brick ? .38 : .62) + (noise(lx * 5 + bi, Y * 5) - .5) * .45 - .18 * smooth(.6, .9, fbm(lx * 1.4 + bi, Y * .5, 3)), fog);
              if (p.lamps > .3) col = mix(col, [255, 150, 70], .22 * p.lamps * max(0, 1 - (Y - 2.55) / 1.6));
            }
          } else if (Y > 2.02) {                                  // вывеска и карниз
            col = Y > 2.44 || Y < 2.09 ? toned([190, 150, 90], p, Y > 2.5 ? 1 : .6, fog) : toned([96, 22, 30], p, .65 + (noise(lx * 8, Y * 20) - .5) * .3, fog);
          } else if (Y > .28) {                                   // витрина
            const bay = (lx - .14) % 1.04;
            if (bay < .09 || Y > 1.94 || abs(Y - 1.55) < max(.02, aa * .5)) col = toned([82, 46, 34], p, bay < .04 ? .9 : .55, fog);
            else {
              const warm = hash(bi, 3) > .12 ? 1 : .25, glowK = .35 + .65 * p.lamps;
              col = mix(toned([60, 44, 40], p, .6, fog), mix([214, 120, 56], [255, 222, 150], clamp(Y / 1.8)), warm * glowK);
              const shelf = floor(Y / .42), item = floor((lx * 7 + shelf * 3));
              if (Y % .42 < .055) col = mul(col, .45);
              else if (Y % .42 < .06 + hash(item, shelf) * .3 && (lx * 7) % 1 < .72) col = mix(col, [[170, 60, 50], [60, 110, 90], [230, 200, 130], [80, 70, 120]][(item + shelf) & 3], .62);
              col = mix(col, p.lit, .28 * p.day * smooth(.55, .75, noise(lx * 1.3 + Y * 1.8, Y * .4)));
              lit = warm * p.lamps;
            }
          } else col = toned([110, 100, 96], p, Y > .2 ? .9 : .45 + (noise(lx * 8, Y * 8) - .5) * .4, fog);
          if (!lit && u < .2) col = mul(col, .8 + u);            // тень соседнего дома
          return put(o, lit ? mix(col, mix(p.hor, p.mid, .4), fog * .6) : col);
        });
        // навесы, объёмные вывески, товар у дверей, растения
        for (let i = 9; i >= 0; i--) {
          const bi = i + (side > 0 ? 40 : 0), z0 = i * 3.4 + .35, z1 = z0 + 2.7; if (z0 < 2.6) continue;
          const col = [[176, 44, 40], [48, 100, 104], [186, 132, 52], [84, 56, 108]][(bi * 5 + 2) % 4], fog = clamp((z0 - 10) / 34) * .7;
          for (let k = 0; k < 10; k++) { const a = z0 + k * .27, b = a + .27; poly(c, toned(k % 2 ? col : mix(col, [240, 226, 204], .7), p, .7, fog), [...at(side * 3.5, 2.06, a), ...at(side * 3.5, 2.06, b), ...at(side * 2.62, 1.82, b), ...at(side * 2.62, 1.82, a)]); poly(c, toned(k % 2 ? col : mix(col, [240, 226, 204], .7), p, .42, fog), [...at(side * 2.62, 1.82, a), ...at(side * 2.62, 1.82, b), ...at(side * 2.62, 1.68, (a + b) / 2)]); }
          const [sx, sy] = at(side * 2.55, 3.55, z0 + .5), s = f / (z0 + .5) * .34, name = SIGNS[(bi * 3) % SIGNS.length];
          line(c, [26, 18, 20], 1, sx, sy - s * .5, at(side * 3.5, 3.7, z0 + .5)[0], at(side * 3.5, 3.7, z0 + .5)[1] - s * .3);
          box(c, sx - s * .62, sy - s * .5, s * 1.24, s * 2.5, toned([196, 154, 90], p, .8, fog)); box(c, sx - s * .5, sy - s * .38, s, s * 2.26, mix(toned(col, p, .7, fog), col, p.lamps * .75));
          if (s > 7) { c.font = `700 ${round(s * .82)}px serif`; c.textAlign = "center"; c.textBaseline = "middle"; c.fillStyle = css(mix([236, 214, 170], [255, 244, 206], p.lamps)); [...name].forEach((ch, n) => c.fillText(ch, round(sx), round(sy + s * (.2 + n * 1.02)))); }
          glow(c, sx, sy + s * .8, s * 2.6, col.map((v) => min(255, v + 70)), .3 * p.lamps);
          const q = rng(700 + bi);
          for (let k = 0; k < 4; k++) { const z = z0 + .2 + k * .55, [ax, ay] = at(side * (3.05 + q() * .2), 0, z), u = f / z; if (q() > .45) { box(c, ax - u * .2, ay - u * .42, u * .4, u * .42, toned([140, 100, 62], p, .6, fog)); box(c, ax - u * .2, ay - u * .42, u * .4, u * .06, toned([190, 150, 96], p, .9, fog)); for (let m = 0; m < 9; m++) box(c, ax - u * .17 + q() * u * .34, ay - u * .48 + q() * u * .08, u * .07, u * .06, toned([[226, 96, 44], [240, 190, 60], [120, 170, 70], [196, 50, 60]][(k + bi) & 3], p, .9, fog)); } else { box(c, ax - u * .1, ay - u * .22, u * .2, u * .22, toned([150, 84, 56], p, .7, fog)); foliage(c, ax, ay - u * .42, u * .22, u * .24, [58, 110, 62], p, 800 + bi * 7 + k, fog); } }
        }
      }
      for (let i = 0; i < 60; i++) { const Z = 2.4 + hash(i, 31) * 14, [ax, ay] = at((hash(i, 32) - .5) * 6.4, 0, Z), u = f / Z; box(c, ax, ay, u * .09, max(1, u * .025), toned(hash(i, 33) > .6 ? [214, 180, 90] : hash(i, 33) > .3 ? [190, 70, 60] : [90, 130, 70], p, .7)); }   // лепестки и обрывки
      for (const [sd, z, goods] of [[-1, 4.1, 0], [1, 4.9, 1]]) {                              // тележки с едой на переднем плане
        const [ax, ay] = at(sd * 1.95, 0, z), u = f / z, wood = [132, 82, 48];
        c.fillStyle = "rgba(0,0,0,.34)"; c.beginPath(); c.ellipse(ax, ay, u * .85, u * .1, 0, 0, TAU); c.fill();
        walker(c, ax + sd * u * .25, ay - u * .2, u * 1.55, goods ? [70, 110, 120] : [164, 90, 70], p, 0);
        box(c, ax - u * .66, ay - u * .86, u * 1.32, u * .56, toned(wood, p, .62)); box(c, ax - u * .66, ay - u * .86, u * 1.32, u * .07, toned([196, 152, 96], p, .95));
        for (let k = 0; k < 8; k++) box(c, ax - u * .62 + k * u * .165, ay - u * .77, max(1, u * .016), u * .44, toned([80, 46, 28], p, .6));
        box(c, ax - u * .4, ay - u * .7, u * .8, u * .24, toned([150, 34, 34], p, .85)); c.font = `700 ${round(u * .19)}px serif`; c.textAlign = "center"; c.textBaseline = "middle"; c.fillStyle = css(mix([232, 208, 160], [255, 240, 200], p.lamps)); c.fillText(goods ? "水果" : "包子", round(ax), round(ay - u * .575));
        for (const wx of [-.48, .48]) { c.strokeStyle = css(toned([58, 40, 30], p, .8)); c.lineWidth = max(2, u * .05); c.beginPath(); c.arc(ax + wx * u, ay - u * .2, u * .2, 0, TAU); c.stroke(); for (let k = 0; k < 6; k++) line(c, toned([120, 90, 60], p, .8), 1, ax + wx * u, ay - u * .2, ax + wx * u + cos(k * TAU / 6) * u * .19, ay - u * .2 + sin(k * TAU / 6) * u * .19); }
        if (goods) for (let row = 0; row < 3; row++) for (let k = 0; k < 11 - row * 2; k++) { const fx = ax - u * .55 + (k + row) * u * .11, fy = ay - u * .9 - row * u * .075, col = [[232, 120, 40], [232, 196, 60], [180, 50, 56], [110, 160, 70]][floor(k / 3) % 4]; c.beginPath(); c.arc(fx, fy, u * .056, 0, TAU); c.fillStyle = css(toned(col, p, .75)); c.fill(); box(c, fx - u * .03, fy - u * .03, max(1, u * .02), max(1, u * .02), toned([255, 240, 210], p, 1)); }
        else for (const [bx, n] of [[-.36, 3], [.06, 4], [.46, 2]]) for (let k = 0; k < n; k++) { const by = ay - u * .9 - k * u * .1; box(c, ax + bx * u - u * .19, by - u * .06, u * .38, u * .09, toned([206, 164, 98], p, .85)); box(c, ax + bx * u - u * .19, by - u * .02, u * .38, max(1, u * .018), toned([120, 84, 46], p, .7)); }
        for (const px of [-.62, .62]) line(c, toned([70, 48, 34], p, .7), max(1, u * .035), ax + px * u, ay - u * .86, ax + px * u, ay - u * 1.86);
        for (let k = 0; k < 8; k++) { const a = ax - u * .82 + k * u * .205; poly(c, toned(k % 2 ? [236, 222, 196] : goods ? [50, 104, 108] : [172, 46, 40], p, .8), [a, ay - u * 1.82, a + u * .205, ay - u * 1.82, ax - u * .5 + (k + 1) * u * .125, ay - u * 2.1, ax - u * .5 + k * u * .125, ay - u * 2.1]); c.beginPath(); c.arc(a + u * .102, ay - u * 1.82, u * .102, 0, Math.PI); c.fillStyle = css(toned(k % 2 ? [236, 222, 196] : goods ? [50, 104, 108] : [172, 46, 40], p, .55)); c.fill(); }
        box(c, ax - u * .03, ay - u * 1.72, u * .06, u * .08, p.lamps > .3 ? [255, 236, 170] : toned([200, 200, 190], p, .9)); c.save(); c.globalCompositeOperation = "lighter"; glow(c, ax, ay - u * 1.25, u * 1.25, [120, 76, 34], .75 * p.lamps); c.restore(); glow(c, ax, ay - u * 1.55, u * 1.3, [255, 190, 100], .4 * p.lamps); glow(c, ax, ay, u * 1.4, [255, 150, 60], .2 * p.lamps);
      }
      for (let i = 0; i < 5; i++) { const z = 7.5 + i * 4.6, sd = i % 2 ? 1 : -1, [ax, ay] = at(sd * 2.25, 0, z), u = f / z;      // столы с посетителями
        walker(c, ax - u * .42, ay - u * .05, u * 1.25, [88, 104, 140], p, 0); walker(c, ax + u * .42, ay - u * .05, u * 1.2, [146, 74, 70], p, 0);
        box(c, ax - u * .45, ay - u * .74, u * .9, u * .07, toned([150, 100, 62], p, .85)); box(c, ax - u * .03, ay - u * .7, u * .06, u * .7, toned([80, 52, 34], p, .6));
        for (let k = -1; k <= 1; k++) box(c, ax + k * u * .22 - u * .06, ay - u * .82, u * .12, u * .07, toned([232, 226, 210], p, .95));
        glow(c, ax, ay - u * .8, u * .9, [255, 180, 90], .3 * p.lamps); }
    },
    move(c, w, H, p, hz, t) {
      const { f, at } = this.proj(w, H, hz);
      for (let i = 6; i >= 0; i--) {                              // гирлянды фонарей поперёк улицы
        const z = 4.6 + i * 3.3, u = f / z;
        c.strokeStyle = "rgba(24,14,16,.75)"; c.lineWidth = 1; c.beginPath();
        for (let k = 0; k <= 16; k++) { const [x, y] = at(-3.5 + k / 16 * 7, 4.35 - sin(k / 16 * Math.PI) * .55, z); c[k ? "lineTo" : "moveTo"](x, y); } c.stroke();
        for (let k = 1; k < 6; k++) {
          const X = -3.5 + k / 6 * 7, [x, y] = at(X + sin(t * 1.1 + i + k) * .04, 4.2 - sin(k / 6 * Math.PI) * .55, z), rr = u * .14;
          glow(c, x, y + rr * .4, rr * 4.5, [255, 110, 50], .5 * p.lamps);
          const g = c.createRadialGradient(x - rr * .25, y - rr * .2, 0, x, y, rr * 1.15); g.addColorStop(0, p.lamps > .4 ? "#ffe9ae" : "#e8604a"); g.addColorStop(.5, p.lamps > .4 ? "#f4552a" : "#b52a20"); g.addColorStop(1, "#6a0f14");
          c.beginPath(); c.ellipse(x, y, rr, rr * .8, 0, 0, TAU); c.fillStyle = g; c.fill();
          if (rr > 3) { c.strokeStyle = "rgba(60,0,8,.4)"; c.beginPath(); c.ellipse(x, y, rr * .5, rr * .8, 0, 0, TAU); c.stroke(); }
          box(c, x - rr * .45, y - rr, rr * .9, rr * .24, [170, 130, 60]); box(c, x - rr * .45, y + rr * .75, rr * .9, rr * .24, [170, 130, 60]); box(c, x, y + rr, max(1, rr * .16), rr * .8, [224, 170, 70]);
        }
      }
      { const [ax, ay] = at(-1.95, 1.45, 4.1), u = f / 4.1;                                     // пар над корзинами
        for (let k = 0; k < 14; k++) { const a = (t * .3 + k / 14) % 1; glow(c, ax + (hash(k, 4) - .5) * u * .7 + sin(a * 6 + k) * 5, ay - a * u * .8, 4 + a * 15, [236, 240, 248], .2 * (1 - a)); } }
      const q = rng(91), list = [];
      for (let i = 0; i < 16; i++) { const dir = i % 2 ? 1 : -1, start = q(), sp = .35 + q() * .35, lane = -1.7 + q() * 3.4, coat = [[168, 70, 60], [60, 100, 150], [190, 150, 70], [70, 120, 96], [110, 80, 140], [180, 176, 168], [56, 60, 74]][i % 7], size = 1.45 + q() * .35;
        list.push({ z: 6 + ((start * 26 + dir * sp * t) % 26 + 26) % 26, lane, coat, size, i }); }
      list.sort((a, b) => b.z - a.z);
      for (const m of list) { const [x, y] = at(m.lane, 0, m.z); walker(c, x, y, f / m.z * m.size, m.coat, p, sin(t * 5 + m.i)); }
      for (let i = 0; i < 3; i++) { const [x, y] = at(i % 2 ? 2.8 : -2.8, 1.15, 6 + i * 5.5); for (let k = 0; k < 7; k++) { const a = (t * .22 + k / 7 + i * .37) % 1; glow(c, x + sin(a * 7 + i) * 5, y - a * 42, 4 + a * 12, [232, 236, 245], .17 * (1 - a)); } }
      if (p.lamps > .5) for (let i = 0; i < 46; i++) { const a = (t * .03 + i * .071) % 1, x = (i * 61 % 101) / 101 * w + sin(t + i) * 5; box(c, x, H * (.72 - a * .45), 1, 1, [255, 186, 90], (1 - a) * p.lamps); }
    },
  };

  // ------------------------------------------------------------------ Огни залива
  const city = {
    hz: .6, focus: .56,
    still(c, w, H, p, hz) {
      sky(c, w, hz, p);
      ridge(c, w, hz, towers(71, 4, w, hz, H * .17), p, { leafCol: [70, 110, 80], rockCol: [160, 150, 140], rock: .3, leaf: .25, far: .7, mist: .3 });
      ridge(c, w, hz, towers(23, 5, w, hz, H * .1), p, { leafCol: [62, 100, 66], rockCol: [160, 150, 140], rock: .4, leaf: .6, far: .45, mist: .4 });
      const side = p.sx < w / 2 ? -1 : 1;
      const block = (x, bw, bh, far, seed) => {
        const r = rng(seed), y = round(hz - bh), kind = floor(r() * 4), stepX = kind === 0 ? 2 : 2.5, stepY = kind === 2 ? 3.5 : 2.5;
        const glass = [[92, 126, 158], [140, 136, 140], [78, 118, 122], [160, 140, 124], [88, 96, 130]][floor(r() * 5)];
        const tiers = r() > .5 ? [[0, 1]] : [[0, .72], [.14, 1]];
        for (const [inset, hk] of tiers) {
          const tx = round(x + bw * inset), tw = round(bw * (1 - inset * 2)), ty = round(hz - bh * hk);
          raster(c, tx, ty, tx + tw, hz, (px, py, o) => {
            const u = (px - tx) / tw, lx = (px - tx) % stepX, ly = (py - ty) % stepY;
            const face = (side < 0 ? u < .34 : u > .66) ? .98 : .55;
            const refl = smooth(.45, .72, fbm((px + py * .5) * .035 + seed, py * .02, 3));
            let col = toned(glass, p, face, far);
            col = mix(col, mix(p.hor, p.mid, (hz - py) / bh), (.18 + .5 * refl) * (.35 + .65 * p.day) * (1 - far * .5));
            const mullion = lx === 0 || ly === 0;
            if (mullion) col = mul(col, kind === 2 && ly === 0 ? .62 : .78);
            else if (p.lamps > .15) {
              const id = hash(floor((px - tx) / stepX) + seed * 31, floor((py - ty) / stepY)), floorOn = hash(floor((py - ty) / stepY), seed) > .25;
              if (id < (floorOn ? .42 : .1) * p.lamps) col = mix(id < .06 ? [172, 214, 255] : id < .2 ? [255, 232, 180] : [255, 196, 108], mix(p.hor, p.mid, .4), far * .55);
            }
            if (py - ty < 2) col = toned([210, 210, 220], p, .9, far);
            return put(o, col);
          });
        }
        const tx = x + bw / 2;
        if (kind === 1) { box(c, x + bw * .2, y - 4, bw * .6, 4, toned(glass, p, .6, far)); line(c, toned([200, 200, 210], p, .8, far), 1, tx, y - 4, tx, y - 4 - bh * .18); box(c, tx - 1, y - 5 - bh * .18, 2, 2, [255, 80, 80], p.lamps); }
        if (kind === 3) poly(c, toned(glass, p, .9, far), [x, y, tx, y - bw * .5, x + bw, y]);
        if (kind === 0) for (let i = 0; i < 3; i++) box(c, x + bw * (.1 + r() * .7), y - 3, bw * .14, 3, toned([120, 120, 130], p, .7, far));
      };
      const r = rng(5);
      for (let i = 0; i < 26; i++) block(i * w / 25 - 6 + r() * 8, 11 + r() * 13, H * (.04 + r() * .11), .55, 100 + i);
      const signs=[];
      // Вывески принадлежат корпусам второго плана. Сохраняем порядок выборок генератора.
      for (let i = 0; i < 15; i++) {
        const x = i*w/14 - 10 + r()*10, bw = 16 + r()*18;
        const bh = H*(.05 + r()*(i>3 && i<9 ? .25 : .15));
        const label = i===5 ? "海口银行" : i===8 ? "椰风酒店" : "";
        const width = label ? 42 : bw, height = label ? max(bh,H*.205) : bh;
        block(x,width,height,.26,200+i);
        if (!label) continue;
        signs.push({x,width,height,i,label});
      }
      for(const {x,width,height,i,label} of signs){
        const cx=round(x+width/2), cy=round(hz-height)+round(height*.35);
        const accent=i===5 ? [80,170,255] : [90,220,160];
        box(c,cx-20,cy-7,40,15,p.ink,.78);
        box(c,cx-19,cy-6,38,12,toned([24,30,52],p,.9));
        box(c,cx-19,cy-6,38,.5,accent,.82);
        c.save();
        c.font="700 9px sans-serif"; c.textAlign="center"; c.textBaseline="middle";
        c.fillStyle=css(mix([238,246,255],accent,p.night));
        c.fillText(label,cx,cy,36);
        if(p.night>.3) glow(c,cx,cy,25,accent,.3*p.night);
        c.restore();
      }
      for (let i = 0; i < 9; i++) block(i * w / 8 - 14 + r() * 14, 20 + r() * 18, H * (.025 + r() * .07), .06, 300 + i);
      const tx = w * .2, th = H * .34;                                                        // телебашня
      poly(c, toned([190, 196, 210], p, .75, .1), [tx - 7, hz, tx - 2, hz - th, tx + 2, hz - th, tx + 7, hz]); line(c, toned([240, 240, 250], p, 1), 1, tx - 1, hz - th, tx - 4, hz);
      for (const [k, s] of [[.62, 13], [.92, 8]]) { const y = hz - th * k; c.beginPath(); c.ellipse(tx, y, s, s * .55, 0, 0, TAU); c.fillStyle = css(toned([140, 170, 200], p, .8)); c.fill(); for (let i = -s + 2; i < s - 1; i += 3) box(c, tx + i, y - 1, 2, 2, p.lamps > .3 ? [255, 214, 130] : toned([60, 90, 130], p, .8)); box(c, tx - s, y + s * .3, s * 2, 1, [255, 90, 140], .4 + .6 * p.lamps); }
      line(c, toned([220, 220, 230], p, .9), 1, tx, hz - th, tx, hz - th - H * .06);
      for (let i = 0; i < 80; i++) foliage(c, i * w / 79 + r() * 6, hz - 3 - r() * 3, 4 + r() * 5, 3 + r() * 4, r() > .9 ? [190, 90, 110] : [56, 104, 64], p, 1000 + i, .04);
      box(c, 0, hz - 2, w, 6, toned([150, 140, 130], p, .6)); box(c, 0, hz - 2, w, 1, toned([210, 200, 184], p, .9));
      for (let x = 3; x < w; x += 9) { box(c, x, hz - 6, 1, 5, toned([60, 60, 70], p, .6)); if (x % 27 < 9 && p.lamps > .3) { glow(c, x, hz - 6, 9, [255, 214, 130], .7 * p.lamps); box(c, x - 1, hz - 7, 3, 2, [255, 238, 180]); } }
    },
    move(c, w, H, p, hz, t) {
      const cx = w * .8, cy = hz - H * .09, R = w * .12;                                       // колесо обозрения
      const steel = toned([232, 236, 244], p, .95);
      line(c, toned([150, 156, 170], p, .7), 3, cx - R * .5, hz, cx, cy); line(c, toned([150, 156, 170], p, .7), 3, cx + R * .5, hz, cx, cy);
      for (const k of [1, .88]) { c.strokeStyle = css(steel, .9); c.lineWidth = 1; c.beginPath(); c.arc(cx, cy, R * k, 0, TAU); c.stroke(); }
      for (let i = 0; i < 24; i++) { const a = i / 24 * TAU + t * .09, x = cx + cos(a) * R, y = cy + sin(a) * R; line(c, steel, 1, cx, cy, x, y, .4); line(c, steel, 1, cx + cos(a) * R * .88, cy + sin(a) * R * .88, cx + cos(a + .26) * R, cy + sin(a + .26) * R, .5);
        const col = [[232, 86, 110], [240, 196, 80], [72, 196, 170], [110, 158, 240]][i % 4]; if (i % 2 === 0) { box(c, x - 3, y, 6, 5, toned(col, p, .85)); box(c, x - 2, y + 1, 4, 2, p.lamps > .3 ? [255, 236, 170] : toned([60, 90, 130], p, .8)); } if (p.lamps > .3) { glow(c, x, y, 6, col, .7 * p.lamps); box(c, x, y, 1, 1, col); } }
      box(c, cx - 3, cy - 3, 6, 6, [255, 226, 150]);
      reflect(c, p, round(hz + 4), t, { deep: [30, 72, 110], depth: H * .25, squash: 1.1, seed: 8, src: this.src });
      const yB = hz + H * .032, deck = toned([120, 112, 124], p, .7);                          // вантовый мост и поезд
      for (let x = w * .02; x < w; x += w * .12) { box(c, x, yB + 3, 4, H * .02, toned([104, 98, 108], p, .6)); }
      box(c, 0, yB, w, 4, deck); box(c, 0, yB, w, 1, toned([200, 192, 200], p, .95));
      for (const bx of [w * .37, w * .68]) { box(c, bx - 2, yB - H * .085, 3, H * .1, toned([220, 214, 220], p, .85)); for (let i = 1; i <= 9; i++) for (const s of [-1, 1]) line(c, toned([230, 232, 242], p, .9), 1, bx, yB - H * .083 + i * H * .0035, bx + s * i * w * .017, yB, .55); box(c, bx - 1, yB - H * .09, 1, 2, [255, 70, 70]); }
      if (p.lamps > .3) for (let x = 2; x < w; x += 8) box(c, x, yB - 1, 1, 1, [255, 232, 170], p.lamps);
      const tx = ((t * .05) % 1.8 - .45) * w;
      for (let j = 0; j < 6; j++) { const x = tx + j * 25; poly(c, toned([232, 236, 244], p, .9), [x, yB, x, yB - 8, x + (j === 5 ? 17 : 24), yB - 8, x + 24, yB - 3, x + 24, yB]); box(c, x, yB - 3, 24, 1, [200, 60, 72]); for (let k = 0; k < 6; k++) box(c, x + 2 + k * 3.6, yB - 7, 2.4, 2.4, p.lamps > .4 ? [255, 228, 150] : toned([54, 84, 120], p, .9)); }
      const boat = (bx, by, s, hull) => { poly(c, toned(hull, p, .7), [bx - s, by, bx + s * 1.1, by, bx + s * .8, by + s * .2, bx - s * .85, by + s * .2]); box(c, bx - s * .6, by - s * .2, s * 1.1, s * .2, toned([238, 232, 222], p, .9)); box(c, bx - s * .35, by - s * .34, s * .6, s * .14, toned([238, 232, 222], p, 1)); for (let k = 0; k < 9; k++) box(c, bx - s * .55 + k * s * .12, by - s * .14, 2, 2, p.lamps > .4 ? [255, 214, 120] : toned([54, 90, 120], p, .9)); for (let k = 1; k < 16; k++) box(c, bx - s - k * 3, by + s * .2 + (k % 3), 2 + k % 4, 1, [235, 245, 255], .42 * (1 - k / 16)); };
      boat(((t * .016 + .5) % 1.4 - .2) * w, H * .7 + sin(t) , 24, [168, 46, 52]);
      const sx = ((-t * .007 + .25) % 1.3 + 1.3) % 1.3 * w - w * .1, sy = H * .76;               // джонка с красными парусами
      poly(c, toned([96, 60, 44], p, .7), [sx - 20, sy, sx + 24, sy - 3, sx + 14, sy + 6, sx - 14, sy + 6]);
      for (const [mx, mh, mw] of [[-7, 36, 17], [10, 27, 13]]) { line(c, toned([70, 46, 34], p, .7), 1, sx + mx, sy, sx + mx, sy - mh - 3); poly(c, toned([190, 64, 44], p, .8), [sx + mx, sy - mh, sx + mx + mw * .9, sy - mh * .72, sx + mx + mw, sy - 6, sx + mx, sy - 4]); for (let k = 1; k < 5; k++) line(c, toned([120, 34, 28], p, .7), 1, sx + mx, sy - mh + k * mh * .19, sx + mx + mw * (.9 + k * .025), sy - mh * .72 + k * mh * .14); }
      const pr = H * .875;                                                                      // набережная с пальмами
      box(c, 0, pr, w, H - pr, toned([112, 92, 86], p, .42));
      for (let y = pr + 3; y < H; y += 6 + (y - pr) * .12) box(c, 0, y, w, 1, toned([60, 48, 48], p, .5), .7);
      for (let i = 0; i < 340; i++) box(c, hash(i, 1) * w, pr + hash(i, 2) * (H - pr), 3 + hash(i, 3) * 4, 1, toned(hash(i, 4) > .5 ? [180, 156, 140] : [70, 56, 56], p, .55), .5);
      for (let x = 0; x < w; x += 11) box(c, x, pr - 15, 2, 15, toned([70, 72, 84], p, .7)); box(c, 0, pr - 17, w, 2, toned([170, 150, 120], p, .9)); box(c, 0, pr - 9, w, 1, toned([90, 92, 104], p, .7));
      for (const x of [w * .3, w * .55, w * .74]) { box(c, x - 1, pr - 46, 2, 46, toned([44, 44, 56], p, .7)); box(c, x - 4, pr - 50, 8, 2, toned([44, 44, 56], p, .7)); box(c, x - 3, pr - 48, 6, 4, p.lamps > .3 ? [255, 232, 160] : toned([170, 190, 206], p, .9)); glow(c, x, pr - 45, 42, [255, 214, 130], .55 * p.lamps); }
      for (let i = 0; i < 6; i++) { const k = ((t * (i % 2 ? .012 : -.01) + i * .19) % 1.2 + 1.2) % 1.2 - .1; walker(c, k * w, pr + 14 + (i % 3) * 11, 27 + (i % 3) * 3, [[168, 70, 60], [60, 100, 150], [190, 150, 70], [70, 120, 96]][i % 4], p, sin(t * 5 + i)); }
      for (const [x, lean, hh] of [[w * .06, 16, .2], [w * .13, 8, .13], [w * .95, -18, .22]]) {
        const top = pr - H * hh; c.strokeStyle = css(toned([120, 94, 70], p, .6)); c.lineWidth = 5; c.beginPath(); c.moveTo(x, H); c.quadraticCurveTo(x, (H + top) / 2, x + lean, top); c.stroke();
        for (let y = top + 8; y < H; y += 7) box(c, x + lean * pow((H - y) / (H - top), 2) - 3, y, 6, 1, toned([70, 52, 40], p, .5));
        for (let j = 0; j < 9; j++) { const a = -Math.PI + j / 8 * Math.PI + sin(t * .8 + j) * .03, L = 34 + hash(j, x | 0) * 14, ex = x + lean + cos(a) * L, ey = top + sin(a) * L * .55 + L * .28;
          const mx = x + lean + cos(a) * L * .6, my = top + sin(a) * L * .7 - 5; c.strokeStyle = css(toned([90, 130, 60], p, .8)); c.lineWidth = 1; c.beginPath(); c.moveTo(x + lean, top); c.quadraticCurveTo(mx, my, ex, ey); c.stroke();
          for (let k = 2; k < 14; k++) { const q = k / 14, px = (1 - q) * (1 - q) * (x + lean) + 2 * q * (1 - q) * mx + q * q * ex, py = (1 - q) * (1 - q) * top + 2 * q * (1 - q) * my + q * q * ey; line(c, toned([64, 118, 62], p, .5 + hash(j, k) * .6), 1, px, py, px + cos(a) * 4, py + 9 - q * 3); } } }
      const ax = ((t * .02 + .2) % 1.7 - .35) * w, ay = H * .1;                                    // самолёт со следом
      for (let i = 1; i < 60; i++) box(c, ax - 5 - i * 2.5, ay + 1, 2, 1, p.lit, .5 * (1 - i / 60));
      box(c, ax - 5, ay, 11, 2, [228, 234, 246]); poly(c, [190, 200, 220], [ax, ay, ax - 4, ay - 4, ax - 2, ay]); poly(c, [190, 200, 220], [ax, ay + 2, ax - 4, ay + 6, ax - 2, ay + 2]); if (floor(t * 2) % 2) box(c, ax + 5, ay, 2, 2, [255, 70, 70]);
      if (p.night > .6) for (let n = 0; n < 2; n++) { const tt = t * .26 + n * .5, k = tt % 1, i = floor(tt) * 2 + n, q = rng(i * 7 + 3), x = w * (.25 + q() * .55), y = H * (.13 + q() * .15), col = [[255, 110, 150], [255, 210, 90], [110, 230, 255], [190, 130, 255]][i % 4];
        for (let j = 0; j < 90; j++) { const a = q() * TAU, sp = .35 + q() * .65, d = pow(k, .45) * w * .17 * sp; for (let m = 0; m < 3; m++) box(c, x + cos(a) * d * (1 - m * .07), y + sin(a) * d * (1 - m * .07) + k * k * 26, 1, 1, m ? col : mix(col, [255, 255, 255], .5), (1 - k) * (1 - m * .28)); } glow(c, x, y, w * .26, col, .32 * (1 - k) * (1 - k)); }
    },
  };

  // ------------------------------------------------------------------ Дворец дракона
  function reefLight(p) {
    const d=p.day, midc=mix(p.sea,p.mid,.22);
    return (col, k, fog = 0) => mix(mul([col[0] * (.36 + .64 * d), col[1] * (.5 + .5 * d), col[2] * (.62 + .38 * d)], k), midc, fog);
  }
  const reef = {
    hz: .8, focus: .72,
    still(c, w, H, p) {
      const d = p.day, top=mix(p.mid,p.lit,.36), midc=mix(p.sea,p.mid,.22), deep=mix(p.ink,p.sea,.32);
      this.water = { top, midc, deep };
      raster(c, 0, 0, w, H, (x, y, o) => {
        const v = y / H; let col = v < .45 ? mix(top, midc, v / .45) : mix(midc, deep, (v - .45) / .55);
        col = mix(col, p.hor, .22 * max(0, 1 - v * 4));
        if(v<1/6) col = mix(col, mix([150, 232, 226], p.sun, .25), smooth(.55, .8, fbm(x * .045 + fbm(x * .03, y * .1, 3) * 2, y * .16, 4)) * max(0, 1 - v * 6) * (.25 + .55 * d));
        return put(o, mul(col, .96 + .08 * noise(x * .5, y * .5)));
      });
      const darkWater=mul(deep,.5),rockTint=mix([86,116,108],midc,.35);
      const layer = (seed, base, amp, fog, detail) => {                                        // дальние скалы в толще воды
        const tops = []; for (let x = 0; x < w; x++) tops[x] = base - amp * pow(fbm(x * .013 + seed, seed, 4), 1.6) * 2.1 - noise(x * .11, seed) * 7 * detail;
        raster(c, 0, base - amp * 2.2, w, H, (x, y, o) => {
          x=floor(x); if (y < tops[x]) return false;
          const n = fbm(x * .06 + seed, y * .06, 4), k = clamp(.5 + (n - .5) * 1.8 + (y - tops[x] < 3 ? .35 : 0) + (tops[min(w - 1, x + 3)] - tops[max(0, x - 3)]) * .03);
          return put(o, mix(mix(darkWater,rockTint,k), mix(midc, deep, clamp((y - base + amp) / amp * .5)), fog));
        });
      };
      layer(3, H * .62, H * .13, .74, .5); layer(11, H * .72, H * .11, .52, 1);
      const amb = reefLight(p);
      this.amb = amb;
      // затонувшие ворота из камня
      const stone = (x, y, sw, sh, k = 1) => raster(c, x, y, x + sw, y + sh, (px, py, o) => {
        const n = fbm(px * .12, py * .12, 4), moss = smooth(.56, .7, fbm(px * .05 + 4, py * .08, 4)), seam = (py - y) % 9 < 1 || ((px - x + floor((py - y) / 9) * 7) % 16) < 1;
        let col = amb(mix([136, 150, 140], [70, 128, 74], moss), (seam ? .45 : .72) + (n - .5) * .9 + (px - x < 2 ? .25 : 0) - (x + sw - px < 3 ? .2 : 0), .34);
        return put(o, col);
      });
      const gx = w * .3, gw = w * .42, gy = H * .605;
      for (const x of [gx, gx + gw - 17]) { stone(x, gy, 17, H * .24); stone(x - 4, gy + H * .225, 25, H * .018); stone(x - 3, gy - 5, 23, 6); }
      stone(gx - 14, gy - 18, gw + 28, 9); stone(gx - 6, gy + 14, gw + 12, 7);
      const roofTiles = (cx, y, rw, rh) => { poly(c, amb([58, 92, 92], .75, .3), [cx - rw * .62, y, cx - rw * .5, y - rh * .35, cx - rw * .34, y - rh, cx + rw * .34, y - rh, cx + rw * .5, y - rh * .35, cx + rw * .62, y]); for (let j = 1; j < rh; j += 3) { const half = rw * (.34 + .28 * pow(1 - j / rh, 1.6)); for (let x = cx - half; x < cx + half; x += 4) box(c, x + (j % 2) * 2, y - j, 2, 2, amb([96, 150, 134], .5 + hash(x | 0, j) * .6, .3)); } box(c, cx - rw * .32, y - rh - 2, rw * .64, 2, amb([190, 160, 96], .8, .3)); };
      roofTiles(w * .51, gy - 18, gw * 1.02, 24);
      box(c, w * .51 - 24, gy - 4, 48, 17, amb([44, 40, 48], .8, .2)); box(c, w * .51 - 22, gy - 2, 44, 13, amb([92, 48, 44], .9, .2));
      c.font = "700 12px serif"; c.textAlign = "center"; c.textBaseline = "middle"; c.fillStyle = css(amb([226, 190, 110], 1, .12)); c.fillText("龙宫", round(w * .51), round(gy + 5));
      layer(29, H * .9, H * .05, .2, 1.6);
      // песок с рябью и солнечной сеткой
      const seabed=profile(w,x=>H * .865 + (fbm(x * .02, 2, 3) - .5) * 26);
      raster(c, 0, H * .84, w, H, (x, y, o) => {
        const edge = seabed[x*SCALE]; if (y < edge) return false;
        const ripple = sin(y * .9 + fbm(x * .03, y * .06, 3) * 14), a = fbm(x * .075 + fbm(x * .05, y * .09, 3), y * .13, 3), caust = pow(1 - abs(a - .5) * 2, 7);
        const col = amb([196, 176, 132], .66 + ripple * .1 + (noise(x * .8, y * .8) - .5) * .34, .22 * (1 - (y - edge) / (H - edge)));
        return put(o, mix(col, [190, 255, 236], caust * d * .42));
      });
      const r = rng(19);
      const boulder = (cx, cy, rx, ry, col, grooves, seed) => raster(c, cx - rx - 4, cy - ry - 4, cx + rx + 4, cy + ry, (x, y, o) => {
        const nx = (x - cx) / rx, ny = (y - cy) / ry, e = nx * nx + ny * ny, rough = (noise(x * .18 + seed, y * .18) - .5) * .5;
        if (e + rough > 1 || y > cy + ry * .5) return false;
        const lz = Math.sqrt(max(0, 1 - e));
        let k = .28 + .55 * lz - ny * .4 + (p.sx < w / 2 ? -nx : nx) * .15;
        if (grooves) { const g = abs(fbm(x * .11 + seed, y * .11, 3) - .5); k *= g < .045 ? .55 : 1.08; } else k += (fbm(x * .16, y * .16 + seed, 4) - .5) * .9;
        return put(o, amb(col, k));
      });
      for (const [x, y, rx, ry] of [[.04, .93, 46, 40], [.96, .9, 52, 58], [.64, .95, 30, 22], [.24, .97, 34, 24]]) boulder(w * x, H * y, rx, ry, [112, 104, 108], false, x * 90);
      boulder(w * .1, H * .9, 30, 25, [196, 160, 96], true, 3); boulder(w * .73, H * .945, 26, 20, [206, 108, 128], true, 8); boulder(w * .4, H * .975, 22, 17, [120, 178, 128], true, 15);
      const coral = (x, y, a, len, wd, col, depth) => {                                          // ветвистые кораллы
        const nx = x + cos(a) * len, ny = y + sin(a) * len;
        line(c, amb(col, .55), wd + 1, x, y, nx, ny); line(c, amb(col, .95), max(1, wd * .5), x - .6, y, nx - .6, ny);
        for (let i = 0; i < 3; i++) box(c, x + (nx - x) * r() + (r() - .5) * wd * 2, y + (ny - y) * r(), 1, 1, amb(col, 1.3));
        if (depth > 0) for (let i = 0; i < (r() > .7 ? 3 : 2); i++) coral(nx, ny, a + (r() - .5) * 1.5, len * (.7 + r() * .15), max(1, wd * .72), col, depth - 1); else box(c, nx - 1, ny - 1, 2, 2, amb([255, 236, 220], 1));
      };
      for (const [x, y, col, len] of [[.11, .86, [224, 88, 100], 17], [.91, .83, [232, 138, 72], 20], [.82, .9, [170, 100, 196], 13], [.02, .9, [230, 170, 90], 12], [.57, .93, [210, 80, 120], 9]]) for (let i = 0; i < 3; i++) coral(w * x + i * 6 - 6, H * y + i * 3, -Math.PI / 2 + (i - 1) * .45, len, 4, col, 4);
      for (const [x, y, s] of [[.19, .875, 30], [.83, .965, 24]]) { const cx = w * x, cy = H * y; for (let i = 0; i < 90; i++) { const a = -Math.PI + r() * Math.PI, l = s * (.55 + r() * .45); line(c, amb([186, 90, 180], .4 + r() * .7), 1, cx, cy, cx + cos(a) * l, cy + sin(a) * l); if (r() > .5) line(c, amb([206, 120, 200], .9), 1, cx + cos(a) * l * .7, cy + sin(a) * l * .7, cx + cos(a + .25) * l * .95, cy + sin(a + .25) * l * .95); } }
      for (let i = 0; i < 9; i++) { const x = r() * w, y = H * (.9 + r() * .08), rr = 4 + r() * 4; for (let k = 0; k < 9; k++) { const a = -Math.PI + k / 8 * Math.PI; line(c, amb(k % 2 ? [236, 208, 180] : [200, 150, 130], .9), 1.4, x, y, x + cos(a) * rr, y + sin(a) * rr); } }
      for (let i = 0; i < 260; i++) box(c, r() * w, H * (.89 + r() * .11), 1 + r() * 2, 1, amb(r() > .5 ? [240, 226, 196] : [110, 90, 90], .8));
    },
    move(c, w, H, p, hz, t) {
      const amb = this.amb, d = p.day, r = rng(71);
      c.save(); c.globalCompositeOperation = "lighter";                                        // лучи
      for (let i = 0; i < 11; i++) { const x = w * (i / 9) + sin(t * .23 + i * 2.1) * 22, wd = 6 + hash(i, 5) * 20, a = (.016 + .03 * hash(i, 2)) * (.15 + .85 * d) * (p.weather ? .55 : 1) * (.7 + .3 * sin(t * .6 + i));
        const g = c.createLinearGradient(0, 0, 0, H * .85); g.addColorStop(0, `rgba(190,255,240,${a * 2})`); g.addColorStop(1, "rgba(190,255,240,0)"); c.fillStyle = g; c.beginPath(); c.moveTo(x, 0); c.lineTo(x + wd, 0); c.lineTo(x - H * .16 + wd * 2.4, H * .85); c.lineTo(x - H * .16, H * .85); c.fill(); }
      c.restore();
      const fish = (x, y, s, back, belly, fin, dir, ph, fog) => {                                // рыба: тёмная спина, светлое брюхо
        c.save(); c.translate(x, y); c.scale(dir, 1); const tail = sin(t * 7 + ph) * s * .16, col = (v, k) => amb(v, k, fog);
        poly(c, col(fin, .8), [-s * .7, 0, -s * 1.15, -s * .34 + tail, -s * .98, tail * .5, -s * 1.15, s * .34 + tail]);
        poly(c, col(fin, .7), [-s * .3, -s * .28, s * .1, -s * .62, s * .34, -s * .25]); poly(c, col(fin, .6), [-s * .1, s * .28, -s * .02, s * .56, s * .24, s * .26]);
        const g = c.createLinearGradient(0, -s * .4, 0, s * .4); g.addColorStop(0, css(col(back, .7))); g.addColorStop(.5, css(col(back, 1.05))); g.addColorStop(1, css(col(belly, 1)));
        c.beginPath(); c.moveTo(s * .92, 0); c.quadraticCurveTo(s * .4, -s * .5, -s * .28, -s * .3); c.quadraticCurveTo(-s * .62, -s * .1, -s * .76, 0); c.quadraticCurveTo(-s * .62, s * .1, -s * .28, s * .3); c.quadraticCurveTo(s * .4, s * .5, s * .92, 0); c.fillStyle = g; c.fill();
        if (s > 8) { for (let k = 0; k < 3; k++) line(c, col(fin, .55), 1, s * (.2 - k * .26), -s * (.34 - k * .03), s * (.12 - k * .26), s * (.32 - k * .03), .7); box(c, s * .55, -s * .12, 2, 2, [240, 240, 232]); box(c, s * .55 + 1, -s * .12, 1, 2, [10, 14, 30]); line(c, col(back, .4), 1, s * .4, -s * .18, s * .34, s * .16); }
        c.restore();
      };
      const school = (seed, n, cx, cy, spreadX, spreadY, s, back, belly, sp, fog) => { const q = rng(seed), dir = sp > 0 ? 1 : -1, base = ((t * sp + q()) % 1.6 + 1.6) % 1.6 * w - w * .3;
        for (let i = 0; i < n; i++) fish(base + (q() - .5) * spreadX + sin(t * 1.3 + i) * 4, cy + (q() - .5) * spreadY + sin(t * 1.7 + i * .8) * 3, s * (.8 + q() * .4), back, belly, back, dir, i, fog); };
      school(4, 70, 0, H * .47, w * .42, H * .05, 4, [120, 170, 196], [220, 236, 240], .014, .35);
      school(9, 34, 0, H * .27, w * .3, H * .04, 5, [180, 150, 90], [244, 226, 160], -.011, .28);
      const tx = ((t * .008 + .28) % 1.5 - .25) * w, ty = H * .35 + sin(t * .45) * 9, s = 34, flap = sin(t * 1.4) * .34;   // черепаха
      const shell = [96, 118, 76], skin = [142, 152, 112];
      c.save(); c.translate(tx, ty); c.rotate(sin(t * .45 + 1) * .05);
      const flipper = (fx, fy, a, l, wd, dim) => { c.save(); c.translate(s * fx, s * fy); c.rotate(a); c.beginPath(); c.moveTo(0, -s * wd); c.quadraticCurveTo(s * l * .7, -s * wd * 1.6, s * l, s * .02); c.quadraticCurveTo(s * l * .5, s * wd * .5, 0, s * wd); c.fillStyle = css(amb(skin, .7 * dim, .12)); c.fill(); for (let k = 0; k < 16; k++) box(c, s * l * (.08 + hash(k, 3) * .8), -s * wd * hash(k, 5), 2, 1, amb([70, 80, 60], dim, .12)); c.restore(); };
      flipper(.22, -.12, -1.9 + flap * .7, .8, .12, .7); flipper(-.45, .05, 2.7 - flap * .3, .5, .11, .7);
      c.beginPath(); c.ellipse(s * .83, -s * .04, s * .22, s * .14, -.1, 0, TAU); c.fillStyle = css(amb(skin, .85, .12)); c.fill(); box(c, s * .9, -s * .1, 2, 2, [14, 18, 20]); line(c, amb([66, 76, 56], 1), 1, s * .86, s * .03, s * 1.03, -s * .01);
      c.beginPath(); c.ellipse(0, s * .07, s * .66, s * .24, 0, 0, TAU); c.fillStyle = css(amb([192, 178, 128], .8, .12)); c.fill();
      const g = c.createRadialGradient(-s * .1, -s * .3, 2, 0, 0, s * .85); g.addColorStop(0, css(amb(shell, 1.35, .12))); g.addColorStop(1, css(amb(shell, .55, .12))); c.beginPath(); c.ellipse(0, -s * .02, s * .68, s * .38, 0, Math.PI, TAU); c.ellipse(0, -s * .02, s * .68, s * .12, 0, 0, Math.PI); c.fillStyle = g; c.fill();
      c.strokeStyle = css(amb([52, 62, 40], 1, .12)); c.lineWidth = 1; for (const [hx, hy, hr] of [[-.3, -.16, .14], [0, -.24, .15], [.3, -.16, .14], [-.14, -.05, .11], [.16, -.05, .11]]) { c.beginPath(); for (let k = 0; k <= 6; k++) { const a = k / 6 * TAU; c[k ? "lineTo" : "moveTo"](s * hx + cos(a) * s * hr, s * hy + sin(a) * s * hr * .72); } c.stroke(); }
      flipper(.34, .06, .9 + flap, .92, .14, 1); flipper(-.45, .1, 2.2 + flap * .4, .46, .1, 1);
      c.restore();
      const mx = ((-t * .012 + 1.1) % 1.6 - .3) * w, my = H * .16 + sin(t * .6) * 8, fl = sin(t * 1.5) * 13;                 // скат вдали
      const mc = amb([46, 66, 104], 1, .4);
      c.beginPath(); c.moveTo(mx + 30, my); c.quadraticCurveTo(mx + 6, my - 9, mx - 2, my - 36 - fl); c.quadraticCurveTo(mx - 6, my - 8, mx - 24, my); c.quadraticCurveTo(mx - 6, my + 8, mx - 2, my + 30 + fl * .5); c.quadraticCurveTo(mx + 6, my + 9, mx + 30, my); c.fillStyle = css(mc, .9); c.fill(); line(c, mc, 1, mx - 22, my, mx - 58, my + 3); box(c, mx + 30, my - 6, 4, 2, mc); box(c, mx + 30, my + 4, 4, 2, mc);
      const kinds = [[[214, 112, 50], [240, 190, 130], [120, 50, 30]], [[52, 110, 196], [150, 200, 232], [220, 180, 70]], [[206, 176, 62], [240, 226, 160], [60, 60, 66]], [[140, 88, 168], [210, 172, 214], [90, 180, 184]]];
      for (let i = 0; i < 12; i++) { const dir = i % 2 ? 1 : -1, sp = .012 + r() * .022, k = ((r() + t * sp) % 1.3) - .15, x = dir > 0 ? k * w : w - k * w, y = H * (.56 + r() * .33) + sin(t * 1.1 + i) * 6, q = kinds[i % 4]; fish(x, y, 8 + r() * 8, q[0], q[1], q[2], dir, i, .06 + r() * .18); }
      for (let i = 0; i < 24; i++) {                                                              // водоросли
        const x = i < 13 ? r() * w * .26 : w * (.7 + r() * .3), hh = H * (.07 + r() * .2), col = amb(r() > .5 ? [58, 132, 76] : [110, 140, 62], .45 + r() * .6);
        let px = x, py = H; for (let k = 1; k <= 18; k++) { const nx = x + sin(t * .9 + i + k * .42) * k * .55, ny = H - hh * k / 18; line(c, col, max(1, 4 - k * .18), px, py, nx, ny); if (k % 2) line(c, col, 1.4, nx, ny, nx + (k % 4 === 1 ? 7 : -7), ny - 5 + sin(t + k) * 2); px = nx; py = ny; }
      }
      for (let i = 0; i < 2; i++) { const x = w * (.45 + i * .2) + sin(t * .4 + i * 3) * 34, y = H * (.93 + i * .025), col = amb([206, 92, 62], .9); box(c, x - 5, y, 10, 4, col); box(c, x - 3, y - 2, 6, 2, amb([232, 130, 90], 1)); box(c, x - 4, y - 4, 1, 4, col); box(c, x + 3, y - 4, 1, 4, col); for (const s2 of [-1, 1]) { for (let j = 0; j < 3; j++) line(c, col, 1, x + s2 * 4, y + 2, x + s2 * (8 + j), y + 5 + j + (floor(t * 4 + j) % 2)); box(c, x + s2 * 8 - 1, y - 3, 3, 3, col); } }
      for (let i = 0; i < 9; i++) { const x = r() * w, y = H - ((t * (.02 + r() * .025) + r()) % 1) * H; for (let j = 0; j < 4; j++) { const bx = x + sin(t * 2.4 + j + i) * 3 + j * 2, by = y + j * 9, br = 1 + (j % 3); c.strokeStyle = "rgba(208,244,255,.5)"; c.lineWidth = 1; c.beginPath(); c.arc(bx, by, br, 0, TAU); c.stroke(); box(c, bx - br * .5, by - br * .5, 1, 1, [255, 255, 255], .8); } }
      for (let i = 0; i < 200; i++) box(c, (hash(i, 8) * w + sin(t * .3 + i) * 7 + w) % w, (hash(i, 9) * H + t * (2 + hash(i, 3) * 3)) % H, 1, 1, [200, 232, 240], .1 + .3 * hash(i, 4));
      if (p.night > .4) {
        for (let i = 0; i < 110; i++) { const x = hash(i, 11) * w + sin(t * .4 + i) * 6, y = hash(i, 12) * H + cos(t * .5 + i) * 5, a = p.night * abs(sin(t * 1.2 + i)); if (i % 4 === 0) glow(c, x, y, 5, [90, 255, 220], a * .5); box(c, x, y, 1, 1, [150, 255, 228], a * .9); }
        for (let i = 0; i < 4; i++) { const x = w * (.16 + i * .23) + sin(t * .25 + i) * 16, y = H * (.18 + i % 2 * .22) + sin(t * .7 + i * 2) * 10, rr = 9 + i % 3 * 3, pul = 1 + sin(t * 1.9 + i) * .11;
          glow(c, x, y, rr * 3.4, [190, 130, 255], .34 * p.night);
          const g = c.createRadialGradient(x, y - rr * .3, 0, x, y, rr * 1.3); g.addColorStop(0, "rgba(255,230,255,.8)"); g.addColorStop(.55, "rgba(200,130,240,.45)"); g.addColorStop(1, "rgba(130,90,220,.12)"); c.beginPath(); c.ellipse(x, y, rr * pul, rr * .78 / pul, 0, Math.PI, TAU); c.quadraticCurveTo(x, y + rr * .3, x - rr * pul, y); c.fillStyle = g; c.fill();
          for (let j = -4; j <= 4; j++) { c.strokeStyle = `rgba(220,180,255,${.35 - abs(j) * .025})`; c.lineWidth = j % 3 ? 1 : 2; c.beginPath(); c.moveTo(x + j * rr * .2, y); for (let k = 1; k <= 8; k++) c.lineTo(x + j * rr * .2 + sin(t * 1.7 + k * .7 + j) * k * .5, y + k * rr * (.34 - abs(j) * .025)); c.stroke(); } } }
    },
  };

  // ------------------------------------------------------------------ общие предметы окружения
  const disc = (c, x, y, r, col, al = 1) => { c.beginPath(); c.arc(x, y, max(.5, r), 0, TAU); c.fillStyle = css(col, al); c.fill(); };
  const oval = (c, x, y, rx, ry, col, al = 1, a = 0) => { c.beginPath(); c.ellipse(x, y, max(.5, rx), max(.5, ry), a, 0, TAU); c.fillStyle = css(col, al); c.fill(); };
  const curve = (c, col, lw, x0, y0, mx, my, x1, y1, al = 1) => { c.strokeStyle = css(col, al); c.lineWidth = lw; c.beginPath(); c.moveTo(x0, y0); c.quadraticCurveTo(mx, my, x1, y1); c.stroke(); };
  function palm(c, p, x, base, hh, lean, t, s = 1, far = 0) {
    const top = base - hh;
    c.strokeStyle = css(toned([124, 98, 72], p, .65, far)); c.lineWidth = max(1.5, 5 * s); c.beginPath(); c.moveTo(x, base); c.quadraticCurveTo(x, base - hh * .5, x + lean, top); c.stroke();
    for (let y = top + 6; y < base; y += max(3, 7 * s)) box(c, x + lean * pow((base - y) / hh, 2) - 3 * s, y, 6 * s, 1, toned([72, 54, 40], p, .5, far));
    for (let j = 0; j < 9; j++) { const a = -Math.PI + j / 8 * Math.PI + sin(t * .8 + j + x) * .04, L = (32 + hash(j, x | 0) * 16) * s, ex = x + lean + cos(a) * L, ey = top + sin(a) * L * .55 + L * .3, mx = x + lean + cos(a) * L * .6, my = top + sin(a) * L * .7 - 6 * s;
      curve(c, toned([96, 140, 64], p, .85, far), max(1, 1.4 * s), x + lean, top, mx, my, ex, ey);
      for (let k = 2; k < 25; k++) { const q = k / 25, px = (1 - q) * (1 - q) * (x + lean) + 2 * q * (1 - q) * mx + q * q * ex, py = (1 - q) * (1 - q) * top + 2 * q * (1 - q) * my + q * q * ey, leaf = mix(toned([60,122,62],p,.45+hash(j,k)*.65,far),p.ink,.49); line(c, leaf, .65, px, py, px + cos(a) * 4 * s + 2 * s, py + (10 - q * 4) * s); line(c, leaf, .65, px, py, px + cos(a) * 5 * s - 2 * s, py + (7 - q * 3) * s); } }
    for (let k = 0; k < 3; k++) disc(c, x + lean - 3 * s + k * 3.4 * s, top + 4 * s + (k % 2) * 2, 2.6 * s, toned([120, 88, 44], p, .8, far));
  }
  function gull(c, p, x, y, s, t, col = [246, 246, 240]) { const f = sin(t) * s * .5, k = toned(col, p, 1); curve(c, k, 1.4, x, y, x - s * .45, y - f - s * .3, x - s, y - f * .4); curve(c, k, 1.4, x, y, x + s * .45, y - f - s * .3, x + s, y - f * .4); box(c, x - 1, y, 3, 2, k); }
  function cat(c, p, x, y, s, col, t) { const k = toned(col, p, .65); oval(c, x, y - s * .35, s * .45, s * .35, k); disc(c, x + s * .35, y - s * .72, s * .23, k); poly(c, k, [x + s * .18, y - s * .85, x + s * .2, y - s * 1.08, x + s * .34, y - s * .9]); poly(c, k, [x + s * .38, y - s * .92, x + s * .52, y - s * 1.08, x + s * .53, y - s * .82]); curve(c, k, max(1, s * .12), x - s * .4, y - s * .2, x - s * .85, y - s * .2, x - s * .7, y - s * (.7 + sin(t * 2) * .12)); if (p.night > .4) { box(c, x + s * .27, y - s * .76, 1, 1, [255, 226, 90]); box(c, x + s * .41, y - s * .76, 1, 1, [255, 226, 90]); } }
  function duck(c, p, x, y, s, dir, col = [236, 230, 214]) { const k = toned(col, p, .85); oval(c, x, y, s, s * .52, k); disc(c, x + dir * s * .85, y - s * .6, s * .38, k); box(c, x + dir * s * 1.15 - (dir < 0 ? s * .35 : 0), y - s * .62, s * .4, max(1, s * .2), toned([232, 150, 50], p, .9)); line(c, toned([220, 240, 250], p, .9), 1, x - s * 1.5, y + s * .55, x + s * 1.5, y + s * .55, .35); }
  function buffalo(c, p, x, y, s, dir, t) { const k = toned([74, 66, 66], p, .7), d = toned([48, 42, 44], p, .6); oval(c, x, y - s * .55, s * .72, s * .36, k); for (const lx of [-.45, -.2, .25, .5]) box(c, x + lx * s, y - s * .35, s * .11, s * .38, d); const hx = x + dir * s * .82, hy = y - s * (.6 - sin(t * .7) * .04); oval(c, hx, hy, s * .24, s * .19, k); curve(c, toned([206, 196, 170], p, .8), max(1, s * .06), hx - s * .08, hy - s * .12, hx - s * .42, hy - s * .46, hx - s * .46, hy - s * .12); curve(c, toned([206, 196, 170], p, .8), max(1, s * .06), hx + s * .08, hy - s * .12, hx + s * .42, hy - s * .46, hx + s * .46, hy - s * .12); curve(c, d, max(1, s * .05), x - dir * s * .7, y - s * .6, x - dir * s * .92, y - s * .4, x - dir * s * (.86 + sin(t * 1.6) * .08), y - s * .12); }
  function grass(c, p, x, y, h, col, seed, far = 0, n = 7) { const r = rng(seed); for (let i = 0; i < n; i++) { const dx = (r() - .5) * h, l = h * (.5 + r() * .6); curve(c, toned(col, p, .4 + r() * .7, far), 1, x + dx * .3, y, x + dx * .5, y - l * .7, x + dx, y - l); } }
  function leafBig(c, p, x, y, len, a, col, k) { const ex = x + cos(a) * len, ey = y + sin(a) * len, nx = -sin(a), ny = cos(a), mx = (x + ex) / 2, my = (y + ey) / 2;
    c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(mx + nx * len * .3, my + ny * len * .3, ex, ey); c.quadraticCurveTo(mx - nx * len * .3, my - ny * len * .3, x, y); c.fillStyle = css(toned(col, p, k)); c.fill();
    line(c, toned([190, 220, 140], p, k), 1, x, y, ex, ey, .7); for (let i = 1; i < 7; i++) { const q = i / 7, px = x + (ex - x) * q, py = y + (ey - y) * q, w = len * .14 * sin(q * Math.PI); line(c, toned([28, 62, 36], p, k), 1, px, py, px + cos(a) * 4 + nx * w, py + sin(a) * 4 + ny * w, .6); line(c, toned([28, 62, 36], p, k), 1, px, py, px + cos(a) * 4 - nx * w, py + sin(a) * 4 - ny * w, .6); } }
  // подробности поверх уже готовой сцены
  function enrich(scene, still, move) {
    const s0 = scene.still, m0 = scene.move;
    scene.still = function (c, w, H, p, hz) { s0.call(this, c, w, H, p, hz); still.call(this, c, w, H, p, hz); };
    scene.move = function (c, w, H, p, hz, t) { m0.call(this, c, w, H, p, hz, t); move.call(this, c, w, H, p, hz, t); };
  }

  // ------------------------------------------------------------------ Квартал: быт улицы
  enrich(street, function (c, w, H, p, hz) {
    const { f, at } = this.proj(w, H, hz);
    for (let i = 8; i >= 0; i--) for (const side of [-1, 1]) {
      const z = 3.8 + i * 3.4 + (side > 0 ? 1.3 : 0), u = f / z, r = rng(900 + i * 2 + side), far = clamp((z - 10) / 34) * .7;
      const [ax, ay] = at(side * 3.42, 3.95, z), [bx, by] = at(side * 3.42, 3.95, z + 1.5);                 // бельё на шестах
      if (i % 2 === 0) { line(c, toned([60, 44, 34], p, .7, far), 1, ax, ay, bx, by); for (let k = 0; k < 5; k++) { const q = (k + .5) / 5, x = ax + (bx - ax) * q, y = ay + (by - ay) * q, ww = u * .16 * (1 - q * .3); box(c, x - ww / 2, y, ww, ww * (1 + r()), toned([[226, 220, 208], [90, 130, 190], [200, 90, 90], [110, 160, 110]][floor(r() * 4)], p, .8, far)); } }
      for (let k = 0; k < 3; k++) { const [x, y] = at(side * 3.3, 2.16, z - 1 + k * .8), rr = u * .09; line(c, [30, 16, 16], 1, x, y - rr * 2, x, y - rr); oval(c, x, y, rr, rr * 1.15, mix(toned([184, 40, 34], p, .8, far), [255, 120, 60], p.night * .8)); box(c, x - rr * .5, y - rr * 1.25, rr, max(1, rr * .25), toned([200, 160, 80], p, .9, far)); box(c, x, y + rr, 1, rr, toned([220, 170, 70], p, .9, far)); if (p.night > .3) glow(c, x, y, rr * 4, [255, 110, 50], .35 * p.night); }
      const [ux, uy] = at(side * 3.4, 2.9, z + .7); box(c, ux - u * .14, uy - u * .2, u * .28, u * .2, toned([168, 172, 176], p, .7, far)); for (let k = 1; k < 4; k++) box(c, ux - u * .11, uy - u * .2 + k * u * .045, u * .22, 1, toned([90, 96, 104], p, .6, far));
      const [px, py] = at(side * 3.3, 2.55, z + 2); foliage(c, px, py - u * .12, u * .22, u * .14, [60, 118, 66], p, 1500 + i * 3 + side, far); if (r() > .4) for (let k = 0; k < 5; k++) box(c, px + (r() - .5) * u * .34, py - u * .15 - r() * u * .1, 2, 2, toned([236, 100, 130], p, 1, far));
    }
    for (const [X, z] of [[-2.45, 5.6], [2.55, 6.9], [-2.5, 10.4]]) {                                        // велосипеды у стен
      const [x, y] = at(X, 0, z), u = f / z, k = toned([44, 46, 58], p, .7);
      for (const d of [-.42, .42]) { c.strokeStyle = css(k); c.lineWidth = max(1, u * .035); c.beginPath(); c.arc(x + d * u, y - u * .28, u * .27, 0, TAU); c.stroke(); for (let j = 0; j < 5; j++) line(c, toned([150, 156, 168], p, .7), 1, x + d * u, y - u * .28, x + d * u + cos(j * 1.26) * u * .25, y - u * .28 + sin(j * 1.26) * u * .25, .6); }
      for (const [a, b, cc, d2] of [[-.42, -.28, -.05, -.62], [-.05, -.62, .3, -.62], [.3, -.62, .42, -.28], [-.05, -.62, .05, -.28], [.05, -.28, .3, -.62], [-.42, -.28, .05, -.28]]) line(c, toned([190, 60, 52], p, .8), max(1, u * .035), x + a * u, y + b * u, x + cc * u, y + d2 * u);
      box(c, x - u * .12, y - u * .68, u * .16, u * .045, k); line(c, k, max(1, u * .03), x + u * .3, y - u * .62, x + u * .36, y - u * .82); box(c, x + u * .3, y - u * .84, u * .14, u * .035, k);
    }
    for (let i = 0; i < 3; i++) { const [x, y] = at((i - 1) * .9, 0, 4.2 + i * 3.7), u = f / (4.2 + i * 3.7); oval(c, x, y, u * .3, u * .07, toned([50, 46, 50], p, .7)); for (let k = -2; k <= 2; k++) box(c, x + k * u * .09, y - u * .04, 1, u * .08, toned([150, 140, 130], p, .7), .7); }   // люки
    const lamp = (z) => { for (const side of [-1, 1]) { const [x, y] = at(side * 2.5, 0, z), u = f / z; line(c, toned([40, 34, 36], p, .7), max(1, u * .04), x, y, x, y - u * 2.1); curve(c, toned([40, 34, 36], p, .7), 1, x, y - u * 2.1, x - side * u * .2, y - u * 2.3, x - side * u * .34, y - u * 2.05); box(c, x - side * u * .42, y - u * 2.05, u * .17, u * .2, p.night > .3 ? [255, 222, 140] : toned([160, 170, 170], p, .8)); glow(c, x - side * u * .34, y - u * 1.95, u * .9, [255, 196, 110], .6 * p.night); if (p.night > .3) { c.save(); c.globalCompositeOperation = "lighter"; oval(c, x - side * u * .4, y, u * .8, u * .14, [255, 170, 80], .16 * p.night); c.restore(); } } };
    lamp(9.5); lamp(16); lamp(24);
  }, function (c, w, H, p, hz, t) {
    const { f, at } = this.proj(w, H, hz);
    const mz = 26 - (t * 2.6) % 22, [mx, my] = at(.9, 0, mz), u = f / mz;                                  // мопед с фарой
    if (mz > 4.5) { for (const d of [-.3, .3]) disc(c, mx + d * u * .5, my - u * .18, u * .18, [24, 22, 28]); box(c, mx - u * .26, my - u * .55, u * .52, u * .34, toned([60, 140, 170], p, .8)); walker(c, mx, my - u * .3, u * 1.05, [220, 160, 50], p, 0); box(c, mx - u * .28, my - u * .72, u * .56, u * .07, [30, 28, 34]); disc(c, mx, my - u * .58, u * .07, p.night > .3 ? [255, 240, 180] : [200, 200, 200]); glow(c, mx, my - u * .58, u * .9, [255, 230, 160], .7 * p.night); }
    cat(c, p, at(-2.7, 0, 4.6)[0], at(-2.7, 0, 4.6)[1], f / 4.6 * .34, [214, 140, 70], t);
    cat(c, p, at(2.75, 0, 8.2)[0], at(2.75, 0, 8.2)[1], f / 8.2 * .34, [44, 40, 46], t + 2);
    const [kx, ky] = at(-.6 + sin(t * .3) * .5, 0, 7.2), ku = f / 7.2;                                       // ребёнок с шариком
    walker(c, kx, ky, ku * .95, [240, 190, 60], p, sin(t * 4)); const bx = kx + ku * .3 + sin(t * 1.3) * 3, by = ky - ku * 1.7 + sin(t * 2) * 2; curve(c, [230, 230, 236], 1, kx + ku * .16, ky - ku * .5, kx + ku * .4, ky - ku, bx, by + ku * .14, .7); oval(c, bx, by, ku * .13, ku * .16, toned([230, 60, 80], p, 1)); box(c, bx - ku * .07, by - ku * .09, 2, 3, [255, 220, 220], .8);
  });

  // ------------------------------------------------------------------ Река: берега живут
  enrich(karst, function (c, w, H, p, hz) {
    const base = hz + H * .012, r = rng(61);
    const px = w * .11, py = hz - H * .085;                                                                  // беседка на холме
    foliage(c, px, py + 9, 30, 12, [62, 104, 56], p, 2100, .2);
    for (let i = -2; i <= 2; i++) box(c, px + i * 5 - 1, py - 10, 2, 12, toned([170, 66, 50], p, .8, .18));
    poly(c, toned([64, 80, 92], p, .8, .18), [px - 18, py - 8, px - 10, py - 13, px, py - 22, px + 10, py - 13, px + 18, py - 8]); line(c, toned([210, 170, 90], p, 1, .1), 1, px, py - 22, px, py - 28);
    if (p.night > .3) glow(c, px, py - 4, 20, [255, 180, 90], .5 * p.night);
    for (let i = 0; i < 5; i++) { const y = base - 1 + i * 3; box(c, 0, y, w * (.2 - i * .022), 2, toned(i % 2 ? [170, 190, 90] : [96, 140, 70], p, .8)); for (let x = 3; x < w * (.2 - i * .022); x += 5) box(c, x, y - 2, 1, 3, toned([150, 200, 90], p, .9)); }   // рисовое поле
    for (let i = 0; i < 90; i++) grass(c, p, r() * w, base + 5 + r() * 3, 6 + r() * 7, [110, 150, 70], 2200 + i);
    for (let i = 0; i < 40; i++) { const x = r() * w; oval(c, x, base + 6 + r() * 2, 2 + r() * 4, 1.5 + r() * 2, toned([150, 140, 124], p, .5 + r() * .6)); }
    for (let k = 0; k < 2; k++) { const x = w * (.585 + k * .33), y = base + 5; box(c, x - 10, y, 20, 3, toned([140, 100, 62], p, .8)); for (let j = -1; j <= 1; j++) box(c, x + j * 8 - 1, y + 3, 2, 8, toned([90, 62, 40], p, .6)); }   // мостки
    walker(c, w * .59, base + 5, 17, [70, 100, 150], p, 0); walker(c, w * .91, base + 5, 16, [180, 80, 70], p, 0); oval(c, w * .61, base + 4, 4, 2, toned([236, 232, 224], p, .9));
    for (const [x, n] of [[w * .33, 0], [w * .71, 1]]) { line(c, toned([110, 80, 50], p, .7), 1, x, base + 6, x - 3, base - 26); line(c, toned([110, 80, 50], p, .7), 1, x + 24, base + 6, x + 27, base - 24); for (let i = 0; i < 9; i++) curve(c, toned([190, 180, 150], p, .8), 1, x - 3 + i * 3.4, base - 25 + (i % 2), x + i * 3.2, base - 8, x + 1 + i * 2.8, base + 4, .45); curve(c, toned([150, 130, 90], p, .8), 1, x - 3, base - 26, x + 12, base - 18 + n, x + 27, base - 24); }   // рыбацкие сети
  }, function (c, w, H, p, hz, t) {
    const base = hz + H * .014;
    buffalo(c, p, w * .06, base + 9, 17, 1, t); buffalo(c, p, w * .135, base + 11, 13, -1, t + 1); gull(c, p, w * .065, base - 8, 3, t * .4);
    for (let i = 0; i < 6; i++) { const x = ((t * .006 + .42 + i * .022) % 1.2 - .05) * w; duck(c, p, x, H * .632 + (i % 2) * 3 + sin(t * 2 + i), 3, 1); }
    for (const [q, y, s] of [[.62, .815, 1], [.3, .9, 1.4]]) { const x = ((-t * .007 * s + q + 2) % 1.4 - .15) * w, yy = H * y + sin(t + q * 9); for (let i = 0; i < 5; i++) box(c, x - 22 * s, yy + i * 1.6 * s, 44 * s, max(1, s), toned(i % 2 ? [196, 160, 90] : [140, 108, 60], p, .8)); walker(c, x - 6 * s, yy, 17 * s, [90, 120, 100], p, 0); poly(c, toned([190, 154, 86], p, .9), [x - 11 * s, yy - 14 * s, x - 6 * s, yy - 18 * s, x - s, yy - 14 * s]); line(c, toned([120, 90, 50], p, .8), 1, x - 4 * s, yy - 12 * s, x + 16 * s, yy + 8 * s); oval(c, x + 10 * s, yy - 3 * s, 5 * s, 4 * s, toned([170, 130, 70], p, .8)); box(c, x - 22 * s, yy + 9 * s, 44 * s, 1, [210, 235, 245], .25 * p.day + .1); }
    for (let i = 0; i < 8; i++) { const fx = w * (.22 + hash(i, 40) * .6), fy = H * (.7 + hash(i, 41) * .25), k = (t * .22 + hash(i, 42)) % 1; c.strokeStyle = css(mix(p.hor, [255, 255, 255], .4), (1 - k) * .4); c.lineWidth = 1; c.beginPath(); c.ellipse(fx, fy, 2 + k * 14, 1 + k * 4, 0, 0, TAU); c.stroke(); }
    const jx = w * .44, jk = (t * .16) % 1; if (jk < .16) { const a = jk / .16; oval(c, jx + a * 18, H * .77 - sin(a * Math.PI) * 14, 4, 1.6, toned([220, 230, 236], p, 1), 1, (a - .5) * 2); }
    for (let i = 0; i < 5; i++) { const x = w * (.06 + i * .22) + sin(t * 1.4 + i * 2) * 8, y = H * (.8 + (i % 3) * .03) + sin(t * 2.3 + i) * 5; if (p.day > .5) { box(c, x, y, 6, 1, [60, 190, 220]); box(c, x + 1, y - 2 + (floor(t * 10 + i) % 2) * 3, 4, 1, [225, 245, 255], .8); } }
  });

  // ------------------------------------------------------------------ Залив: стройка, воздух, набережная
  enrich(city, function (c, w, H, p, hz) {
    for (const [x, hh, d] of [[w * .045, .26, 1], [w * .94, .21, -1]]) { const top = hz - H * hh, col = toned([230, 176, 60], p, .8, .2); line(c, col, 2, x, hz, x, top); for (let y = top; y < hz; y += 7) { line(c, col, 1, x - 2, y, x + 2, y + 7, .8); line(c, col, 1, x + 2, y, x - 2, y + 7, .8); } line(c, col, 2, x - d * 16, top, x + d * 46, top); line(c, col, 1, x, top - 10, x + d * 46, top, .8); line(c, col, 1, x, top - 10, x - d * 16, top, .8); line(c, [60, 60, 70], 1, x + d * 36, top, x + d * 36, top + 26); box(c, x + d * 36 - 4, top + 26, 8, 4, toned([150, 90, 60], p, .8)); box(c, x - d * 16 - 4, top, 8, 6, toned([120, 120, 130], p, .7)); box(c, x - 1, top - 12, 2, 2, [255, 70, 70], .4 + .6 * p.night); }
    const pr = H * .875, r = rng(64);
    for (let i = 0; i < 4; i++) { const x = w * (.2 + i * .2); box(c, x - 13, pr - 8, 26, 2, toned([150, 104, 64], p, .9)); box(c, x - 13, pr - 13, 26, 2, toned([150, 104, 64], p, .75)); for (const d of [-11, 10]) box(c, x + d, pr - 8, 2, 8, toned([50, 50, 60], p, .7)); }
    const kx = w * .42, ky = pr - 2;                                                                          // киоск с кокосами
    box(c, kx - 20, ky - 22, 40, 22, toned([220, 208, 180], p, .7)); box(c, kx - 16, ky - 18, 32, 9, p.night > .3 ? [255, 214, 130] : toned([90, 70, 60], p, .8)); for (let k = 0; k < 8; k++) poly(c, toned(k % 2 ? [240, 232, 214] : [50, 130, 110], p, .85), [kx - 24 + k * 6, ky - 27, kx - 18 + k * 6, ky - 27, kx - 18 + k * 6, ky - 21, kx - 24 + k * 6, ky - 19]); for (let k = 0; k < 7; k++) disc(c, kx - 14 + k * 4.6, ky - 9 - (k % 2) * 2, 2.6, toned([110, 140, 60], p, .8)); c.font = "700 9px sans-serif"; c.textAlign = "center"; c.fillStyle = css(toned([250, 240, 220], p, 1)); c.fillText("椰子", round(kx), round(ky - 30)); if (p.night > .3) glow(c, kx, ky - 14, 40, [255, 200, 110], .45 * p.night);
    for (let i = 0; i < 70; i++) { const x = r() * w; grass(c, p, x, pr - 17 + r() * 2, 4 + r() * 4, [70, 130, 66], 2600 + i, 0, 4); if (r() > .7) box(c, x, pr - 22, 2, 2, toned([236, 90, 120], p, 1)); }
  }, function (c, w, H, p, hz, t) {
    const hx = ((-t * .03 + .9) % 1.5 - .25) * w, hy = H * .25 + sin(t * 1.4) * 2;                            // вертолёт
    oval(c, hx, hy, 8, 4, toned([220, 70, 60], p, .9)); box(c, hx + 6, hy - 1, 12, 2, toned([220, 70, 60], p, .8)); box(c, hx + 17, hy - 4, 2, 6, [200, 200, 210]); box(c, hx - 14, hy - 6, 28, 1, [60, 60, 70], floor(t * 12) % 2 ? .9 : .35); box(c, hx - 5, hy - 2, 4, 3, [150, 210, 240]); if (floor(t * 2.4) % 2) box(c, hx - 2, hy + 4, 2, 2, [255, 60, 60]);
    for (const [q, y, dir, s] of [[.1, .735, 1, 11], [.75, .775, -1, 15]]) { const x = ((t * .02 * dir + q + 3) % 1.3 - .15) * w, yy = H * y + sin(t * 2 + q * 9); poly(c, toned([232, 236, 240], p, .9), [x - s, yy, x + s * 1.2 * dir, yy - 1, x + s * .7 * dir, yy + s * .35, x - s * .8, yy + s * .35]); walker(c, x - 2, yy, s * 1.3, [240, 140, 50], p, 0); for (let k = 1; k < 14; k++) box(c, x - dir * (s + k * 3), yy + s * .35 + (k % 2), 3, 1, [235, 245, 255], .4 * (1 - k / 14)); }
    for (let i = 0; i < 7; i++) gull(c, p, ((t * .012 + .15 + i * .05) % 1.3 - .1) * w, H * (.66 + (i % 3) * .012) + sin(t * 2 + i) * 4, 4, t * 5 + i);
    for (let i = 0; i < 46; i++) { const k = (t * .9 + i / 46) % 1, x = w * .9 + (hash(i, 50) - .5) * 26 * k, y = H * .7 - sin(k * Math.PI) * (20 + hash(i, 51) * 26); box(c, x, y, 1, 2, p.night > .4 ? mix([110, 230, 255], [255, 130, 220], hash(i, 52)) : [235, 248, 255], .8); }   // фонтан
    if (p.night > .6) { const phase = floor(t / 7) % 2; for (let i = 0; i < 90; i++) { let x, y; const a = i / 90 * TAU; if (phase) { x = w * .5 + 16 * pow(sin(a), 3) * 3.4; y = H * .2 - (13 * cos(a) - 5 * cos(2 * a) - 2 * cos(3 * a) - cos(4 * a)) * 3.4; } else { const arm = floor(i / 18), q = (i % 18) / 18, a0 = -Math.PI / 2 + arm * TAU * .4, a1 = a0 + TAU * .4; x = w * .5 + (cos(a0) * (1 - q) + cos(a1) * q) * 52; y = H * .2 + (sin(a0) * (1 - q) + sin(a1) * q) * 52; } const col = phase ? [255, 90, 140] : [255, 214, 80]; glow(c, x, y, 3.5, col, .6 * p.night); box(c, x, y, 1, 1, [255, 245, 220], p.night); } }   // шоу дронов
  });

  // ------------------------------------------------------------------ Риф: новые жители и затонувший корабль
  enrich(reef, function (c, w, H, p) {
    const amb = this.amb, r = rng(83), sx = w * .21, sy = H * .77;                                             // остов корабля
    c.save(); c.translate(sx, sy); c.rotate(-.16);
    poly(c, amb([84, 62, 46], .8, .42), [-58, 0, 66, -8, 52, 20, -38, 24]); for (let i = 0; i < 5; i++) line(c, amb([46, 34, 28], 1, .42), 1, -52 + i * 3, 5 + i * 4, 60 - i * 3, -2 + i * 4); for (let i = 0; i < 6; i++) disc(c, -34 + i * 16, 6 - i, 3, amb([20, 24, 30], 1, .3));
    for (const [mx, mh] of [[-20, 62], [24, 44]]) { line(c, amb([96, 72, 52], .9, .42), 3, mx, -2, mx + 6, -mh); line(c, amb([96, 72, 52], .9, .42), 2, mx - 10, -mh * .78, mx + 20, -mh * .72); poly(c, amb([150, 160, 146], .7, .5), [mx - 8, -mh * .76, mx + 16, -mh * .72, mx + 10, -mh * .45, mx + 2, -mh * .55, mx - 4, -mh * .4]); }
    c.restore();
    for (const [x, y, s] of [[.34, .9, 1], [.69, .885, .8]]) { const ax = w * x, ay = H * y; oval(c, ax, ay - 8 * s, 6 * s, 9 * s, amb([176, 108, 66], .9)); box(c, ax - 3 * s, ay - 21 * s, 6 * s, 6 * s, amb([158, 96, 58], .9)); box(c, ax - 4 * s, ay - 22 * s, 8 * s, 2 * s, amb([200, 134, 84], 1)); for (const d of [-1, 1]) curve(c, amb([150, 90, 56], 1), 1.5, ax + d * 3 * s, ay - 19 * s, ax + d * 9 * s, ay - 18 * s, ax + d * 5 * s, ay - 11 * s); line(c, amb([220, 190, 150], 1), 1, ax - 5 * s, ay - 8 * s, ax + 5 * s, ay - 8 * s); }   // амфоры
    for (let i = 0; i < 7; i++) { const x = w * (.14 + r() * .72), y = H * (.91 + r() * .07); for (let k = 0; k < 22; k++) { const a = -Math.PI * (k / 21); line(c, amb(k % 2 ? [66, 40, 86] : [30, 20, 46], 1), 1, x, y, x + cos(a) * (7 + r() * 4), y + sin(a) * (7 + r() * 4)); } disc(c, x, y - 1, 3, amb([96, 60, 120], 1)); }   // ежи
    for (const [x, y, col] of [[.3, .935, [230, 170, 70]], [.67, .975, [150, 100, 190]], [.9, .93, [220, 90, 80]]]) for (let k = 0; k < 4; k++) { const bx = w * x + k * 8 - 12, hh = 10 + r() * 16, by = H * y; box(c, bx - 3, by - hh, 6, hh, amb(col, .75)); box(c, bx - 3, by - hh, 2, hh, amb(col, 1.1)); oval(c, bx, by - hh, 3.4, 1.6, amb([40, 24, 40], 1)); }   // губки
  }, function (c, w, H, p, hz, t) {
    const amb = this.amb;
    const hx = ((t * .006 + .6) % 1.6 - .3) * w, hy = H * .52 + sin(t * .4) * 6, sc = amb([74, 108, 136], 1, .42);   // акула вдали
    c.beginPath(); c.moveTo(hx + 34, hy); c.quadraticCurveTo(hx + 10, hy - 10, hx - 26, hy - 2); c.lineTo(hx - 40, hy - 14 + sin(t * 3) * 2); c.lineTo(hx - 35, hy + 1); c.lineTo(hx - 40, hy + 10 + sin(t * 3) * 2); c.lineTo(hx - 25, hy + 3); c.quadraticCurveTo(hx + 8, hy + 10, hx + 34, hy); c.fillStyle = css(sc); c.fill(); poly(c, sc, [hx + 2, hy - 7, hx - 8, hy - 19, hx - 12, hy - 5]); poly(c, sc, [hx + 6, hy + 5, hx - 4, hy + 16, hx - 6, hy + 4]); box(c, hx + 24, hy - 3, 2, 2, amb([10, 14, 20], 1));
    const ax = w * .19, ay = H * .875;                                                                         // рыбы-клоуны в актинии
    for (let i = 0; i < 3; i++) { const a = t * (.7 + i * .2) + i * 2.1, x = ax + cos(a) * (16 + i * 7), y = ay - 22 - i * 7 + sin(a * 1.7) * 5, d = -sin(a) > 0 ? 1 : -1, s = 6 - i * .6; c.save(); c.translate(x, y); c.scale(d, 1); oval(c, 0, 0, s, s * .55, amb([246, 128, 40], 1)); poly(c, amb([246, 128, 40], .9), [-s * .8, 0, -s * 1.5, -s * .5, -s * 1.5, s * .5]); for (const k of [-.3, .3]) box(c, s * k, -s * .5, max(1, s * .22), s, amb([248, 244, 232], 1)); box(c, s * .6, -s * .2, 1, 1, [10, 10, 20]); c.restore(); }
    for (let i = 0; i < 3; i++) { const x = w * [.075, .88, .8][i] + sin(t * .7 + i) * 3, y = H * [.8, .79, .84][i] + sin(t * 1.1 + i * 2) * 4, col = amb([[240, 180, 60], [220, 100, 80], [200, 160, 90]][i], 1), d = i === 0 ? 1 : -1; curve(c, col, 3.4, x, y - 8, x - d * 5, y, x, y + 7); curve(c, col, 2, x, y + 7, x + d * 5, y + 13, x - d, y + 13); disc(c, x + d * 1.5, y - 10, 3, col); box(c, x + (d > 0 ? 3 : -8), y - 10, 5, 2, col); box(c, x + d * 2, y - 11, 1, 1, [10, 10, 20]); for (let k = 0; k < 4; k++) box(c, x - d * 4, y - 6 + k * 3, 2, 1, amb([255, 240, 200], 1)); }   // коньки
    const ox = w * .56 + sin(t * .25) * 14, oy = H * .935, oc = amb([190, 80, 100], .95);                       // осьминог
    for (let j = 0; j < 8; j++) { const d = (j - 3.5) / 3.5; c.strokeStyle = css(oc); c.lineWidth = 2.6; c.beginPath(); c.moveTo(ox + d * 6, oy); for (let k = 1; k <= 7; k++) c.lineTo(ox + d * (6 + k * 3.6) + sin(t * 2 + k * .8 + j) * 2.4, oy + k * 1.5 + sin(t * 1.6 + k + j) * 1.6); c.stroke(); }
    oval(c, ox, oy - 9, 10, 12, oc); for (const d of [-4, 4]) { disc(c, ox + d, oy - 5, 2.4, amb([250, 236, 220], 1)); box(c, ox + d, oy - 6, 1, 2, [14, 10, 24]); } for (let k = 0; k < 9; k++) box(c, ox - 7 + hash(k, 60) * 13, oy - 18 + hash(k, 61) * 9, 1, 1, amb([246, 160, 160], 1));
    const lx = ((-t * .006 + .75) % 1.3 - .15) * w, ly = H * .66 + sin(t * .9) * 5, lc = amb([214, 110, 70], .95);   // крылатка
    for (let k = -5; k <= 5; k++) { line(c, lc, 1, lx, ly, lx + k * 3.2, ly - 17 + abs(k) * 1.6 + sin(t * 2 + k) * 1.4, .9); line(c, amb([250, 236, 220], 1), 1, lx, ly, lx + k * 2.4 + 3, ly + 13 - abs(k) + sin(t * 2 + k) * 1.4, .8); } oval(c, lx, ly, 10, 5.5, lc); for (let k = 0; k < 4; k++) box(c, lx - 7 + k * 4, ly - 5, 1.6, 10, amb([250, 236, 220], 1)); box(c, lx - 8, ly - 2, 2, 2, [10, 10, 20]); poly(c, lc, [lx + 9, ly, lx + 17, ly - 6, lx + 17, ly + 6]);
  });

  // ------------------------------------------------------------------ Пляж Саньи
  const beach = {
    hz: .46, focus: .55,
    shore(x, H) { return H * .66 + sin(x * .011 + 1.2) * H * .026 + (fbm(x * .03, 5, 3) - .5) * 10; },
    still(c, w, H, p, hz) {
      sky(c, w, hz, p);
      ridge(c, w, hz, towers(91, 3, w * .55, hz, H * .1), p, { leafCol: [66, 108, 74], rockCol: [160, 148, 134], rock: .4, leaf: .4, far: .55, mist: .3 });
      ridge(c, w, hz, (x) => hz - max(0, 1 - pow(abs(x - w * .92) / (w * .24), 2)) * H * .058 - fbm(x * .07, 3, 4) * 6 + 2, p, { leafCol: [58, 104, 58], rockCol: [170, 156, 134], rock: .8, leaf: .8, far: .18, mist: .2 });
      const lx = w * .87, ly = hz - H * .052;                                                                  // маяк на мысу
      poly(c, toned([240, 236, 226], p, .95, .1), [lx - 6, ly, lx - 3.5, ly - 42, lx + 3.5, ly - 42, lx + 6, ly]); for (let i = 0; i < 3; i++) box(c, lx - 5 + i * .5, ly - 12 - i * 12, 10 - i, 5, toned([206, 58, 52], p, .9, .1)); box(c, lx - 5, ly - 44, 10, 2, toned([60, 60, 70], p, .8)); box(c, lx - 3, ly - 50, 6, 6, p.night > .3 ? [255, 240, 170] : toned([120, 170, 190], p, .9)); poly(c, toned([190, 54, 50], p, .9), [lx - 5, ly - 50, lx, ly - 57, lx + 5, ly - 50]);
      // море: от тёмной глубины к бирюзе, рябь в перспективе
      const deep = mix(p.sea,p.mid,.28), turq = mix(p.sea,[49,221,212],p.day*(.68-.54*p.dusk));
      const shoreline=profile(w,x=>this.shore(x,H));
      const wetSand=mix(toned([150,126,92],p,.6),p.mid,.42);
      raster(c, 0, hz, w, H * .72, (x, y, o) => {
        const sh = shoreline[x*SCALE]; if (y > sh) return false;
        const d = (y - hz) / (sh - hz), z = 1 / (d + .04);
        let col = mix(deep, turq, smooth(.25, .95, d));
        col = mix(col, p.hor, pow(1 - d, 3) * .6);
        const wave = fbm(x * .02 * z + 3, z * 4.2, 3);
        col = mix(col, mix(p.lit, p.hor, .4), smooth(.6, .78, wave) * .42 * (.4 + .6 * d));
        col = mul(col, 1 - smooth(.55, .3, wave) * .16);
        if (d > .55) col = mix(col, toned([150, 140, 96], p, .7), smooth(.6, .75, fbm(x * .03, y * .09, 3)) * .35 * d);   // камни под водой
        return put(o, col);
      });
      raster(c, 0, H * .6, w, H, (x, y, o) => {                                                                 // песок: мокрый и сухой
        const sh = shoreline[x*SCALE]; if (y <= sh) return false;
        const d = y - sh, wet = 1 - smooth(8, 34, d + (noise(x * .08, y * .08) - .5) * 14);
        const dune = fbm(x * .018, y * .05, 4), grain = noise(x * .9, y * .9) - .5, ripple = sin(y * .55 + fbm(x * .025, y * .04, 3) * 11);
        let col = toned([236, 208, 150], p, .66 + (dune - .5) * .55 + grain * .24 + ripple * .045);
        col = mix(col, wetSand, wet * .9);
        if (hash(x, y) > .992) col = mul(col, grain > 0 ? 1.3 : .7);
        return put(o, col);
      });
      const r = rng(92);
      for (let k = 0; k < 2; k++) for (let i = 0; i < 24; i++) { const q = i / 24, x = w * (.15 + k * .5) + q * w * (.3 - k * .5) + (i % 2) * 6, y = H * (.99 - q * .28) + k * 6; oval(c, x, y, 3.4 - q * 1.8, 2.2 - q, toned([160, 134, 96], p, .5), .75); box(c, x - 1, y - 3 + q, 2, 1, toned([246, 224, 172], p, .9), .8); }   // следы
      for (let i = 0; i < 46; i++) { const x = r() * w, y = H * (.74 + r() * .25), s = 2 + r() * 3; if (r() > .55) { for (let k = 0; k < 5; k++) line(c, toned(k % 2 ? [246, 220, 206] : [222, 150, 130], p, .95), 1, x, y, x + cos(-Math.PI + k / 4 * Math.PI) * s, y + sin(-Math.PI + k / 4 * Math.PI) * s); } else oval(c, x, y, s * .7, s * .45, toned([[176, 160, 150], [246, 236, 220], [130, 112, 100]][i % 3], p, .8)); }
      const tx = w * .16, ty = H * .725;                                                                        // спасательная вышка
      for (const d of [-14, 14]) line(c, toned([150, 104, 66], p, .7), 2.5, tx + d, ty, tx + d * .6, ty - 34); line(c, toned([150, 104, 66], p, .7), 1.5, tx - 13, ty - 4, tx + 9, ty - 28); line(c, toned([150, 104, 66], p, .7), 1.5, tx + 13, ty - 4, tx - 9, ty - 28);
      box(c, tx - 17, ty - 38, 34, 4, toned([180, 130, 84], p, .9)); box(c, tx - 13, ty - 60, 26, 22, toned([238, 230, 210], p, .8)); box(c, tx - 9, ty - 55, 18, 10, p.night > .3 ? [255, 214, 130] : toned([60, 100, 130], p, .8)); poly(c, toned([210, 70, 54], p, .85), [tx - 20, ty - 59, tx, ty - 72, tx + 20, ty - 59]); line(c, toned([80, 80, 90], p, .8), 1, tx + 12, ty - 66, tx + 12, ty - 86); for (let i = 0; i < 6; i++) line(c, toned([90, 60, 40], p, .7), 1, tx + 18 + i * .4, ty - i * 6.5, tx + 28 - i * 1.6, ty - i * 6.5); line(c, toned([90, 60, 40], p, .7), 1, tx + 18, ty, tx + 20, ty - 36);
      for (const [x, y, col] of [[.64, .755, [230, 92, 72]], [.86, .8, [64, 140, 190]], [.4, .79, [240, 186, 66]]]) { const ux = w * x, uy = H * y; oval(c, ux + 8, uy + 4, 30, 6, [20, 20, 40], .22); line(c, toned([130, 96, 62], p, .7), 2, ux, uy + 4, ux - 3, uy - 38); for (let k = 0; k < 8; k++) poly(c, toned(k % 2 ? [246, 238, 220] : col, p, k < 4 ? .95 : .72), [ux - 3, uy - 46, ux - 30 + k * 6.8, uy - 30 + sin(k / 7 * Math.PI) * -4, ux - 23.2 + k * 6.8, uy - 30 + sin((k + 1) / 7 * Math.PI) * -4]); box(c, ux + 6, uy - 4, 24, 3, toned([236, 230, 214], p, .9)); line(c, toned([236, 230, 214], p, .9), 3, ux + 8, uy - 3, ux + 2, uy - 13); for (const d of [8, 26]) box(c, ux + d, uy - 1, 2, 6, toned([120, 92, 64], p, .7)); box(c, ux - 26, uy + 2, 20, 8, toned(col, p, .85)); box(c, ux - 26, uy + 5, 20, 2, toned([250, 244, 230], p, .9)); }   // зонты и лежаки
      for (const [x, y, col, a] of [[.29, .735, [255, 120, 80], -.12], [.325, .737, [90, 200, 200], .1]]) { oval(c, w * x, H * y - 18, 4.5, 20, toned(col, p, .9), 1, a); line(c, toned([255, 250, 230], p, 1), 1, w * x + sin(a) * 18, H * y - 36, w * x - sin(a) * 18, H * y); }   // доски
      const cx = w * .62, cy = H * .9, sand = (k) => toned([230, 196, 134], p, k);                             // замок из песка
      oval(c, cx, cy + 2, 30, 6, [40, 30, 20], .25); for (const [dx, ww, hh] of [[-22, 12, 16], [10, 12, 16], [-8, 17, 26]]) { box(c, cx + dx, cy - hh, ww, hh, sand(.66)); box(c, cx + dx, cy - hh, ww * .3, hh, sand(.95)); for (let k = 0; k < ww; k += 4) box(c, cx + dx + k, cy - hh - 3, 2, 3, sand(.85)); box(c, cx + dx + ww / 2 - 1, cy - hh * .6, 2, 4, sand(.3)); } box(c, cx - 3, cy - 9, 7, 9, sand(.32)); line(c, toned([120, 90, 60], p, .8), 1, cx, cy - 29, cx, cy - 40); poly(c, toned([220, 60, 56], p, 1), [cx, cy - 40, cx + 9, cy - 37, cx, cy - 34]); box(c, cx + 34, cy - 7, 9, 8, toned([70, 150, 220], p, .9)); curve(c, toned([240, 240, 240], p, .9), 1, cx + 34, cy - 7, cx + 38, cy - 15, cx + 43, cy - 7); line(c, toned([230, 80, 60], p, .9), 2, cx + 46, cy, cx + 58, cy - 5);
      const nx = w * .4, ny = H * .7; for (const d of [0, 66]) line(c, toned([90, 70, 60], p, .7), 2, nx + d, ny + 18, nx + d, ny - 22); for (let y = ny - 21; y < ny - 6; y += 4) line(c, toned([230, 230, 230], p, .8), 1, nx, y, nx + 66, y, .6); for (let x = nx; x <= nx + 66; x += 5) line(c, toned([230, 230, 230], p, .8), 1, x, ny - 21, x, ny - 6, .5); box(c, nx, ny - 23, 66, 2, toned([250, 250, 250], p, .9));   // сетка
      for (const [x, y, n] of [[0, .86, 16], [w, .9, 18]]) for (let i = 0; i < n; i++) leafBig(c, p, x, H * y + r() * H * .1, 26 + r() * 30, (x ? Math.PI : 0) + (r() - .62) * 1.8, [52, 118, 66], .35 + r() * .6);
      for (let i = 0; i < 70; i++) grass(c, p, r() > .5 ? r() * w * .12 : w * (.88 + r() * .12), H * (.78 + r() * .22), 9 + r() * 12, [130, 150, 76], 3000 + i);
    },
    move(c, w, H, p, hz, t) {
      const sx = ((t * .004 + .3) % 1.3 - .15) * w;                                                             // корабли у горизонта
      box(c, sx - 16, hz + 1, 34, 4, toned([120, 60, 60], p, .7, .35)); for (let i = 0; i < 6; i++) box(c, sx - 12 + i * 4.4, hz - 2, 4, 3, toned([[190, 90, 70], [70, 120, 160], [200, 170, 90]][i % 3], p, .8, .35)); box(c, sx + 13, hz - 7, 4, 8, toned([230, 230, 235], p, .9, .3));
      for (const [q, y, s, col] of [[.55, .515, 1, [250, 246, 236]], [.12, .56, 1.6, [232, 96, 66]]]) { const x = ((-t * .006 * s + q + 2) % 1.3 - .15) * w, yy = H * y + sin(t * 1.5 + q * 9); poly(c, toned([110, 70, 50], p, .7), [x - 11 * s, yy, x + 13 * s, yy - s, x + 8 * s, yy + 4 * s, x - 8 * s, yy + 4 * s]); line(c, toned([90, 70, 60], p, .8), 1, x, yy, x, yy - 25 * s); poly(c, toned(col, p, .95), [x + 1, yy - 24 * s, x + 13 * s, yy - 4 * s, x + 1, yy - 3 * s]); poly(c, toned([236, 232, 224], p, .8), [x - 1, yy - 20 * s, x - 9 * s, yy - 4 * s, x - 1, yy - 3 * s]); for (let k = 0; k < 7; k++) box(c, x - 8 * s + k * 2.6 * s, yy + 6 * s + (k % 3) * 2, 4, 1, toned(col, p, .8), .35); }
      for (let i = 0; i < 130; i++) { const v = pow(hash(i, 70), 1.3), y = hz + 2 + v * (H * .64 - hz), x = (hash(i, 71) * w + t * (1 + v * 3)) % w, a = sin(t * 2 + i); if (a > .5) box(c, x, y, 1 + v * 7, 1, mix(p.lit, [255, 255, 255], .5), (a - .5) * 1.2); }
      for (let n = 0; n < 4; n++) { const k = (t * .11 + n / 4) % 1;                                              // накаты и пена
        for (let x = 0; x < w; x += 3) { const sh = this.shore(x, H), y = sh - (1 - k) * H * .09 + sin(x * .05 + n * 3 + t) * 3; if (noise(x * .09 + n * 7, t * .6) > .34) box(c, x, y, 3, 1 + k * 2.4, [238, 250, 255], (.18 + .62 * k) * (.35 + .65 * p.day) * (k > .9 ? (1 - k) * 10 : 1)); } }
      const run = 4 + sin(t * .8) * 6;
      for (let x = 0; x < w; x += 2) { const sh = this.shore(x, H) + run + noise(x * .08, t * .7) * 5; box(c, x, sh - 4, 2, 4, [230, 250, 252], .28 + .4 * p.day); box(c, x, sh, 2, 2, [255, 255, 255], (.35 + .55 * noise(x * .3, t * 2)) * (.4 + .6 * p.day)); if (p.night > .5 && hash(x, floor(t * 3)) > .7) { box(c, x, sh - 2, 2, 2, [90, 240, 255], p.night); glow(c, x, sh - 1, 5, [70, 220, 255], .4 * p.night); } }
      for (let i = 0; i < 3; i++) { const k = ((t * (i % 2 ? .012 : -.009) + .2 + i * .33) % 1.2 + 1.2) % 1.2 - .1; walker(c, k * w, H * (.705 + i * .02), 24 + i * 2, [[230, 90, 80], [70, 150, 200], [240, 200, 80]][i], p, sin(t * 5 + i)); }
      walker(c, w * .47, H * .742, 30, [80, 180, 150], p, sin(t * 3) * .3); walker(c, w * .56, H * .742, 28, [240, 140, 60], p, 0); const ball = (t * .55) % 2, bk = ball < 1 ? ball : 2 - ball; disc(c, w * (.48 + bk * .07), H * .7 - sin(bk * Math.PI) * 38, 3.4, toned([250, 250, 250], p, 1)); box(c, w * (.48 + bk * .07) - 3, H * .7 - sin(bk * Math.PI) * 38, 6, 1, [230, 80, 60]);
      const kx = w * .66 + sin(t * .6) * 16, ky = H * .24 + sin(t * 1.1) * 8; curve(c, [240, 240, 245], 1, w * .72, H * .705, w * .73, H * .45, kx, ky + 12, .55); walker(c, w * .72, H * .72, 25, [150, 90, 190], p, 0);   // воздушный змей
      poly(c, toned([240, 80, 70], p, 1), [kx, ky - 13, kx + 10, ky, kx, ky]); poly(c, toned([250, 200, 70], p, 1), [kx, ky - 13, kx - 10, ky, kx, ky]); poly(c, toned([70, 170, 210], p, 1), [kx - 10, ky, kx, ky + 13, kx, ky]); poly(c, toned([110, 200, 130], p, 1), [kx + 10, ky, kx, ky + 13, kx, ky]); for (let k = 1; k < 8; k++) box(c, kx + sin(t * 4 + k) * 3, ky + 13 + k * 4, 3, 2, k % 2 ? [240, 80, 70] : [250, 200, 70]);
      for (let i = 0; i < 6; i++) gull(c, p, ((t * .014 + .1 + i * .11) % 1.3 - .1) * w, H * (.3 + (i % 3) * .035) + sin(t * 1.5 + i * 2) * 6, 5 + i % 3, t * 4 + i * 1.3);
      for (let i = 0; i < 4; i++) { const x = ((t * (i % 2 ? .008 : -.011) + i * .27) % 1.1 + 1.1) % 1.1 * w, y = H * (.8 + i * .045), k = toned([220, 90, 60], p, .9); box(c, x - 3, y, 7, 3, k); box(c, x - 5, y - 2, 2, 2, k); box(c, x + 4, y - 2, 2, 2, k); for (let j = 0; j < 3; j++) { box(c, x - 5 - j, y + 2 + j + (floor(t * 8 + j + i) % 2), 2, 1, k); box(c, x + 4 + j, y + 2 + j + (floor(t * 8 + j + i + 1) % 2), 2, 1, k); } }
      palm(c, p, w * .05, H * .95, H * .34, 30, t, 1.5); palm(c, p, w * .12, H * .99, H * .22, 14, t, 1.1); palm(c, p, w * .97, H * .93, H * .39, -40, t, 1.6); palm(c, p, w * .9, H * .7, H * .13, -10, t, .7, .1);
      if (p.night > .4) { const fx = w * .34, fy = H * .84; glow(c, fx, fy - 8, 70, [255, 140, 50], .65 * p.night); for (let i = 0; i < 4; i++) line(c, [70, 40, 24], 3, fx - 11 + i * 3, fy + 2, fx + 11 - i * 3, fy - 4); for (let i = 0; i < 24; i++) { const k = (t * 1.3 + hash(i, 72)) % 1, x = fx + (hash(i, 73) - .5) * 16 * (1 - k) + sin(t * 8 + i) * 2; box(c, x, fy - 3 - k * 24, 3 * (1 - k) + 1, 4 * (1 - k) + 1, mix([255, 240, 130], [240, 60, 20], k), p.night); } for (let i = 0; i < 9; i++) { const k = (t * .4 + i / 9) % 1; box(c, fx + sin(i * 9 + k * 6) * 10, fy - 26 - k * 46, 1, 1, [255, 180, 80], (1 - k) * p.night); }
          walker(c, fx - 24, fy + 6, 24, [200, 90, 80], p, 0); walker(c, fx + 26, fy + 4, 23, [80, 120, 180], p, 0);
          for (let i = 0; i < 22; i++) { const q = i / 21, x = w * .08 + q * w * .4, y = H * .66 + sin(q * Math.PI) * 16; glow(c, x, y, 6, [[255, 220, 90], [255, 110, 130], [100, 220, 255]][i % 3], .7 * p.night); box(c, x, y, 2, 2, [255, 244, 200]); }
          const a = t * .5; c.save(); c.globalCompositeOperation = "lighter"; poly(c, [255, 236, 170], [w * .87, H * .398, w * .87 - w * .9, H * (.33 + .1 * sin(a)), w * .87 - w * .9, H * (.4 + .1 * sin(a))], .09 * p.night); c.restore(); glow(c, w * .87, H * .398, 18, [255, 240, 170], .9 * p.night); }
    },
  };

  // ------------------------------------------------------------------ Рисовые террасы
  const terraces = {
    hz: .36, focus: .52,
    cell(x, y, H, hz) {                                      // к какой ступени относится точка
      const v = max(0, y - hz - H * .04);
      const bend = sin(x * .016 + v * .006) * 3.1 + sin(x * .041 + 2 - v * .012) * 1.2 + (fbm(x * .012, y * .006, 3) - .5) * 6;
      const lv = pow(v + 30, .52) * 1.45 - 8 + bend * .42;
      return [floor(lv), lv - floor(lv)];
    },
    still(c, w, H, p, hz) {
      sky(c, w, hz + H * .05, p);
      const rock = [160, 150, 138];
      ridge(c, w, hz + H * .05, towers(55, 5, w, hz, H * .2), p, { leafCol: [72, 112, 80], rockCol: rock, rock: .4, leaf: .3, far: .72, mist: .3 });
      ridge(c, w, hz + H * .06, towers(29, 4, w, hz + H * .02, H * .14), p, { leafCol: [64, 108, 62], rockCol: rock, rock: .5, leaf: .6, far: .42, mist: .5 });
      const top = round(hz + H * .04);
      const fieldEdge=profile(w,x=>top + (fbm(x * .02, 9, 3) - .5) * 16);
      raster(c, 0, top - 8, w, H, (x, y, o) => {
        const edge = fieldEdge[x*SCALE]; if (y < edge) return false;
        const [n, q] = this.cell(x, y, H, hz), kind = hash(n, 90 + floor((x + n * 53) / (96 + hash(n, 1) * 90))), far = clamp(1 - (y - top) / (H * .3)) * .45;
        let col;
        if (q < .07) col = toned([170, 198, 100], p, .74 + (noise(x * .4, y * .4) - .5) * .4, far);        // травяная кромка
        else if (q < .26) col = toned([120, 88, 58], p, .5 - q * .9 + (fbm(x * .2, y * .25, 3) - .5) * .8, far);   // земляная стенка
        else if (kind > .52) {                                                                              // вода-зеркало
          const t = (q - .26) / .74;
          col = mix(mix(p.zen, p.mid, t), p.hor, .25 + .5 * (1 - t));
          col = mix(col, p.lit, smooth(.58, .75, fbm(x * .014 + n, y * .05, 4)) * .55);
          col = mix(col, toned([60, 90, 60], p, .5), t < .14 ? .65 : 0);
          col = mix(col, p.sun, Math.exp(-pow((x - p.sx) / 34, 2)) * (noise(x * .2, y * .9) > .52 ? .65 : .1));
          col = mix(col, p.hor, far);
          const rows = 4 + (y - top) * .02;
          if ((x + n * 7 + floor(y / rows) * 3) % round(rows * 1.9) === 0 && y % round(rows) < max(2, rows * .45)) col = toned([96, 160, 62], p, .8, far);   // рассада
        } else {
          const gold = kind < .14;
          const tuft = noise(x * .55, y * .22), rowk = sin((q * 9 + sin(x * .03 + n) * .6) * Math.PI);
          col = toned(gold ? [206, 176, 86] : kind < .34 ? [92, 156, 74] : [126, 176, 76], p, .68 - q * .22 + (tuft - .5) * .4 + rowk * .06 + (fbm(x * .02, y * .03, 3) - .5) * .42, far);
          if (hash(x, y) > .97) col = mul(col, 1.22);
        }
        return put(o, col);
      });
      const r = rng(57);
      const tree = (x, y, s, col, far) => { line(c, toned([96, 68, 48], p, .6, far), max(1, s * .14), x, y, x, y - s); foliage(c, x, y - s * 1.3, s * .8, s * .65, col, p, floor(x * 7 + y), far); };
      for (let i = 0; i < 80; i++) { const x = r() * w, y = top + 2 + (fbm(x * .02, 9, 3) - .5) * 16 + r() * 8; tree(x, y, 5 + r() * 6, [52, 100, 58], .3); }
      for (let i = 0; i < 10; i++) { const x = w * (.08 + i * .044) + (i % 2) * 5, y = top + H * .034 + (i % 3) * 7; house(c, x, y, 15 + (i % 3) * 4, 9 + (i % 2) * 4, p, 700 + i); }
      for (let i = 0; i < 26; i++) tree(w * (.03 + r() * .52), top + H * (.042 + r() * .02), 4 + r() * 5, r() > .8 ? [190, 110, 130] : [56, 110, 60], .1);
      for (let i = 0; i < 6; i++) house(c, w * (.66 + i * .052), H * .565 + (i % 3) * 8 - i * 3, 17 + (i % 2) * 6, 12 + (i % 3) * 3, p, 760 + i);
      let px = w * .52, py = top + 14;                                                                      // тропинка со ступенями
      for (let i = 0; i < 74; i++) { const k = i / 74, wd = 3 + k * 13; px = w * (.52 + sin(k * 7.2) * .11 * (.4 + k) - k * .06); py = top + 14 + pow(k, 1.35) * (H - top - 14); oval(c, px, py, wd, max(1.4, wd * .34), toned(i % 3 ? [168, 150, 124] : [130, 116, 100], p, .55 + hash(i, 3) * .5)); box(c, px - wd * .7, py - 1, wd * 1.4, 1, toned([210, 196, 168], p, .9), .8); }
      for (let i = 0; i < 9; i++) { const x = r() * w, y = H * (.52 + r() * .34); tree(x, y, 10 + (y - top) * .035, [66, 122, 60], 0); }
      const bx = w * .1, by = H * .735;                                                                     // дом крестьянина крупно
      house(c, bx - 6, by, 56, 36, p, 801); for (let i = 0; i < 5; i++) { box(c, bx + 1 + i * 9, by - 18, 2, 6, toned([236, 180, 60], p, 1)); } for (let i = 0; i < 26; i++) box(c, bx + 54 + (i % 6) * 2, by - 4 - floor(i / 6) * 3, 2, 2, toned([206, 170, 100], p, .7));
      for (let i = 0; i < 60; i++) { const sd = r() > .5, x = sd ? r() * w * .22 : w * (.78 + r() * .22), y = H * (.83 + r() * .17); grass(c, p, x, y, 10 + r() * 16, [120, 170, 70], 3200 + i, 0, 8); if (r() > .72) disc(c, x, y - 10, 2, toned([[240, 120, 150], [250, 220, 90], [240, 240, 250]][i % 3], p, 1)); }
      for (const [x, y, n] of [[w * .97, H * .9, 7], [w * .03, H * .93, 6]]) { line(c, toned([104, 128, 66], p, .7), 5, x, H, x, y - 30); for (let i = 0; i < n; i++) leafBig(c, p, x, y - 30, 40 + r() * 22, -Math.PI / 2 + (i / (n - 1) - .5) * 3.2, [72, 140, 66], .5 + r() * .5); }
    },
    move(c, w, H, p, hz, t) {
      const top = hz + H * .04;
      for (let k = 0; k < 2; k++) for (let i = 0; i < 26; i++) { const x = ((t * (.004 + k * .003) + i / 26) % 1.2 - .1) * w, y = top + k * H * .1 + sin(i * 2.3) * 8; glow(c, x, y, 18 + hash(i, k) * 16, mix(p.hor, [255, 255, 255], .5), .13); }
      for (let i = 0; i < 90; i++) { const x = hash(i, 74) * w, y = top + 30 + hash(i, 75) * (H * .9 - top), [n, q] = this.cell(x, y, H, hz); if (q > .35 && hash(n, 90 + floor((x + n * 53) / (96 + hash(n, 1) * 90))) > .52 && sin(t * 2 + i * 1.7) > .55) box(c, x, y, 2 + hash(i, 76) * 5, 1, mix(p.lit, [255, 255, 255], .6), .8); }
      for (let i = 0; i < 3; i++) for (let k = 0; k < 9; k++) { const a = (t * .12 + k / 9 + i * .4) % 1, x = w * [.16, .34, .12][i] + sin(a * 4 + i) * 5 + a * 14, y = [top + H * .02, top + H * .028, H * .735 - 50][i] - a * 44; glow(c, x, y, 4 + a * 11, mix([228, 232, 240], p.hor, .3), .22 * (1 - a)); }
      const farmer = (x, y, s, coat, bend) => { walker(c, x, y, s, coat, p, 0); poly(c, toned([214, 180, 100], p, .95), [x - s * .2, y - s * .88, x, y - s * 1.04 + bend, x + s * .2, y - s * .88]); box(c, x + s * .14, y - s * .42 + sin(t * 2 + x) * 3, 2, s * .42, toned([120, 90, 50], p, .8)); };
      for (const [x, y, s, col] of [[.6, .57, 20, [70, 110, 170]], [.67, .585, 19, [180, 76, 70]], [.3, .66, 27, [90, 130, 90]], [.78, .775, 36, [160, 110, 170]]]) farmer(w * x, H * y + sin(t * 1.5 + x * 9), s, col, 0);
      buffalo(c, p, w * (.42 + sin(t * .06) * .04), H * .69, 30, cos(t * .06) > 0 ? 1 : -1, t); walker(c, w * (.42 + sin(t * .06) * .04) - 26, H * .69, 26, [190, 150, 70], p, sin(t * 2) * .4);
      buffalo(c, p, w * .74, H * .505, 16, -1, t + 2);
      for (let i = 0; i < 9; i++) duck(c, p, w * (.56 + i * .034) + sin(t * .5 + i) * 6, H * (.835 + (i % 3) * .012), 4.4, i % 4 === 0 ? -1 : 1);
      const wx = w * .9, wy = H * .655, R = 24;                                                              // водяное колесо
      c.strokeStyle = css(toned([136, 94, 58], p, .8)); c.lineWidth = 3; c.beginPath(); c.arc(wx, wy, R, 0, TAU); c.stroke(); c.lineWidth = 1; c.beginPath(); c.arc(wx, wy, R * .7, 0, TAU); c.stroke();
      for (let i = 0; i < 12; i++) { const a = i / 12 * TAU + t * .5; line(c, toned([150, 106, 66], p, .8), 2, wx, wy, wx + cos(a) * R, wy + sin(a) * R); box(c, wx + cos(a) * R - 3, wy + sin(a) * R - 2, 6, 4, toned([180, 134, 84], p, .9)); if (sin(a) > 0 && cos(a) < .3) for (let k = 0; k < 4; k++) box(c, wx + cos(a) * R - 2 - k, wy + sin(a) * R + k * 4, 1, 3, [220, 244, 255], .6); }
      disc(c, wx, wy, 4, toned([90, 62, 40], p, .8)); box(c, wx - R - 6, wy + R - 2, R * 2 + 12, 4, toned([80, 150, 170], p, .8));
      for (let i = 0; i < 12; i++) gull(c, p, ((t * .01 + .05 + i * .032) % 1.3 - .1) * w, H * .2 + abs(i - 6) * 5 + sin(t + i) * 2, 4, t * 3.4 + i * .5);
      if (p.day > .4) for (let i = 0; i < 9; i++) { const x = hash(i, 77) * w + sin(t * .9 + i) * 18, y = H * (.74 + hash(i, 78) * .22) + sin(t * 1.7 + i * 2) * 9, f = abs(sin(t * 11 + i)), col = [[255, 200, 60], [255, 120, 160], [150, 200, 255]][i % 3]; oval(c, x - 2 * f, y, 2.4 * f + .4, 2, col); oval(c, x + 2 * f, y, 2.4 * f + .4, 2, col); box(c, x, y - 2, 1, 4, [40, 30, 30]); }
      if (p.night > .4) { for (let i = 0; i < 70; i++) { const x = hash(i, 79) * w + sin(t * .5 + i) * 10, y = top + 40 + hash(i, 80) * (H - top - 50) + cos(t * .7 + i) * 7, a = p.night * abs(sin(t * 1.3 + i)); glow(c, x, y, 5, [200, 255, 110], a * .6); box(c, x, y, 1, 1, [236, 255, 180], a); }
        for (let i = 0; i < 6; i++) { const x = w * (.14 + i * .15) + sin(t * .3 + i) * 7, y = H * .3 - ((t * .006 + hash(i, 81)) % 1) * H * .2; glow(c, x, y, 14, [255, 150, 60], .75 * p.night); oval(c, x, y, 3.4, 4.6, [255, 190, 90], p.night); } }
    },
  };

  // ------------------------------------------------------------------ Космодром Вэньчан
  const rocket = {
    hz: .62, focus: .55,
    still(c, w, H, p, hz) {
      sky(c, w, hz, p);
      raster(c, 0, hz - H * .045, w, hz, (x, y, o) => { const d = (y - (hz - H * .045)) / (H * .045); return put(o, mix(mix(toned([40, 118, 160], p, .75), p.hor, .55 * (1 - d)), p.lit, noise(x * .08, y * .9) > .66 ? .35 : 0)); });
      const grove = (y, s, far, seed, n) => { const r = rng(seed); for (let i = 0; i < n; i++) foliage(c, i * w / (n - 1) + r() * 8, y - r() * 5 * s, (6 + r() * 7) * s, (4 + r() * 5) * s, [46, 100, 58], p, seed * 50 + i, far); for (let i = 0; i < n * .5; i++) palm(c, p, r() * w, y + 2, (16 + r() * 16) * s, (r() - .5) * 10, 0, .36 * s, far); };
      const boundary=profile(w,x=>hz - 2 + (fbm(x * .05, 2, 3) - .5) * 5);
      raster(c, 0, hz - 2, w, H, (x, y, o) => {
        if (y < boundary[x*SCALE]) return false;
        const d = (y - hz) / (H - hz), patch = fbm(x * .018, y * .05, 4), leaf = noise(x * .5, y * .35) - .5, plot = hash(floor((x + y * .7) / 46), floor(y / 17));
        let col = toned(plot > .7 ? [150, 156, 76] : plot < .2 ? [128, 108, 74] : [74, 130, 62], p, .5 + (patch - .5) * .9 + leaf * .45, clamp(.3 - d));
        return put(o, col);
      });
      grove(hz - 3, .7, .4, 41, 60);
      const steel = (k, far = .08) => toned([176, 182, 196], p, k, far), red = (k) => toned([196, 72, 54], p, k, .06);
      const pad = hz + H * .012, rx = w * .56;
      poly(c, toned([168, 164, 160], p, .7, .08), [w * .06, pad + 4, w * .96, pad + 4, w * .99, pad + 17, w * .02, pad + 17]); box(c, w * .06, pad + 4, w * .9, 1, toned([222, 220, 214], p, .9));
      poly(c, toned([120, 120, 128], p, .65), [rx - 14, pad + 14, rx + 14, pad + 14, rx + 40, H * .77, rx - 40, H * .77]); for (const d of [-1, 1]) line(c, toned([70, 70, 80], p, .7), 1.5, rx + d * 5, pad + 14, rx + d * 15, H * .77);
      for (const [x, hh] of [[w * .33, .36], [w * .82, .38]]) { for (let y = pad - H * hh; y < pad; y += 9) { const ww = 2 + (y - (pad - H * hh)) * .032; line(c, steel(.8), 1, x - ww, y, x + ww, y + 9); line(c, steel(.8), 1, x + ww, y, x - ww, y + 9); line(c, steel(.55), 1, x - ww, y, x + ww, y); } line(c, steel(1), 1, x, pad - H * hh, x, pad - H * hh - 18); box(c, x - 1, pad - H * hh - 20, 3, 3, [255, 70, 70]); }   // молниеотводы
      const tx = rx - 30, th = H * .27;                                                                      // башня обслуживания
      for (let y = pad - th; y < pad; y += 8) { box(c, tx - 9, y, 2, 8, red(.95)); box(c, tx + 8, y, 2, 8, red(.7)); box(c, tx - 9, y, 19, 1, red(.85)); line(c, red(.75), 1, tx - 8, y, tx + 9, y + 8); line(c, red(.6), 1, tx + 9, y, tx - 8, y + 8); }
      for (let k = 1; k < 6; k++) { const y = pad - th + k * th / 6.4; box(c, tx + 8, y, 16, 3, red(.9)); box(c, tx + 8, y - 4, 16, 1, steel(.7)); }
      box(c, tx - 11, pad - th - 4, 24, 4, red(1)); line(c, steel(.9), 1, tx, pad - th - 4, tx, pad - th - 24);
      const ax = w * .12, ah = H * .15;                                                                      // сборочный корпус
      box(c, ax - 30, pad - ah, 60, ah, toned([214, 216, 220], p, .66, .12)); box(c, ax - 30, pad - ah, 14, ah, toned([232, 234, 238], p, .9, .12)); box(c, ax - 34, pad - ah - 5, 68, 5, toned([80, 100, 130], p, .8, .12)); for (let y = pad - ah + 8; y < pad - 6; y += 9) for (let x = ax - 12; x < ax + 26; x += 8) box(c, x, y, 4, 4, p.night > .3 && hash(x | 0, y | 0) > .4 ? [255, 224, 150] : toned([80, 110, 140], p, .8, .12)); box(c, ax - 8, pad - ah * .62, 16, ah * .62, toned([90, 96, 110], p, .7, .12)); c.font = "700 10px sans-serif"; c.textAlign = "center"; c.textBaseline = "middle"; c.fillStyle = css(toned([190, 40, 40], p, 1)); c.fillText("文昌", round(ax + 8), round(pad - ah - 12));
      for (let i = 0; i < 3; i++) { const x = w * .9 + i * 14 - 6, y = pad - 9; disc(c, x, y - 4, 8, toned([228, 232, 236], p, .7)); disc(c, x - 2, y - 6, 3.4, toned([255, 255, 255], p, 1)); box(c, x - 1, y + 3, 2, 8, steel(.7)); }   // топливные баки
      box(c, rx - 58, pad - 3, 116, 14, toned([150, 150, 156], p, .6)); box(c, rx - 58, pad - 3, 116, 2, toned([220, 220, 226], p, .9)); for (let i = 0; i < 9; i++) box(c, rx - 52 + i * 13, pad + 1, 6, 10, toned([60, 60, 70], p, .6));
      grove(hz + H * .045, 1, .14, 43, 46);
      grove(hz + H * .09, 1.4, .02, 47, 34);
      const road = hz + H * .13; box(c, 0, road, w, H * .036, toned([88, 88, 96], p, .7)); box(c, 0, road, w, 2, toned([200, 196, 180], p, .9)); for (let x = 6; x < w; x += 22) box(c, x, road + H * .017, 11, 2, toned([240, 236, 200], p, 1));
      grove(hz + H * .2, 1.7, 0, 53, 26);
      raster(c, 0, H * .84, w, H, (x, y, o) => { if (y < H * .856 + (fbm(x * .02, 4, 3) - .5) * 12) return false; return put(o, toned([104, 146, 66], p, .5 + (fbm(x * .06, y * .09, 4) - .5) * 1.1 + (noise(x * .8, y * .4) - .5) * .5)); });
      const r = rng(59); for (let i = 0; i < 240; i++) { const x = r() * w, y = H * (.86 + r() * .14); grass(c, p, x, y, 5 + r() * 8, [120, 170, 70], 3400 + i, 0, 4); if (r() > .88) box(c, x, y - 6, 2, 2, toned(r() > .5 ? [250, 220, 90] : [240, 240, 240], p, 1)); }
    },
    move(c, w, H, p, hz, t) {
      const pad = hz + H * .012, rx = w * .56, cycle = (t + 22) % 40;                                          // отсчёт → пуск → полёт
      const fire = smooth(27, 28.5, cycle), up = max(0, cycle - 29.5), lift = min(H * 1.1, up * up * 6.2), gone = cycle > 38.6;
      const ry = pad - 3 - lift, rh = H * .2;
      if (p.night > .3) for (const [x, a] of [[w * .3, -1.05], [w * .84, -2.1], [w * .2, -.9]]) { c.save(); c.globalCompositeOperation = "lighter"; poly(c, [150, 180, 220], [x, pad, x + cos(a - .05) * H * .34, pad + sin(a - .05) * H * .34, x + cos(a + .05) * H * .34, pad + sin(a + .05) * H * .34], .11 * p.night); c.restore(); }
      if (up > 0) for (let i = 0; i < 70; i++) { const q = i / 70, y = ry + 8 + q * max(0, pad - ry - 8); if (y > pad) continue; const age = q * min(1, up / 3); oval(c, rx + sin(i * 2.7 + t * .4) * age * 16 + age * age * 34, y, 4 + age * 15, 4 + age * 11, toned([236, 232, 228], p, .75 + hash(i, 82) * .4), .34 * (1 - age * .55) * (cycle > 37 ? max(0, (40 - cycle) / 3) : 1)); }
      if (!gone) {
        const body = (x, y, bw, bh, tip) => { box(c, x - bw / 2, y - bh, bw, bh, mix(toned([238,240,244],p,.78),[228,209,181],p.night*.68)); box(c, p.sx < w / 2 ? x - bw / 2 : x + bw * .14, y - bh, bw * .36, bh, toned([255, 255, 255], p, 1.05)); poly(c, toned([232, 236, 242], p, .9), [x - bw / 2, y - bh, x, y - bh - tip, x + bw / 2, y - bh]); box(c, x - bw * .35, y, bw * .7, 4, toned([70, 70, 80], p, .7)); };
        // Освещение корпуса от прожекторов стартового стола.
        if (p.night > .3) glow(c, rx, ry-rh*.45, 52, [255,192,123], .38*p.night);
        for (const d of [-9, 9]) body(rx + d, ry - 4, 7, rh * .42, 11);
        body(rx, ry - 4, 12, rh * .8, 26); box(c, rx - 6, ry - rh * .62, 12, 4, toned([200, 50, 46], p, .9)); box(c, rx - 6, ry - rh * .34, 12, 2, toned([60, 60, 80], p, .8));
        c.font = "700 8px sans-serif"; c.textAlign = "center"; c.textBaseline = "middle"; c.fillStyle = css(toned([196, 40, 40], p, 1)); [..."中国航天"].forEach((ch, i) => c.fillText(ch, round(rx), round(ry - rh * .56 + i * 9)));
      }
      if (fire > 0 && !gone) { for (const d of [-9, 0, 9]) { const L = (22 + up * 7 + sin(t * 31 + d) * 6) * fire * (d ? .7 : 1); poly(c, [255, 150, 40], [rx + d - 5, ry, rx + d + 5, ry, rx + d, ry + L], .9); poly(c, [255, 240, 160], [rx + d - 2.6, ry, rx + d + 2.6, ry, rx + d, ry + L * .6]); } glow(c, rx, ry + 8, 90, [255, 170, 70], .75 * fire); c.save(); c.globalCompositeOperation = "lighter"; oval(c, rx, pad, w * .55, H * .06, [255, 120, 40], .16 * fire * (1 - clamp(up / 7)) * (.4 + p.night)); c.restore(); }
      const steam = cycle < 27 ? .2 : clamp((cycle - 27) / 3) * clamp((40 - cycle) / 6);
      for (let i = 0; i < (cycle < 27 ? 8 : 90); i++) { const dir = i % 2 ? 1 : -1, sp = hash(i, 83), age = cycle < 27 ? (t * .25 + sp) % 1 : clamp((cycle - 27) / 8 - sp * .25); if (age <= 0) continue; const x = rx + dir * (8 + pow(age, .7) * w * .42 * (cycle < 27 ? .12 : .3 + sp)), y = pad - hash(i, 84) * 26 * age - age * 8 + 4; oval(c, x, y, 5 + age * 24 * (cycle < 27 ? .3 : 1), 4 + age * 17 * (cycle < 27 ? .3 : 1), toned([238, 234, 232], p, .7 + hash(i, 85) * .5), steam * (.75 - age * .35)); }
      const count = cycle > 19 && cycle < 29.5;                                                              // табло отсчёта
      const bx = w * .2, by = H * .715; line(c, toned([60, 60, 70], p, .7), 2, bx - 20, by + 14, bx - 20, by + 30); line(c, toned([60, 60, 70], p, .7), 2, bx + 20, by + 14, bx + 20, by + 30); box(c, bx - 34, by - 14, 68, 30, [16, 22, 36]); box(c, bx - 34, by - 14, 68, 2, toned([200, 200, 210], p, .9)); c.textAlign = "center"; c.textBaseline = "middle"; c.font = "700 9px sans-serif"; c.fillStyle = "rgb(150,220,255)"; c.fillText(count ? "倒计时" : up > 0 ? "发射成功" : "长征五号", bx, by - 6); c.font = "700 13px monospace"; c.fillStyle = count && cycle > 26 ? "rgb(255,110,90)" : "rgb(120,255,150)"; c.fillText(count ? "00:" + String(max(0, Math.ceil(29.5 - cycle))).padStart(2, "0") : up > 0 ? "加油!" : "准备中", bx, by + 7);
      const road = hz + H * .13; for (const [q, v, col, len] of [[.1, .03, [236, 180, 50], 46], [.55, .045, [70, 140, 200], 28], [.8, -.026, [224, 228, 234], 36]]) { const x = ((t * v + q + 4) % 1.4 - .2) * w, y = road + H * (v > 0 ? .032 : .016), d = v > 0 ? 1 : -1; box(c, x - len / 2, y - 14, len, 12, toned(col, p, .8)); box(c, x + d * len * .3 - 5, y - 19, 10, 6, toned(col, p, .95)); for (let k = -len / 2 + 4; k < len / 2 - 6; k += 8) box(c, x + k, y - 11, 5, 4, p.night > .4 ? [255, 228, 150] : toned([60, 100, 140], p, .9)); for (const wx of [-len * .34, len * .34]) disc(c, x + wx, y - 1, 3.4, [20, 18, 24]); if (p.night > .4) glow(c, x + d * len / 2, y - 7, 16, [255, 240, 180], .8); }
      const coats = [[220, 80, 70], [60, 130, 190], [240, 190, 70], [80, 160, 120], [150, 90, 180], [230, 230, 224], [60, 70, 100]];
      const cheer = up > 0 && !gone;
      for (let i = 0; i < 22; i++) { const x = w * (.02 + i * .046) + hash(i, 86) * 8, s = 30 + hash(i, 87) * 18 + (i % 3) * 5, y = H * (.9 + (i % 3) * .028) - (cheer ? abs(sin(t * 7 + i * 2)) * 4 : 0), coat = coats[i % 7]; walker(c, x, y, s, coat, p, 0); if (cheer) { for (const d of [-1, 1]) line(c, toned(coat, p, .9), 2, x + d * s * .13, y - s * .72, x + d * s * .26, y - s * (1.02 + sin(t * 8 + i) * .05)); } else if (i % 3 === 1) { box(c, x + s * .14, y - s * .98, s * .13, s * .2, [20, 22, 30]); box(c, x + s * .155, y - s * .95, s * .1, s * .14, [130, 200, 240]); } if (i % 6 === 2) { line(c, toned([120, 100, 80], p, .8), 1, x - s * .18, y - s * .6, x - s * .3, y - s * 1.3); poly(c, toned([216, 40, 40], p, 1), [x - s * .3, y - s * 1.3, x - s * .3 + 12, y - s * 1.27 + sin(t * 6 + i) * 2, x - s * .3, y - s * 1.14]); } }
      palm(c, p, w * .02, H * .99, H * .3, 20, t, 1.5); palm(c, p, w * .99, H * .98, H * .26, -26, t, 1.4);
      for (let i = 0; i < 5; i++) gull(c, p, ((t * .016 + i * .13) % 1.3 - .1) * w + (cheer ? i * 9 : 0), H * (.22 + i % 3 * .04) + sin(t + i) * 3 - (cheer ? up * 3 : 0), 4, t * (cheer ? 9 : 4) + i);
    },
  };

  // ------------------------------------------------------------------ Тропический лес Хайнаня
  const forest = {
    hz: .42, focus: .55,
    still(c, w, H, p, hz) {
      sky(c, w, hz, p);
      const rock = [150, 146, 132];
      ridge(c, w, H * .66, towers(66, 4, w, hz - H * .02, H * .2), p, { leafCol: [66, 112, 82], rockCol: rock, rock: .4, leaf: .3, far: .7, mist: .5 });
      ridge(c, w, H * .72, towers(14, 3, w, hz + H * .07, H * .13), p, { leafCol: [52, 100, 62], rockCol: rock, rock: .5, leaf: .8, far: .42, mist: .5 });
      // скала с водопадом
      const top = H * .36, base = H * .72, cx = w * .52;
      const cliff=profile(w,x=>top + (fbm(x * .03, 8, 3) - .5) * 26);
      raster(c, w * .22, top - 10, w * .82, base, (x, y, o) => {
        const k0 = (y - top) / (base - top), half = w * (.17 + k0 * .1) + (fbm(y * .03, 2, 4) - .5) * 40;
        if (abs(x - cx) > half || y < cliff[x*SCALE] + pow(abs(x - cx) / half, 3) * 24) return false;
        const strata = fbm(x * .03, y * .11, 4), crack = fbm(x * .16, y * .035, 4), moss = smooth(.52, .66, fbm(x * .045 + 3, y * .05, 4));
        let col = toned(mix([128, 116, 100], [64, 116, 52], moss), p, .5 + (strata - .5) * 1.3 + (crack - .5) * .8 + (noise(x * .5, y * .5) - .5) * .3 - smooth(.6, 1, abs(x - cx) / half) * .2);
        return put(o, mix(col, p.hor, smooth(.6, 1, k0) * .22));
      });
      const r = rng(68);
      for (let i = 0; i < 90; i++) { const s = r() > .5 ? 1 : -1, y = top + r() * (base - top) * .9; foliage(c, cx + s * (w * (.09 + (y - top) / (base - top) * .08) + r() * w * .12), y, 7 + r() * 11, 5 + r() * 7, [50, 104, 54], p, 3600 + i); }
      for (let i = 0; i < 26; i++) foliage(c, cx - w * .2 + r() * w * .4, top - 2 + r() * 8 + (i % 5) * 2, 8 + r() * 9, 6 + r() * 6, [56, 110, 56], p, 3700 + i);
      for (let i = 0; i < 40; i++) foliage(c, r() * w, H * (.68 + r() * .05), 14 + r() * 18, 10 + r() * 10, [40, 88, 50], p, 3800 + i);
      // озеро и камни
      const wl = H * .715;
      const poolEdge=profile(w,x=>H * .87 + (fbm(x * .025, 6, 3) - .5) * 18);
      raster(c, 0, wl, w, H * .9, (x, y, o) => { const d = (y - wl) / (H * .185); if (y > poolEdge[x*SCALE]) return false; let col = mix(toned([52, 160, 140], p, .75), toned([14, 70, 82], p, .7), clamp(d)); col = mix(col, p.hor, (1 - clamp(d)) * .3); col = mix(col, p.lit, noise(x * .05, y * .7) > .66 ? .22 : 0); return put(o, col); });
      const stone = (x, y, rx, ry, seed) => raster(c, x - rx - 3, y - ry - 3, x + rx + 3, y + ry, (px, py, o) => { const nx = (px - x) / rx, ny = (py - y) / ry, e = nx * nx + ny * ny + (noise(px * .16 + seed, py * .16) - .5) * .45; if (e > 1 || py > y + ry * .45) return false; const moss = ny < -.35 && noise(px * .12, py * .2 + seed) > .45; return put(o, toned(moss ? [86, 140, 62] : [138, 130, 118], p, .42 - ny * .5 + (p.sx < w / 2 ? -nx : nx) * .2 + (fbm(px * .13, py * .13 + seed, 4) - .5) * .9)); });
      for (let i = 0; i < 16; i++) stone(i < 8 ? r() * w * .32 : w * (.68 + r() * .32), H * (.73 + r() * .11), 9 + r() * 20, 7 + r() * 13, i * 9);
      stone(w * .36, H * .755, 15, 10, 70); stone(w * .66, H * .77, 19, 12, 71); stone(cx, H * .728, 34, 11, 72);
      raster(c, 0, H * .84, w, H, (x, y, o) => { if (y < poolEdge[x*SCALE]) return false; const root = abs(fbm(x * .03, y * .09, 3) - .5) < .02; return put(o, toned(root ? [130, 96, 60] : [76, 70, 44], p, .45 + (fbm(x * .08, y * .1, 4) - .5) * 1.2 + (noise(x * .7, y * .7) - .5) * .5)); });
      // стволы великанов и подлесок
      const trunk = (x0, wd, lean, seed) => { raster(c, x0 - wd * 2.4, 0, x0 + wd * 2.4 + abs(lean), H, (x, y, o) => { const k = y / H, mx = x0 + lean * (1 - k), half = wd * (.55 + .2 * k) + pow(smooth(.82, 1, k), 2) * wd * 1.3; const u = (x - mx) / half; if (abs(u) > 1) return false; const bark = fbm(x * .22 + seed, y * .028, 4), moss = smooth(.55, .68, fbm(x * .05 + seed, y * .04, 4)); return put(o, toned(mix([104, 80, 62], [72, 118, 52], moss), p, .36 + (bark - .5) * 1.5 + (p.sx < w / 2 ? -u : u) * .24 - abs(u) * .12)); }); };
      trunk(w * .045, 17, 12, 1); trunk(w * .955, 22, -16, 2); trunk(w * .16, 6, 8, 3); trunk(w * .85, 7, -6, 4);
      for (let i = 0; i < 90; i++) foliage(c, r() * w, r() * H * .09 + (i % 7) * 3, 14 + r() * 20, 9 + r() * 12, [38 + (i % 3) * 10, 92 + (i % 4) * 9, 48], p, 3900 + i);
      for (let i = 0; i < 70; i++) { const s = r() > .5; foliage(c, s ? r() * w * .14 : w * (.86 + r() * .14), H * (.08 + r() * .5), 9 + r() * 15, 7 + r() * 10, [46, 102, 52], p, 4000 + i); }
      const fern = (x, y, len, a, k) => { const ex = x + cos(a) * len, ey = y + sin(a) * len + len * .35, mx = x + cos(a) * len * .55, my = y + sin(a) * len * .8; curve(c, toned([70, 130, 62], p, k), 1.4, x, y, mx, my, ex, ey); for (let i = 2; i < 16; i++) { const q = i / 16, px = (1 - q) * (1 - q) * x + 2 * q * (1 - q) * mx + q * q * ex, py = (1 - q) * (1 - q) * y + 2 * q * (1 - q) * my + q * q * ey, l = len * .17 * (1 - q * .7); line(c, toned([64, 134, 64], p, k + q * .2), 1.3, px, py, px + cos(a - 1.25) * l, py + sin(a - 1.25) * l + 2); line(c, toned([50, 112, 56], p, k), 1.3, px, py, px + cos(a + 1.25) * l, py + sin(a + 1.25) * l + 2); } };
      for (let i = 0; i < 34; i++) { const x = i < 17 ? r() * w * .3 : w * (.7 + r() * .3), y = H * (.84 + r() * .15); fern(x, y, 22 + r() * 30, -Math.PI * (.1 + r() * .8), .4 + r() * .6); }
      for (let i = 0; i < 34; i++) { const s = i % 2; leafBig(c, p, s ? w : 0, H * (.8 + r() * .2), 34 + r() * 34, (s ? Math.PI : 0) + (r() - .65) * 1.6, i % 5 ? [44, 110, 58] : [96, 140, 54], .3 + r() * .65); }
      for (let i = 0; i < 60; i++) { const x = r() > .5 ? r() * w * .28 : w * (.72 + r() * .28), y = H * (.8 + r() * .19), col = [[240, 110, 170], [250, 250, 244], [250, 190, 60], [200, 120, 240]][i % 4]; for (let k = 0; k < 5; k++) disc(c, x + cos(k * TAU / 5) * 2.6, y + sin(k * TAU / 5) * 2.6, 1.8, toned(col, p, .95)); box(c, x - 1, y - 1, 2, 2, [255, 230, 90]); }
      for (let i = 0; i < 9; i++) { const x = w * (.3 + r() * .4), y = H * (.9 + r() * .08); box(c, x - 1, y - 6, 2, 6, toned([226, 216, 190], p, .8)); oval(c, x, y - 6, 5, 3, toned([206, 84, 60], p, .85)); box(c, x - 2, y - 8, 1, 1, [250, 240, 220]); box(c, x + 2, y - 6, 1, 1, [250, 240, 220]); }
    },
    move(c, w, H, p, hz, t) {
      const top = H * .375, wl = H * .722, cx = w * .52;
      for (let i = 0; i < 560; i++) { const u = hash(i, 93) - .5, k = (t * (.55 + hash(i, 94) * .35) + hash(i, 95)) % 1, wd = 26 + k * 24, x = cx + u * wd + sin(k * 9 + i) * 1.4, y = top + pow(k, 1.5) * (wl - top), bright = hash(i, 96); box(c, x, y, bright > .7 ? 2 : 1, 4 + k * 9, mix(toned([170, 220, 232], p, 1), [255, 255, 255], bright * p.day * .7), .3 + .45 * bright); }
      for (let i = 0; i < 80; i++) { const a = (t * .6 + hash(i, 97)) % 1, d = (hash(i, 98) - .5) * 90; oval(c, cx + d * (.4 + a), wl - sin(a * Math.PI) * 22 * hash(i, 99), 2 + a * 5, 2 + a * 4, toned([232, 246, 250], p, 1), .32 * (1 - a)); }
      for (let i = 0; i < 7; i++) { const k = (t * .16 + i / 7) % 1; c.strokeStyle = css(toned([220, 244, 246], p, 1), (1 - k) * .55); c.lineWidth = 1; c.beginPath(); c.ellipse(cx, wl + 8 + k * 30, 30 + k * w * .42, 3 + k * 20, 0, 0, TAU); c.stroke(); }
      if (p.day > .4 && p.weather < 2) for (let i = 0; i < 6; i++) { c.strokeStyle = css([[255, 90, 90], [255, 170, 60], [255, 236, 90], [110, 220, 110], [90, 170, 255], [170, 110, 240]][i], .2 * p.day); c.lineWidth = 3; c.beginPath(); c.arc(cx + 30, wl + 4, 92 - i * 3, Math.PI * 1.06, Math.PI * 1.75); c.stroke(); }
      const by = H * .535, sag = 26, plank = (q) => [w * .04 + q * w * .92, by + sin(q * Math.PI) * sag + sin(t * 1.3 + q * 5) * sin(q * Math.PI) * 1.6];   // подвесной мост
      for (const off of [0, -20]) { c.strokeStyle = css(toned([140, 108, 72], p, .8)); c.lineWidth = off ? 1.4 : 2; c.beginPath(); for (let i = 0; i <= 40; i++) { const [x, y] = plank(i / 40); c[i ? "lineTo" : "moveTo"](x, y + off); } c.stroke(); }
      for (let i = 0; i <= 56; i++) { const [x, y] = plank(i / 56); box(c, x - 2.6, y, 5, 3, toned(i % 3 ? [176, 130, 82] : [146, 104, 64], p, .85)); if (i % 3 === 0) line(c, toned([150, 120, 84], p, .8), 1, x, y, x, y - 20); }
      for (let i = 0; i < 3; i++) { const q = ((t * (i === 2 ? -.014 : .018) + .2 + i * .12) % 1 + 1) % 1, [x, y] = plank(q); walker(c, x, y, 21 - i, [[232, 90, 70], [70, 150, 210], [244, 196, 70]][i], p, sin(t * 4 + i)); box(c, x - 6, y - 15, 4, 8, toned([80, 100, 70], p, .8)); }
      for (let i = 0; i < 9; i++) { const s = i % 2, x0 = s ? w * (.72 + hash(i, 100) * .26) : w * (.02 + hash(i, 100) * .26), L = H * (.14 + hash(i, 101) * .26), sw = sin(t * .7 + i) * 7; curve(c, toned([70, 108, 52], p, .7), 1.6, x0, 0, x0 + sw * .3, L * .6, x0 + sw, L); for (let k = 1; k < 14; k++) { const q = k / 14; oval(c, x0 + sw * q * q + (k % 2 ? 3 : -3), L * q, 3.2, 1.8, toned([66, 130, 60], p, .5 + hash(i, k) * .6), 1, k % 2 ? .5 : -.5); } }
      const gib = (x0, y0, L, ph, col) => { const a = sin(t * 1.5 + ph) * .75, x = x0 + sin(a) * L, y = y0 + cos(a) * L; curve(c, toned([92, 68, 46], p, .7), 1.6, x0 - 40, y0 - 10, x0, y0 + 6, x0 + 44, y0 - 8); const k = toned(col, p, .7); line(c, k, 2.6, x0, y0, x - 2, y - 7); oval(c, x, y, 5.4, 8, k, 1, -a * .5); disc(c, x, y - 11, 4.6, k); oval(c, x, y - 10.4, 2.8, 2.6, toned([214, 180, 146], p, .85)); box(c, x - 2, y - 11, 1, 1, [20, 14, 14]); box(c, x + 1, y - 11, 1, 1, [20, 14, 14]); line(c, k, 2.2, x + 3, y - 4, x + 12 - a * 4, y + 3); line(c, k, 2.2, x - 2, y + 6, x - 7 - a * 5, y + 16); line(c, k, 2.2, x + 2, y + 6, x + 6 - a * 5, y + 16); };   // хайнаньские гиббоны
      gib(w * .24, H * .17, 30, 0, [52, 40, 36]); gib(w * .76, H * .27, 24, 2.4, [196, 150, 90]);
      const hx = w * .11, hy = H * .395; curve(c, toned([92, 68, 46], p, .7), 4, 0, hy + 8, w * .1, hy + 14, w * .22, hy + 5); oval(c, hx, hy, 9, 7, toned([28, 26, 34], p, .9)); oval(c, hx - 2, hy + 2, 5, 4.6, toned([240, 236, 224], p, .9)); disc(c, hx + 7, hy - 8 + sin(t * .9) * 1.4, 5, toned([28, 26, 34], p, .9)); curve(c, toned([246, 196, 60], p, 1), 4, hx + 10, hy - 9, hx + 19, hy - 9, hx + 21, hy - 2); box(c, hx + 6, hy - 14, 9, 3, toned([236, 150, 50], p, 1)); box(c, hx + 8, hy - 9, 2, 2, [250, 244, 220]); line(c, toned([28, 26, 34], p, .9), 3, hx - 7, hy + 3, hx - 14, hy + 20);   // птица-носорог
      for (let i = 0; i < 10; i++) { const x = hash(i, 102) * w + sin(t * .8 + i) * 22, y = H * (.56 + hash(i, 103) * .4) + sin(t * 1.5 + i * 2) * 11, f = abs(sin(t * 10 + i)), col = [[90, 190, 255], [255, 210, 70], [255, 110, 170], [250, 250, 250]][i % 4]; oval(c, x - 3 * f, y - 1, 3.4 * f + .5, 3, col, p.day * .9 + .1); oval(c, x + 3 * f, y - 1, 3.4 * f + .5, 3, col, p.day * .9 + .1); box(c, x, y - 3, 1, 6, [30, 24, 26]); }
      for (let i = 0; i < 4; i++) duck(c, p, w * (.2 + i * .06) + sin(t * .3) * 24, H * (.81 + i % 2 * .012), 4, 1, [150, 110, 70]);
      for (let i = 0; i < 5; i++) { const x = ((t * .02 + i * .21) % 1.2 - .1) * w, y = H * (.14 + i % 3 * .03) + sin(t * 2 + i) * 4; gull(c, p, x, y, 4.5, t * 6 + i, [[230, 70, 60], [70, 170, 90], [240, 200, 60]][i % 3]); }
      for (let i = 0; i < 40; i++) { const x = (i * 29 % w + t * 4) % (w + 40) - 20, y = H * (.66 + hash(i, 104) * .07); glow(c, x, y, 16 + hash(i, 105) * 14, mix(p.hor, [255, 255, 255], .5), .09); }
      if (p.night > .4) { for (let i = 0; i < 100; i++) { const x = hash(i, 106) * w + sin(t * .5 + i) * 12, y = H * (.4 + hash(i, 107) * .58) + cos(t * .7 + i) * 8, a = p.night * abs(sin(t * 1.3 + i)); glow(c, x, y, 5, [190, 255, 110], a * .65); box(c, x, y, 1, 1, [236, 255, 180], a); }
        for (let i = 0; i < 14; i++) { const x = i < 7 ? hash(i, 108) * w * .26 : w * (.74 + hash(i, 108) * .26), y = H * (.88 + hash(i, 109) * .11); glow(c, x, y - 4, 13, [80, 255, 220], .55 * p.night); oval(c, x, y - 5, 4, 2.6, [130, 255, 230], p.night); box(c, x - 1, y - 4, 2, 5, [200, 255, 240], p.night); } }
    },
  };

  const SCENES = { market: street, karst, city, reef, beach, terraces, rocket, forest };
  // Ближние планы рисуются только при смене света, без случайного мерцания листьев.
  function canopy(c,w,h,p,scene) {
    const r=rng(p.seed*713), dark=mix(p.ink,[2,9,35],.24);
    const edge=mix(p.ridge,p.lit,.18*p.day);
    function blade(x,y,a,len,wide,col){
      c.save();c.translate(x,y);c.rotate(a);
      c.fillStyle=css(col);c.beginPath();c.moveTo(0,0);
      c.quadraticCurveTo(len*.46,-wide,len,len*.15);
      c.quadraticCurveTo(len*.38,wide,0,0);c.fill();
      line(c,edge,.6,0,0,len*.76,len*.05,.32);
      c.restore();
    }
    function frond(x,y,a,len){
      c.save();c.translate(x,y);c.rotate(a);c.scale(len/160,len/160);
      for(let k of [-1,1])for(let i=0;i<47;i++){
        const u=i/47,ax=u*157,ay=48*u*u-29*u;
        const l=(.14+pow(sin(u*3.14),.72))*(.66+r()*.48);
        const dx=14+24*u,dy=k*39*l+9;
        c.fillStyle=css(mix(dark,edge,r()*.26));
        c.beginPath();c.moveTo(ax,ay);
        c.quadraticCurveTo(ax+dx*.31,ay+dy*.64,ax+dx,ay+dy+6);
        c.quadraticCurveTo(ax+dx*.46+4,ay+dy*.4,ax+6,ay);c.fill();
      }
      c.beginPath();c.moveTo(-4,1);c.quadraticCurveTo(79,-15,158,19);
      c.quadraticCurveTo(80,-11,-4,6);c.fillStyle=css(dark);c.fill();c.restore();
    }
    for(let side=0;side<2;side++){
      c.save();c.translate(side?w:0,0);c.scale(side?-1:1,1);
      if(['city','beach','rocket'].includes(scene)){
        const size=(scene==='beach'?1:scene==='city'?.8:.62)*(side?.72:1);
        for(const a of [-.1,.25,.6,1.04,1.39])frond(-13,-15,a,(125+r()*47)*size);
      }else if(['karst','terraces','forest'].includes(scene)){
        const bamboo=scene==='karst', scale=(side?.68:1)*(scene==='forest'?.86:1);
        c.scale(scale,scale);
        for(let i=0;i<3;i++){
          let x=-12,y=10+i*14;
          for(let j=0;j<6;j++){
            const nx=x+14+r()*15,ny=y-11+i*6+r()*10;
            line(c,dark,4-j*.54,x,y,nx,ny);
            for(let k=0;k<6;k++){
              const a=(k%2?-.8:1.15)+r()-.52+i*.21;
              blade(nx,ny,a,14+r()*39,bamboo?4+r()*5:13+r()*11,mix(dark,edge,r()*.34));
            }
            x=nx;y=ny;
          }
        }
      }
      c.restore();
    }
  }
  // Детали ближнего плана. Привязаны к геометрии сцены и освещению.
  function finish(c,w,h,p,hz,scene){
    const r=rng(781+p.seed), gold=mix(p.lit,[255,197,98],.65);
    const dark=p.ink,lit=p.lamps;
    c.save();
    if(scene==='market'){
      // Цветные отражения вывесок в швах мокрой брусчатки.
      for(const side of [-1,1])for(let j=0;j<6;j++){
        const col=[gold,[255,99,67],[255,199,103],p.mid,[255,128,58],p.lit][j];
        for(let k=0;k<240;k++){
          const u=r(),x=w*.5+side*(32+u*118)*(.36+.19*j)+(r()-.5)*(6+31*u);
          const y=hz+(h-hz)*(.16+u*.84);
          box(c,x,y,1+r()*u*17,.5+r()*.5,col,r()*(.11+.42*lit)*(1-.64*u));
        }
      }
      for(let i=0;i<58;i++){
        const x=r()*w,y=h*(.68+.32*r());
        oval(c,x,y,1+r()*2,.65,i%3?gold:p.lowSky,.58,r()-.5);
      }
    }else if(scene==='city'){
      for(let i=0;i<195;i++){
        const x=r()*w,y=hz-3-r()*6;
        box(c,x,y,.55+r(),.55,i%4?gold:p.lowSky,.24+lit*.7);
        if(i%6===0)glow(c,x,y,3+r()*6,gold,lit*.68);
      }
    }else if(scene==='rocket'){
      const pad=hz+h*.012,tx=w*.56-30;
      for(let y=pad-h*.27;y<pad-6;y+=8){
        for(let x=-5;x<=4;x+=3)line(c,dark,.45,tx+x,y,tx+x,y+8,.85);
        for(let j=1;j<8;j+=2)line(c,p.lit,.45,tx-5,y+j,tx-2,y+j,.73);
        box(c,tx-8,y+1,16,.65,gold,.4+lit*.6);
        if(r()>.38)glow(c,tx+6,y,5,gold,lit*.84);
      }
      for(let i=0;i<32;i++){
        const x=w*.12-29+i*1.8;
        line(c,dark,.42,x,pad-h*.15,x,pad,.25);
      }
      for(let j=0;j<6;j++)for(let i=0;i<4;i++){
        const x=w*.12-7+i*8,y=pad-h*.15+6+j*13;
        box(c,x,y,5,4,p.ridge,.95);
        if(r()>.22)box(c,x,y,4,3,gold,lit);
        line(c,dark,.6,x+2,y,x+2,y+4);
      }
    }else if(scene==='reef'){
      // Два ряда загнутых карнизов и золотые подвески.
      const x=w*.51,y=h*.605-18;
      for(let k=0;k<2;k++){
        const b=y-k*18,a=94-k*31;
        for(const side of [-1,1]){
          const tip=x+side*a;
          c.beginPath();c.moveTo(x,b-22);c.quadraticCurveTo(x+side*a*.57,b+1,tip,b-14);
          c.quadraticCurveTo(x+side*a*.74,b+5,x,b);c.fillStyle=css(mix(p.ink,p.sea,.49));c.fill();
          for(let i=0;i<46;i++){
            const u=i/46,ax=x+side*a*u;
            line(c,p.mid,.64,ax,b-22+32*u-24*u*u,ax+side*2,b-14*u**4,.74);
            oval(c,ax,b-14*u**4,.72,.7,gold,.83);
          }
          curve(c,gold,.85,x,b,x+side*a*.78,b+3,tip,b-14);
          line(c,gold,.6,tip,b-14,tip,b+5);
          glow(c,tip,b+7,12,gold,.52);
          oval(c,tip,b+7,3,5,gold,.89);
          line(c,gold,.65,tip,b+11,tip,b+18);
        }
      }
      for(let i=0;i<15;i++){
        const u=i/15;
        for(const x of [w*.3+8,w*.72-9]){
          curve(c,gold,.6,x-8,y+26+u*h*.20,x,y+35+u*h*.20,x+8,y+24+u*h*.20,.52);
        }
      }
    }else if(scene==='forest'){
      for(let i=0;i<550;i++){
        const x=w*.52+(r()-.5)*78,y=h*.724-pow(r(),3)*23;
        oval(c,x,y,.3+r()*.84,.52,p.lit,.05+.52*r());
      }
    }else if(scene==='terraces'){
      for(let i=0;i<3200;i++){
        const x=w*r(),y=h*(.51+.49*r()),[n,q]=terraces.cell(x,y,h,hz);
        if(q>.075||abs(x-w*.49)<41||y<h*.62&&x>w*.64)continue;
        const len=(y/h-.47)*(6+r()*13);
        curve(c,i%3?gold:dark,.56,x,y,x-2,y-len*.63,x+sin(n)*3,y-len,.75);
      }
    }else if(scene==='beach'){
      for(let i=0;i<4800;i++){
        const x=w*r(),u=r(),y=hz+(beach.shore(x,h)-hz)*u;
        const z=abs(x-p.sx)/(5+u*95);
        box(c,x,y,.5+r()*u*8,.5,z<r()*.63?gold:p.mid,(.04+r()*.29)*(1-u*.4));
      }
    }
    c.restore();
  }

  function detail(c,w,h,p,hz,scene){
    const r=rng(p.seed), dusk=max(p.night,p.dusk), warm=[255,182,86];
    c.save();
    if(scene==='market'){
      // Пара шёлковых фонарей с деревянными ободками, рёбрами и кистями.
      for(const [x,y,s] of [[27,94,1],[w-21,57,.72]]){
        c.save();c.translate(x,y);c.scale(s,s);
        line(c,p.ink,3,0,-150,0,-35);
        glow(c,0,0,95,warm,.25+.56*dusk);
        for(let i=0;i<22;i++){
          const k=i/22;
          oval(c,0,0,32-k*28,38-k*34,mix([133,21,39],[255,190,71],pow(k,.55)),1);
        }
        for(let v=-3;v<=3;v++){
          c.beginPath();c.moveTo(v*4,-35);
          c.bezierCurveTo(v*12,-20,v*12,20,v*4,35);
          c.lineWidth=1;c.strokeStyle='rgba(119,26,30,.5)';c.stroke();
        }
        for(let d of [-1,1]){
          box(c,-14,35*d-4,28,8,[70,28,32]);
          box(c,-13,35*d,26,1,[255,183,87]);
        }
        line(c,[179,49,29],2,0,38,0,51);
        oval(c,0,49,4,4,warm);
        for(let i=-4;i<=4;i++)line(c,[195+i*7,51,28],1,0,51,i,71+r()*8);
        c.restore();
      }
      for(let j=0;j<530;j++){
        const q=r(),x=w*(.13+.74*r()),y=h*(.627+q*.36);
        const b=pow(abs(sin(x*.043+q*4)),8);
        box(c,x,y,2+q*r()*19,1,warm,(.09+.33*dusk+.25*p.weather)*b*(1-q));
      }
    }else if(scene==='reef'){
      // Текстура освещённой снизу поверхности, паутинка преломления.
      const light=[157,255,239];
      glow(c,w*.35,0,w*.7,light,.2+.42*p.day);
      for(let i=0;i<260;i++){
        let x=r()*w,y=pow(r(),2)*h*.26;
        c.strokeStyle=css(light,(.08+r()*.26)*(1-y/(h*.26)));
        c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(x+12,y-6,x+r()*39,y+3);c.stroke();
      }
      for(let side of [0,w])for(let k=0;k<23;k++){
        const base=side+(r()-.5)*70,top=h*(.58+r()*.35);
        const x=base+(side?-1:1)*r()*55;
        c.beginPath();c.moveTo(base,h);c.bezierCurveTo(x+9,h*.9,x-34,top+42,x,top);
        c.bezierCurveTo(x-18,top+45,x+24,h*.9,base+11,h);
        c.fillStyle=css(mix([3,17,55],[18,106,107],r()*.84),.92);c.fill();
      }
    }else if(scene==='forest'){
      const top=h*.36,wl=h*.722;
      for(let k=0;k<78;k++){
        const x=w*.52+(r()-.5)*31;
        line(c,[186,239,247],.4+r(),x,top+9,x+(r()-.5)*31,wl-6,.03+r()*.14);
      }
      glow(c,w*.52,wl,72,[178,255,245],.24+.18*p.day);
    }else if(scene==='terraces'){
      // Зеркала воды на склонах повторяют геометрию полей.
      for(let i=0;i<2600;i++){
        const x=r()*w,y=h*(.42+r()*.56),[n,q]=terraces.cell(x,y,h,hz);
        if(q<.3||hash(n,90+floor((x+n*53)/(96+hash(n,1)*90)))<=.52)continue;
        const a=clamp(1-abs(x-p.sx)/(14+(y-hz)*.2));
        box(c,x,y,1+r()*6,1,p.sun,(.08+.54*a)*r());
      }
    }else if(scene==='rocket'){
      // Натянутые тросы и огни молниеотводов.
      const pad=hz+h*.012;
      for(const [x,q] of [[w*.33,.36],[w*.82,.38]]){
        for(let k of [-1,1])line(c,p.ink,.65,x,pad-h*q+17,x+k*47,pad,.47);
        glow(c,x,pad-h*q,9,[255,69,43],.46+dusk*.4);
      }
    }else if(scene==='city'){
      for(let i=0;i<9;i++){
        const x=18+i*41;
        glow(c,x,hz-7,13,warm,.1+.6*dusk);
        box(c,x,hz-7,2,2,warm,.6+.4*dusk);
      }
    }else if(scene==='beach'){
      // Мелкая ракушечная крошка по линии отлива.
      for(let i=0;i<520;i++){
        const x=r()*w,y=beach.shore(x,h)+10+pow(r(),2)*36;
        box(c,x,y,r()*2,1,r()>.5?p.lit:p.ridge,.14+r()*.41);
      }
    }
    finish(c,w,h,p,hz,scene);
    canopy(c,w,h,p,scene);
    c.restore();
  }
  function shimmer(c,w,h,p,hz,t,scene){
    c.save();
    const r=rng(p.seed+21);
    if(scene==='reef'||scene==='forest'){
      const water=scene==='reef';
      c.globalCompositeOperation='lighter';
      for(let i=0;i<6;i++){
        const x=w*(.14+.65*r()+.035*sin(.18*t+i)),end=x+w*(water?-.34:.28);
        const g=c.createLinearGradient(0,0,0,h*.77);
        g.addColorStop(0,css([143,237,232],(.06+.11*p.day)*(.5+r()*.5)));
        g.addColorStop(1,'transparent');
        c.fillStyle=g;c.beginPath();c.moveTo(x,0);c.lineTo(x+3+r()*19,0);
        c.lineTo(end+56,h*.78);c.lineTo(end,h*.78);c.fill();
      }
      for(let i=0;i<49;i++){
        const x=r()*w+sin(t*.5+i)*9,y=((r()+10-t*.013)%1+1)%1*h;
        const a=.5+.5*sin(t*1.3+i);
        if(!water&&y<h*.39)continue;
        glow(c,x,y,3+r()*3,water?[66,212,249]:[219,244,88],a*.38);
        box(c,x,y,1,1,p.lit,a*.8);
      }
    }else if(scene==='beach'||scene==='city'||scene==='karst'){
      const start=hz+(scene==='karst'?h*.022:4),depth=h*(scene==='beach'?.16:scene==='city'?.21:.36);
      for(let i=0;i<195;i++){
        const u=r(),x=p.sx+(r()-.5)*(12+65*u)+4*sin(i+t*1.2);
        const y=start+depth*u, a=pow(.5+.5*cos(i+t*(1+r())),3);
        box(c,x,y,1+r()*(2+7*u),1,[255,250,214],a*(.82-p.weather*.36));
      }
    }
    c.restore();
  }

  const stills = new Map();
  const keyFor = (scene,hour,weather,H) => [scene,round(hour*6),weather,H].join("|");

  function build(scene,hour,weather,H,back) {
    const W=360, hz=round(H*SCENES[scene].hz);
    const p=light(round(hour*6)/6, weather, W, hz);
    p.seed=weatherSeed[scene];
    if(!back){
      back=surface();
      back.width=W*SCALE; back.height=H*SCALE;
      const g=back.getContext("2d",{willReadFrequently:true});
      g.scale(SCALE,SCALE);
      SCENES[scene].still(g,W,H,p,hz);
      detail(g,W,H,p,hz,scene);
    }
    return {back,p,hz,amb:scene==="reef"?reefLight(p):null};
  }

  function remember(key,e) {
    const prev=stills.get(key);
    if(prev && prev!==e) prev.back.close?.();
    stills.delete(key);
    stills.set(key,e);
    if(stills.size>(SCALE===1?8:2)){
      const oldest=stills.keys().next().value;
      stills.get(oldest).back.close?.();
      stills.delete(oldest);
    }
    return e;
  }

  // Только рабочий стол и студия запрашивают асинхронный кадр.
  // До его готовности остаётся прежний фон. Быстрые смены времени объединяем.
  let worker,active,next,timer;
  let enabled=SCALE===2 && source && typeof Worker==="function" && typeof OffscreenCanvas==="function";
  function stop(){
    clearTimeout(timer);
    worker?.terminate();
    worker=null;
  }
  function fail(){
    stop();
    enabled=false;
    const retry=next||active;
    next=active=null;
    retry?.refresh();
  }
  function start(job){
    clearTimeout(timer);
    active=job;
    try {
      if(!worker){
        worker=new Worker(source);
        worker.onerror=worker.onmessageerror=fail;
        worker.onmessage=({data})=>{
          clearTimeout(timer);
          const done=active;
          active=null;
          if(next){
            data.close();
            const pending=next;
            next=null;
            start(pending);
          }else{
            remember(done.key,build(...done.args,data));
            timer=setTimeout(stop,15000);
            done.refresh();
          }
        };
      }
      worker.postMessage(job.args);
      timer=setTimeout(fail,6000);
    }catch{fail();}
  }
  function still(scene,hour,weather,H,refresh){
    const key=keyFor(scene,hour,weather,H);
    const cached=stills.get(key);
    if(cached){
      if(refresh) next=null;
      return remember(key,cached);
    }
    const args=[scene,hour,weather,H];
    if(!enabled||!refresh) return remember(key,build(...args));
    if(!active) start({key,args,refresh});
    else if(active.key===key) next=null;
    else next={key,args,refresh};
    return null;
  }
  if(inWorker){
    self.onmessage=({data})=>{
      const bitmap=build(...data).back.transferToImageBitmap();
      self.postMessage(bitmap,[bitmap]);
    };
    return;
  }
  function make(canvas) {
    const ctx = canvas.getContext("2d"), low = document.createElement("canvas"), g = low.getContext("2d");
    return function draw(scene, hour, weather, t, refresh) {
      const s = SCENES[scene]; if (!s || !canvas.width || !canvas.height) return;
      const W = 360, ratio = canvas.height / canvas.width, H = round(W * max(1.7, min(2.2, ratio)));
      const e = still(scene,hour,weather,H,refresh);
      if(!e) return;
      const p=e.p;
      if (low.width !== W*SCALE || low.height !== H*SCALE) { low.width=W*SCALE; low.height=H*SCALE; g.scale(SCALE,SCALE); }
      s.src = e.back; s.amb = e.amb;
      g.clearRect(0, 0, W, H);
      g.drawImage(e.back,0,0,W,H);
      g.save();
      s.move(g, W, H, p, e.hz, t);
      s.src = null;
      shimmer(g,W,H,p,e.hz,t,scene);
      if (p.wet && scene!=="reef") { const r = rng(8); for (let i = 0; i < 260; i++) { const x = r() * W * 1.2, y = ((r() + t * (1 + r() * .6)) % 1) * H, l = 6 + r() * 9; line(g, [205, 228, 250], 1, x, y, x - l * .24, y + l, .18 + r() * .25); } }
      g.restore();
      ctx.imageSmoothingEnabled = true;
      const sh = min(H, round(W * ratio)), sy = round(max(0, min(H - sh, H * s.focus - sh / 2)));
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(low, 0, sy*SCALE, W*SCALE, sh*SCALE, 0, 0, canvas.width, canvas.height);
    };
  }
  return make;
  }
  // Миниатюры не вытесняют полноразмерный фон из кэша.
  if(inWorker){ renderer(2); return; }
  const full=renderer(2),preview=renderer(1);
  function make(canvas){
    let small,large;
    return (...args)=>canvas.width<300 ? (small ||= preview(canvas))(...args) : (large ||= full(canvas))(...args);
  }
  // Имена сцен живут внутри renderer(), поэтому has() сверяется с этим списком.
  const list = [["market", "Ночной квартал", "夜街"], ["karst", "Река Лицзян", "漓江"], ["city", "Огни залива", "海湾灯火"], ["reef", "Дворец дракона", "龙宫"], ["beach", "Пляж Саньи", "三亚湾"], ["terraces", "Рисовые террасы", "梯田"], ["rocket", "Космодром Вэньчан", "文昌"], ["forest", "Тропический лес", "雨林"]];
  window.LiveWalls = { make, list, has: (code) => list.some(([scene]) => String(code) === "wp_live_" + scene) };
}());
