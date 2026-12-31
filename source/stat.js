// ===================== ระบบ Stat: 8 ค่า เลเวลละ 1 แต้ม โบนัสพิเศษทุก 15 แต้ม =====================
const AT_MAX = 75, AT_STEP = 15;
const ATTRS = [
  { id: 'tou', name: 'Toughness', th: 'อึด', col: '#d8483a', per: ['HP สูงสุด +2.5%', 'เกราะ +1%'], tr: ['ฟื้น HP +0.6% ต่อวิ', 'ลดดาเมจที่ได้รับ 8%', 'HP ต่ำกว่า 35% ลดดาเมจเพิ่ม 20%', 'สะท้อนดาเมจ 60%', 'โดนถึงตายจะรอดด้วย HP 40% (ครั้งเดียวต่อรอบ)'] },
  { id: 'sav', name: 'Savagery', th: 'ดุดัน', col: '#e07a2a', per: ['ดาเมจ +1%'], tr: ['ดาเมจ +15% ใส่ศัตรูที่ HP ต่ำกว่า 30%', 'ดาเมจ +12% ใส่อีลีทและบอส', 'เลือดไหล 25% ของดาเมจ ใน 3 วิ', 'ดาเมจ +15% ใส่ศัตรูที่ HP เต็ม', 'ดาเมจทั้งหมด +12%'] },
  { id: 'fur', name: 'Fury', th: 'เกรี้ยวกราด', col: '#e0a82a', per: ['ความเร็วโจมตี +0.5%'], tr: ['ฆ่าศัตรูได้ตีเร็ว +2% 4 วิ (ซ้อน 5 ชั้น)', 'HP ยิ่งน้อยดาเมจยิ่งเพิ่ม สูงสุด +20%', 'โจมตีหลักทุกครั้งที่ 4 ปล่อยคลื่นกระแทก 60%', 'โอกาสร่ายสกิลซ้ำ +8%', 'ความเร็วโจมตี +15%'] },
  { id: 'det', name: 'Determination', th: 'มุ่งมั่น', col: '#4a9a4a', per: ['ดาเมจจากบอสและอีลีท -0.4%', 'คูลดาวน์ -0.15%'], tr: ['คูลดาวน์สกิล -4%', 'ยืนนิ่งเกราะมีผล +25%', 'ฆ่าอีลีท/บอสฟื้น HP 12%', 'ใช้สกิลมีโอกาส 8% รีเฟรชคูลดาวน์', 'HP ต่ำกว่า 20% ฟื้น 50% (ครั้งเดียวต่อรอบ)'] },
  { id: 'zea', name: 'Zeal', th: 'ศรัทธา', col: '#d85a9a', per: ['ฟื้น HP +0.02% ต่อวิ', 'ฆ่าศัตรูฟื้น HP +0.03%'], tr: ['ดูดเลือด 0.6% ของดาเมจ', 'ฆ่า 1 ตัวลดคูลดาวน์ทุกสกิล 0.1 วิ', 'ฟื้น HP +1% ต่อวิ', 'ดูดเลือดเพิ่มอีก 0.8%', 'การฟื้น HP ทุกแบบแรงขึ้น 40%'] },
  { id: 'wil', name: 'Willpower', th: 'พลังจิต', col: '#7a5ae0', per: ['ดาเมจธาตุและพิษ +1%', 'พื้นที่สกิล +0.3%'], tr: ['ดาเมจสายฟ้าเพิ่ม 8% ของการโจมตี', 'ดาเมจ +12% ใส่ศัตรูที่ถูกทำให้ช้า', 'โอกาส 5% แช่แข็งศัตรู', 'ดาเมจไฟเพิ่ม 10% ของการโจมตี', 'โอกาส 4% เรียกอุกกาบาต'] },
  { id: 'dex', name: 'Dexterity', th: 'คล่องแคล่ว', col: '#2a9ab8', per: ['โอกาสคริติคอล +0.25%', 'ความเร็วเดิน +0.15%'], tr: ['โอกาสหลบการโจมตี 6%', 'ดาเมจ +10% ขณะเคลื่อนที่', 'กระสุนมีโอกาส 15% ทะลุเพิ่ม 2 ตัว', 'โอกาสหลบเพิ่มอีก 8%', 'ทอยคริติคอล 2 ครั้ง เอาผลที่ดีกว่า'] },
  { id: 'bra', name: 'Bravery', th: 'กล้าหาญ', col: '#c89a1a', per: ['ดาเมจคริติคอล +1.2%', 'Silver / วิญญาณ / XP +0.5%'], tr: ['โอกาสดรอปอาวุธ +15%', 'Silver และวิญญาณ +15%', 'ดาเมจคริติคอล +20%', 'XP ตัวละครและอาวุธ +20%', 'ดาเมจ +15% ใส่อีลีทและบอส'] },
];
const AT_BY = {}; for (const a of ATTRS) AT_BY[a.id] = a;
// ลำดับลงแต้มแนะนำของแต่ละอาชีพ [stat, ลงถึงเท่าไร]
const AT_PLAN = {
  Vanguard: [['tou', 15], ['sav', 15], ['tou', 30], ['fur', 15], ['sav', 30], ['tou', 45], ['zea', 15], ['sav', 45], ['tou', 60]],
  Arcanist: [['tou', 15], ['wil', 15], ['tou', 30], ['wil', 30], ['sav', 15], ['det', 15], ['wil', 45], ['tou', 45], ['sav', 30]],
  Stalker: [['tou', 15], ['dex', 15], ['tou', 30], ['dex', 30], ['sav', 15], ['bra', 15], ['dex', 45], ['tou', 45], ['sav', 30]],
};
const atOf = s => s.at || (s.at = {}), atUsed = s => { let n = 0; const o = atOf(s); for (const a of ATTRS) n += o[a.id] || 0; return n; }, atFree = s => Math.max(0, s.lvl - atUsed(s));
function atAdd(id, n) { const o = atOf(save), v = o[id] || 0, d = n > 0 ? Math.min(n, AT_MAX - v, atFree(save)) : -Math.min(-n, v); if (!d) return 0; o[id] = v + d; if (!o[id]) delete o[id]; return d; }
function atAuto() { let n = 0; for (const [id, to] of AT_PLAN[save.cls]) { const v = atOf(save)[id] || 0; if (v < to) n += atAdd(id, to - v); } for (const a of ['sav', 'tou', 'fur', 'bra']) if (atFree(save)) n += atAdd(a, 100); return n; }
const baseHp = l => 100 + 6 * (l - 1) + 1.1 * (l - 1) * (l - 1); // เลือดพื้นฐานโตตามเลเวล ไม่พึ่งของสวมใส่อย่างเดียว
function applyAttrs(s, f, fx) { // เติมค่าลง f/fx แล้วคืนตัวคูณ
  const o = atOf(s), v = id => o[id] || 0, T = (id, n) => v(id) >= n * AT_STEP, add = (k, n) => { fx[k] = Math.round(((fx[k] || 0) + n) * 100) / 100; }, m = { hp: 1 + v('tou') * 0.025, arm: 1 + v('tou') * 0.01, dmg: 1 + v('sav') * 0.01, dr: 0, bdr: v('det') * 0.004, heal: 1, lokp: v('zea') * 0.0003, undy: T('tou', 5) };
  if (T('tou', 1)) f.Regen += 0.6; if (T('tou', 2)) m.dr = 0.08; if (T('tou', 3)) add('laststand', 20); if (T('tou', 4)) add('thorns', 60);
  if (T('sav', 1)) add('execute', 15); if (T('sav', 2)) add('giant', 12); if (T('sav', 3)) add('bleed', 25); if (T('sav', 4)) add('opener', 15); if (T('sav', 5)) m.dmg *= 1.12;
  f.AttackSpeedPct += v('fur') * 0.5 + (T('fur', 5) ? 15 : 0); if (T('fur', 1)) add('bloodlust', 2); if (T('fur', 2)) add('berserk', 20); if (T('fur', 3)) add('shock', 60); if (T('fur', 4)) add('echo', 8);
  f.CooldownReduction += v('det') * 0.15 + (T('det', 1) ? 4 : 0); if (T('det', 2)) add('fortress', 25); if (T('det', 3)) add('adrenaline', 12); if (T('det', 4)) add('surge', 8); if (T('det', 5)) add('secondwind', 1);
  f.Regen += v('zea') * 0.02 + (T('zea', 3) ? 1 : 0); if (T('zea', 1)) add('vamp', 0.6); if (T('zea', 2)) add('overflow', 0.1); if (T('zea', 4)) add('vamp', 0.8); if (T('zea', 5)) m.heal = 1.4;
  if (T('wil', 1)) add('boltDmg', 8); if (T('wil', 2)) add('frostbite', 12); if (T('wil', 3)) add('freeze', 5); if (T('wil', 4)) add('fireDmg', 10); if (T('wil', 5)) add('meteor', 4);
  if (v('wil')) { add('area', v('wil') * 0.3); for (const k of ['fireDmg', 'iceDmg', 'boltDmg', 'poison', 'burn']) if (fx[k]) fx[k] = Math.round(fx[k] * (1 + v('wil') * 0.01) * 10) / 10; }
  f.CritChance += v('dex') * 0.25; f.MoveSpeed += v('dex') * 0.075; if (T('dex', 1)) add('phantom', 6); if (T('dex', 2)) add('windwalk', 10); if (T('dex', 3)) add('pierce', 15); if (T('dex', 4)) add('phantom', 8); if (T('dex', 5)) add('lucky', 1);
  const b = v('bra') * 0.5; f.CritDamage += v('bra') * 1.2 + (T('bra', 3) ? 20 : 0); f.GoldFind += b + (T('bra', 2) ? 15 : 0); f.SoulFind += b + (T('bra', 2) ? 15 : 0); f.XpGain += b + (T('bra', 4) ? 20 : 0); if (T('bra', 4)) f.WeaponXpGain += 20; if (T('bra', 1)) f.WeaponDrop += 15; if (T('bra', 5)) add('giant', 15);
  return m;
}
// เพดานดาเมจต่อ 1 ครั้ง (ส่วนของ HP สูงสุด) กันตายในทีเดียว
const hitCap = src => (src && src.boss ? 0.7 : src && src.elite ? 0.45 : 0.32);
const topStage = () => { let s = 1; while (s < STAGES && save.cleared[s]) s++; return s; };
function hitsToDie(st) { const raw = Math.max(...zoneOf(st).mon.map(k => MON[k].dmg)) * EnemyDmgScale(st) * (save.cls === 'Vanguard' ? meleeGuard(st) : save.cls === 'Stalker' ? 0.85 : 1) * (1 - F.dr) * (1 - F.at.dr); return Math.ceil(F.maxHp / Math.min(raw, F.maxHp * hitCap())); }
