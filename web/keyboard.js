// The 3D 60% keyboard and the mouse in front of the cat.
// The cat faces the camera, so its keyboard is seen from the far side: the
// space row is nearest the cat and the user's left-hand keys are on screen right.
'use strict';
(() => {
  const { V } = K;
  const U = 0.15;          // one key unit in world space
  const CAP = 0.129;       // keycap footprint for a 1u key
  // The board follows the host it runs on: WebView2 says Windows, WKWebView says Mac. The names below
  // are what the popup calls a key, spelled the way that platform's keyboard prints it: a Mac has
  // ⌫ ⇥ ⇪ ⇧ ⏎, a Windows board reads Esc / Bksp / Del / Tab / Caps / Shift / Enter and Ctrl / Win / Alt.
  const WINDOWS = !/Mac OS X|Macintosh/i.test(navigator.userAgent);
  const L = WINDOWS
    ? { esc: 'Esc', grave: '`', bksp: 'Bksp', del: 'Del', tab: 'Tab', caps: 'Caps', shift: 'Shift', enter: 'Enter' }
    : { esc: 'esc', bksp: '⌫', tab: '⇥', caps: '⇪', shift: '⇧', enter: '⏎' };
  // The two places the layouts differ in shape: the Mac board puts esc in the top-left corner and one
  // wide ⌫ at the end of the number row, where a Windows board has ` in the corner and splits that
  // 2u into Bksp + Del, the way 65% boards sit those two side by side.
  const CORNER = WINDOWS ? ['Backquote', 1, L.grave, 'orange'] : ['Escape', 1, L.esc, 'orange'];
  const EDGE = WINDOWS
    ? [['Backspace', 1, L.bksp, 'mod'], ['Delete', 1, L.del, 'mod']]
    : [['Backspace', 2, L.bksp, 'mod']];
  const ROWS = [
    [CORNER, ['Digit1', 1, '1'], ['Digit2', 1, '2'], ['Digit3', 1, '3'], ['Digit4', 1, '4'],
     ['Digit5', 1, '5'], ['Digit6', 1, '6'], ['Digit7', 1, '7'], ['Digit8', 1, '8'], ['Digit9', 1, '9'],
     ['Digit0', 1, '0'], ['Minus', 1, '-'], ['Equal', 1, '='], ...EDGE],
    [['Tab', 1.5, L.tab, 'mod'], ['KeyQ', 1, 'Q'], ['KeyW', 1, 'W'], ['KeyE', 1, 'E'], ['KeyR', 1, 'R'], ['KeyT', 1, 'T'],
     ['KeyY', 1, 'Y'], ['KeyU', 1, 'U'], ['KeyI', 1, 'I'], ['KeyO', 1, 'O'], ['KeyP', 1, 'P'],
     ['BracketLeft', 1, '['], ['BracketRight', 1, ']'], ['Backslash', 1.5, '\\', 'mod']],
    [['CapsLock', 1.75, L.caps, 'mod'], ['KeyA', 1, 'A'], ['KeyS', 1, 'S'], ['KeyD', 1, 'D'], ['KeyF', 1, 'F'],
     ['KeyG', 1, 'G'], ['KeyH', 1, 'H'], ['KeyJ', 1, 'J'], ['KeyK', 1, 'K'], ['KeyL', 1, 'L'],
     ['Semicolon', 1, ';'], ['Quote', 1, "'"], ['Enter', 2.25, L.enter, 'orange']],
    [['ShiftLeft', 2.25, L.shift, 'mod'], ['KeyZ', 1, 'Z'], ['KeyX', 1, 'X'], ['KeyC', 1, 'C'], ['KeyV', 1, 'V'],
     ['KeyB', 1, 'B'], ['KeyN', 1, 'N'], ['KeyM', 1, 'M'], ['Comma', 1, ','], ['Period', 1, '.'],
     ['Slash', 1, '/'], ['ShiftRight', 1.75, L.shift, 'mod'], ['ArrowUp', 1, '↑', 'mod']],
  ];
  // The bottom row is where the two part company, and the one row whose width differs: the Windows
  // row is a full 15 units (Ctrl | Win | Alt | space | Alt | Menu, the right Alt on a cap of its own)
  // while the Mac row keeps ⌃ ⌥ ⌘ … ⌘ and ends one unit short, exactly as it always has.
  ROWS.push(WINDOWS
    ? [['ControlLeft', 1.25, 'Ctrl', 'mod'], ['MetaLeft', 1.25, 'Win', 'mod'], ['AltLeft', 1.25, 'Alt', 'mod'],
       ['Space', 5.75, 'space'], ['AltRight', 1.25, 'Alt', 'mod'], ['ContextMenu', 1.25, 'Menu', 'mod'],
       ['ArrowLeft', 1, '←', 'mod'], ['ArrowDown', 1, '↓', 'mod'], ['ArrowRight', 1, '→', 'mod']]
    : [['ControlLeft', 1.25, '⌃', 'mod'], ['AltLeft', 1.25, '⌥', 'mod'], ['MetaLeft', 1.25, '⌘', 'mod'],
       ['Space', 6.25, 'space'], ['MetaRight', 1, '⌘', 'mod'], ['ArrowLeft', 1, '←', 'mod'],
       ['ArrowDown', 1, '↓', 'mod'], ['ArrowRight', 1, '→', 'mod']]);
  // Aliases for keys this board has no cap for. Windows keeps ` where the Mac board has esc, so there
  // Escape lights that cap; on the Mac, Delete still presses ⌫ and the right-hand modifiers press its
  // second ⌘. Either way the right Win and the right Ctrl land on the left cap of the same modifier.
  const ALIAS = { Fn: 'ControlLeft', IntlBackslash: 'ShiftLeft', NumpadEnter: 'Enter' };
  if (WINDOWS) {
    ALIAS.Escape = 'Backquote';
    ALIAS.ControlRight = 'ControlLeft';
    ALIAS.MetaRight = 'MetaLeft';
  } else {
    Object.assign(ALIAS, {
      Backquote: 'Escape', Delete: 'Backspace', ControlRight: 'MetaRight', AltRight: 'MetaRight',
      ContextMenu: 'MetaRight',
    });
  }
  for (let i = 1; i <= 12; i++) ALIAS['F' + i] = 'Digit' + (i === 10 ? 0 : i === 11 ? 'Minus' : i === 12 ? 'Equal' : i);
  ALIAS.F11 = 'Minus'; ALIAS.F12 = 'Equal';
  for (let i = 0; i <= 9; i++) ALIAS['Numpad' + i] = 'Digit' + i;
  Object.assign(ALIAS, { NumpadAdd: 'Equal', NumpadSubtract: 'Minus', NumpadMultiply: 'Digit8', NumpadDivide: 'Slash', NumpadDecimal: 'Period', NumpadEqual: 'Equal' });
  // What the popup calls a key the board has no cap for: the name printed on the user's keyboard.
  const PRESS_NAME = { Escape: 'Esc', Backquote: '`', Delete: 'Del', ContextMenu: 'Menu', IntlBackslash: '\\', Fn: 'Fn' };
  // Keys the user types with the left hand; the cat presses them with the paw on screen right.
  const LEFT_HAND = new Set(['Escape', 'Backquote', 'Digit1', 'Digit2', 'Digit3', 'Digit4', 'Digit5', 'Tab', 'KeyQ', 'KeyW', 'KeyE',
    'KeyR', 'KeyT', 'CapsLock', 'KeyA', 'KeyS', 'KeyD', 'KeyF', 'KeyG', 'ShiftLeft', 'KeyZ', 'KeyX', 'KeyC', 'KeyV',
    'KeyB', 'ControlLeft', 'AltLeft', 'MetaLeft']);

  const board = new THREE.Group();
  // A little right of the cat (the mouse takes the left), far edge raised slightly like a real board.
  board.position.set(0.28, 0.02, 1.0);
  board.rotation.x = 0.06;
  K.scene.add(board);

  const W = 15 * U + 0.16, D = 5 * U + 0.16, H = 0.12;
  function slab(w, d, h, r, color, y) {
    const s = new THREE.Shape();
    const x0 = -w / 2, z0 = -d / 2;
    s.moveTo(x0 + r, z0); s.lineTo(x0 + w - r, z0); s.quadraticCurveTo(x0 + w, z0, x0 + w, z0 + r);
    s.lineTo(x0 + w, z0 + d - r); s.quadraticCurveTo(x0 + w, z0 + d, x0 + w - r, z0 + d);
    s.lineTo(x0 + r, z0 + d); s.quadraticCurveTo(x0, z0 + d, x0, z0 + d - r);
    s.lineTo(x0, z0 + r); s.quadraticCurveTo(x0, z0, x0 + r, z0);
    const g = new THREE.ExtrudeGeometry(s, { depth: h, bevelEnabled: false, curveSegments: 6 });
    g.rotateX(Math.PI / 2);
    g.translate(0, y + h, 0);
    return new THREE.Mesh(g, K.flat(color));
  }
  const caseMesh = slab(W, D, H, 0.07, '#252523', 0);
  const caseRim = slab(W + 0.05, D + 0.05, H + 0.02, 0.09, '#f4f1e6', -0.01);
  caseRim.material.side = THREE.BackSide;
  const plate = slab(W - 0.05, D - 0.05, 0.01, 0.05, '#2b2b28', H);
  board.add(caseRim, caseMesh, plate);

  // A keycap is a 4-sided frustum turned 45°, scaled to the key width: sloped sides, flat top.
  const capGeo = new THREE.CylinderGeometry(Math.SQRT1_2 * 0.8, Math.SQRT1_2, 1, 4, 1);
  capGeo.rotateY(Math.PI / 4);
  capGeo.translate(0, 0.5, 0);
  const sideMat = K.flat('#e6e3d8'), modSide = K.flat('#cbc7ba'), orangeSide = K.flat('#d39a4e');
  // A short dark notch at the near edge of each cap, like the gap between rows seen from above.
  const dotGeo = new THREE.PlaneGeometry(0.014, 0.02);
  dotGeo.rotateX(-Math.PI / 2);
  const dotMat = K.flat('#2a2a27');
  const CAP_H = 0.058;
  const COLORS = { base: new THREE.Color('#f8f7ef'), mod: new THREE.Color('#e0ddd2'), orange: new THREE.Color('#e9b064') };
  const HIT = new THREE.Color('#b9d84f');
  const keys = new Map();
  ROWS.forEach((row, r) => {
    let u = 0;
    for (const [code, width, label, kind = 'base'] of row) {
      const cx = u + width / 2;
      u += width;
      // user space → world: mirrored left/right, number row towards the camera.
      const x = (7.5 - cx) * U, z = (r - 2) * -U;
      const top = new THREE.MeshBasicMaterial({ color: COLORS[kind].clone() });
      const side = kind === 'mod' ? modSide : kind === 'orange' ? orangeSide : sideMat;
      const cap = new THREE.Mesh(capGeo, [side, top, K.flat('#1f1f1d')]);
      cap.scale.set(width * U - (U - CAP), CAP_H, CAP);
      const holder = new THREE.Group();
      holder.position.set(x, H + 0.01, z);
      const dot = new THREE.Mesh(dotGeo, dotMat);
      dot.position.set(0, CAP_H + 0.001, -CAP * 0.36);
      holder.add(cap, dot);
      board.add(holder);
      keys.set(code, { code, label, holder, top, base: COLORS[kind], x, z, down: false, glow: 0, depth: 0 });
    }
  });

  const world = new THREE.Vector3();
  K.keyboard = {
    group: board,
    releaseAll() { for (const key of keys.values()) key.down = false; },
    hitMeshes: [caseMesh, plate],
    resolve(code) { return keys.get(code) || keys.get(ALIAS[code]) || null; },
    // The popup name for a press: the cap's own label, or the name of a key that has no cap.
    labelFor(code, key) { return key.code === code ? key.label : (PRESS_NAME[code] || key.label); },
    leftHand: code => LEFT_HAND.has(ALIAS[code] || code),
    // World-space top centre of a key, including how far it is pushed in.
    keyTop(key, out = world) {
      board.updateMatrixWorld();
      return out.set(key.x, H + 0.01 + CAP_H - key.depth, key.z).applyMatrix4(board.matrixWorld);
    },
    update(dt) {
      for (const key of keys.values()) {
        const depthTarget = key.down ? 0.032 : 0;
        key.depth += (depthTarget - key.depth) * K.approach(key.down ? 60 : 24, dt);
        key.glow += ((key.down ? 1 : 0) - key.glow) * K.approach(key.down ? 40 : 5, dt);
        key.holder.position.y = H + 0.01 - key.depth;
        key.top.color.copy(key.base).lerp(HIT, key.glow);
      }
    },
  };

  // Mouse: a chubby white computer mouse lying on the desk, buttons and wheel at the front
  // (towards the viewer, the way the cat holds it), palm hump at the back under the cat's paw,
  // a dark sticker outline, and a cable trailing off to the side.
  const mouse = new THREE.Group();
  const MOUSE_HOME = V(-1.16, 0.02, 0.96);
  mouse.position.copy(MOUSE_HOME);
  const shape = new THREE.Group();
  shape.rotation.y = -0.18;
  mouse.add(shape);
  const MW = 0.145, MH = 0.1, ML = 0.21;
  const domeGeo = new THREE.SphereGeometry(1, 40, 24, 0, Math.PI * 2, 0, Math.PI / 2);
  {
    // Egg in plan (fuller at the back), highest just behind the middle, with a little side shading.
    const q = domeGeo.attributes.position, colors = [];
    const top = new THREE.Color('#fbfbf3'), side = new THREE.Color('#dedad0'), c = new THREE.Color();
    for (let i = 0; i < q.count; i++) {
      const x = q.getX(i), y = q.getY(i), z = q.getZ(i);
      q.setXYZ(i, x * (1 - 0.14 * z), y * (1 - 0.18 * z), z);
      c.copy(side).lerp(top, K.smooth(0.15, 0.75, y));
      colors.push(c.r, c.g, c.b);
    }
    domeGeo.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
  }
  // 3D style shades the sides from the vertex colours; 2D is one flat tone.
  const bodyMat = new THREE.MeshBasicMaterial({ vertexColors: true, color: '#ffffff' });
  const dome = new THREE.Mesh(domeGeo, bodyMat);
  dome.scale.set(MW, MH, ML);
  const shell = (color, grow, order) => {
    const m = new THREE.Mesh(domeGeo, K.back(color));
    m.scale.set(MW + grow, MH + grow, ML + grow);
    m.position.y = -grow * 0.3;
    m.renderOrder = order;
    return m;
  };
  // Seam between the two buttons along the front half, and the scroll wheel in it.
  const onTop = (x, z) => MH * (1 - 0.18 * z / ML) * Math.sqrt(Math.max(0, 1 - (x / (MW * (1 - 0.14 * z / ML))) ** 2 - (z / ML) ** 2));
  const seam = new K.TaperTube(12, 4, new THREE.MeshBasicMaterial({ color: '#2a2a27', depthTest: false }), 6);
  seam.update((t, out) => { const z = K.mix(ML * 0.02, ML * 0.95, t); return out.set(0, onTop(0, z) + 0.002, z); }, () => 0.0045);
  const wheel = new THREE.Mesh(new THREE.SphereGeometry(1, 16, 10), new THREE.MeshBasicMaterial({ color: '#e9a94f', depthTest: false }));
  wheel.scale.set(0.016, 0.012, 0.03);
  wheel.position.set(0, onTop(0, ML * 0.5) + 0.004, ML * 0.5);
  wheel.renderOrder = 7;
  // The left and right buttons light up on a click, like the keys do: a thin shell laid over the
  // front half of the dome, one either side of the seam. Phis 0..π/2 cover screen left, π/2..π screen
  // right, and the same egg-shaped squash the dome gets keeps the two in step.
  const padGeo = start => {
    const g = new THREE.SphereGeometry(1, 26, 12, start, Math.PI / 2, 0, Math.PI / 2);
    const q = g.attributes.position;
    for (let i = 0; i < q.count; i++) {
      const x = q.getX(i), y = q.getY(i), z = q.getZ(i);
      q.setXYZ(i, x * (1 - 0.14 * z), y * (1 - 0.18 * z), z);
    }
    return g;
  };
  // A flat patch used to sit here, but its normal faced down, so seen from above it was back-face
  // culled and no click ever showed. A shell just outside the dome reads from any angle.
  const padMat = () => new THREE.MeshBasicMaterial({ color: '#b9d84f', transparent: true, opacity: 0, side: THREE.DoubleSide });
  // The cat's board already mirrors the user (left-hand keys land on screen right), so the user's
  // left button does the same and lights the screen-right half.
  const leftMat = padMat(), rightMat = padMat();
  const leftButton = new THREE.Mesh(padGeo(Math.PI / 2), leftMat);
  const rightButton = new THREE.Mesh(padGeo(0), rightMat);
  for (const pad of [leftButton, rightButton]) {
    // A hair outside the dome: enough to clear depth fighting, not enough to show as a rim.
    pad.scale.set(MW + 0.004, MH + 0.004, ML + 0.004);
    pad.renderOrder = 5;
  }
  shape.add(shell('#f4f1e6', 0.03, -2), shell('#1d1d1b', 0.013, -1), dome, leftButton, rightButton, seam.mesh, wheel);
  K.scene.add(mouse);
  // Cable: leaves the front of the mouse and curls away to the left, off the desk.
  const cable = new K.TaperTube(24, 6, K.flat('#2a2a27'), 1);
  K.scene.add(cable.mesh);
  const cableStart = V(0, 0, 0), cableEnd = V(-1.6, 0.02, 1.7), cableMid = V(0, 0, 0);
  const faceTop = V(0, 0, 0);

  // A small mat under the mouse, in the same sticker language as the desk: an oat-coloured cloth
  // and nothing else: the outline alone defines it, a second line inside only makes noise. Bigger
  // than the mouse by a margin on every side, so the mouse can wander over it without hanging off.
  const PAD = { w: 0.74, d: 0.78, r: 0.09, h: 0.012 };
  const mat = new THREE.Group();
  mat.position.set(MOUSE_HOME.x + 0.03, 0, MOUSE_HOME.z + 0.02);
  mat.rotation.y = -0.06;
  K.scene.add(mat);
  // The rim sits a hair lower than the cloth, so it reads as a thin dark edge around it: enough to
  // sit on a wallpaper, not a frame.
  mat.add(
    slab(PAD.w + 0.016, PAD.d + 0.016, PAD.h * 0.55, PAD.r + 0.008, '#2a2823', 0),
    slab(PAD.w, PAD.d, PAD.h, PAD.r, '#ded7c5', 0),
  );

  // How far the little mouse may slide on its mat: a hand's width of cloth to the left and behind,
  // but only a couple of millimetres to the right before the keyboard is in the way.
  const REACH = { left: 0.13, right: 0.06, z: 0.115 };

  // What the mat remembers of the pointer: a short dotted track where it has just been, the dots
  // shrinking and fading back down the trail. Dots rather than a line at this size — a hairline on
  // a 60 px mat reads as a scratch, a dotted track reads as a path.
  const trailGeo = new THREE.CircleGeometry(1, 10);
  trailGeo.rotateX(-Math.PI / 2);
  const trailMat = () => new THREE.MeshBasicMaterial({ color: '#93a85c', transparent: true, opacity: 0, depthWrite: false });
  const DOTS = 16;
  const dots = [];                       // { mesh, x, z, t }, oldest first
  for (let i = 0; i < DOTS; i++) {
    const mesh = new THREE.Mesh(trailGeo, trailMat());
    mesh.renderOrder = 4;
    mesh.visible = false;
    K.scene.add(mesh);
    dots.push({ mesh, x: 0, z: 0, t: -100 });
  }
  let dotT = 0;
  const DOT = { life: 1.6, gap: 0.024, y: PAD.h + 0.004 };
  function retrace() {
    for (let i = dots.length - 1; i >= 0; i--) {
      const d = dots[i], age = dotT - d.t;
      if (age > DOT.life) { d.mesh.visible = false; continue; }
      const left = 1 - age / DOT.life;
      d.mesh.visible = true;
      d.mesh.position.set(d.x, DOT.y, d.z);
      d.mesh.scale.setScalar(0.008 + 0.004 * left);
      d.mesh.material.opacity = 0.7 * left;
    }
  }
  K.mouseProp = {
    group: mouse,
    home: MOUSE_HOME,
    hitMeshes: [dome],
    offset: V(0, 0, 0),
    kick: V(0, 0, 0),
    pressed: 0,
    left: 0,
    right: 0,
    // The disc follows the real mouse with a little lag and slides back home when let go.
    follow: new K.Spring(V(0, 0, 0), 4, 0.75),
    // Where the real pointer is on the mat, in world units out from the mat's centre; the host maps
    // the pointer onto the screen and hands the page `u, v` in 0..1. 轻微映射: the little mouse
    // follows it part of the way across the mat, reaching its limit exactly at the edge of the
    // screen instead of sticking there half-way. The reach is lopsided because the mat is: what the
    // nose cannot do to the right, a slight turn does, so that side still answers.
    ghost: V(0, 0, 0),
    turn: 0,
    aimed: false,
    aim(u, v) {
      this.aimed = true;
      this.ghost.set((u - 0.5) * 0.66, 0, (v - 0.5) * 0.62);
      const side = u < 0.5 ? REACH.left : REACH.right;
      this.kick.set((u - 0.5) * 2 * side, 0, (v - 0.5) * 2 * REACH.z);
      this.turn = (u - 0.5) * 0.26;
    },
    // A host that only reports deltas (the Mac app) sends no whole-screen mapping, so walk the
    // ghost after them instead: the mat still picks the pointer up, just without the absolute
    // position to put it back where it belongs.
    nudge(dx, dy) {
      if (this.aimed) return;
      this.ghost.x = K.clamp(this.ghost.x + dx * 0.004, -0.31, 0.31);
      this.ghost.z = K.clamp(this.ghost.z + dy * 0.004, -0.28, 0.28);
      this.kick.set(
        K.clamp(this.ghost.x * 0.42, -REACH.left, REACH.right),
        0,
        K.clamp(this.ghost.z * 0.32, -REACH.z, REACH.z),
      );
      this.turn = K.clamp(this.ghost.x * 0.45, -0.15, 0.15);
    },
    clearTrail() {
      dotT = 0;
      for (const d of dots) { d.t = -100; d.mesh.visible = false; }
      this.turn = 0;
    },
    // How many dots the mat is holding: handy when checking the trail from the console.
    trailMarks() {
      let n = 0;
      for (const d of dots) if (d.mesh.visible) n += 1;
      return n;
    },
    update(dt, left, right, other) {
      dotT += dt;
      this.offset.copy(this.follow.step(this.kick, dt));
      mouse.position.copy(MOUSE_HOME).add(this.offset);
      // A dot on the mat each time the pointer has travelled a little. The dots come from the
      // pointer, not from the mouse: the mouse is only a cat's toy on the mat, while the path is
      // the user's own hand.
      const x = mat.position.x + this.ghost.x, z = mat.position.z + this.ghost.z;
      const newest = dots[dots.length - 1];
      if (Math.abs(x - newest.x) + Math.abs(z - newest.z) > DOT.gap) {
        const d = dots.shift();
        dots.push({ mesh: d.mesh, x, z, t: dotT });
      }
      retrace();
      const down = left || right || other;
      this.pressed += ((down ? 1 : 0) - this.pressed) * K.approach(30, dt);
      this.left += ((left ? 1 : 0) - this.left) * K.approach(30, dt);
      this.right += ((right ? 1 : 0) - this.right) * K.approach(30, dt);
      leftMat.opacity = 0.9 * this.left;
      rightMat.opacity = 0.9 * this.right;
      // A click squashes the mouse a touch under the paw.
      shape.scale.set(1 + 0.03 * this.pressed, 1 - 0.1 * this.pressed, 1);
      // The nose leans towards the pointer's side of the screen.
      shape.rotation.y = -0.18 + this.turn;
      // The cable hangs from the front of the mouse and sags on its way off the desk.
      mouse.updateMatrixWorld();
      cableStart.set(0, MH * 0.25, ML * 0.98).applyMatrix4(shape.matrixWorld);
      cableMid.set((cableStart.x + cableEnd.x) / 2 + 0.1, 0.02, (cableStart.z + cableEnd.z) / 2 + 0.12);
      cable.update((t, o) => o.set(
        (1 - t) ** 2 * cableStart.x + 2 * (1 - t) * t * cableMid.x + t * t * cableEnd.x,
        (1 - t) ** 2 * cableStart.y + 2 * (1 - t) * t * cableMid.y + t * t * cableEnd.y,
        (1 - t) ** 2 * cableStart.z + 2 * (1 - t) * t * cableMid.z + t * t * cableEnd.z), () => 0.011);
    },
    setStyle(style) {
      const flat = style !== '3d';
      bodyMat.vertexColors = !flat;
      bodyMat.color.set(flat ? '#f8f7f0' : '#ffffff');
      bodyMat.needsUpdate = true;
    },
    // Where a paw rests on the mouse, in world space: on the palm hump at the back, so the
    // buttons, wheel and cable stay in view in front of it.
    top(out) {
      mouse.updateMatrixWorld();
      return out.copy(faceTop.set(0, MH + 0.045, -ML * 0.3)).applyMatrix4(shape.matrixWorld);
    },
  };
})();
