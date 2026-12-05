// Tiny isometric SVG toolkit. World axes: x runs down-right, y runs down-left, z is up.
// Emit boxes back-to-front (ascending x+y, then z) for correct overlap.
window.Iso = (() => {
  const C = Math.cos(Math.PI / 6);
  let U = 40, b;
  const reset = (u = 40) => { U = u; b = [1e9, 1e9, -1e9, -1e9]; };
  const grow = (X, Y) => { if (X < b[0]) b[0] = X; if (Y < b[1]) b[1] = Y; if (X > b[2]) b[2] = X; if (Y > b[3]) b[3] = Y; };
  const P = (x, y, z = 0) => { const X = (x - y) * C * U, Y = ((x + y) * 0.5 - z) * U; grow(X, Y); return [X, Y]; };
  const f = v => v.toFixed(1);
  const pts = a => a.map(p => P(...p).map(f).join(',')).join(' ');
  const poly = (a, cls, attr = '') => `<polygon class="${cls}" points="${pts(a)}" ${attr}/>`;
  const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;');

  // box at (x,y,z) with size w (x), d (y), h (z). opts: cls, id, extra (svg appended inside group)
  function box(x, y, z, w, d, h, o = {}) {
    return `<g class="box ${o.cls || ''}" ${o.id != null ? `data-id="${o.id}"` : ''}>` +
      poly([[x, y + d, z], [x + w, y + d, z], [x + w, y + d, z + h], [x, y + d, z + h]], 'fl') +
      poly([[x + w, y, z], [x + w, y + d, z], [x + w, y + d, z + h], [x + w, y, z + h]], 'fr') +
      poly([[x, y, z + h], [x + w, y, z + h], [x + w, y + d, z + h], [x, y + d, z + h]], 'ft') +
      (o.extra || '') + `</g>`;
  }
  // text painted on the front-left face (plane y = const), reading along x
  const textL = (x, y, z, s, cls = '', size = 13) => { const [X, Y] = P(x, y, z);
    return `<text class="ftxt ${cls}" font-size="${size}" text-anchor="middle" dominant-baseline="central" transform="matrix(${C},0.5,0,1,${f(X)},${f(Y)})">${esc(s)}</text>`; };
  // text on the front-right face (plane x = const)
  const textR = (x, y, z, s, cls = '', size = 13) => { const [X, Y] = P(x, y, z);
    return `<text class="ftxt ${cls}" font-size="${size}" text-anchor="middle" dominant-baseline="central" transform="matrix(${C},-0.5,0,1,${f(X)},${f(Y)})">${esc(s)}</text>`; };
  // text lying on a top face
  const textT = (x, y, z, s, cls = '', size = 16) => { const [X, Y] = P(x, y, z);
    return `<text class="ftxt ${cls}" font-size="${size}" text-anchor="middle" dominant-baseline="central" transform="matrix(${C},0.5,${-C},0.5,${f(X)},${f(Y)})">${esc(s)}</text>`; };
  // flat screen-space label pill, optionally with a leader line down to the anchor point
  function pill(x, y, z, s, cls = '', lift = 0) {
    const [X, Y0] = P(x, y, z), Y = Y0 - lift, w = String(s).length * 8.2 + 22, h = 28;
    grow(X - w / 2, Y - h / 2); grow(X + w / 2, Y + h / 2);
    return `<g class="pill ${cls}">` + (lift ? `<line x1="${f(X)}" y1="${f(Y0)}" x2="${f(X)}" y2="${f(Y)}"/><circle cx="${f(X)}" cy="${f(Y0)}" r="3.5"/>` : '') +
      `<rect x="${f(X - w / 2)}" y="${f(Y - h / 2)}" width="${f(w)}" height="${h}" rx="7"/><text x="${f(X)}" y="${f(Y + 1)}" text-anchor="middle" dominant-baseline="central">${esc(s)}</text></g>`;
  }
  const line = (a, cls = '') => `<polyline class="${cls}" points="${pts(a)}"/>`;
  const halo = (x, y, z, r = 70) => { const [X, Y] = P(x, y, z); return `<circle class="halo" cx="${f(X)}" cy="${f(Y)}" r="${r}" fill="url(#glow)"/>`; };

  const defs = `<defs>
    <pattern id="hatch" patternUnits="userSpaceOnUse" width="7" height="7" patternTransform="rotate(45)"><rect width="7" height="7" class="h-bg"/><line x1="0" y1="0" x2="0" y2="7" class="h-ln"/></pattern>
    <pattern id="hatchOn" patternUnits="userSpaceOnUse" width="7" height="7" patternTransform="rotate(45)"><rect width="7" height="7" class="h-bg-on"/><line x1="0" y1="0" x2="0" y2="7" class="h-ln-on"/></pattern>
    <radialGradient id="glow"><stop offset="0" class="g0"/><stop offset="1" class="g1"/></radialGradient></defs>`;

  // wrap content in an <svg> sized to what was drawn (with a minimum frame so small scenes don't blow up)
  function svg(content, pad = 40, minW = 560, minH = 380) {
    let [x0, y0, x1, y1] = b; x0 -= pad; y0 -= pad; x1 += pad; y1 += pad;
    const w = Math.max(x1 - x0, minW), h = Math.max(y1 - y0, minH), cx = (x0 + x1) / 2, cy = (y0 + y1) / 2;
    return `<svg class="scene" viewBox="${f(cx - w / 2)} ${f(cy - h / 2)} ${f(w)} ${f(h)}" preserveAspectRatio="xMidYMid meet">${defs}${content}</svg>`;
  }
  return { reset, P, poly, box, textL, textR, textT, pill, line, halo, svg };
})();
