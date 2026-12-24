/* Гости. У каждого свой силуэт: рост, плечи, причёска и вещь, по которой его узнают. */
import { FONT, MONO, cupArt } from './art.js?v=20';
const INK = '#4a2a1d', TAU = Math.PI * 2;
const fs = (c, f, s = INK, w = 4) => { if (f) { c.fillStyle = f; c.fill(); } if (s) { c.strokeStyle = s; c.lineWidth = w; c.stroke(); } };
const box = (c, x, y, w, h, r, f, s, lw) => { c.beginPath(); c.roundRect(x, y, w, h, r); fs(c, f, s, lw); };
const oval = (c, x, y, rx, ry, f, s, lw, a = 0) => { c.beginPath(); c.ellipse(x, y, rx, ry, a, 0, TAU); fs(c, f, s, lw); };
// Контуры одежды и причёсок постоянны. Подвижные части рисуются прямо на холсте.
const outlines = new Map();
function path(c, d, f, s = INK, w = 4) {
  let p = outlines.get(d);
  if (!p) { p = new Path2D(d); outlines.set(d, p); }
  if (f) { c.fillStyle = f; c.fill(p); }
  if (s) { c.strokeStyle = s; c.lineWidth = w; c.stroke(p); }
}
const LIGHT = 'rgba(255,247,208,.42)', SHADE = 'rgba(78,29,14,.19)', GLOSS = 'rgba(255,222,189,.21)';
function glasses(c, round) {
  path(c, 'M-46-1l10 3M-5 2q5-4 10 0M36 2l10-3', null, INK, 4);
  for (const side of [-1, 1]) {
    const x = side * 21;
    if (round) oval(c, x, 4, 17, 17, 'rgba(204,248,255,.16)', INK, 4);
    else box(c, x - 16, -9, 32, 26, 10, 'rgba(204,248,255,.16)', INK, 4);
    c.beginPath(); c.moveTo(x - 6, -5); c.lineTo(x - 11, 2); fs(c, null, '#fffaf1', 3);
  }
}

/* h — рост головы над стойкой, w — полуширина плеч. */
const LOOK = {
  student: { h: 238, w: 62, skin: '#f0c39c', top: '#f2b63c', dark: '#d2922a', hair: '#3a2418',
    back(c) { box(c, -78, -170, 156, 150, 40, '#3d6fb5'); box(c, -86, -120, 26, 80, 12, '#2f5a97'); box(c, 60, -120, 26, 80, 12, '#2f5a97'); },
    hairBack(c) { oval(c, 0, -14, 57, 56, this.hair); },
    hairTop(c) {
      path(c, 'M-54-8q-12-44 18-56q-4-10 8-12q4 8 12 6q12-12 30-2q-2 8 4 8q34 10 32 54q-14-26-34-30q8 14 4 18q-20-18-44-18q2 10-6 12q-16 4-24 20z', this.hair);
      path(c, 'M-47-37q3-14 16-20M-32-47l6-5M-13-61q16-6 26 4', null, GLOSS, 5);
      path(c, 'M-22-43q18 0 32 11M23-45q13 6 19 15', null, '#251711', 3);
    },
    front(c) {
      path(c, 'M-26-47h52l14 24v15h-80v-15z', this.dark, SHADE, 3);
      path(c, 'M-25-150q25 24 50 0l17 9-17 14-25-9-25 9-17-14z', this.dark, INK, 3);
      path(c, 'M-13-137v31M13-137v25', null, '#fff6df', 4);
      path(c, 'M-13-107v6M13-113v6', null, INK, 4);
      for (const side of [-1, 1]) {
        c.save(); c.scale(side, 1);
        path(c, 'M34-147q9 28 3 92', null, '#27436e', 16);
        path(c, 'M34-147q9 28 3 92', null, '#497fc4', 10);
        box(c, 28, -84, 20, 14, 3, '#a8ced9', INK, 3);
        path(c, 'M34-77h8', null, '#27436e', 3); c.restore();
      }
      oval(c, -38, -112, 9, 9, '#fff7d7', INK, 2.5);
      path(c, 'M-41-114v-1M-35-114v-1M-42-110q4 5 8 0', null, '#e96f51', 2.5);
    },
    item: 'schedule' },
  courier: { h: 262, w: 68, skin: '#d9a273', top: '#2aa79f', dark: '#1c7f79', hair: '#2b1b14',
    back(c) {
      box(c, -96, -246, 192, 178, 16, '#ef6f53');
      box(c, -96, -246, 192, 42, 13, '#ff9479'); path(c, 'M-83-235h165', null, LIGHT, 5);
      path(c, 'M-79-202v122M79-202v122', null, SHADE, 5);
      path(c, 'M-86-151l13-9m-13 23 13-9M86-151l-13-9m13 23-13-9', null, '#ffe7a8', 6);
    },
    hairBack(c) { oval(c, 0, -4, 52, 48, this.hair); },
    hairTop(c) {
      path(c, 'M-56-20q0-52 56-54q56 2 56 54z', '#ffd257');
      path(c, 'M-20-70q-6 24-4 46M20-70q6 24 4 46', null, '#e8ab2c', 5);
      path(c, 'M-46-40q2-10 13-17M-9-65h11', null, '#fff1a9', 5);
      path(c, 'M-10-40l9-8-8-8M2-40l9-8-8-8', null, '#c75236', 5);
      path(c, 'M-60-26h120q16 0 24 11h-150q-6-8 6-11z', '#e8ab2c');
      path(c, 'M-46-13q-2 40 24 58M46-13q2 40-24 58', null, INK, 5);
    },
    front(c) {
      path(c, 'M-46-150L-36-30M46-150L36-30', null, '#17504a', 12);
      path(c, 'M-28-149l28 15 28-15v18l-28 13-28-13z', this.dark, INK, 3);
      path(c, 'M-60-78h120', null, '#ffd257', 13);
      path(c, 'M-60-78h120', null, '#fff2ab', 4);
      path(c, 'M0-135v130', null, '#165054', 5);
      box(c, -4, -125, 8, 14, 3, '#e9f4ec', INK, 2);
      c.fillStyle = '#fff'; c.font = `800 15px ${FONT}`; c.textAlign = 'center'; c.fillText('ЖОЛ', 24, -97);
    },
    item: 'phone' },
  aigul: { h: 214, w: 80, skin: '#eab68d', top: '#c94f6d', dark: '#a43a56', hair: '#4b2a1c',
    back(c) {}, hairBack(c) { oval(c, 0, -66, 34, 30, this.hair); oval(c, 0, -10, 58, 56, this.hair); },
    hairTop(c) {
      path(c, 'M-56 0q-6-58 56-60q62 2 56 60q-12-34-42-40q-38 4-70 40z', this.hair);
      path(c, 'M-26-78q26 16 52 0', null, '#f2b63c', 7);
      path(c, 'M-42-30q13-18 34-20M-21-82q8-8 18-7', null, GLOSS, 6);
      path(c, 'M19-50q14 3 22 15M-37-24q12-13 26-17', null, GLOSS, 3);
    },
    face(c) {
      for (const x of [-54, 54]) {
        oval(c, x, 20, 4, 4, '#ffd257', INK, 2);
        oval(c, x, 31, 6, 8, '#2aa79f', INK, 2.5); oval(c, x - 1, 29, 2, 3, '#fff3c3', null);
      }
    },
    front(c) {
      path(c, 'M-64-142q64 54 128 0l8 30q-70 56-144 0z', '#f6d27a');
      path(c, 'M-59-128q56 42 116 1', null, '#fff1bc', 4);
      path(c, 'M26-112l34 76-34 6-22-70z', '#f6d27a');
      path(c, 'M26-112l34 76-9 2-29-71z', SHADE, null);
      path(c, 'M29-28l3 9M38-30l4 9M48-32l4 9M56-34l4 9', null, '#f6d27a', 4);
      for (const [x, y] of [[-40, -112], [-14, -98], [23, -88], [40, -112], [33, -64]]) {
        oval(c, x, y, 7, 7, '#21897e', null); oval(c, x, y, 3, 3, '#fff8d4', null);
      }
      path(c, 'M-38-65h24q3 22-12 22t-12-22z', this.dark, SHADE, 3);
    },
    item: 'wave' },
  saule: { h: 246, w: 60, skin: '#f3cba6', top: '#6a5acd', dark: '#5042ab', hair: '#2a1a22',
    back(c, swing) {
      c.translate(35, -270); c.rotate(swing * 0.065);
      path(c, 'M0 0q60 20 42 140q-2 26-20 32q8-90-40-130z', this.hair);
      path(c, 'M17 13q27 23 21 81', null, GLOSS, 5);
      path(c, 'M5 0l-10 26', null, '#8fe3da', 9);
    },
    hairBack(c) { oval(c, 0, -8, 56, 55, this.hair); },
    hairTop(c) {
      path(c, 'M-55 4q-8-62 56-64q60 2 54 62q-8-26-26-42q-29 17-53 20q-18 4-31 24z', this.hair);
      path(c, 'M-43-24q14-23 40-26M-26-28q12-5 20-11M30-46q6 3 11 11', null, GLOSS, 5);
      path(c, 'M-42-23l7 8M-36-29l8 9', null, '#8fe3da', 4);
    },
    face(c) { oval(c, -53, 26, 4, 7, '#8fe3da', INK, 2.5); oval(c, 53, 24, 4, 4, '#8fe3da', INK, 2); },
    front(c) {
      path(c, 'M-26-152l26 40 26-40 18 12-32 58h-24l-32-58z', '#fff6df');
      path(c, 'M-36-140l16 37 20-9 20 9 16-37', null, '#caac8e', 3);
      path(c, 'M0-82v80', null, '#5042ab', 5);
      for (const y of [-60, -30]) oval(c, 12, y, 5, 5, '#f2b63c', INK, 2.5);
      path(c, 'M-56-140q30 60 88 138', null, INK, 14);
      path(c, 'M-56-140q30 60 88 138', null, '#b87443', 9);
      c.save(); c.translate(-23, -83); c.rotate(-0.56); box(c, -8, -9, 16, 18, 3, null, '#ffcd64', 4); c.restore();
    },
    item: 'phone' },
  architect: { h: 292, w: 54, skin: '#f6d3b4', top: '#31473f', dark: '#22332d', hair: '#c96a3a',
    back(c) {
      c.rotate(-0.35); box(c, -20, -280, 44, 235, 12, '#f4ead6');
      path(c, 'M10-269v186', null, SHADE, 9);
      box(c, -24, -292, 52, 26, 9, '#e96f51');
      path(c, 'M-13-283h18', null, LIGHT, 5);
      box(c, -21, -215, 46, 16, 5, '#427971', INK, 3);
    },
    hairBack(c) { path(c, 'M-60 40q-14-100 60-104q74 4 60 104z', this.hair); },
    hairTop(c) {
      path(c, 'M-54 6q-2-60 54-62q56 2 54 62q-4-24-12-30q-40 8-84 0q-8 6-12 30z', this.hair);
      path(c, 'M-39-29q8-14 22-16M-25-30l5-6M-11-30l4-9', null, LIGHT, 4);
      path(c, 'M15-43q7 5 9 15M31-38l4 10', null, SHADE, 4);
    },
    face(c) { glasses(c, true); },
    front(c) {
      path(c, 'M-32-85l-3-25M-23-85v-19', null, '#f2b63c', 4);
      box(c, -39, -89, 23, 32, 5, this.dark, '#49705c', 2.5);
      path(c, 'M-36-150q36 30 72 0v28q-36 26-72 0z', '#e96f51');
      path(c, 'M14-128l12 70-24 2-4-66z', '#e96f51');
      path(c, 'M4-72l18-2M4-65l19-2M-29-131q11 8 21 9', null, '#fff6df', 3);
    },
    item: 'phone' },
  runner: { h: 252, w: 64, skin: '#c98d5f', top: '#7ed0f0', dark: '#4fa9d0', hair: '#1f1512',
    neck: 'M-17-178V-162Q-17-156-27-155C-24-139-14-130 0-130S24-139 27-155Q17-156 17-162V-178Z',
    back() {}, hairBack(c) { oval(c, 0, -8, 54, 52, this.hair); },
    hairTop(c) {
      path(c, 'M-52-14q-2-48 52-50q54 2 52 50q-50-18-104 0z', this.hair);
      path(c, 'M-39-35q8-13 21-16M-24-39l8-5', null, GLOSS, 5);
      path(c, 'M-55-26q55-20 110 0l2 18q-56-20-114 0z', '#ff6b57');
      path(c, 'M-49-20q44-16 96 0', null, '#ffb78a', 3);
    },
    face(c) {
      for (const x of [-56, 56]) {
        oval(c, x, 14, 7, 9, '#fff', INK, 3); box(c, x - 3, 16, 6, 14, 3, '#f6fafb', INK, 2);
      }
    },
    front(c) {
      path(c, 'M-34-151C-29-133-16-123 0-123S29-133 34-151M-48-111l9 92M48-111l-9 92', null, '#e6f9ff', 4);
      box(c, -31, -94, 62, 54, 7, '#f7fbf7', '#2c80aa', 3);
      path(c, 'M-25-85h50', null, '#ff6b57', 6);
      c.fillStyle = INK; c.font = `800 34px ${FONT}`; c.textAlign = 'center'; c.fillText('21', 0, -49);
    },
    item: 'watch' },
  grandpa: { h: 218, w: 74, skin: '#e2b088', top: '#7a6a55', dark: '#5d503f', hair: '#e9e6df',
    neck: 'M-17-178v25l17 26 17-26v-25z',
    back() {}, hairBack(c) { oval(c, 0, 2, 56, 48, this.hair); },
    hairTop(c) { path(c, 'M-50-20q2-46 50-48q48 2 50 48q-50-16-100 0z', '#22536b'); path(c, 'M-52-22q52-18 104 0v12q-52-18-104 0z', '#f2b63c'); [-24, 0, 24].forEach(x => path(c, `M${x - 9}-42q9-14 18 0q-9 10-18 0z`, null, '#f2d38a', 3)); },
    face(c) {
      path(c, 'M-34 30q16-14 34-6q18-8 34 6q-12 9-34 0q-22 9-34 0z', '#f7f5ef', INK, 3);
      path(c, 'M-34-10q12-7 24-1M34-10q-12-7-24-1', null, '#f7f5ef', 6);
      path(c, 'M-37 8l6-2M-36 13l6-3M37 8l-6-2M36 13l-6-3', null, SHADE, 2.5);
    },
    front(c) {
      path(c, 'M-38-147l38 68 38-68M-42-146l42 78 42-78M0-74v66', null, this.dark, 5);
      path(c, 'M-28-147l11-6 17 26 17-26 11 6-8 33-20-13-20 13z', '#fff6df', INK, 3);
      for (const y of [-62, -34]) oval(c, 9, y, 5, 5, '#e8d3a0', INK, 2.5);
      path(c, 'M-55-84h23v34h-23z', null, this.dark, 3); path(c, 'M-55-78h22', null, '#ceb59c', 2.5);
    },
    item: 'paper' },
  musician: { h: 240, w: 58, skin: '#eebf96', top: '#e96f51', dark: '#c5523a', hair: '#241713',
    back(c) {
      c.translate(-52, -40); c.rotate(-0.2);
      path(c, 'M-12-290h24l6 130q40 26 32 84q-8 54-50 54t-50-54q-8-58 32-84z', '#bc6d3e');
      path(c, 'M-6-280h12l3 130h-18z', '#684535', null);
      path(c, 'M-21-262h42M-21-277h42', null, INK, 7);
      c.fillStyle = '#d59a68';
      for (let y = -245; y < -152; y += 15) c.fillRect(-7, y, 14, 3);
      oval(c, 0, -101, 16, 16, INK, '#ffce7c', 5);
      path(c, 'M-16-61h32', null, INK, 6);
      path(c, 'M-2-267v206M2-280v219', null, '#fbd487', 1.5);
    },
    hairBack(c) { path(c, 'M-58 0q-6-62 58-64q64 2 58 64l4 104h-24l-4-60h-68l-4 60h-24z', this.hair); },
    hairTop(c) {
      path(c, 'M-55 10q-6-66 55-68q61 2 55 68q-8-30-12-36h-86q-6 8-12 36z', this.hair);
      path(c, 'M-39-32q6-10 16-14M-24-33l5-7M24-41l5 7', null, GLOSS, 4);
      path(c, 'M-10-46l10 10 10-10-10-10z', '#8fe3da', '#eab85c', 3);
    },
    face(c) { for (const x of [-52, 52]) oval(c, x, 25, 5, 8, '#ffc156', INK, 2.5); },
    front(c) { path(c, 'M-30-150q30 34 60 0', null, '#ffd257', 7); path(c, 'M-24-70q12-16 24 0q12-16 24 0q-12 18-24 6q-12 12-24-6z', null, '#ffd257', 4); },
    item: 'phone' },
  gamer: { h: 226, w: 66, skin: '#f7d6bd', top: '#5b4b8a', dark: '#43366b', hair: '#ff8fb0',
    back(c) { path(c, 'M-60-160q60-50 120 0l14 40h-148z', '#43366b'); }, hairBack(c) { path(c, 'M-60 44q-8-104 60-106q68 2 60 106q-14 8-26 0h-68q-12 8-26 0z', this.hair); },
    hairTop(c) {
      path(c, 'M-54 4q-4-58 54-60q58 2 54 60q-4-20-10-26h-88q-6 6-10 26z', this.hair);
      path(c, 'M-58-2q-8-70 58-72q66 2 58 72', null, INK, 15);
      path(c, 'M-58-2q-8-70 58-72q66 2 58 72', null, '#8fe3da', 8);
      path(c, 'M-41-32q7-12 22-14M-24-31l6-6M-7-33l2-7', null, LIGHT, 5);
      for (const x of [-61, 61]) {
        box(c, x - 13, -14, 26, 46, 12, '#8fe3da');
        oval(c, x, 9, 8, 15, '#47b9bb', null);
        path(c, `M${x - 4} 10l4-5 4 5-4 4z`, '#fff6e3', null);
      }
    },
    front(c) {
      path(c, 'M-38-147q38 22 76 0l-15 18-25 5-24-7z', this.dark, INK, 3);
      box(c, -36, -104, 72, 40, 19, this.dark, INK, 3);
      path(c, 'M-24-84h18M-15-93v18', null, '#ffd257', 7);
      oval(c, 12, -89, 5, 5, '#ff8fb0', null); oval(c, 23, -80, 5, 5, '#8fe3da', null);
      path(c, 'M-16-139l-4 23M16-139l4 23', null, '#fff', 4);
    },
    item: 'phone' },
  dana: { h: 240, w: 60, skin: '#f0c49e', top: '#1fa79e', dark: '#15807a', hair: '#33201a',
    back() {}, hairBack(c) { path(c, 'M-60 40q-12-102 60-104q72 2 60 104q-16 10-30 0h-60q-14 10-30 0z', this.hair); },
    hairTop(c) {
      path(c, 'M-55 8q-4-64 55-66q59 2 55 66q-8-24-20-44q-29 13-63 16q-18 2-27 28z', this.hair);
      path(c, 'M-37-29q10-14 25-16M-20-30l9-5M26-45q8 2 13 10', null, GLOSS, 5);
    },
    face(c) { glasses(c, false); for (const x of [-53, 53]) oval(c, x, 23, 5, 5, '#ffd257', INK, 2.5); },
    front(c) { path(c, 'M-24-152l24 44 24-44 16 10-30 62h-20l-30-62z', '#fff6df'); path(c, 'M-26-146l18 70M26-146l-18 70', null, '#f2b63c', 5); box(c, -20, -80, 40, 48, 6, '#fff'); c.fillStyle = '#e96f51'; c.font = `800 18px ${FONT}`; c.textAlign = 'center'; c.fillText('QA', 0, -50); },
    item: null },
};
const headY = L => L.h / 240 * 178 + 50;
export const heightOf = key => headY(LOOK[key]) + 70;

function face(c, g, look, time, glance) {
  const mood = g.mood || 'calm', happy = mood === 'happy';
  const blink = (time * 0.31 + (g.seed || 0) * 0.37) % 1 < 0.035;
  const dx = g.walk ? (g.dir || 1) * 3 : glance * 2.5;
  for (const x of [-31, 31]) {
    oval(c, x, 23, 11, 7, happy ? 'rgba(231,87,65,.43)' : 'rgba(231,87,65,.27)', null);
    oval(c, x - 3, 21, 3, 1.7, LIGHT, null);
  }
  for (const x of [-20, 20]) {
    if (blink || happy) {
      c.beginPath(); c.arc(x, happy ? 7 : 2, 8, happy ? Math.PI + 0.3 : 0.3, happy ? TAU - 0.3 : Math.PI - 0.3); fs(c, null, INK, 4.5);
    } else {
      const y = 4 + glance * 2;
      oval(c, x + dx, y, 6.5, 8.5, '#382119', null);
      oval(c, x + dx, y + 4, 4.1, 2.8, '#885033', null);
      oval(c, x + dx - 2, y - 3, 2.5, 2.7, '#fff', null);
    }
  }
  const upset = mood === 'worried' || mood === 'sad';
  if (look !== LOOK.grandpa) {
    const brow = look === LOOK.gamer ? '#cc587a' : look === LOOK.architect ? '#995130' : look.hair;
    path(c, upset ? 'M-29-9q10-1 17-8M29-9q-10-1-17-8' : 'M-29-12q9-5 17-1M29-12q-9-5-17-1', null, brow, 4.5);
  }
  path(c, 'M-3 14q4 6 7 0', null, 'rgba(120,60,30,.66)', 3);
  c.save();
  if (look === LOOK.grandpa) c.translate(0, 5);
  if (happy) {
    path(c, 'M-15 27q15 3 30 0q-4 18-15 18t-15-18z', '#8b3024', INK, 3.5);
    path(c, 'M-8 39q8-6 16 0q-8 9-16 0z', '#f3917e', null);
    path(c, 'M-11 29q11 2 22 0l-2 4h-18z', '#fff6df', null);
  } else if (mood === 'worried') oval(c, 0, 34, 7, 6, '#9e382a', INK, 3.5);
  else if (mood === 'sad') path(c, 'M-10 38q10-11 20 0', null, INK, 4);
  else if (g.say?.key === 'hello' && g.sayT > 7 && Math.sin(g.sayT * 21) > -0.25) {
    path(c, 'M-10 30q10 3 20 0q-10 19-20 0z', '#ce6856', INK, 3);
  } else path(c, 'M-11 29q11 14 22 0', null, INK, 4);
  c.restore();
  look.face?.(c);
}

function phone(c, no) {
  box(c, -23, -79, 46, 82, 11, '#36525a');
  box(c, -18, -71, 36, 64, 5, '#fff9e9', null);
  path(c, 'M-4-75h8', null, '#adc6be', 2);
  if (!no) return;
  box(c, -18, -71, 36, 10, 3, '#2aa79f', null);
  c.fillStyle = INK; c.font = `800 22px ${MONO}`; c.textAlign = 'center'; c.textBaseline = 'middle';
  c.fillText(no, 0, -45, 31);
  path(c, 'M-11-30h22M-11-23H1', null, '#6daaa7', 3);
}

function page(c, paper) {
  if (paper) {
    box(c, -35, -75, 72, 80, 3, '#f7ebcd');
    path(c, 'M-29-68h58', null, '#8c4b2d', 7);
    box(c, -28, -58, 24, 21, 2, '#94c9cf', null);
    path(c, 'M-28-37l8-15 5 8 6-5 5 12z', '#477863', null);
    c.fillStyle = '#958468';
    for (let i = 0; i < 6; i++) {
      if (i > 2) c.fillRect(-28, -58 + i * 9, 24, 4);
      c.fillRect(4, -58 + i * 9, i % 3 === 2 ? 15 : 25, 4);
    }
    path(c, 'M0-60v54', null, SHADE, 2);
  } else {
    box(c, -27, -73, 54, 80, 5, '#fffaf0');
    for (let i = -15; i <= 15; i += 10) box(c, i - 2, -78, 4, 11, 2, '#3e5658', null);
    for (let i = 0; i < 4; i++) {
      box(c, -20, -61 + i * 15, 10, 10, 3, ['#ef6f53', '#2aa79f', '#f2b63c', '#6a5acd'][i], null);
      c.fillStyle = '#8b7f6c'; c.fillRect(-5, -59 + i * 15, i % 2 ? 18 : 24, 5);
    }
  }
}

function sleeve(c, L, x0, y0, elbowX, elbowY, x, y) {
  c.beginPath(); c.moveTo(x0, y0); c.quadraticCurveTo(elbowX, elbowY, x, y);
  fs(c, null, INK, 35); fs(c, null, L.dark, 27);
  c.beginPath(); c.moveTo(x0 - 3, y0 - 4); c.quadraticCurveTo((elbowX + x0) / 2 - 6, (elbowY + y0) / 2, (x0 + 2 * elbowX + x) / 4 - 5, (y0 + 2 * elbowY + y) / 4);
  fs(c, null, 'rgba(255,238,208,.23)', 5);
}

function hand(c, g, L, no, swing, wave, cup) {
  if (wave > 0.01) {
    c.rotate(Math.sin(g.sayT * 9) * 0.28 * wave);
    path(c, 'M-10 8Q-20 0-21-12q0-7 6-5l4 7v-16q3-7 7-1v-4q4-8 8 0v3q6-6 8 2v5q5-5 6 2l-1 17Q15 11 7 12z', L.skin, INK, 3);
    path(c, 'M-11-10q8-3 10 6M-4-27v10M4-28v11M12-21v6', null, '#ab6843', 2);
    path(c, 'M-10 9q10 6 20 0', null, '#ffcf5e', 5);
    return;
  }
  if (cup) {
    cupArt(c, 0, 12, cup, { flat: true, scale: 0.62 });
    if (cup === g.secondCup) c.scale(-1, 1);
  } else {
    c.rotate(-0.09 + swing * 0.025);
    if (L.item === 'phone') phone(c, no);
    if (L.item === 'schedule' || L.item === 'paper') page(c, L.item === 'paper');
    if (L.item === 'watch') {
      c.save(); c.translate(9, 19); c.rotate(-0.5);
      box(c, -16, -8, 32, 16, 5, '#385269', INK, 3);
      box(c, -11, -12, 22, 24, 7, '#163c4d', INK, 3);
      path(c, 'M-7 1h4l3-6 3 9 2-4h2', null, '#aef2dd', 2.5);
      c.restore();
    }
  }
  path(c, 'M11 9q-7 6-18 2q-9-3-7-13q1-8 9-9l-1-5q0-6 7-4l11 9q7 11-1 20z', L.skin, INK, 3.5);
  path(c, 'M-6-11l8 1M-12-4l6 1M-12 3l6 1', null, 'rgba(110,49,28,.5)', 2.4);
}

export function guestArt(c, g, time, no) {
  const L = LOOK[g.key], seed = g.seed || 0, s = L.h / 240, w = L.w;
  const breath = Math.sin(time * 1.8 + seed);
  const swing = g.walk ? Math.sin(time * 9 + seed) : breath * 0.3;
  const step = g.walk ? Math.abs(swing) * 8 : breath * 2;
  const lean = g.walk ? (g.dir || 1) * 0.035 : 0;
  const glance = g.state === 'pickup' && !g.walk && !g.say && L.item !== 'wave'
    ? Math.max(0, Math.sin(time * 1.12 + seed) * 5 - 4) : 0;
  const wave = L.item === 'wave' && g.say?.key === 'hello' && !g.walk
    ? Math.min(1, Math.max(0, (g.sayT - 6.5) * 3), (9 - g.sayT) * 4) : 0;
  c.save(); c.translate(g.x, 14 - step); c.rotate(lean);
  c.lineCap = c.lineJoin = 'round'; c.textBaseline = 'alphabetic';

  c.save(); c.scale(1, s); L.back(c, swing); c.restore();
  c.save(); c.scale(1, s);
  path(c, `M${-w * 0.5}-158Q${-w - 8}-152 ${-w - 6}-96L${-w - 10} 30H${w + 10}L${w + 6}-96Q${w + 8}-152 ${w * 0.5}-158Q0-140 ${-w * 0.5}-158Z`, L.top);
  c.beginPath(); c.moveTo(w * 0.35, -156); c.quadraticCurveTo(w + 8, -152, w + 5, -96);
  c.lineTo(w + 9, 30); c.lineTo(w * 0.62, 30); c.quadraticCurveTo(w * 0.9, -80, w * 0.35, -156);
  fs(c, 'rgba(56,17,12,.12)', null);
  // Шею и открытую часть груди рисуем одним контуром до края горловины.
  path(c, L.neck || 'M-17-178v26q17 16 34 0v-26z', L.skin);
  path(c, 'M-16-174H16V-158Q-3-156-16-163Z', SHADE, null);
  L.front(c); c.restore();

  // Рука, предмет и рукав движутся вместе. При ходьбе стакан остаётся вертикальным.
  if (g.secondCup) {
    const x = -w - 19 + swing * 3, y = -85 * s - swing * 4;
    sleeve(c, L, -w + 3, -124 * s, -w - 35, -35 * s, x, y + 8);
    c.save(); c.translate(x, y); c.rotate(-lean);
    hand(c, g, L, no, swing, 0, g.secondCup);
    c.restore();
  } else {
    const left = -w - 6 + swing * 10;
    sleeve(c, L, -w + 2, -126 * s, -w - 25, -89 * s, left, -37 * s);
    oval(c, left, -25 * s, 13, 15, L.skin, INK, 3.5);
    box(c, left - 15, -48 * s, 30, 15, 5, L.top, INK, 3);
  }
  const watch = L.item === 'watch' && !g.cup;
  const hx = w + (watch ? -10 : 19) - swing * 3 + wave * 5;
  const hy = (-85 - wave * 104 - glance * 12) * s + swing * 4;
  sleeve(c, L, w - 3, -124 * s, w + 35, -35 * s, hx, hy + 8);

  c.save(); c.translate(0, -headY(L) + breath * 1.3 + glance * 2);
  c.rotate(g.mood === 'worried' ? 0.075 : g.mood === 'sad' ? -0.06 : glance * 0.09 + swing * 0.017);
  L.hairBack(c);
  for (const x of [-50, 50]) {
    oval(c, x, 10, 9, 13, L.skin);
    oval(c, x, 11, 5, 7, SHADE, null);
  }
  path(c, 'M-50-6q0-48 50-48t50 48q2 34-14 50q-16 16-36 16t-36-16q-16-16-14-50z', L.skin);
  path(c, 'M38-37q13 12 10 45Q43 57-3 58q-21-2-33-17Q-1 63 28 36q23-19 10-73z', 'rgba(147,60,31,.14)', null);
  path(c, 'M-41-16q-7 11-3 26', null, LIGHT, 4);
  face(c, g, L, time, glance); L.hairTop(c);
  c.restore();
  c.save(); c.translate(hx, hy);
  // В старых сохранениях записан только размер стакана.
  const cup = g.drinkCup || (g.cup && { size: g.cup, coffee: 0.3, water: 0, milk: 0.4, foam: 0.2, syrup: 0 });
  if (cup) c.rotate(-lean);
  hand(c, g, L, no, swing, wave, cup);
  c.restore(); c.restore();
}

/* Тот же портрет для талона и реплик. Оставляем место для пучка и наушников. */
export function portrait(canvas, key, mood = 'calm') {
  const c = canvas.getContext('2d'), k = canvas.width / 150, L = LOOK[key];
  c.setTransform(k, 0, 0, k, 0, 0); c.clearRect(0, 0, 150, 150);
  c.beginPath(); c.arc(75, 75, 73, 0, TAU); c.fillStyle = key === 'dana' ? '#d8f1ec' : '#ffe2ae'; c.fill(); c.save(); c.clip();
  const scale = key === 'aigul' ? 0.84 : 0.92;
  c.translate(75, (key === 'aigul' ? 87 : 79) + (headY(L) - 12) * scale);
  c.scale(scale, scale); guestArt(c, { key, x: 0, mood, seed: 1 }, 0.5); c.restore();
}
