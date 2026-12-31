'use strict';
// ===================== ข้อมูลเกม (แปลงจาก Roblox v3) =====================
let RS = 2; // พิกเซลจอต่อ 1 หน่วยเกม (2 = คมชัด, 1 = โหมดลดเอฟเฟกต์)
let VIEW_W = 640, VIEW_H = 360; // ปรับตามสัดส่วนจอจริงใน resize()
const MAX_LEVEL = 100, STAGES = 20;
const BAG_SIZE = 30, STASH_SIZE = 60, MAX_UPGRADE = 10, SHOP_SIZE = 8;
const SAVE_KEY = 'pixel-arpg-v2';

const $ = (s, r = document) => r.querySelector(s);
const rnd = (a, b) => a + Math.random() * (b - a);
const ri = (a, b) => Math.floor(rnd(a, b + 1));
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const fmt = n => Math.round(n).toLocaleString('en-US');
const pick = arr => arr[Math.floor(Math.random() * arr.length)];
function seeded(seed) { let s = seed >>> 0; return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296); }

// ---------- สูตรเศรษฐกิจ ----------
const XpForLevel = l => Math.floor(40 * Math.pow(l, 1.5));
const StageMinLevel = s => (s - 1) * 5 + 1;
const StageMaxLevel = s => s * 5;
const MonsterXp = s => Math.max(2, Math.floor(XpForLevel(5 * s - 2) / 220));
const GoldPerKill = s => 3 + 2 * s;
const SoulsPerKill = s => 8 + 4 * s;
// ปรับจากการจำลองบอทเล่นจริง 3 อาชีพ: ต้องฟาร์มซ้ำเฉลี่ยราว 2–4 รอบต่อด่าน
// ผ่อนด่านแรก ๆ (ด่าน 1-5) แล้วกลับมาเท่าเดิมตั้งแต่ด่าน 6
const EARLY_HP = [0.82, 0.86, 0.87, 0.92, 0.94, 1], EARLY_DMG = [0.66, 0.73, 0.68, 0.74, 0.78, 0.94];
// สายประชิดต้องยืนแลก: รับดาเมจน้อยลงช่วงต้น 20% แล้วค่อย ๆ หมดที่ด่าน 10
const meleeGuard = s => 1 - 0.2 * clamp((10 - s) / 5, 0, 1);
const EnemyHpScale = s => 1.4 * Math.pow(1.245, s - 1) * Math.min(20, 1 + (s - 1) * 2) * EARLY_HP[Math.min(s, 6) - 1];
const EnemyDmgScale = s => 1.15 * Math.pow(1.18, s - 1) * Math.min(24, 1 + (s - 1) * 2.3) * EARLY_DMG[Math.min(s, 6) - 1];
const SoulCost = k => Math.floor(100 * Math.pow(1.25, k - 1));
const ResetCost = n => (n <= 0 ? 0 : Math.floor(60 * n * (1 + n / 5)));
const MasteryXp = l => Math.floor(25 * Math.pow(l, 1.5));
// อาวุธดรอปจากบอสตัวไหนก็ได้ (สุ่มจากที่ยังไม่มี) โอกาสต่ำ + pity เพิ่มทีละนิดเมื่อไม่ดรอป
const WEAPON_DROP = { base: 0.08, pity: 0.01, max: 0.5 };

// ---------- โซนและสี ----------
const ZONES = [
  { id: 'Forest', name: 'Sunlit Forest', mon: ['Slime', 'Wolf', 'Shroom'], g1: '#86c95f', g2: '#7cc056', wall: '#4d8a3c', wallTop: '#67a94c', deco: '#3f8a3a', sky: '#d7f0c4', door: '#8a5a2a' },
  { id: 'Crystal', name: 'Crystal Cavern', mon: ['CrystalBat', 'StoneGolem', 'GlassScorpion'], g1: '#a894e0', g2: '#9f8bd8', wall: '#5e4c98', wallTop: '#8470c4', deco: '#d6a8ff', sky: '#d9ccf5', door: '#7a58c8' },
  { id: 'Desert', name: 'Golden Desert', mon: ['Mummy', 'GiantScorpion', 'SandSnake'], g1: '#ecd592', g2: '#e4cb84', wall: '#b88a4a', wallTop: '#d6ac62', deco: '#c9a050', sky: '#f6e6b4', door: '#a8782e' },
  { id: 'Ice', name: 'Frost Citadel', mon: ['IceKnight', 'SnowWolf', 'FrostSpirit'], g1: '#dcf0fc', g2: '#cfe6f6', wall: '#7ea8d2', wallTop: '#a3c9ec', deco: '#a8d8ff', sky: '#e6f4ff', door: '#5f8fc4' },
];
const zoneOf = stage => ZONES[clamp(Math.ceil(stage / 5), 1, 4) - 1];

// ---------- มอนสเตอร์ ----------
// size = ขนาดแสดงผล (px), r = รัศมีชน, spd = px/s, range = ระยะโจมตี
const MON = {
  Slime:        { hp: 45,  dmg: 7,  spd: 44, size: 16, range: 16, cd: 1.2, kind: 'slime',   pal: ['#5fe07a', '#2f9c4a', '#b6ffc4', '#142014'] },
  Wolf:         { hp: 50,  dmg: 9,  spd: 68, size: 20, range: 18, cd: 1.0, kind: 'quad',    pal: ['#8c8c9c', '#55556a', '#d8d8e4', '#ffdd55'] },
  Shroom:       { shoot: '#d890ff', hp: 70,  dmg: 8,  spd: 32, size: 18, range: 18, cd: 1.4, kind: 'shroom',  pal: ['#e04a4a', '#8a2a2a', '#fff2e0', '#101010'] },
  CrystalBat:   { shoot: '#ff9ae8', hp: 40,  dmg: 9,  spd: 72, size: 18, range: 18, cd: 0.9, kind: 'bat',     pal: ['#b06af0', '#6a38b0', '#ff9ae8', '#fff060'], hover: 6 },
  StoneGolem:   { hp: 110, dmg: 13, spd: 32, size: 24, range: 22, cd: 1.6, kind: 'golem',   pal: ['#9a9aa8', '#60606e', '#ffd36a', '#ff5030'] },
  GlassScorpion:{ hp: 65,  dmg: 11, spd: 52, size: 22, range: 20, cd: 1.1, kind: 'scorp',   pal: ['#7fd8ff', '#3a8ab8', '#e8faff', '#1a2040'] },
  Mummy:        { hp: 80,  dmg: 12, spd: 36, size: 20, range: 18, cd: 1.3, kind: 'mummy',   pal: ['#e8dcb4', '#a89868', '#fff8e0', '#d02020'] },
  GiantScorpion:{ hp: 100, dmg: 14, spd: 48, size: 26, range: 22, cd: 1.2, kind: 'scorp',   pal: ['#d8a040', '#8a5a1a', '#ffe08a', '#201008'] },
  SandSnake:    { shoot: '#c8e060', hp: 55,  dmg: 13, spd: 64, size: 22, range: 18, cd: 1.0, kind: 'snake',   pal: ['#d8b050', '#8a6a20', '#fff0a8', '#d02020'] },
  IceKnight:    { hp: 100, dmg: 15, spd: 44, size: 24, range: 20, cd: 1.3, kind: 'knight',  pal: ['#9cc8f0', '#4a78b0', '#e8f6ff', '#40e0ff'] },
  SnowWolf:     { hp: 65,  dmg: 13, spd: 72, size: 20, range: 18, cd: 0.9, kind: 'quad',    pal: ['#f4f8ff', '#a8b8d0', '#ffffff', '#4090ff'] },
  FrostSpirit:  { shoot: '#a8e8ff', hp: 50,  dmg: 16, spd: 56, size: 22, range: 18, cd: 1.2, kind: 'spirit',  pal: ['#a8e4ff', '#5aa8d8', '#ffffff', '#2040a0'], hover: 5 },
  Treant:       { hp: 60,  dmg: 14, spd: 36, size: 56, range: 36, cd: 1.8, kind: 'treant',  pal: ['#4c9a3a', '#6a4a2a', '#8cd860', '#ffe060'], big: true },
  CrystalDragon:{ hp: 60,  dmg: 16, spd: 48, size: 60, range: 38, cd: 1.6, kind: 'dragon',  pal: ['#a060e8', '#5a2ca0', '#ff9ae8', '#fff060'], big: true },
  Pharaoh:      { hp: 60,  dmg: 17, spd: 44, size: 52, range: 32, cd: 1.4, kind: 'pharaoh', pal: ['#e8c040', '#3070d0', '#f4ecd0', '#202020'], big: true },
  IceQueen:     { hp: 60,  dmg: 18, spd: 44, size: 54, range: 32, cd: 1.4, kind: 'queen',   pal: ['#bfe6ff', '#6aa8e0', '#ffffff', '#3050c0'], big: true },
};
// [ชื่อ, โมเดล, ขนาด(เท่า), สีแทน, HP x, DMG x]
const BOSSES = [
  null,
  ['Slime King', 'Slime', 2.4, '#6eeb82', 10, 1.6], ['Alpha Wolf', 'Wolf', 2.0, '#d0d0dc', 10, 1.6],
  ['Mushroom Matriarch', 'Shroom', 2.2, '#eb78a0', 10, 1.6], ['Thornback Elder', 'Wolf', 2.2, '#6eaa5a', 11, 1.7],
  ['Ancient Treant', 'Treant', 1, null, 16, 2],
  ['Crystal Bat Queen', 'CrystalBat', 2.4, '#ff8cdc', 10, 1.6], ['Granite Colossus', 'StoneGolem', 1.7, '#aaa096', 11, 1.7],
  ['Prism Scorpion', 'GlassScorpion', 2.2, '#8cdcff', 10, 1.6], ['Geode Warden', 'StoneGolem', 1.8, '#be78ff', 11, 1.7],
  ['Crystal Dragon', 'CrystalDragon', 1, null, 16, 2],
  ['Mummy Lord', 'Mummy', 2.1, '#ebdcaa', 10, 1.6], ['Dune Stinger', 'GiantScorpion', 1.8, '#f0be5a', 10, 1.6],
  ['Sand Wyrm', 'SandSnake', 2.4, '#e1af5f', 11, 1.7], ['Tomb Guardian', 'Mummy', 2.3, '#6ec8aa', 11, 1.7],
  ['Pharaoh', 'Pharaoh', 1, null, 16, 2],
  ['Frost Knight Captain', 'IceKnight', 1.9, '#96c8ff', 10, 1.6], ['Dire Snow Wolf', 'SnowWolf', 2.2, '#f0f8ff', 10, 1.6],
  ['Wailing Specter', 'FrostSpirit', 2.3, '#b4e6ff', 11, 1.7], ['Glacier Sentinel', 'IceKnight', 1.9, '#6eaae6', 9, 1.4],
  ['Ice Queen', 'IceQueen', 1, null, 16, 2],
];

// ---------- อาชีพและสกิล ----------
// type: cone | self | target | proj   (หน่วย px)
const SKILLS = {
  Cleave:       { name: 'Cleave', type: 'cone', range: 40, arc: 110, mult: 1.0, cd: 0.5, basic: true, col: '#fff0b4', desc: 'ฟันเป็นพัดด้านหน้า' },
  Whirlwind:    { name: 'Whirlwind', type: 'self', radius: 54, mult: 1.8, cd: 5, col: '#ff8246', desc: 'หมุนฟันรอบตัว' },
  GroundSlam:   { name: 'Ground Slam', type: 'target', range: 120, radius: 42, mult: 2.6, cd: 8, delay: 0.35, slow: [2, 0.4], col: '#c8965a', desc: 'ทุบพื้นตรงเมาส์ ศัตรูช้าลง' },
  Earthshatter: { name: 'Earthshatter', type: 'self', radius: 96, mult: 5, cd: 18, slow: [1.5, 0.3], col: '#be6e3c', desc: 'แผ่นดินแตกรอบตัว' },
  ArcaneBolt:   { look: 'bolt', name: 'Arcane Bolt', type: 'proj', speed: 250, range: 240, mult: 1.0, cd: 0.55, basic: true, col: '#9682ff', desc: 'ยิงลูกเวท' },
  FrostNova:    { name: 'Frost Nova', type: 'self', radius: 62, mult: 1.6, cd: 7, slow: [3, 0.4], col: '#8cdcff', desc: 'คลื่นน้ำแข็ง ศัตรูช้าลง' },
  Fireburst:    { name: 'Fireburst', type: 'target', range: 150, radius: 40, mult: 2.4, cd: 6, delay: 0.25, col: '#ff7828', desc: 'ระเบิดไฟตรงเมาส์' },
  Meteor:       { name: 'Meteor', type: 'target', range: 170, radius: 66, mult: 6, cd: 20, delay: 1.0, col: '#ff501e', desc: 'อุกกาบาต (ดีเลย์ 1 วิ)' },
  Arrow:        { name: 'Arrow', type: 'proj', speed: 300, range: 260, mult: 1.0, cd: 0.5, basic: true, col: '#e6dca0', desc: 'ยิงธนู' },
  Volley:       { name: 'Volley', type: 'proj', speed: 290, range: 220, mult: 0.9, cd: 6, count: 5, spread: 36, col: '#96e678', desc: 'ธนู 5 ดอกเป็นพัด' },
  RainOfArrows: { name: 'Rain of Arrows', type: 'target', range: 150, radius: 46, mult: 2.5, cd: 9, delay: 0.6, col: '#bee68c', desc: 'ฝนธนูตรงเมาส์' },
  PiercingShot: { look: 'pierce', name: 'Piercing Shot', type: 'proj', speed: 420, range: 340, mult: 4.2, cd: 12, pierce: 99, col: '#ffffc8', desc: 'ธนูทะลุทุกตัว' },
  // ----- สกิลเพิ่ม (เลือกใส่ได้ในหน้า Skills) -----
  Thrust:       { name: 'Thrust', type: 'cone', range: 58, arc: 38, mult: 1.6, cd: 0.62, basic: true, col: '#d8ecff', desc: 'แทงตรง ระยะไกลกว่า แคบกว่า' },
  ShieldBash:   { name: 'Shield Bash', type: 'cone', range: 36, arc: 100, mult: 2.4, cd: 4, slow: [2, 0.15], col: '#ffe08a', desc: 'กระแทก ศัตรูแทบหยุดนิ่ง 2 วิ' },
  BattleCry:    { name: 'Battle Cry', type: 'buff', dur: 8, asp: 25, dmg: 20, cd: 16, col: '#ff6a4a', desc: 'ตะโกนศึก +25% ตีเร็ว +20% ดาเมจ 8 วิ' },
  Rend:         { name: 'Rend', type: 'cone', range: 48, arc: 180, mult: 3.2, cd: 7, col: '#ff4a5a', desc: 'ฟันกว้าง 180 องศา แรงมาก' },
  Spark:        { look: 'bolt', name: 'Spark', type: 'proj', speed: 300, range: 200, mult: 0.55, cd: 0.5, basic: true, count: 2, spread: 10, col: '#ffe86a', desc: 'ประกายไฟ 2 ลูกคู่' },
  IceShard:     { look: 'bolt', name: 'Ice Shard', type: 'proj', speed: 280, range: 230, mult: 1.2, cd: 5, count: 3, spread: 28, slow: [2, 0.5], col: '#a8e8ff', desc: 'สะเก็ดน้ำแข็ง 3 ลูก ทำให้ช้า' },
  ArcaneHaste:  { name: 'Arcane Haste', type: 'buff', dur: 8, asp: 35, spd: 15, cd: 15, col: '#c8a0ff', desc: 'เร่งเวท +35% ตีเร็ว +15% วิ่งไว 8 วิ' },
  Blizzard:     { name: 'Blizzard', type: 'target', range: 150, radius: 70, mult: 3.4, cd: 12, delay: 0.5, slow: [3, 0.3], col: '#bfeaff', desc: 'พายุหิมะวงกว้าง ศัตรูช้าลง' },
  QuickShot:    { name: 'Quick Shot', type: 'proj', speed: 330, range: 240, mult: 0.5, cd: 0.28, basic: true, col: '#f0e6b0', desc: 'ยิงรัวเร็ว ดาเมจเบา' },
  BearTrap:     { name: 'Bear Trap', type: 'target', range: 130, radius: 30, mult: 3.4, cd: 6, delay: 1.1, slow: [3, 0.1], col: '#d8c090', desc: 'กับดัก (ดีเลย์ 1 วิ) ศัตรูแทบหยุดนิ่ง' },
  SwiftShot:    { name: 'Swift Shot', type: 'buff', dur: 8, asp: 40, spd: 20, cd: 15, col: '#8af08a', desc: 'ยิงไว +40% และวิ่งไว +20% 8 วิ' },
  ArrowNova:    { name: 'Arrow Nova', type: 'proj', speed: 260, range: 190, mult: 1.1, cd: 10, count: 12, spread: 330, col: '#e0f0a0', desc: 'ธนู 12 ดอกรอบตัว' },
};
const CLASSES = {
  Vanguard: { name: 'Vanguard', desc: 'นักรบสายประชิด ฟันเป็นพัดและกวาดวงกว้าง', col: '#e65a46', weapon: 'blade', skills: ['Cleave', 'Whirlwind', 'GroundSlam', 'Earthshatter'], cloth: '#c84a3c', trim: '#ffd86a', hair: '#5a3a22' },
  Arcanist: { name: 'Arcanist', desc: 'จอมเวทยิงไกล เวทพื้นที่และน้ำแข็ง', col: '#5a8cff', weapon: 'staff', skills: ['ArcaneBolt', 'FrostNova', 'Fireburst', 'Meteor'], cloth: '#4a64d0', trim: '#c8b4ff', hair: '#e8e8f0' },
  Stalker: { name: 'Stalker', desc: 'นักล่าธนู เคลื่อนที่ไว ยิงทะลุและเป็นฝน', col: '#6ec850', weapon: 'bow', skills: ['Arrow', 'Volley', 'RainOfArrows', 'PiercingShot'], cloth: '#4a9a3c', trim: '#e8d890', hair: '#3a2a1a' },
};
const CLASS_ORDER = ['Vanguard', 'Arcanist', 'Stalker'];
CLASSES.Vanguard.pool = ['Cleave', 'Thrust', 'Whirlwind', 'ShieldBash', 'BattleCry', 'GroundSlam', 'Rend', 'Earthshatter'];
CLASSES.Arcanist.pool = ['ArcaneBolt', 'Spark', 'FrostNova', 'IceShard', 'ArcaneHaste', 'Fireburst', 'Blizzard', 'Meteor'];
CLASSES.Stalker.pool = ['Arrow', 'QuickShot', 'Volley', 'BearTrap', 'SwiftShot', 'RainOfArrows', 'ArrowNova', 'PiercingShot'];

// ---------- อาวุธ 20 ชิ้น/อาชีพ ----------
const WEAPON_NAMES = {
  Vanguard: ['Rusty Cleaver', 'Iron Broadsword', "Hunter's Axe", 'Oak-Splitter', 'Steel Falchion', 'Crimson Edge', 'Stonebreaker Maul', 'Dune Scimitar', 'Sunforged Blade', 'Bonecleaver', "Warlord's Greataxe", 'Obsidian Claymore', "Pharaoh's Khopesh", 'Glacier Cleaver', 'Frostbite Axe', "Titan's Hammer", 'Dawnbringer', 'Emberfall Greatsword', 'Worldsplitter', 'Eternal Vanguard Blade'],
  Arcanist: ['Apprentice Wand', 'Oak Staff', 'Mossbloom Rod', 'Spore Scepter', 'Quartz Wand', 'Prism Staff', 'Geode Scepter', 'Amethyst Rod', 'Sandglass Staff', 'Oasis Wand', 'Scarab Scepter', 'Mirage Rod', 'Sun Priest Staff', 'Frostweave Wand', 'Rimebound Staff', 'Aurora Scepter', 'Blizzard Rod', 'Glacial Orb Staff', 'Starfall Scepter', "Archmage's Eternity"],
  Stalker: ['Hunting Shortbow', 'Yew Bow', 'Thornwood Bow', 'Mushroom Longbow', 'Crystal Bow', 'Prism Recurve', 'Quartzstring Bow', 'Gemshot Bow', 'Dune Hunter Bow', 'Sandstorm Bow', 'Viper Bow', "Pharaoh's Longbow", 'Mirage Bow', 'Frostfeather Bow', 'Snowpiercer Bow', 'Glacier Recurve', 'Aurora Bow', 'Rimeheart Bow', 'Starshot Bow', 'Eternal Windbow'],
};
const SPECIALTIES = [['CritChance', 15], ['AttackSpeedPct', 25], ['GoldFind', 40], ['XpGain', 30], ['CritDamage', 60], ['DamagePct', 20]];
// พลังเฉพาะตัวของอาวุธ (ค่าเต็มที่ Mastery 100, เริ่มที่ 40% ของค่าเต็ม) ลำดับตรงกับชื่ออาวุธ
const WEAPON_FX = {
  Vanguard: [{ bleed: 45 }, { opener: 50 }, { giant: 30 }, { area: 22 }, { bloodlust: 5 }, { vamp: 6 }, { shock: 170 }, { windwalk: 32 }, { fireDmg: 35 }, { execute: 55 }, { berserk: 60 }, { explode: 20 }, { poison: 10 }, { iceDmg: 35 }, { freeze: 18 }, { area: 32, shock: 120 }, { fireDmg: 25, burn: 14 }, { meteor: 11 }, { boltDmg: 28, giant: 25 }, { orbit: 90 }],
  Arcanist: [{ echo: 9 }, { area: 22 }, { poison: 6 }, { explode: 15 }, { pierce: 60 }, { multishot: 40 }, { shock: 110 }, { static: 90 }, { overflow: 0.8 }, { vamp: 5 }, { orbit: 60 }, { phantom: 14 }, { fireDmg: 35 }, { iceDmg: 30 }, { freeze: 14 }, { boltDmg: 26 }, { iceDmg: 20, frostbite: 40 }, { iceDmg: 30, area: 28 }, { meteor: 13 }, { echo: 20, surge: 15 }],
  Stalker: [{ opener: 50 }, { reach: 28 }, { bleed: 45 }, { poison: 8 }, { pierce: 60 }, { ricochet: 55 }, { boltDmg: 20 }, { giant: 35 }, { windwalk: 32 }, { area: 34 }, { poison: 12 }, { execute: 55 }, { phantom: 14 }, { iceDmg: 30 }, { pierce: 100, frostbite: 25 }, { freeze: 14 }, { static: 120 }, { iceDmg: 32, explode: 15 }, { meteor: 13 }, { multishot: 50, ricochet: 40 }],
};
// สีและชื่อธาตุ/แนวของพลัง (ใช้กับไอคอน แสงบนอาวุธ และป้าย)
const FX_KIND = { fireDmg: ['ไฟ', '#ff7a2a'], burn: ['ไฟ', '#ff7a2a'], meteor: ['อุกกาบาต', '#ff5020'], iceDmg: ['น้ำแข็ง', '#7ad8ff'], freeze: ['แช่แข็ง', '#a8ecff'], frostbite: ['น้ำแข็ง', '#7ad8ff'], boltDmg: ['สายฟ้า', '#ffe84a'], static: ['สายฟ้า', '#ffe84a'], poison: ['พิษ', '#8ae04a'], bleed: ['เลือดไหล', '#ff4a5a'], vamp: ['ดูดเลือด', '#e03a6a'], area: ['ขยายพื้นที่', '#ffb84a'], shock: ['คลื่นกระแทก', '#ffd070'], explode: ['ระเบิด', '#ff9040'], orbit: ['ใบมีดหมุน', '#c0d0ff'], pierce: ['ทะลุ', '#e0f0ff'], ricochet: ['เด้ง', '#9af0c0'], multishot: ['ยิงเพิ่ม', '#c8f08a'], reach: ['ระยะไกล', '#a0e0a0'], echo: ['ร่ายซ้ำ', '#c8a0ff'], surge: ['รีเฟรช', '#c8a0ff'], overflow: ['คูลดาวน์', '#9ab0ff'], phantom: ['หลบหลีก', '#c8e0ff'], windwalk: ['สายลม', '#a0f0e0'], bloodlust: ['กระหายเลือด', '#ff6a6a'], berserk: ['คลั่ง', '#ff5a3a'], execute: ['ประหาร', '#d06aff'], opener: ['เปิดฉาก', '#ffe0a0'], giant: ['ล่าตัวใหญ่', '#e0a060'] };
function weaponFx(def, mastery) { const k = 0.4 + 0.6 * clamp(mastery || 1, 1, 100) / 100, o = {}; for (const f in def.fx) o[f] = Math.round(def.fx[f] * k * 10) / 10; return o; }
const weaponKind = def => FX_KIND[Object.keys(def.fx)[0]];
const WEAPONS = {}, WEAPON_BY_CLASS = {};
for (const c of CLASS_ORDER) {
  WEAPON_BY_CLASS[c] = WEAPON_NAMES[c].map((name, i) => {
    const tier = i + 1, sp = SPECIALTIES[i % SPECIALTIES.length];
    const def = { id: c + '_' + String(tier).padStart(2, '0'), cls: c, tier, name, minLevel: StageMinLevel(tier), base: 8 + 6 * (tier - 1), spec: sp[0], specMax: sp[1] * (1 + 0.03 * i), fx: WEAPON_FX[c][i] };
    WEAPONS[def.id] = def;
    return def;
  });
}
function weaponStats(def, mastery) {
  const m = clamp(Math.floor(mastery || 1), 1, 100), lv = typeof save !== 'undefined' && save ? save.lvl : 1;
  // ดาเมจพื้นฐานโตตามเลเวลตัวละคร (ชิ้นหลัง ๆ แรงกว่าเล็กน้อย) ไม่ให้อาวุธท้าย ๆ ที่ดรอปเร็วทำให้เกมข้ามขั้น
  const st = { Damage: (8 + 1.1 * (lv - 1)) * (1 + 0.02 * (def.tier - 1)) * (1 + (m - 1) * 0.015) };
  st[def.spec] = (st[def.spec] || 0) + def.specMax * m / 100;
  return st;
}

// ---------- ของสวมใส่ ----------
const SLOTS = ['Helmet', 'Chest', 'Gloves', 'Boots', 'Ring1', 'Ring2', 'Amulet'];
const ITEM_KINDS = ['Helmet', 'Chest', 'Gloves', 'Boots', 'Ring', 'Amulet'];
const RARITIES = [
  { name: 'Common', w: 60, aff: 1, val: 1, col: '#cfcfcf' }, { name: 'Magic', w: 28, aff: 2, val: 2.2, col: '#6aa0ff' },
  { name: 'Rare', w: 10, aff: 3, val: 4.5, col: '#ffdc3c' }, { name: 'Legendary', w: 2, aff: 4, val: 9, col: '#ff7a1e' },
];
const rarityOf = n => RARITIES.find(r => r.name === n) || RARITIES[0];
const BASES = {
  Helmet: { Health: [20, 30], Armor: [5, 8] }, Chest: { Health: [35, 50], Armor: [10, 15] },
  Gloves: { Armor: [4, 7], AttackSpeedPct: [2, 4] }, Boots: { Armor: [4, 7], MoveSpeed: [0.3, 0.6] },
  Ring: { Damage: [3, 5] }, Amulet: { HealthPct: [2, 4] },
};
const BASE_NAMES = { Helmet: ['Helm', 'Hood', 'Crown', 'Circlet'], Chest: ['Plate', 'Robe', 'Vest', 'Hauberk'], Gloves: ['Gauntlets', 'Gloves', 'Bracers'], Boots: ['Boots', 'Greaves', 'Sandals'], Ring: ['Ring', 'Band', 'Signet'], Amulet: ['Amulet', 'Charm', 'Pendant'] };
const LEG_PREFIX = ['Ember', 'Frost', 'Gloom', 'Storm', 'Ancient', 'Dawn', 'Void', 'Thorn'];
const AFFIXES = [
  ['Damage', 3, 7], ['DamagePct', 3, 8], ['Health', 12, 30], ['HealthPct', 3, 8], ['Armor', 6, 15], ['CritChance', 1, 3], ['CritDamage', 6, 15],
  ['AttackSpeedPct', 3, 8], ['CooldownReduction', 1, 3], ['MoveSpeed', 0.3, 0.8], ['LifeOnKill', 1, 3], ['GoldFind', 3, 8], ['XpGain', 3, 8], ['WeaponXpGain', 4, 10], ['WeaponDrop', 3, 8], ['SoulFind', 3, 8],
];
const STAT_INFO = {
  Health: ['Health'], HealthPct: ['Max Health', 1], Damage: ['Damage'], DamagePct: ['Damage', 1], CritChance: ['Crit Chance', 1], CritDamage: ['Crit Damage', 1],
  AttackSpeedPct: ['Attack Speed', 1], CooldownReduction: ['Cooldown Reduction', 1], MoveSpeed: ['Move Speed', 1], Armor: ['Armor'], LifeOnKill: ['Life on Kill'],
  Regen: ['HP Regen / sec', 1], GoldFind: ['Silver Find', 1], XpGain: ['XP Gain', 1], WeaponXpGain: ['Weapon XP', 1], WeaponDrop: ['Weapon Drop', 1], SoulFind: ['Soul Find', 1],
};
const STAT_ORDER = ['Damage', 'DamagePct', 'Health', 'HealthPct', 'Armor', 'CritChance', 'CritDamage', 'AttackSpeedPct', 'CooldownReduction', 'MoveSpeed', 'LifeOnKill', 'Regen', 'GoldFind', 'XpGain', 'WeaponXpGain', 'WeaponDrop', 'SoulFind'];
function fmtStat(stat, v) {
  const info = STAT_INFO[stat] || [stat], a = Math.abs(v);
  const shown = a >= 10 ? Math.round(a) : Math.round(a * 10) / 10;
  return (v >= 0 ? '+' : '-') + shown + (info[1] ? '%' : '') + ' ' + info[0];
}
const itemMult = it => 1 + 0.12 * (it.up || 0);
// พลังพิเศษของไอเทม Legendary แยกแนวตามช่อง [ต่ำสุด, สูงสุด]
const LEG_FX = {
  Helmet: { execute: [16, 26], echo: [4, 7], surge: [4, 7], opener: [18, 28], overflow: [0.3, 0.5], lucky: [1, 1] },
  Chest: { thorns: [35, 60], laststand: [10, 18], fortress: [25, 40], secondwind: [1, 1], shock: [50, 85], orbit: [25, 40] },
  Gloves: { bloodlust: [2, 3], bleed: [14, 24], fireDmg: [9, 15], iceDmg: [9, 15], boltDmg: [6, 10], multishot: [14, 24] },
  Boots: { windwalk: [11, 18], phantom: [5, 8], reach: [9, 15], freeze: [4, 6], poison: [2, 4], berserk: [16, 26] },
  Ring: { fireDmg: [8, 13], iceDmg: [8, 13], boltDmg: [5, 9], poison: [2, 3.5], vamp: [1.5, 2.5], static: [28, 48], pierce: [18, 32], ricochet: [16, 26] },
  Amulet: { area: [9, 16], meteor: [3.5, 6], explode: [6, 10], giant: [11, 18], adrenaline: [6, 10], frostbite: [12, 20], burn: [6, 10] },
};
const FX_KIND2 = { lucky: ['โชคดี', '#ffe070'], thorns: ['สะท้อน', '#c8d8f0'], laststand: ['ฮึดสู้', '#ff9a6a'], fortress: ['ป้อมปราการ', '#b0c0d8'], secondwind: ['คืนชีพ', '#7cff8a'], adrenaline: ['อะดรีนาลีน', '#ff8a9a'] };
const fxKind = k => FX_KIND[k] || FX_KIND2[k] || ['พิเศษ', '#ffb84a'];
function rollLegFx(kind) { const k = pick(Object.keys(LEG_FX[kind])), [a, b] = LEG_FX[kind][k]; return { [k]: Math.round((a + (b - a) * Math.random()) * 10) / 10 }; }
// อัปเกรดของ +1 ต่อระดับ เพิ่มพลังพิเศษ 5% (เอฟเฟกต์แบบเปิด/ปิดไม่เปลี่ยน)
function itemFx(it) { const o = {}, m = 1 + 0.05 * (it.up || 0); for (const k in it.fx || {}) o[k] = k === 'lucky' || k === 'secondwind' ? 1 : Math.round(it.fx[k] * m * 10) / 10; return o; }
const itemFxText = it => { const f = itemFx(it); return Object.keys(f).map(k => FX_DESC[k](f[k])).join(' + '); };
function itemStats(it) { const o = {}, m = itemMult(it); for (const k in it.stats) o[k] = it.stats[k] * m; return o; }
const itemValue = it => 25 * it.lvl * rarityOf(it.rar).val;
const sellPrice = it => Math.floor(itemValue(it) * 0.4 * (1 + 0.5 * (it.up || 0)));
const buyPrice = it => Math.floor(itemValue(it) * 1.8);
const upgradeCost = it => Math.floor(itemValue(it) * 1.2 * ((it.up || 0) + 1));

// ---------- Passive tree แบบ Slormancer: 6 สายหลัก + โหนดสะพานข้ามสาย (undirected) ----------
// s = โหนดเล็ก (สเตต), n = Notable (เอฟเฟกต์พิเศษ), k = Keystone (เอฟเฟกต์แรง มีข้อแลกเปลี่ยน)
const FX_DESC = {
  execute: v => `ดาเมจ +${v}% ใส่ศัตรูที่ HP ต่ำกว่า 30%`, bloodlust: v => `ฆ่าศัตรูได้ตีเร็ว +${v}% 4 วิ (ซ้อน 5 ชั้น)`,
  lucky: () => 'ทอยคริติคอล 2 ครั้ง เอาผลที่ดีกว่า', berserk: v => `HP ยิ่งน้อยดาเมจยิ่งเพิ่ม สูงสุด +${v}%`,
  static: v => `ทุกการโจมตีครั้งที่ 5 ฟ้าผ่าศัตรูใกล้ 3 ตัว (${v}% ดาเมจ)`, windwalk: v => `ดาเมจ +${v}% ขณะเคลื่อนที่`,
  phantom: v => `โอกาสหลบการโจมตี ${v}%`, echo: v => `โอกาสร่ายสกิลซ้ำ ${v}%`,
  frostbite: v => `ดาเมจ +${v}% ใส่ศัตรูที่ถูกทำให้ช้า`, burn: v => `ติดไฟ ${v}% ของดาเมจต่อวิ นาน 3 วิ`,
  overflow: v => `ฆ่า 1 ตัวลดคูลดาวน์ทุกสกิล ${v} วิ`, explode: v => `ศัตรูตายแล้วระเบิด ${v}% ของ HP สูงสุด`,
  adrenaline: v => `ฆ่าอีลีท/บอสฟื้น HP ${v}%`, vamp: v => `ดูดเลือด ${v}% ของดาเมจ`,
  secondwind: () => 'HP ต่ำกว่า 20% ฟื้น 50% (ครั้งเดียวต่อดันเจียน)', laststand: v => `ลดดาเมจที่ได้รับ +${v}% เมื่อ HP ต่ำกว่า 35%`,
  area: v => `ขยายพื้นที่สกิลและขนาดกระสุน +${v}%`, reach: v => `ระยะและความเร็วกระสุน +${v}%`, multishot: v => `โจมตีหลักมีโอกาส ${v}% ยิงกระสุนเพิ่ม 1 ลูก`,
  shock: v => `โจมตีหลักทุกครั้งที่ 4 ปล่อยคลื่นกระแทก (${v}% ดาเมจ)`, surge: v => `ใช้สกิลมีโอกาส ${v}% รีเฟรชคูลดาวน์`,
  thorns: v => `สะท้อนดาเมจ ${v}%`, fortress: v => `ยืนนิ่งเกราะมีผล +${v}%`,
  fireDmg: v => `ดาเมจไฟเพิ่ม ${v}% ของการโจมตี`, iceDmg: v => `ดาเมจน้ำแข็งเพิ่ม ${v}% และทำให้ช้าลง 25%`, boltDmg: v => `ดาเมจสายฟ้าเพิ่ม ${v}% กระโดดใส่ตัวใกล้อีก 1 ตัว`,
  poison: v => `ติดพิษ ${v}% ของดาเมจต่อวิ 4 วิ (ซ้อน 5 ชั้น)`, bleed: v => `เลือดไหล ${v}% ของดาเมจ ใน 3 วิ`, freeze: v => `โอกาส ${v}% แช่แข็งศัตรู 1.2 วิ (บอสแค่ช้าลง)`,
  meteor: v => `โอกาส ${v}% เรียกอุกกาบาตใส่เป้าหมาย (180% ดาเมจ)`, orbit: v => `ใบมีดหมุนรอบตัว ${v}% ดาเมจต่อวิ`,
  pierce: v => `กระสุนมีโอกาส ${v}% ทะลุเพิ่ม 2 ตัว`, ricochet: v => `กระสุนมีโอกาส ${v}% เด้งไปหาศัตรูตัวถัดไป`,
  opener: v => `ดาเมจ +${v}% ใส่ศัตรูที่ HP เต็ม`, giant: v => `ดาเมจ +${v}% ใส่อีลีทและบอส`,
};
// ---------- วงแหวนเวทในเขาวงกต ----------
const RINGS = 5, waveN = s => Math.min(9, 5 + s), DEBUFF_T = 30;
const DEBUFFS = [
  { id: 'slow', name: 'เท้าหนัก', desc: 'วิ่งช้าลง 12%', v: 12, icon: 'boot', col: '#6a9af0' },
  { id: 'weak', name: 'อ่อนแรง', desc: 'ดาเมจลดลง 10%', v: 10, icon: 'sword', col: '#c87a4a' },
  { id: 'frail', name: 'เปราะบาง', desc: 'โดนดาเมจเพิ่ม 12%', v: 12, icon: 'shield', col: '#e06a8a' },
  { id: 'numb', name: 'มือชา', desc: 'โจมตีช้าลง 12%', v: 12, icon: 'bolt', col: '#e0c050' },
  { id: 'wither', name: 'เหี่ยวเฉา', desc: 'ฟื้น HP ได้น้อยลง 40%', v: 40, icon: 'drop', col: '#9a6ae0' },
];
// ---------- เลเวลสกิล (อัปด้วย Soul) ----------
const SKILL_MAX = 20;
const skillCost = lv => Math.floor(50 * Math.pow(1.32, lv - 1)); // ราคาอัปจาก lv ไป lv+1
function skillScaled(id, lv, fx) {
  const b = SKILLS[id], n = lv - 1, o = Object.assign({}, b), area = (1 + n * 0.01) * (1 + ((fx && fx.area) || 0) / 100);
  if (b.mult) o.mult = b.mult * (1 + 0.1 * n);
  if (b.type === 'buff') { for (const k of ['asp', 'dmg', 'spd']) if (b[k]) o[k] = Math.round(b[k] * (1 + 0.04 * n)); o.dur = b.dur + 0.1 * n; }
  if (b.radius) o.radius = b.radius * area;
  if (b.type === 'cone' || b.arc && b.type === 'x') o.range = b.range * area;
  if (b.dur && b.type !== 'buff') o.dur = b.dur * (1 + 0.01 * n); if (b.blast) o.blast = b.blast * area;
  if (b.type === 'proj' && fx && fx.reach) { o.range = b.range * (1 + fx.reach / 100); o.speed = b.speed * (1 + fx.reach / 100); }
  o.sz = 1 + ((fx && fx.area) || 0) / 50;
  if (!b.basic) o.cd = b.cd * (1 - 0.01 * n);
  return o;
}
// ---------- Passive ประจำอาชีพ (อัปหลายแรงก์ด้วย Soul อย่างเดียว) ----------
// [id, ชื่อ, แรงก์สูงสุด, สเตตต่อแรงก์, เอฟเฟกต์ต่อแรงก์, แต้มรวมที่ต้องลงก่อน, ไอคอน]
const CP_RAW = {
  Vanguard: [
    ['wt', 'Weapon Training', 10, { DamagePct: 2 }, null, 0, 'sword'], ['ib', 'Iron Body', 10, { HealthPct: 2, Armor: 3 }, null, 0, 'shield'], ['br', 'Battle Rhythm', 10, { AttackSpeedPct: 1.5 }, null, 0, 'bolt'],
    ['wr', 'Wide Reach', 5, null, { area: 4 }, 8, 'ring'], ['bw', 'Blood Warrior', 5, null, { vamp: 1 }, 8, 'drop'], ['un', 'Unstoppable', 5, { Regen: 0.1 }, { laststand: 5 }, 8, 'heart'],
    ['sw', 'Shockwave', 5, null, { shock: 40 }, 20, 'burst'], ['wl', 'Warlord', 5, { DamagePct: 2 }, { berserk: 10, bloodlust: 1 }, 35, 'skull'],
  ],
  Arcanist: [
    ['as', 'Arcane Study', 10, { DamagePct: 2 }, null, 0, 'star'], ['fm', 'Flowing Mind', 10, { CooldownReduction: 1 }, null, 0, 'glass'], ['ms', 'Mana Skin', 10, { HealthPct: 2, Armor: 2 }, null, 0, 'shield'],
    ['wm', 'Widened Magic', 5, null, { area: 5 }, 8, 'ring'], ['fa', 'Frost Affinity', 5, null, { frostbite: 7 }, 8, 'snow'], ['em', 'Ember Soul', 5, null, { burn: 8 }, 8, 'flame'],
    ['tw', 'Twin Cast', 5, null, { echo: 4 }, 20, 'double'], ['su', 'Arcane Surge', 5, { DamagePct: 2 }, { surge: 5 }, 35, 'burst'],
  ],
  Stalker: [
    ['ee', 'Eagle Eye', 10, { CritChance: 1 }, null, 0, 'eye'], ['da', 'Deadly Aim', 10, { CritDamage: 4 }, null, 0, 'star'], ['ls', 'Light Step', 10, { MoveSpeed: 0.8, AttackSpeedPct: 0.5 }, null, 0, 'boot'],
    ['lo', 'Longshot', 5, null, { reach: 5 }, 8, 'arrow'], ['ph', 'Shadow Dodge', 5, null, { phantom: 2 }, 8, 'double'], ['hu', 'Hunter Pace', 5, null, { windwalk: 5 }, 8, 'bolt'],
    ['ma', 'Extra Arrow', 5, null, { multishot: 8 }, 20, 'arrow'], ['mk', 'Marked Prey', 5, { DamagePct: 2 }, { execute: 12 }, 35, 'skull'],
  ],
};
const CLASS_PASSIVES = {}, CP_BY_ID = {};
for (const c in CP_RAW) CLASS_PASSIVES[c] = CP_RAW[c].map(([id, name, max, stats, fx, need, icon]) => (CP_BY_ID[c + '_' + id] = { id: c + '_' + id, cls: c, name, max, stats: stats || {}, fx: fx || {}, need, icon }));
const cpCost = (d, rank) => Math.floor(d.need >= 35 ? 1000 * Math.pow(1.7, rank) : d.need >= 20 ? 450 * Math.pow(1.65, rank) : d.need >= 8 ? 200 * Math.pow(1.6, rank) : 60 * Math.pow(1.35, rank));
const cpLines = (d, rank) => { const o = [], q = v => Math.round(v * rank * 100) / 100; for (const k in d.stats) o.push(fmtStat(k, q(d.stats[k]))); for (const k in d.fx) o.push('★ ' + FX_DESC[k](q(d.fx[k]))); return o; };

const BRANCHES = [
  { id: 'Ferocity', key: 'F', col: '#e65a46', desc: 'Critical hits, execute, raw damage', tiers: [
    [['Sharpened Edge', { CritChance: 2 }]],
    [['Brute Force', { DamagePct: 4 }], ['Keen Eye', { CritDamage: 12 }]],
    [['Heavy Blows', { DamagePct: 5 }], ['Executioner', { CritChance: 2 }, { execute: 40 }, 'n'], ['Ruthless', { CritChance: 2, DamagePct: 3 }]],
    [['Bloodlust', { DamagePct: 3 }, { bloodlust: 5 }, 'n'], ['Savagery', { DamagePct: 6 }], ['Rending', { CritDamage: 20 }]],
    [["Fortune's Edge", { CritChance: 3 }, { lucky: 1 }, 'n'], ['Brutal Might', { DamagePct: 8 }], ["Berserker's Rage", { DamagePct: 4 }, { berserk: 40 }, 'n']],
    [['Glass Cannon', { DamagePct: 45, HealthPct: -35 }, null, 'k'], ['Death Dealer', { CritChance: 10, CritDamage: 50, Armor: -30 }, null, 'k']],
  ] },
  { id: 'Tempest', key: 'T', col: '#f0c040', desc: 'Attack speed, lightning procs, mobility', tiers: [
    [['Quick Hands', { AttackSpeedPct: 4 }]],
    [['Fleet Foot', { MoveSpeed: 3 }], ['Rapid Strikes', { AttackSpeedPct: 6 }]],
    [['Nimble', { MoveSpeed: 2, AttackSpeedPct: 3 }], ['Static Charge', { AttackSpeedPct: 4 }, { static: 60 }, 'n'], ['Flurry', { AttackSpeedPct: 5 }]],
    [['Windwalker', { MoveSpeed: 3 }, { windwalk: 25 }, 'n'], ['Tempo', { AttackSpeedPct: 8 }], ['Evasive', { MoveSpeed: 2, Armor: 10 }]],
    [['Phantom Step', { MoveSpeed: 2 }, { phantom: 12 }, 'n'], ['Overdrive', { AttackSpeedPct: 12 }], ['Arcane Echo', { CooldownReduction: 3 }, { echo: 20 }, 'n']],
    [['Stormrunner', { AttackSpeedPct: 30, MoveSpeed: 10, Armor: -25 }, null, 'k'], ['Hurricane', { AttackSpeedPct: 20, DamagePct: 15, HealthPct: -20 }, null, 'k']],
  ] },
  { id: 'Sorcery', key: 'S', col: '#5a8cff', desc: 'Cooldowns, burning, frost, explosions', tiers: [
    [['Focus', { CooldownReduction: 2 }]],
    [['Arcane Power', { DamagePct: 4 }], ['Quickening', { CooldownReduction: 3 }]],
    [['Frostbite', { DamagePct: 3 }, { frostbite: 30 }, 'n'], ['Spell Surge', { DamagePct: 5 }], ['Ignite', { DamagePct: 3 }, { burn: 35 }, 'n']],
    [['Overflow', { CooldownReduction: 3 }, { overflow: 1 }, 'n'], ['Temporal Flux', { CooldownReduction: 5 }], ['Elemental Focus', { DamagePct: 7 }]],
    [['Chain Reaction', { DamagePct: 3 }, { explode: 25 }, 'n'], ['Mastery', { CooldownReduction: 6, DamagePct: 4 }], ['Annihilation', { DamagePct: 10 }]],
    [['Archmage', { CooldownReduction: 20, DamagePct: 20, Armor: -30 }, null, 'k'], ['Pyroclasm', { HealthPct: -15 }, { burn: 60, explode: 20 }, 'k']],
  ] },
  { id: 'Fortune', key: 'G', col: '#ffc850', desc: 'Silver, souls, experience, weapon mastery and drops', tiers: [
    [['Treasure Sense', { GoldFind: 6 }]],
    [['Scholar', { XpGain: 6 }], ['Lucky Charm', { GoldFind: 10 }]],
    [['Fast Learner', { WeaponXpGain: 10 }], ['Magpie', { GoldFind: 15, SoulFind: 8 }, null, 'n'], ['Soul Harvest', { SoulFind: 10 }]],
    [['Adrenaline', { XpGain: 8 }, { adrenaline: 8 }, 'n'], ['Windfall', { GoldFind: 18 }], ['Relic Seeker', { WeaponDrop: 14 }]],
    [['Veteran', { XpGain: 14, WeaponXpGain: 10 }], ['Soul Collector', { SoulFind: 20, GoldFind: 10 }, null, 'n'], ['Prosperity', { GoldFind: 25 }]],
    [['Treasure Hunter', { GoldFind: 50, SoulFind: 25, DamagePct: -8 }, null, 'k'], ['Sage', { XpGain: 30, WeaponXpGain: 30, WeaponDrop: 25, SoulFind: 15, HealthPct: -12 }, null, 'k']],
  ] },
  { id: 'Vitality', key: 'V', col: '#6ec850', desc: 'Life, regeneration, sustain, lifesteal', tiers: [
    [['Vigor', { HealthPct: 3 }]],
    [['Hardy', { Health: 40 }], ['Regeneration', { Regen: 0.3 }]],
    [['Vitality', { HealthPct: 5 }], ['Vampirism', { Health: 20 }, { vamp: 4 }, 'n'], ['Blood Feast', { LifeOnKill: 6 }]],
    [['Second Wind', { HealthPct: 3 }, { secondwind: 1 }, 'n'], ['Robust', { HealthPct: 7 }], ['Mending', { Regen: 0.5 }]],
    [['Lifeblood', { HealthPct: 10, LifeOnKill: 8, Regen: 0.4 }, null, 'n'], ['Endurance', { Health: 120 }], ['Undying', { Armor: 15 }, { laststand: 35 }, 'n']],
    [['Titan', { HealthPct: 40, Armor: 30, AttackSpeedPct: -10 }, null, 'k'], ['Blood Pact', { HealthPct: -20, DamagePct: 15 }, { vamp: 10 }, 'k']],
  ] },
  { id: 'Bulwark', key: 'B', col: '#9ab0d0', desc: 'Armor, thorns, fortress defence', tiers: [
    [['Tough Hide', { Armor: 12 }]],
    [['Iron Skin', { Armor: 18 }], ['Stalwart', { HealthPct: 4 }]],
    [['Thorns', { Armor: 10 }, { thorns: 40 }, 'n'], ['Plating', { Armor: 25 }], ['Fortify', { Armor: 15, Health: 40 }]],
    [['Fortress', { Armor: 20 }, { fortress: 60 }, 'n'], ['Bulwark', { Armor: 40 }], ['Resilient', { HealthPct: 6 }]],
    [['Iron Will', { Armor: 50, HealthPct: 4 }], ['Retribution', { DamagePct: 5 }, { thorns: 60 }, 'n'], ['Shieldwall', { Armor: 70 }]],
    [['Juggernaut', { Armor: 100, HealthPct: 25, MoveSpeed: -5 }, null, 'k'], ['Spiked Aegis', { Armor: 60, DamagePct: -10 }, { thorns: 120 }, 'k']],
  ] },
];
// สะพานเชื่อมสายที่อยู่ติดกัน (ตัวเลือกบิลด์ผสม) [ชื่อ, สเตต, เอฟเฟกต์, ระดับ tier]
const BRIDGES = [
  [['Predatory Speed', { AttackSpeedPct: 5, CritChance: 2 }], ['Rampage', { DamagePct: 6, AttackSpeedPct: 6 }, null, 'n']],
  [['Quicksilver', { CooldownReduction: 3, AttackSpeedPct: 4 }], ['Spellblade', { DamagePct: 6, CooldownReduction: 4 }, null, 'n']],
  [['Alchemy', { DamagePct: 4, GoldFind: 8 }], ['Philosopher Stone', { SoulFind: 12, CooldownReduction: 4 }, null, 'n']],
  [['Hearty Harvest', { HealthPct: 3, SoulFind: 8 }], ['Feast of Fortune', { Regen: 0.4, GoldFind: 12 }, null, 'n']],
  [['Stoneblood', { HealthPct: 4, Armor: 15 }], ['Ironclad Vitality', { HealthPct: 8, Armor: 30 }, null, 'n']],
  [['Battle-Hardened', { Armor: 15, DamagePct: 4 }], ['War Machine', { DamagePct: 8, Armor: 35 }, null, 'n']],
];
const PASSIVE_CANVAS = 1000, PC = 500;
const PNODES = [], PBY_ID = { origin: { id: 'origin', name: 'Origin', x: PC, y: PC, nb: [], stats: {}, fx: null, branch: 'Center', root: true } };
const PEDGES = [];
function pAdd(n) { PNODES.push(n); PBY_ID[n.id] = n; return n; }
function pLink(a, b) { if (!a.nb.includes(b.id)) a.nb.push(b.id); if (!b.nb.includes(a.id)) b.nb.push(a.id); PEDGES.push([a, b]); }
const pR = t => 66 + t * 60;
BRANCHES.forEach((b, bi) => {
  const ang = (-90 + bi * 60) * Math.PI / 180, ux = Math.cos(ang), uy = Math.sin(ang), px2 = -uy, py2 = ux;
  b.angle = ang; b.nodesByTier = [];
  b.tiers.forEach((tier, ti) => {
    const row = [];
    tier.forEach((e, i) => {
      const sp = ti === 5 ? 66 : 56, off = (i - (tier.length - 1) / 2) * sp, R = pR(ti + 1), kind = e[3] || 's';
      const n = pAdd({ id: b.key + (ti + 1) + '_' + (i + 1), name: e[0], stats: e[1], fx: e[2] || null, kind, branch: b.id, col: b.col, tier: ti + 1, off, nb: [],
        x: PC + ux * R + px2 * off, y: PC + uy * R + py2 * off });
      row.push(n);
      if (ti === 0) pLink(PBY_ID.origin, n);
      else {
        const prev = b.nodesByTier[ti - 1].slice().sort((p, q) => Math.abs(p.off - off) - Math.abs(q.off - off));
        pLink(n, prev[0]); if (prev[1] && Math.abs(prev[1].off - off) <= 60) pLink(n, prev[1]);
      }
    });
    b.nodesByTier.push(row);
  });
});
BRIDGES.forEach((pair, bi) => {
  const A = BRANCHES[bi], B = BRANCHES[(bi + 1) % 6], mid = (A.angle + B.angle) / 2 + (bi === 5 ? Math.PI : 0);
  [3, 5].forEach((tier, ti) => {
    const e = pair[ti], R = pR(tier) - 10, x = PC + Math.cos(mid) * R, y = PC + Math.sin(mid) * R;
    const n = pAdd({ id: 'X' + (bi + 1) + (ti ? 'b' : 'a'), name: e[0], stats: e[1], fx: e[2] || null, kind: e[3] || 's', branch: 'Bridge', col: '#d8d8c8', tier, off: 0, nb: [], x, y });
    for (const arm of [A, B]) { const near = arm.nodesByTier[tier - 1].slice().sort((p, q) => Math.hypot(p.x - x, p.y - y) - Math.hypot(q.x - x, q.y - y)); pLink(n, near[0]); }
  });
});
// สีสะพาน = ผสมสีสองสายที่เชื่อม
BRIDGES.forEach((_, bi) => { for (const sfx of ['a', 'b']) { const n = PBY_ID['X' + (bi + 1) + sfx]; n.col = BRANCHES[bi].col; n.col2 = BRANCHES[(bi + 1) % 6].col; } });
const pActive = (save2, id) => id === 'origin' || !!save2.pass[id];
const pCanAlloc = (save2, id) => { const n = PBY_ID[id]; return !!n && !n.root && !save2.pass[id] && n.nb.some(x => pActive(save2, x)); };
const pDesc = n => { const out = []; for (const k in n.stats) out.push(fmtStat(k, n.stats[k])); if (n.fx) for (const k in n.fx) out.push('★ ' + FX_DESC[k](n.fx[k])); return out; };

// ---------- บิลด์ตัวอย่าง (เส้นทางจากจุดศูนย์กลางไปยังโหนดเป้าหมาย) ----------
function pathTo(targetId) { // BFS เส้นทางสั้นสุดจาก origin
  const prev = { origin: null }, q = ['origin'];
  while (q.length) { const c = q.shift(); if (c === targetId) break; for (const x of PBY_ID[c].nb) if (!(x in prev)) { prev[x] = c; q.push(x); } }
  const path = []; for (let c = targetId; c && c !== 'origin'; c = prev[c]) path.unshift(c); return path;
}
function pid(name) { const n = PNODES.find(x => x.name === name); return n.id; }
function makeBuild(name, desc, targets) {
  const set = [], seen = new Set();
  for (const t of targets) for (const id of pathTo(pid(t))) if (!seen.has(id)) { seen.add(id); set.push(id); }
  return { name, desc, nodes: set, targets };
}
const BUILDS = [
  makeBuild('Crit Executioner', 'ตีคริหนัก ๆ จบมอนที่เลือดน้อย เหมาะกับดาเมจสูงเลือดบาง', ['Executioner', "Fortune's Edge", 'Death Dealer']),
  makeBuild('Storm Runner', 'ตีไว วิ่งไว ปล่อยสายฟ้าและหลบหลีก ไม่ต้องหยุดเดิน', ['Static Charge', 'Windwalker', 'Stormrunner']),
  makeBuild('Pyromancer', 'ไฟลุกและระเบิดต่อเนื่อง สกิลคูลดาวน์เร็ว', ['Ignite', 'Overflow', 'Chain Reaction', 'Pyroclasm']),
  makeBuild('Thorn Fortress', 'ตั้งป้อม ยืนนิ่งเกราะหนา สะท้อนดาเมจใส่ศัตรู', ['Thorns', 'Fortress', 'Spiked Aegis']),
  makeBuild('Blood Pact', 'ดูดเลือดและฟื้นเมื่อฆ่า สู้ยาวไม่ตาย', ['Vampirism', 'Second Wind', 'Blood Pact']),
  makeBuild('Treasure Hunter', 'เก็บเงินและวิญญาณเร็ว ฟาร์มอาวุธและเลเวลไว', ['Magpie', 'Adrenaline', 'Soul Collector', 'Treasure Hunter']),
  makeBuild('Frost Echo', 'สโลว์ศัตรูแล้วซ้ำสกิล ตีแรงใส่เป้าที่ช้า', ['Frostbite', 'Arcane Echo', 'Archmage']),
];
