// Build ThreadPup infographic diagrams.
// Produces, for each diagram: .excalidraw (editable), .svg (vector), .png (raster @2x).
// One canonical element array per diagram feeds all three outputs + the live Excalidraw view.
import { Resvg } from '@resvg/resvg-js';
import fs from 'node:fs';

// ---------------------------------------------------------------- palette
// ThreadPup BRAND palette (see references/color-palette.md):
//   primary  #1B4A82 deep blue   · accent #F2C34F gold · secondary #9FCBE8 sky · bg #F4E8DA cream
// Method B "Color Palette Customization": diagrams use the client brand colors, not generic defaults.
const CREAM = '#F4E8DA';   // background  (brand)
const NAVY  = '#1B4A82';   // primary ink — titles, text, outlines, badges (brand primary)
const CORAL = '#F2C34F';   // accent — title rules + emphasis paths (brand accent: gold)
const GREY  = '#5A7BA0';   // muted brand-blue for secondary/descriptor text
const ARROW = '#3E6FA8';   // mid brand-blue for connector arrows

// Functional color coding, derived entirely from the brand palette
// (two brand blues + two brand golds) with deep-blue ink throughout.
const C = {
  blue:   { fill: '#9FCBE8', stroke: '#1B4A82', text: '#123257' }, // customer-facing (brand secondary, sky)
  green:  { fill: '#6FA8D6', stroke: '#1B4A82', text: '#0C2742' }, // backend / data  (deeper brand blue)
  orange: { fill: '#F2C34F', stroke: '#B5841A', text: '#6E4304' }, // third-party API (brand accent, gold)
  purple: { fill: '#F7DD93', stroke: '#B5841A', text: '#6E4304' }, // CI / awareness  (pale brand gold)
};

// ---------------------------------------------------------------- helpers
const estW = (t, fs) =>
  String(t).split('\n').reduce((m, l) => Math.max(m, l.length), 0) * fs * 0.52;

// centered (or left-anchored) standalone text
function ctext(id, cx, cy, text, fs, color, weight = '600', anchor = 'middle') {
  const w = estW(text, fs);
  return {
    type: 'text', id,
    x: anchor === 'middle' ? cx - w / 2 : cx,
    y: cy - fs * 0.5,
    width: w, height: fs * 1.2 * String(text).split('\n').length,
    text, fontSize: fs, strokeColor: color,
    _cx: cx, _cy: cy, _anchor: anchor, _weight: weight,
  };
}

function rect(id, x, y, w, h, c, opts = {}) {
  return {
    type: 'rectangle', id, x, y, width: w, height: h,
    backgroundColor: opts.fill ?? c.fill, fillStyle: 'solid',
    strokeColor: opts.stroke ?? c.stroke, strokeWidth: opts.sw ?? 2,
    roundness: { type: 3 }, opacity: opts.opacity ?? 100,
  };
}

// a labeled node: colored rounded rect + bold name + small descriptor
function node(id, x, y, w, h, c, name, desc, nameFs = 19) {
  const cx = x + w / 2;
  const out = [rect(id, x, y, w, h, c)];
  if (desc) {
    out.push(ctext(id + '_n', cx, y + h * 0.37, name, nameFs, c.text, '700'));
    out.push(ctext(id + '_d', cx, y + h * 0.68, desc, 13, GREY, '500'));
  } else {
    out.push(ctext(id + '_n', cx, y + h * 0.5, name, nameFs, c.text, '700'));
  }
  return out;
}

// arrow (multi-point) with optional centered label on a white pill
function flow(id, x, y, points, color, label, opts = {}) {
  const abs = points.map((p) => [x + p[0], y + p[1]]);
  const xs = abs.map((p) => p[0]), ys = abs.map((p) => p[1]);
  const els = [{
    type: 'arrow', id, x, y,
    width: Math.max(...xs) - Math.min(...xs),
    height: Math.max(...ys) - Math.min(...ys),
    points, strokeColor: color, strokeWidth: opts.sw ?? 2.5,
    endArrowhead: opts.end === undefined ? 'arrow' : opts.end,
    startArrowhead: opts.start ?? null,
    strokeStyle: opts.style ?? 'solid',
  }];
  if (label) {
    const cx = opts.lx ?? abs.reduce((s, p) => s + p[0], 0) / abs.length;
    const cy = opts.ly ?? abs.reduce((s, p) => s + p[1], 0) / abs.length;
    const fs = opts.lf ?? 14;
    const lines = String(label).split('\n').length;
    const bw = estW(label, fs) + 14, bh = lines * fs * 1.2 + 6;
    els.push({
      type: 'rectangle', id: id + '_lb', x: cx - bw / 2, y: cy - bh / 2,
      width: bw, height: bh, backgroundColor: '#ffffff', fillStyle: 'solid',
      strokeColor: 'transparent', strokeWidth: 0, roundness: { type: 3 }, opacity: 95,
    });
    els.push(ctext(id + '_lt', cx, cy, label, fs, opts.lc ?? NAVY, '600'));
  }
  return els;
}

// small line (no arrowhead) for icon strokes
function stroke(id, x, y, points, color, sw = 2) {
  const abs = points.map((p) => [x + p[0], y + p[1]]);
  const xs = abs.map((p) => p[0]), ys = abs.map((p) => p[1]);
  return {
    type: 'arrow', id, x, y,
    width: Math.max(...xs) - Math.min(...xs), height: Math.max(...ys) - Math.min(...ys),
    points, strokeColor: color, strokeWidth: sw, endArrowhead: null, startArrowhead: null,
  };
}
function ell(id, cx, cy, rx, ry, color, fill = 'transparent', sw = 2) {
  return { type: 'ellipse', id, x: cx - rx, y: cy - ry, width: rx * 2, height: ry * 2,
    backgroundColor: fill, fillStyle: 'solid', strokeColor: color, strokeWidth: sw };
}
function box(id, x, y, w, h, color, fill = 'transparent', sw = 2) {
  return { type: 'rectangle', id, x, y, width: w, height: h, backgroundColor: fill,
    fillStyle: 'solid', strokeColor: color, strokeWidth: sw, roundness: { type: 2 } };
}

// ---------------------------------------------------------------- stage icons (built from primitives)
function icon(kind, id, cx, cy, color) {
  const e = [];
  const A = (pts, sw = 2) => e.push(stroke(id + '_' + e.length, cx, cy, pts, color, sw));
  switch (kind) {
    case 'search':
      e.push(ell(id + '_o', cx - 3, cy - 3, 11, 11, color, 'transparent', 3));
      A([[6, 6], [15, 15]], 3); break;
    case 'window':
      e.push(box(id + '_o', cx - 18, cy - 13, 36, 26, color, 'transparent', 2));
      e.push({ type: 'rectangle', id: id + '_b', x: cx - 18, y: cy - 13, width: 36, height: 8,
        backgroundColor: color, fillStyle: 'solid', strokeColor: color, strokeWidth: 2, roundness: { type: 2 } }); break;
    case 'grid':
      [[-15, -15], [3, -15], [-15, 3], [3, 3]].forEach((p, i) =>
        e.push(box(id + '_g' + i, cx + p[0], cy + p[1], 12, 12, color, 'transparent', 2))); break;
    case 'shirt':
      e.push(box(id + '_bd', cx - 10, cy - 8, 20, 26, color, 'transparent', 2));
      e.push(box(id + '_sl', cx - 19, cy - 8, 9, 12, color, 'transparent', 2));
      e.push(box(id + '_sr', cx + 10, cy - 8, 9, 12, color, 'transparent', 2));
      A([[-5, -8], [0, -3], [5, -8]], 2); break;
    case 'cart':
      e.push(box(id + '_bk', cx - 11, cy - 9, 22, 14, color, 'transparent', 2));
      A([[-11, -9], [-17, -15]], 2);
      e.push(ell(id + '_w1', cx - 6, cy + 11, 3, 3, color, color));
      e.push(ell(id + '_w2', cx + 6, cy + 11, 3, 3, color, color)); break;
    case 'card':
      e.push(box(id + '_c', cx - 16, cy - 11, 32, 22, color, 'transparent', 2));
      e.push({ type: 'rectangle', id: id + '_st', x: cx - 16, y: cy - 4, width: 32, height: 5,
        backgroundColor: color, fillStyle: 'solid', strokeColor: color, strokeWidth: 1 }); break;
    case 'mail':
      e.push(box(id + '_m', cx - 16, cy - 11, 32, 22, color, 'transparent', 2));
      A([[-16, -11], [0, 2], [16, -11]], 2); break;
    case 'gear':
      e.push(ell(id + '_o', cx, cy, 11, 11, color, 'transparent', 2.5));
      e.push(ell(id + '_i', cx, cy, 3, 3, color, color));
      [[0, -15], [0, 15], [-15, 0], [15, 0]].forEach((p, i) =>
        e.push(box(id + '_t' + i, cx + p[0] - 3, cy + p[1] - 3, 6, 6, color, color, 1))); break;
    case 'truck':
      e.push(box(id + '_tr', cx - 18, cy - 9, 22, 16, color, 'transparent', 2));
      e.push(box(id + '_cb', cx + 4, cy - 3, 13, 10, color, 'transparent', 2));
      e.push(ell(id + '_w1', cx - 9, cy + 9, 3.5, 3.5, color, color));
      e.push(ell(id + '_w2', cx + 9, cy + 9, 3.5, 3.5, color, color)); break;
    case 'box':
      e.push(box(id + '_b', cx - 13, cy - 12, 26, 24, color, 'transparent', 2));
      A([[-13, -1], [13, -1]], 2);
      A([[0, -12], [0, 12]], 2); break;
    case 'star': // diamond gem stand-in for "review"
      e.push({ type: 'diamond', id: id + '_d', x: cx - 13, y: cy - 13, width: 26, height: 26,
        backgroundColor: color, fillStyle: 'solid', strokeColor: color, strokeWidth: 2 });
      e.push(stroke(id + '_s1', cx, cy, [[-6, -1], [-1, 4], [7, -5]], '#ffffff', 2.5)); break;
    case 'loop':
      e.push(ell(id + '_o', cx, cy, 11, 11, color, 'transparent', 2.5));
      e.push(stroke(id + '_a', cx, cy, [[7, -10], [12, -3]], color, 2.5));
      e.push({ type: 'arrow', id: id + '_ah', x: cx + 12, y: cy - 3, width: 0, height: 6,
        points: [[0, -6], [0, 0]], strokeColor: color, strokeWidth: 2.5, endArrowhead: 'triangle' }); break;
  }
  return e;
}

// ---------------------------------------------------------------- SVG renderer
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

function mtext(text, cx, cy, fs, color, anchor = 'middle', weight = '600') {
  const lines = String(text).split('\n');
  const lh = fs * 1.2;
  let by = cy - (lines.length * lh) / 2 + fs * 0.8;
  let out = '';
  for (const ln of lines) {
    out += `<text x="${cx.toFixed(1)}" y="${by.toFixed(1)}" font-size="${fs}" fill="${color}" ` +
      `text-anchor="${anchor}" font-weight="${weight}">${esc(ln)}</text>`;
    by += lh;
  }
  return out;
}

function arrowhead(a, b, color, size = 11) {
  const ang = Math.atan2(a[1] - b[1], a[0] - b[0]);
  const p1 = [a[0] + size * Math.cos(ang + Math.PI - 0.45), a[1] + size * Math.sin(ang + Math.PI - 0.45)];
  const p2 = [a[0] + size * Math.cos(ang + Math.PI + 0.45), a[1] + size * Math.sin(ang + Math.PI + 0.45)];
  return `<polygon points="${a[0].toFixed(1)},${a[1].toFixed(1)} ${p1[0].toFixed(1)},${p1[1].toFixed(1)} ${p2[0].toFixed(1)},${p2[1].toFixed(1)}" fill="${color}"/>`;
}

function toSvg(elements, W, H) {
  let s = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" ` +
    `font-family="'Segoe UI',-apple-system,Helvetica,Arial,sans-serif">`;
  s += `<rect width="${W}" height="${H}" fill="${CREAM}"/>`;
  for (const el of elements) {
    const op = (el.opacity ?? 100) / 100;
    const fill = el.backgroundColor && el.backgroundColor !== 'transparent' ? el.backgroundColor : 'none';
    const stk = el.strokeColor && el.strokeColor !== 'transparent' ? el.strokeColor : 'none';
    const sw = el.strokeWidth ?? 2;
    if (el.type === 'rectangle') {
      const r = el.roundness ? (el.roundness.type === 3 ? 14 : 6) : 0;
      s += `<rect x="${el.x}" y="${el.y}" width="${el.width}" height="${el.height}" rx="${r}" ry="${r}" ` +
        `fill="${fill}" stroke="${stk}" stroke-width="${sw}" opacity="${op}"/>`;
      const cx = el.x + el.width / 2, cy = el.y + el.height / 2;
      if (el.label?.text) s += mtext(el.label.text, cx, cy, el.label.fontSize ?? 18, el.label.strokeColor ?? NAVY);
    } else if (el.type === 'ellipse') {
      s += `<ellipse cx="${el.x + el.width / 2}" cy="${el.y + el.height / 2}" rx="${el.width / 2}" ry="${el.height / 2}" ` +
        `fill="${fill}" stroke="${stk}" stroke-width="${sw}" opacity="${op}"/>`;
    } else if (el.type === 'diamond') {
      const cx = el.x + el.width / 2, cy = el.y + el.height / 2;
      s += `<polygon points="${cx},${el.y} ${el.x + el.width},${cy} ${cx},${el.y + el.height} ${el.x},${cy}" ` +
        `fill="${fill}" stroke="${stk}" stroke-width="${sw}" opacity="${op}"/>`;
    } else if (el.type === 'arrow') {
      const pts = el.points.map((p) => [el.x + p[0], el.y + p[1]]);
      const d = pts.map((p, i) => `${i ? 'L' : 'M'}${p[0].toFixed(1)},${p[1].toFixed(1)}`).join(' ');
      const dash = el.strokeStyle === 'dashed' ? ` stroke-dasharray="9 6"` : '';
      s += `<path d="${d}" fill="none" stroke="${stk}" stroke-width="${sw}"${dash} stroke-linejoin="round" stroke-linecap="round" opacity="${op}"/>`;
      const end = el.endArrowhead === undefined ? 'arrow' : el.endArrowhead;
      if (end) s += arrowhead(pts[pts.length - 1], pts[pts.length - 2], stk);
      if (el.startArrowhead) s += arrowhead(pts[0], pts[1], stk);
    } else if (el.type === 'text') {
      s += mtext(el.text, el._cx ?? el.x, el._cy ?? (el.y + (el.fontSize ?? 16) * 0.5),
        el.fontSize ?? 16, el.strokeColor ?? NAVY, el._anchor ?? 'middle', el._weight ?? '600');
    }
  }
  return s + `</svg>`;
}

// ---------------------------------------------------------------- .excalidraw serializer
let seed = 1;
function toExcalidraw(elements) {
  const out = [];
  for (const el of elements) {
    const base = {
      id: el.id, type: el.type, x: el.x, y: el.y, width: el.width ?? 0, height: el.height ?? 0,
      angle: 0, strokeColor: el.strokeColor ?? NAVY,
      backgroundColor: el.backgroundColor ?? 'transparent', fillStyle: el.fillStyle ?? 'solid',
      strokeWidth: el.strokeWidth ?? 2, strokeStyle: el.strokeStyle ?? 'solid', roughness: 1,
      opacity: el.opacity ?? 100, groupIds: [], frameId: null, roundness: el.roundness ?? null,
      seed: seed++, version: 1, versionNonce: seed++, isDeleted: false, boundElements: null,
      updated: 1, link: null, locked: false,
    };
    if (el.type === 'text') {
      Object.assign(base, {
        text: el.text, fontSize: el.fontSize ?? 16, fontFamily: 2,
        textAlign: el._anchor === 'start' ? 'left' : 'center', verticalAlign: 'top',
        containerId: null, originalText: el.text, lineHeight: 1.2, baseline: el.fontSize ?? 16,
        autoResize: true,
      });
    }
    if (el.type === 'arrow') {
      Object.assign(base, {
        points: el.points, lastCommittedPoint: null, startBinding: null, endBinding: null,
        startArrowhead: el.startArrowhead ?? null,
        endArrowhead: el.endArrowhead === undefined ? 'arrow' : el.endArrowhead, elbowed: false,
      });
    }
    out.push(base);
  }
  return JSON.stringify({
    type: 'excalidraw', version: 2, source: 'https://excalidraw.com',
    elements: out, appState: { gridSize: null, viewBackgroundColor: CREAM }, files: {},
  }, null, 2);
}

// ---------------------------------------------------------------- write outputs
function emit(name, elements, W, H) {
  const svg = toSvg(elements, W, H);
  fs.writeFileSync(`${name}.svg`, svg);
  fs.writeFileSync(`${name}.excalidraw`, toExcalidraw(elements));
  const png = new Resvg(svg, { fitTo: { mode: 'zoom', value: 2 } }).render().asPng();
  fs.writeFileSync(`${name}.png`, png);
  console.log(`${name}: ${elements.length} els -> .svg .excalidraw .png (${W * 2}x${H * 2})`);
}

// ================================================================ DIAGRAM 1: ARCHITECTURE
function architecture() {
  const W = 1180, H = 770;
  const E = [];
  const push = (...a) => a.forEach((x) => Array.isArray(x) ? E.push(...x) : E.push(x));

  // title
  push(ctext('t', W / 2, 44, 'ThreadPup System Architecture', 30, NAVY, '800'));
  push(rect('ul', W / 2 - 250, 66, 500, 5, {}, { fill: CORAL, stroke: CORAL }));
  push(ctext('sub', W / 2, 92, 'E-commerce platform  —  data flow & payment pipeline', 16, GREY, '500'));

  // nodes
  push(node('cust', 70, 150, 200, 90, C.blue, 'Customer', 'Dog parent / shopper'));
  push(node('store', 360, 150, 240, 90, C.blue, 'Storefront', 'Next.js on Vercel'));
  push(node('stripe', 700, 150, 200, 90, C.orange, 'Stripe', 'Payment processing'));
  push(node('supa', 360, 330, 240, 90, C.green, 'Supabase', 'Product data + Auth'));
  push(node('ful', 700, 330, 200, 90, C.green, 'Fulfillment API', 'Triggered after payment'));
  push(node('shop', 960, 330, 180, 90, C.orange, 'Print Shop', 'Production'));
  push(node('resend', 70, 470, 200, 90, C.orange, 'Resend', 'Email notifications'));

  // flows
  push(flow('f1', 270, 195, [[0, 0], [90, 0]], ARROW, 'visits'));
  push(flow('f2', 480, 240, [[0, 0], [0, 90]], C.green.stroke, 'product data\n+ auth', { start: 'arrow', lf: 13, lx: 480, ly: 287 }));
  push(flow('f3', 600, 195, [[0, 0], [100, 0]], ARROW, 'order +\npayment', { lf: 13 }));
  push(flow('f4', 800, 240, [[0, 0], [0, 90]], C.orange.stroke, 'payment\nconfirmed', { lf: 13, lx: 800, ly: 287 }));
  push(flow('f5', 900, 375, [[0, 0], [60, 0]], ARROW, 'to\nproduction', { lf: 12 }));
  push(flow('f6', 760, 420, [[0, 0], [0, 95], [-490, 95]], C.orange.stroke, 'trigger notifications', { lf: 13, lx: 470, ly: 515 }));
  push(flow('f7', 170, 470, [[0, 0], [0, -230]], C.blue.stroke, 'emails', { lf: 13, lx: 170, ly: 355 }));

  // the three email stages, listed under Resend
  push(ctext('em', 170, 605, 'Sent at each stage:', 13, NAVY, '700'));
  push(ctext('em1', 170, 627, 'Order confirmation', 13, GREY, '500'));
  push(ctext('em2', 170, 646, 'Shipping update', 13, GREY, '500'));
  push(ctext('em3', 170, 665, 'Delivery notice', 13, GREY, '500'));

  // legend (bottom-right)
  const lx = 880, ly = 470, lw = 270, lh = 210;
  push(rect('lg', lx, ly, lw, lh, {}, { fill: '#FFFFFF', stroke: NAVY, sw: 1.5 }));
  push(ctext('lgt', lx + 20, ly + 30, 'Legend', 18, NAVY, '800', 'start'));
  const rows = [
    [C.blue, 'Customer-facing'],
    [C.green, 'Backend services'],
    [C.orange, 'Third-party APIs'],
  ];
  rows.forEach(([c, label], i) => {
    const ry = ly + 62 + i * 44;
    push(rect('lgs' + i, lx + 20, ry, 30, 30, c));
    push(ctext('lgl' + i, lx + 62, ry + 15, label, 16, NAVY, '600', 'start'));
  });

  emit('threadpup-architecture', E, W, H);
}

// ================================================================ DIAGRAM 2: CUSTOMER JOURNEY
function journey() {
  const W = 1420, H = 820;
  const E = [];
  const push = (...a) => a.forEach((x) => Array.isArray(x) ? E.push(...x) : E.push(x));

  push(ctext('t', W / 2, 44, 'ThreadPup Customer Journey', 30, NAVY, '800'));
  push(rect('ul', W / 2 - 240, 66, 480, 5, {}, { fill: CORAL, stroke: CORAL }));
  push(ctext('sub', W / 2, 92, 'From first discovery to a loyal repeat customer', 16, GREY, '500'));

  // phase legend pills
  const phases = [
    ['purple', 'Awareness'],
    ['blue', 'Consideration'],
    ['green', 'Purchase'],
    ['orange', 'Post-purchase'],
  ];
  const pw = 220, pg = 24, total = phases.length * pw + (phases.length - 1) * pg;
  let px = (W - total) / 2;
  phases.forEach(([c, label], i) => {
    push(rect('pl' + i, px, 120, pw, 40, C[c]));
    push(ctext('plt' + i, px + pw / 2, 140, label, 17, C[c].text, '700'));
    px += pw + pg;
  });

  // stages
  const S = [
    [1, 'Discovery', 'Social / search / referral', 'purple', 'search'],
    [2, 'Landing Page', 'First impression', 'blue', 'window'],
    [3, 'Browse Catalog', 'Explore the designs', 'blue', 'grid'],
    [4, 'Customize Shirt', 'Breed - size - design', 'blue', 'shirt'],
    [5, 'Add to Cart', 'Save the selection', 'green', 'cart'],
    [6, 'Checkout', 'Stripe payment', 'green', 'card'],
    [7, 'Order Confirmation', 'Email receipt', 'green', 'mail'],
    [8, 'Production', '2-3 days', 'orange', 'gear'],
    [9, 'Shipping Notice', 'Tracking email', 'orange', 'truck'],
    [10, 'Delivery', 'Package arrives', 'orange', 'box'],
    [11, 'Review Request', 'Feedback email', 'orange', 'star'],
    [12, 'Repeat Purchase', 'Loyal customer', 'orange', 'loop'],
  ];

  const nw = 200, nh = 150, gap = 25;
  const x0 = 60, row1y = 210, row2y = 470;
  // column x of each of 6 positions
  const colX = (col) => x0 + col * (nw + gap);
  // place index -> {x,y,col,row}
  const place = (idx) => idx < 6
    ? { x: colX(idx), y: row1y, col: idx, row: 0 }
    : { x: colX(11 - idx), y: row2y, col: 11 - idx, row: 1 }; // snake: 7 under 6, going left

  const pos = S.map((_, i) => place(i));

  // draw connecting arrows first (behind the cards)
  for (let i = 0; i < S.length - 1; i++) {
    const a = pos[i], b = pos[i + 1];
    if (a.row === b.row && a.row === 0) {
      // row1: left to right
      const y = a.y + nh / 2;
      push(flow('jf' + i, a.x + nw, y, [[0, 0], [gap, 0]], ARROW));
    } else if (a.row === b.row && a.row === 1) {
      // row2: right to left
      const y = a.y + nh / 2;
      push(flow('jf' + i, a.x, y, [[0, 0], [-gap, 0]], ARROW));
    } else {
      // 6 -> 7 : down on the right edge
      const cx = a.x + nw / 2;
      push(flow('jf' + i, cx, a.y + nh, [[0, 0], [0, row2y - (a.y + nh)]], ARROW, 'order placed', { lf: 12, lx: cx, ly: (a.y + nh + row2y) / 2 }));
    }
  }

  // draw the cards
  S.forEach(([n, name, desc, ph, ic], i) => {
    const c = C[ph];
    const { x, y } = pos[i];
    const cx = x + nw / 2;
    push(rect('jc' + i, x, y, nw, nh, c));
    // number badge
    push(ell('jb' + i, x + 26, y + 26, 16, 16, c.stroke, '#ffffff', 2.5));
    push(ctext('jbn' + i, x + 26, y + 26, String(n), 16, c.stroke, '800'));
    // icon
    push(icon(ic, 'ji' + i, cx, y + 64, c.stroke));
    // name + desc
    push(ctext('jn' + i, cx, y + 100, name, 16, c.text, '700'));
    push(ctext('jd' + i, cx, y + 124, desc, 12.5, GREY, '500'));
  });

  emit('threadpup-customer-journey', E, W, H);
}

// ================================================================ DIAGRAM 3: DEPLOYMENT PIPELINE
function pipeline() {
  const W = 1300, H = 740;
  const E = [];
  const push = (...a) => a.forEach((x) => Array.isArray(x) ? E.push(...x) : E.push(x));

  push(ctext('t', W / 2, 44, 'ThreadPup Deployment Pipeline', 30, NAVY, '800'));
  push(rect('ul', W / 2 - 250, 66, 500, 5, {}, { fill: CORAL, stroke: CORAL }));
  push(ctext('sub', W / 2, 92, 'GitHub  →  Vercel continuous deployment (CI/CD)', 16, GREY, '500'));

  // top spine: source -> CI -> build
  push(node('dev',    40,  165, 210, 92, C.blue,   'Developer',      'git push / open PR'));
  push(node('gh',     340, 165, 210, 92, C.blue,   'GitHub',         'Repo + branch protection'));
  push(node('ci',     640, 165, 260, 92, C.purple, 'GitHub Actions', 'install · lint · test · build'));
  push(node('vercel', 990, 165, 240, 92, C.orange, 'Vercel',         'Build & deploy artifact'));

  const spineY = 165 + 46;
  push(flow('pf1', 250, spineY, [[0, 0], [90, 0]],  ARROW, 'git push',        { lf: 13 }));
  push(flow('pf2', 550, spineY, [[0, 0], [90, 0]],  C.purple.stroke, 'webhook\ntrigger', { lf: 12 }));
  push(flow('pf3', 900, spineY, [[0, 0], [90, 0]],  C.purple.stroke, 'on CI\npass',      { lf: 12 }));

  // fork from Vercel: PR -> preview, main -> production
  const vcx = 990 + 120; // 1110
  push(node('prev', 620, 430, 250, 100, C.green, 'Preview Deploy',    'Unique URL per PR'));
  push(node('prod', 960, 430, 270, 100, C.green, 'Production Deploy', 'threadpup.com (CDN)'));

  push(flow('pp1', vcx, 257, [[0, 0], [0, 78], [-365, 78], [-365, 95]], C.blue.stroke,
    'branch / PR', { lf: 12, lx: vcx - 365, ly: 360 }));
  push(flow('pp2', vcx, 257, [[0, 0], [0, 130], [-15, 130], [-15, 95]], C.green.stroke,
    'merge to main', { lf: 12, lx: vcx + 70, ly: 345 }));

  // Supabase migrations run on production deploy
  push(node('mig', 960, 590, 270, 80, C.green, 'Supabase migrations', 'run on production deploy'));
  push(flow('pm', 1095, 530, [[0, 0], [0, 60]], C.green.stroke));

  // instant rollback loop (dashed) from production back to a known-good build
  push(flow('prb', 960, 480, [[0, 0], [-90, 0], [-90, -190]], CORAL,
    'instant rollback', { lf: 12, lx: 825, ly: 372, lc: CORAL, style: 'dashed', end: 'arrow' }));

  // legend
  const lx = 60, ly = 430, lw = 300, lh = 210;
  push(rect('lg', lx, ly, lw, lh, {}, { fill: '#FFFFFF', stroke: NAVY, sw: 1.5 }));
  push(ctext('lgt', lx + 20, ly + 30, 'Legend', 18, NAVY, '800', 'start'));
  const rows = [
    [C.blue,   'Source control'],
    [C.purple, 'CI (automated checks)'],
    [C.green,  'Deploy / data'],
    [C.orange, 'Hosting platform'],
  ];
  rows.forEach(([c, label], i) => {
    const ry = ly + 60 + i * 38;
    push(rect('lgs' + i, lx + 20, ry, 26, 26, c));
    push(ctext('lgl' + i, lx + 58, ry + 13, label, 15, NAVY, '600', 'start'));
  });

  emit('threadpup-deployment-pipeline', E, W, H);
}

// ================================================================ DIAGRAM 4: ORDER DATA FLOW
function dataflow() {
  const W = 1440, H = 820;
  const E = [];
  const push = (...a) => a.forEach((x) => Array.isArray(x) ? E.push(...x) : E.push(x));

  push(ctext('t', W / 2, 44, 'ThreadPup Order Data Flow', 30, NAVY, '800'));
  push(rect('ul', W / 2 - 230, 66, 460, 5, {}, { fill: CORAL, stroke: CORAL }));
  push(ctext('sub', W / 2, 92, 'How one customer order moves through the system', 16, GREY, '500'));

  // 8 actors, snake layout (row1 L->R, row2 R->L)
  const S = [
    ['Customer',        'Submits order form',   'blue'],
    ['Storefront API',  '/api/checkout (Next)', 'blue'],
    ['Stripe',          'Hosted checkout',      'orange'],
    ['Webhook Handler', '/api/webhook',         'green'],
    ['Supabase',        'orders table',         'green'],
    ['Fulfillment API', 'POST print job',       'green'],
    ['Print Shop',      'Produce + ship',       'orange'],
    ['Resend',          'Customer emails',      'orange'],
  ];
  // wide gaps so the data-payload pills sit cleanly between cards, never behind them
  const nw = 215, nh = 120, gap = 145, row1y = 180, row2y = 470;
  const content = 4 * nw + 3 * gap, x0 = (W - content) / 2;
  const colX = (col) => x0 + col * (nw + gap);
  const place = (idx) => idx < 4
    ? { x: colX(idx), y: row1y, row: 0 }
    : { x: colX(7 - idx), y: row2y, row: 1 };
  const pos = S.map((_, i) => place(i));

  // arrows carry the data payload at each hop
  const payload = [
    '{ breed, size,\ndesign, address }',
    'line items\n+ amount',
    'checkout.session\n.completed',
    'INSERT order\nstatus: paid',
    'order payload',
    'artwork + SKU\n+ ship-to',
    'tracking #',
  ];
  for (let i = 0; i < S.length - 1; i++) {
    const a = pos[i], b = pos[i + 1];
    if (a.row === b.row && a.row === 0) {
      const y = a.y + nh / 2;
      push(flow('df' + i, a.x + nw, y, [[0, 0], [gap, 0]], ARROW, payload[i], { lf: 12 }));
    } else if (a.row === b.row && a.row === 1) {
      const y = a.y + nh / 2;
      push(flow('df' + i, a.x, y, [[0, 0], [-gap, 0]], ARROW, payload[i], { lf: 12 }));
    } else {
      const cx = a.x + nw / 2;
      push(flow('df' + i, cx, a.y + nh, [[0, 0], [0, row2y - (a.y + nh)]], ARROW, payload[i],
        { lf: 12, lx: cx, ly: (a.y + nh + row2y) / 2 }));
    }
  }

  // status write-back: Print Shop -> Supabase, routed in the clear band below the cards
  const supa = pos[4], shop = pos[6];
  const wbY = row2y + nh + 50;       // 640 — below row2 cards (bottom 590), above legend (720)
  const scx = shop.x + nw / 2, pcx = supa.x + nw / 2;
  push(flow('dfwb', scx, row2y + nh, [[0, 0], [0, 50], [pcx - scx, 50], [pcx - scx, -(nh)]],
    CORAL, 'UPDATE order: shipped + tracking #',
    { lf: 12, lx: (scx + pcx) / 2, ly: wbY - 14, lc: CORAL, style: 'dashed' }));

  // draw the cards on top
  S.forEach(([name, desc, ph], i) => {
    const c = C[ph];
    const { x, y } = pos[i];
    const cx = x + nw / 2;
    push(rect('dc' + i, x, y, nw, nh, c));
    push(ell('db' + i, x + 26, y + 26, 15, 15, c.stroke, '#ffffff', 2.5));
    push(ctext('dbn' + i, x + 26, y + 26, String(i + 1), 15, c.stroke, '800'));
    push(ctext('dn' + i, cx, y + 56, name, 17, c.text, '700'));
    push(ctext('dd' + i, cx, y + 84, desc, 13, GREY, '500'));
  });

  // legend
  const lx = x0, ly = 720, lw = content, lh = 76;
  push(rect('lg', lx, ly, lw, lh, {}, { fill: '#FFFFFF', stroke: NAVY, sw: 1.5 }));
  push(ctext('lgt', lx + 24, ly + 30, 'Legend', 16, NAVY, '800', 'start'));
  const rows = [
    [C.blue,   'Customer-facing'],
    [C.green,  'Backend services'],
    [C.orange, 'Third-party APIs'],
  ];
  rows.forEach(([c, label], i) => {
    const rx = lx + 150 + i * 300;
    push(rect('lgs' + i, rx, ly + 30, 24, 24, c));
    push(ctext('lgl' + i, rx + 34, ly + 42, label, 15, NAVY, '600', 'start'));
  });
  push(ctext('lgnote', lx + lw - 24, ly + 42, 'gold = status write-back', 13, CORAL, '600', 'middle'));

  emit('threadpup-order-dataflow', E, W, H);
}

architecture();
journey();
pipeline();
dataflow();
console.log('done');
