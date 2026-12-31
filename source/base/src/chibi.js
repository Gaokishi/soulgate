'use strict';
// ===================== ตัวละครสไตล์ชิบิ (หัวโต) + ชุดที่สวมจริงบนตัว =====================
const SKIN_TONES = ['#f8d8bc', '#e4ac7c', '#a86f48'];
const HAIR_COLORS = ['#4a2c1a', '#1e1e28', '#e0b44c', '#ece8f0', '#c8503c', '#5a8ad8'];
const HAIR_STYLE_NAMES = ['ผมสั้น', 'ผมยาว', 'ผมทรงแหลม'];
const MATERIALS = ['#a07a4a', '#a4acb8', '#6a90e0', '#e8bc40', '#b878f8']; // หนัง / เหล็ก / เหล็กกล้า / ทอง / คริสตัล
const MATERIAL_NAMES = ['Leather', 'Iron', 'Steel', 'Gold', 'Crystal'];
const matIndex = lvl => clamp(Math.floor((lvl - 1) / 20), 0, 4);
const gearColors = it => ({ main: MATERIALS[matIndex(it.lvl)], trim: rarityOf(it.rar).col });
const CLASS_TITLE = { Vanguard: 'นักรบแนวหน้า', Arcanist: 'จอมเวทอาคม', Stalker: 'พรานผู้ซุ่มล่า' };
const CLASS_OUTFIT = {
  Vanguard: { cloth: '#b8364a', trim: '#ffd86a', cape: '#3a3aa0', pads: true, ice: '#8ae8ff' },
  Arcanist: { cloth: '#4a52c8', trim: '#c8b4ff', robe: true, hat: true, cape: '#6a3ab8', ice: '#c8a0ff' },
  Stalker: { cloth: '#2f8a6a', trim: '#e8d890', hood: true, quiver: true, scarf: '#8a4ac8', ice: '#7af0c0' },
};
const NPC_OUTFIT = {
  Shop: { cloth: '#8a5a2a', trim: '#ffd86a', apron: '#e8d8b0', beard: '#3a2412', hair: 1 },
  Upgrade: { cloth: '#6c6c76', trim: '#ff9a3c', apron: '#3a3030', beard: '#5a2a10', skinIdx: 1, hair: 0, band: '#c8402a' },
  Reset: { cloth: '#7a3ac0', trim: '#f0d0ff', robe: true, hood: true, hairColor: '#f0f0f8' },
  Stash: { cloth: '#2a8a8a', trim: '#a0f0e0', hat: true, hair: 0, hairColor: '#1a2a2a' },
};

// desc: { outfit, hair, hc, skin, chest, helm, gloves, boots, amulet }  (gear = {main,trim})
function playerDesc(save2) {
  const L = save2.look || { hair: 0, hc: 0, skin: 0 }, eq = save2.eq || {};
  return { eye: EYE_COLORS[save2.cls || 'Vanguard'], outfit: CLASS_OUTFIT[save2.cls || 'Vanguard'], hair: L.hair, hairColor: HAIR_COLORS[L.hc], skin: SKIN_TONES[L.skin],
    chest: eq.Chest ? gearColors(eq.Chest) : null, helm: eq.Helmet ? gearColors(eq.Helmet) : null, gloves: eq.Gloves ? gearColors(eq.Gloves) : null,
    boots: eq.Boots ? gearColors(eq.Boots) : null, amulet: eq.Amulet ? gearColors(eq.Amulet) : null, ring: !!(eq.Ring1 || eq.Ring2) };
}
function npcDesc(k) { const o = NPC_OUTFIT[k]; return { eye: ({ Shop: '#8a5a2a', Upgrade: '#c84a2a', Reset: '#a04ae8', Stash: '#2aa8a0' })[k], outfit: o, hair: o.hair || 0, hairColor: o.hairColor || '#4a2c1a', skin: SKIN_TONES[o.skinIdx || 0] }; }

const EYE_COLORS = { Vanguard: '#d8742a', Arcanist: '#4a7ae8', Stalker: '#3ea85a' };
