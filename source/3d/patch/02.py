import shutil
shutil.copy('/home/claude/sg3/lantern.out.js',S+'lantern.js')
ed('game.js',[("const tw = G.tower ? TOWER : null, hp","const tw = G.tower ? TOWER : G.lant ? LCM : null, hp"),("elite = e.elite, tw = G.tower ? TOWER : null;","elite = e.elite, tw = G.tower ? TOWER : G.lant ? LCM : null;"),
("let drops = boss ? 3 :","let drops = G.lant ? 0 : boss ? 3 :"),("  if (boss) finishDungeon(); else","  if (G.lant) lcKill(e); else if (boss) finishDungeon(); else"),
("  if (G.dead) return; G.dead = true;","  if (G.dead || (G.lant && lcDie())) return; G.dead = true;"),
("if (!G.maze || cellAt(x0, y0) === cellAt(x1, y1)) return true;","if (G.lant ? !G.solids.length : !G.maze || cellAt(x0, y0) === cellAt(x1, y1)) return true;"),
("  if (!G.maze) return P;","  if (G.lant) return lcWay(e, P.x, P.y); if (!G.maze) return P;"),
("updateTower(dt);","updateTower(dt); lcStep(dt);"),("function resetScene() {","function resetScene() { G.lant = null;")])
ed('boss.js',[("const m = cellMid(cellAt(e.x, e.y)), q = spawnEnemy","const m = G.lant ? e : cellMid(cellAt(e.x, e.y)), q = spawnEnemy")])
ed('ui.js',[("if (G.tower) { const T = G.tower, q = Math.max","if (G.lant) setTxt('dtxt', lcHud()); else if (G.tower) { const T = G.tower, q = Math.max"),("town ? 'Soulgate Meadow' : G.tower ?","town ? 'Soulgate Meadow' : G.lant ? 'เมืองโคม ขั้น ' + G.lant.tier : G.tower ?"),("  const act = el('act'); act.classList.toggle('town', town);","  if (!G.lant && el('lcbar')) el('lcbar').style.display = 'none'; const act = el('act'); act.classList.toggle('town', town);")])
ed('iso.js',[("  } else if (!G.maze) { box(","  } else if (G.lant) { lcPt = lcMini(box, dot); } else if (!G.maze) { box("),("function drawMinimap() {","let lcPt = null; function drawMinimap() { lcPt = null;"),("dot('#ffffff', P, 6); dot('#3ae06a', P, 4);","dot('#ffffff', lcPt || P, 6); dot('#3ae06a', lcPt || P, 4);"),("top = town ? 118 :","top = G.lant ? 0 : town ? 118 :")])
b=open('/home/claude/isoarpg/build.py').read()
if 'lantern.js' not in b: open('/home/claude/isoarpg/build.py','w').write(b.replace("'passive.js']","'passive.js','lantern.js']"))
