import { backdrop, line, oval, poly, rect, seeded, sparks } from './draw.js';
import { createCast } from './cast.js';
import style from './art-settings.js';

export const clock = true;
export const quotaKey = 'quotaRoom';
export const roundKey = 'roomShift';
export const firstAction = 'station-0';
export const winKey = 'roomWin';
export const lossKey = 'roomMiss';

const spread = [0, 1, 2];
const art = style.slots;

function room({ w, h, phone }) {
  const scale = Math.min(w / (phone ? 585 : 790), h / (phone ? 660 : 640));
  const cx = w / 2, cy = h * (phone ? .565 : .61);
  const P = (x, y, z = 0) => [cx + (x + y * .42) * scale, cy + (y * .62 - x * .08 - z) * scale];
  return { scale, P, w, h, phone, cx, cy };
}
const sx = [-221, -24, 171];
const sy = [30, 35, 51];

export const opening = () => '';
export function view({ S, config, layout, status, t, locale, tutorial, button, label, stat, legal, cues }) {
  const r = room(layout);
  if (status !== 'playing') { speak = null; return; }
  const neighbors = [
    { speaker: 'guest-0', to: 'guest-1', line: 'roomCall', group: 'queue' },
    { speaker: 'guest-1', to: 'guest-0', line: 'roomAnswer', group: 'queue' },
  ];
  const sharedQueue = [
    { speaker: 'guest-0', to: 'guest-1', line: 'queueFirst', group: 'queue' },
    { speaker: 'guest-1', to: 'guest-0', line: 'queueReply', group: 'queue' },
  ];
  speak = createCast(label, cues, t, { opening: neighbors, extra: sharedQueue,
    bark: { speaker: 'guest-2', line: 'roomNext' }, reply: (S) => S.turn === 1 });
  const wanted = S.queue[S.guest][S.part];
  const width = layout.phone ? Math.min(108, layout.w * .277) : Math.min(154, r.scale * 178);
  const [tx, ty] = r.P(35, -135, 68);
  const story = locale.cases[S.queue[S.guest][2]];
  label(t('roomNow', { name: story[0], action: story[1 + S.part], step: S.part + 1 }),
    { x: Math.max(126, Math.min(layout.w - 126, tx)), y: layout.phone ? layout.h * .31 : Math.max(175, ty - 30), w: layout.phone ? 232 : 310 }, { style: 'order-ticket' });
  const meter = stat(t('seconds', { time: Math.max(0, S.time * 7) }), { style: 'clock',
    meter: { max: config.limits[S.tier] * 7, threshold: 14, now: S.time * 7, key: 'time', title: t('seconds', { time: '' }),
      warn: S.time <= 2 ? '!' : '' } });
  meter.id = 'clock';
  meter.dataset.gaTurn = 'turn';
  for (const index of spread) {
    const [x, y] = r.P(sx[index], sy[index] + 77, -13);
    const id = 'station-' + index;
    if (!legal.has(id)) continue;
    const prompted = tutorial && wanted === index;
    const margin = width / 2 + 8;
    const buttonX = layout.phone ? Math.max(margin, Math.min(layout.w - margin, x)) : x;
    button(id, locale.objects[index], { x: buttonX, y: y + (layout.phone ? 30 : layout.h < 500 ? 38 : 51), w: width },
      { symbol: art.symbols[index], hot: prompted,
        prompt: prompted ? t(S.turn === 0 ? 'first' : 'next') : null, style: 'station' });
  }
  button('wait', t('waitRoom'), { x: layout.w - (layout.phone ? 46 : 72), y: layout.h - (layout.phone ? 91 : 55) },
    { object: false, style: 'idle' });
  for (const [index, ticket] of S.queue.entries()) {
    if (index < S.guest) continue;
    const name = locale.cases[ticket[2]][0];
    const [x, y] = r.P(sx[index] - 1, -89 - index * 12, 3);
    label(name, { x, y: y + (layout.phone ? 21 : 30) }, { style: 'name ' + (S.guest === index ? 'current' : '') });
  }
  const [nx, ny] = r.P(-12, 3);
  label(t(cues ? 'castNell' : 'crewName'), { x: nx, y: ny + 23 }, { style: 'name' });
}

function box(c, P, x, y, w, d, z, h, sides) {
  const a = P(x, y, z + h), b = P(x + w, y, z + h), f = P(x + w, y + d, z + h), e = P(x, y + d, z + h);
  const lowF = P(x + w, y + d, z), lowE = P(x, y + d, z);
  poly(c, [b, f, lowF, P(x + w, y, z)], sides[2]);
  poly(c, [e, f, lowF, lowE], sides[1]);
  poly(c, [a, b, f, e], sides[0]);
  line(c, [a, b, f, e, a], sides[3] || sides[2], 1);
}

function worker(c, x, y, k, index, t, work, P) {
  const stride = work ? Math.sin(t * 17) : Math.sin(t * 7 + index);
  const rise = Math.abs(stride) * (work ? 5 : 3);
  oval(c, x, y, 21 * k, 7 * k, P.ink + '38');
  c.save();
  c.translate(x, y - rise * k);
  c.scale(k, k);
  const shirt = P.pack === 'template-default' ? art.clothes[index % art.clothes.length] :
    [P.accent, P.success, P.mid][index % 3];
  line(c, [[-7, -23], [-8 + stride * 7, -3]], P.ink, 9);
  line(c, [[7, -23], [9 - stride * 7, -2]], P.ink, 9);
  rect(c, -18, -49, 36, 29, shirt, 10);
  line(c, [[-11, -42], [-21, -24 + stride * 5]], shirt, 8);
  line(c, [[11, -42], [24, -24 - stride * 7]], shirt, 8);
  oval(c, -21, -23 + stride * 5, 4, 4, '#edaf82');
  oval(c, 24, -23 - stride * 7, 4, 4, '#edaf82');
  rect(c, -11, -41, 22, 20, P.surface, [2, 2, 7, 7]);
  oval(c, 0, -58, 19, 18, P.ink);
  oval(c, 1, -54, 16, 14, '#ffd8a7');
  if (false) {
    oval(c, -4, -75, 15, 8, P.surface);
    oval(c, 7, -75, 11, 10, P.surface);
    rect(c, -16, -74, 32, 11, P.surface, 4);
  } else line(c, [[-14, -62], [-7, -69], [7, -69], [13, -62]], shirt, 6);
  oval(c, -5, -54, 1.8, 2.5, P.ink);
  oval(c, 6, -54, 1.8, 2.5, P.ink);
  line(c, [[-1, -47], [4, -47]], '#a75551', 1.5);
  c.restore();
}

function prop(c, x, y, k, i, p, time) {
  c.save();
  c.translate(x, y);
  c.scale(k, k);
  if (i === 0) {
    // Medical: examination bed with a red cross board
    rect(c, -46, -20, 92, 16, p.ink, 6);
    rect(c, -42, -26, 84, 12, '#ffffff', 5);
    oval(c, -30, -27, 12, 6, '#dcebf2');
    rect(c, 18, -70, 30, 30, p.ink, 5);
    rect(c, 21, -67, 24, 24, '#ffffff', 4);
    rect(c, 30, -64, 6, 18, '#d64545', 1);
    rect(c, 24, -58, 18, 6, '#d64545', 1);
    line(c, [[-38, -4], [-38, 4]], p.ink, 4);
    line(c, [[38, -4], [38, 4]], p.ink, 4);
  } else if (i === 1) {
    // Social welfare: counter with application forms and a coin stack
    for (let j = 0; j < 3; j++) {
      rect(c, -44 + j * 6, -14 - j * 6, 40, 12, j === 2 ? '#ffffff' : '#f4e7c4', 2);
      line(c, [[-40 + j * 6, -9 - j * 6], [-12 + j * 6, -9 - j * 6]], p.mid, 1.5);
    }
    rect(c, -30, -50, 26, 22, p.accent, 3);
    line(c, [[-25, -43], [-10, -43]], p.surface, 2);
    line(c, [[-25, -36], [-14, -36]], p.surface, 2);
    for (let j = 0; j < 4; j++) oval(c, 26, -6 - j * 7, 14, 5, j % 2 ? '#e8b54a' : '#f6cf6b');
    oval(c, 26, -34 + Math.sin(time * 4) * 2, 14, 5, '#f6cf6b');
  } else {
    // Health promotion and prevention: vaccine syringe and a health poster
    rect(c, -44, -72, 44, 56, p.ink, 4);
    rect(c, -40, -68, 36, 48, '#ffffff', 3);
    poly(c, [[-22, -62], [-10, -57], [-11, -44], [-22, -36], [-33, -44], [-34, -57]], p.success);
    line(c, [[-27, -50], [-23, -45], [-16, -54]], '#ffffff', 2.5);
    line(c, [[-36, -30], [-8, -30]], p.mid, 2);
    c.save();
    c.translate(24, -18);
    c.rotate(-0.5 + Math.sin(time * 3) * 0.05);
    rect(c, -6, -34, 12, 34, p.ink, 3);
    rect(c, -4, -30, 8, 22, '#bfe4f4', 2);
    rect(c, -9, -38, 18, 5, p.ink, 2);
    line(c, [[0, 0], [0, 14]], p.ink, 2);
    c.restore();
  }
  c.restore();
}

function shelf(c, P, k, center, p, variation) {
  const [x, y] = P(center, -186, 87);
  const a = k * 105;
  line(c, [[x - a / 2, y], [x + a / 2, y + 6 * k]], p.night, 8 * k);
  for (let i = 0; i < 5; i++) {
    const bx = x - a * .41 + i * a * .20;
    const height = k * (15 + (i + variation) % 3 * 5);
    rect(c, bx, y - height, 13 * k, height, i % 2 ? p.accent : p.ground, 2 * k);
    rect(c, bx + 2 * k, y - height + 5 * k, 9 * k, 4 * k, p.surface, k);
  }
}
let speak;

export function paint(c, { S, layout, p, time, motion, effect, age, status }) {
  const r = room(layout), { P, scale: k, w, h } = r;
  backdrop(c, w, h, p.sky, p.mid);
  const textured = p.pack === 'textured-wash';
  for (let i = 0; i < (textured ? 310 : 120); i++) {
    const x = seeded(i) * w, y = seeded(i + 330) * h;
    oval(c, x, y, textured ? 3 + (i % 9) * 2 : 1.1, textured ? 2 + i % 5 : 1.1, p.ink + (textured ? '13' : '25'));
  }
  const pavement = [[0, h * .68], [w * .52, h * .54], [w, h * .63], [w, h * .91], [w * .32, h * .85], [0, h * .94]];
  poly(c, pavement, p.ink + '18');
  line(c, pavement.slice(0, 3), p.surface + '68', 2);
  line(c, pavement.slice(3), p.surface + '68', 2);
  const deck = [[-310, -196], [298, -196], [298, 188], [-310, 188]];
  const wall = p.pack === 'template-default' ? art.wall : p.ground;
  for (let i = 0; i < 24; i++) {
    const angle = .09 * i - 1;
    const x = r.cx + Math.cos(angle) * 590 * k, y = r.cy + Math.sin(angle) * 295 * k;
    oval(c, x, y, (10 + i % 4 * 5) * k, (3 + i % 3) * k, p.night + '35');
  }
  const tint = status === 'lost' ? p.danger : p.ground;
  poly(c, deck.map(([x, y]) => P(x, y + 28, -49)), p.ink + '45');
  box(c, P, -306, -190, 609, 380, -32, 32, [tint, p.night, p.ink, p.ink]);
  for (let a = 0; a < 11; a++) for (let b = 0; b < 8; b++) {
    const x = -305 + a * 55, y = -189 + b * 47;
    poly(c, [P(x, y), P(x + 54, y), P(x + 54, y + 46), P(x, y + 46)],
      (a + b) % 2 ? p.surface + '24' : p.ink + '16');
  }
  poly(c, [P(-306, -190), P(303, -190), P(303, -190, 183), P(-306, -190, 183)], wall, p.night, 2);
  poly(c, [P(-306, -190), P(-306, 109), P(-306, 109, 103), P(-306, -190, 183)], p.mid, p.ink, 2);
  for (let i = 12; i < 160; i += 21) line(c, [P(-305, -190, i), P(303, -190, i)], p.ink + '25');
  for (const x of [-258, -63, 131]) {
    const corners = [P(x, -190, 57), P(x + 147, -190, 57), P(x + 147, -190, 152), P(x, -190, 152)];
    poly(c, corners, p.ink);
    poly(c, [P(x + 7, -190, 64), P(x + 140, -190, 64), P(x + 140, -190, 145), P(x + 7, -190, 145)],
      p.surface);
    for (const bx of [38, 92]) line(c, [P(x + bx, -190, 62), P(x + bx, -190, 148)], p.mid, k * 5);
    line(c, [P(x, -190, 108), P(x + 146, -190, 108)], p.mid, k * 5);
    poly(c, [P(x + 9, -189, 132), P(x + 82, -189, 145), P(x + 137, -189, 98), P(x + 137, -189, 73)], '#fff8d55a');
  }
  for (const [slot, x] of [-188, 4, 203].entries()) {
    shelf(c, P, k, x, p, slot);
    const [wx, wy] = P(x - 5, -163, 172);
    line(c, [[wx, wy - 18 * k], [wx, wy + 12 * k]], p.ink, 3 * k);
    poly(c, [[wx - 17 * k, wy + 14 * k], [wx - 8 * k, wy + 2 * k],
      [wx + 8 * k, wy + 2 * k], [wx + 19 * k, wy + 14 * k]], p.mid, p.ink, k);
    oval(c, wx, wy + 14 * k, 18 * k, 5 * k, p.surface);
  }
  const entry = [[-306, 54], [-234, 54], [-234, 162], [-306, 162]].map(([x, y]) => P(x, y, 1));
  poly(c, entry, p.accent, p.ink, k * 2);
  for (let i = 0; i < 5; i++) {
    const y = 74 + i * 13;
    line(c, [P(-300, y, 2), P(-239, y, 2)], p.surface + '85', k);
  }
  const guests = spread.map((i) => {
    const leaving = i < S.guest && S.last === effect?.id && age < 1000 && i === S.guest - 1;
    if (i < S.guest && !leaving) return null;
    const entering = effect?.newRound && age < 1120 && i >= S.guest;
    const u = entering ? Math.max(0, Math.min(1, age / 1000 - i * .04)) : 1;
    const exit = leaving ? Math.min(age / 950, 1) : 0;
    const [x, y] = P(sx[i] - (1 - u) * 48 - exit * 86, -89 - i * 12 + exit * 97);
    const xx = x + (motion ? Math.sin(time * 2 + i) * 5 * k : 0);
    worker(c, xx, y, k * 1.36, i, time, entering || leaving, p);
    if (leaving) rect(c, xx + 15 * k, y - 31 * k, 16 * k, 20 * k, p.ground, k);
    return [xx, y, 'guest-' + i, entering || leaving ? 'walk' : 'idle'];
  }).filter(Boolean);
  const dest = Number(effect?.id.at(-1));
  const idleX = -32 + Math.sin(time * 2) * 26;
  const active = Number.isInteger(dest) && dest < 3 && age < 1020;
  const walk = active ? Math.min(1, Math.max(0, age / 335)) : 0;
  const [ax, ay] = P(idleX + (active ? (sx[dest] - idleX) * (1 - (1 - walk) ** 2) : 0), 12);
  worker(c, ax, ay, k * 1.56, 3, time, active, p);
  for (let i = 0; i < 3; i++) {
    const x = sx[i], y = sy[i];
    box(c, P, x - 65, y, 131, 84, 0, 47, [p.surface, p.accent, p.ink, p.ink]);
    line(c, [P(x - 53, y + 84, 23), P(x + 52, y + 84, 23)], p.surface + '8a', 3 * k);
    prop(c, ...P(x, y + 34, 48), k, i, p, time);
    const [cx, cy] = P(x + 50, y + 46, 48);
    for (let j = 0; j < 3; j++) {
      rect(c, cx - j * 3 * k, cy - (9 + j * 5) * k, 17 * k, 5 * k, j % 2 ? p.ground : p.surface, 2 * k);
      line(c, [[cx - j * 3 * k, cy - (6 + j * 5) * k], [cx + (15 - j * 3) * k, cy - (6 + j * 5) * k]], p.ink, k);
    }
    const [ex, ey] = P(x - 44, y + 69, 48);
    rect(c, ex - 8 * k, ey - 9 * k, 20 * k, 10 * k, p.mid, 2 * k);
    line(c, [[ex - 6 * k, ey - 7 * k], [ex + 8 * k, ey - 7 * k]], p.surface, k);
  }
  if (S.notice === 'ticketDone' && age < 980) {
    const [qx, qy] = P(sx[Math.max(0, S.guest - 1)], -78, 58);
    const flight = Math.sin(Math.PI * Math.min(1, age / 880)) * 62 * k;
    rect(c, qx - 18 * k, qy - flight, 36 * k, 25 * k, p.ground, 4 * k);
    line(c, [[qx - 13 * k, qy + 6 * k - flight], [qx + 13 * k, qy + 6 * k - flight]], p.surface, 3 * k);
    sparks(c, qx, qy - flight, age, p.surface, k);
  }
  const mark = /^station-[0-2]$/.test(S.last) ? Number(S.last.at(-1)) : -1;
  if (mark >= 0) {
    const [x, y] = P(sx[mark] + 42, sy[mark] + 10, 101);
    oval(c, x, y, 12 * k, 12 * k, S.ok ? p.success : p.danger);
    const stroke = S.ok ? [[x - 5 * k, y], [x - k, y + 4 * k], [x + 6 * k, y - 5 * k]] :
      [[x - 5 * k, y], [x + 5 * k, y]];
    line(c, stroke, p.surface, 2.4 * k);
  }
  if (active) {
    const [fx, fy] = P(sx[dest], sy[dest] + 35, 92);
    sparks(c, fx, fy, age, effect.good ? '#fff3ad' : p.danger, k);
  }
  for (let i = 0; i < 12; i++) {
    const drift = motion ? (time * 20 + i * 29) % 300 : i * 25;
    oval(c, r.cx + (seeded(i + 20) - .5) * 275 * k, r.cy - (164 + drift) * k, (2 + i % 3) * k, (2 + i % 3) * k, p.surface + 'a0');
  }
  latest = {
    depth: Object.fromEntries([['origin', P(0, 0)], ['across', P(22, 0)], ['away', P(0, 22)], ['raised', P(0, 0, 22)]]
      .map(([id, [x, y]]) => [id, { x, y }])),
    actors: [[ax, ay, 'crew'], ...guests].map(([x, y, id, pose], i) => ({
      x, y: y - (i ? 97 : 126) * k, id, role: i ? 'npc' : 'player', height: (i ? 101 : 132) * k, revision: S.turn,
      state: i ? pose : age < 230 ? 'walk' : age < 650 ? 'work' : age < 860 ? 'react' : 'idle', action: i ? null : effect?.id,
    })),
  };
  latest.depth.mode = 'isometric';
  speak?.({ S, time, age, width: w, actors: latest.actors, palette: p, status });
}
let latest;
window.__GA_LIFE__ = () => latest;
