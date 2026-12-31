
// ===================== โหมด 120 Hz สำหรับ iPhone จอ ProMotion =====================
// iOS ล็อก requestAnimationFrame ไว้ที่ 60 ครั้ง/วินาที จึงแทรกเฟรมกลางระหว่างสองรอบด้วยตัวจับเวลา
// และวาดด้วย WebGL ใน worker ลง OffscreenCanvas ซึ่งไม่ต้องรอรอบวาดของหน้าเว็บ
// เครื่องที่ rAF เร็วกว่า 60 อยู่แล้ว (PC 144 Hz / Safari ที่ปลดล็อก) ไม่ถูกแทรกเฟรม
const HZ = { on: false, iv: 16.7, prev: 0, cost: 4, slow: false, tk: null, tid: 0, err: '', miss: 0 };
const HZ_KEY = 'soulgate-hz';
const hzCan = () => GX.on && typeof Worker !== 'undefined' && typeof createImageBitmap !== 'undefined' && !!HTMLCanvasElement.prototype.transferControlToOffscreen;
// ไม่มีคำสั่งถามว่าจอกี่ Hz: เปิดเองเฉพาะ iPhone ขนาดจอที่เป็น 120 Hz ทุกรุ่น ที่เหลือเปิดเองได้ใน Settings
function hzAuto() { return /iPhone/.test(navigator.userAgent) && [402, 420, 440].includes(Math.min(screen.width, screen.height)); }
function hzInit() { let v = null; try { v = localStorage.getItem(HZ_KEY); } catch (e) {} if (hzCan() && (v === null ? hzAuto() : v === '1')) hzStart(); else if (GX.on) gxStart(false); }
function hzToggle() { if (HZ.on) hzStop(); else { HZ.err = ''; hzStart(); } try { localStorage.setItem(HZ_KEY, HZ.on ? '1' : '0'); } catch (e) {} }
function hzStart() {
  if (HZ.on || !hzCan()) return;
  try {
    Object.assign(HZ, { on: true, slow: false, cost: 4 }); gxStart(true);
    // กล่องจิ๋วที่เลื่อนแบบ smooth ตลอด ช่วยให้จอ ProMotion ค้างที่อัตราสูง
    const k = document.createElement('div'); k.style.cssText = 'position:absolute;left:0;top:0;width:2px;height:2px;overflow:scroll;opacity:.01;pointer-events:none'; k.innerHTML = '<div style="height:3000px"></div>'; cv.after(k); HZ.tk = k;
    let dn = false; HZ.tid = setInterval(() => { if (document.hidden) return; dn = !dn; k.scrollTo({ top: dn ? 2900 : 0, behavior: 'smooth' }); }, 350);
  } catch (e) { hzStop('start'); }
}
function hzStop(err) { if (err) HZ.err = err; clearInterval(HZ.tid); if (HZ.tk) HZ.tk.remove(); HZ.tk = null; HZ.on = false; gxStart(false); }
// worker ยังวาดภาพก่อนหน้าไม่เสร็จ: ข้ามภาพนี้ กันภาพหน่วงสะสม
function hzBusy() { if (GX.mode !== 'worker' || GX.pend < 2) { GX.skip = 0; return false; } HZ.miss++; if (++GX.skip > 240) hzStop('stall'); return true; }
function hzCost(ms) { HZ.cost += (Math.min(ms, 40) - HZ.cost) * 0.04; if (HZ.cost > 7.2) HZ.slow = true; else if (HZ.cost < 6) HZ.slow = false; }
// เรียกทุกรอบ rAF: ถ้ารอบห่างกัน ~16.7 ms ให้แทรกอีกเฟรมตรงกลาง (งดเมื่อเครื่องวาดไม่ทัน เพื่อให้ 60 นิ่ง)
function hzRaf(now, step) {
  const d = now - HZ.prev; HZ.prev = now; if (d > 4 && d < 50) HZ.iv += (d - HZ.iv) * 0.1;
  if (!HZ.on || !GX.live || HZ.slow || HZ.iv < 14 || HZ.iv > 20 || uiOpen()) return;
  const half = HZ.iv / 2; setTimeout(() => { if (HZ.on && !document.hidden && HZ.prev === now && performance.now() < now + HZ.iv * 0.9) step(now + half); }, Math.max(0, now + half - performance.now()));
}
const gxInfo = () => (GX.mode === 'worker' ? 'แยกเธรด' : GX.on ? 'ปกติ' : 'แบบเดิม') + ' · คำนวณ ' + HZ.cost.toFixed(1) + ' ms · ชุดวาด ' + GX.ndc + ' · ข้ามภาพ ' + HZ.miss;
