(() => {
  // node_modules/.pnpm/@livliv-dev+player@0.6.2/node_modules/@livliv-dev/player/dist/chunks/params-DrCvkGgW.js
  var e = () => ({ angleX: 0, angleY: 0, angleZ: 0, eyeLOpen: 1, eyeROpen: 1, eyeBallX: 0, eyeBallY: 0, browLY: 0, browRY: 0, mouthOpen: 0, smile: 0, vowel: 0, bodyX: 0, bodyZ: 0, breath: 0 });
  var t = { angleX: [-30, 30], angleY: [-30, 30], angleZ: [-30, 30], eyeLOpen: [0, 1], eyeROpen: [0, 1], eyeBallX: [-1, 1], eyeBallY: [-1, 1], browLY: [-1, 1], browRY: [-1, 1], mouthOpen: [0, 1], smile: [0, 1], vowel: [-1, 1], bodyX: [-10, 10], bodyZ: [-10, 10], breath: [0, 1] };
  var n = (e5, t4, n4) => {
    let r5 = Math.min(1, Math.max(0, (n4 - e5) / (t4 - e5)));
    return r5 * r5 * (3 - 2 * r5);
  };
  var r = (e5, t4) => t4 ? n(0.03, 0.06, e5) : n(0.02, 0.2, e5);
  var i = 0.035;
  var a = (e5, t4 = 0) => {
    let n4 = e5 / 0.075, r5 = t4 / 0.075;
    return Math.max(0, Math.min(1, n4 < 1 ? 1 - n4 : n4 < 1 + r5 ? 0 : n4 < 2.6 + r5 ? (n4 - 1 - r5) / 1.6 : 1));
  };
  var o = (e5, t4 = 0) => e5 / 0.075 >= 2.6 + t4 / 0.075;
  var s = () => ({ turn: 1, nod: 1, hair: 1, blink: 1, expr: 1, mouth: 1, breath: 1, gaze: 1 });
  var c = [`turn`, `nod`, `hair`, `hairFront`, `hairBack`, `hairSway`, `hairRest`, `blink`, `expr`, `mouth`, `breath`, `gaze`, `fringe`, `parts`, `partsEar`, `partsCheek`, `partsMass`];
  function l(e5) {
    let t4 = s(), n4 = e5?.tuning;
    if (!n4) return t4;
    for (let e6 of c) {
      let r5 = n4[e6];
      typeof r5 == `number` && Number.isFinite(r5) && r5 >= 0 && (t4[e6] = r5);
    }
    return t4;
  }

  // node_modules/.pnpm/@livliv-dev+player@0.6.2/node_modules/@livliv-dev/player/dist/chunks/idle-D2vkGKm8.js
  var r2 = [`hip_l`, `hip_r`, `ankle_l`, `ankle_r`, `knee_l`, `knee_r`, `shoulder_l`, `shoulder_r`, `elbow_l`, `elbow_r`, `wrist_l`, `wrist_r`, `neck`];
  var i2 = 0.5;
  var a2 = 0.7;
  var o2 = 0.5;
  var s2 = [0, 0.3];
  var c2 = 0.04;
  var l2 = 0.7;
  var u = 0.35;
  var d = 0.035;
  var f = 4.2;
  var p = 0.11;
  var m = 2.2 * Math.PI / 180;
  var h = 0.5;
  var g = 0.4;
  var _ = 3.2;
  var v = 0.018;
  var y = 0.3;
  function b(e5, t4) {
    let n4 = e5.body, r5 = Math.max(1, e5.face[2] - e5.face[0]), i6 = (n4.hip_l[0] + n4.hip_r[0]) / 2, a5 = (n4.hip_l[1] + n4.hip_r[1]) / 2, o5 = Math.max(a5 + 1, Math.min(n4.ankle_l[1], n4.ankle_r[1])), s4 = (n4.ankle_l[0] + n4.ankle_r[0]) / 2, c4 = (n4.ankle_l[1] + n4.ankle_r[1]) / 2, l4 = e5.frame ?? [0, 0, t4[0], t4[1]], u2 = [n4.knee_l, n4.knee_r].filter((e6) => !!e6 && e6[2] >= 0.3 && e6[1] > a5 && e6[1] < o5), d4 = u2.length ? u2.reduce((e6, t5) => e6 + t5[1], 0) / u2.length : a5 + 0.5 * (o5 - a5);
    return { hx: i6, hy: a5, ankleY: o5, ax: s4, ay: c4, groundY: n4.ground_y, fw: r5, uw: l4[2] - l4[0], uh: l4[3] - l4[1], kneeY: d4 };
  }
  function x(e5, t4, n4, r5) {
    let i6 = t4.frame;
    if (!i6 || e5 === `whole`) return null;
    if (e5 === `frame` || !r5) return i6;
    let a5 = i6[1], o5 = Math.min(n4[1], r5.kneeY + 0.18 * (r5.ankleY - r5.kneeY));
    if (!(o5 - a5 > i6[3] - i6[1])) return i6;
    let s4 = (i6[0] + i6[2]) / 2, c4 = (o5 - a5) * (i6[2] - i6[0]) / (i6[3] - i6[1]);
    return [s4 - c4 / 2, a5, s4 + c4 / 2, o5];
  }
  var w = `livemaker-puppet`;
  var E = [`full_body`];
  var D = { canvas: 8192, layers: 512, images: 2048, expressions: 256, eyes: 16, chains: 64, points: 256, texture: 8192, texels: 64 * 2 ** 20, modelJson: 4 * 2 ** 20, keyforms: 32 * 2 ** 20, vertices: 2 ** 21, skinned: 2 ** 20, parts: 32, partPoints: 16, ears: 8, cheeks: 4, masses: 2, lobes: 2, cuts: 4, pins: 8, needs: 16, maskCells: 16384, maskBytes: 65536, partVertices: 2 ** 18, partWork: 2 ** 22 };
  var O = (e5, t4) => Object.assign(Error(t4), { code: e5 });
  var k = 1e6;
  var A = [`head`, `body`, `hair_back`, `hair_side`, `hair_front`, `hair_inner`];
  var j = (e5, t4) => Math.max(6, Math.round(Math.max(e5, t4) / 128));
  var M = (e5) => e5.rig?.lattice ?? j(e5.canvas[0], e5.canvas[1]);
  var ee = /^textures\/[A-Za-z0-9_][A-Za-z0-9_.-]*\.(?:webp|png)$/;
  var N = /^(?!.*(?:^|\/)\.\.(?:\/|$))[A-Za-z0-9_][A-Za-z0-9_.-]*(?:\/[A-Za-z0-9_][A-Za-z0-9_.-]*)*$/;
  var P = /* @__PURE__ */ new WeakSet();
  function F(e5, t4 = L()) {
    if (!e5 || typeof e5 != `object` || Array.isArray(e5)) throw O(`not-a-model`, `not a LivLiv model (model.json is not an object)`);
    if (P.has(e5)) return e5;
    let n4 = e5;
    if (n4.format === void 0 || n4.format === `livemaker-puppet`) {
      let e6 = n4.version ?? 3;
      if (e6 > 3) throw O(`not-a-model`, `this model says format "${w}" version ${e6}, which never existed`);
      return I(n4), P.add(n4), n4;
    }
    if (n4.format !== `livliv-model`) throw O(`not-a-model`, `not a LivLiv model (format "${String(n4.format)}")`);
    let r5 = n4.version;
    if (typeof r5 != `number` || r5 > 4) throw O(`newer-format`, `this model is format version ${r5}; this player reads up to 4: update the player`);
    let i6 = (n4.requires || []).filter((e6) => !E.includes(e6));
    if (i6.length) throw O(`missing-feature`, `this model needs ${i6.join(`, `)}, which this player does not have: update the player`);
    let a5 = te(n4, t4);
    return I(a5), P.add(a5), a5;
  }
  function I(e5) {
    let t4 = (e6, t5 = `invalid`) => {
      throw O(t5, `this model is not valid: ${e6}`);
    }, n4 = (e6) => typeof e6 == `number` && Number.isFinite(e6), i6 = (e6, n5, r5) => e6 === void 0 ? [] : ((!Array.isArray(e6) || e6.length > n5) && t4(`${r5} is not a list of at most ${n5}`), e6), [a5 = NaN, o5 = NaN] = Array.isArray(e5.canvas) ? e5.canvas : [];
    n4(a5) && n4(o5) && a5 > 0 && o5 > 0 && a5 <= D.canvas && o5 <= D.canvas || t4(`its canvas ${a5} x ${o5} is out of range`, a5 > D.canvas || o5 > D.canvas ? `too-large` : `invalid`), Array.isArray(e5.layers) && e5.layers.length || t4(`it has no layers`), e5.layers.length > D.layers && t4(`it has ${e5.layers.length} layers, more than ${D.layers}`, `too-large`);
    let s4 = e5.anchors, c4 = s4?.head, l4 = (e6) => n4(e6) && Math.abs(e6) <= k;
    c4 && [c4.cx, c4.cy, c4.rx, c4.ry, s4.neck_y, s4.top_y, s4.bottom_y, s4.hair_root_y].every(l4) && c4.rx > 1e-3 && c4.ry > 1e-3 && Array.isArray(s4.face) && s4.face.length === 4 && s4.face.every(l4) || t4(`its anchors are missing or not numbers`);
    let u2 = (e6, n5) => {
      e6 != null && !l4(e6) && t4(`${n5} is not a number in range`);
    }, d4 = (e6, n5, r5, i7) => {
      e6 != null && (!Array.isArray(e6) || e6.length < n5 || e6.length > r5 || !e6.every(l4)) && t4(`${i7} is not a list of ${n5} to ${r5} numbers`);
    }, f4 = (e6, n5, r5) => {
      if (e6 != null) {
        typeof e6 != `object` && t4(`${r5} is not an object`);
        for (let t5 of n5.split(` `)) u2(e6[t5], `${r5}.${t5}`);
      }
    }, p4 = (e6, n5) => {
      if (e6 != null) {
        (typeof e6 != `object` || Array.isArray(e6)) && t4(`${n5} is not an object`);
        for (let [t5, r5] of Object.entries(e6)) u2(r5, `${n5}.${t5.slice(0, 60)}`);
      }
    };
    if (u2(s4.collar_y, `anchors.collar_y`), s4.frame != null) {
      d4(s4.frame, 4, 4, `anchors.frame`);
      let [e6, n5, r5, i7] = s4.frame;
      e6 >= -a5 && n5 >= -o5 && r5 <= 2 * a5 && i7 <= 2 * o5 && r5 - e6 >= 16 && i7 - n5 >= 16 || t4(`anchors.frame is not a box on the canvas`);
    }
    if (u2(s4.hair_bottom_y, `anchors.hair_bottom_y`), s4.body != null) {
      let e6 = s4.body;
      (typeof e6 != `object` || Array.isArray(e6)) && t4(`anchors.body is not an object`), r2.forEach((n6, r5) => {
        (r5 < 4 || e6[n6] != null) && d4(e6[n6] ?? null, 3, 3, `anchors.body.${n6}`), r5 < 4 && e6[n6] == null && t4(`anchors.body has no ${n6}`);
      }), l4(e6.ground_y) || t4(`anchors.body.ground_y is not a number in range`), u2(e6.hem_y, `anchors.body.hem_y`), d4(e6.hem_x, 2, 2, `anchors.body.hem_x`);
      let n5 = s4.body;
      Math.max(n5.hip_l[1], n5.hip_r[1]) >= Math.min(n5.ankle_l[1], n5.ankle_r[1]) && t4(`anchors.body has its hips below its ankles`), Math.min(n5.hip_l[1], n5.hip_r[1]) <= s4.neck_y + 1 && t4(`anchors.body has its hips above its neck`), s4.face[2] > s4.face[0] || t4(`anchors.face has no width`), s4.frame ?? t4(`anchors.body comes without anchors.frame`);
    }
    f4(s4.jaw, `top chin half open round wide`, `anchors.jaw`), f4(s4.chest, `cx cy rx ry`, `anchors.chest`);
    for (let e6 of i6(s4.eyes, D.eyes, `anchors.eyes`)) e6 ?? t4(`anchors.eyes has an empty entry`), d4(e6, 4, 4, `anchors.eyes`);
    for (let e6 of i6(s4.brows, D.eyes, `anchors.brows`)) d4(e6, 4, 4, `anchors.brows`);
    for (let e6 of i6(s4.brow_lines, D.eyes, `anchors.brow_lines`)) {
      if (e6 == null) continue;
      let n5 = i6(e6.x, D.points, `a brow line`).length;
      n5 || t4(`a brow line has no points`), d4(e6.x, n5, n5, `a brow line`), d4(e6.bottom ?? [], n5, n5, `a brow line`), d4(e6.lid ?? [], n5, n5, `a brow line`), e6.cap != null && d4(e6.cap, n5, n5, `a brow line`);
    }
    f4(e5.tuning, `turn nod hair blink expr mouth breath hairFront hairBack hairSway hairRest fringe`, `tuning`);
    let m4 = e5.rig;
    if (f4(m4, `yaw pitch roll bulge bulge_shape hair_limit wind breath sway brow pitch_ease jaw`, `rig`), d4(m4?.bulge_extent, 3, 5, `rig.bulge_extent`), d4(m4?.drift, 2, 2, `rig.drift`), d4(m4?.hair_drive, 3, 3, `rig.hair_drive`), f4(m4?.body, `yaw roll breath bust`, `rig.body`), f4(m4?.neck, `twist reach`, `rig.neck`), m4?.lattice != null && !(Number.isInteger(m4.lattice) && m4.lattice >= 6 && m4.lattice <= 256) && t4(`rig.lattice is not a whole number from 6 to 256`), m4?.hair != null) for (let e6 of [`front`, `back`, `side`]) d4(m4.hair[e6], 5, 5, `rig.hair.${e6}`);
    for (let e6 of i6(m4?.chains, D.chains, `rig.chains`)) {
      e6 && typeof e6.id == `string` || t4(`a chain has no id`);
      let r5 = `chain ${e6.id.slice(0, 60)}`, a6 = i6(e6.points, D.points, `${r5}'s points`);
      a6.length < 2 && t4(`${r5} has fewer than two points`);
      for (let e7 of a6) e7 ?? t4(`${r5} has an empty point`), d4(e7, 2, 2, `${r5}'s points`);
      e6.k || t4(`${r5} has no k`), d4(e6.k, 2, 2, `${r5}'s k`);
      for (let i7 of [`damp`, `drive`, `hang`, `wind`]) n4(e6[i7]) || t4(`${r5} has no ${i7}`);
      f4(e6, `depth damp drive hang wind freq limit sigma reach`, r5), p4(e6.bias, `${r5}'s bias`);
    }
    let h4 = M(e5), g4 = e5.layers.find((e6) => e6?.group === `hair_front`)?.bones, _4 = 0, v4 = 0, y4 = 0, b4 = 0;
    for (let r5 of e5.layers) {
      r5 && typeof r5 == `object` && typeof r5.id == `string` || t4(`a layer has no id`), (![r5.x, r5.y, r5.w, r5.h].every(n4) || !(r5.w > 0 && r5.h > 0) || r5.x < -a5 || r5.y < -o5 || r5.x + r5.w > 2 * a5 || r5.y + r5.h > 2 * o5) && t4(`layer ${r5.id.slice(0, 60)}'s box is out of range`), typeof r5.texture != `string` && t4(`layer ${r5.id.slice(0, 60)} has no texture`);
      for (let e7 of [r5.texture, ...i6(r5.frames, D.images, `layer ${r5.id.slice(0, 60)}'s frames`), r5.mask, r5.talk, r5.brow_tex]) e7 !== void 0 && (typeof e7 == `string` && N.test(e7) || t4(`layer ${r5.id.slice(0, 60)}: "${String(e7).slice(0, 80)}" is not a path inside the package`), ++_4 > D.images && t4(`it names more than ${D.images} images`));
      let e6 = `layer ${r5.id.slice(0, 60)}`;
      A.includes(r5.group) || t4(`${e6}'s group is not one a player knows`);
      for (let n5 of [`role`, `clip`, `param`]) r5[n5] != null && typeof r5[n5] != `string` && t4(`${e6}'s ${n5} is not text`);
      r5.visemes != null && !(Array.isArray(r5.visemes) && r5.visemes.every((e7) => typeof e7 == `string`)) && t4(`${e6}'s visemes are not text`), u2(r5.depth, `${e6}'s depth`), u2(r5.fall, `${e6}'s fall`), u2(r5.fall_end, `${e6}'s fall_end`), d4(r5.pivot, 2, 2, `${e6}'s pivot`), d4(r5.range, 2, 2, `${e6}'s range`), d4(r5.rigid, 2, 2, `${e6}'s rigid`), p4(r5.blush, `${e6}'s blush`), p4(r5.show, `${e6}'s show`), p4(r5.hide, `${e6}'s hide`);
      let s5 = i6(r5.bones, D.chains, `${e6}'s bones`);
      new Set(s5).size !== s5.length && t4(`${e6} names a chain twice`), s5.every((e7) => typeof e7 == `string`) || t4(`${e6}'s bones are not chain ids`);
      let c5 = (Math.ceil((r5.x + r5.w) / h4) - Math.floor(r5.x / h4) + 1) * (Math.ceil((r5.y + r5.h) / h4) - Math.floor(r5.y / h4) + 1), l5 = r5.id === `brows` || r5.role === `expr_brows` || !!r5.brow_tex;
      v4 += c5, y4 += c5 * (s5.length + (l5 && Array.isArray(g4) ? g4.length : 0)), l5 && (b4 += r5.w * r5.h);
    }
    v4 > D.vertices && t4(`its layers' meshes would have ${v4} vertices, more than ${D.vertices}`, `too-large`), y4 > D.skinned && t4(`its chains would bend ${y4} vertices, more than ${D.skinned}`, `too-large`), b4 > D.texels && t4(`its brows layers cover ${b4} pixels, more than ${D.texels}`, `too-large`);
    for (let n5 of i6(e5.expressions, D.expressions, `expressions`)) n5 && typeof n5.id == `string` || t4(`an expression has no id`);
    e5.keyforms === void 0 || typeof e5.keyforms == `string` && N.test(e5.keyforms) || t4(`keyforms is not a path inside the package`), e5.watermark != null && typeof e5.watermark != `string` && t4(`its watermark is not text`);
  }
  function te(e5, t4) {
    if (!Array.isArray(e5.layers) || !e5.layers.length) throw O(`invalid`, `this model has no layers`);
    if (e5.layers.length > D.layers) throw O(`too-large`, `this model has ${e5.layers.length} layers, more than ${D.layers}`);
    let [n4, r5] = e5.canvas || [];
    if (!(n4 > 0 && r5 > 0 && n4 <= D.canvas && r5 <= D.canvas)) throw O(n4 > D.canvas || r5 > D.canvas ? `too-large` : `invalid`, `this model's canvas ${n4} x ${r5} is out of range`);
    for (let t5 of e5.layers) for (let e6 of [t5.texture, ...t5.frames || [], t5.mask, t5.talk, t5.brow_tex]) if (e6 !== void 0 && !ee.test(e6)) throw O(`invalid`, `layer ${t5.id}: "${e6}" is not an image path of the package`);
    for (let [t5, n5] of Object.entries(e5.files || {})) if (!t5.startsWith(`x-`) && (typeof n5 != `string` || !N.test(n5))) throw O(`invalid`, `files.${t5}: "${n5}" is not a path in the package`);
    let i6 = e5.layers.map(({ label: e6, expression: t5, ...n5 }) => ({ ...n5, depth: n5.depth ?? 0, name: e6 ? R(e6, `en`, n5.id) : n5.id, ...t5 ? { param: t5 } : {} })), a5;
    if (e5.tuning) {
      let { hair_front: t5, hair_back: n5, hair_sway: r6, hair_rest: i7, parts_ear: o6, parts_cheek: s5, parts_mass: c4, ...l4 } = e5.tuning;
      a5 = { ...l4, ...t5 === void 0 ? {} : { hairFront: t5 }, ...n5 === void 0 ? {} : { hairBack: n5 }, ...r6 === void 0 ? {} : { hairSway: r6 }, ...i7 === void 0 ? {} : { hairRest: i7 }, ...o6 === void 0 ? {} : { partsEar: o6 }, ...s5 === void 0 ? {} : { partsCheek: s5 }, ...c4 === void 0 ? {} : { partsMass: c4 } };
    }
    let o5 = e5.profile, s4 = e5.meta?.watermark;
    return { format: e5.format, version: e5.version, name: e5.name, canvas: e5.canvas, anchors: e5.anchors, layers: i6, rig: e5.rig, tuning: a5, profile: o5 && { id: o5.id, label: ``, class: { input: { facing: o5.facing, glasses: o5.glasses } } }, expressions: (e5.expressions || []).map((e6) => ({ id: e6.id, label: R(e6.label, t4, e6.id), labels: e6.label, ...e6.hotkey ? { key: e6.hotkey } : {} })), keyforms: e5.files?.keyforms, watermark: s4?.kind === `livliv` ? `LivLiv` : s4?.kind === `text` ? s4.text ?? null : null, meta: e5.meta, files: e5.files };
  }
  function L() {
    return typeof navigator < `u` && navigator.language || `en`;
  }
  function R(e5, t4, n4) {
    if (!e5) return n4;
    let r5 = Object.keys(e5), i6 = (e6) => r5.find((t5) => t5.toLowerCase() === e6.toLowerCase()), a5 = t4 || `en`, o5 = a5.split(`-`)[0].toLowerCase(), s4 = o5 === `zh` && /-(hant|tw|hk|mo)\b/i.test(a5);
    for (let t5 of [a5, ...o5 === `zh` ? [s4 ? `zh-Hant` : `zh-Hans`] : [], o5, ...s4 ? [`zh`] : [], `en`, `zh`]) {
      let n5 = i6(t5);
      if (n5 && e5[n5]) return e5[n5];
    }
    return r5.length ? e5[r5[0]] : n4;
  }
  function z(e5) {
    return /[぀-ヿ]/.test(e5) ? `ja` : /[가-힯]/.test(e5) ? `ko` : /[一-鿿]/.test(e5) ? `zh` : `en`;
  }
  var B = { nod: 0.95, shake: 1.05, tilt: 1.8, hop: 0.65, shy: 2.4 };
  var V = (e5, t4) => n(0, 0.18, e5) * (1 - n(t4 - 0.22, t4, e5));
  function H(e5, t4, n4 = false) {
    let r5 = B[e5], i6 = V(t4, r5), a5 = {}, o5 = 0;
    return e5 === `nod` && (a5.angleY = -(t4 < 0.45 ? 11 * Math.sin(Math.PI * t4 / 0.45) : 6 * Math.sin(Math.PI * Math.min(t4 - 0.45, 0.45) / 0.45)) * i6), e5 === `shake` && (a5.angleX = 13 * Math.sin(2 * Math.PI * t4 / 0.5) * i6, a5.bodyX = a5.angleX * 0.15), e5 === `tilt` && (a5.angleZ = 11 * i6, a5.angleX = 3 * i6, a5.angleY = 2 * i6), e5 === `hop` && (o5 = t4 < 0.2 ? -0.025 * Math.sin(Math.PI * t4 / 0.2) : t4 < 0.6 ? 0.04 * Math.sin(Math.PI * (t4 - 0.2) / 0.4) : n4 ? -0.012 * Math.sin(Math.PI * Math.min(t4 - 0.6, 0.05) / 0.05) : 0, a5.angleY = t4 > 0.2 && t4 < 0.6 ? 5 * Math.sin(Math.PI * (t4 - 0.2) / 0.4) * i6 : 0), e5 === `shy` && (a5.angleY = -12 * i6, a5.angleX = 9 * i6, a5.angleZ = -4 * i6, a5.eyeBallX = 0.7 * i6, a5.eyeBallY = -0.5 * i6), { offsets: a5, x: 0, y: o5 };
  }
  var ne = { eyeLOpen: 0, eyeROpen: 0, angleY: -11, angleZ: 5, angleX: 0, mouthOpen: 0, smile: 0, eyeBallX: 0, eyeBallY: 0 };
  var re = class {
    playing = [];
    away = false;
    auto = false;
    awayW = 0;
    off = {};
    y = 0;
    grounded = false;
    play(e5, t4 = 1) {
      if (e5 === `away`) this.setAway(!this.away);
      else {
        for (let t5 of this.playing) t5.id === e5 && t5.out < 0 && (t5.out = 0);
        this.playing.push({ id: e5, t: 0, out: -1, strength: Number.isFinite(t4) ? Math.max(0, Math.min(1, t4)) : 1 });
      }
    }
    setAway(e5, t4 = false) {
      this.away = e5, this.auto = e5 && t4;
    }
    get busy() {
      return this.playing.length > 0 || this.awayW > 0;
    }
    update(e5) {
      let t4 = this.off;
      for (let e6 of Object.keys(t4)) delete t4[e6];
      this.y = 0;
      for (let r5 of this.playing) {
        r5.t += e5, r5.out >= 0 && (r5.out += e5);
        let i6 = H(r5.id, Math.min(r5.t, B[r5.id]), this.grounded), a5 = r5.strength * (r5.out < 0 ? 1 : 1 - n(0, 0.15, r5.out));
        for (let [e6, n4] of Object.entries(i6.offsets)) t4[e6] = (t4[e6] ?? 0) + n4 * a5;
        this.y += i6.y * a5;
      }
      return this.playing = this.playing.filter((e6) => e6.t < B[e6.id] && e6.out < 0.15), this.awayW += (+!!this.away - this.awayW) * Math.min(1, e5 * (this.away ? 2.2 : 4)), this.awayW < 2e-3 && !this.away && (this.awayW = 0), t4;
    }
    awayPose(e5) {
      return { ...ne, breath: 0.5 + 0.5 * Math.sin(e5 * 1.15) };
    }
  };
  var U = (e5, t4, n4) => {
    let r5 = Math.min(1, Math.max(0, (n4 - e5) / (t4 - e5)));
    return r5 * r5 * (3 - 2 * r5);
  };
  var W = (e5, t4, n4) => Math.max(t4, Math.min(n4, e5));
  var G = (e5, t4, n4) => {
    let r5 = Math.abs(e5);
    return r5 <= t4 ? e5 : Math.sign(e5) * (t4 + (n4 - t4) * Math.tanh((r5 - t4) / (n4 - t4)));
  };
  var K = (e5, t4, n4, r5) => e5 < 0 || e5 > t4 + n4 + r5 ? 0 : e5 < t4 ? U(0, t4, e5) : 1 - U(t4 + n4, t4 + n4 + r5, e5);
  function q(e5, t4) {
    let n4 = (e6) => {
      let n5 = Math.sin(e6 * 127.1 + t4 * 311.7) * 43758.5453;
      return n5 - Math.floor(n5);
    }, r5 = Math.floor(e5), i6 = e5 - r5, a5 = i6 * i6 * (3 - 2 * i6);
    return (n4(r5) * (1 - a5) + n4(r5 + 1) * a5) * 2 - 1;
  }
  var J = (e5, t4) => q(e5, t4) * 0.7 + q(e5 * 2.3, t4 + 17) * 0.3;
  function Y(e5, t4) {
    if (t4 <= e5[0][0]) return e5[0][1];
    let n4 = e5.length - 1;
    if (t4 >= e5[n4][0]) return e5[n4][1];
    let r5 = 0;
    for (; t4 > e5[r5 + 1][0]; ) r5++;
    let i6 = (t5) => t5 <= 0 || t5 >= n4 ? 0 : (e5[t5 + 1][1] - e5[t5 - 1][1]) / (e5[t5 + 1][0] - e5[t5 - 1][0]), a5 = e5[r5 + 1][0] - e5[r5][0], o5 = (t4 - e5[r5][0]) / a5, s4 = o5 * o5, c4 = s4 * o5;
    return (2 * c4 - 3 * s4 + 1) * e5[r5][1] + (c4 - 2 * s4 + o5) * i6(r5) * a5 + (-2 * c4 + 3 * s4) * e5[r5 + 1][1] + (c4 - s4) * i6(r5 + 1) * a5;
  }
  var X = { glance: { dur: 4, tracks: { eyeBallX: [[0, 0], [0.15, 0.8], [2.5, 0.75], [2.8, 0]], eyeBallY: [[0, 0], [0.15, 0.25], [2.5, 0.2], [2.8, 0]], angleX: [[0, 0], [0.6, 11], [2.5, 10], [3.4, 0]], angleY: [[0, 0], [0.6, 4], [2.5, 3], [3.4, 0]], angleZ: [[0, 0], [0.7, -4], [2.5, -3], [3.4, 0]], bodyX: [[0, 0], [1, 2], [2.6, 1.5], [3.8, 0]], brow: [[0, 0], [0.4, 0.25], [2.5, 0.2], [3.2, 0]], breath: [[0, 0.1], [0.6, 0.7], [2.6, 0.6], [3.6, 0], [4, 0.15]] } }, lookAround: { dur: 5, tracks: { eyeBallX: [[0, 0], [0.2, -0.8], [1.4, -0.75], [1.7, 0.1], [2, 0.8], [3.2, 0.75], [3.5, 0]], angleX: [[0, 0], [0.7, -15], [1.5, -14], [2.4, 15], [3.3, 14], [4.2, 0]], angleY: [[0, 0], [0.8, 3], [2.4, 3], [4.2, 0]], angleZ: [[0, 0], [0.8, 3], [1.7, 0], [2.5, -3], [4.2, 0]], bodyX: [[0, 0], [1, -3], [2.7, 3], [4.4, 0]], brow: [[0, 0], [0.5, 0.3], [3.4, 0.25], [4.2, 0]], breath: [[0, 0.2], [0.6, 0.8], [3.4, 0.7], [4.4, 0], [5, 0.1]] } }, sway: { dur: 6, tracks: { bodyZ: [[0, 0], [1.5, 3.5], [3, -3.5], [4.5, 3], [6, 0]], bodyX: [[0, 0], [1.5, 2], [3, -2], [4.5, 1.5], [6, 0]], angleZ: [[0, 0], [1.6, -7], [3.1, 7], [4.6, -6], [6, 0]], angleX: [[0, 0], [1.6, 4], [3.1, -4], [4.6, 3], [6, 0]], eyeBallX: [[0, 0], [1.6, -0.25], [3.1, 0.25], [4.6, -0.2], [6, 0]], eye: [[0, 1], [0.8, 0.88], [5.2, 0.88], [6, 1]], breath: [[0, 0], [0.75, 1], [1.5, 0], [2.25, 1], [3, 0], [3.75, 1], [4.5, 0], [5.25, 0.8], [6, 0]] } }, think: { dur: 4.4, tracks: { eyeBallX: [[0, 0], [0.3, -0.6], [3.4, -0.55], [3.8, 0]], eyeBallY: [[0, 0], [0.3, 0.6], [3.4, 0.55], [3.8, 0]], angleX: [[0, 0], [0.8, -9], [3.4, -8], [4.2, 0]], angleY: [[0, 0], [0.8, 6], [3.4, 5], [4.2, 0]], angleZ: [[0, 0], [0.9, 6], [3.4, 5], [4.2, 0]], brow: [[0, 0], [0.6, 0.35], [3.4, 0.3], [4.2, 0]], eye: [[0, 1], [0.6, 0.92], [3.4, 0.92], [4, 1]] } }, lookDown: { dur: 2.4, tracks: { eyeBallY: [[0, 0], [0.2, -0.85], [1.4, -0.8], [1.65, 0]], eyeBallX: [[0, 0], [0.2, -0.1], [1.4, -0.1], [1.65, 0]], angleY: [[0, 0], [0.45, -8], [1.4, -7], [1.9, 1], [2.4, 0]], angleZ: [[0, 0], [0.5, 2], [1.5, 2], [2.4, 0]], eye: [[0, 1], [0.3, 0.8], [1.4, 0.8], [1.65, 1]] } } };
  var Z = { angleX: [55, 0.72], angleY: [55, 0.72], angleZ: [45, 0.75], bodyX: [14, 0.9], bodyZ: [12, 0.9] };
  var Q = { wander: 1, look: 1, moves: 1, bodyTurn: 0, bodyTilt: 0, pointer: `attend`, smile: 0.4 };
  var $ = { yaw: 9, yawKnee: 10, yawCap: 13, pitch: 5, pitchKnee: 6, pitchCap: 10, roll: 2, rollKnee: 8, rollCap: 12, lean: 0, bodyTurn: 1.5, eyeX: 1, eyeY: 0.8, eyeXCap: 0.78, eyeYCap: 0.55, eyeKnee: 0.7, hold: 2.2 };
  function ie(e5, t4, n4, r5, i6, a5, o5) {
    if (e5.hold || t4.touching) return;
    let s4 = t4.model?.anchors.head, [c4, l4, u2, d4, f4] = t4.lastView, p4 = !!s4 && f4 > 1, m4 = p4 ? (s4.cx * c4 + u2 + 1) / 2 : 0.5, h4 = p4 ? (s4.cy * l4 + d4 + 1) / 2 : 0.3, g4 = p4 ? Math.abs(s4.rx * c4) / 2 : 0.12, _4 = p4 ? Math.abs(s4.ry * l4) / 2 : 0.1, v4 = n4 / Math.max(1, i6), y4 = r5 / Math.max(1, a5);
    e5.pointer = { x: W((v4 - m4) * 2, -1, 1), y: W(-(y4 - h4) * 1.6, -1, 1), d: Math.hypot((v4 - m4) / g4, (y4 - h4) / _4), on: o5 };
  }
  var ae = class {
    nextBlink = 2;
    blinkT = -1;
    blinkAt = -99;
    look = { x: 0, y: 0 };
    blinkRate = 1;
    blinkHold = 0;
    nextSaccade = 1;
    gaze = { x: 0, y: 0 };
    busy = false;
    hold = false;
    moves = 1;
    style = { ...Q };
    shown = { x: 0, z: 0 };
    pointer = { x: 0, y: 0, d: 99, on: false };
    tracked = false;
    faceFree = true;
    smiling = false;
    att = { px: 0, py: 0, on: false, moved: -99, speed: 0, engaged: false, since: 0, x: 0, y: 0, slow: { x: 0, y: 0 }, soft: 0, side: 1, notice: -99, back: -99, smile: -99, smiled: -99, jitter: { x: 0, y: 0 } };
    fol = { x: 0, z: 0, x2: 0, z2: 0 };
    move = null;
    nextMove = 6;
    last = ``;
    s = Object.fromEntries(Object.keys(Z).map((e5) => [e5, { x: 0, v: 0 }]));
    aim = null;
    breathPhase = 0;
    breathPeriod = 3.8;
    double = false;
    seed = Math.random() * 100;
    startFrom(e5) {
      for (let t5 of Object.keys(Z)) this.s[t5].x = e5[t5], this.s[t5].v = 0;
      this.aim = null, this.fol = { x: 0, z: 0, x2: 0, z2: 0 };
      let t4 = W(e5.breath, 0, 1), n4 = 0, r5 = 1;
      for (let e6 = 0; e6 < 24; e6++) {
        let e7 = (n4 + r5) / 2;
        U(0, 1, e7) < t4 ? n4 = e7 : r5 = e7;
      }
      this.breathPhase = 0.4 * n4;
    }
    breath(e5) {
      this.breathPhase += e5 / this.breathPeriod, this.breathPhase >= 1 && (--this.breathPhase, this.breathPeriod = 3.2 + Math.random() * 1.4);
      let t4 = this.breathPhase;
      return t4 < 0.4 ? U(0, 0.4, t4) : t4 < 0.88 ? 1 - U(0.4, 0.88, t4) : 0;
    }
    apply(n4, r5, i6) {
      i6 = i6 > 0 ? Math.min(i6, 0.1) : 0;
      let a5 = this.style, o5 = a5.pointer === `attend` && !this.tracked;
      o5 && this.attend(r5, i6);
      let s4 = this.busy || this.hold || o5 && this.att.engaged;
      if (this.move) this.move.t += i6, s4 && (this.move.fade = Math.max(0, this.move.fade - i6 / 0.4)), (this.move.t >= X[this.move.id].dur || this.move.fade <= 0) && (this.move = null);
      else if (s4) this.nextMove = Math.max(this.nextMove, r5 + 3);
      else if (this.moves > 0 && r5 > this.nextMove) {
        let e5 = Object.keys(X).filter((e6) => e6 !== this.last), t4 = e5[Math.floor(Math.random() * e5.length)];
        this.move = { id: t4, t: 0, side: Math.random() < 0.5 ? -1 : 1, fade: 1 }, this.last = t4, this.nextMove = r5 + X[t4].dur + 10 + Math.random() * 10;
      }
      let c4 = this.move, l4 = c4 ? X[c4.id] : null, u2 = c4 ? c4.fade * U(0, 0.15, c4.t) * (1 - U(l4.dur - 0.25, l4.dur, c4.t)) : 0, d4 = (e5, t4 = 0) => {
        let n5 = l4?.tracks[e5];
        return n5 ? t4 + (Y(n5, c4.t) * (e5 === `angleX` || e5 === `angleZ` || e5 === `bodyX` || e5 === `bodyZ` || e5 === `eyeBallX` ? c4.side : 1) - t4) * u2 * this.moves * (e5.startsWith(`angle`) || e5.startsWith(`body`) ? a5.moves : 1) : t4;
      }, f4 = 1;
      this.blinkT < 0 && r5 > this.nextBlink && (this.blinkT = 0, this.blinkAt = r5), this.blinkT >= 0 && (this.blinkT += i6, f4 = a(this.blinkT, this.blinkHold), o(this.blinkT, this.blinkHold) && (this.blinkT = -1, !this.double && Math.random() < 0.18 ? (this.double = true, this.nextBlink = r5 + 0.08) : (this.double = false, this.nextBlink = r5 + (1.8 + Math.random() * 3.8) / Math.max(0.2, this.blinkRate))));
      let p4 = W(d4(`eye`, 1), 0, 1) * f4;
      n4.eyeLOpen = n4.eyeROpen = o5 ? p4 * (1 - 0.16 * this.att.soft) : p4;
      let m4 = this.seed, h4 = this.look, g4 = a5.look, _4 = a5.wander, v4, y4, b4;
      if (o5) {
        let e5 = this.att, t4 = $;
        r5 > this.nextSaccade && (e5.jitter = { x: (Math.random() - 0.5) * 0.2, y: (Math.random() - 0.5) * 0.16 }, this.nextSaccade = r5 + 0.6 + Math.random() * 1.6), this.gaze = { x: t4.eyeX * e5.x + e5.jitter.x, y: t4.eyeY * e5.y + e5.jitter.y };
        let n5 = this.gaze.x + d4(`eyeBallX`), a6 = this.gaze.y + d4(`eyeBallY`), o6 = Math.hypot(n5 / t4.eyeXCap, a6 / t4.eyeYCap), s5 = o6 > t4.eyeKnee ? G(o6, t4.eyeKnee, 1) / o6 : 1;
        v4 = n5 * s5, y4 = a6 * s5;
        let c5 = e5.slow;
        Math.hypot(v4 - c5.x, y4 - c5.y) > 0.5 && (this.blinkT < 0 && r5 - this.blinkAt > 1.2 && (this.nextBlink = Math.min(this.nextBlink, r5)), c5.x = v4, c5.y = y4), c5.x += (v4 - c5.x) * Math.min(1, i6 / 0.35), c5.y += (y4 - c5.y) * Math.min(1, i6 / 0.35);
        let l5 = this.moves > 0 ? 3 * K(r5 - e5.notice, 0.12, 0.15, 0.5) - 2.5 * K(r5 - e5.back, 0.15, 0.1, 0.45) : 0;
        b4 = { angleX: G(e5.x * t4.yaw * g4 + J(r5 * 0.17, m4) * 4 * _4 + this.gaze.x * 2 + d4(`angleX`), t4.yawKnee, t4.yawCap), angleY: G(e5.y * t4.pitch * g4 + J(r5 * 0.13, m4 + 1) * 3 * _4 + this.gaze.y * 2 + l5 + d4(`angleY`), t4.pitchKnee, t4.pitchCap), angleZ: G(e5.x * t4.roll * g4 + e5.side * 3 * e5.soft + J(r5 * 0.11, m4 + 2) * 5 * _4 + d4(`angleZ`), t4.rollKnee, t4.rollCap), bodyX: e5.x * t4.bodyTurn * g4 + J(r5 * 0.09, m4 + 3) * 3 * _4 + d4(`bodyX`), bodyZ: e5.x * t4.lean * g4 + J(r5 * 0.08, m4 + 4) * 2.5 * _4 + d4(`bodyZ`) };
      } else r5 > this.nextSaccade && (this.gaze = { x: this.look.x + (Math.random() - 0.5) * 0.25, y: this.look.y * 0.8 + (Math.random() - 0.5) * 0.2 }, this.nextSaccade = r5 + 0.6 + Math.random() * 1.6), v4 = W(this.gaze.x * 1.2 + d4(`eyeBallX`), -1, 1), y4 = W(this.gaze.y + d4(`eyeBallY`), -1, 1), b4 = { angleX: h4.x * 20 * g4 + J(r5 * 0.17, m4) * 7 * _4 + this.gaze.x * 5 + d4(`angleX`), angleY: h4.y * 13 * g4 + J(r5 * 0.13, m4 + 1) * 4 * _4 + this.gaze.y * 3 + d4(`angleY`), angleZ: -h4.x * 4 * g4 + J(r5 * 0.11, m4 + 2) * 6 * _4 + d4(`angleZ`), bodyX: h4.x * 4 * g4 + J(r5 * 0.09, m4 + 3) * 3 * _4 + d4(`bodyX`), bodyZ: J(r5 * 0.08, m4 + 4) * 2.5 * _4 + d4(`bodyZ`) };
      n4.eyeBallX += (v4 - n4.eyeBallX) * Math.min(1, i6 * 18), n4.eyeBallY += (y4 - n4.eyeBallY) * Math.min(1, i6 * 18);
      let x4 = Math.max(1, Math.ceil(i6 / (1 / 120))), S4 = this.aim ??= { ...b4 };
      for (let e5 of Object.keys(Z)) {
        let [t4, r6] = Z[e5], a6 = 2 * Math.sqrt(t4) * r6, o6 = this.s[e5];
        for (let n5 = 0; n5 < x4; n5++) S4[e5] += (b4[e5] - S4[e5]) * Math.min(1, i6 / x4 / 0.12), o6.v += (t4 * (S4[e5] - o6.x) - a6 * o6.v) * (i6 / x4), o6.x += o6.v * (i6 / x4);
        n4[e5] = o6.x;
      }
      let C4 = this.fol, w4 = Math.min(1, i6 / 0.12);
      C4.x += (a5.bodyTurn * this.shown.x - C4.x) * w4, C4.x2 += (C4.x - C4.x2) * w4, C4.z += (a5.bodyTilt * this.shown.z - C4.z) * w4, C4.z2 += (C4.z - C4.z2) * w4, (a5.bodyTurn || a5.bodyTilt) && (n4.bodyX = W(n4.bodyX + C4.x2, -10, 10), n4.bodyZ = W(n4.bodyZ + C4.z2, -10, 10)), n4.breath = W(d4(`breath`, this.breath(i6)), 0, 1);
      let T4 = (o5 ? this.attendBrow(r5) : h4.y > 0.4 ? 0.5 : 0) - (1 - f4) * 0.15 + d4(`brow`);
      n4.browLY += (T4 - n4.browLY) * Math.min(1, i6 * 10), n4.browRY = n4.browLY, o5 ? (n4.smile = +(r5 >= this.att.smile && r5 < this.att.smile + 1.6), this.smiling = n4.smile > 0) : this.smiling &&= (n4.smile = 0, false);
    }
    attend(e5, t4) {
      let n4 = this.att, r5 = this.pointer;
      if (r5.on && !n4.on && (n4.notice = e5, n4.moved = e5, n4.px = r5.x, n4.py = r5.y, n4.side = Math.random() < 0.5 ? -1 : 1), r5.on) {
        let i7 = Math.hypot(r5.x - n4.px, r5.y - n4.py);
        n4.speed += (i7 / Math.max(t4, 1e-3) - n4.speed) * Math.min(1, t4 / 0.15), i7 > 3e-3 && (n4.moved = e5), n4.px = r5.x, n4.py = r5.y;
      } else n4.speed *= Math.max(0, 1 - t4 / 0.15);
      n4.on = r5.on;
      let i6 = r5.on && r5.d < 1, a5 = r5.on && (i6 || !!r5.keep || e5 - n4.moved < $.hold);
      a5 !== n4.engaged && (!a5 && e5 - n4.since > 0.8 && (n4.back = e5, this.nextMove = Math.max(this.nextMove, e5 + 6)), n4.since = e5, n4.engaged = a5);
      let o5 = this.style.smile ?? 0;
      i6 && e5 - n4.moved > 1.2 && o5 > 0 && this.faceFree && !this.busy && !this.hold && e5 - n4.smiled > 25 && e5 > n4.smile + 1.6 && ((n4.smiled < 0 || Math.random() < o5) && (n4.smile = e5), n4.smiled = e5);
      let s4 = e5 >= n4.smile && e5 < n4.smile + 1.6 ? 0 : Math.max(i6 && e5 - n4.moved > 0.5 ? 1 : 0, K(e5 - n4.back, 0.2, 0.6, 0.6));
      n4.soft += (s4 - n4.soft) * Math.min(1, t4 / 0.25), n4.x = a5 ? r5.x : 0, n4.y = a5 ? r5.y : 0;
    }
    attendBrow(e5) {
      let t4 = this.att, n4 = this.pointer, r5 = n4.on && e5 - t4.moved < 0.3 ? 1 - U(1, 2.2, n4.d) : 0;
      return Math.min(0.7, 0.4 * U(0.35, 0.9, t4.y) + 0.3 * U(1.5, 5, t4.speed) + 0.15 * r5 + 0.45 * K(e5 - t4.notice, 0.08, 0.25, 0.35) + 0.2 * K(e5 - t4.back, 0.15, 0.3, 0.5) + 0.12 * t4.soft);
    }
  };

  // node_modules/.pnpm/@livliv-dev+player@0.6.2/node_modules/@livliv-dev/player/dist/chunks/anchors-J83ndyPg.js
  function e2(e5, t4, n4) {
    let r5 = t4[0] - e5[0], i6 = (t4[1] - e5[1]) * n4;
    return { x: e5[0], y: e5[1], rotation: Math.atan2(i6, r5), scale: Math.hypot(r5, i6) * 2 };
  }

  // node_modules/.pnpm/@livliv-dev+player@0.6.2/node_modules/@livliv-dev/player/dist/chunks/brand-VBYVExAZ.js
  var P2 = { feather: [0.35, 0, 2], bend: [1, 0.05, 1], hz: [5, 0.5, 20], damp: [0.5, 0, 2], drive: [4, 0, 20], max_angle: [12, 0, 45], hang: [0, 0, 1], twitch: [7, 0, 30] };
  var F2 = [5, 10];
  var I2 = [1, 120];
  var L2 = { core: [0.4, 0.05, 0.95], hz: [5, 0.5, 20], damp: [0.3, 0.05, 2], inward: [0.4, 0, 1], press: [0.45, 0, 1], squish: [0.5, 0, 1] };
  var R2 = 0.16;
  var z2 = { hz: [2, 0.5, 6], damp: [0.3, 0.05, 1.5], swing: [0.12, 0, 0.5], squash: [0.15, 0, 0.5], drive: [0.5, 0, 3], side: [1, 0, 1.5], lag: [0.05, 0, 0.3] };
  var B2 = [1.2, 0.9, 0.9];
  var V2 = [0.2, 3];
  var H2 = { hz: [0.92, 0.7, 1], gain: [0.9, 0.5, 1] };
  var U2 = { head: 1 / 50, breath: 1 / 50, talk: 1 / 2 };
  var te2 = [`kind`, `id`, `needs`, `cuts`, `pins`, `mask`, `avoid`];
  var W2 = { ear: /* @__PURE__ */ new Set([...te2, `spine`, `width`, `twitch_every`, ...Object.keys(P2)]), cheek: /* @__PURE__ */ new Set([...te2, `center`, `radius`, `reach`, ...Object.keys(L2)]), mass: /* @__PURE__ */ new Set([...te2, `lobes`, `band`, `pair`, `head`, `breath`, `talk`, `max`, ...Object.keys(z2)]) };
  [...W2.ear, ...W2.cheek, ...W2.mass];
  var ne2 = /^[A-Za-z][A-Za-z0-9_]{0,63}$/;
  var re2 = 0.07;
  var ie2 = 0.35;
  var ae2 = 0.06;
  var oe = 0.03;
  var se = 4;
  var ce = 1e-5;
  var le = 1e-4;
  var G2 = (e5) => typeof e5 == `number` && Number.isFinite(e5);
  var K2 = (e5, t4, n4) => Math.min(n4, Math.max(t4, e5));
  var q2 = (e5) => Array.isArray(e5) && e5.length === 2 && G2(e5[0]) && G2(e5[1]);
  var ue = /^[A-Za-z0-9+/]*={0,2}$/;
  function de(e5) {
    return G2(e5) && e5 >= 0 ? Math.min(e5, 2) : 1;
  }
  function fe(e5, t4 = () => {
  }) {
    let n4 = e5.rig?.parts;
    if (n4 == null) return [];
    if (!Array.isArray(n4) || n4.length > D.parts) return t4(`rig.parts is not a list of at most ${D.parts}: none of it is played`), [];
    let [r5, i6] = e5.canvas, a5 = Math.max(r5, i6), o5 = ([e6, t5]) => e6 >= -r5 && e6 <= 2 * r5 && t5 >= -i6 && t5 <= 2 * i6, s4 = [], c4 = /* @__PURE__ */ new Set(), l4 = {}, u2 = { ear: D.ears, cheek: D.cheeks, mass: D.masses }, d4 = 0;
    for (let e6 of n4) {
      if (!e6 || typeof e6 != `object` || Array.isArray(e6)) {
        t4(`a part is not an object`);
        continue;
      }
      let n5 = e6, r6 = n5.kind;
      if (r6 !== `ear` && r6 !== `cheek` && r6 !== `mass`) continue;
      let i7 = typeof n5.id == `string` && ne2.test(n5.id) && !c4.has(n5.id) ? n5.id : null, f4 = i7 ?? (typeof n5.id == `string` ? n5.id.slice(0, 64) : `(${typeof n5.id} id)`), p4 = (e7) => (t4(`part ${f4} is not played: ${e7}`), null);
      if (n5.needs != null) {
        let e7 = n5.needs;
        if (!Array.isArray(e7) || e7.length > D.needs || !e7.every((e8) => typeof e8 == `string`)) {
          p4(`its needs is not a list of at most ${D.needs} names`);
          continue;
        }
        if (e7.some((e8) => !W2[r6].has(e8))) continue;
      }
      if (!i7) {
        p4(`its id is missing, not an id, or used twice`);
        continue;
      }
      let h4 = (e7, t5) => {
        for (let [r7, [i8, a6, o6]] of Object.entries(e7)) {
          let e8 = n5[r7];
          if (e8 == null) t5[r7] = i8;
          else if (G2(e8)) t5[r7] = K2(e8, a6, o6);
          else return p4(`its ${r7} is not a number`);
        }
        return true;
      }, g4 = ge(n5, o5, p4);
      if (!g4) continue;
      let _4 = null;
      if (_4 = r6 === `ear` ? pe(n5, i7, a5, o5, p4, h4) : r6 === `cheek` ? me(n5, i7, a5, o5, p4, h4) : he(n5, i7, a5, o5, p4, h4), !_4) continue;
      if (Object.assign(_4, g4), (l4[r6] ?? 0) >= u2[r6]) {
        p4(`a model has at most ${u2[r6]} of kind ${r6}`);
        continue;
      }
      let v4 = d4 + (g4.mask?.data.length ?? 0);
      v4 > D.maskBytes ? p4(`the masks come to more than ${D.maskBytes} bytes`) : (d4 = v4, l4[r6] = (l4[r6] ?? 0) + 1, c4.add(i7), s4.push(_4));
    }
    return s4;
  }
  function pe(e5, t4, n4, r5, i6, a5) {
    let o5 = e5.spine;
    if (!Array.isArray(o5) || o5.length < 2 || o5.length > D.partPoints || !o5.every(q2)) return i6(`its spine is not 2 to ${D.partPoints} points`);
    if (!o5.every(r5)) return i6(`its spine leaves the canvas`);
    let s4 = 0;
    for (let e6 = 1; e6 < o5.length; e6++) {
      let t5 = o5[e6][0] - o5[e6 - 1][0], n5 = o5[e6][1] - o5[e6 - 1][1];
      s4 += Math.sqrt(t5 * t5 + n5 * n5);
    }
    if (!(s4 >= 4)) return i6(`its spine is shorter than 4 px`);
    if (!q2(e5.width) || !(e5.width[0] > 0 && e5.width[1] > 0)) return i6(`its width is not two numbers above 0`);
    let c4 = { kind: `ear`, id: t4, spine: o5.map(([e6, t5]) => [e6, t5]), width: [Math.min(e5.width[0], n4), Math.min(e5.width[1], n4)] };
    if (!a5(P2, c4)) return null;
    let l4 = e5.twitch_every;
    if (l4 == null) c4.twitch_every = [...F2];
    else if (q2(l4)) {
      let e6 = K2(l4[0], I2[0], I2[1]);
      c4.twitch_every = [e6, K2(l4[1], e6, I2[1])];
    } else return i6(`its twitch_every is not two numbers`);
    return c4;
  }
  function me(e5, t4, n4, r5, i6, a5) {
    if (!q2(e5.center) || !r5(e5.center)) return i6(`its center is not a point on the canvas`);
    if (!q2(e5.radius) || !(e5.radius[0] > 0 && e5.radius[1] > 0)) return i6(`its radius is not two numbers above 0`);
    let o5 = [K2(e5.radius[0], 1, n4), K2(e5.radius[1], 1, n4)], s4 = { kind: `cheek`, id: t4, center: [e5.center[0], e5.center[1]], radius: o5 };
    if (!a5(L2, s4)) return null;
    if (e5.reach == null) s4.reach = R2 * o5[0];
    else if (G2(e5.reach) && e5.reach > 0) s4.reach = Math.min(e5.reach, n4);
    else return i6(`its reach is not a number above 0`);
    return s4;
  }
  function he(e5, t4, n4, r5, i6, a5) {
    let o5 = e5.lobes;
    if (!Array.isArray(o5) || o5.length < 1 || o5.length > D.lobes) return i6(`its lobes are not 1 to ${D.lobes}`);
    let s4 = [];
    for (let e6 of o5) {
      let t5 = e6;
      if (!t5 || typeof t5 != `object` || !q2(t5.center) || !r5(t5.center) || !q2(t5.radius) || !(t5.radius[0] > 0 && t5.radius[1] > 0)) return i6(`a lobe is not a center on the canvas and a radius above 0`);
      s4.push({ center: [t5.center[0], t5.center[1]], radius: [K2(t5.radius[0], 1, n4), K2(t5.radius[1], 1, n4)] });
    }
    if (s4.sort((e6, t5) => e6.center[0] - t5.center[0]), !G2(e5.max) || !(e5.max > 0)) return i6(`its max is not a number above 0`);
    let c4 = { kind: `mass`, id: t4, lobes: s4, max: Math.min(e5.max, n4) };
    if (!a5(z2, c4)) return null;
    let l4 = (e6, t5) => t5 == null ? 0 : G2(t5) ? K2(t5, 0, U2[e6] * n4) : null, u2 = l4(`breath`, e5.breath), d4 = l4(`talk`, e5.talk);
    if (u2 === null || d4 === null) return i6(`its breath or talk is not a number`);
    if (c4.breath = u2, c4.talk = d4, e5.head == null) c4.head = [0, 0, 0];
    else if (Array.isArray(e5.head) && e5.head.length === 3 && e5.head.every(G2)) c4.head = e5.head.map((e6) => K2(e6, 0, U2.head * n4));
    else return i6(`its head is not three numbers`);
    if (e5.band == null) c4.band = [...B2];
    else if (Array.isArray(e5.band) && e5.band.length === 3 && e5.band.every(G2)) c4.band = e5.band.map((e6) => K2(e6, V2[0], V2[1]));
    else return i6(`its band is not three numbers`);
    let f4 = e5.pair;
    return f4 != null && (typeof f4 != `object` || Array.isArray(f4) || f4.hz != null && !G2(f4.hz) || f4.gain != null && !G2(f4.gain)) ? i6(`its pair is not an object of numbers`) : (c4.pair = { hz: f4?.hz == null ? H2.hz[0] : K2(f4.hz, H2.hz[1], H2.hz[2]), gain: f4?.gain == null ? H2.gain[0] : K2(f4.gain, H2.gain[1], H2.gain[2]) }, c4);
  }
  function ge(e5, t4, n4) {
    let r5 = { cuts: [], pins: [], mask: null, avoid: [] };
    if (e5.cuts != null) {
      if (!Array.isArray(e5.cuts) || e5.cuts.length > D.cuts) return n4(`its cuts are not a list of at most ${D.cuts}`);
      for (let t5 of e5.cuts) {
        let e6 = t5;
        if (!e6 || e6.axis !== `x` && e6.axis !== `y` || !G2(e6.from) || !G2(e6.to) || e6.from === e6.to) return n4(`a cut is not an axis and two different numbers`);
        r5.cuts.push({ axis: e6.axis, from: e6.from, to: e6.to });
      }
    }
    if (e5.pins != null) {
      if (!Array.isArray(e5.pins) || e5.pins.length > D.pins) return n4(`its pins are not a list of at most ${D.pins}`);
      for (let i6 of e5.pins) {
        let e6 = i6, a5 = e6?.line;
        if (!e6 || !Array.isArray(a5) || a5.length < 2 || a5.length > D.partPoints || !a5.every(q2) || !a5.every(t4)) return n4(`a pin's line is not 2 to ${D.partPoints} points on the canvas`);
        if (!G2(e6.near) || !G2(e6.far) || !(e6.near >= 0) || !(e6.far > e6.near)) return n4(`a pin's near and far are not 0 <= near < far`);
        r5.pins.push({ line: a5.map(([e7, t5]) => [e7, t5]), near: e6.near, far: e6.far });
      }
    }
    if (e5.mask != null) {
      let i6 = e5.mask;
      if (typeof i6 != `object` || !q2(i6.origin) || !t4(i6.origin) || !G2(i6.step) || !q2(i6.size)) return n4(`its mask is not an origin, a step and a size`);
      let [a5, o5] = i6.size;
      if (!(Number.isInteger(a5) && Number.isInteger(o5) && a5 >= 1 && o5 >= 1 && a5 * o5 <= D.maskCells)) return n4(`its mask's size is not whole numbers of at most ${D.maskCells} points`);
      if (typeof i6.data != `string` || i6.data.length !== 4 * Math.ceil(a5 * o5 / 3) || !ue.test(i6.data)) return n4(`its mask's data is not base64 of its size`);
      let s4;
      try {
        s4 = atob(i6.data);
      } catch {
        return n4(`its mask's data is not base64`);
      }
      if (s4.length !== a5 * o5) return n4(`its mask's data is not base64 of its size`);
      let c4 = new Uint8Array(a5 * o5);
      for (let e6 = 0; e6 < c4.length; e6++) c4[e6] = s4.charCodeAt(e6);
      r5.mask = { x0: i6.origin[0], y0: i6.origin[1], step: K2(i6.step, 2, 64), w: a5, h: o5, data: c4 };
    }
    if (e5.avoid != null) {
      if (!Array.isArray(e5.avoid) || e5.avoid.length > A.length || !e5.avoid.every((e6) => A.includes(e6))) return n4(`its avoid is not a list of layer groups`);
      r5.avoid = [...new Set(e5.avoid)];
    }
    return r5;
  }
  var J2 = (e5, t4, n4) => {
    if (!(t4 > e5)) return n4 < e5 ? 0 : 1;
    let r5 = Math.min(1, Math.max(0, (n4 - e5) / (t4 - e5)));
    return r5 * r5 * (3 - 2 * r5);
  };
  function _e(e5, t4, n4) {
    let r5 = 1 / 0;
    for (let i6 = 1; i6 < n4.length; i6++) {
      let a5 = n4[i6 - 1][0], o5 = n4[i6 - 1][1], s4 = n4[i6][0] - a5, c4 = n4[i6][1] - o5, l4 = s4 * s4 + c4 * c4, u2 = l4 > 0 ? Math.min(1, Math.max(0, ((e5 - a5) * s4 + (t4 - o5) * c4) / l4)) : 0, d4 = e5 - a5 - u2 * s4, f4 = t4 - o5 - u2 * c4;
      r5 = Math.min(r5, Math.sqrt(d4 * d4 + f4 * f4));
    }
    return r5;
  }
  function ve(e5, t4, n4) {
    let r5 = Math.min(e5.w - 1, Math.max(0, (t4 - e5.x0) / e5.step)), i6 = Math.min(e5.h - 1, Math.max(0, (n4 - e5.y0) / e5.step)), a5 = Math.min(Math.max(0, e5.w - 2), Math.floor(r5)), o5 = Math.min(Math.max(0, e5.h - 2), Math.floor(i6)), s4 = e5.w > 1 ? r5 - a5 : 0, c4 = e5.h > 1 ? i6 - o5 : 0, l4 = e5.data, u2 = Math.min(e5.w - 1, a5 + 1), d4 = Math.min(e5.h - 1, o5 + 1), f4 = l4[o5 * e5.w + a5], p4 = l4[o5 * e5.w + u2], m4 = l4[d4 * e5.w + a5], h4 = l4[d4 * e5.w + u2];
    return ((f4 * (1 - s4) + p4 * s4) * (1 - c4) + (m4 * (1 - s4) + h4 * s4) * c4) / 255;
  }
  function ye(e5, t4, n4) {
    let r5 = 1;
    for (let i6 of e5.cuts) {
      let e6 = i6.axis === `x` ? t4 : n4;
      if (r5 *= i6.from < i6.to ? J2(i6.from, i6.to, e6) : 1 - J2(i6.to, i6.from, e6), r5 <= 0) return 0;
    }
    for (let i6 of e5.pins) if (r5 *= J2(i6.near, i6.far, _e(t4, n4, i6.line)), r5 <= 0) return 0;
    return e5.mask && (r5 *= ve(e5.mask, t4, n4)), r5;
  }
  var be = (e5) => e5.pins.reduce((e6, t4) => e6 + t4.line.length - 1, 0);
  var xe = (e5) => !e5.cuts.length && !e5.pins.length && !e5.mask;
  function Se(e5) {
    let t4 = e5.spine, n4 = t4.length - 1, r5 = new Float64Array(n4), i6 = new Float64Array(n4), a5 = new Float64Array(n4), o5 = new Float64Array(n4), s4 = new Float64Array(n4), c4 = new Float64Array(n4), l4 = 0, u2 = 1 / 0, d4 = 1 / 0, f4 = -1 / 0, p4 = -1 / 0;
    for (let e6 = 0; e6 < n4; e6++) r5[e6] = t4[e6][0], i6[e6] = t4[e6][1], a5[e6] = t4[e6 + 1][0] - r5[e6], o5[e6] = t4[e6 + 1][1] - i6[e6], s4[e6] = a5[e6] * a5[e6] + o5[e6] * o5[e6], c4[e6] = Math.sqrt(s4[e6]), l4 += c4[e6];
    for (let [e6, n5] of t4) u2 = Math.min(u2, e6), d4 = Math.min(d4, n5), f4 = Math.max(f4, e6), p4 = Math.max(p4, n5);
    let m4 = e5.feather * e5.width[0], h4 = Math.max(e5.width[0], e5.width[1]) + m4 + 1, g4 = xe(e5);
    return { box: [u2 - h4, d4 - h4, f4 + h4, p4 + h4], cost: n4 + be(e5), at(t5, u3) {
      let d5 = 1 / 0, f5 = 0, p5 = 0;
      for (let e6 = 0; e6 < n4; e6++) {
        if (s4[e6] > 0) {
          let n5 = Math.min(1, Math.max(0, ((t5 - r5[e6]) * a5[e6] + (u3 - i6[e6]) * o5[e6]) / s4[e6])), l5 = t5 - r5[e6] - n5 * a5[e6], m5 = u3 - i6[e6] - n5 * o5[e6], h6 = Math.sqrt(l5 * l5 + m5 * m5);
          h6 < d5 && (d5 = h6, f5 = p5 + n5 * c4[e6]);
        }
        p5 += c4[e6];
      }
      let h5 = f5 / l4, _4 = e5.width[0] + (e5.width[1] - e5.width[0]) * h5, v4 = J2(0, e5.bend, h5) * (1 - J2(_4, _4 + m4, d5));
      return g4 || v4 <= 0 ? v4 : v4 * ye(e5, t5, u3);
    } };
  }
  function Ce(e5, t4, n4) {
    let r5 = Math.sqrt(((t4 - e5.center[0]) / e5.radius[0]) ** 2 + ((n4 - e5.center[1]) / e5.radius[1]) ** 2);
    if (r5 >= 1) return 0;
    let i6 = 1 - J2(0.8, 1, r5);
    return i6 > 0 ? i6 * ye(e5, t4, n4) : 0;
  }
  function we(e5) {
    let [t4, n4] = e5.center, [r5, i6] = e5.radius, a5 = (e6, a6) => Math.sqrt(((e6 - t4) / r5) ** 2 + ((a6 - n4) / i6) ** 2);
    return { box: [t4 - r5, n4 - i6, t4 + r5, n4 + i6], cost: 1 + be(e5), at(t5, n5) {
      let r6 = a5(t5, n5);
      if (r6 >= 1) return 0;
      let i7 = 1 - J2(e5.core, 1, r6);
      return i7 > 0 ? i7 * ye(e5, t5, n5) : 0;
    }, env(t5, n5) {
      return Ce(e5, t5, n5);
    } };
  }
  function Te(e5, t4, n4, r5, i6) {
    let a5 = (n4 - e5.center[0]) / e5.radius[0], o5 = (r5 - e5.center[1]) / e5.radius[1], s4 = Math.sqrt(a5 * a5 + o5 * o5);
    if (i6 && (i6[0] = a5, i6[1] = o5), s4 <= 1) return 1;
    let c4 = o5 < 0 ? t4[0] : t4[2];
    return 1 - J2(1, 1 + (t4[1] + (c4 - t4[1]) * (o5 * o5) / (s4 * s4)), s4);
  }
  function Ee(e5) {
    let t4 = 1 / 0, n4 = 1 / 0, r5 = -1 / 0, i6 = -1 / 0, a5 = 1 + Math.max(...e5.band);
    for (let o5 of e5.lobes) t4 = Math.min(t4, o5.center[0] - o5.radius[0] * a5), r5 = Math.max(r5, o5.center[0] + o5.radius[0] * a5), n4 = Math.min(n4, o5.center[1] - o5.radius[1] * a5), i6 = Math.max(i6, o5.center[1] + o5.radius[1] * a5);
    return { box: [t4, n4, r5, i6], cost: e5.lobes.length + be(e5), at(t5, n5) {
      let r6 = 1;
      for (let i8 of e5.lobes) r6 *= 1 - Te(i8, e5.band, t5, n5);
      let i7 = 1 - r6;
      return i7 > 0 ? i7 * ye(e5, t5, n5) : 0;
    } };
  }
  function De(e5) {
    return e5.kind === `ear` ? Se(e5) : e5.kind === `cheek` ? we(e5) : Ee(e5);
  }
  function Oe(e5, t4) {
    return [Math.floor(e5.x / t4) * t4, Math.floor(e5.y / t4) * t4, Math.ceil((e5.x + e5.w) / t4) * t4, Math.ceil((e5.y + e5.h) / t4) * t4];
  }
  function ke(e5, t4, n4, r5 = () => {
  }) {
    let i6 = 0, a5 = 0, o5 = [];
    for (let s4 of e5) {
      let [e6, c4, l4, u2] = s4.field.box, d4 = 0;
      for (let r6 of t4) {
        let [t5, i7, a6, o6] = Oe(r6, n4), s5 = Math.max(e6, t5), f4 = Math.max(c4, i7), p4 = Math.min(l4, a6), m4 = Math.min(u2, o6);
        p4 < s5 || m4 < f4 || (d4 += (Math.floor(p4 / n4) - Math.ceil(s5 / n4) + 1) * (Math.floor(m4 / n4) - Math.ceil(f4 / n4) + 1));
      }
      i6 + d4 > D.partVertices || a5 + d4 * (s4.field.cost + 1) > D.partWork ? r5(`part ${s4.id} is not played: its field would cover more than this player weighs`) : (i6 += d4, a5 += d4 * (s4.field.cost + 1), o5.push(s4));
    }
    return o5;
  }
  function Ae(e5) {
    let t4 = de(e5.parts), n4 = (e6) => Math.min(2, t4 * de(e6));
    return { ear: n4(e5.partsEar), cheek: n4(e5.partsCheek), mass: n4(e5.partsMass) };
  }
  var je = (e5) => e5.ear > 0 || e5.cheek > 0 || e5.mass > 0;
  function Me(e5, t4) {
    let n4 = 2 * Math.PI * e5, r5 = t4, i6 = 1 / 960, a5 = 0, o5 = 0, s4 = 0;
    for (let e6 = 0; e6 < 0.6; e6 += i6) {
      let t5 = e6 < 0.07 ? Math.sin(Math.PI * e6 / re2) ** 2 : 0;
      o5 += (-n4 * n4 * a5 - 2 * r5 * n4 * o5 + t5) * i6, a5 += o5 * i6, s4 = Math.max(s4, a5);
    }
    return s4 > 0 ? 1 / s4 : 0;
  }
  function Ne(e5, t4) {
    let n4 = Math.cos(t4.roll), r5 = Math.sin(t4.roll), i6 = e5.ax[0] * n4 - e5.ax[1] * r5, a5 = e5.ax[0] * r5 + e5.ax[1] * n4, o5 = -(e5.a[0] * -a5 + e5.a[1] * i6) / e5.reach;
    return e5.def.drive * t4.gain * o5;
  }
  var Pe = class {
    next;
    pending = [];
    random;
    constructor(e5, t4) {
      this.random = e5, this.next = t4 + 2 + this.random() * 4;
    }
    frame(e5, t4, n4) {
      if (n4 <= 0 && (this.pending = []), t4 < this.next) return;
      let r5 = e5.filter((e6) => e6.def.twitch > 0);
      if (n4 > 0 && r5.length) {
        let e6 = this.random() < ie2, i7 = Math.floor(this.random() * r5.length);
        r5.forEach((r6, a5) => {
          if (!e6 && a5 !== i7) return;
          let o5 = r6.def.twitch * (0.8 + 0.4 * this.random()) * n4, s4 = t4 + (e6 && a5 !== i7 ? ae2 + oe * this.random() : 0);
          this.pending.push({ t: s4, R: r6, deg: o5 });
        });
      }
      let i6 = (r5[0] ?? e5[0])?.def.twitch_every ?? F2;
      this.next = t4 + i6[0] + this.random() * (i6[1] - i6[0]);
    }
    force(e5, t4) {
      if (this.pending.length) {
        for (let n5 of this.pending) n5.R === e5 && n5.t <= t4.time && (e5.pulses.push({ t0: n5.t, k: e5.out * e5.unit * (n5.deg * Math.PI) / 180 }), n5.t = 1 / 0);
        e5.pulses.length > se && e5.pulses.splice(0, e5.pulses.length - se);
      }
      let n4 = 0;
      for (let r5 of e5.pulses) {
        let e6 = t4.time - r5.t0;
        e6 > 0 && e6 < 0.07 && (n4 += r5.k * Math.sin(Math.PI * e6 / re2) ** 2);
      }
      return e5.pulses.length && t4.time - e5.pulses[0].t0 > 0.07 && (e5.pulses = e5.pulses.filter((e6) => t4.time - e6.t0 <= re2)), n4;
    }
    settle() {
      this.pending.length && (this.pending = this.pending.filter((e5) => e5.t !== 1 / 0));
    }
  };
  function Fe() {
    let e5 = globalThis.crypto;
    return Ie(e5?.getRandomValues ? e5.getRandomValues(/* @__PURE__ */ new Uint32Array(1))[0] : (Date.now() ^ performance.now() * 1e3) >>> 0);
  }
  function Ie(e5) {
    let t4 = e5 >>> 0;
    return () => {
      t4 = t4 + 1831565813 >>> 0;
      let e6 = t4;
      return e6 = Math.imul(e6 ^ e6 >>> 15, e6 | 1), e6 ^= e6 + Math.imul(e6 ^ e6 >>> 7, e6 | 61), ((e6 ^ e6 >>> 14) >>> 0) / 4294967296;
    };
  }
  var Y2 = (e5, t4) => t4 * Math.tanh(e5 / t4);
  var Le = 1e-4;
  var Re = 1e-3;
  var ze = 0.85;
  var Be = 0.9;
  var Ve = 0.15;
  var He = 0.4;
  var Ue = 0.9;
  var We = 0.65;
  var Ge = 0.95;
  var Ke = () => ({ on: false, at: [0, 0], drag: [0, 0], moved: false, t0: -1 / 0, up: -1 / 0, cancel: false, last: -1 / 0 });
  function qe(e5, t4, n4, r5, i6) {
    let a5 = Math.max(1e-3, i6), o5 = e5 * n4[0] + t4 * n4[1], s4 = e5 - o5 * n4[0], c4 = t4 - o5 * n4[1], l4 = o5 > 0 ? o5 / a5 : o5, u2 = Math.sqrt(l4 * l4 + s4 * s4 + c4 * c4);
    if (!(u2 > 1e-6) || !(r5 > 0)) return [0, 0];
    let d4 = r5 * Math.tanh(u2 / r5) / u2, f4 = l4 * d4 * (o5 > 0 ? a5 : 1);
    return [f4 * n4[0] + s4 * d4, f4 * n4[1] + c4 * d4];
  }
  function Je(e5, t4, n4) {
    let r5 = 0;
    for (let i6 = 0; i6 + 2 < t4.length; i6 += 3) {
      let a5 = t4[i6], o5 = t4[i6 + 1], s4 = t4[i6 + 2], c4 = n4[a5], l4 = n4[o5], u2 = n4[s4];
      if (c4 === l4 && l4 === u2) continue;
      let d4 = e5[2 * a5], f4 = e5[2 * a5 + 1], p4 = e5[2 * o5] - d4, m4 = e5[2 * o5 + 1] - f4, h4 = e5[2 * s4] - d4, g4 = e5[2 * s4 + 1] - f4, _4 = p4 * g4 - m4 * h4;
      if (!(Math.abs(_4) > 1e-9)) continue;
      let v4 = l4 - c4, y4 = u2 - c4, b4 = (v4 * g4 - y4 * m4) / _4, x4 = (y4 * p4 - v4 * h4) / _4;
      r5 = Math.max(r5, Math.sqrt(b4 * b4 + x4 * x4));
    }
    return r5;
  }
  var Ye = (e5) => e5 > 0 ? We / e5 : 1 / 0;
  var Xe = Float64Array.from({ length: 32 }, (e5, t4) => Math.cos(2 * Math.PI * t4 / 32));
  var Ze = Float64Array.from({ length: 32 }, (e5, t4) => Math.sin(2 * Math.PI * t4 / 32));
  function Qe(e5, t4, n4, r5 = /* @__PURE__ */ new Float64Array(32)) {
    for (let i6 = 0; i6 + 2 < t4.length; i6 += 3) {
      let a5 = t4[i6], o5 = t4[i6 + 1], s4 = t4[i6 + 2], c4 = n4[a5], l4 = n4[o5], u2 = n4[s4];
      if (c4 === l4 && l4 === u2) continue;
      let d4 = e5[2 * a5], f4 = e5[2 * a5 + 1], p4 = e5[2 * o5] - d4, m4 = e5[2 * o5 + 1] - f4, h4 = e5[2 * s4] - d4, g4 = e5[2 * s4 + 1] - f4, _4 = p4 * g4 - m4 * h4;
      if (!(Math.abs(_4) > 1e-9)) continue;
      let v4 = l4 - c4, y4 = u2 - c4, b4 = (v4 * g4 - y4 * m4) / _4, x4 = (y4 * p4 - v4 * h4) / _4;
      for (let e6 = 0; e6 < 32; e6++) {
        let t5 = -(b4 * Xe[e6] + x4 * Ze[e6]);
        t5 > r5[e6] && (r5[e6] = t5);
      }
    }
    return r5;
  }
  function $e(e5, t4, n4) {
    if (!e5.caps || !(t4 * t4 + n4 * n4 > 1e-12)) return e5.cap;
    let r5 = (Math.atan2(n4, t4) / (2 * Math.PI) % 1 + 1) % 1 * 32, i6 = Math.floor(r5) % 32, a5 = (i6 + 1) % 32;
    return Math.max(e5.cap, Math.min(e5.caps[i6], e5.caps[a5]));
  }
  function et(e5, t4, n4, r5, i6) {
    let a5 = e5.length / 2, o5 = new Float64Array(a5), s4 = new Float64Array(a5), c4 = i6 * i6;
    for (let t5 = 0; t5 < a5; t5++) {
      if (!(n4[t5] > 0)) continue;
      let i7 = e5[2 * t5] - r5[0], a6 = e5[2 * t5 + 1] - r5[1], l5 = n4[t5] * Math.exp(-(i7 * i7 + a6 * a6) / c4);
      o5[t5] = -l5 * i7, s4[t5] = -l5 * a6;
    }
    let l4 = 0;
    for (let r6 = 0; r6 + 2 < t4.length; r6 += 3) {
      let i7 = t4[r6], a6 = t4[r6 + 1], c5 = t4[r6 + 2];
      if (!n4[i7] && !n4[a6] && !n4[c5]) continue;
      let u2 = e5[2 * i7], d4 = e5[2 * i7 + 1], f4 = e5[2 * a6] - u2, p4 = e5[2 * a6 + 1] - d4, m4 = e5[2 * c5] - u2, h4 = e5[2 * c5 + 1] - d4, g4 = f4 * h4 - p4 * m4;
      if (!(Math.abs(g4) > 1e-9)) continue;
      let _4 = (e6) => ((e6[a6] - e6[i7]) * h4 - (e6[c5] - e6[i7]) * p4) / g4, v4 = (e6) => ((e6[c5] - e6[i7]) * f4 - (e6[a6] - e6[i7]) * m4) / g4, y4 = _4(o5), b4 = v4(o5), x4 = _4(s4), S4 = v4(s4), C4 = y4 * y4 + b4 * b4 + x4 * x4 + S4 * S4, w4 = y4 * S4 - b4 * x4;
      l4 = Math.max(l4, Math.sqrt((C4 + Math.sqrt(Math.max(0, C4 * C4 - 4 * w4 * w4))) / 2));
    }
    return l4;
  }
  var tt = /* @__PURE__ */ new Set([`shy`, `\u5BB3\u7F9E`, `\u7167\u308C`]);
  var nt = (e5) => typeof e5 == `string` && tt.has(e5.trim().toLowerCase());
  function rt(e5, t4) {
    let n4 = e5 ?? [];
    return n4.some((e6) => e6.id === t4) ? t4 : t4 === `shy` ? n4.find((e6) => nt(e6.label) || Object.values(e6.labels ?? {}).some(nt))?.id ?? null : null;
  }
  var it = 0.12;
  var at = 0.2;
  function ot(e5, t4, n4, r5, i6) {
    let a5 = r5 && Number.isFinite(r5.weight) ? Math.min(1, Math.max(0, r5.weight)) : 0;
    return r5 && !i6 && (n4 || t4.up >= t4.down && !t4.cancel && e5 - t4.up < (Number.isFinite(r5.tap) ? r5.tap : 0)) ? a5 : 0;
  }
  var st = 0.8;
  function ct(e5, t4) {
    if (!t4 || typeof t4 != `object`) return null;
    let n4 = t4, r5 = e5 ?? [], i6 = (e6) => e6 && typeof e6 == `object` ? e6 : null, a5 = (e6) => typeof e6 == `string` && e6 !== `` && r5.some((t5) => t5.id === e6), o5 = (e6, t5) => typeof e6 == `number` && Number.isFinite(e6) && e6 >= 1 ? Math.ceil(e6) : t5, s4 = i6(n4.poke), c4 = i6(n4.many), l4 = i6(n4.hold), u2 = Array.isArray(n4.expressions) ? n4.expressions.slice(0, 64).map((e6) => typeof e6 == `string` && e6 !== `` ? rt(r5, e6) : null) : [];
    return { tap: typeof n4.expression == `string` && n4.expression !== `` ? rt(r5, n4.expression) : null, pool: [...new Set(u2.filter((e6) => e6 !== null))], poke: s4 && a5(s4.expression) ? { id: s4.expression, from: o5(s4.from, 3) } : null, many: c4 && a5(c4.expression) ? { id: c4.expression, from: o5(c4.from, 6) } : null, hold: l4 && a5(l4.expression) ? { id: l4.expression, after: typeof l4.after == `number` && Number.isFinite(l4.after) && l4.after > 0 ? l4.after : st } : null, gap: typeof n4.gap == `number` && Number.isFinite(n4.gap) && n4.gap >= 0 ? n4.gap : 2 };
  }
  function lt(e5, t4, n4, r5) {
    return ut(t4, n4, r5) ? e5 + 1 : 1;
  }
  function ut(e5, t4, n4) {
    return !e5.cancel && e5.up >= e5.down && t4 - e5.up <= n4;
  }
  function dt(e5, t4, n4, r5, i6, a5 = null) {
    return e5.hold && !n4.cancel && (r5 ? i6 - n4.down : n4.up - n4.down) >= e5.hold.after ? e5.hold.id : e5.many && t4 >= e5.many.from ? e5.many.id : e5.poke && t4 >= e5.poke.from ? e5.poke.id : a5 ?? e5.tap;
  }
  function ft(e5, t4, n4) {
    let r5 = e5.length > 1 && t4 !== null && e5.includes(t4) ? e5.filter((e6) => e6 !== t4) : e5;
    return r5[Math.min(r5.length - 1, Math.floor(n4() * r5.length))];
  }
  var pt = 1374496513;
  function mt(e5, t4, n4, r5) {
    if (!(r5 > 0)) return e5;
    let i6 = t4 !== null && n4 > 0 ? t4 : null, a5 = e5;
    if (i6 !== null && a5[a5.length - 1]?.id !== i6) {
      let e6 = a5.findIndex((e7) => e7.id === i6);
      a5 = [...a5.filter((t5, n5) => n5 !== e6), { id: i6, shown: e6 >= 0 ? a5[e6].shown : 0, going: false }];
    }
    let o5 = i6 === null ? null : a5[a5.length - 1], s4 = o5 ? n4 > o5.shown ? Math.min(n4, o5.shown + r5 / it) : Math.max(n4, o5.shown - r5 / at) : 0, c4 = !o5 || s4 >= n4, l4 = [];
    for (let e6 of a5) {
      if (e6 === o5) {
        l4.push({ id: e6.id, shown: s4, going: false });
        continue;
      }
      let t5 = e6.going || c4, n5 = t5 ? Math.max(0, e6.shown - r5 / at) : e6.shown;
      n5 > 0 && l4.push({ id: e6.id, shown: n5, going: t5 });
    }
    return l4;
  }
  var ht = class {
    runs;
    turns;
    shifts;
    hasCheeks;
    twitches;
    constructor(e5, t4, n4, r5 = Fe(), i6, a5 = t4) {
      this.twitches = new Pe(r5, n4), this.runs = e5.map((e6, n5) => {
        let r6 = i6?.[n5] ?? De(e6), o5 = { p: [0, 0], v: [0, 0], a: [0, 0], started: false };
        if (e6.kind === `ear`) {
          let n6 = { kind: `ear`, id: e6.id, def: e6, field: r6, motion: `turn` }, i7 = e6.spine, a6 = i7[0], s5 = i7[i7.length - 1], c5 = Math.hypot(s5[0] - a6[0], s5[1] - a6[1]) || 1, l5 = [(s5[0] - a6[0]) / c5, (s5[1] - a6[1]) / c5], u3 = Math.sign(-l5[1] * (s5[0] - t4)) || 1;
          return { kind: `ear`, part: n6, def: e6, root: [a6[0], a6[1]], ax: l5, reach: c5, out: u3, theta: 0, omega: 0, ...o5, pulses: [], unit: Me(e6.hz, e6.damp) };
        }
        let s4 = { kind: e6.kind, id: e6.id, def: e6, field: r6, motion: `shift` }, c4 = e6.kind === `mass` ? e6.lobes.length : 1, l4 = e6.kind === `mass` ? [e6.lobes.reduce((e7, t5) => e7 + t5.center[0], 0) / c4, e6.lobes.reduce((e7, t5) => e7 + t5.center[1], 0) / c4] : [e6.center[0], e6.center[1]], u2 = e6.kind === `cheek` ? [Math.sign(a5 - e6.center[0]), 0] : [0, 0];
        return { kind: e6.kind, part: s4, def: e6, anchor: l4, lobes: c4, x: /* @__PURE__ */ new Float64Array(4), u: /* @__PURE__ */ new Float64Array(4), shown: /* @__PURE__ */ new Float64Array(4), mouth: 0, ...o5, hold: Ke(), press: 0, pv: 0, pressAt: [l4[0], l4[1]], dir: u2, cap: 1 / 0, caps: null, dentNorm: 1 };
      }), this.turns = this.runs.filter((e6) => e6.kind === `ear`), this.shifts = this.runs.filter((e6) => e6.kind !== `ear`), this.hasCheeks = this.shifts.some((e6) => e6.kind === `cheek`);
    }
    frame(e5, t4) {
      this.turns.length && this.twitches.frame(this.turns, e5, t4);
    }
    follow(e5, t4, n4, r5) {
      let i6 = 1 / Math.max(r5, 1e-4);
      e5.started ||= (e5.p = [t4, n4], e5.v = [0, 0], e5.a = [0, 0], true);
      let a5 = Math.min(1, r5 * 25), o5 = e5.v[0] + ((t4 - e5.p[0]) * i6 - e5.v[0]) * a5, s4 = e5.v[1] + ((n4 - e5.p[1]) * i6 - e5.v[1]) * a5;
      e5.a[0] += ((o5 - e5.v[0]) * i6 - e5.a[0]) * a5, e5.a[1] += ((s4 - e5.v[1]) * i6 - e5.a[1]) * a5, e5.p = [t4, n4], e5.v = [o5, s4];
    }
    step(e5, t4) {
      if (!(t4.gain > 0) || !Number.isFinite(t4.root[0]) || !Number.isFinite(t4.root[1])) {
        this.rest(e5);
        return;
      }
      let n4 = e5.def, r5 = t4.dt;
      if (!(r5 > 0)) return;
      this.follow(e5, t4.root[0], t4.root[1], r5);
      let i6 = 2 * Math.PI * n4.hz, a5 = n4.damp, o5 = -Math.min(1, n4.hang * t4.gain) * t4.roll, s4 = Ne(e5, t4), c4 = this.twitches.force(e5, t4), l4 = gt(i6, a5, r5), u2 = r5 / l4;
      for (let t5 = 0; t5 < l4; t5++) {
        let t6 = -i6 * i6 * (e5.theta - o5) - 2 * a5 * i6 * e5.omega + s4 + c4;
        e5.omega += t6 * u2, e5.theta += e5.omega * u2;
      }
      let d4 = n4.max_angle * Math.PI / 180;
      e5.theta > d4 + o5 && (e5.theta = d4 + o5, e5.omega = Math.min(0, e5.omega)), e5.theta < -d4 + o5 && (e5.theta = -d4 + o5, e5.omega = Math.max(0, e5.omega)), !Number.isFinite(e5.theta) || !Number.isFinite(e5.omega) || !Number.isFinite(e5.a[0] + e5.a[1] + e5.v[0] + e5.v[1]) ? this.rest(e5) : Math.abs(o5) < ce && Math.abs(e5.theta) < ce && Math.abs(e5.omega) < le && !e5.pulses.length && (e5.theta = 0, e5.omega = 0);
    }
    stepShift(e5, t4) {
      if (!(t4.gain > 0)) {
        this.restShift(e5);
        return;
      }
      let n4 = t4.dt, [r5, i6] = t4.root;
      if (!(n4 > 0) || !Number.isFinite(r5) || !Number.isFinite(i6)) return;
      let a5 = e5.def;
      if (a5.kind === `cheek`) {
        e5.hold.on && t4.time - e5.hold.last > 10 && this.touchUp(t4.time, true);
        let r6 = e5.hold, i7 = r6.on || t4.time - r6.t0 < 0.09 && r6.up >= r6.t0 && !r6.cancel, o5 = i7 && !r6.moved ? 1 : 0;
        if (!i7 && e5.x.every((e6) => e6 === 0) && e5.u.every((e6) => e6 === 0) && e5.press === 0 && e5.pv === 0) {
          this.show(e5, t4.gain);
          return;
        }
        let s4 = r6.on && r6.moved ? $e(e5, r6.drag[0], r6.drag[1]) : e5.cap, c4 = Math.min(t4.gain * a5.reach, s4), l4 = e5.dir, [u2, d4] = r6.on && r6.moved ? qe(r6.drag[0], r6.drag[1], l4, c4, a5.inward) : [0, 0], f4 = u2 + o5 * a5.squish * Math.min(t4.gain * a5.reach, e5.cap) * l4[0], p4 = d4 + o5 * a5.squish * Math.min(t4.gain * a5.reach, e5.cap) * l4[1];
        this.spring(e5, 0, 2 * Math.PI * (i7 ? 9 : a5.hz), i7 ? ze : a5.damp, 0, 0, f4, p4, n4);
        let m4 = 2 * Math.PI * (o5 ? 14 : a5.hz * 1.3), h4 = o5 ? Be : a5.damp, g4 = gt(m4, h4, n4), _4 = n4 / g4;
        for (let t5 = 0; t5 < g4; t5++) e5.pv += (-m4 * m4 * (e5.press - o5) - 2 * h4 * m4 * e5.pv) * _4, e5.press += e5.pv * _4;
        !i7 && e5.x.every((e6) => Math.abs(e6) < Le) && e5.u.every((e6) => Math.abs(e6) < Re) && Math.abs(e5.press) < 1e-5 && Math.abs(e5.pv) < 1e-4 && (e5.x.fill(0), e5.u.fill(0), e5.press = 0, e5.pv = 0);
      } else {
        let o5 = Number.isFinite(t4.mouth) ? Math.min(1, Math.max(0, t4.mouth)) : 0;
        e5.started || (e5.mouth = o5), this.follow(e5, r5, i6, n4);
        let s4 = t4.gain, c4 = 2 * Math.PI * a5.hz, l4 = c4 * c4, u2 = 0.5 * a5.max, d4 = 1 / Math.max(n4, 1e-4), f4 = Math.max(0, o5 - e5.mouth) * d4;
        e5.mouth = o5;
        let p4 = s4 * (-a5.drive * a5.side * e5.a[0] - l4 * Y2(a5.lag * e5.v[0], u2)), m4 = s4 * (-a5.drive * e5.a[1] - l4 * Y2(a5.lag * e5.v[1], u2) + a5.talk * f4), h4 = -s4 * a5.breath * (Number.isFinite(t4.breath) ? t4.breath : 0);
        this.spring(e5, 0, c4, a5.damp, p4, m4, 0, h4, n4), e5.lobes > 1 && this.spring(e5, 1, c4 * a5.pair.hz, a5.damp, p4, m4, 0, h4, n4), h4 === 0 && e5.x.every((e6) => Math.abs(e6) < Le) && e5.u.every((e6) => Math.abs(e6) < Re) && (e5.x.fill(0), e5.u.fill(0));
      }
      !e5.x.every(Number.isFinite) || !e5.u.every(Number.isFinite) || !Number.isFinite(e5.a[0] + e5.a[1] + e5.v[0] + e5.v[1] + e5.press + e5.pv) ? this.restShift(e5) : this.show(e5, t4.gain);
    }
    spring(e5, t4, n4, r5, i6, a5, o5, s4, c4) {
      let l4 = gt(n4, r5, c4), u2 = c4 / l4, d4 = e5.x, f4 = e5.u, p4 = 2 * t4, m4 = n4 * n4, h4 = 2 * r5 * n4;
      for (let e6 = 0; e6 < l4; e6++) f4[p4] += (-m4 * (d4[p4] - o5) - h4 * f4[p4] + i6) * u2, f4[p4 + 1] += (-m4 * (d4[p4 + 1] - s4) - h4 * f4[p4 + 1] + a5) * u2, d4[p4] += f4[p4] * u2, d4[p4 + 1] += f4[p4 + 1] * u2;
    }
    show(e5, t4 = 1) {
      let n4 = e5.x, r5 = e5.shown, i6 = e5.def;
      if (i6.kind === `mass`) r5[0] = Y2(n4[0], i6.max), r5[1] = Y2(n4[1], i6.max), e5.lobes > 1 && (r5[2] = Y2(i6.pair.gain * n4[2], i6.max), r5[3] = Y2(i6.pair.gain * n4[3], i6.max));
      else {
        let a5 = $e(e5, n4[0], n4[1]), o5 = Math.sqrt(n4[0] * n4[0] + n4[1] * n4[1]), s4 = o5 > a5 ? a5 / o5 : 1;
        r5[0] = n4[0] * s4, r5[1] = n4[1] * s4, r5[3] = 0;
        let c4 = Math.max(0, Ge - (a5 < 1 / 0 ? We * o5 * s4 / a5 : 0)) / Math.max(1e-6, e5.dentNorm), l4 = Math.min(Ue, c4);
        r5[2] = e5.press === 0 ? 0 : Math.max(-l4, Math.min(l4, e5.press * i6.press * t4));
      }
    }
    settle() {
      this.twitches.settle();
    }
    get still() {
      return this.turns.every((e5) => e5.theta === 0) && this.shifts.every((e5) => e5.shown.every((e6) => e6 === 0));
    }
    get held() {
      return this.shifts.find((e5) => e5.hold.on) ?? null;
    }
    touchT = { down: -1 / 0, up: -1 / 0, cancel: false };
    touchDown(e5, t4, n4, r5) {
      this.held && this.touchUp(r5, true), e5.hold = { on: true, at: [t4[0], t4[1]], drag: [0, 0], moved: false, t0: r5, up: -1 / 0, cancel: false, last: r5 }, e5.pressAt = [n4[0], n4[1]], e5.dentNorm = 1, this.touchT = { down: r5, up: -1 / 0, cancel: false };
    }
    touchMove(e5, t4, n4 = this.held?.hold.last ?? 0) {
      let r5 = this.held;
      r5 && Number.isFinite(e5) && Number.isFinite(t4) && (r5.hold.drag = [e5, t4], r5.hold.last = n4, !r5.hold.moved && Math.hypot(e5, t4) > 4 && (r5.hold.moved = true));
    }
    touchUp(e5, t4 = false) {
      let n4 = this.held;
      n4 && (n4.hold.on = false, n4.hold.up = e5, n4.hold.cancel = t4, this.touchT = { ...this.touchT, up: e5, cancel: t4 });
    }
    rest(e5) {
      e5.theta = 0, e5.omega = 0, e5.started = false, e5.pulses = [];
    }
    restShift(e5) {
      e5.x.fill(0), e5.u.fill(0), e5.shown.fill(0), e5.started = false, e5.mouth = 0, e5.press = 0, e5.pv = 0, e5.hold.on && (this.touchT = { ...this.touchT, up: -1 / 0, cancel: true }), e5.hold = Ke();
    }
    reset() {
      for (let e5 of this.turns) this.rest(e5);
      for (let e5 of this.shifts) this.restShift(e5);
      this.twitches.pending = [], this.touchT = { down: -1 / 0, up: -1 / 0, cancel: false };
    }
    carry(e5, t4 = e5.touchT.down, n4 = 1) {
      let r5 = new Map(e5.runs.map((e6) => [e6.part.id, e6]));
      for (let e6 of this.runs) {
        let t5 = r5.get(e6.part.id);
        t5 && t5.kind === e6.kind && (e6.kind === `ear` && t5.kind === `ear` ? (Object.assign(e6, { theta: t5.theta, omega: t5.omega, pulses: t5.pulses.map((e7) => ({ ...e7 })) }), t5.root[0] === e6.root[0] && t5.root[1] === e6.root[1] && Object.assign(e6, { p: [...t5.p], v: [...t5.v], a: [...t5.a], started: t5.started })) : e6.kind !== `ear` && t5.kind !== `ear` && e6.lobes === t5.lobes && (e6.x.set(t5.x), e6.u.set(t5.u), e6.mouth = t5.mouth, e6.press = t5.press, e6.pv = t5.pv, e6.pressAt = [...t5.pressAt], e6.dentNorm = t5.dentNorm, this.show(e6, n4), t5.anchor[0] === e6.anchor[0] && t5.anchor[1] === e6.anchor[1] && Object.assign(e6, { p: [...t5.p], v: [...t5.v], a: [...t5.a], started: t5.started })));
      }
      this.twitches.next = e5.twitches.next, this.touchT = e5.held ? { down: e5.touchT.down, up: t4, cancel: false } : { ...e5.touchT };
      let i6 = new Map(this.turns.map((e6) => [e6.part.id, e6]));
      this.twitches.pending = e5.twitches.pending.flatMap((e6) => {
        let t5 = i6.get(e6.R.part.id);
        return t5 && e6.t !== 1 / 0 ? [{ ...e6, R: t5 }] : [];
      });
    }
  };
  function gt(e5, t4, n4) {
    let r5 = e5 * e5 * n4 * n4, i6 = 2 * t4 * e5 * n4, a5 = 1;
    for (; r5 / (a5 * a5) + 2 * i6 / a5 > 1 && a5 < 32; ) a5++;
    return a5;
  }
  var X2 = [0, 0];
  function _t(e5, t4, n4, r5, i6) {
    if (e5.kind === `ear`) {
      i6.push(r5, t4 - e5.root[0], n4 - e5.root[1]);
      return;
    }
    let a5 = e5.def;
    if (a5.kind === `cheek`) {
      i6.push(r5, Ce(a5, t4, n4), t4, n4);
      return;
    }
    let o5 = Te(a5.lobes[0], a5.band, t4, n4, X2), s4 = X2[0], c4 = X2[1], l4 = 0, u2 = 0, d4 = 0;
    a5.lobes.length > 1 && (l4 = Te(a5.lobes[1], a5.band, t4, n4, X2), u2 = X2[0], d4 = X2[1]);
    let f4 = o5 + l4;
    if (!(f4 > 1e-6)) {
      i6.push(0, 0, 1, 1, 0, 0);
      return;
    }
    let p4 = (e6) => 1 + a5.swing * K2(e6, -1, 1.5);
    i6.push(o5 / f4 * r5, l4 / f4 * r5, p4(c4), p4(d4), K2(s4, -1.5, 1.5), K2(u2, -1.5, 1.5));
  }
  function vt(e5, t4, n4, r5, i6, a5, o5) {
    if (e5.kind === `ear`) {
      if (e5.theta === 0) return;
      for (let s5 = 0; s5 < t4.length; s5++) {
        let c5 = e5.theta * n4[3 * s5];
        if (c5 === 0) continue;
        let l5 = t4[s5], u3 = Math.cos(c5) - 1, d5 = Math.sin(c5), f5 = n4[3 * s5 + 1], p5 = n4[3 * s5 + 2], m4 = u3 * f5 - d5 * p5, h4 = d5 * f5 + u3 * p5, g4 = m4 * a5 - h4 * o5, _4 = m4 * o5 + h4 * a5;
        r5[2 * l5] += g4, r5[2 * l5 + 1] += _4, i6 && (i6[2 * l5] += g4, i6[2 * l5 + 1] += _4);
      }
      return;
    }
    let s4 = e5.shown;
    if (s4[0] === 0 && s4[1] === 0 && s4[2] === 0 && s4[3] === 0) return;
    if (e5.kind === `cheek`) {
      let c5 = e5.def, l5 = s4[2], u3 = He * Math.min(c5.radius[0], c5.radius[1]), d5 = e5.pressAt[0], f5 = e5.pressAt[1];
      for (let e6 = 0; e6 < t4.length; e6++) {
        let c6 = 4 * e6, p5 = n4[c6], m4 = s4[0] * p5, h4 = s4[1] * p5;
        if (l5 !== 0) {
          let e7 = n4[c6 + 2] - d5, t5 = n4[c6 + 3] - f5, r6 = Math.exp(-(e7 * e7 + t5 * t5) / (u3 * u3)) * n4[c6 + 1] * l5;
          m4 -= r6 * e7, h4 -= r6 * t5;
        }
        if (m4 === 0 && h4 === 0) continue;
        let g4 = t4[e6], _4 = m4 * a5 - h4 * o5, v4 = m4 * o5 + h4 * a5;
        r5[2 * g4] += _4, r5[2 * g4 + 1] += v4, i6 && (i6[2 * g4] += _4, i6[2 * g4 + 1] += v4);
      }
      return;
    }
    let c4 = s4[0], l4 = s4[1], u2 = e5.lobes > 1, d4 = u2 ? s4[2] : c4, f4 = u2 ? s4[3] : l4, p4 = e5.def.squash;
    for (let e6 = 0; e6 < t4.length; e6++) {
      let a6 = 6 * e6, o6 = n4[a6], s5 = n4[a6 + 1], u3 = n4[a6 + 2], m4 = n4[a6 + 3], h4 = o6 * (c4 * u3 - p4 * l4 * n4[a6 + 4]) + s5 * (d4 * m4 - p4 * f4 * n4[a6 + 5]), g4 = o6 * l4 * u3 + s5 * f4 * m4, _4 = t4[e6];
      r5[2 * _4] += h4, r5[2 * _4 + 1] += g4, i6 && (i6[2 * _4] += h4, i6[2 * _4 + 1] += g4);
    }
  }
  var yt = () => ({ yaw: 0.27, pitch: 0.22, roll: 0.5, bulge: 0.6, hair: { front: [140, 11, 0.022, 70, 7], back: [48, 5.5, 0.06, 24, 3.5] }, hair_limit: 0.25, wind: 1, breath: 1, sway: 1, brow: 0.06, body: { yaw: 0.35, roll: 0.3, breath: 1, bust: 0 } });
  var bt = 0.3;
  function xt(e5) {
    let t4 = e5?.hairRest;
    return typeof t4 == `number` && Number.isFinite(t4) && t4 >= 0 ? Math.min(t4, 1) : 1;
  }
  function St(e5, t4) {
    let n4 = typeof t4 == `number` && Number.isFinite(t4) && t4 >= 0 ? t4 : 1;
    return n4 === 1 || !(e5 > 0) ? 1 : Math.min(Math.max(e5, bt), e5 * n4) / e5;
  }
  var wt = `#version 300 es
in vec2 aPos; in vec2 aUv; uniform vec4 uView; out vec2 vUv;
void main(){ vUv=aUv; vec2 p=aPos*uView.xy+uView.zw; gl_Position=vec4(p.x,-p.y,0.,1.); }`;
  var Tt = `#version 300 es
precision mediump float; in vec2 vUv; uniform sampler2D uTex; uniform float uAlpha; uniform float uCut; out vec4 o;
uniform int uMode; uniform sampler2D uMask; uniform highp ivec2 uMaskOff; uniform vec4 uMaskSel; uniform float uSoft;
void main(){ vec4 c=texture(uTex,vUv); if(c.a<uCut) discard;
  if(uMode==1){ o=vec4(c.a); return; }
  if(uMode==2){ highp ivec2 q=ivec2(gl_FragCoord.xy)-uMaskOff, n=textureSize(uMask,0);
    float m=all(greaterThanEqual(q,ivec2(0)))&&all(lessThan(q,n))?dot(texelFetch(uMask,q,0),uMaskSel):0.;
    c*=mix(step(.5,m),m,uSoft); }
  o=c*uAlpha; }`;
  var Et = [0.12, 0.5];
  var Dt = 0.04;
  var Ot = 0.055;
  var kt = 0.3;
  var At = 0.65;
  var jt = 0.35;
  var Mt = 0.4;
  var Nt = (e5, t4, n4) => {
    if (n4 <= e5[0]) return t4[0];
    for (let r5 = 1; r5 < e5.length; r5++) if (n4 <= e5[r5]) return t4[r5 - 1] + (t4[r5] - t4[r5 - 1]) * (n4 - e5[r5 - 1]) / (e5[r5] - e5[r5 - 1]);
    return t4[t4.length - 1];
  };
  var Pt = (e5, t4) => 1 - n(0, (e5[2] - e5[0]) * 0.45, Math.max(e5[0] - t4, t4 - e5[2], 0));
  var Ft = (e5) => (e5[3] - e5[1]) * 1.6 + 6;
  function It(e5, t4, n4, r5) {
    if (r5 < e5[1]) return Pt(e5, n4) * (1 - n(0, Ft(e5), e5[1] - r5));
    let i6 = Nt(t4.x, t4.bottom, n4);
    return r5 <= i6 ? Pt(e5, n4) : Pt(e5, n4) * (1 - n(i6, Nt(t4.x, t4.lid, n4), r5));
  }
  function Lt(e5, t4) {
    let n4 = t4, r5 = t4, i6 = false;
    return e5.brows?.forEach((t5, a5) => {
      let o5 = e5.brow_lines?.[a5];
      t5 && o5 && (i6 = true, n4 = Math.min(n4, 0.6 * Ft(t5)), o5.x.forEach((e6, n5) => {
        r5 = Math.min(r5, 0.6 * (o5.lid[n5] - o5.bottom[n5]) / Math.max(1e-3, Pt(t5, e6)));
      }));
    }), i6 ? [n4, r5] : [0, 0];
  }
  var Z2 = () => ({ x: 0, y: 0, vx: 0, vy: 0 });
  var Q2 = { top: 0.5, curve: 1.3, freq: 1.1, damp: 0.2, drive: 1, limit: 0.35, body: 0.75, bodyBlur: 0.25, bridge: 0.12 };
  var Rt = () => ({ x: 0, vx: 0, px: 0, pvx: 0, ax: 0, started: false });
  function zt(e5, t4, n4, r5, i6) {
    if (!Number.isFinite(t4) || !Number.isFinite(n4) || !Number.isFinite(r5) || !Number.isFinite(i6)) return;
    [e5.x, e5.vx, e5.px, e5.pvx, e5.ax].every(Number.isFinite) || Object.assign(e5, Rt());
    let a5 = 1 / Math.max(n4, 1e-4), o5 = Math.min(1, n4 * 25);
    e5.started || Object.assign(e5, { px: t4, pvx: 0, ax: 0, started: true });
    let s4 = e5.pvx + ((t4 - e5.px) * a5 - e5.pvx) * o5;
    if (e5.ax += ((s4 - e5.pvx) * a5 - e5.ax) * o5, e5.px = t4, e5.pvx = s4, r5 === 0 && Math.abs(e5.x) < 1e-3 && Math.abs(e5.vx) < 0.01) {
      e5.x = 0, e5.vx = 0;
      return;
    }
    let c4 = 2 * Math.PI * Q2.freq, l4 = -c4 * c4 * e5.x - 2 * Q2.damp * c4 * e5.vx - Q2.drive * r5 * e5.ax;
    e5.vx += l4 * n4, e5.x += e5.vx * n4;
    let u2 = Q2.limit * i6 * Math.max(1, r5);
    Math.abs(e5.x) > u2 && (e5.x = Math.sign(e5.x) * u2, e5.vx = 0);
  }
  function Bt(e5, t4, n4, r5, i6) {
    return (1 - r5) * n(0, 1, (e5 - t4) / Math.max(1, n4)) ** +Q2.curve * (1 - Q2.body * i6);
  }
  function Vt(e5, t4, n4, r5, i6) {
    let a5 = new Uint8Array(t4 * n4), o5 = [], s4 = Math.max(0, Math.floor(i6)), c4 = Ht(Ht(e5, t4, n4, s4, 1, t4), n4, t4, s4, t4, 1);
    for (let i7 = 0; i7 < Math.min(n4, Math.max(0, r5)) * t4; i7++) e5[i7] && (a5[i7] = 1, o5.push(i7));
    for (; o5.length; ) {
      let e6 = o5.pop(), r6 = e6 % t4, i7 = (e6 - r6) / t4;
      for (let s5 of [r6 > 0 ? e6 - 1 : -1, r6 < t4 - 1 ? e6 + 1 : -1, i7 > 0 ? e6 - t4 : -1, i7 < n4 - 1 ? e6 + t4 : -1]) s5 >= 0 && c4[s5] && !a5[s5] && (a5[s5] = 1, o5.push(s5));
    }
    return a5;
  }
  function Ht(e5, t4, n4, r5, i6, a5) {
    let o5 = new Uint8Array(e5.length);
    for (let s4 = 0; s4 < n4; s4++) {
      let n5 = s4 * a5, c4 = 0;
      for (let a6 = 0; a6 <= Math.min(t4 - 1, r5); a6++) c4 += e5[n5 + a6 * i6];
      for (let a6 = 0; a6 < t4; a6++) {
        c4 && (o5[n5 + a6 * i6] = 1);
        let s5 = a6 + r5 + 1, l4 = a6 - r5;
        s5 < t4 && (c4 += e5[n5 + s5 * i6]), l4 >= 0 && (c4 -= e5[n5 + l4 * i6]);
      }
    }
    return o5;
  }
  function Ut(e5, t4, n4) {
    if (!e5) return true;
    for (let r5 = -1; r5 <= 0; r5++) for (let i6 = -1; i6 <= 0; i6++) {
      let a5 = t4 + i6 - e5.ox, o5 = n4 + r5 - e5.oy;
      if (a5 >= 0 && o5 >= 0 && a5 < e5.w && o5 < e5.h && e5.r[o5 * e5.w + a5]) return true;
    }
    return false;
  }
  function Wt(e5, t4, n4, r5) {
    let i6 = Float32Array.from(e5);
    for (let e6 = 0; e6 < 2; e6++) {
      let e7 = new Float32Array(i6.length), a5 = new Float32Array(i6.length);
      for (let a6 = 0; a6 < n4; a6++) for (let n5 = 0; n5 < t4; n5++) {
        let o5 = 0, s4 = 0;
        for (let e8 = Math.max(0, n5 - r5); e8 <= Math.min(t4 - 1, n5 + r5); e8++) o5 += i6[a6 * t4 + e8], s4++;
        e7[a6 * t4 + n5] = o5 / s4;
      }
      for (let i7 = 0; i7 < t4; i7++) for (let o5 = 0; o5 < n4; o5++) {
        let s4 = 0, c4 = 0;
        for (let a6 = Math.max(0, o5 - r5); a6 <= Math.min(n4 - 1, o5 + r5); a6++) s4 += e7[a6 * t4 + i7], c4++;
        a5[o5 * t4 + i7] = s4 / c4;
      }
      i6 = a5;
    }
    return i6;
  }
  function Gt(e5, t4, n4) {
    if (!e5) return 0;
    let r5 = Math.min(e5.w - 1, Math.max(0, t4 / e5.g - 0.5)), i6 = Math.min(e5.h - 1, Math.max(0, n4 / e5.g - 0.5)), a5 = Math.floor(r5), o5 = Math.floor(i6), s4 = Math.min(e5.w - 1, a5 + 1), c4 = Math.min(e5.h - 1, o5 + 1), l4 = r5 - a5, u2 = i6 - o5, d4 = (t5, n5) => e5.a[n5 * e5.w + t5];
    return (d4(a5, o5) * (1 - l4) + d4(s4, o5) * l4) * (1 - u2) + (d4(a5, c4) * (1 - l4) + d4(s4, c4) * l4) * u2;
  }
  function Kt(e5, t4, n4, r5) {
    let i6 = Math.max(4, n4 / 16), a5 = Math.ceil(t4[0] / i6), o5 = Math.ceil(t4[1] / i6), s4;
    if (r5) s4 = r5(a5, o5, i6);
    else {
      s4 = new Float32Array(a5 * o5);
      for (let t5 = Math.max(0, Math.floor(e5.y / i6)); t5 < Math.min(o5, Math.ceil((e5.y + e5.h) / i6)); t5++) for (let n5 = Math.max(0, Math.floor(e5.x / i6)); n5 < Math.min(a5, Math.ceil((e5.x + e5.w) / i6)); n5++) s4[t5 * a5 + n5] = 1;
    }
    return { g: i6, w: a5, h: o5, a: Wt(s4, a5, o5, Math.max(1, Math.round(Q2.bodyBlur * n4 / i6))) };
  }
  var qt = [0.5, 0.85];
  var Jt = class {
    gl;
    canvas;
    model;
    anchorModel = null;
    layers = [];
    byId = /* @__PURE__ */ new Map();
    params = e();
    prog;
    uView;
    uAlpha;
    uTex;
    uCut;
    uMode;
    uMaskOff;
    uMaskSel;
    uSoft;
    maskFb = null;
    maskTex = null;
    maskSize = [0, 0];
    chains = { front: [Z2(), Z2()], back: [Z2(), Z2()], side: [Z2(), Z2()] };
    lastHead = { x: 0, y: 0, roll: 0 };
    drive = { x: 0, y: 0, vx: 0, vy: 0, ax: 0, ay: 0, started: false };
    sway = Rt();
    swayBottom = 0;
    bodyCover;
    hairHang;
    body = { yaw: 0, roll: 0 };
    bust = { x: 0, y: 0, vx: 0, vy: 0, px: 0, py: 0 };
    time = 0;
    background = [0, 0, 0, 0];
    zoom = 1;
    panY = 0;
    view = { x: 0, y: 0, s: 1 };
    move = { x: 0, y: 0, s: 1 };
    cutBottom = false;
    fit = `frame`;
    crouch = 0;
    dip = 0;
    fbIdle = 1;
    get grounded() {
      return !!this.fb;
    }
    fb = null;
    fbm = { hs: 0, hv: 0, tilt: 0, tanTilt: 0, hem: 0, hemV: 0, breath: 0 };
    fbParts = false;
    pv = { roll: NaN, cr: NaN, dp: NaN, mx: NaN, hs: NaN, tilt: NaN, aw: 0, cw: 1, sw: 0, aa: 0, ca: 1, sa: 0, x: 0, y: 0, dip: 0 };
    maxDpr = 2;
    size = null;
    physicsScale = 1;
    hidden = /* @__PURE__ */ new Set();
    tuning = s();
    bangsDepth = 0;
    rig = yt();
    expr = {};
    smileShown = 0;
    mouthFrame = 0;
    mouthW = [1, 0, 0];
    mouthHeld = 1;
    mouthAmp = 0;
    mouthShape = ``;
    vis = {};
    frameKind = [`closed`, `half`, `open`];
    frameJaw = [0, 0, 0];
    procJaw = 0.015;
    chinFollow = true;
    chinNeck = 0.08;
    chinNeckX = [0.2, 0.34];
    neckFollow = 0.2;
    neckFollowY = 0.6;
    neckFollowX = [0.6, 1.3];
    talkLeft = 0;
    focusHead = false;
    keys = [];
    kfPair = null;
    kfOff = false;
    soft = null;
    partsSeed = null;
    touchReaction = { expression: `shy`, weight: 0.8, tap: 1.2 };
    reactFaces = [];
    pressN = 0;
    runFace = null;
    ownFace = null;
    reactRandom = null;
    reactIds = { key: [], ids: null };
    smileChosen = false;
    away = 0;
    softRoll = [1, 0];
    kfFile = void 0;
    kfBytes = void 0;
    keyWeights = null;
    only = null;
    masks = false;
    lidCurve = true;
    irisLid = true;
    irisDrop = 0.3;
    softIris = true;
    prewarm = false;
    cold = false;
    irisNasal = true;
    irisNasalNarrow = 0.7;
    blinkHandover = true;
    nasal = {};
    chainRuns = [];
    get chained() {
      return this.chainRuns.length > 0;
    }
    bodyHidden = false;
    headHidden = false;
    lastView = [1, 1, 0, 0, 1, 1];
    constructor(e5) {
      this.canvas = e5;
      let t4 = e5.getContext(`webgl2`, { premultipliedAlpha: true, alpha: true, antialias: true, preserveDrawingBuffer: true, stencil: true });
      if (!t4) throw Error(`this browser has no WebGL2`);
      this.gl = t4;
      let n4 = (e6, n5) => {
        let r6 = t4.createShader(e6);
        if (t4.shaderSource(r6, n5), t4.compileShader(r6), !t4.getShaderParameter(r6, t4.COMPILE_STATUS)) throw Error(t4.getShaderInfoLog(r6) || `shader`);
        return r6;
      }, r5 = t4.createProgram();
      t4.attachShader(r5, n4(t4.VERTEX_SHADER, wt)), t4.attachShader(r5, n4(t4.FRAGMENT_SHADER, Tt)), t4.bindAttribLocation(r5, 0, `aPos`), t4.bindAttribLocation(r5, 1, `aUv`), t4.linkProgram(r5), this.prog = r5, this.uView = t4.getUniformLocation(r5, `uView`), this.uAlpha = t4.getUniformLocation(r5, `uAlpha`), this.uTex = t4.getUniformLocation(r5, `uTex`), this.uCut = t4.getUniformLocation(r5, `uCut`), this.uMode = t4.getUniformLocation(r5, `uMode`), this.uMaskOff = t4.getUniformLocation(r5, `uMaskOff`), this.uMaskSel = t4.getUniformLocation(r5, `uMaskSel`), this.uSoft = t4.getUniformLocation(r5, `uSoft`), t4.useProgram(r5), t4.uniform1i(t4.getUniformLocation(r5, `uMask`), 1);
    }
    async load(e5, { png: t4 = false, pack: n4 = true, signal: r5, onImage: i6, keepMotion: a5 } = {}) {
      let { file: o5, base: s4, query: c4 } = $t(e5), l4 = await fetch(o5 + (c4 ? `?${c4}` : ``), { cache: `no-store`, signal: r5 });
      if (!l4.ok) throw Object.assign(/* @__PURE__ */ Error(l4.status === 404 ? `model not found` : `model.json ${l4.status}`), { status: l4.status });
      let u2 = await l4.text();
      if (u2.length > D.modelJson) throw O(`too-large`, `model.json is larger than ${D.modelJson} bytes`);
      let d4 = F(JSON.parse(u2)), f4 = d4.tex;
      if (!f4) {
        let e6 = JSON.stringify(d4.layers) + (l4.headers.get(`last-modified`) || ``), t5 = 0;
        for (let n5 = 0; n5 < e6.length; n5++) t5 = t5 * 31 + e6.charCodeAt(n5) | 0;
        f4 = (t5 >>> 0).toString(36);
      }
      let p4 = `?v=${f4}${c4 ? `&${c4}` : ``}`, h4 = d4.keyforms ? fetch(s4 + d4.keyforms + p4, { signal: r5 }).then(async (e6) => {
        let t5 = e6.ok ? await e6.text() : ``;
        return t5 && t5.length <= D.keyforms ? JSON.parse(t5) : void 0;
      }).catch(() => void 0) : void 0, g4 = t4 || !n4 ? null : await tn(en(e5, f4), r5), _4 = (e6) => r5 ? rn(s4 + e6 + p4, r5) : an(s4 + e6 + p4);
      await this.loadModel(d4, (e6) => {
        let t5 = g4?.get(e6);
        return t5 ? nn(t5) : _4(e6);
      }, { png: t4, keyforms: h4, signal: r5, onImage: i6, keepMotion: a5 });
    }
    async loadModel(e5, t4, { png: n4 = false, keyforms: r5, signal: i6, onImage: a5, keepMotion: o5 = false } = {}) {
      let s4 = F(e5), c4 = 0, l4 = 0, u2 = (e6) => (a5?.(++l4, c4), e6), [d4, f4] = await Promise.all([Promise.all(s4.layers.map(async (e6) => {
        let r6 = (r7) => (c4++, t4(e6.webp && !n4 ? r7.replace(/\.png$/, `.webp`) : r7).then(u2)), [i7, a6, o6, s5, l5] = await Promise.all([r6(e6.texture), Promise.all((e6.frames || []).map(r6)), e6.mask ? r6(e6.mask) : void 0, e6.talk ? r6(e6.talk) : void 0, e6.brow_tex ? r6(e6.brow_tex) : void 0]);
        return { main: i7, frames: a6, mask: o6, talk: s5, brows: l5 };
      })), r5]);
      if (i6?.aborted) throw i6.reason;
      let p4 = Math.min(D.texture, this.gl?.getParameter(this.gl.MAX_TEXTURE_SIZE) || D.texture), h4 = 0;
      for (let e6 of d4) for (let t5 of [e6.main, ...e6.frames, e6.mask, e6.talk, e6.brows]) {
        if (!t5) continue;
        let e7 = t5.naturalWidth || t5.width, n5 = t5.naturalHeight || t5.height;
        if (e7 > p4 || n5 > p4 || (h4 += e7 * n5) > D.texels) throw O(`too-large`, `this model's images are too large (${e7} x ${n5}: ${p4} px a side and ${D.texels} pixels in all at most)`);
      }
      this.install(s4, d4, f4, o5);
    }
    install(e5, t4, n4, r5 = false) {
      let i6 = this.gl, a5 = { ...this, drive: { ...this.drive }, sway: { ...this.sway }, chains: Object.fromEntries(Object.entries(this.chains).map(([e6, t5]) => [e6, t5.map((e7) => ({ ...e7 }))])) }, o5 = [];
      for (let e6 = 0; e6 < 8 && i6.getError(); e6++) ;
      try {
        this.build(e5, t4, n4, o5);
        for (let e6 = 0, t5; e6 < 8 && (t5 = i6.getError()); e6++) if (t5 === i6.OUT_OF_MEMORY) throw O(`too-large`, `the GPU ran out of memory for this model`);
      } catch (e6) {
        throw this.freeLayers(o5), Object.assign(this, a5), e6;
      }
      r5 && this.carryMotion(a5), this.freeLayers(a5.layers), this.freeMask();
    }
    carryMotion(e5) {
      for (let [t5, n5] of Object.entries(e5.chains)) this.chains[t5]?.forEach((e6, t6) => {
        n5[t6] && Object.assign(e6, n5[t6]);
      });
      let t4 = new Map(e5.chainRuns.map((e6) => [e6.def.id, e6]));
      for (let e6 of this.chainRuns) {
        let n5 = t4.get(e6.def.id);
        n5 && n5.p.length === e6.p.length && (e6.p.set(n5.p), e6.q.set(n5.q), e6.disp.set(n5.disp), e6.beta.set(n5.beta), e6.W = [...n5.W], e6.V = [...n5.V], e6.acc = [...n5.acc], e6.rho = n5.rho, e6.started = n5.started, e6.moving = n5.moving, e6.phase = n5.phase);
      }
      Object.assign(this, { lastHead: { ...e5.lastHead }, drive: { ...e5.drive }, body: { ...e5.body }, bust: { ...e5.bust }, fbm: { ...e5.fbm }, sway: { ...e5.sway }, crouch: e5.crouch, dip: e5.dip, expr: { ...e5.expr }, smileShown: e5.smileShown }), this.soft && e5.soft && this.soft.carry(e5.soft, this.time, Ae(this.tuning ?? {}).cheek);
      let n4 = this.soft?.hasCheeks ?? !!this.soft?.shifts.some((e6) => e6.kind === `cheek`), r5 = (e6) => !this.model?.expressions || this.model.expressions.some((t5) => t5.id === e6);
      this.reactFaces = n4 ? e5.reactFaces.filter((e6) => r5(e6.id)).map((e6) => ({ ...e6 })) : [], this.pressN = n4 ? e5.pressN : 0, this.runFace = n4 && e5.runFace !== null && this.model?.expressions?.some((t5) => t5.id === e5.runFace) ? e5.runFace : null, this.ownFace = n4 ? e5.ownFace : null, this.pv.roll = NaN;
    }
    build(e5, t4, n4, r5) {
      this.model = e5, this.cold = true;
      let i6 = e5.layers.filter((e6) => (e6.group === `hair_back` || e6.group === `hair_side` || e6.group === `hair_inner`) && !e6.rigid), a5 = e5.anchors;
      this.swayBottom = Math.min(a5.body && a5.hair_bottom_y != null ? a5.hair_bottom_y : a5.bottom_y, i6.length ? Math.max(...i6.map((e6) => e6.y + e6.h)) : a5.bottom_y);
      let o5 = e5.layers.findIndex((e6) => e6.id === `body`);
      this.bodyCover = o5 >= 0 && t4[o5]?.main ? cn(t4[o5].main, e5.layers[o5], e5.canvas, a5.face[2] - a5.face[0]) : void 0, this.hairHang = ln(e5, t4, a5.face[2] - a5.face[0]), this.chainRuns = (e5.rig?.chains || []).map(Zt);
      let s4 = e5.layers.find((e6) => e6.role === `mouth`);
      this.frameKind = (s4?.frames || [``, ``, ``]).map((e6, t5) => s4?.visemes?.[t5] || [`closed`, `half`, `open`][t5] || ``);
      let c4 = e5.anchors.jaw;
      this.frameJaw = this.frameKind.map((e6) => c4 && e6 !== `closed` && (e6 !== `half` || c4.open > 0) && c4[e6] || 0);
      let l4 = this.procJaw > 0 ? e5.rig?.jaw ?? this.procJaw : 0;
      if (c4 && l4 > 0 && !this.frameJaw.some((e6) => e6 > 0)) {
        let t5 = e5.anchors.face[3] - e5.anchors.face[1], n5 = { half: 0.45, open: 1, round: 0.7, wide: 0.35 };
        this.frameJaw = this.frameKind.map((e6) => l4 * t5 * (n5[e6] ?? 0));
      }
      this.vis = {}, this.frameKind.forEach((e6, t5) => {
        (e6 === `round` || e6 === `wide` || e6 === `shut`) && (this.vis[e6] = t5);
      });
      let u2 = e5.layers.findIndex((e6) => e6.group === `hair_front`), f4 = u2 >= 0 ? { img: t4[u2].main, def: e5.layers[u2] } : void 0;
      this.bangsDepth = f4?.def.depth ?? 0, e5.layers.forEach((e6, n5) => r5.push(this.buildLayer(e6, t4[n5].main, t4[n5].frames, t4[n5].mask, t4[n5].talk, t4[n5].brows, e6.id === `brows` || e6.role === `expr_brows` || e6.brow_tex ? f4 : void 0))), this.layers = r5, this.byId = new Map(this.layers.map((e6) => [e6.def.id, e6])), this.soft = this.buildSoft(e5), this.nasal = {};
      let p4 = e5.anchors.eyes;
      if (p4 && p4.length >= 2) {
        let n5 = p4.reduce((e6, t5) => e6 + (t5[0] + t5[2]) / 2, 0) / p4.length;
        e5.layers.forEach((r6, i7) => {
          let a6 = r6.role?.startsWith(`iris_`) ? r6.role.slice(5) : ``, o6 = r6.clip ? e5.layers.findIndex((e6) => e6.id === r6.clip) : -1, s5 = o6 >= 0 ? t4[o6].mask : void 0;
          if (!a6 || !r6.range || !s5 || this.nasal[a6]) return;
          let c5 = fn(t4[i7].main, r6, s5, e5.layers[o6], n5 > r6.x + r6.w / 2 ? 1 : -1);
          c5 && (this.nasal[a6] = c5);
        });
      }
      if (this.lidCurve && dn(e5)) for (let n5 of [`L`, `R`]) {
        let r6 = e5.layers.findIndex((e6) => e6.role === `lid_${n5}`), i7 = r6 >= 0 ? pn(t4[r6].main, e5.layers[r6]) : null;
        if (i7) {
          for (let e6 of this.layers) if (e6.def.role === `eye_${n5}` || e6.def.role === `iris_${n5}` || e6.def.role === `shine_${n5}`) {
            e6.pivY = new Float32Array(e6.rest.length / 2);
            for (let t5 = 0; t5 < e6.pivY.length; t5++) e6.pivY[t5] = i7(e6.rest[2 * t5]);
            e6.pivC = i7(e6.def.x + e6.def.w / 2);
          }
        }
      }
      this.tuning = l(e5), this.rig = { ...yt(), ...e5.rig || {}, hair: { ...yt().hair, ...e5.rig?.hair || {} }, body: { ...yt().body, ...e5.rig?.body || {} } }, this.expr = {}, this.resetMouth(), this.talkLeft = 0, this.fb = e5.anchors.body ? b(e5.anchors, e5.canvas) : null, this.cutBottom = !this.fb && e5.anchors.bottom_y >= e5.canvas[1] - 4, this.resetPhysics(), this.keys = [], this.kfPair = null, this.kfFile = void 0, this.kfBytes = void 0, n4 && Xt(n4) ? (this.kfFile = n4, this.prepareKeyforms(n4)) : n4 && console.warn(`LivLiv: keyforms.json is not one this player reads; the character plays on the rig alone`);
    }
    buildSoft(e5) {
      for (let e6 of this.layers) e6.inParts = void 0;
      this.reactIds = { key: [], ids: null }, this.runFace = null, this.ownFace = null, this.reactRandom = null;
      let t4 = (e6) => console.warn(`LivLiv: ${e6}`), n4 = fe(e5, t4);
      if (!n4.length) return null;
      let r5 = M(e5), i6 = ke(n4.map((e6) => ({ id: e6.id, field: De(e6), p: e6 })), e5.layers, r5, t4);
      if (!i6.length) return null;
      let a5 = e5.anchors, o5 = a5.eyes ?? [], s4 = o5.length >= 2 ? o5.reduce((e6, t5) => e6 + (t5[0] + t5[2]) / 2, 0) / o5.length : a5.face ? (a5.face[0] + a5.face[2]) / 2 : a5.head.cx, c4 = typeof this.partsSeed == `number` && Number.isFinite(this.partsSeed) ? this.partsSeed : null, l4 = new ht(i6.map((e6) => e6.p), a5.head.cx, this.time, c4 === null ? Fe() : Ie(c4), i6.map((e6) => e6.field), s4);
      this.reactRandom = c4 === null ? Fe() : Ie(c4 ^ pt);
      for (let e6 of this.layers) {
        let [t5, n5, i7, a6] = Oe(e6.def, r5), o6 = [];
        l4.runs.forEach((r6, s5) => {
          let c5 = r6.part.field, [l5, u3, d5, f4] = c5.box;
          if (l5 > i7 || d5 < t5 || u3 > a6 || f4 < n5 || r6.def.avoid.includes(e6.def.group)) return;
          let p4 = [], m4 = [];
          for (let t6 = 0; t6 < e6.rest.length / 2; t6++) {
            let n6 = e6.rest[2 * t6], i8 = e6.rest[2 * t6 + 1];
            if (n6 < l5 || n6 > d5 || i8 < u3 || i8 > f4) continue;
            let a7 = c5.at(n6, i8);
            a7 > 1e-3 && (p4.push(t6), _t(r6, n6, i8, a7, m4));
          }
          p4.length && o6.push({ k: s5, i: Int32Array.from(p4), d: Float32Array.from(m4) });
        }), o6.length && (e6.inParts = o6);
      }
      let u2 = /* @__PURE__ */ new Map(), d4 = /* @__PURE__ */ new Map();
      for (let e6 of this.layers) for (let t5 of e6.inParts ?? []) {
        if (l4.runs[t5.k].kind !== `cheek`) continue;
        let n5 = new Float32Array(e6.rest.length / 2);
        for (let e7 = 0; e7 < t5.i.length; e7++) n5[t5.i[e7]] = t5.d[4 * e7];
        u2.set(t5.k, Math.max(u2.get(t5.k) ?? 0, Je(e6.rest, e6.tri, n5))), d4.set(t5.k, Qe(e6.rest, e6.tri, n5, d4.get(t5.k)));
      }
      for (let [e6, t5] of u2) {
        let n5 = l4.runs[e6];
        n5.kind !== `ear` && (n5.cap = Ye(t5), n5.caps = Float64Array.from(d4.get(e6), Ye));
      }
      return l4;
    }
    get parts() {
      return (this.soft?.runs ?? []).map((e5) => ({ id: e5.part.id, kind: e5.part.kind }));
    }
    prepareKeyforms(e5) {
      let t4 = this.kfBytes ??= /* @__PURE__ */ new Map(), n4 = (e6) => {
        let n5 = t4.get(e6);
        if (!n5) {
          let r6 = atob(e6);
          n5 = new Uint8Array(r6.length);
          for (let e7 = 0; e7 < r6.length; e7++) n5[e7] = r6.charCodeAt(e7);
          t4.set(e6, n5);
        }
        return n5;
      }, r5 = { params: this.params, body: { ...this.body }, bust: { ...this.bust }, mouthW: this.mouthW, smile: this.smileShown, chains: Object.values(this.chains).map((e6) => e6.map((e7) => ({ ...e7 }))) }, i6 = this.rig.body, a5 = this.tuning.turn;
      e5.keys.forEach((t5, r6) => {
        let o5 = { ...e(), [t5.param]: t5.value };
        this.params = o5, this.body = { yaw: o5.bodyX + o5.angleX * i6.yaw * a5, roll: o5.bodyZ + o5.angleZ * this.rig.body.roll * a5 };
        for (let e6 of Object.values(this.chains)) for (let t6 of e6) Object.assign(t6, Z2());
        Object.assign(this.bust, { x: 0, y: 0, vx: 0, vy: 0 }), this.mouthW = [1, 0, 0], this.smileShown = 0, this.kfOff = true, this.deform(), this.kfOff = false;
        for (let i7 of this.layers) {
          let a6 = Object.hasOwn(t5.fields, i7.def.id) ? i7.def.id : i7.def.group === `head` ? `head` : i7.def.group.startsWith(`hair`) ? `hair` : i7.def.group === `body` && ((e6) => !!t5.fields[e6] || !!t5.same?.includes(e6))(`torso`) ? `torso` : i7.def.id, o6 = t5.fields[a6] ?? (t5.same?.includes(a6) ? t5.fields.head : void 0);
          if (i7.kf ||= [], !o6) {
            i7.kf[r6] = null;
            continue;
          }
          let s5 = n4(o6), c4 = new Int16Array(s5.buffer, s5.byteOffset, s5.byteLength >> 1), l4 = e5.mask?.[a6] ? n4(e5.mask[a6]) : void 0, u2 = new Float32Array(i7.rest.length);
          for (let t6 = 0; t6 < u2.length; t6 += 2) {
            let [n5, r7] = on(c4, e5, i7.rest[t6], i7.rest[t6 + 1]), a7 = l4 ? sn(l4, e5, i7.rest[t6], i7.rest[t6 + 1]) : 1;
            u2[t6] = (i7.rest[t6] + n5 - i7.out[t6]) * a7, u2[t6 + 1] = (i7.rest[t6 + 1] + r7 - i7.out[t6 + 1]) * a7;
          }
          i7.kf[r6] = u2;
        }
        let s4 = t5.param === `angleY`;
        this.keys.push({ param: t5.param, value: t5.value, scale: a5 * (s4 ? this.tuning.nod : 1) / (e5.turn * (s4 ? e5.nod : 1)) });
      }), this.params = r5.params, this.body = r5.body, Object.assign(this.bust, r5.bust), this.mouthW = r5.mouthW, this.smileShown = r5.smile, Object.values(this.chains).forEach((e6, t5) => e6.forEach((e7, n5) => Object.assign(e7, r5.chains[t5][n5]))), this.kfPair = e5.interp === `hermite` ? this.keys.map((e6) => this.keys.findIndex((t5) => t5.param === e6.param && e6.param !== `diag` && t5.value === -e6.value)) : null;
    }
    dispose() {
      this.anchorModel = null, this.freeLayers(this.layers), this.freeMask(), this.pickFb &&= (this.gl.deleteFramebuffer(this.pickFb), null), this.layers = [];
    }
    freeLayers(e5) {
      let t4 = this.gl;
      for (let n4 of e5) t4.deleteTexture(n4.tex), n4.frames.forEach((e6) => t4.deleteTexture(e6)), n4.mask && t4.deleteTexture(n4.mask), n4.talk && t4.deleteTexture(n4.talk), n4.browTex && t4.deleteTexture(n4.browTex), t4.deleteVertexArray(n4.vao), t4.deleteBuffer(n4.pos), t4.deleteBuffer(n4.uvs), t4.deleteBuffer(n4.tris);
    }
    freeMask() {
      let e5 = this.gl;
      this.maskFb && (e5.deleteFramebuffer(this.maskFb), e5.deleteTexture(this.maskTex), this.maskFb = this.maskTex = null, this.maskSize = [0, 0]);
    }
    texture(e5) {
      let t4 = this.gl, n4 = t4.createTexture();
      t4.bindTexture(t4.TEXTURE_2D, n4), t4.pixelStorei(t4.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
      try {
        t4.texImage2D(t4.TEXTURE_2D, 0, t4.RGBA, t4.RGBA, t4.UNSIGNED_BYTE, e5);
      } catch (e6) {
        throw t4.deleteTexture(n4), e6;
      }
      return t4.generateMipmap(t4.TEXTURE_2D), t4.texParameteri(t4.TEXTURE_2D, t4.TEXTURE_MIN_FILTER, t4.LINEAR_MIPMAP_LINEAR), t4.texParameteri(t4.TEXTURE_2D, t4.TEXTURE_MAG_FILTER, t4.LINEAR), t4.texParameteri(t4.TEXTURE_2D, t4.TEXTURE_WRAP_S, t4.CLAMP_TO_EDGE), t4.texParameteri(t4.TEXTURE_2D, t4.TEXTURE_WRAP_T, t4.CLAMP_TO_EDGE), n4;
    }
    buildLayer(e5, t4, n4, r5, i6, a5, o5) {
      let s4 = this.gl, c4 = this.model.anchors, l4 = this.model.layers.some((e6) => e6.id === `brows`), u2 = M(this.model), d4 = Math.floor(e5.x / u2), f4 = Math.floor(e5.y / u2), p4 = Math.ceil((e5.x + e5.w) / u2) - d4, m4 = Math.ceil((e5.y + e5.h) / u2) - f4, g4 = mn([t4, ...n4], p4, m4, (e5.x - d4 * u2) / u2, (e5.y - f4 * u2) / u2, e5.w / u2, e5.h / u2), _4 = new Int32Array((p4 + 1) * (m4 + 1)).fill(-1), v4 = [], y4 = [], b4 = [], x4 = (t5, n5) => {
        let r6 = n5 * (p4 + 1) + t5;
        if (_4[r6] < 0) {
          _4[r6] = v4.length / 2;
          let i7 = (d4 + t5) * u2, a6 = (f4 + n5) * u2;
          v4.push(i7, a6), y4.push((i7 - e5.x) / e5.w, (a6 - e5.y) / e5.h);
        }
        return _4[r6];
      };
      for (let e6 = 0; e6 < m4; e6++) for (let t5 = 0; t5 < p4; t5++) {
        if (!g4[e6 * p4 + t5]) continue;
        let n5 = x4(t5, e6), r6 = x4(t5 + 1, e6), i7 = x4(t5, e6 + 1), a6 = x4(t5 + 1, e6 + 1);
        b4.push(n5, r6, i7, r6, a6, i7);
      }
      let S4 = v4.length / 2, C4 = new Float32Array(v4), w4 = new Float32Array(S4), T4 = new Float32Array(S4), E5 = new Float32Array(S4), D5 = new Float32Array(S4), O5 = this.bodyCover && e5.group !== `head` && e5.group !== `body` ? new Float32Array(S4) : void 0, k5 = new Float32Array(S4), j3 = new Float32Array(S4), M3 = new Int8Array(S4).fill(-1), N3 = new Float32Array(S4), P3 = new Float32Array(S4).fill(1 / 0), F3 = new Float32Array(S4), I3 = this.neckFollow > 0 && e5.group === `body` ? new Float32Array(S4) : void 0, L4 = this.model.rig?.neck, R3 = L4 && L4.twist > 0 && e5.group === `body` ? new Float32Array(S4) : void 0, z3 = o5 && (e5.id === `brows` || e5.role === `expr_brows`) ? un(t4, e5, o5.img, o5.def, C4, u2) : void 0, B4 = o5 && a5 ? un(a5, e5, o5.img, o5.def, C4, u2) : void 0, V4 = z3 || B4 ? new Float32Array(5 * S4) : void 0, H4 = c4.face[2] - c4.face[0], U3 = c4.head, ee2 = c4.neck_y - 0.1 * U3.ry, te3 = Math.max(1, (c4.body && c4.hair_bottom_y != null ? c4.hair_bottom_y : c4.bottom_y) - ee2), W4 = c4.neck_y + Q2.top * U3.ry, ne3 = this.swayBottom - W4;
      for (let t5 = 0; t5 < S4; t5++) {
        let n5 = C4[2 * t5], r6 = C4[2 * t5 + 1], i7 = Math.hypot((n5 - U3.cx) / U3.rx, (r6 - U3.cy) / U3.ry);
        k5[t5] = e5.group === `head` ? e5.depth : e5.group === `hair_front` ? e5.depth * n(e5.fall_end ?? 1, e5.fall ?? 0.55, i7) : e5.depth * n(e5.fall_end ?? 1, e5.fall_end === void 0 ? 0.7 : e5.fall ?? 0.7, i7);
        let a6 = 1 - n(c4.neck_y + 0.05 * U3.ry, c4.neck_y + 1.1 * U3.ry, r6), s5 = Math.min(1, Math.max(0, (r6 - ee2) / te3)), d5 = n(0, 0.55, s5), f5 = n(0.25, 1, s5) ** 1.3, p5 = n(0.95, 0.7, i7) * (1 - n(c4.neck_y - 0.2 * U3.ry, c4.neck_y + 0.3 * U3.ry, r6)), m5 = n(c4.hair_root_y + 0.25 * U3.ry, U3.cy + 0.7 * U3.ry, r6);
        if (e5.group === `head` ? w4[t5] = 1 : e5.group === `body` ? w4[t5] = 0 : (w4[t5] = p5 + (1 - p5) * a6, T4[t5] = p5 * m5 + (1 - p5) * d5, E5[t5] = p5 * m5 * m5 + (1 - p5) * f5, N3[t5] = p5, e5.group === `hair_inner` && (w4[t5] *= 0.5, T4[t5] *= 0.35, E5[t5] *= 0.35), O5 && (O5[t5] = (1 - p5) * Gt(this.bodyCover, n5, r6) * n(c4.neck_y - 0.1 * U3.ry, c4.neck_y + 0.35 * U3.ry, r6)), D5[t5] = Ut(this.hairHang, Math.round(n5 / u2), Math.round(r6 / u2)) ? Bt(r6, W4, ne3, p5, Gt(this.bodyCover, n5, r6)) : 0), V4 && o5) {
          let e6 = 5 * t5;
          V4[e6] = o5.def.depth * n(1, o5.def.fall ?? 0.55, i7), V4[e6 + 1] = p5 + (1 - p5) * a6, V4[e6 + 2] = p5 * m5 + (1 - p5) * d5, V4[e6 + 3] = p5 * m5 * m5 + (1 - p5) * f5, V4[e6 + 4] = p5;
        }
        let h4 = e5.group === `hair_side` || e5.group === `hair_front`, g5 = this.chinFollow && e5.role === `mouth`;
        if ((e5.id === `face` || e5.role === `expr` || h4 || g5 || e5.role === `neck_shadow`) && c4.jaw && this.frameJaw.some((e6) => e6 > 0)) {
          let e6 = n(c4.jaw.top - 0.02 * U3.ry, c4.jaw.chin, r6) * (h4 ? 1 - n(c4.jaw.chin, c4.jaw.chin + 0.15 * U3.ry, r6) : 1), i8 = 1 - n(0.22 * H4, 0.5 * H4, Math.abs(n5 - U3.cx));
          F3[t5] = e6 * i8;
        }
        if (e5.role === `neck_shadow` && c4.jaw) {
          let e6 = 1 - n(c4.jaw.chin, c4.jaw.chin + kt * (c4.face[3] - c4.face[1]), r6);
          w4[t5] = e6, F3[t5] *= e6;
        }
        if (this.chinFollow && e5.group === `body` && c4.jaw) {
          let e6 = c4.face[3] - c4.face[1], i8 = (1 - n(c4.jaw.chin, c4.jaw.chin + this.chinNeck * e6, r6)) * (1 - n(this.chinNeckX[0] * H4, this.chinNeckX[1] * H4, Math.abs(n5 - U3.cx)));
          if (i8 > 0 && (w4[t5] = i8, this.frameJaw.some((e7) => e7 > 0))) {
            let e7 = n(c4.jaw.top - 0.02 * U3.ry, c4.jaw.chin, r6);
            F3[t5] = e7 * (1 - n(0.22 * H4, 0.5 * H4, Math.abs(n5 - U3.cx))) * i8;
          }
        }
        if (I3) {
          let e6 = c4.face[3] - c4.face[1];
          I3[t5] = Math.max(0, this.neckFollow * (1 - n(c4.neck_y, c4.neck_y + this.neckFollowY * e6, r6)) * (1 - n(this.neckFollowX[0] * H4, this.neckFollowX[1] * H4, Math.abs(n5 - U3.cx))) - w4[t5]);
        }
        if (R3 && L4) {
          let e6 = c4.face[3] - c4.face[1], i8 = c4.jaw?.chin ?? c4.neck_y;
          R3[t5] = Math.max(0, L4.twist * (1 - n(i8, i8 + (L4.reach ?? 0.45) * e6, r6)) * (1 - n(this.chinNeckX[0] * H4, this.chinNeckX[1] * H4, Math.abs(n5 - U3.cx))) - w4[t5]);
        }
        !c4.brows || e5.group !== `head` || (e5.role || ``).startsWith(`iris_`) || l4 && e5.id !== `brows` || c4.brows.forEach((e6, i8) => {
          let a7 = c4.brow_lines?.[i8];
          if (!e6 || !a7) return;
          let o6 = It(e6, a7, n5, r6);
          o6 > j3[t5] && (j3[t5] = o6, M3[t5] = i8, P3[t5] = a7.cap ? Nt(a7.x, a7.cap, n5) : 1 / 0);
        });
      }
      let re3 = e5.bones?.length ? this.skinOf(e5.bones, C4) : void 0;
      re3 && !e5.bones.every((e6) => this.chainRuns.find((t5) => t5.def.id === e6)?.def.reach !== void 0) && (T4.fill(0), E5.fill(0)), e5.rigid && (T4.fill(0), E5.fill(0));
      let ie3 = V4 && o5?.def.bones?.length ? this.skinOf(o5.def.bones, C4) : void 0;
      if (V4 && ie3) for (let e6 = 0; e6 < S4; e6++) V4[5 * e6 + 2] = 0, V4[5 * e6 + 3] = 0;
      let ae3 = s4.createVertexArray();
      s4.bindVertexArray(ae3);
      let oe2 = s4.createBuffer();
      s4.bindBuffer(s4.ARRAY_BUFFER, oe2), s4.bufferData(s4.ARRAY_BUFFER, C4, s4.DYNAMIC_DRAW), s4.enableVertexAttribArray(0), s4.vertexAttribPointer(0, 2, s4.FLOAT, false, 0, 0);
      let se2 = s4.createBuffer();
      s4.bindBuffer(s4.ARRAY_BUFFER, se2), s4.bufferData(s4.ARRAY_BUFFER, new Float32Array(y4), s4.STATIC_DRAW), s4.enableVertexAttribArray(1), s4.vertexAttribPointer(1, 2, s4.FLOAT, false, 0, 0);
      let ce2 = s4.createBuffer();
      s4.bindBuffer(s4.ELEMENT_ARRAY_BUFFER, ce2);
      let le2 = new Uint32Array(b4);
      s4.bufferData(s4.ELEMENT_ARRAY_BUFFER, le2, s4.STATIC_DRAW), s4.bindVertexArray(null);
      let G4 = [], K4 = (e6) => {
        let t5 = this.texture(e6);
        return G4.push(t5), t5;
      }, q4, ue2, de2, fe2, pe2;
      try {
        q4 = K4(t4), ue2 = n4.map(K4), de2 = r5 && K4(r5), fe2 = i6 && K4(i6), pe2 = a5 && K4(a5);
      } catch (e6) {
        throw G4.forEach((e7) => s4.deleteTexture(e7)), s4.deleteVertexArray(ae3), s4.deleteBuffer(oe2), s4.deleteBuffer(se2), s4.deleteBuffer(ce2), e6;
      }
      return { def: e5, tex: q4, frames: ue2, mask: de2, talk: fe2, browTex: pe2, vao: ae3, pos: oe2, uvs: se2, tris: ce2, count: b4.length, rest: C4, out: new Float32Array(C4.length), tri: le2, tw: t4.naturalWidth || t4.width, th: t4.naturalHeight || t4.height, wHead: w4, wPhys1: T4, wPhys2: E5, wSway: D5, wHold: O5, dep: k5, wBrow: j3, browSide: M3, browCap: P3, wFront: N3, wJaw: F3, wNeck: I3, wTwist: R3, fol: z3, folB: B4, alt: V4, outB: B4 ? new Float32Array(C4.length) : void 0, stencilRef: 0, soft: 0, maskCh: -1, skin: re3, altSkin: ie3 };
    }
    skinOf(e5, t4) {
      let n4 = e5.map((e6) => this.chainRuns.findIndex((t5) => t5.def.id === e6)).filter((e6) => e6 >= 0);
      if (!n4.length) return;
      let r5 = t4.length / 2, i6 = n4.length, a5 = { B: i6, c: new Int16Array(r5 * i6), seg: new Int16Array(r5 * i6), t: new Float32Array(r5 * i6), ux: new Float32Array(r5 * i6), uy: new Float32Array(r5 * i6), w: new Float32Array(r5 * i6), sum: new Float32Array(r5) };
      for (let e6 = 0; e6 < r5; e6++) {
        let r6 = t4[2 * e6], o5 = t4[2 * e6 + 1], s4 = 0;
        n4.forEach((t5, n5) => {
          let c5 = this.chainRuns[t5], l5 = c5.R, u2 = l5.length / 2, d4 = 1 / 0, f4 = 0, p4 = 0;
          for (let e7 = 0; e7 < u2 - 1; e7++) {
            let t6 = l5[2 * e7], n6 = l5[2 * e7 + 1], i7 = l5[2 * e7 + 2] - t6, a6 = l5[2 * e7 + 3] - n6, s5 = i7 * i7 + a6 * a6 || 1, c6 = ((r6 - t6) * i7 + (o5 - n6) * a6) / s5;
            e7 > 0 && (c6 = Math.max(0, c6)), e7 < u2 - 2 && (c6 = Math.min(1, c6));
            let m5 = t6 + i7 * c6, h5 = n6 + a6 * c6, g5 = Math.hypot(r6 - m5, o5 - h5);
            g5 < d4 && (d4 = g5, f4 = e7, p4 = c6);
          }
          let m4 = e6 * i6 + n5, h4 = f4, g4 = Math.min(1, p4), _4 = l5[2 * h4] + (l5[2 * h4 + 2] - l5[2 * h4]) * g4, v4 = l5[2 * h4 + 1] + (l5[2 * h4 + 3] - l5[2 * h4 + 1]) * g4, y4 = c5.def.sigma ?? 40;
          a5.c[m4] = t5, a5.seg[m4] = h4, a5.t[m4] = p4, a5.ux[m4] = r6 - _4, a5.uy[m4] = o5 - v4, a5.w[m4] = Math.exp(-((d4 / y4) ** 2)) + 1e-6, s4 += a5.w[m4];
        });
        let c4 = 1 / 0, l4 = 1 / 0;
        for (let t5 = 0; t5 < i6; t5++) {
          let n5 = this.chainRuns[a5.c[e6 * i6 + t5]];
          a5.w[e6 * i6 + t5] /= s4, n5.def.reach !== void 0 && (l4 = Math.min(l4, n5.def.reach)), c4 = Math.min(c4, Math.hypot(a5.ux[e6 * i6 + t5], a5.uy[e6 * i6 + t5]));
        }
        if (l4 < 1 / 0) {
          let t5 = 1 - n(l4, 1.6 * l4, c4);
          for (let n5 = 0; n5 < i6; n5++) a5.w[e6 * i6 + n5] *= t5;
        }
        for (let t5 = 0; t5 < i6; t5++) a5.sum[e6] += a5.w[e6 * i6 + t5];
      }
      return a5;
    }
    skinOffset(e5, t4, n4) {
      let r5 = 0, i6 = 0;
      if (e5.sum[t4] < 1e-4) n4[0] = 0, n4[1] = 0;
      else {
        for (let n5 = 0; n5 < e5.B; n5++) {
          let a5 = t4 * e5.B + n5, o5 = this.chainRuns[e5.c[a5]], s4 = e5.seg[a5];
          if (!o5.moving) continue;
          let c4 = Math.min(1, Math.max(0, e5.t[a5])), l4 = e5.t[a5] < 0 ? 0 : 1, u2 = (o5.disp[2 * s4] + (o5.disp[2 * s4 + 2] - o5.disp[2 * s4]) * c4) * l4, d4 = (o5.disp[2 * s4 + 1] + (o5.disp[2 * s4 + 3] - o5.disp[2 * s4 + 1]) * c4) * l4, f4 = (o5.beta[s4] + (o5.beta[s4 + 1] - o5.beta[s4]) * c4) * l4, p4 = Math.cos(f4), m4 = Math.sin(f4), h4 = e5.ux[a5], g4 = e5.uy[a5], _4 = u2 + h4 * p4 - g4 * m4 - h4, v4 = d4 + h4 * m4 + g4 * p4 - g4, y4 = Math.cos(o5.rho), b4 = Math.sin(o5.rho);
          r5 += e5.w[a5] * (_4 * y4 - v4 * b4), i6 += e5.w[a5] * (_4 * b4 + v4 * y4);
        }
        n4[0] = r5, n4[1] = i6;
      }
    }
    chainRoot(e5, t4, n4, r5) {
      let [i6, a5] = e5.points[0], o5 = this.model.anchors;
      if (e5.attach === `body`) {
        let e6 = [0, 0];
        this.bodyOffset(i6, a5, t4, e6), r5[0] = i6 + e6[0], r5[1] = a5 + e6[1], r5[2] = this.fb ? this.fbTurn(a5) : this.body.roll * Math.PI / 180 * n(o5.bottom_y, o5.neck_y, a5);
      } else {
        let o6 = [0, 0];
        this.headXform(i6, a5, e5.depth ?? 0, t4, o6), r5[0] = o6[0] + n4[0], r5[1] = o6[1] + n4[1], r5[2] = t4.angleZ * Math.PI / 180 * this.rig.roll * this.tuning.turn;
      }
    }
    exprAlpha(e5) {
      return n(0.3, 0.7, e5.param === `smile` || !e5.param ? this.exprOf(`smile`) : this.exprOf(e5.param));
    }
    exprOf(e5) {
      let t4 = e5 === `smile` ? this.smileShown : this.expr[e5] ?? 0;
      for (let n4 of this.reactFaces) n4.id === e5 && n4.shown > t4 && (t4 = n4.shown);
      return t4;
    }
    moodAlpha(e5) {
      let t4 = (e6) => {
        let t5 = 0;
        for (let [n4, r5] of Object.entries(e6 || {})) t5 += r5 * this.exprValue(n4);
        return Math.min(1, t5);
      };
      return (e5.show ? t4(e5.show) : 1) * (e5.hide ? 1 - t4(e5.hide) : 1);
    }
    shown(e5) {
      let t4 = e5.def, n4 = t4.role || ``;
      if (this.hidden.has(t4.id) || (t4.group === `body` ? this.bodyHidden : this.headHidden) || (t4.show || t4.hide) && this.moodAlpha(t4) <= 0.01) return false;
      if (n4 === `expr` || n4 === `expr_brows`) return this.exprAlpha(t4) > 0.01;
      if (n4.startsWith(`lid_`)) return 1 - n(0.05, 0.35, n4 === `lid_L` ? this.params.eyeLOpen : this.params.eyeROpen) > 0.01;
      if (n4 === `blush`) {
        let e6 = 0;
        for (let [n5, r5] of Object.entries(t4.blush || {})) e6 += r5 * this.exprValue(n5);
        return e6 > 0.01;
      }
      return true;
    }
    exprValue(e5) {
      return this.exprOf(e5);
    }
    stepChains(e5) {
      if (!this.chainRuns.length || e5 <= 0) return;
      let t4 = this.params, n4 = this.model.anchors, r5 = [0, 0];
      this.bodyOffset(n4.head.cx, n4.neck_y, t4, r5);
      let i6 = this.physicsScale * (this.tuning.hairBack ?? this.tuning.hair), a5 = [0, 0, 0];
      for (let n5 of this.chainRuns) {
        let o5 = n5.def, s4 = n5.R, c4 = n5.p, l4 = n5.q, u2 = s4.length / 2;
        this.chainRoot(o5, t4, r5, a5), n5.started ||= (n5.W = [a5[0], a5[1]], n5.V = [0, 0], n5.acc = [0, 0], true);
        let d4 = (a5[0] - n5.W[0]) / e5, f4 = (a5[1] - n5.W[1]) / e5, p4 = (d4 - n5.V[0]) / e5, m4 = (f4 - n5.V[1]) / e5;
        n5.W = [a5[0], a5[1]], n5.V = [d4, f4], n5.rho = a5[2];
        let h4 = Math.min(1, e5 * 30);
        n5.acc[0] += (p4 - n5.acc[0]) * h4, n5.acc[1] += (m4 - n5.acc[1]) * h4;
        let g4 = Math.cos(-n5.rho), _4 = Math.sin(-n5.rho), v4 = n5.acc[0] * g4 - n5.acc[1] * _4, y4 = n5.acc[0] * _4 + n5.acc[1] * g4, b4 = 0;
        for (let [e6, t5] of Object.entries(o5.bias || {})) b4 += t5 * this.exprValue(e6);
        let x4 = -n5.rho * o5.hang + b4 * Math.PI / 180, S4 = Math.cos(x4), C4 = Math.sin(x4), w4 = o5.freq ?? 0.5, T4 = 2 * Math.PI * w4 * this.time + n5.phase, E5 = o5.wind * i6 * this.rig.wind * (Math.sin(T4) + 0.4 * Math.sin(1.7 * T4 + 2 * n5.phase)), D5 = Math.max(0, 1 - o5.damp * e5);
        for (let t5 = 1; t5 < u2; t5++) {
          let r6 = n5.s[t5], a6 = o5.k[0] + (o5.k[1] - o5.k[0]) * r6, u3 = s4[2 * t5] - s4[0], d5 = s4[2 * t5 + 1] - s4[1], f5 = s4[0] + u3 * S4 - d5 * C4 + E5 * r6, p5 = s4[1] + u3 * C4 + d5 * S4, m5 = a6 * (f5 - c4[2 * t5]) - o5.drive * i6 * v4, h5 = a6 * (p5 - c4[2 * t5 + 1]) - o5.drive * i6 * y4, g5 = c4[2 * t5] + (c4[2 * t5] - l4[2 * t5]) * D5 + m5 * e5 * e5, _5 = c4[2 * t5 + 1] + (c4[2 * t5 + 1] - l4[2 * t5 + 1]) * D5 + h5 * e5 * e5;
          l4[2 * t5] = c4[2 * t5], l4[2 * t5 + 1] = c4[2 * t5 + 1], c4[2 * t5] = g5, c4[2 * t5 + 1] = _5;
        }
        let O5 = o5.limit ?? 1 / 0;
        for (let e6 = 1; e6 < u2; e6++) {
          let t5 = c4[2 * e6] - c4[2 * e6 - 2], r6 = c4[2 * e6 + 1] - c4[2 * e6 - 1], i7 = Math.hypot(t5, r6) || 1;
          c4[2 * e6] = c4[2 * e6 - 2] + t5 / i7 * n5.len[e6], c4[2 * e6 + 1] = c4[2 * e6 - 1] + r6 / i7 * n5.len[e6];
          let a6 = c4[2 * e6] - s4[2 * e6], o6 = c4[2 * e6 + 1] - s4[2 * e6 + 1], l5 = Math.hypot(a6, o6);
          l5 > O5 && (c4[2 * e6] = s4[2 * e6] + a6 * O5 / l5, c4[2 * e6 + 1] = s4[2 * e6 + 1] + o6 * O5 / l5);
        }
        let k5 = 0;
        for (let e6 = 0; e6 < u2; e6++) n5.disp[2 * e6] = c4[2 * e6] - s4[2 * e6], n5.disp[2 * e6 + 1] = c4[2 * e6 + 1] - s4[2 * e6 + 1], k5 = Math.max(k5, Math.abs(n5.disp[2 * e6]), Math.abs(n5.disp[2 * e6 + 1]));
        n5.moving = k5 > 1e-3;
        let A4 = [];
        for (let e6 = 0; e6 < u2 - 1; e6++) {
          let t5 = s4[2 * e6 + 2] - s4[2 * e6], n6 = s4[2 * e6 + 3] - s4[2 * e6 + 1], r6 = c4[2 * e6 + 2] - c4[2 * e6], i7 = c4[2 * e6 + 3] - c4[2 * e6 + 1];
          A4.push(Math.atan2(t5 * i7 - n6 * r6, t5 * r6 + n6 * i7));
        }
        n5.beta[0] = 0;
        for (let e6 = 1; e6 < u2 - 1; e6++) n5.beta[e6] = 0.5 * (A4[e6 - 1] + A4[e6]);
        n5.beta[u2 - 1] = A4[u2 - 2];
      }
    }
    hxC = { ax: NaN, ay: NaN, az: NaN, t: NaN, n: NaN, ry: NaN, rp: NaN, rr: NaN, pe: NaN, cy: 1, sy: 0, cp: 1, sp: 0, cr: 1, sr: 0 };
    headTrig(e5) {
      let t4 = this.hxC, n4 = this.rig, r5 = this.tuning.turn, i6 = this.tuning.nod ?? 1, a5 = n4.pitch_ease ?? 0.25;
      if (t4.ax !== e5.angleX || t4.ay !== e5.angleY || t4.az !== e5.angleZ || t4.t !== r5 || t4.n !== i6 || t4.ry !== n4.yaw || t4.rp !== n4.pitch || t4.rr !== n4.roll || t4.pe !== a5) {
        let o5 = e5.angleY / 30, s4 = e5.angleX / 30 * n4.yaw * r5, c4 = o5 * (1 - a5 * o5 * o5) * n4.pitch * r5 * i6, l4 = e5.angleZ * Math.PI / 180 * n4.roll * r5;
        Object.assign(t4, { ax: e5.angleX, ay: e5.angleY, az: e5.angleZ, t: r5, n: i6, ry: n4.yaw, rp: n4.pitch, rr: n4.roll, pe: a5, cy: Math.cos(s4), sy: Math.sin(s4), cp: Math.cos(c4), sp: Math.sin(c4), cr: Math.cos(l4), sr: Math.sin(l4) });
      }
      return t4;
    }
    headXform(e5, t4, n4, r5, i6) {
      let a5 = this.model.anchors.head, o5 = (e5 - a5.cx) / a5.rx, s4 = (t4 - a5.cy) / a5.ry, c4 = this.rig, l4 = c4.bulge_shape ?? 1, u2 = c4.bulge_extent, d4 = u2 ? u2[0] : 1;
      if (u2 && u2.length > 3 && s4 > 0) {
        let e6 = Math.min(1, s4 / (u2[2] * (u2[4] ?? 1)));
        d4 += (u2[3] - u2[0]) * e6 * e6 * (3 - 2 * e6);
      }
      let f4 = u2 ? o5 / d4 : o5, p4 = u2 ? s4 / (s4 < 0 ? u2[1] : u2[2]) : s4, m4 = c4.bulge * Math.max(0, l4 === 1 ? 1 - f4 * f4 - p4 * p4 : 1 - (f4 * f4 + p4 * p4) ** +l4) + n4, { cy: h4, sy: g4, cp: _4, sp: v4, cr: y4, sr: b4 } = this.headTrig(r5), x4 = o5 * h4 + m4 * g4, S4 = -o5 * g4 + m4 * h4, C4 = s4 * _4 - S4 * v4, w4 = c4.drift;
      x4 += (w4 ? w4[0] : 0.12) * g4, C4 -= (w4 ? w4[1] : 0.08) * v4;
      let T4 = a5.cx + x4 * a5.rx, E5 = a5.cy + C4 * a5.ry, D5 = a5.cx, O5 = this.model.anchors.neck_y, k5 = T4 - D5, A4 = E5 - O5;
      T4 = D5 + k5 * y4 - A4 * b4, E5 = O5 + k5 * b4 + A4 * y4, i6[0] = T4, i6[1] = E5;
    }
    bodyOffset(e5, t4, n4, r5, i6 = true) {
      if (this.fb) {
        this.fullBodyOffset(e5, t4, n4, r5, i6);
        return;
      }
      let a5 = this.model.anchors, o5 = a5.head, s4 = this.rig.body, c4 = n(a5.bottom_y, a5.neck_y, t4), l4 = a5.face[2] - a5.face[0], u2 = n4.breath * this.tuning.breath * this.rig.breath * s4.breath, d4 = (e5 - o5.cx) * 0.01 * u2 * c4, f4 = -u2 * 0.024 * o5.ry * c4 ** 1.3, p4 = this.body.yaw / 30, m4 = 1.4 * l4, h4 = Math.max(-1.6, Math.min(1.6, (e5 - o5.cx) / m4));
      d4 += p4 * m4 * 0.16 * c4 ** 1.2 * (1 - 0.18 * h4 * h4) + p4 * (e5 - o5.cx) * -0.04 * Math.sign(h4) * c4;
      let g4 = this.body.roll * Math.PI / 180 * c4;
      if (g4 !== 0) {
        let n5 = o5.cx, r6 = a5.bottom_y + 0.4 * (a5.bottom_y - a5.neck_y), i7 = e5 - n5, s5 = t4 - r6, c5 = Math.cos(g4), l5 = Math.sin(g4);
        d4 += i7 * (c5 - 1) - s5 * l5, f4 += i7 * l5 + s5 * (c5 - 1);
      }
      let _4 = a5.chest;
      if (_4 && i6) {
        let n5 = (e5 - _4.cx) / _4.rx, r6 = (t4 - _4.cy) / _4.ry, i7 = Math.sqrt(n5 * n5 + r6 * r6), a6 = 1 - n(0.2, 1.15, i7);
        a6 > 0 && (f4 -= u2 * 0.012 * o5.ry * a6 * (0.4 + s4.bust), d4 += this.bust.x * a6, f4 += this.bust.y * a6);
      }
      r5[0] = d4, r5[1] = f4;
    }
    upperOffset(e5, t4, n4, r5, i6, a5, o5, s4 = this.fbPose()) {
      let c4 = this.model.anchors, l4 = c4.head, u2 = this.rig.body, d4 = this.fb, f4 = i6.breath * this.tuning.breath * this.rig.breath * u2.breath, p4 = (e5 - l4.cx) * 0.01 * f4 * n4, m4 = -f4 * 0.024 * l4.ry * n4 ** 1.3, h4 = this.body.yaw / 30 * a2, g4 = 1.4 * d4.fw, _4 = Math.max(-1.6, Math.min(1.6, (e5 - l4.cx) / g4));
      if (p4 += h4 * g4 * 0.16 * n4 ** 1.2 * (1 - 0.18 * _4 * _4) + h4 * (e5 - l4.cx) * -0.04 * Math.sign(_4) * n4, s4.aw !== 0 && r5 > 0) {
        let n5 = e5 - d4.hx, i7 = t4 - d4.hy;
        p4 += (n5 * (s4.cw - 1) - i7 * s4.sw) * r5, m4 += (n5 * s4.sw + i7 * (s4.cw - 1)) * r5;
      }
      let v4 = c4.chest;
      if (v4 && o5) {
        let n5 = (e5 - v4.cx) / v4.rx, r6 = (t4 - v4.cy) / v4.ry, i7 = Math.sqrt(n5 * n5 + r6 * r6), a6 = 1 - n(0.2, 1.15, i7);
        a6 > 0 && (m4 -= f4 * 0.012 * l4.ry * a6 * (0.4 + u2.bust), p4 += this.bust.x * a6, m4 += this.bust.y * a6);
      }
      a5[0] = p4, a5[1] = m4;
    }
    fbWaist(e5) {
      let t4 = this.fb;
      return n(t4.hy + o2 * t4.fw, t4.hy - o2 * t4.fw, e5);
    }
    fbAnkle(e5) {
      let n4 = this.fb;
      return n(n4.ankleY - s2[0] * n4.fw, n4.ankleY - s2[1] * n4.fw, e5);
    }
    fbTurn(e5) {
      let t4 = this.fbPose();
      return t4.aw * this.fbWaist(e5) + t4.aa * this.fbAnkle(e5);
    }
    fbPose() {
      let e5 = this.pv, t4 = this.fbm;
      if (e5.roll === this.body.roll && e5.cr === this.crouch && e5.dp === this.dip && e5.mx === this.move.x && e5.hs === t4.hs && e5.tilt === t4.tilt) return e5;
      let n4 = this.fb, r5 = this.model.anchors, a5 = this.body.roll * a2 * Math.PI / 180, o5 = 3 * Math.PI / 180, s4 = o5 * Math.tanh(Math.atan2(this.move.x * n4.uw, Math.max(1, n4.ankleY - r5.neck_y)) / o5), c4 = a5 * (1 - i2) - h * t4.tilt, l4 = a5 * i2 + s4;
      return e5.roll = this.body.roll, e5.cr = this.crouch, e5.dp = this.dip, e5.mx = this.move.x, e5.hs = t4.hs, e5.tilt = t4.tilt, e5.aw = c4, e5.cw = Math.cos(c4), e5.sw = Math.sin(c4), e5.aa = l4, e5.ca = Math.cos(l4), e5.sa = Math.sin(l4), e5.x = t4.hs, e5.y = -this.crouch * n4.uh, e5.dip = -this.dip * n4.uh, e5;
    }
    fullBodyOffset(e5, n4, r5, i6, a5) {
      let o5 = this.fb, s4 = this.model.anchors, c4 = n(o5.hy, s4.neck_y, n4), l4 = this.fbWaist(n4), u2 = this.fbPose();
      if (this.upperOffset(e5, n4, c4, l4, r5, i6, a5, u2), u2.x !== 0 || u2.y !== 0) {
        let e6 = Math.min(1, Math.max(0, (o5.ankleY - n4) / (o5.ankleY - o5.hy)));
        i6[0] += u2.x * e6, i6[1] += u2.y * e6;
      }
      if (u2.dip !== 0 && (i6[1] += u2.dip * l4), this.fbParts && this.partsOffset(e5, n4, i6), u2.aa !== 0) {
        let r6 = this.fbAnkle(n4);
        if (r6 > 0) {
          let a6 = e5 + i6[0] - o5.ax, s5 = n4 + i6[1] - o5.ay, c5 = o5.ankleY - s2[1] * o5.fw, l5 = Math.min(1, Math.max(0, (c5 - n4) / Math.max(1, c5 - o5.hy)));
          i6[0] += (a6 * (u2.ca - 1) - s5 * u2.sa) * r6, i6[1] += (a6 * u2.sa * l5 + s5 * (u2.ca - 1)) * r6;
        }
      }
    }
    partsOffset(e5, t4, n4) {
      let r5 = this.fb, i6 = this.fbm, a5 = this.model.anchors.body, o5 = r5.fw;
      if (i6.tilt !== 0) {
        let a6 = Math.min(1, Math.max(0, (r5.ankleY - t4) / Math.max(1, r5.ankleY - r5.hy))), s5 = t4 < r5.hy ? n(r5.hy - 1.3 * o5, r5.hy - 0.2 * o5, t4) : a6;
        n4[1] += i6.tanTilt * (e5 - r5.hx) * s5;
      }
      let s4 = r5.hy - 0.4 * o5;
      if (a5.hem_y != null && t4 > s4) {
        let c4 = a5.hem_y, l4 = t4 <= c4 ? Math.min(1, Math.max(0, (t4 - s4) / Math.max(1, c4 - s4))) ** 1.6 : 1 - n(c4, c4 + 0.45 * o5, t4);
        if (l4 > 0) {
          let t5 = a5.hem_x ? (a5.hem_x[0] + a5.hem_x[1]) / 2 : r5.hx;
          n4[0] += (i6.hem + (e5 - t5) * 0.012 * i6.breath) * l4;
        }
      }
    }
    stepFb(t4) {
      let i6 = this.fb, a5 = this.fbm, o5 = this.time, d4 = this.model.anchors, f4 = i6.fw, m4 = this.physicsScale, h4 = this.fbPose(), v4 = this.body.yaw / 30 * a2 * 1.4 * f4 * 0.16, y4 = Math.sin(h4.aw) * (i6.hy - d4.neck_y), b4 = d * f4 * (Math.sin(o5 * 2 * Math.PI / 8.6) * 0.75 + Math.sin(o5 * 2 * Math.PI / 3.9 + 1.1) * 0.25), S4 = m4 * (l2 * v4 - u * y4 + this.fbIdle * b4);
      if (a5.hv += (-9 * (a5.hs - S4) - f * a5.hv) * t4, a5.hs += a5.hv * t4, a5.tilt = -m * Math.max(-1.2, Math.min(1.2, a5.hs / (p * f4))), a5.tanTilt = Math.tan(a5.tilt), this.model.anchors.body.hem_y == null) return;
      a5.breath = Math.sin(o5 * 1.7) * m4;
      let C4 = -m4 * g * (a5.hs + (i6.ankleY - i6.hy) * Math.sin(h4.aa) * 0.6), w4 = m4 * v * f4 * (Math.sin(o5 * 1.3) + 0.5 * Math.sin(o5 * 2.9 + 0.6));
      a5.hemV += (-16 * (a5.hem - C4 - w4) - _ * a5.hemV) * t4, a5.hem = Math.max(-y * f4, Math.min(y * f4, a5.hem + a5.hemV * t4));
    }
    stepBody(e5) {
      let t4 = this.params, n4 = this.rig.body, r5 = this.tuning.turn, i6 = t4.bodyX + t4.angleX * n4.yaw * r5, a5 = t4.bodyZ + t4.angleZ * n4.roll * r5, o5 = Math.min(1, e5 * 5);
      this.body.yaw += (i6 - this.body.yaw) * o5, this.body.roll += (a5 - this.body.roll) * o5;
      let s4 = this.model.anchors.chest;
      if (!s4 || n4.bust <= 0) {
        this.bust.x = this.bust.y = 0;
        return;
      }
      let c4 = [0, 0];
      this.bodyOffset(s4.cx, s4.cy, t4, c4, false);
      let l4 = 1 / Math.max(e5, 1e-4), u2 = (c4[0] - this.bust.px) * l4, d4 = (c4[1] - this.bust.py) * l4;
      this.bust.px = c4[0], this.bust.py = c4[1];
      let f4 = n4.bust * this.physicsScale;
      this.bust.vx += (-70 * this.bust.x - 7 * this.bust.vx - u2 * 3.2 * f4) * e5, this.bust.vy += (-70 * this.bust.y - 7 * this.bust.vy - d4 * 4.2 * f4) * e5, this.bust.x += this.bust.vx * e5, this.bust.y += this.bust.vy * e5;
      let p4 = 0.035 * this.model.anchors.head.ry * (0.5 + f4);
      this.bust.x = Math.max(-p4, Math.min(p4, this.bust.x)), this.bust.y = Math.max(-p4, Math.min(p4, this.bust.y));
    }
    setMove(e5, t4, n4, r5, i6) {
      this.move.x = e5, this.move.s = t4, this.fb ? (this.move.y = Math.max(0, r5), this.crouch = Math.min(0, r5) + Math.max(-c2, Math.min(0, i6)), this.dip = Math.min(0, n4)) : (this.move.y = n4 + r5 + i6, this.crouch = 0, this.dip = 0);
    }
    resetMouth() {
      this.mouthFrame = 0, this.mouthAmp = 0, this.mouthShape = ``, this.mouthHeld = 1, this.mouthW = this.frameKind.map((e5, t4) => +(t4 === 0));
    }
    stepMouth(e5) {
      let t4 = Math.min(1, Math.max(0, this.params.mouthOpen)), n4 = Math.min(1, Math.max(-1, this.params.vowel || 0)), [r5, i6] = Et, a5 = Dt;
      this.mouthHeld += e5;
      let o5 = this.mouthAmp;
      o5 === 0 && t4 > r5 + a5 ? o5 = t4 > i6 + a5 ? 2 : 1 : o5 === 1 && (t4 < r5 - a5 || t4 > i6 + a5) ? o5 = t4 < r5 - a5 ? 0 : 2 : o5 === 2 && t4 < i6 - a5 && (o5 = t4 < r5 - a5 ? 0 : 1);
      let s4 = this.mouthShape;
      (!s4 || (s4 === `round` ? n4 > -0.35 : n4 < jt)) && (s4 = n4 < -0.65 ? `round` : n4 > At ? `wide` : ``);
      let c4 = o5 > 0 && s4 && this.vis[s4] !== void 0 ? this.vis[s4] : o5;
      c4 === 0 && this.talkLeft > 0 && this.vis.shut !== void 0 && (c4 = this.vis.shut), c4 === this.mouthFrame ? (this.mouthAmp = o5, this.mouthShape = s4) : this.mouthHeld >= Ot && (this.mouthFrame = c4, this.mouthAmp = o5, this.mouthShape = s4, this.mouthHeld = 0);
      let l4 = this.mouthFrame;
      this.talkLeft = l4 > 0 && l4 !== this.vis.shut ? Mt : Math.max(0, this.talkLeft - e5);
      let u2 = Math.min(1, e5 * 28);
      for (let e6 = 0; e6 < this.mouthW.length; e6++) this.mouthW[e6] += (+(e6 === l4) - this.mouthW[e6]) * u2;
    }
    frameEase(e5, t4) {
      let [n4, r5] = Et, i6 = this.frameKind[e5];
      return i6 === `half` ? n(n4, r5, t4) : n(i6 === `open` ? r5 : n4, 1, t4);
    }
    stepSway(e5) {
      let t4 = this.params, n4 = this.model.anchors, r5 = this.physicsScale * (this.tuning.hairBack ?? this.tuning.hair) * (this.tuning.hairSway ?? 1), i6 = [0, 0], a5 = [0, 0];
      this.headXform(n4.head.cx, n4.hair_root_y, 0, t4, i6), this.bodyOffset(n4.head.cx, n4.neck_y, t4, a5), zt(this.sway, 0.5 * i6[0] + 0.5 * (n4.head.cx + a5[0]), e5, r5, n4.face[2] - n4.face[0]);
    }
    stepPhysics(e5) {
      let t4 = this.params, n4 = this.model.anchors, r5 = [0, 0];
      this.headXform(n4.head.cx, n4.hair_root_y, 0, t4, r5);
      let i6 = 1 / Math.max(e5, 1e-4), a5 = (r5[0] - this.lastHead.x) * i6, o5 = (r5[1] - this.lastHead.y) * i6;
      this.lastHead = { x: r5[0], y: r5[1], roll: t4.angleZ };
      let s4 = this.rig.hair_drive, c4 = this.drive;
      if (s4) {
        let r6 = [0, 0];
        this.headXform(n4.head.cx, n4.head.cy, 0, t4, r6), c4.started || Object.assign(c4, { x: r6[0], y: r6[1], vx: 0, vy: 0, ax: 0, ay: 0, started: true });
        let a6 = Math.min(1, e5 * 25), o6 = c4.vx + ((r6[0] - c4.x) * i6 - c4.vx) * a6, s5 = c4.vy + ((r6[1] - c4.y) * i6 - c4.vy) * a6;
        c4.ax += ((o6 - c4.vx) * i6 - c4.ax) * a6, c4.ay += ((s5 - c4.vy) * i6 - c4.ay) * a6, Object.assign(c4, { x: r6[0], y: r6[1], vx: o6, vy: s5 });
      }
      let l4 = this.rig, u2 = { front: l4.hair.front, back: l4.hair.back, side: l4.hair.side }, d4 = n4.head.ry * l4.hair_limit;
      for (let n5 of l4.hair.side ? [`front`, `back`, `side`] : [`front`, `back`]) {
        let [r6, i7, f4, p4, m4] = u2[n5], [h4, g4] = this.chains[n5], _4 = this.physicsScale * ((n5 === `back` ? this.tuning.hairBack : this.tuning.hairFront) ?? this.tuning.hair), v4 = n5 === `side` ? Math.sin(this.time * 1.5 + 0.7) * 1.2 * _4 * l4.wind : Math.sin(this.time * (n5 === `front` ? 1.9 : 1.15)) * (n5 === `front` ? 0.6 : 1.8) * _4 * l4.wind, y4 = -t4.angleZ * 0.2 * _4, b4 = -r6 * (h4.x - v4 - y4) - i7 * h4.vx - a5 * f4 * r6 * 0.06 * _4, x4 = -r6 * h4.y - i7 * h4.vy - o5 * f4 * r6 * 0.04 * _4;
        if (s4) {
          let e6 = (n5 === `front` ? s4[0] : n5 === `back` ? s4[1] : s4[2] ?? s4[0]) * _4;
          b4 -= c4.ax * e6, x4 -= c4.ay * e6;
        }
        h4.vx += b4 * e5, h4.vy += x4 * e5, h4.x += h4.vx * e5, h4.y += h4.vy * e5;
        let S4 = -p4 * (g4.x - h4.x * 1.6) - m4 * g4.vx, C4 = -p4 * (g4.y - h4.y * 1.4) - m4 * g4.vy;
        g4.vx += S4 * e5, g4.vy += C4 * e5, g4.x += g4.vx * e5, g4.y += g4.vy * e5;
        for (let e6 of [h4, g4]) e6.x = Math.max(-d4, Math.min(d4, e6.x)), e6.y = Math.max(-d4 * 0.6, Math.min(d4 * 0.6, e6.y));
      }
      this.stepSway(e5);
    }
    update(e5, t4 = true) {
      if (!this.model) return;
      this.time += e5;
      let n4 = this.params;
      this.smileShown += (n4.smile - this.smileShown) * Math.min(1, e5 * 7), this.stepMouth(e5);
      for (let e6 of [`angleX`, `angleY`, `angleZ`]) n4[e6] = Math.max(t[e6][0], Math.min(t[e6][1], n4[e6]));
      let r5 = Math.max(1, Math.ceil(e5 / (1 / 120)));
      this.fbParts = false;
      let i6 = this.soft, a5 = i6 ? Ae(this.tuning) : null, o5 = i6 && je(a5) ? i6 : null;
      i6 && e5 > 0 && i6.frame(this.time, a5.ear), i6 && !o5 && i6.reset();
      for (let t5 = 0; t5 < r5; t5++) {
        let n5 = e5 / r5, i7 = this.time - e5 + (t5 + 1) * n5;
        this.stepBody(n5), this.stepPhysics(n5), this.stepChains(n5), o5?.turns.length && this.stepSoft(n5, i7, a5.ear), this.fb && this.stepFb(n5), o5?.shifts.length && this.stepShift(n5, i7, a5.cheek, a5.mass);
      }
      (i6?.hasCheeks || this.reactFaces.length) && this.stepReaction(e5, a5?.cheek ?? 0), t4 && this.deform(a5);
    }
    deform(e5) {
      let t4 = this.params, n4 = this.model.anchors;
      this.fbParts = false;
      let r5 = [0, 0];
      this.bodyOffset(n4.head.cx, n4.neck_y, t4, r5);
      let i6 = [0, 0], a5 = [0, 0], [o5, s4] = Lt(n4, n4.head.ry * this.rig.brow), c4 = (e6) => e6 > 0 ? Math.min(1, e6) * o5 : Math.max(-1, e6) * s4, l4 = [c4(t4.browLY), c4(t4.browRY)], u2 = Math.min(1, Math.max(0, t4.mouthOpen)), d4 = 0;
      this.mouthW.forEach((e6, t5) => {
        e6 > 0 && this.frameJaw[t5] > 0 && (d4 += e6 * this.frameJaw[t5] * (this.frameKind[t5] === `half` ? 0.6 + 0.4 * this.frameEase(t5, u2) : 0.75 + 0.25 * this.frameEase(t5, u2)));
      });
      let f4 = [0, 0], p4 = this.kfOff ? 0 : this.sway.x, m4 = !!this.rig.hair.side, h4 = (e6, o6, s5, c5, l5, u3, d5) => {
        s5 < 1 ? this.bodyOffset(e6, o6, t4, a5) : (a5[0] = 0, a5[1] = 0);
        let p5 = e6 + a5[0], h5 = o6 + a5[1];
        if (s5 > 0 && (this.headXform(e6, o6, c5, t4, i6), p5 = p5 * (1 - s5) + (i6[0] + r5[0]) * s5, h5 = h5 * (1 - s5) + (i6[1] + r5[1]) * s5), (l5 > 0 || u3 > 0) && m4) {
          let t5 = this.chains.back, r6 = this.chains.front, i7 = this.chains.side, a6 = n(qt[0], qt[1], Math.abs(e6 - n4.head.cx) / n4.head.rx), o7 = d5 * (1 - a6), s6 = d5 * a6, c6 = r6[0].x * o7 + i7[0].x * s6 + t5[0].x * (1 - d5), f5 = r6[0].y * o7 + i7[0].y * s6 + t5[0].y * (1 - d5), m5 = r6[1].x * o7 + i7[1].x * s6 + t5[1].x * (1 - d5), g5 = r6[1].y * o7 + i7[1].y * s6 + t5[1].y * (1 - d5);
          p5 += c6 * l5 + m5 * u3, h5 += f5 * l5 + g5 * u3;
        } else if (l5 > 0 || u3 > 0) {
          let e7 = this.chains.back, t5 = this.chains.front, n5 = t5[0].x * d5 + e7[0].x * (1 - d5), r6 = t5[0].y * d5 + e7[0].y * (1 - d5), i7 = t5[1].x * d5 + e7[1].x * (1 - d5), a6 = t5[1].y * d5 + e7[1].y * (1 - d5);
          p5 += n5 * l5 + i7 * u3, h5 += r6 * l5 + a6 * u3;
        }
        f4[0] = p5, f4[1] = h5;
      }, g4 = [0, 0], _4 = this.kfOff ? [] : this.keyWeights ?? this.keys.map((e6) => e6.param === `diag` ? 0 : Math.min(2, Math.max(0, t4[e6.param] * e6.scale / e6.value)));
      if (this.kfPair && !this.kfOff && !this.keyWeights) {
        let e6 = _4.slice();
        for (let t5 = 0; t5 < e6.length; t5++) {
          let n5 = this.kfPair[t5];
          if (n5 < 0 || e6[t5] <= 0 || e6[t5] >= 1) continue;
          let r6 = e6[t5], i7 = r6 * r6 * r6 - 2 * r6 * r6 + r6;
          _4[t5] = 3 * r6 * r6 - 2 * r6 * r6 * r6 + 0.5 * i7 + r6 * r6 * r6 - r6 * r6, _4[n5] -= 0.5 * i7;
        }
      }
      let v4 = t4.angleZ * Math.PI / 180 * this.rig.roll * this.tuning.turn, y4 = this.tuning.gaze, b4 = typeof y4 == `number` && y4 >= 0 && y4 < 1 ? y4 : 1, x4 = 0;
      if (this.rig.neck) {
        let e6 = n4.jaw?.chin ?? n4.neck_y;
        this.headXform(n4.head.cx, e6, 0, t4, i6), this.bodyOffset(n4.head.cx, e6, t4, a5), x4 = i6[0] + r5[0] - (n4.head.cx + a5[0]);
      }
      let S4 = St(this.bangsDepth, this.tuning.fringe), C4 = xt(this.tuning), w4 = !!this.soft && !this.kfOff && je(e5 ?? Ae(this.tuning)) && !this.soft.still, T4 = 1, E5 = 0;
      this.soft && (T4 = Math.cos(v4), E5 = Math.sin(v4), this.kfOff || (this.softRoll = [T4, E5]));
      for (let e6 of this.layers) {
        if (this.fbParts = !!this.fb && e6.def.group === `body`, !this.kfOff && !this.shown(e6)) continue;
        let a6 = e6.def, o6 = e6.rest, s5 = e6.out, c5 = a6.group === `hair_front` ? St(a6.depth, this.tuning.fringe) : 1;
        e6.uploaded = false;
        let u3 = o6.length / 2, m5 = a6.role || ``, y5 = m5.endsWith(`_L`) ? `L` : m5.endsWith(`_R`) ? `R` : ``, D5 = m5.startsWith(`eye_`) || m5.startsWith(`iris_`) || m5.startsWith(`shine_`), O5 = 0.12 + 0.88 * (y5 === `L` ? t4.eyeLOpen : y5 === `R` ? t4.eyeROpen : 1), k5 = m5.startsWith(`iris_`), A4 = 0, j3 = 0;
        k5 && a6.range && (A4 = t4.eyeBallX * a6.range[0] * b4, j3 = -t4.eyeBallY * a6.range[1] * b4), this.chained && m5.startsWith(`shine_`) && a6.range && (A4 = t4.eyeBallX * a6.range[0] * b4, j3 = -t4.eyeBallY * a6.range[1] * b4);
        let M3 = A4, N3 = 0, P3 = this.irisNasal && A4 !== 0 ? this.nasal[y5] : void 0;
        P3 && A4 * P3.sign > P3.room && (N3 = -(Math.min(A4 * P3.sign, P3.room + (1 - this.irisNasalNarrow) * P3.w) - P3.room) / P3.w, M3 = P3.sign * P3.room - N3 * P3.inner);
        let F3 = k5 && this.irisLid && !!a6.pivot && !!a6.range && (a6.range[0] > 0 || a6.range[1] > 0);
        F3 && (j3 += this.irisDrop * (1 - O5) * ((e6.pivC ?? a6.pivot[1]) - (a6.y + a6.h / 2))), k5 && (e6.soft = Math.min(1, Math.hypot(A4, j3) + (F3 ? (1 - O5) * a6.h / 2 : 0)));
        let I3 = this.chained && m5.startsWith(`shine_`) ? Qt(this.time + (y5 === `R` ? 1.3 : 0)) : 1, L4 = a6.x + a6.w / 2, R3 = a6.y + a6.h / 2, z3 = 0, B4 = 0;
        a6.rigid && (this.headXform(a6.rigid[0], a6.rigid[1], a6.depth, t4, i6), z3 = i6[0] + r5[0], B4 = i6[1] + r5[1]);
        let V4 = Math.cos(v4), H4 = Math.sin(v4);
        for (let t5 = 0; t5 < u3; t5++) {
          let i7 = o6[2 * t5], u4 = o6[2 * t5 + 1];
          if (I3 !== 1 && (i7 = L4 + (i7 - L4) * I3, u4 = R3 + (u4 - R3) * I3), D5 && a6.pivot) {
            let n5 = e6.pivY ? e6.pivY[t5] : a6.pivot[1];
            i7 += M3 + N3 * o6[2 * t5], u4 += j3, (!F3 || u4 > n5) && (u4 = n5 + (u4 - n5) * O5);
          }
          if (e6.browSide[t5] >= 0) {
            let n5 = l4[e6.browSide[t5]];
            u4 -= Math.sign(n5) * Math.min(Math.abs(n5), e6.browCap[t5]) * e6.wBrow[t5];
          }
          if (d4 > 0 && e6.wJaw[t5] > 0 && (u4 += d4 * e6.wJaw[t5]), a6.rigid) {
            let e7 = i7 - a6.rigid[0], t6 = u4 - a6.rigid[1];
            f4[0] = z3 + e7 * V4 - t6 * H4, f4[1] = B4 + e7 * H4 + t6 * V4;
          } else h4(i7, u4, e6.wHold && C4 > 0 ? e6.wHead[t5] * (1 - C4 * e6.wHold[t5]) : e6.wHead[t5], c5 === 1 ? e6.dep[t5] : e6.dep[t5] * c5, e6.wPhys1[t5], e6.wPhys2[t5], e6.wFront[t5]), p4 !== 0 && e6.wSway[t5] > 0 && (f4[0] += p4 * e6.wSway[t5]);
          e6.skin && (this.skinOffset(e6.skin, t5, g4), f4[0] += g4[0], f4[1] += g4[1]);
          let m6 = f4[0], y6 = f4[1];
          if (e6.wTwist && e6.wTwist[t5] > 0 && (m6 += x4 * e6.wTwist[t5]), e6.wNeck && e6.wNeck[t5] > 0) {
            let i8 = v4 * e6.wNeck[t5], a7 = Math.cos(i8), o7 = Math.sin(i8), s6 = n4.head.cx + r5[0], c6 = n4.neck_y + r5[1], l5 = m6 - s6, u5 = y6 - c6;
            m6 = s6 + l5 * a7 - u5 * o7, y6 = c6 + l5 * o7 + u5 * a7;
          }
          let b5 = e6.fol ? e6.fol[t5] : 0, w5 = e6.folB ? e6.folB[t5] : 0;
          if (b5 > 0 || w5 > 0) {
            let n5 = 5 * t5, r6 = e6.alt, a7 = m6, o7 = y6;
            h4(i7, u4, r6[n5 + 1], S4 === 1 ? r6[n5] : r6[n5] * S4, r6[n5 + 2], r6[n5 + 3], r6[n5 + 4]), e6.altSkin && (this.skinOffset(e6.altSkin, t5, g4), f4[0] += g4[0], f4[1] += g4[1]), m6 += (f4[0] - a7) * b5, y6 += (f4[1] - o7) * b5, e6.outB && (e6.outB[2 * t5] = a7 + (f4[0] - a7) * w5, e6.outB[2 * t5 + 1] = o7 + (f4[1] - o7) * w5);
          } else e6.outB && (e6.outB[2 * t5] = m6, e6.outB[2 * t5 + 1] = y6);
          if (e6.kf) {
            let n5 = 0, r6 = 0;
            for (let i8 = 0; i8 < _4.length; i8++) {
              let a7 = e6.kf[i8];
              a7 && _4[i8] !== 0 && (n5 += _4[i8] * a7[2 * t5], r6 += _4[i8] * a7[2 * t5 + 1]);
            }
            if (n5 !== 0 || r6 !== 0) {
              let i8 = v4 * (e6.wHold && C4 > 0 ? e6.wHead[t5] * (1 - C4 * e6.wHold[t5]) : e6.wHead[t5]), a7 = Math.cos(i8), o7 = Math.sin(i8), s6 = n5 * a7 - r6 * o7, c6 = n5 * o7 + r6 * a7;
              m6 += s6, y6 += c6, e6.outB && (e6.outB[2 * t5] += s6, e6.outB[2 * t5 + 1] += c6);
            }
          }
          s5[2 * t5] = m6, s5[2 * t5 + 1] = y6;
        }
        e6.inParts && w4 && this.applySoft(e6, T4, E5);
      }
    }
    stepSoft(e5, t4, n4) {
      let r5 = this.params, i6 = this.model.anchors, a5 = [0, 0], o5 = [0, 0], s4 = this.soft;
      this.bodyOffset(i6.head.cx, i6.neck_y, r5, o5);
      let c4 = r5.angleZ * Math.PI / 180 * this.rig.roll * this.tuning.turn;
      for (let i7 of s4.turns) this.headXform(i7.root[0], i7.root[1], 0, r5, a5), s4.step(i7, { dt: e5, time: t4, gain: n4, root: [a5[0] + o5[0], a5[1] + o5[1]], roll: c4 });
      s4.settle();
    }
    stepShift(e5, t4, n4, r5) {
      let i6 = this.params, a5 = this.soft, o5 = [0, 0], s4 = i6.breath * this.tuning.breath * this.rig.breath * this.rig.body.breath;
      for (let c4 of a5.shifts) {
        if (c4.def.kind === `mass`) {
          let e6 = c4.anchor, t5 = c4.def.head;
          if (this.bodyOffset(e6[0], e6[1], i6, o5, false), o5[0] += e6[0], o5[1] += e6[1], !this.fb) {
            let [e7, t6] = this.lastView;
            this.move.x && Number.isFinite(e7) && e7 && (o5[0] += this.move.x * 2 / Math.abs(e7)), this.move.y && Number.isFinite(t6) && t6 && (o5[1] -= this.move.y * 2 / Math.abs(t6));
          }
          o5[0] += t5[0] * i6.angleX + t5[2] * i6.angleZ, o5[1] -= t5[1] * i6.angleY;
        } else o5[0] = c4.anchor[0], o5[1] = c4.anchor[1];
        a5.stepShift(c4, { dt: e5, time: t4, gain: c4.kind === `mass` ? r5 : n4, root: o5, roll: 0, mouth: i6.mouthOpen, breath: s4 });
      }
    }
    applySoft(e5, t4, n4) {
      let r5 = this.soft.runs;
      for (let i6 of e5.inParts) vt(r5[i6.k], i6.i, i6.d, e5.out, e5.outB, t4, n4);
    }
    touchIds() {
      let e5 = this.touchReaction;
      if (!e5 || typeof e5 != `object` || !this.model) return null;
      let t4 = this.reactIds ??= { key: [], ids: null }, n4 = t4.key, r5 = e5.poke, i6 = e5.many, a5 = e5.hold, o5 = Array.isArray(e5.expressions) ? e5.expressions : null, s4 = o5 ? Math.min(o5.length, 64) : 0, c4 = 13 + s4, l4 = 0, u2 = n4.length === c4, d4 = (e6) => {
        Object.is(n4[l4], e6) || (u2 = false, n4[l4] = e6), l4++;
      };
      d4(this.model.expressions), d4(e5), d4(e5.expression), d4(e5.gap), d4(r5), d4(r5?.expression), d4(r5?.from), d4(i6), d4(i6?.expression), d4(i6?.from), d4(a5), d4(a5?.expression), d4(a5?.after);
      for (let e6 = 0; e6 < s4; e6++) d4(o5[e6]);
      return n4.length = c4, u2 ? t4.ids : t4.ids = ct(this.model.expressions, e5);
    }
    stepReaction(e5, t4 = Ae(this.tuning ?? {}).cheek) {
      let n4 = this.soft;
      if (!(n4?.hasCheeks ?? n4?.shifts.some((e6) => e6.kind === `cheek`))) {
        this.reactFaces = [];
        return;
      }
      let r5 = this.touchIds();
      if (!(t4 > 0) || r5 && !r5.tap && !r5.pool.length && this.runFace === null && !r5.poke && !r5.many && !r5.hold) {
        this.reactFaces = [];
        return;
      }
      let i6 = !!n4.held, a5 = n4.touchT, o5 = r5 ? dt(r5, this.pressN, a5, i6, this.time, this.runFace) : null, s4 = this.smileChosen && o5 !== `smile` || Object.entries(this.expr).some(([e6, t5]) => e6 !== o5 && t5 > 0.01), c4 = Math.max(0, Math.min(1, 1 - (this.away || 0))), l4 = o5 === null ? 0 : ot(this.time, a5, i6, this.touchReaction, s4) * c4;
      this.reactFaces = mt(this.reactFaces, o5, l4, e5);
    }
    get touchReactionShown() {
      let e5 = this.reactFaces[this.reactFaces.length - 1];
      return e5 ? { expression: e5.id, weight: e5.shown } : null;
    }
    touch(e5, t4, n4) {
      let r5 = this.soft;
      if (!r5 || !this.model) return false;
      if (e5 === `down`) {
        if (!(r5.hasCheeks ?? r5.shifts.some((e7) => e7.kind === `cheek`)) || !Number.isFinite(t4) || !Number.isFinite(n4) || !(Ae(this.tuning).cheek > 0)) return false;
        let e6 = this.byId.get(`face`) ?? this.layers.find((e7) => e7.def.group === `head` && e7.inParts?.some((e8) => r5.runs[e8.k].kind === `cheek`) && this.shown(e7)), i7 = e6 && Yt({ id: e6.def.id, group: e6.def.group, rest: e6.rest, out: e6.out, tri: e6.tri }, t4, n4) || [t4, n4], a5 = null, o5 = Ve;
        for (let e7 of r5.shifts) {
          if (e7.kind !== `cheek`) continue;
          let t5 = e7.part.field.at(i7[0], i7[1]);
          t5 > o5 && (o5 = t5, a5 = e7);
        }
        if (!a5) return false;
        let s4 = this.touchIds(), c4 = s4?.gap ?? 2;
        ut(r5.touchT, this.time, c4) || (this.runFace = s4?.pool.length ? ft(s4.pool, this.ownFace, this.reactRandom ??= Fe()) : null, this.ownFace = this.runFace ?? s4?.tap ?? null), this.pressN = lt(this.pressN, r5.touchT, this.time, c4), r5.touchDown(a5, [t4, n4], i7, this.time);
        let l4 = r5.runs.indexOf(a5), u2 = a5.def, d4 = He * Math.min(u2.radius[0], u2.radius[1]), f4 = 0;
        for (let e7 of this.layers) for (let t5 of e7.inParts ?? []) {
          if (t5.k !== l4) continue;
          let n5 = new Float32Array(e7.rest.length / 2);
          for (let e8 = 0; e8 < t5.i.length; e8++) n5[t5.i[e8]] = t5.d[4 * e8 + 1];
          f4 = Math.max(f4, et(e7.rest, e7.tri, n5, a5.pressAt, d4));
        }
        return f4 > 0 && (a5.dentNorm = f4), true;
      }
      let i6 = r5.held;
      if (!i6) return false;
      if (e5 === `move`) {
        let e6 = t4 - i6.hold.at[0], a5 = n4 - i6.hold.at[1], [o5, s4] = this.softRoll;
        r5.touchMove(e6 * o5 + a5 * s4, -e6 * s4 + a5 * o5, this.time);
      } else r5.touchUp(this.time, e5 === `cancel`);
      return true;
    }
    get touching() {
      return !!this.soft?.held;
    }
    get touchAt() {
      let e5 = this.soft?.held;
      return e5 ? [e5.hold.at[0], e5.hold.at[1]] : null;
    }
    drawLayer(e5, t4, n4, r5, i6 = 0) {
      let a5 = this.gl;
      a5.bindBuffer(a5.ARRAY_BUFFER, e5.pos), r5 ? (a5.bufferSubData(a5.ARRAY_BUFFER, 0, r5), e5.uploaded = false) : e5.uploaded ||= (a5.bufferSubData(a5.ARRAY_BUFFER, 0, e5.out), true), a5.bindTexture(a5.TEXTURE_2D, t4), a5.uniform1f(this.uAlpha, n4), a5.uniform1f(this.uCut, i6), a5.bindVertexArray(e5.vao), a5.drawElements(a5.TRIANGLES, e5.count, a5.UNSIGNED_INT, 0);
    }
    warm(e5, t4, n4, r5, i6, a5) {
      let o5 = this.gl;
      this.cold = false;
      let s4 = this.layers.filter((e6) => (e6.def.role || ``).startsWith(`iris_`)), c4 = s4.map((e6) => e6.soft);
      for (let e6 of s4) e6.soft = 1;
      this.drawMasks(e5, t4, n4, r5, i6, a5), s4.forEach((e6, t5) => {
        e6.soft = c4[t5];
      });
      for (let e6 of this.layers) e6.maskCh = -1;
      o5.enable(o5.SCISSOR_TEST), o5.scissor(0, 0, 1, 1);
      for (let e6 of this.layers) for (let t5 of [e6.tex, ...e6.frames, e6.mask, e6.talk, e6.browTex]) t5 && this.drawLayer(e6, t5, 1);
      let l4 = this.layers.find((e6) => (e6.def.role || ``).startsWith(`eye_`) && e6.mask), u2 = s4[0] ?? l4;
      l4 && u2 && (o5.enable(o5.STENCIL_TEST), o5.stencilFunc(o5.ALWAYS, 1, 255), o5.stencilOp(o5.KEEP, o5.KEEP, o5.REPLACE), o5.colorMask(false, false, false, false), this.drawLayer(l4, l4.mask, 1, void 0, 0.5), o5.colorMask(true, true, true, true), o5.stencilFunc(o5.EQUAL, 1, 255), o5.stencilOp(o5.KEEP, o5.KEEP, o5.KEEP), this.drawLayer(u2, u2.tex, 1), o5.disable(o5.STENCIL_TEST)), o5.disable(o5.SCISSOR_TEST), o5.uniform1f(this.uCut, 0);
    }
    drawMasks(e5, t4, n4, r5, i6, a5) {
      let o5 = this.gl, s4 = [];
      for (let e6 of this.layers) e6.maskCh = -1;
      for (let e6 of this.softIris ? this.layers : []) {
        let t5 = e6.def.clip ? this.byId.get(e6.def.clip) : void 0;
        !(e6.def.role || ``).startsWith(`iris_`) || !t5?.mask || !(e6.soft > 0) || t5.maskCh >= 0 || s4.length >= 4 || this.hidden.has(e6.def.id) || this.hidden.has(t5.def.id) || (t5.maskCh = s4.length, s4.push(t5));
      }
      if (!s4.length) return;
      let c4 = 1 / 0, l4 = 1 / 0, u2 = -1 / 0, d4 = -1 / 0;
      for (let o6 of s4) for (let s5 = 0; s5 < o6.out.length; s5 += 2) {
        let f4 = (o6.out[s5] * n4 + i6 + 1) * e5 / 2, p4 = (1 - (o6.out[s5 + 1] * r5 + a5)) * t4 / 2;
        c4 = Math.min(c4, f4), u2 = Math.max(u2, f4), l4 = Math.min(l4, p4), d4 = Math.max(d4, p4);
      }
      if (c4 = Math.max(0, Math.floor(c4) - 2), l4 = Math.max(0, Math.floor(l4) - 2), u2 = Math.min(e5, Math.ceil(u2) + 2), d4 = Math.min(t4, Math.ceil(d4) + 2), !(u2 > c4 && d4 > l4)) for (let e6 of s4) e6.maskCh = -1;
      else {
        if (o5.activeTexture(o5.TEXTURE1), o5.bindTexture(o5.TEXTURE_2D, null), o5.activeTexture(o5.TEXTURE0), !this.maskFb || !(u2 - c4 <= this.maskSize[0] && d4 - l4 <= this.maskSize[1])) {
          let e6 = Math.max(this.maskSize[0], Math.ceil((u2 - c4) / 64) * 64), t5 = Math.max(this.maskSize[1], Math.ceil((d4 - l4) / 64) * 64);
          this.maskTex ||= o5.createTexture(), o5.bindTexture(o5.TEXTURE_2D, this.maskTex), o5.texImage2D(o5.TEXTURE_2D, 0, o5.RGBA8, e6, t5, 0, o5.RGBA, o5.UNSIGNED_BYTE, null), o5.texParameteri(o5.TEXTURE_2D, o5.TEXTURE_MIN_FILTER, o5.NEAREST), o5.texParameteri(o5.TEXTURE_2D, o5.TEXTURE_MAG_FILTER, o5.NEAREST), this.maskFb ||= o5.createFramebuffer(), o5.bindFramebuffer(o5.FRAMEBUFFER, this.maskFb), o5.framebufferTexture2D(o5.FRAMEBUFFER, o5.COLOR_ATTACHMENT0, o5.TEXTURE_2D, this.maskTex, 0), this.maskSize = [e6, t5];
        }
        o5.bindFramebuffer(o5.FRAMEBUFFER, this.maskFb), o5.viewport(-c4, -l4, e5, t4), o5.clearColor(0, 0, 0, 0), o5.clear(o5.COLOR_BUFFER_BIT), o5.disable(o5.BLEND), o5.uniform1i(this.uMode, 1), s4.forEach((e6, t5) => {
          o5.colorMask(t5 === 0, t5 === 1, t5 === 2, t5 === 3), this.drawLayer(e6, e6.mask, 1);
        }), o5.colorMask(true, true, true, true), o5.uniform1i(this.uMode, 0), o5.enable(o5.BLEND), o5.bindFramebuffer(o5.FRAMEBUFFER, null), o5.viewport(0, 0, e5, t4), o5.activeTexture(o5.TEXTURE1), o5.bindTexture(o5.TEXTURE_2D, this.maskTex), o5.activeTexture(o5.TEXTURE0), o5.uniform2i(this.uMaskOff, c4, l4);
      }
    }
    render() {
      let e5 = this.gl, t4 = this.canvas, n4 = Math.min(this.maxDpr, window.devicePixelRatio || 1), [r5, i6] = this.size ?? [Math.round(t4.clientWidth * n4), Math.round(t4.clientHeight * n4)];
      if ((t4.width !== r5 || t4.height !== i6) && (t4.width = r5, t4.height = i6), e5.viewport(0, 0, r5, i6), !(r5 >= 1 && i6 >= 1)) return;
      let a5 = () => {
        e5.clearColor(...this.background), e5.clearStencil(0), e5.clear(e5.COLOR_BUFFER_BIT | e5.STENCIL_BUFFER_BIT);
      };
      if (!this.model) {
        a5();
        return;
      }
      e5.useProgram(this.prog), e5.enable(e5.BLEND), e5.blendFunc(e5.ONE, e5.ONE_MINUS_SRC_ALPHA), e5.activeTexture(e5.TEXTURE0), e5.uniform1i(this.uTex, 0), e5.uniform1i(this.uMode, 0);
      let [s4, c4] = this.model.canvas, l4 = this.view, u2 = this.move, d4 = this.model.anchors, f4 = d4.head, p4 = d4.frame ? x(this.focusHead ? `frame` : this.fit, d4, this.model.canvas, this.fb) : null, m4 = p4 ? p4[2] - p4[0] : s4, h4 = p4 ? p4[3] - p4[1] : c4, g4 = p4 ? p4[0] + p4[2] : s4, _4 = p4 ? p4[1] + p4[3] : c4, v4 = (e6, t5) => (this.focusHead ? -(f4.cy + f4.ry * 0.15) * (2 * e6) / i6 : -_4 * e6 / i6) + this.panY - 2 * t5, y4 = (e6, t5) => -(2 * e6 * c4 / i6 + t5), b4 = Math.min(r5 / m4, i6 / h4) * this.zoom, x4 = b4 * l4.s * u2.s, S4 = 2 * x4 / r5, C4 = 2 * x4 / i6, T4 = v4(x4, l4.y + u2.y);
      if (this.cutBottom) {
        let e6 = Math.max(y4(b4 * l4.s, v4(b4 * l4.s, l4.y)), -1);
        T4 += Math.max(0, y4(x4, T4) - e6);
      }
      this.fb && !p4 && !this.focusHead && u2.s !== 1 && (T4 += (c4 - 2 * this.fb.groundY) * (x4 - b4 * l4.s) / i6);
      let E5 = (this.focusHead ? -f4.cx * S4 : -g4 * x4 / r5) + 2 * (l4.x + (this.fb ? 0 : u2.x));
      e5.uniform4f(this.uView, S4, C4, E5, T4), this.cold && this.prewarm && this.warm(r5, i6, S4, C4, E5, T4), this.drawMasks(r5, i6, S4, C4, E5, T4), a5(), this.lastView = [S4, C4, E5, T4, r5, i6], this.anchorModel = this.model;
      let D5 = this.params, O5 = (e6) => {
        let t5 = Math.min(1, Math.max(0, D5.mouthOpen)), n5 = this.mouthFrame, r6 = e6.def.pivot ? e6.def.pivot[1] : e6.def.y, i7 = this.frameKind[n5] === `half` ? 0.88 + 0.12 * this.frameEase(n5, t5) : 0.9 + 0.1 * this.frameEase(n5, t5), a6;
        if (n5 > 0 && n5 !== this.vis.shut) {
          a6 = e6.out.slice();
          let t6 = this.chinFollow ? e6.wJaw : void 0;
          for (let n6 = 1; n6 < a6.length; n6 += 2) a6[n6] += (e6.rest[n6] - r6) * (i7 - 1) * (t6 ? 1 - t6[n6 >> 1] : 1);
        }
        this.drawLayer(e6, e6.frames[n5], 1, a6);
      }, k5 = this.talkLeft > 0 ? this.layers.findLastIndex((e6) => e6.def.role === `expr`) : -1, j3 = (e6) => this.exprAlpha(e6), M3 = null, N3 = this.layers.findLastIndex((e6) => e6.def.id === `brows` || e6.def.role === `expr_brows`), P3 = N3 < 0, F3 = () => {
        if (P3 = true, !this.headHidden) {
          for (let e6 of this.layers) if (e6.browTex && e6.def.role === `expr` && !this.hidden.has(e6.def.id) && (!this.only || this.only(e6.def))) {
            let t5 = j3(e6.def);
            t5 > 0.01 && this.drawLayer(e6, e6.browTex, t5, e6.outB);
          }
        }
      }, I3 = 0;
      for (let t5 = 0; t5 < this.layers.length; t5++) {
        let n5 = this.layers[t5], r6 = n5.def, i7 = r6.role || ``;
        if (M3 && t5 > k5 && (O5(M3), M3 = null), !P3 && t5 > N3 && F3(), this.hidden.has(r6.id) || (r6.group === `body` ? this.bodyHidden : this.headHidden) || this.only && !this.only(r6) || (i7 === `hole` || i7 === `edge` || i7 === `edge_wide`) && !this.masks) continue;
        if (i7 === `mouth` && n5.frames.length >= 3) {
          t5 < k5 ? M3 = n5 : O5(n5);
          continue;
        }
        if (i7 === `expr`) {
          let e6 = j3(r6);
          e6 > 0.01 && this.drawLayer(n5, this.talkLeft > 0 && n5.talk ? n5.talk : n5.tex, e6);
          continue;
        }
        if (i7 === `expr_brows`) {
          let e6 = j3(r6);
          e6 > 0.01 && this.drawLayer(n5, n5.tex, e6);
          continue;
        }
        if (r6.id === `brows`) {
          let e6 = 0;
          for (let t6 of this.layers) t6.def.role === `expr` && t6.def.brows === `redrawn` && !this.hidden.has(t6.def.id) && (e6 = Math.max(e6, j3(t6.def)));
          e6 < 0.99 && this.drawLayer(n5, n5.tex, 1 - e6);
          continue;
        }
        if (i7.startsWith(`lid_`)) {
          let e6 = i7 === `lid_L` ? D5.eyeLOpen : D5.eyeROpen, t6 = 1 - n(0.05, 0.35, e6);
          t6 > 0.01 && this.drawLayer(n5, n5.tex, t6);
          continue;
        }
        if (i7.startsWith(`eye_`)) {
          let t6 = i7 === `eye_L` ? D5.eyeLOpen : D5.eyeROpen;
          this.drawLayer(n5, n5.tex, r(t6, this.blinkHandover)), n5.stencilRef = 0, n5.mask && n5.maskCh < 0 && (I3 = I3 % 250 + 1, n5.stencilRef = I3, e5.enable(e5.STENCIL_TEST), e5.stencilFunc(e5.ALWAYS, I3, 255), e5.stencilOp(e5.KEEP, e5.KEEP, e5.REPLACE), e5.colorMask(false, false, false, false), this.drawLayer(n5, n5.mask, 1, void 0, 0.5), e5.colorMask(true, true, true, true), e5.disable(e5.STENCIL_TEST));
          continue;
        }
        if (i7 === `blush`) {
          let e6 = 0;
          for (let [t6, n6] of Object.entries(r6.blush || {})) e6 += n6 * this.exprValue(t6);
          e6 > 0.01 && this.drawLayer(n5, n5.tex, Math.min(1, e6));
          continue;
        }
        if (i7.startsWith(`iris_`) || i7.startsWith(`shine_`)) {
          let t6 = r6.clip ? this.byId.get(r6.clip) : void 0, a7 = i7.endsWith(`_L`) ? D5.eyeLOpen : D5.eyeROpen;
          if (t6 && t6.maskCh >= 0) {
            let r7 = t6.maskCh;
            e5.uniform1i(this.uMode, 2), e5.uniform4f(this.uMaskSel, +(r7 === 0), +(r7 === 1), +(r7 === 2), +(r7 === 3)), e5.uniform1f(this.uSoft, n5.soft), this.drawLayer(n5, n5.tex, r(a7, this.blinkHandover)), e5.uniform1i(this.uMode, 0);
          } else t6 && t6.stencilRef && (e5.enable(e5.STENCIL_TEST), e5.stencilFunc(e5.EQUAL, t6.stencilRef, 255), e5.stencilOp(e5.KEEP, e5.KEEP, e5.KEEP), this.drawLayer(n5, n5.tex, r(a7, this.blinkHandover)), e5.disable(e5.STENCIL_TEST));
          continue;
        }
        let a6 = r6.show || r6.hide ? this.moodAlpha(r6) : 1;
        a6 > 0.01 && this.drawLayer(n5, n5.tex, a6);
      }
      M3 && O5(M3), P3 || F3(), e5.bindVertexArray(null);
    }
    anchor(e5) {
      if (!this.model || this.anchorModel !== this.model) return null;
      let t4 = this.model.anchors, n4 = this.params, r5 = t4.head, i6 = e5 === `head` ? r5.cx : t4.chest?.cx ?? r5.cx, a5 = e5 === `head` ? r5.cy : t4.chest?.cy ?? (t4.neck_y + (this.fb ? this.fb.hy : t4.bottom_y)) / 2, o5 = e5 === `head` ? r5.rx : r5.rx * 1.5, s4 = [0, 0];
      e5 === `head` && this.bodyOffset(r5.cx, t4.neck_y, n4, s4);
      let c4 = (t5) => {
        let r6 = [0, 0];
        e5 === `head` ? (this.headXform(t5, a5, 0, n4, r6), r6[0] += s4[0], r6[1] += s4[1]) : (this.bodyOffset(t5, a5, n4, r6), r6[0] += t5, r6[1] += a5);
        let [i7, o6, c5, l5] = this.lastView;
        return [(r6[0] * i7 + c5 + 1) / 2, (r6[1] * o6 + l5 + 1) / 2];
      }, [, , , , l4, u2] = this.lastView;
      return e2(c4(i6), c4(i6 + o5), u2 / l4);
    }
    canvasToModel(e5, t4) {
      let [n4, r5, i6, a5, o5, s4] = this.lastView, c4 = this.canvas, l4 = 2 * e5 * (o5 / Math.max(1, c4.clientWidth)) / o5 - 1, u2 = 2 * t4 * (s4 / Math.max(1, c4.clientHeight)) / s4 - 1;
      return [(l4 - i6) / n4, (u2 - a5) / r5];
    }
    poke(e5, t4, n4 = 1) {
      let r5 = 0;
      for (let i6 of this.chainRuns) {
        let a5 = i6.R, o5 = a5.length / 2, s4 = 1.5 * (i6.def.sigma ?? 40) + 20, c4 = 1 / 0;
        for (let n5 = 0; n5 < o5; n5++) c4 = Math.min(c4, Math.hypot(a5[2 * n5] - e5, a5[2 * n5 + 1] - t4));
        if (c4 > s4) continue;
        r5++;
        let l4 = e5 < a5[0] ? 1 : -1;
        for (let e6 = 1; e6 < o5; e6++) {
          let t5 = (1 - c4 / s4) * i6.s[e6] * 9 * n4;
          i6.q[2 * e6] -= l4 * t5, i6.q[2 * e6 + 1] += t5 * 0.3;
        }
      }
      return r5;
    }
    retune() {
      let e5 = this.kfFile;
      if (!e5 || !this.model) return;
      let t4 = this.chainRuns.map((e6) => ({ p: e6.p.slice(), q: e6.q.slice(), disp: e6.disp.slice(), beta: e6.beta.slice(), started: e6.started, moving: e6.moving })), n4 = Object.values(this.chains).map((e6) => e6.map((e7) => ({ ...e7 }))), r5 = { lastHead: { ...this.lastHead }, drive: { ...this.drive }, body: { ...this.body }, bust: { ...this.bust }, fbm: { ...this.fbm }, sway: { ...this.sway }, crouch: this.crouch, dip: this.dip, kfOff: this.kfOff, react: this.reactFaces }, i6 = this.soft;
      this.soft = null, this.resetPhysics(), this.keys = [], this.kfPair = null;
      for (let e6 of this.layers) e6.kf = void 0;
      this.prepareKeyforms(e5), this.chainRuns.forEach((e6, n5) => {
        let r6 = t4[n5];
        e6.p.set(r6.p), e6.q.set(r6.q), e6.disp.set(r6.disp), e6.beta.set(r6.beta), e6.started = r6.started, e6.moving = r6.moving;
      }), Object.values(this.chains).forEach((e6, t5) => e6.forEach((e7, r6) => Object.assign(e7, n4[t5][r6]))), Object.assign(this, { lastHead: r5.lastHead, drive: r5.drive, body: r5.body, bust: r5.bust, fbm: r5.fbm, sway: r5.sway, crouch: r5.crouch, dip: r5.dip }), this.kfOff = r5.kfOff, this.reactFaces = r5.react, this.soft = i6, this.pv.roll = NaN;
    }
    resetPhysics() {
      for (let e5 of this.chainRuns) e5.p.set(e5.R), e5.q.set(e5.R), e5.disp.fill(0), e5.beta.fill(0), e5.started = false, e5.moving = false;
      for (let e5 of Object.values(this.chains)) for (let t4 of e5) Object.assign(t4, Z2());
      this.lastHead = { x: 0, y: 0, roll: 0 }, this.drive.started = false, this.sway = Rt(), this.body = { yaw: 0, roll: 0 }, this.bust = { x: 0, y: 0, vx: 0, vy: 0, px: 0, py: 0 }, this.fbm = { hs: 0, hv: 0, tilt: 0, tanTilt: 0, hem: 0, hemV: 0, breath: 0 }, this.crouch = 0, this.dip = 0, this.pv.roll = NaN, this.soft?.reset(), this.reactFaces = [], this.pressN = 0;
    }
    snapshot() {
      return this.canvas.toDataURL(`image/png`);
    }
    meshes() {
      return this.layers.filter((e5) => this.shown(e5)).map((e5) => ({ id: e5.def.id, group: e5.def.group, role: e5.def.role, clip: e5.def.clip, rest: e5.rest, out: e5.out, tri: e5.tri }));
    }
    rgbaAt(e5, t4, n4) {
      let r5 = this.byId.get(e5);
      if (!r5) return null;
      let i6 = this.texelOf(r5, t4, n4);
      return this.gl.bindFramebuffer(this.gl.FRAMEBUFFER, null), i6;
    }
    layersAt(e5, t4, { faint: n4 = 8, solid: r5 = 2 } = {}) {
      let [i6, a5, o5, s4, c4, l4] = this.lastView, u2 = (2 * e5 / c4 - 1 - o5) / i6, d4 = (2 * t4 / l4 - 1 - s4) / a5, f4 = [];
      if (!this.model) return { at: [u2, d4], layers: f4 };
      let p4 = this.meshes(), m4 = new Map(p4.map((e6) => [e6.id, e6])), h4 = 0;
      for (let e6 = p4.length - 1; e6 >= 0 && h4 < r5; e6--) {
        let t5 = p4[e6], r6 = Yt(t5, u2, d4), i7 = r6 && this.rgbaAt(t5.id, r6[0], r6[1]);
        if (!r6 || !i7 || i7[3] < n4) continue;
        let a6 = t5.clip ? m4.get(t5.clip) : void 0;
        if (a6) {
          let e7 = Yt(a6, u2, d4), t6 = e7 && this.rgbaAt(a6.id, e7[0], e7[1]);
          if (!t6 || t6[3] < 128) continue;
        }
        f4.push({ id: t5.id, role: t5.role, group: t5.group, rgba: i7, rest: r6 }), i7[3] >= 128 && h4++;
      }
      return { at: [u2, d4], layers: f4 };
    }
    pickFb = null;
    texelOf(e5, t4, n4) {
      let r5 = this.gl, i6 = e5.def, a5 = (t4 - i6.x) / i6.w, o5 = (n4 - i6.y) / i6.h;
      if (!(a5 >= 0 && o5 >= 0 && a5 < 1 && o5 < 1)) return null;
      this.pickFb ??= r5.createFramebuffer();
      let s4 = /* @__PURE__ */ new Uint8Array(4);
      return r5.bindFramebuffer(r5.FRAMEBUFFER, this.pickFb), r5.framebufferTexture2D(r5.FRAMEBUFFER, r5.COLOR_ATTACHMENT0, r5.TEXTURE_2D, e5.tex, 0), r5.readPixels(Math.floor(a5 * e5.tw), Math.floor(o5 * e5.th), 1, 1, r5.RGBA, r5.UNSIGNED_BYTE, s4), s4[3] ? [s4[0] * 255 / s4[3], s4[1] * 255 / s4[3], s4[2] * 255 / s4[3], s4[3]] : [0, 0, 0, 0];
    }
  };
  function Yt(e5, t4, n4) {
    let r5 = e5.out, i6 = e5.rest, a5 = e5.tri;
    for (let e6 = 0; e6 < a5.length; e6 += 3) {
      let o5 = 2 * a5[e6], s4 = 2 * a5[e6 + 1], c4 = 2 * a5[e6 + 2], l4 = r5[o5], u2 = r5[o5 + 1], d4 = r5[s4], f4 = r5[s4 + 1], p4 = r5[c4], m4 = r5[c4 + 1];
      if (t4 < l4 && t4 < d4 && t4 < p4 || t4 > l4 && t4 > d4 && t4 > p4 || n4 < u2 && n4 < f4 && n4 < m4 || n4 > u2 && n4 > f4 && n4 > m4) continue;
      let h4 = (f4 - m4) * (l4 - p4) + (p4 - d4) * (u2 - m4);
      if (Math.abs(h4) < 1e-6) continue;
      let g4 = ((f4 - m4) * (t4 - p4) + (p4 - d4) * (n4 - m4)) / h4, _4 = ((m4 - u2) * (t4 - p4) + (l4 - p4) * (n4 - m4)) / h4, v4 = 1 - g4 - _4;
      if (!(g4 < -1e-4 || _4 < -1e-4 || v4 < -1e-4)) return [g4 * i6[o5] + _4 * i6[s4] + v4 * i6[c4], g4 * i6[o5 + 1] + _4 * i6[s4 + 1] + v4 * i6[c4 + 1]];
    }
    return null;
  }
  function Xt(e5) {
    let t4 = (e6, t5, n5) => Number.isInteger(e6) && e6 >= t5 && e6 <= n5;
    if (e5?.version !== 1 || !t4(e5.cols, 2, 4096) || !t4(e5.rows, 2, 4096) || e5.cols * e5.rows > 2 ** 22 || ![e5.cell, e5.units, e5.turn, e5.nod].every((e6) => typeof e6 == `number` && Number.isFinite(e6) && e6 > 0) || !Array.isArray(e5.keys) || e5.keys.length > 32) return false;
    let n4 = (e6) => Math.ceil(e6 / 3) * 4, r5 = n4(e5.cols * e5.rows * 4), i6 = n4(e5.cols * e5.rows);
    for (let t5 of e5.keys) if (!t5 || ![`angleX`, `angleY`, `diag`].includes(t5.param) || !Number.isFinite(t5.value) || t5.param !== `diag` && !t5.value || !t5.fields || typeof t5.fields != `object` || Object.values(t5.fields).some((e6) => typeof e6 != `string` || e6.length !== r5) || t5.same !== void 0 && !(Array.isArray(t5.same) && t5.same.every((e6) => typeof e6 == `string`))) return false;
    return Object.values(e5.mask || {}).every((e6) => typeof e6 == `string` && e6.length === i6);
  }
  function Zt(e5) {
    let t4 = e5.points.length, n4 = new Float32Array(e5.points.flat()), r5 = new Float32Array(t4), i6 = new Float32Array(t4);
    for (let e6 = 1; e6 < t4; e6++) r5[e6] = Math.hypot(n4[2 * e6] - n4[2 * e6 - 2], n4[2 * e6 + 1] - n4[2 * e6 - 1]), i6[e6] = i6[e6 - 1] + r5[e6];
    let a5 = i6[t4 - 1] || 1;
    for (let e6 = 1; e6 < t4; e6++) i6[e6] /= a5;
    let o5 = 0;
    for (let t5 of e5.id) o5 = (o5 * 31 + t5.charCodeAt(0)) % 997;
    return { def: e5, R: n4, p: n4.slice(), q: n4.slice(), len: r5, s: i6, disp: new Float32Array(2 * t4), beta: new Float32Array(t4), W: [0, 0], V: [0, 0], acc: [0, 0], rho: 0, started: false, phase: o5 / 997 * 2 * Math.PI, moving: false };
  }
  function Qt(e5) {
    let t4 = Math.floor(e5 / 5.3), n4 = e5 - t4 * 5.3 - t4 * 7919 % 13 / 13 * 3.5, r5 = n4 > 0 && n4 < 0.35 ? Math.sin(n4 / 0.35 * Math.PI) : 0;
    return 1 + 0.03 * Math.sin(e5 * 2.1) + 0.12 * r5;
  }
  function $t(e5) {
    let [t4, n4 = ``] = e5.split(`?`), r5 = t4.endsWith(`.json`) ? t4 : (t4.endsWith(`/`) ? t4 : t4 + `/`) + `model.json`;
    return { file: r5, base: r5.slice(0, r5.lastIndexOf(`/`) + 1), query: n4 };
  }
  function en(e5, t4) {
    let { base: n4, query: r5 } = $t(e5);
    return n4 + `textures.bin?v=${t4}${r5 ? `&${r5}` : ``}`;
  }
  async function tn(e5, t4) {
    try {
      let n4 = await fetch(e5, { signal: t4 });
      if (!n4.ok) return null;
      let r5 = await n4.arrayBuffer(), i6 = new DataView(r5).getUint32(0, true), a5 = JSON.parse(new TextDecoder().decode(new Uint8Array(r5, 4, i6)));
      return new Map(Object.entries(a5).filter((e6) => Array.isArray(e6[1])).map(([e6, [t5, n5]]) => [e6, new Blob([new Uint8Array(r5, 4 + i6 + t5, n5)], { type: e6.endsWith(`.png`) ? `image/png` : `image/webp` })]));
    } catch (e6) {
      if (t4?.aborted) throw e6;
      return null;
    }
  }
  function nn(e5) {
    let t4 = URL.createObjectURL(e5);
    return an(t4).finally(() => URL.revokeObjectURL(t4));
  }
  async function rn(e5, t4) {
    let n4;
    try {
      let r5 = await fetch(e5, { signal: t4 });
      if (!r5.ok) throw Error();
      n4 = await r5.blob();
    } catch (n5) {
      throw t4.aborted ? n5 : Error(`image ` + e5);
    }
    return nn(n4);
  }
  function an(e5) {
    return new Promise((t4, n4) => {
      let r5 = new Image();
      r5.crossOrigin = `anonymous`, r5.onload = () => t4(r5), r5.onerror = () => n4(/* @__PURE__ */ Error(`image ` + e5)), r5.src = e5;
    });
  }
  function on(e5, t4, n4, r5) {
    let i6 = Math.min(t4.cols - 1.001, Math.max(0, n4 / t4.cell)), a5 = Math.min(t4.rows - 1.001, Math.max(0, r5 / t4.cell)), o5 = Math.floor(i6), s4 = Math.floor(a5), c4 = i6 - o5, l4 = a5 - s4, u2 = (n5, r6, i7) => e5[2 * (r6 * t4.cols + n5) + i7], d4 = (e6) => (u2(o5, s4, e6) * (1 - c4) + u2(o5 + 1, s4, e6) * c4) * (1 - l4) + (u2(o5, s4 + 1, e6) * (1 - c4) + u2(o5 + 1, s4 + 1, e6) * c4) * l4;
    return [d4(0) * t4.units, d4(1) * t4.units];
  }
  function sn(e5, t4, n4, r5) {
    let i6 = Math.min(t4.cols - 1.001, Math.max(0, n4 / t4.cell)), a5 = Math.min(t4.rows - 1.001, Math.max(0, r5 / t4.cell)), o5 = Math.floor(i6), s4 = Math.floor(a5), c4 = i6 - o5, l4 = a5 - s4, u2 = (n5, r6) => e5[r6 * t4.cols + n5];
    return ((u2(o5, s4) * (1 - c4) + u2(o5 + 1, s4) * c4) * (1 - l4) + (u2(o5, s4 + 1) * (1 - c4) + u2(o5 + 1, s4 + 1) * c4) * l4) / 255;
  }
  function cn(e5, t4, n4, r5) {
    try {
      return Kt(t4, n4, r5, (n5, r6, i6) => {
        let a5 = document.createElement(`canvas`);
        a5.width = n5, a5.height = r6;
        let o5 = a5.getContext(`2d`, { willReadFrequently: true });
        o5.drawImage(e5, t4.x / i6, t4.y / i6, t4.w / i6, t4.h / i6);
        let s4 = o5.getImageData(0, 0, n5, r6).data, c4 = new Float32Array(n5 * r6);
        for (let e6 = 0; e6 < c4.length; e6++) c4[e6] = s4[4 * e6 + 3] / 255;
        return c4;
      });
    } catch {
      return Kt(t4, n4, r5);
    }
  }
  function ln(e5, t4, n4) {
    let r5 = M(e5), i6 = e5.layers.map((e6, t5) => ({ L: e6, i: t5 })).filter(({ L: e6, i: n5 }) => e6.group.startsWith(`hair`) && !e6.rigid && t4[n5]?.main);
    if (!i6.length) return;
    let a5 = i6.map(({ L: e6 }) => [Math.floor(e6.x / r5), Math.floor(e6.y / r5), Math.ceil((e6.x + e6.w) / r5), Math.ceil((e6.y + e6.h) / r5)]), o5 = Math.min(...a5.map((e6) => e6[0])), s4 = Math.min(...a5.map((e6) => e6[1])), c4 = Math.max(...a5.map((e6) => e6[2])) - o5, l4 = Math.max(...a5.map((e6) => e6[3])) - s4, u2 = new Uint8Array(c4 * l4);
    try {
      i6.forEach(({ L: e6, i: n5 }, i7) => {
        let [l5, d5, f4, p4] = a5[i7], m4 = f4 - l5, h4 = p4 - d5, g4 = mn([t4[n5].main, ...t4[n5].frames], m4, h4, (e6.x - l5 * r5) / r5, (e6.y - d5 * r5) / r5, e6.w / r5, e6.h / r5);
        for (let e7 = 0; e7 < h4; e7++) for (let t5 = 0; t5 < m4; t5++) g4[e7 * m4 + t5] && (u2[(d5 - s4 + e7) * c4 + l5 - o5 + t5] = 1);
      });
    } catch {
      return;
    }
    let d4 = Math.min(Math.max(0, n4), e5.canvas[0]);
    return { ox: o5, oy: s4, w: c4, h: l4, r: Vt(u2, c4, l4, Math.floor(e5.anchors.neck_y / r5) - s4, Math.min(64, Math.max(1, Math.round(Q2.bridge * d4 / r5)))) };
  }
  function un(e5, t4, n4, r5, i6, a5) {
    let o5 = document.createElement(`canvas`);
    o5.width = t4.w, o5.height = t4.h;
    let s4 = o5.getContext(`2d`, { willReadFrequently: true });
    s4.drawImage(e5, 0, 0, t4.w, t4.h);
    let c4 = s4.getImageData(0, 0, t4.w, t4.h).data;
    s4.clearRect(0, 0, t4.w, t4.h), s4.drawImage(n4, r5.x - t4.x, r5.y - t4.y, r5.w, r5.h);
    let l4 = s4.getImageData(0, 0, t4.w, t4.h).data, u2 = new Float32Array(i6.length / 2);
    for (let e6 = 0; e6 < u2.length; e6++) {
      let n5 = i6[2 * e6] - t4.x, r6 = i6[2 * e6 + 1] - t4.y, o6 = 0, s5 = 0, d4 = 0, f4 = 0;
      for (let e7 = Math.max(0, Math.round(r6 - a5)); e7 < Math.min(t4.h, Math.round(r6 + a5)); e7++) for (let r7 = Math.max(0, Math.round(n5 - a5)); r7 < Math.min(t4.w, Math.round(n5 + a5)); r7++) {
        let n6 = 4 * (e7 * t4.w + r7) + 3, i7 = c4[n6] / 255, a6 = l4[n6] / 255;
        o6 += i7, s5 += i7 * a6, d4 += a6, f4++;
      }
      u2[e6] = o6 > 1 ? s5 / o6 : f4 ? d4 / f4 : 0;
    }
    return u2;
  }
  function dn(e5) {
    let t4 = e5.profile, n4 = t4?.class?.input;
    return !!t4 && (t4.id === `anime_half` || t4.id === `painterly`) && n4?.facing === `front` && n4.glasses !== true && !e5.layers.some((e6) => e6.id === `glasses`);
  }
  function fn(e5, t4, n4, r5, i6) {
    let a5 = (e6) => {
      let t5 = e6.naturalWidth || e6.width, n5 = e6.naturalHeight || e6.height, r6 = document.createElement(`canvas`);
      r6.width = t5, r6.height = n5;
      let i7 = r6.getContext(`2d`, { willReadFrequently: true });
      return i7.drawImage(e6, 0, 0), { w: t5, h: n5, d: i7.getImageData(0, 0, t5, n5).data };
    }, o5 = a5(e5), s4 = a5(n4), c4 = t4.w / o5.w, l4 = t4.h / o5.h, u2 = (e6, t5) => {
      let n5 = Math.floor((e6 - r5.x) / r5.w * s4.w), i7 = Math.floor((t5 - r5.y) / r5.h * s4.h);
      return n5 >= 0 && i7 >= 0 && n5 < s4.w && i7 < s4.h && s4.d[4 * (i7 * s4.w + n5) + 3] >= 128;
    }, d4 = [];
    for (let e6 = 0; e6 < o5.h; e6++) {
      let n5 = t4.y + (e6 + 0.5) * l4, r6 = 0, a6 = 1 / 0, s5 = -1 / 0;
      for (let i7 = 0; i7 < o5.w; i7++) {
        let l5 = t4.x + (i7 + 0.5) * c4;
        o5.d[4 * (e6 * o5.w + i7) + 3] < 200 || !u2(l5, n5) || (r6++, a6 = Math.min(a6, l5), s5 = Math.max(s5, l5));
      }
      r6 && d4.push([n5, r6, i6 > 0 ? s5 : a6, i6 > 0 ? a6 : s5]);
    }
    if (!d4.length) return null;
    let f4 = Math.max(...d4.map((e6) => e6[1])), p4 = [], m4 = [], h4 = [];
    for (let [e6, t5, n5, r6] of d4) {
      if (t5 < 0.9 * f4) continue;
      let a6 = 0;
      for (; u2(n5 + i6 * (a6 + 1) * c4, e6); ) a6++;
      p4.push(a6 * c4), m4.push(n5 + i6 * c4 / 2), h4.push(Math.abs(n5 - r6) + c4);
    }
    let g4 = (e6) => e6.sort((e7, t5) => e7 - t5)[e6.length >> 1];
    return { room: g4(p4), sign: i6, inner: g4(m4), w: g4(h4) };
  }
  function pn(e5, t4) {
    let n4 = e5.naturalWidth || e5.width, r5 = e5.naturalHeight || e5.height, i6 = document.createElement(`canvas`);
    i6.width = n4, i6.height = r5;
    let a5 = i6.getContext(`2d`, { willReadFrequently: true });
    a5.drawImage(e5, 0, 0);
    let o5 = a5.getImageData(0, 0, n4, r5).data, s4 = Array(n4).fill(NaN);
    for (let e6 = 0; e6 < n4; e6++) {
      let t5 = 255, i7 = -1;
      for (let a6 = 0; a6 < r5; a6++) {
        let r6 = 4 * (a6 * n4 + e6);
        if (o5[r6 + 3] < 200) continue;
        let s5 = 0.3 * o5[r6] + 0.59 * o5[r6 + 1] + 0.11 * o5[r6 + 2];
        s5 < t5 && (t5 = s5, i7 = a6);
      }
      i7 >= 0 && t5 < 110 && (s4[e6] = i7);
    }
    if (s4.filter((e6) => !Number.isNaN(e6)).length < 0.2 * n4) return null;
    let c4 = [];
    s4.forEach((e6, i7) => {
      Number.isNaN(e6) || c4.push([t4.x + (i7 + 0.5) * (t4.w / n4), t4.y + (e6 + 0.5) * (t4.h / r5)]);
    });
    let l4 = (e6) => {
      let t5 = e6.reduce((e7, t6) => e7 + t6[0], 0) / e6.length, n5 = Math.max(1, (e6[e6.length - 1][0] - e6[0][0]) / 2), r6 = [, , , , ,].fill(0), i7 = [0, 0, 0];
      for (let [a7, o7] of e6) {
        let e7 = (a7 - t5) / n5, s6 = 1;
        for (let t6 = 0; t6 < 5; t6++) r6[t6] += s6, t6 < 3 && (i7[t6] += s6 * o7), s6 *= e7;
      }
      let a6 = [[r6[0], r6[1], r6[2]], [r6[1], r6[2], r6[3]], [r6[2], r6[3], r6[4]]], o6 = (e7) => e7[0][0] * (e7[1][1] * e7[2][2] - e7[1][2] * e7[2][1]) - e7[0][1] * (e7[1][0] * e7[2][2] - e7[1][2] * e7[2][0]) + e7[0][2] * (e7[1][0] * e7[2][1] - e7[1][1] * e7[2][0]), s5 = o6(a6);
      if (!(Math.abs(s5) > 1e-9)) return null;
      let c5 = [0, 1, 2].map((e7) => o6(a6.map((t6, n6) => t6.map((t7, r7) => r7 === e7 ? i7[n6] : t7))) / s5);
      return c5.every(Number.isFinite) ? (e7) => {
        let r7 = (e7 - t5) / n5;
        return c5[0] + c5[1] * r7 + c5[2] * r7 * r7;
      } : null;
    }, u2 = l4(c4);
    if (!u2) return null;
    let d4 = c4.map(([e6, t5]) => Math.abs(t5 - u2(e6))).sort((e6, t5) => e6 - t5), f4 = Math.max(1.5, 2.5 * d4[d4.length >> 1]), p4 = c4, m4 = c4.filter(([e6, t5]) => Math.abs(t5 - u2(e6)) <= f4), h4 = m4.length >= 0.6 * c4.length ? l4(m4) : null;
    h4 && (u2 = h4, p4 = m4);
    let g4 = p4[0][0], _4 = p4[p4.length - 1][0], v4 = u2;
    return (e6) => v4(Math.min(_4, Math.max(g4, e6)));
  }
  function mn(e5, t4, n4, r5 = 0, i6 = 0, a5 = t4, o5 = n4) {
    let s4 = document.createElement(`canvas`);
    s4.width = t4, s4.height = n4;
    let c4 = s4.getContext(`2d`, { willReadFrequently: true });
    c4.imageSmoothingEnabled = true;
    for (let t5 of e5) c4.drawImage(t5, r5, i6, a5, o5);
    let l4 = c4.getImageData(0, 0, t4, n4).data, u2 = new Uint8Array(t4 * n4);
    for (let e6 = 0; e6 < t4 * n4; e6++) u2[e6] = +(l4[4 * e6 + 3] > 0);
    let d4 = u2.slice();
    for (let e6 = 0; e6 < n4; e6++) for (let r6 = 0; r6 < t4; r6++) if (!u2[e6 * t4 + r6]) for (let i7 = -1; i7 <= 1; i7++) for (let a6 = -1; a6 <= 1; a6++) {
      let o6 = e6 + i7, s5 = r6 + a6;
      o6 >= 0 && o6 < n4 && s5 >= 0 && s5 < t4 && u2[o6 * t4 + s5] && (d4[e6 * t4 + r6] = 1);
    }
    return d4;
  }
  var _n = `LivLiv`;
  var vn = `#ff4d5e`;
  var yn = [27, 44, 430, 133];
  var bn = `M101.5 62.5V141.5Q101.5 158.5 115.5 158.5M145 107.5V158.5M176.3 107.5L200.5 158.5L224.7 107.5M257.5 62.5V141.5Q257.5 158.5 271.5 158.5M303 107.5V158.5M335.3 107.5L359.5 158.5L383.7 107.5`;
  var xn = `M40.5 122L49.5 142.1M60.5 122L69.5 142.1M421.5 122L412.5 142.1M441.5 122L432.5 142.1`;
  var $2 = { cx: 145, cy: 67, r: 13.5 };
  var Sn = `M293.5 69H312.5A8 8 0 0 1 312.5 85H293.5A8 8 0 0 1 293.5 69Z`;
  var Cn = { center: 0.3, centerY: 0.62, centerAlpha: 0.3, centerRim: 0.2, centerEdge: 3.2, corner: 0.13, cornerMin: 64, margin: 0.035, text: 0.026, top: 0.12 };
  function wn(e5) {
    let t4 = e5 % 5500 / 5500;
    return t4 < 0.93 ? 1 : t4 < 0.955 ? 1 - (t4 - 0.93) / 0.025 * 0.88 : 0.12 + (t4 - 0.955) / 0.045 * 0.88;
  }
  function Tn(e5, t4, n4, r5, i6, a5 = 0, o5 = vn, s4 = 0, c4 = `#222`) {
    let [l4, u2, d4, f4] = yn, p4 = r5 / f4;
    e5.save(), e5.translate(t4 - d4 * p4, n4 - r5), e5.scale(p4, p4), e5.translate(-l4, -u2), e5.lineCap = `round`, e5.lineJoin = `round`, s4 && (e5.strokeStyle = c4, e5.lineWidth = 25 + s4 * 2, e5.stroke(new Path2D(bn)), e5.lineWidth = 12.5 + s4 * 2, e5.stroke(new Path2D(xn)), e5.lineWidth = s4 * 2, e5.beginPath(), e5.ellipse($2.cx, $2.cy, $2.r, $2.r * wn(a5), 0, 0, Math.PI * 2), e5.stroke(), e5.stroke(new Path2D(Sn))), e5.strokeStyle = i6, e5.lineWidth = 25, e5.stroke(new Path2D(bn)), e5.strokeStyle = o5, e5.lineWidth = 12.5, e5.stroke(new Path2D(xn)), e5.fillStyle = o5, e5.beginPath(), e5.ellipse($2.cx, $2.cy, $2.r, $2.r * wn(a5), 0, 0, Math.PI * 2), e5.fill(), e5.fill(new Path2D(Sn)), e5.restore();
  }
  function En(e5, t4, n4 = false, r5 = 1) {
    let { corner: i6, cornerMin: a5, margin: o5, text: s4 } = Cn, c4 = Math.min(e5, t4), l4 = Math.max(12 * r5, c4 * o5);
    return { right: e5 - l4, y: n4 ? t4 > e5 ? t4 * Cn.top : l4 : t4 - l4, top: n4, logo: Math.max(a5 * r5, c4 * i6) * yn[3] / yn[2], text: Math.max(12 * r5, c4 * s4) };
  }
  function Dn(e5, t4, n4, r5 = 0, i6 = 1, a5 = false, o5 = false) {
    let s4 = En(t4, n4, a5, i6);
    e5.save(), o5 || (e5.shadowColor = `rgba(0,0,0,.55)`, e5.shadowBlur = s4.logo * 0.12), Tn(e5, s4.right, s4.top ? s4.y + s4.logo : s4.y, s4.logo, o5 ? `#fff` : `rgba(255,255,255,.95)`, r5, vn, o5 ? 9 : 0), e5.restore();
  }
  function On(e5, t4, n4, r5, i6 = 1, a5 = false) {
    let o5 = En(t4, n4, a5, i6);
    e5.save(), e5.shadowColor = `rgba(0,0,0,.6)`, e5.shadowBlur = o5.text * 0.25, e5.font = `600 ${o5.text}px system-ui, sans-serif`, e5.textAlign = `right`, e5.textBaseline = o5.top ? `top` : `bottom`, e5.fillStyle = `rgba(255,255,255,.85)`, e5.fillText(r5, o5.right, o5.y), e5.restore();
  }
  var kn = 4;
  var An = /* @__PURE__ */ new Map();
  function jn(e5, t4) {
    return typeof OffscreenCanvas > `u` ? Object.assign(document.createElement(`canvas`), { width: e5, height: t4 }) : new OffscreenCanvas(e5, t4);
  }
  function Mn(e5, t4, n4) {
    let r5 = Math.round(wn(n4) * 10), i6 = `${t4.toFixed(2)}:${r5}`, a5 = An.get(i6);
    if (a5) return a5;
    let { centerAlpha: o5, centerRim: s4, centerEdge: c4 } = Cn, l4 = Math.ceil(e5) + 8, u2 = Math.ceil(t4) + 8, d4 = e5 + kn, f4 = t4 + kn, p4 = jn(l4, u2), m4 = p4.getContext(`2d`);
    Tn(m4, d4, f4, t4, `#000`, n4, `#000`, c4, `#000`), m4.globalCompositeOperation = `destination-out`, Tn(m4, d4, f4, t4, `#000`, n4, `#000`), a5 = jn(l4, u2);
    let h4 = a5.getContext(`2d`);
    return h4.globalAlpha = s4, h4.drawImage(p4, 0, 0), h4.globalAlpha = o5, Tn(h4, d4, f4, t4, `#fff`, n4, `#fff`), An.size > 64 && An.clear(), An.set(i6, a5), a5;
  }
  function Nn(e5, t4, n4, r5 = 0, i6 = 1, a5 = false) {
    let { center: o5, centerY: s4 } = Cn, c4 = Math.min(t4, n4) * o5, l4 = c4 * yn[3] / yn[2];
    e5.drawImage(Mn(c4, l4, r5), (t4 - c4) / 2 - kn, n4 * s4 - l4 / 2 - kn), Dn(e5, t4, n4, r5, i6, a5);
  }

  // node_modules/.pnpm/@livliv-dev+player@0.6.2/node_modules/@livliv-dev/player/dist/chunks/feel-SMCmvFPu.js
  var e3 = (e5) => typeof e5 == `number` && Number.isFinite(e5) && e5 >= 0 ? e5 : 1;

  // node_modules/.pnpm/@livliv-dev+player@0.6.2/node_modules/@livliv-dev/player/dist/chunks/errors-ohqiRK3N.js
  var e4 = class extends Error {
    code;
    status;
    constructor(e5, t4, n4 = {}) {
      super(t4, n4.cause === void 0 ? void 0 : { cause: n4.cause }), this.name = `LivLivError`, this.code = e5, n4.status !== void 0 && (this.status = n4.status);
    }
  };

  // node_modules/.pnpm/@livliv-dev+player@0.6.2/node_modules/@livliv-dev/player/dist/chunks/profile-Y501HTxX.js
  var t2 = [`angleX`, `angleY`, `angleZ`, `eyeLOpen`, `eyeROpen`, `eyeBallX`, `eyeBallY`, `browLY`, `browRY`, `mouthOpen`, `smile`, `bodyX`];
  var n2 = (e5, t4, n4) => Math.max(t4, Math.min(n4, e5));
  function r3(t4) {
    return { input: [...t[t4]], output: [...t[t4]], smoothing: 0, curve: 1 };
  }
  function i3(i6) {
    if (!i6 || typeof i6 != `object` || Array.isArray(i6)) return {};
    let a5 = {};
    for (let o5 of t2) {
      let t4 = i6[o5];
      if (!t4 || typeof t4 != `object` || Array.isArray(t4)) continue;
      let s4 = t4, c4 = r3(o5), [l4, u2] = t[o5], d4 = (e5) => Array.isArray(e5) && e5.length === 2 && e5.every((e6) => typeof e6 == `number` && Number.isFinite(e6)) ? [n2(e5[0], l4, u2), n2(e5[1], l4, u2)] : null, f4 = d4(s4.input), p4 = d4(s4.output);
      f4 && f4[1] - f4[0] > 1e-6 && (c4.input = f4), p4 && (c4.output = p4), typeof s4.smoothing == `number` && Number.isFinite(s4.smoothing) && (c4.smoothing = n2(s4.smoothing, 0, 1)), typeof s4.curve == `number` && Number.isFinite(s4.curve) && (c4.curve = n2(s4.curve, 0.2, 3)), a5[o5] = c4;
    }
    return a5;
  }
  var a3 = class {
    rules = {};
    previous = {};
    last = null;
    constructor(e5) {
      this.profile = e5 ?? {};
    }
    get profile() {
      return i3(this.rules);
    }
    set profile(e5) {
      let n4 = i3(e5);
      for (let e6 of t2) JSON.stringify(n4[e6]) !== JSON.stringify(this.rules[e6]) && delete this.previous[e6];
      this.rules = n4;
    }
    get sample() {
      return this.last && { input: { ...this.last.input }, output: { ...this.last.output } };
    }
    apply(e5, t4) {
      let r5 = { ...e5 };
      for (let i6 of Object.keys(this.rules)) {
        let a5 = this.rules[i6], [o5, s4] = a5.input, c4 = n2((e5[i6] - o5) / (s4 - o5), 0, 1);
        if (o5 < 0 && s4 > 0) {
          let e6 = -o5 / (s4 - o5);
          c4 = c4 < e6 ? e6 - e6 * ((e6 - c4) / e6) ** +a5.curve : e6 + (1 - e6) * ((c4 - e6) / (1 - e6)) ** a5.curve;
        } else c4 **= +a5.curve;
        let l4 = a5.output[0] + c4 * (a5.output[1] - a5.output[0]), u2 = this.previous[i6] ?? l4, d4 = a5.smoothing ? 1 - Math.exp(-Math.max(0, t4) / (0.5 * a5.smoothing)) : 1;
        r5[i6] = this.previous[i6] = u2 + (l4 - u2) * d4;
      }
      return this.last = { input: { ...e5 }, output: r5 }, r5;
    }
    reset() {
      this.previous = {}, this.last = null;
    }
  };

  // node_modules/.pnpm/@livliv-dev+player@0.6.2/node_modules/@livliv-dev/player/dist/chunks/base-h6_rTV4F.js
  var d2 = [`angleX`, `angleY`, `angleZ`, `eyeLOpen`, `eyeROpen`, `eyeBallX`, `eyeBallY`, `browLY`, `browRY`, `bodyX`, `bodyZ`, `breath`];
  var f2 = (e5, t4, n4) => Math.min(n4, Math.max(t4, e5));
  var p2 = 0.4;
  var m2 = class {
    lv = new ae();
    P = e();
    turn = { x: 0, y: 0 };
    held = false;
    resumed = null;
    constructor() {
      typeof matchMedia < `u` && matchMedia(`(prefers-reduced-motion: reduce)`).matches && (this.lv.moves = 0);
    }
    apply(e5, t4, n4, r5) {
      let i6 = this.lv;
      i6.busy = r5.busy, i6.tracked = r5.tracked, i6.faceFree = r5.faceFree, i6.hold = !!r5.hold, i6.look = this.turn, i6.apply(this.P, t4, n4);
      let a5 = this.resumed, o5 = a5 ? Math.min(1, Math.max(0, (t4 - a5.t) / p2)) : 1, s4 = o5 * o5 * (3 - 2 * o5);
      a5 && s4 >= 1 && (this.resumed = null);
      for (let t5 of d2) e5[t5] = a5 && s4 < 1 ? a5.from[t5] + (this.P[t5] - a5.from[t5]) * s4 : this.P[t5];
      e5.smile = Math.max(e5.smile, this.P.smile);
    }
    resume(e5, t4) {
      this.lv.startFrom(e5);
      for (let t5 of [`eyeBallX`, `eyeBallY`, `browLY`, `browRY`]) this.P[t5] = e5[t5];
      this.resumed = { from: { ...e5 }, t: t4 };
    }
    shown(e5) {
      this.lv.shown.x = e5.angleX, this.lv.shown.z = e5.angleZ;
    }
    pointer(e5, n4, r5, i6, a5, o5) {
      this.held || this.lv.hold || (ie(this.lv, e5, n4, r5, i6, a5, o5), o5 && (this.turn = { x: f2((n4 / Math.max(1, i6) - 0.5) * 2, -1, 1), y: f2(-(r5 / Math.max(1, a5) - 0.3) * 1.6, -1, 1) }));
    }
    leave() {
      !this.held && !this.lv.hold && (this.lv.pointer.on = false), this.turn = { x: 0, y: 0 };
    }
    lookAt(e5, t4, n4, r5, i6) {
      this.held = false, t4 === null ? (this.lv.pointer = { ...this.lv.pointer, on: false, keep: false }, this.turn = { x: 0, y: 0 }) : (this.pointer(e5, (t4 + 1) / 2 * r5, (1 - n4) / 2 * i6, r5, i6, true), this.lv.pointer.keep = true, this.held = true, this.turn = { x: t4, y: n4 });
    }
    blink(e5) {
      this.lv.nextBlink = Math.min(this.lv.nextBlink, e5);
    }
  };
  var h2 = /* @__PURE__ */ new WeakSet();
  var g2 = /* @__PURE__ */ new WeakMap();
  function _2(e5, t4) {
    if (!t4 || h2.has(e5) || g2.has(e5)) return;
    let n4 = setTimeout(() => {
      g2.delete(e5), h2.add(e5), t4.getExtension(`WEBGL_lose_context`)?.loseContext();
    });
    g2.set(e5, () => clearTimeout(n4));
  }
  function v2(e5) {
    if (g2.get(e5)?.(), g2.delete(e5), h2.has(e5)) throw new e4(`released`, `LivLiv: this canvas gave up its WebGL context with dispose({ release: true }): use a new canvas`);
  }
  var y2 = (e5, t4, n4) => Math.min(n4, Math.max(t4, e5));
  var b2 = (e5) => new DOMException(`LivLiv: ${e5}`, `AbortError`);
  var x2 = () => new e4(`context-lost`, `LivLiv: this canvas has lost its WebGL context: use a new canvas and a new player`);
  async function S(e5, t4, n4 = (e6) => e6) {
    let r5 = e5.headers.get(`content-encoding`) ? 0 : Number(e5.headers.get(`content-length`)) || 0;
    if (!e5.body) return e5.blob();
    let i6 = e5.body.getReader(), a5 = [], o5 = 0;
    for (; ; ) {
      let { done: e6, value: s4 } = await i6.read();
      if (e6) break;
      a5.push(s4), o5 += s4.byteLength, r5 && t4.progress(n4(Math.min(1, o5 / r5)));
    }
    return new Blob(a5);
  }
  var C = e();
  var w2 = Object.keys(t);
  function T(e5) {
    for (let t4 of w2) {
      let n4 = +e5[t4];
      e5[t4] = n4 === n4 ? y2(n4, t[t4][0], t[t4][1]) : C[t4];
    }
  }
  var E2 = (e5, t4) => typeof e5 == `number` && Number.isFinite(e5) ? e5 : t4;
  var D2 = /* @__PURE__ */ new WeakMap();
  function O2(e5, t4) {
    D2.set(e5, t4);
  }
  var k2 = [`frame`, `whole`, `knee`];
  var A2 = class {
    canvas;
    params = e();
    idle;
    bodyMotion = 1;
    followPointer;
    renderWhenHidden;
    view = { x: 0, y: 0, zoom: 1, head: false, fit: `frame` };
    lang;
    onContextLost;
    onFrame;
    replaying = false;
    replaySize = null;
    renderSize = null;
    info = null;
    get blinkHold() {
      return 0;
    }
    disposed = false;
    idler = new m2();
    parameterFilter = new a3();
    was = { tracked: false, mouth: 0 };
    idleGap = false;
    actions = new re();
    drivers = [];
    expr = {};
    smile = 0;
    raf = 0;
    last = 0;
    visible = true;
    io;
    queue = Promise.resolve();
    lost = false;
    running = null;
    posterOver = null;
    frame;
    ground = { crouch: 0, dip: 0, talk: 0 };
    constructor(e5, t4, n4) {
      this.canvas = e5, this.parameterProfile = n4.parameterProfile ?? {}, this.idle = n4.idle ?? true, this.followPointer = n4.followPointer ?? `page`, this.lang = n4.lang || L(), this.renderWhenHidden = n4.renderWhenHidden ?? false, this.frame = { params: t4, dt: 0, time: 0, tracked: false, move: { x: 0, y: 0, s: 1 }, talk: 0, grounded: false, add(e6) {
        for (let [n5, r5] of Object.entries(e6)) r5 && (t4[n5] = y2(t4[n5] + r5, t[n5][0], t[n5][1]));
      } }, addEventListener(`pointermove`, this.onMove), document.addEventListener(`pointerleave`, this.onLeave), e5.addEventListener(`webglcontextlost`, this.onLost), typeof IntersectionObserver < `u` && (this.io = new IntersectionObserver((e6) => {
        this.visible = e6[e6.length - 1].isIntersecting;
      }), this.io.observe(e5)), (n4.autoplay ?? true) && this.play();
    }
    get grounded() {
      return false;
    }
    place(e5) {
      let t4 = this.frame;
      t4.move.y = t4.move.y + t4.talk + e5, this.ground.crouch = 0, this.ground.dip = 0, this.ground.talk = 0;
    }
    get contextLost() {
      return this.lost || !!this.gl?.isContextLost();
    }
    get model() {
      return this.info;
    }
    get tuning() {
      let e5 = this.feel;
      return this.feelView?.of !== e5 && (this.feelView = { of: e5, view: Object.freeze({ ...e5 }) }), this.feelView.view;
    }
    feelView = null;
    setTuning(e5) {
      if (!e5 || typeof e5 != `object` || Array.isArray(e5)) throw TypeError(`LivLiv: setTuning takes an object of feel settings`);
      let t4 = Object.entries(e5);
      for (let [e6, n5] of t4) {
        if (!c.includes(e6)) throw TypeError(`LivLiv: setTuning: "${e6}" is not a feel setting (${c.join(`, `)})`);
        if (n5 != null && !(typeof n5 == `number` && Number.isFinite(n5) && n5 >= 0)) throw TypeError(`LivLiv: setTuning: ${e6} must be a number from 0 up, not ${String(n5)}`);
      }
      let n4 = this.feel, r5 = this.ownFeel, i6 = [], a5 = e3(n4.blink), l4 = s();
      for (let [e6, a6] of t4) {
        let t5 = n4[e6];
        a6 == null ? r5[e6] === void 0 ? e6 in l4 ? n4[e6] = 1 : delete n4[e6] : n4[e6] = r5[e6] : n4[e6] = Math.min(10, a6), Object.is(t5, n4[e6]) || i6.push(e6);
      }
      let u2 = this.idler.lv, d4 = this.clock, f4 = (e6) => Math.max(0.2, e6);
      i6.includes(`blink`) && u2.blinkT < 0 && u2.nextBlink > d4 && (u2.nextBlink = d4 + (u2.nextBlink - d4) * f4(a5) / f4(e3(n4.blink))), i6.length && (this.feelView = null, this.retuned(i6));
    }
    retuned(e5) {
    }
    get expressions() {
      return this.info?.expressions ?? [];
    }
    get playing() {
      return this.raf !== 0;
    }
    start({ signal: e5, onProgress: t4, poster: n4 }, r5) {
      let i6, a5, o5 = new Promise((e6, t5) => {
        i6 = e6, a5 = t5;
      }), s4 = (e6) => {
        e6?.name === `AbortError` && o5.catch(() => {
        }), a5(e6);
      };
      if (e5?.aborted) return s4(e5.reason), o5;
      if (this.disposed) return s4(b2(`the player was disposed`)), o5;
      if (this.contextLost) return s4(x2()), o5;
      this.running?.abort(b2(`a newer load took its place`));
      let c4 = this.running = new AbortController(), l4 = () => c4.abort(e5.reason);
      e5?.addEventListener(`abort`, l4, { once: true }), this.setPoster(n4);
      let u2 = (e6) => {
        try {
          t4?.(e6);
        } catch (e7) {
          console.error(e7);
        }
      }, d4 = -1, f4 = false, p4 = { signal: c4.signal, progress(e6) {
        e6 > d4 && !f4 && (d4 = e6, u2({ step: `download`, progress: e6 }));
      }, build() {
        f4 || (d4 >= 0 && d4 < 1 && u2({ step: `download`, progress: 1 }), f4 = true, u2({ step: `build` }));
      } }, m4 = () => {
        e5?.removeEventListener(`abort`, l4), this.running === c4 && (this.running = null);
      };
      return r5(p4).then((e6) => {
        m4(), i6(e6);
      }, (e6) => {
        let t5 = this.running === c4;
        m4(), t5 && this.setPoster(), s4(c4.signal.aborted ? c4.signal.reason : e6);
      }), o5;
    }
    setPoster(e5) {
      let t4 = this.canvas.style;
      if (this.posterOver) {
        for (let [e6, n5] of Object.entries(this.posterOver)) t4.setProperty(e6, n5);
        this.posterOver = null;
      }
      if (!e5 || this.info) return;
      let n4 = { "background-image": `url(${JSON.stringify(String(e5))})`, "background-position": `center`, "background-size": `contain`, "background-repeat": `no-repeat` };
      this.posterOver = Object.fromEntries(Object.keys(n4).map((e6) => [e6, t4.getPropertyValue(e6)]));
      for (let [e6, r5] of Object.entries(n4)) t4.setProperty(e6, r5);
    }
    inTurn(e5) {
      let t4 = this.queue.then(e5);
      return this.queue = t4.catch(() => {
      }), t4;
    }
    neutral(e5 = false, t4 = () => false) {
      if (this.replaying = false, e5) for (let e6 of Object.keys(this.expr)) t4(e6) || delete this.expr[e6];
      else this.expr = {}, this.smile = 0, this.parameterFilter.reset(), this.ground = { crouch: 0, dip: 0, talk: 0 };
    }
    get parameterProfile() {
      return this.parameterFilter.profile;
    }
    set parameterProfile(e5) {
      this.parameterFilter.profile = e5;
    }
    get parameterSample() {
      return this.parameterFilter.sample;
    }
    setExpression(e5, t4 = 1) {
      if (e5 !== null && !this.expressions.some((t5) => t5.id === e5)) return false;
      let n4 = y2(t4, 0, 1);
      return this.smile = e5 === `smile` ? n4 : 0, this.expr = e5 === null || e5 === `smile` ? {} : { [e5]: n4 }, true;
    }
    act(e5, t4 = 1) {
      if (e5 === `away`) throw TypeError(`LivLiv: act('away') is setAway(true) now`);
      this.actions.play(e5, t4);
    }
    setAway(e5) {
      this.actions.setAway(e5);
    }
    lookAt(e5, t4 = 0) {
      this.idler.lookAt(this.seen(), e5 === null ? null : y2(e5, -1, 1), y2(t4, -1, 1), this.canvas.clientWidth, this.canvas.clientHeight);
    }
    blink() {
      this.idler.blink(this.clock);
    }
    use(e5) {
      return this.disposed ? (e5.dispose?.(), () => {
      }) : (this.drivers.push(e5), this.drivers.sort((e6, t4) => (e6.order ?? 0) - (t4.order ?? 0)), () => {
        let t4 = this.drivers.indexOf(e5);
        t4 >= 0 && (this.drivers.splice(t4, 1), e5.dispose?.());
      });
    }
    play() {
      if (this.raf || this.disposed) return;
      this.replaying = false, this.last = performance.now();
      let e5 = (t4) => {
        this.raf = requestAnimationFrame(e5);
        let n4 = Math.min(0.05, (t4 - this.last) / 1e3);
        this.last = t4, (this.visible || this.renderWhenHidden) && this.draw(n4);
      };
      this.raf = requestAnimationFrame(e5);
    }
    pause() {
      cancelAnimationFrame(this.raf), this.raf = 0;
    }
    resize() {
      this.replaying ? this.renderPose(this.getPose()) : this.draw(0);
    }
    snapshot() {
      return this.replaying ? this.renderPose(this.getPose(), 0, this.replaySize ?? void 0) : this.draw(0), this.canvas.toDataURL(`image/png`);
    }
    getPose() {
      let e5 = { params: { ...this.frame.params }, move: { ...this.frame.move }, expr: { ...this.shownExpr }, view: { ...this.view } };
      return this.grounded && Object.assign(e5, this.ground), e5;
    }
    renderPose(e5, t4 = 0, n4) {
      if (this.playing) throw TypeError(`LivLiv: pause the player before rendering a recorded pose`);
      if (!Number.isFinite(t4) || t4 < 0 || n4 && (n4.length !== 2 || n4.some((e6) => !Number.isInteger(e6) || e6 < 1))) throw TypeError(`LivLiv: renderPose needs a nonnegative dt and positive integer output dimensions`);
      if (!this.drawable || this.disposed || this.contextLost) return;
      let r5 = this.frame, i6 = this.view, a5 = e5.move, o5 = e5.view;
      Object.assign(r5.params, e5.params), T(r5.params), Object.assign(r5.move, { x: E2(a5?.x, 0), y: E2(a5?.y, 0), s: E2(a5?.s, 1) });
      let s4 = this.grounded, c4 = (e6) => s4 ? y2(E2(e6, 0), -0.15, 0) : 0;
      s4 && (r5.move.y = Math.max(0, r5.move.y)), this.ground = { crouch: c4(e5.crouch), dip: c4(e5.dip), talk: c4(e5.talk) }, Object.assign(i6, { x: E2(o5?.x, i6.x), y: E2(o5?.y, i6.y), zoom: E2(o5?.zoom, i6.zoom), head: typeof o5?.head == `boolean` ? o5.head : i6.head, fit: k2.includes(o5?.fit) ? o5.fit : i6.fit });
      let l4 = this.shownExpr;
      for (let e6 of Object.keys(l4)) delete l4[e6];
      for (let [t5, n5] of Object.entries(e5.expr ?? {})) l4[t5] = y2(E2(n5, 0), 0, 1);
      this.replaying = true, this.replaySize = n4 ?? null, this.renderSize = this.replaySize, D2.get(this)?.frame(false, 0);
      try {
        this.show(t4);
      } finally {
        this.renderSize = null;
      }
      this.onFrame?.(this.getPose());
    }
    dispose({ release: e5 = false } = {}) {
      let t4 = this.gl;
      this.stop(), e5 && _2(this.canvas, t4);
    }
    stop() {
      if (!this.disposed) {
        this.pause(), this.disposed = true, this.running?.abort(b2(`the player was disposed`)), this.setPoster(), removeEventListener(`pointermove`, this.onMove), document.removeEventListener(`pointerleave`, this.onLeave), this.canvas.removeEventListener(`webglcontextlost`, this.onLost), this.io?.disconnect();
        for (let e5 of this.drivers.splice(0)) e5.dispose?.();
        this.onFrame = void 0, this.free(), this.info = null;
      }
    }
    draw(e5) {
      if (!this.drawable || this.disposed || this.contextLost) return;
      let t4 = this.frame, n4 = t4.params, r5 = this.clock, i6 = this.shownExpr, a5 = this.actions;
      if (this.idler.shown(n4), Object.assign(n4, this.params), this.idler.lv.blinkRate = e3(this.feel.blink), this.idler.lv.blinkHold = this.blinkHold, this.idle && this.idleGap) {
        let e6 = { ...n4 };
        T(e6), this.idler.resume(e6, r5), this.idleGap = false;
      } else this.idle || (this.idleGap = true);
      let o5 = D2.get(this);
      this.idle && this.idler.apply(n4, r5, e5, { busy: a5.busy || this.was.mouth > 0.05, tracked: this.was.tracked, hold: o5?.holding() ?? false, faceFree: !this.smile && !Object.values(i6).some((e6) => e6 > 0.02) && !o5?.reacting() }), Object.assign(t4, { dt: e5, time: r5, tracked: false, talk: 0, grounded: this.grounded }), Object.assign(t4.move, { x: 0, y: 0, s: 1 });
      for (let e6 of this.drivers) e6.update(t4, this);
      this.was = { tracked: t4.tracked, mouth: n4.mouthOpen }, a5.grounded = t4.grounded, t4.add(a5.update(e5));
      let s4 = Number.isFinite(this.bodyMotion) ? y2(this.bodyMotion, 0, 1) : 1;
      if (n4.bodyX *= s4, n4.bodyZ *= s4, this.smile && (n4.smile = Math.max(n4.smile, this.smile)), o5?.frame(this.smile > 0.02, a5.awayW), a5.awayW) for (let [e6, t5] of Object.entries(a5.awayPose(r5))) n4[e6] += (t5 - n4[e6]) * a5.awayW;
      T(n4), Object.assign(n4, this.parameterFilter.apply(n4, e5));
      for (let e6 of Object.keys(this.expr)) e6 in i6 || (i6[e6] = 0);
      for (let t5 of Object.keys(i6)) i6[t5] += ((this.expr[t5] ?? 0) * (1 - a5.awayW) - i6[t5]) * Math.min(1, e5 * 8);
      let l4 = t4.move;
      l4.x = E2(l4.x, 0), l4.y = E2(l4.y, 0), l4.s = E2(l4.s, 1), t4.talk = E2(t4.talk, 0), this.place(a5.y), this.show(e5), this.onFrame?.(this.getPose()), this.posterOver && this.setPoster();
    }
    onMove = (e5) => {
      if (!this.followPointer) return;
      let t4 = this.canvas.getBoundingClientRect(), n4 = !(e5.clientX < t4.left || e5.clientX > t4.right || e5.clientY < t4.top || e5.clientY > t4.bottom);
      this.idler.pointer(this.seen(), e5.clientX - t4.left, e5.clientY - t4.top, t4.width, t4.height, this.followPointer === `page` || n4);
    };
    onLeave = () => this.idler.leave();
    onLost = () => {
      this.lost = true, this.running?.abort(x2()), this.onContextLost?.();
    };
  };

  // node_modules/.pnpm/@livliv-dev+player@0.6.2/node_modules/@livliv-dev/player/dist/index.js
  var T2 = { entries: 2048, bytes: 256 * 2 ** 20, modelJson: D.modelJson, keyforms: D.keyforms };
  var E3 = (e5, t4 = `invalid`) => new e4(t4, `LivLiv: ${e5}`);
  var D3 = { webp: `image/webp`, png: `image/png`, jpg: `image/jpeg`, jpeg: `image/jpeg`, json: `application/json` };
  async function O3(e5) {
    let t4 = new Uint8Array(await e5.slice(0, 4).arrayBuffer());
    return t4.length === 4 && t4[0] === 80 && t4[1] === 75 && (t4[2] === 3 && t4[3] === 4 || t4[2] === 5 && t4[3] === 6);
  }
  var k3 = (e5) => e5.startsWith(`/`) || /^[A-Za-z]:/.test(e5) || e5.split(`/`).some((e6) => e6 === `..` || e6 === `.`);
  async function A3(e5, t4) {
    t4?.throwIfAborted();
    let n4 = Math.min(e5.size, 65557), r5 = new DataView(await e5.slice(e5.size - n4).arrayBuffer()), i6 = -1;
    for (let e6 = r5.byteLength - 22; e6 >= 0; e6--) if (r5.getUint32(e6, true) === 101010256) {
      i6 = e6;
      break;
    }
    if (i6 < 0) throw E3(`this is not a ZIP (no end record)`, `not-a-model`);
    let a5 = r5.getUint16(i6 + 10, true), o5 = r5.getUint32(i6 + 12, true), s4 = r5.getUint32(i6 + 16, true);
    if (a5 === 65535 || o5 === 4294967295 || s4 === 4294967295) throw E3(`ZIP64 packages are not supported`, `too-large`);
    if (a5 > T2.entries) throw E3(`the package has ${a5} entries, more than ${T2.entries}`, `too-large`);
    let c4 = new DataView(await e5.slice(s4, s4 + o5).arrayBuffer()), l4 = new TextDecoder(), u2 = /* @__PURE__ */ new Map(), d4 = 0;
    for (let n5 = 0, r6 = 0; r6 < a5; r6++) {
      if (t4?.throwIfAborted(), n5 + 46 > c4.byteLength || c4.getUint32(n5, true) !== 33639248) throw E3(`the package is damaged (central directory)`);
      let r7 = c4.getUint16(n5 + 8, true), i7 = c4.getUint16(n5 + 10, true), a6 = c4.getUint32(n5 + 20, true), o6 = c4.getUint32(n5 + 24, true), s5 = c4.getUint16(n5 + 28, true), f4 = c4.getUint16(n5 + 30, true), p4 = c4.getUint16(n5 + 32, true), m4 = c4.getUint32(n5 + 42, true), h4 = l4.decode(new Uint8Array(c4.buffer, c4.byteOffset + n5 + 46, s5));
      n5 += 46 + s5 + f4 + p4;
      let g4 = h4.replace(/\\/g, `/`), _4 = g4.slice(g4.lastIndexOf(`/`) + 1);
      if (g4.endsWith(`/`) || g4.startsWith(`__MACOSX/`) || _4.startsWith(`._`) || _4 === `.DS_Store` || _4 === `Thumbs.db`) continue;
      if (k3(g4)) throw E3(`the package holds a path outside itself: ${h4}`);
      if (r7 & 1) throw E3(`${g4} is encrypted`);
      if (u2.has(g4)) throw E3(`${g4} is in the package twice`);
      let v4 = _4 === `keyforms.json`;
      if (o6 > (_4 === `model.json` ? T2.modelJson : v4 ? T2.keyforms : T2.bytes) || (d4 += o6) > T2.bytes) throw E3(`${g4} is too large (${o6} bytes)`, `too-large`);
      let y4 = new DataView(await e5.slice(m4, m4 + 30).arrayBuffer());
      if (y4.byteLength < 30 || y4.getUint32(0, true) !== 67324752) throw E3(`the package is damaged (${g4})`);
      let b4 = m4 + 30 + y4.getUint16(26, true) + y4.getUint16(28, true), x4 = e5.slice(b4, b4 + a6), S4 = D3[_4.slice(_4.lastIndexOf(`.`) + 1).toLowerCase()] || ``;
      if (b4 + a6 > e5.size) throw E3(`the package is damaged (${g4} runs past its end)`);
      if (i7 === 0) {
        if (a6 !== o6) throw E3(`the package is damaged (${g4})`);
        u2.set(g4, x4.slice(0, a6, S4));
      } else if (i7 === 8) {
        if (!M2()) {
          if (v4) {
            console.warn(`LivLiv: this browser cannot inflate ${g4}; the character plays without it`);
            continue;
          }
          throw E3(`this browser cannot open the compressed ${g4} (no DecompressionStream): store it uncompressed`, `missing-feature`);
        }
        u2.set(g4, await N2(x4, o6, g4, S4, t4));
      } else throw E3(`${g4} uses ZIP method ${i7}; a package stores its files or deflates them`);
    }
    return t4?.throwIfAborted(), u2;
  }
  var j2;
  function M2() {
    if (j2 === void 0) try {
      j2 = typeof DecompressionStream < `u` && !!new DecompressionStream(`deflate-raw`);
    } catch {
      j2 = false;
    }
    return j2;
  }
  async function N2(e5, t4, n4, r5, i6) {
    let a5 = e5.stream().pipeThrough(new DecompressionStream(`deflate-raw`)).getReader(), o5 = [], s4 = 0;
    try {
      for (; ; ) {
        i6?.throwIfAborted();
        let { done: e6, value: r6 } = await a5.read();
        if (e6) break;
        if (s4 += r6.length, s4 > t4) throw a5.cancel(), E3(`${n4} inflates past its ${t4} bytes`);
        o5.push(r6);
      }
    } catch (e6) {
      throw i6?.aborted ? (await a5.cancel(i6.reason), i6.reason) : e6.message?.startsWith(n4) ? e6 : E3(`the package is damaged (${n4}: ${e6.message})`);
    }
    if (s4 !== t4) throw E3(`the package is damaged (${n4}: ${s4} bytes, ${t4} expected)`);
    return new Blob(o5, { type: r5 });
  }
  function L3(e5) {
    let t4;
    for (let n4 of e5) (n4 === `model.json` || n4.endsWith(`/model.json`)) && (t4 === void 0 || n4.length < t4.length) && (t4 = n4);
    return t4;
  }
  var B3 = `#version 300 es
in vec2 aPos; out vec2 vUv;
void main(){ vUv=vec2(aPos.x*.5+.5,.5-aPos.y*.5); gl_Position=vec4(aPos,0.,1.); }`;
  var V3 = `#version 300 es
precision mediump float; in vec2 vUv; uniform sampler2D uTex; out vec4 o;
void main(){ o=texture(uTex,vUv); }`;
  var H3 = class {
    logo = false;
    text = null;
    gl;
    prog;
    vao;
    buf;
    tex;
    c = document.createElement(`canvas`);
    drawn = ``;
    constructor(e5) {
      this.gl = e5;
      let t4 = (t5, n5) => {
        let r5 = e5.createShader(t5);
        return e5.shaderSource(r5, n5), e5.compileShader(r5), r5;
      }, n4 = this.prog = e5.createProgram();
      e5.attachShader(n4, t4(e5.VERTEX_SHADER, B3)), e5.attachShader(n4, t4(e5.FRAGMENT_SHADER, V3)), e5.bindAttribLocation(n4, 0, `aPos`), e5.linkProgram(n4), this.vao = e5.createVertexArray(), e5.bindVertexArray(this.vao), this.buf = e5.createBuffer(), e5.bindBuffer(e5.ARRAY_BUFFER, this.buf), e5.bufferData(e5.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), e5.STATIC_DRAW), e5.enableVertexAttribArray(0), e5.vertexAttribPointer(0, 2, e5.FLOAT, false, 0, 0), e5.bindVertexArray(null), this.tex = e5.createTexture(), e5.bindTexture(e5.TEXTURE_2D, this.tex), e5.texParameteri(e5.TEXTURE_2D, e5.TEXTURE_MIN_FILTER, e5.LINEAR), e5.texParameteri(e5.TEXTURE_2D, e5.TEXTURE_MAG_FILTER, e5.LINEAR), e5.texParameteri(e5.TEXTURE_2D, e5.TEXTURE_WRAP_S, e5.CLAMP_TO_EDGE), e5.texParameteri(e5.TEXTURE_2D, e5.TEXTURE_WRAP_T, e5.CLAMP_TO_EDGE);
    }
    set(e5, t4, n4 = true) {
      this.logo = e5 === `livliv`, this.text = e5 === `text` ? t4 : null, this.center = n4;
    }
    center = true;
    draw(e5, t4) {
      let n4 = this.logo ? _n : this.text, r5 = this.gl;
      if (!n4) return;
      let i6 = r5.drawingBufferWidth, a5 = r5.drawingBufferHeight, o5 = `${i6}x${a5}:${t4}:${this.logo ? Math.round(wn(e5) * 10) : ``}:${this.logo}:${this.center}:${n4}`;
      if (r5.activeTexture(r5.TEXTURE0), r5.bindTexture(r5.TEXTURE_2D, this.tex), o5 !== this.drawn) {
        this.drawn = o5;
        let s4 = this.c;
        (s4.width !== i6 || s4.height !== a5) && (s4.width = i6, s4.height = a5);
        let c4 = s4.getContext(`2d`);
        c4.clearRect(0, 0, i6, a5), c4.save(), this.logo && this.center ? Nn(c4, i6, a5, e5, t4) : this.logo ? Dn(c4, i6, a5, e5, t4) : On(c4, i6, a5, n4, t4), c4.restore(), r5.pixelStorei(r5.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true), r5.texImage2D(r5.TEXTURE_2D, 0, r5.RGBA, r5.RGBA, r5.UNSIGNED_BYTE, s4);
      }
      r5.viewport(0, 0, i6, a5), r5.useProgram(this.prog), r5.disable(r5.STENCIL_TEST), r5.enable(r5.BLEND), r5.blendFunc(r5.ONE, r5.ONE_MINUS_SRC_ALPHA), r5.bindVertexArray(this.vao), r5.drawArrays(r5.TRIANGLE_STRIP, 0, 4), r5.bindVertexArray(null);
    }
    dispose() {
      let e5 = this.gl;
      e5.deleteTexture(this.tex), e5.deleteBuffer(this.buf), e5.deleteVertexArray(this.vao), e5.deleteProgram(this.prog);
    }
  };
  var W3 = { zh: `\u7B11`, "zh-Hant": `\u7B11`, en: `Smile`, ja: `\u7B11\u9854` };
  var G3 = `this browser has no WebGL2`;
  var K3 = class extends A2 {
    puppet;
    mark;
    static isSupported() {
      let e5 = document.createElement(`canvas`).getContext(`webgl2`);
      return e5?.getExtension(`WEBGL_lose_context`)?.loseContext(), !!e5;
    }
    constructor(e5, t4 = {}) {
      v2(e5);
      let n4;
      try {
        n4 = new Jt(e5);
      } catch (t5) {
        throw e5.getContext(`webgl2`)?.isContextLost() ? new e4(`context-lost`, `LivLiv: this canvas has lost its WebGL context: use a new canvas`, { cause: t5 }) : new e4(`no-webgl`, typeof WebGL2RenderingContext > `u` ? `LivLiv: this browser has no WebGL2` : t5.message === G3 ? `LivLiv: could not start WebGL2 on this canvas: it is turned off in this browser, or the canvas already draws in 2D` : `LivLiv: could not start WebGL2 on this canvas (${t5.message})`, { cause: t5 });
      }
      super(e5, n4.params, t4), this.puppet = n4, this.puppet.maxDpr = t4.maxPixelRatio ?? 2, this.partsSeed = t4.partsSeed ?? null, this.puppet.prewarm = true, this.mark = new H3(this.puppet.gl), O2(this, { holding: () => this.puppet.touching, reacting: () => !!this.puppet.touchReactionShown, frame: (e6, t5) => {
        this.puppet.smileChosen = e6, this.puppet.away = t5;
      } });
    }
    get partsSeed() {
      return this.puppet.partsSeed;
    }
    set partsSeed(e5) {
      this.puppet.partsSeed = typeof e5 == `number` && Number.isFinite(e5) ? e5 : null;
    }
    get maxPixelRatio() {
      return this.puppet.maxDpr;
    }
    set maxPixelRatio(e5) {
      this.puppet.maxDpr = e5;
    }
    get blinkHandover() {
      return this.puppet.blinkHandover;
    }
    set blinkHandover(e5) {
      this.puppet.blinkHandover = !!e5;
    }
    get gl() {
      return this.puppet.gl;
    }
    get drawable() {
      return !!this.puppet.model;
    }
    get clock() {
      return this.puppet.time;
    }
    get shownExpr() {
      return this.puppet.expr;
    }
    get feel() {
      return this.puppet.tuning;
    }
    get ownFeel() {
      return l(this.puppet.model);
    }
    get blinkHold() {
      return this.puppet.blinkHandover ? i : 0;
    }
    retunePending = false;
    retuned(e5) {
      e5.some((e6) => e6 === `turn` || e6 === `nod` || e6 === `fringe` || e6 === `hairRest`) && (this.retunePending = true);
    }
    seen() {
      return this.puppet;
    }
    canvasToModel(e5, t4) {
      return this.puppet.canvasToModel(e5, t4);
    }
    poke(e5, t4, n4 = 1) {
      return this.puppet.poke(e5, t4, n4);
    }
    touch(e5, t4, n4) {
      return this.puppet.touch(e5, t4, n4);
    }
    get touching() {
      return this.puppet.touching;
    }
    get touchReaction() {
      return this.puppet.touchReaction;
    }
    set touchReaction(e5) {
      this.puppet.touchReaction = e5;
    }
    get touchReactionShown() {
      return this.puppet.touchReactionShown;
    }
    load(e5, t4 = {}) {
      return this.start(t4, (n4) => this.loadNow(e5, n4, !!t4.continueMotion));
    }
    async loadNow(t4, n4, i6) {
      let a5 = this.puppet, { signal: o5 } = n4, s4 = null;
      if (typeof t4 == `string` || t4 instanceof URL) {
        let e5 = new URL(String(t4), document.baseURI);
        if (/\.(vrm|glb)$/i.test(e5.pathname)) throw J3();
        if (/\.(livliv|zip)$/i.test(e5.pathname)) {
          if (n4.progress(0), s4 = await X3(e5.href, n4), o5.aborted) throw o5.reason;
        } else n4.progress(0), await a5.load(e5.href, { pack: false, signal: o5, keepMotion: i6, onImage: (e6, t5) => {
          n4.progress(e6 / t5), e6 === t5 && n4.build();
        } }).catch((t5) => {
          throw q3(t5, e5.href);
        });
      } else s4 = t4;
      if (s4) {
        n4.build();
        let { model: e5, image: t5, keyforms: r5 } = await Z3(s4);
        if (o5.aborted) throw o5.reason;
        await a5.loadModel(e5, t5, { keyforms: r5, signal: o5, keepMotion: i6 }).catch((e6) => {
          throw q3(e6, `model.json`);
        });
      }
      if (this.disposed) throw a5.dispose(), b2(`the player was disposed`);
      if (a5.gl.isContextLost()) throw x2();
      let c4 = a5.model, l4 = c4.expressions || (c4.layers.some((e5) => e5.id === `expr_smile`) ? [{ id: `smile`, label: ``, labels: W3 }] : []);
      this.info = { name: c4.name, format: c4.format || `livemaker-puppet`, version: c4.version ?? 3, size: c4.canvas, fullBody: a5.grounded, expressions: l4.map(({ id: t5, label: n5, labels: i7, key: a6 }) => {
        let o6 = i7 || { [z(n5)]: n5 };
        return { id: t5, label: R(o6, this.lang, t5), labels: o6, ...a6 && /^[1-9]$/.test(a6) ? { hotkey: a6 } : {} };
      }), watermark: c4.watermark ?? null, meta: c4.meta ?? null, parts: a5.parts };
      let u2 = c4.meta ? c4.meta.watermark?.kind ?? `none` : c4.watermark === `LivLiv` ? `livliv` : c4.watermark ? `text` : `none`;
      return this.mark.set(u2, c4.watermark ?? null, c4.meta?.watermark?.center !== false), this.retunePending = false, this.neutral(i6, (e5) => this.info.expressions.some((t5) => t5.id === e5)), this.playing || this.resize(), this.info;
    }
    getAnchor(e5) {
      return this.info && !this.disposed ? this.puppet.anchor(e5) : null;
    }
    get grounded() {
      return this.puppet.grounded;
    }
    place(e5) {
      let t4 = this.puppet, n4 = this.frame;
      t4.grounded ? (t4.setMove(n4.move.x, n4.move.s, n4.talk, e5, n4.move.y), n4.move.y = t4.move.y, this.ground = { crouch: t4.crouch, dip: t4.dip, talk: n4.talk }) : super.place(e5);
    }
    show(e5) {
      let t4 = this.puppet, n4 = this.frame, r5 = this.view, i6 = this.ground;
      this.retunePending && (this.retunePending = false, t4.retune()), t4.view = { x: r5.x, y: r5.y, s: r5.zoom }, t4.focusHead = r5.head, t4.fit = r5.fit === `whole` || r5.fit === `knee` ? r5.fit : `frame`, t4.move = { ...n4.move }, t4.crouch = i6.crouch, t4.dip = i6.dip, t4.size = this.renderSize, t4.update(e5), t4.render(), this.mark.draw(performance.now(), this.renderSize ? 1 : t4.gl.drawingBufferWidth / Math.max(1, this.canvas.clientWidth));
    }
    free() {
      let e5 = this.puppet.gl;
      this.puppet.dispose(), this.mark.dispose(), e5.deleteProgram(this.puppet.prog), e5.clearColor(0, 0, 0, 0), e5.clear(e5.COLOR_BUFFER_BIT);
    }
  };
  function q3(e5, t4) {
    let n4 = e5;
    if (n4 instanceof e4 || n4?.name === `AbortError`) return e5;
    let r5 = String(n4?.message || e5), i6 = e5;
    return n4?.status ? new e4(`http`, `LivLiv: could not load ${t4} (HTTP ${n4.status})`, { status: n4.status, cause: i6 }) : r5.startsWith(`image `) ? new e4(`missing-file`, `LivLiv: could not load the image ${r5.slice(6)}: it is missing, or on another origin that sends no CORS header`, { cause: i6 }) : n4 instanceof SyntaxError ? new e4(`not-a-model`, `LivLiv: ${t4} is not a model.json (${r5})`, { cause: i6 }) : n4 instanceof TypeError && /fetch|load failed|network/i.test(r5) ? new e4(`unreachable`, `LivLiv: could not load ${t4}: unreachable, or on another origin that sends no CORS header`, { cause: i6 }) : new e4(n4?.code ?? `invalid`, r5.startsWith(`LivLiv`) ? r5 : `LivLiv: ${r5}`, { cause: i6 });
  }
  var J3 = () => new e4(`not-a-model`, `LivLiv: this is a VRM or glTF file, and a Player plays LivLiv models: use a BodyPlayer with VrmBody (@livliv-dev/player/vrm)`);
  var Y3 = async (e5) => {
    let t4 = new DataView(await e5.slice(0, 4).arrayBuffer());
    return t4.byteLength === 4 && t4.getUint32(0, true) === 1179937895;
  };
  async function X3(e5, t4) {
    for (let n4 = true; ; n4 = false) try {
      let n5 = await fetch(e5, { signal: t4.signal });
      if (!n5.ok) throw Object.assign(/* @__PURE__ */ Error(`HTTP ${n5.status}`), { status: n5.status });
      return await S(n5, t4);
    } catch (r5) {
      if (t4.signal.aborted) throw r5;
      let i6 = r5.status;
      if (i6 && i6 < 500) throw q3(r5, e5);
      if (!n4) throw i6 ? q3(r5, e5) : new e4(`unreachable`, `LivLiv: could not load ${e5}: unreachable or the connection dropped, or on another origin that sends no CORS header`, { cause: r5 });
    }
  }
  async function Z3(e5) {
    let t4 = /* @__PURE__ */ new Map(), n4 = (e6) => e6.replace(/\\/g, `/`).replace(/^(\.\/|\/)+/, ``), r5 = async (e6) => {
      if (await Y3(e6)) throw J3();
      if (!await O3(e6)) throw new e4(`not-a-model`, `LivLiv: this file is not a .livliv package (not a ZIP)`);
      return A3(e6).catch((e7) => {
        throw q3(e7, `the package`);
      });
    };
    if (e5 instanceof Blob) (await r5(e5)).forEach((e6, n5) => t4.set(n5, e6));
    else if (e5 instanceof Map) e5.forEach((e6, r6) => t4.set(n4(r6), e6));
    else if (Symbol.iterator in e5) for (let r6 of e5) t4.set(n4(r6.webkitRelativePath || r6.name), r6);
    else for (let [r6, i7] of Object.entries(e5)) t4.set(n4(r6), i7);
    let i6 = (e6) => e6 === `model.json` || e6.endsWith(`/model.json`);
    if (!(e5 instanceof Blob) && ![...t4.keys()].some(i6)) {
      for (let e6 of t4.values()) if (await O3(e6)) {
        let n5 = await r5(e6);
        t4.clear(), n5.forEach((e7, n6) => t4.set(n6, e7));
        break;
      }
    }
    let a5 = L3(t4.keys());
    if (!a5 && [...t4.keys()].some((e6) => /\.(vrm|glb)$/i.test(e6))) throw J3();
    if (!a5) throw new e4(`missing-file`, `LivLiv: no model.json among the files`);
    let s4 = a5.slice(0, a5.length - 10);
    if (t4.get(a5).size > T2.modelJson) throw new e4(`too-large`, `LivLiv: ${a5} is larger than ${T2.modelJson} bytes`);
    let c4;
    try {
      c4 = F(JSON.parse(await t4.get(a5).text()));
    } catch (e6) {
      throw q3(e6, a5);
    }
    let l4 = /* @__PURE__ */ new Map();
    t4.forEach((e6, t5) => l4.set(t5.slice(t5.lastIndexOf(`/`) + 1), e6));
    let u2 = (e6) => t4.get(s4 + n4(e6)) ?? l4.get(e6.slice(e6.lastIndexOf(`/`) + 1)), d4 = (e6) => {
      let t5 = u2(e6);
      return t5 ? nn(t5) : Promise.reject(new e4(`missing-file`, `LivLiv: ${e6} is not among the files`));
    }, p4, m4 = c4.keyforms ? u2(c4.keyforms) : void 0;
    return m4 && m4.size <= T2.keyforms && (p4 = await m4.text().then((e6) => JSON.parse(e6)).catch(() => void 0)), c4.keyforms && !p4 && console.warn(`LivLiv: ${c4.keyforms} is missing or unreadable; the character plays on the rig alone`), { model: c4, image: d4, keyforms: p4 };
  }

  // node_modules/.pnpm/@livliv-dev+player@0.6.2/node_modules/@livliv-dev/player/dist/chunks/talk-evIzRAT7.js
  var t3 = [300, 900, 1800, 3500];
  var n3 = [250, 650, 650, 1300];
  var r4 = 15;
  var i4 = 10;
  var a4 = 3;
  var o3 = 8;
  var s3 = class {
    center = r4;
    value = 0;
    seen = 0;
    push(e5, r5, s4, c4) {
      let l4 = (t4, n4) => {
        let i6 = 1e-12;
        for (let a5 = Math.ceil(t4 / r5); a5 * r5 < n4 && a5 < e5.length; a5++) i6 += e5[a5];
        return i6;
      }, u2 = 10 * Math.log10(l4(t3[0], t3[1]) / l4(t3[2], t3[3])), d4 = 10 * Math.log10(l4(n3[0], n3[1]) / l4(n3[2], n3[3])), f4 = 0;
      if (s4 > 0.15) {
        if (s4 > 0.3) {
          this.seen += c4;
          let e7 = Math.min(1, c4 / Math.min(3, 0.3 + this.seen));
          this.center += (Math.min(24, Math.max(8, u2)) - this.center) * e7;
        }
        let e6 = (u2 - this.center) / i4, t4 = (this.center - u2) / a4 * Math.min(1, Math.max(0, (d4 - o3 + 4) / 4));
        f4 = Math.max(-1, Math.min(1, t4 > 0 ? t4 : -Math.max(0, e6)));
      }
      return this.value += (f4 - this.value) * Math.min(1, c4 / 0.035), this.value;
    }
    reset() {
      this.value = 0;
    }
  };
  function c3(e5, t4) {
    let n4 = e5.length;
    for (let r5 = 1, i6 = 0; r5 < n4; r5++) {
      let a5 = n4 >> 1;
      for (; i6 & a5; a5 >>= 1) i6 ^= a5;
      i6 ^= a5, r5 < i6 && ([e5[r5], e5[i6]] = [e5[i6], e5[r5]], [t4[r5], t4[i6]] = [t4[i6], t4[r5]]);
    }
    for (let r5 = 2; r5 <= n4; r5 <<= 1) {
      let i6 = -2 * Math.PI / r5, a5 = Math.cos(i6), o5 = Math.sin(i6);
      for (let i7 = 0; i7 < n4; i7 += r5) {
        let n5 = 1, s4 = 0;
        for (let c4 = 0; c4 < r5 / 2; c4++) {
          let l4 = i7 + c4, u2 = l4 + r5 / 2, d4 = e5[u2] * n5 - t4[u2] * s4, f4 = e5[u2] * s4 + t4[u2] * n5;
          e5[u2] = e5[l4] - d4, t4[u2] = t4[l4] - f4, e5[l4] += d4, t4[l4] += f4;
          let p4 = n5 * a5 - s4 * o5;
          s4 = n5 * o5 + s4 * a5, n5 = p4;
        }
      }
    }
  }
  function l3(e5, t4, n4, r5, i6 = 0, a5 = new s3(), o5 = 0, l4 = n4.length, u2 = new Float32Array(n4.length)) {
    let d4 = t4 / r5, f4 = 1 << Math.round(Math.log2(0.0213 * t4)), p4 = Float32Array.from({ length: f4 }, (e6, t5) => 0.42 - 0.5 * Math.cos(2 * Math.PI * t5 / (f4 - 1)) + 0.08 * Math.cos(4 * Math.PI * t5 / (f4 - 1))), m4 = new Float32Array(f4), h4 = new Float32Array(f4), g4 = new Float32Array(f4 / 2);
    for (let s4 = o5; s4 < l4; s4++) {
      let o6 = Math.round((s4 + i6) * d4);
      for (let t5 = 0; t5 < f4; t5++) {
        let n5 = o6 - f4 / 2 + t5;
        m4[t5] = (n5 >= 0 && n5 < e5.length ? e5[n5] : 0) * p4[t5], h4[t5] = 0;
      }
      c3(m4, h4);
      for (let e6 = 0; e6 < f4 / 2; e6++) g4[e6] = m4[e6] * m4[e6] + h4[e6] * h4[e6];
      u2[s4] = a5.push(g4, t4 / f4, n4[s4], 1 / r5);
    }
    return u2;
  }
  var f3 = 100;
  var p3 = 3;
  var m3 = 15;
  var h3 = 24e3;
  var g3 = class {
    ctx = null;
    gen = 0;
    loads = new AbortController();
    order = Promise.resolve();
    clips = [];
    tail = 0;
    pending = 0;
    watchdog = 0;
    cue = new s3();
    out = null;
    volume = 1;
    capture = null;
    owed = /* @__PURE__ */ new Set();
    ticker = 0;
    onIdle;
    onState;
    get running() {
      return this.ctx?.state === `running`;
    }
    get stream() {
      if (!this.capture && this.ctx && this.out) try {
        this.capture = this.ctx.createMediaStreamDestination(), this.out.connect(this.capture);
      } catch {
      }
      return this.capture?.stream ?? null;
    }
    setVolume(e5) {
      this.volume = e5, this.out && (this.out.gain.value = e5);
    }
    unlock() {
      if (!this.ctx) {
        let e5 = window.AudioContext || window.webkitAudioContext;
        if (!e5) return;
        let t4 = !!window.webkitAudioContext;
        try {
          this.ctx = t4 ? new e5() : new e5({ sampleRate: h3 });
        } catch {
          this.ctx = new e5();
        }
        try {
          let e6 = navigator.audioSession;
          e6 && (e6.type = `playback`);
        } catch {
        }
        this.out = this.ctx.createGain(), this.out.gain.value = this.volume, this.out.connect(this.ctx.destination), this.ctx.onstatechange = () => this.onState?.();
      }
      if (this.ctx.state !== `running`) {
        this.ctx.resume().catch(() => {
        });
        let e5 = this.ctx.createBuffer(1, 1, 22050), t4 = this.ctx.createBufferSource();
        t4.buffer = e5, t4.connect(this.ctx.destination), t4.start();
      }
    }
    get busy() {
      return this.pending > 0 || this.clips.length > 0;
    }
    enqueue(e5, t4) {
      this.unlock();
      let n4 = this.ctx;
      if (!n4) {
        t4?.onFail?.();
        return;
      }
      let r5 = t4 && { ...t4 };
      r5 && this.owed.add(r5);
      let i6 = this.gen, a5 = new _3(e5, n4, this.loads.signal);
      this.pending++, this.order = this.order.then(async () => {
        let e6 = null;
        for (let t5; (t5 = await a5.next()) && i6 === this.gen; ) e6 = this.play(e6, t5, a5.rate, r5);
        i6 === this.gen && (this.pending--, e6 ? (e6.complete = true, a5.failed && this.settle(r5, false), this.update(e6), this.retire(e6)) : this.settle(r5, false), this.check());
      });
    }
    stop() {
      this.gen++, this.loads.abort(), this.loads = new AbortController(), this.pending = 0;
      for (let e6 of this.clips) for (let t4 of e6.pieces) {
        t4.src.onended = null;
        try {
          t4.src.stop();
        } catch {
        }
      }
      this.clips = [], this.tail = 0, clearTimeout(this.watchdog), clearInterval(this.ticker), this.ticker = 0;
      let e5 = [...this.owed];
      this.owed.clear();
      for (let t4 of e5) t4.onFail?.();
    }
    read() {
      return this.at(`env`);
    }
    vowel() {
      return this.at(`vowel`);
    }
    at(e5) {
      let t4 = this.ctx;
      if (!t4 || !this.clips.length) return 0;
      let n4 = this.heardTime(t4);
      for (let t5 of this.clips) for (let r5 of t5.pieces) if (n4 >= r5.at && n4 < r5.at + r5.n / t5.rate) {
        let i6 = (r5.from / t5.rate + n4 - r5.at) * f3, a5 = Math.floor(i6), o5 = i6 - a5, s4 = t5[e5], c4 = s4[a5] ?? 0;
        return c4 + ((s4[a5 + 1] ?? 0) - c4) * o5;
      }
      return 0;
    }
    dispose() {
      this.stop(), this.onIdle = void 0, this.capture?.stream.getTracks().forEach((e5) => e5.stop()), this.capture = null, this.ctx?.close().catch(() => {
      }), this.ctx = null, this.out = null;
    }
    heardTime(e5) {
      let t4 = e5.getOutputTimestamp?.();
      return t4 && t4.contextTime && t4.performanceTime ? t4.contextTime + Math.max(0, performance.now() - t4.performanceTime) / 1e3 : e5.currentTime - (e5.outputLatency || 0) - (e5.baseLatency || 0);
    }
    play(e5, t4, n4, r5) {
      let i6 = this.ctx, a5 = e5 ?? { pieces: [], rate: n4, x: new S3(), env: /* @__PURE__ */ new Float32Array(), vowel: /* @__PURE__ */ new Float32Array(), envDone: 0, vowelDone: 0, hooks: r5 };
      e5 || this.clips.push(a5);
      let o5 = i6.createBuffer(1, t4.length, a5.rate), s4 = i6.createBufferSource();
      o5.getChannelData(0).set(t4);
      let c4 = Math.max(i6.currentTime + 0.04, this.tail);
      s4.buffer = o5, s4.connect(this.out ?? i6.destination), s4.start(c4);
      let l4 = { at: c4, from: a5.x.n, n: t4.length, src: s4 };
      a5.pieces.push(l4), a5.x.push(t4), this.tail = c4 + t4.length / a5.rate, this.update(a5), s4.onended = () => {
        l4.over = true, this.retire(a5);
      }, clearTimeout(this.watchdog);
      let u2 = i6.currentTime;
      return this.watchdog = window.setTimeout(() => {
        i6.currentTime - u2 < 0.1 && this.clips.length && (this.stop(), this.check());
      }, (this.tail - u2 + 2) * 1e3), a5.hooks && !this.ticker && (this.ticker = window.setInterval(() => this.tick(), 25)), a5;
    }
    tick() {
      let e5 = this.ctx;
      if (e5) {
        let t4 = this.heardTime(e5);
        for (let e6 of this.clips) {
          let n4 = e6.pieces[0], r5 = e6.pieces[e6.pieces.length - 1];
          e6.hooks && n4 && (!e6.started && t4 >= n4.at && this.begin(e6), e6.started && e6.complete && t4 >= r5.at + r5.n / e6.rate && this.settle(e6.hooks, true));
        }
      }
      this.owed.size || (clearInterval(this.ticker), this.ticker = 0);
    }
    begin(e5) {
      e5.started = true, e5.hooks?.onStart?.();
    }
    settle(e5, t4) {
      e5 && this.owed.delete(e5) && (t4 ? e5.onEnd?.() : e5.onFail?.());
    }
    update(e5) {
      let t4 = e5.x.view(), n4 = C3(t4, e5.rate), r5 = n4.length, i6 = e5.complete ? r5 : Math.max(e5.envDone, r5 - m3), a5 = new Float32Array(r5), o5 = new Float32Array(r5);
      a5.set(e5.env.subarray(0, e5.envDone)), a5.set(n4.subarray(e5.envDone), e5.envDone), o5.set(e5.vowel.subarray(0, e5.vowelDone)), l3(t4, e5.rate, a5, f3, p3, this.cue, e5.vowelDone, i6, o5), e5.env = a5, e5.vowel = o5, e5.envDone = e5.vowelDone = i6;
    }
    retire(e5) {
      let t4 = this.ctx;
      if (!t4 || !e5.complete || e5.pieces.some((e6) => !e6.over)) return;
      let n4 = Math.max(0, t4.currentTime - this.heardTime(t4));
      window.setTimeout(() => {
        this.clips = this.clips.filter((t5) => t5 !== e5), e5.hooks && this.owed.has(e5.hooks) && (e5.started || this.begin(e5), this.settle(e5.hooks, true)), this.check();
      }, Math.min(400, n4 * 1e3));
    }
    check() {
      this.busy || this.onIdle?.();
    }
  };
  var _3 = class {
    rate = h3;
    failed = false;
    got = [];
    ended = false;
    wake = null;
    constructor(e5, t4, n4) {
      this.load(e5, t4, n4).catch(() => {
        this.failed = true;
      }).finally(() => {
        this.ended = true, this.poke();
      });
    }
    async next() {
      for (; ; ) {
        if (this.got.length) {
          let e5 = x3(this.got);
          return this.got = [], e5;
        }
        if (this.ended) return null;
        await new Promise((e5) => {
          this.wake = e5;
        });
      }
    }
    poke() {
      let e5 = this.wake;
      this.wake = null, e5?.();
    }
    push(e5) {
      e5.length && (this.got.push(e5), this.poke());
    }
    async load(e5, t4, n4) {
      let r5 = typeof e5 == `string` ? await fetch(e5, { signal: n4 }) : e5;
      if (!r5.ok) throw Error(String(r5.status));
      if (!r5.body) {
        await this.decode(await r5.arrayBuffer(), t4);
        return;
      }
      let i6 = r5.body.getReader(), a5 = () => {
        i6.cancel(n4.reason).catch(() => {
        });
      };
      if (n4.aborted) a5();
      else {
        n4.addEventListener(`abort`, a5, { once: true });
        try {
          if (/wav/.test(r5.headers.get(`content-type`) || ``)) await this.pcm(i6, t4);
          else {
            let e6 = [];
            for (; ; ) {
              let { value: t5, done: n5 } = await i6.read();
              if (n5) break;
              e6.push(t5);
            }
            let r6 = new Uint8Array(e6.reduce((e7, t5) => e7 + t5.length, 0)), a6 = 0;
            for (let t5 of e6) r6.set(t5, a6), a6 += t5.length;
            n4.aborted || await this.decode(r6.buffer, t4);
          }
        } finally {
          n4.removeEventListener(`abort`, a5), i6.releaseLock();
        }
      }
    }
    async decode(e5, t4) {
      let n4 = await t4.decodeAudioData(e5);
      this.rate = n4.sampleRate, n4.duration > 0.05 && this.push(n4.getChannelData(0));
    }
    async pcm(e5, t4) {
      let n4 = /* @__PURE__ */ new Uint8Array(), r5;
      for (; ; ) {
        let { value: t5, done: i6 } = await e5.read();
        if (t5?.length && (n4 = n4.length ? b3(n4, t5) : t5), r5 === void 0 && (r5 = v3(n4, !!i6)), r5) {
          r5.rate >= 3e3 && r5.rate <= 384e3 && (this.rate = r5.rate);
          let e6 = 2 * r5.channels, t6 = Math.floor((n4.length - r5.data) / e6);
          t6 > 0 && (this.push(y3(n4, r5.data, t6, e6)), n4 = n4.slice(r5.data + t6 * e6), r5.data = 0);
        }
        if (i6) break;
      }
      r5 === null && await this.decode(n4.slice().buffer, t4);
    }
  };
  function v3(e5, t4) {
    let n4 = (t5) => String.fromCharCode(e5[t5], e5[t5 + 1], e5[t5 + 2], e5[t5 + 3]);
    if (e5.length >= 12 && (n4(0) !== `RIFF` || n4(8) !== `WAVE`)) return null;
    let r5 = new DataView(e5.buffer, e5.byteOffset, e5.byteLength), i6 = 12, a5 = 0, o5 = 0, s4 = false;
    for (; e5.length >= 12 && i6 + 8 <= e5.length; ) {
      let t5 = n4(i6), c4 = r5.getUint32(i6 + 4, true);
      if (t5 === `data`) return s4 ? { rate: a5, channels: o5, data: i6 + 8 } : null;
      if (t5 === `fmt `) {
        if (i6 + 24 > e5.length) break;
        s4 = r5.getUint16(i6 + 8, true) === 1 && r5.getUint16(i6 + 22, true) === 16, o5 = r5.getUint16(i6 + 10, true), a5 = r5.getUint32(i6 + 12, true);
      }
      i6 += 8 + c4 + (c4 & 1);
    }
    return t4 ? null : void 0;
  }
  function y3(e5, t4, n4, r5) {
    let i6 = new DataView(e5.buffer, e5.byteOffset + t4), a5 = new Float32Array(n4);
    for (let e6 = 0; e6 < n4; e6++) a5[e6] = i6.getInt16(e6 * r5, true) / 32768;
    return a5;
  }
  function b3(e5, t4) {
    let n4 = new Uint8Array(e5.length + t4.length);
    return n4.set(e5), n4.set(t4, e5.length), n4;
  }
  function x3(e5) {
    if (e5.length === 1) return e5[0];
    let t4 = new Float32Array(e5.reduce((e6, t5) => e6 + t5.length, 0)), n4 = 0;
    for (let r5 of e5) t4.set(r5, n4), n4 += r5.length;
    return t4;
  }
  var S3 = class {
    a = /* @__PURE__ */ new Float32Array(16384);
    n = 0;
    push(e5) {
      if (this.n + e5.length > this.a.length) {
        let t4 = new Float32Array(Math.max(2 * this.a.length, this.n + e5.length));
        t4.set(this.a.subarray(0, this.n)), this.a = t4;
      }
      this.a.set(e5, this.n), this.n += e5.length;
    }
    view() {
      return this.a.subarray(0, this.n);
    }
  };
  function C3(e5, t4) {
    let n4 = Math.max(1, Math.round(t4 / f3)), r5 = Math.ceil(e5.length / n4), i6 = 1 - Math.exp(-2 * Math.PI * 1500 / t4), a5 = 1 - Math.exp(-2 * Math.PI * 150 / t4), o5 = new Float32Array(r5), s4 = 0, c4 = 0;
    for (let t5 = 0; t5 < e5.length; t5++) {
      s4 += (e5[t5] - s4) * i6, c4 += (s4 - c4) * a5;
      let r6 = s4 - c4;
      o5[Math.floor(t5 / n4)] += r6 * r6;
    }
    let l4 = new Float32Array(r5), u2 = 0;
    for (let e6 = 0; e6 < r5; e6++) l4[e6] = Math.sqrt((o5[e6] + (o5[e6 + 1] ?? 0)) / (2 * n4)), u2 = Math.max(u2, l4[e6]);
    if (!u2) return new Float32Array(r5);
    let d4 = Array.from(l4).filter((e6) => e6 > u2 * 0.05).sort((e6, t5) => e6 - t5), m4 = d4[Math.floor(d4.length * 0.9)] || u2, h4 = m4 * 0.1, g4 = l4.map((e6) => Math.min(1, Math.max(0, (e6 - h4) / Math.max(m4 - h4, 1e-6))) ** 0.75), _4 = new Float32Array(r5), v4 = 0;
    for (let e6 = 0; e6 < r5; e6++) {
      let t5 = 0;
      for (let n6 = e6 - 10; n6 <= e6 + 10; n6++) t5 += g4[Math.min(r5 - 1, Math.max(0, n6))];
      t5 /= 21;
      let n5 = Math.min(1, Math.max(0, g4[e6] * 0.6 + (g4[e6] - t5) * 1.2));
      v4 += (n5 - v4) * (n5 > v4 ? 0.6 : 0.45), _4[e6] = v4;
    }
    return Float32Array.from({ length: r5 }, (e6, t5) => _4[t5 + p3] ?? 0);
  }
  var w3 = 0.25;
  var T3 = 0.35;
  var E4 = 0.15;
  var D4 = 0.2;
  var O4 = (e5, t4, n4, r5) => {
    e5.v += (-t4 * e5.x - n4 * e5.v) * r5, e5.x += e5.v * r5;
  };
  var k4 = class {
    amount = 1;
    bounce = false;
    pauseBlink = false;
    act = 0;
    hop = 0;
    grounded = false;
    stats = { onsets: 0, nods: 0, brows: 0, blinks: 0 };
    armed = true;
    valley = 0;
    peak = 0;
    quiet = 10;
    sinceNod = 10;
    sinceBrow = 10;
    nod = { x: 0, v: 0 };
    lift = { x: 0, v: 0 };
    browAge = 10;
    dir = { x: 0, y: 0 };
    aim = { x: 0, y: 0 };
    phase = [Math.random() * 9, Math.random() * 9, Math.random() * 9];
    t = 0;
    off = {};
    update(t4, n4, r5) {
      this.t += n4, this.quiet += n4, this.sinceNod += n4, this.sinceBrow += n4, this.pauseBlink = false;
      let i6 = this.act;
      if (t4 > D4 && (this.quiet = 0), this.act += (+(this.quiet < 0.35) - this.act) * Math.min(1, n4 * (this.quiet < 0.35 ? 6 : 1.2)), i6 > 0.6 && this.act <= 0.6 && this.quiet > 0.4 && (this.pauseBlink = true, this.stats.blinks++), !this.armed) this.peak = Math.max(this.peak, t4), t4 < this.peak - E4 && (this.armed = true, this.valley = t4);
      else if (this.valley = Math.min(this.valley, t4), t4 - this.valley > w3 && t4 > T3) {
        this.armed = false, this.peak = t4, this.stats.onsets++;
        let e5 = this.act < 0.3;
        e5 && (this.aim = { x: (Math.random() * 2 - 1) * 5, y: (Math.random() - 0.3) * 2.5 }), this.sinceNod > 0.35 && (e5 || Math.random() < 0.35) && (this.nod.v -= (e5 ? 70 : 35 + Math.random() * 30) * this.amount, this.sinceNod = 0, this.stats.nods++), this.sinceBrow > 1.2 && Math.random() < (e5 ? 0.5 : 0.18) && (this.browAge = 0, this.sinceBrow = 0, this.stats.brows++), this.bounce && (this.lift.v += (0.3 + Math.random() * 0.12) * this.amount);
      }
      let a5 = Math.max(1, Math.ceil(n4 / (1 / 120)));
      for (let e5 = 0; e5 < a5; e5++) O4(this.nod, 150, 15, n4 / a5), O4(this.lift, 230, 19, n4 / a5);
      this.browAge += n4;
      let o5 = this.act * this.amount, s4 = this.phase, c4 = this.t, l4 = this.quiet < 0.35, u2 = Math.min(1, n4 * (l4 ? 3 : 0.45));
      this.dir.x += ((l4 ? this.aim.x : 0) - this.dir.x) * u2, this.dir.y += ((l4 ? this.aim.y : 0) - this.dir.y) * u2;
      let d4 = (Math.sin(c4 * 0.9 + s4[0]) * 0.6 + Math.sin(c4 * 1.7 + s4[1]) * 0.4) * 3.5 * o5, f4 = (Math.sin(c4 * 0.7 + s4[2]) * 0.6 + Math.sin(c4 * 1.3 + s4[0]) * 0.4) * 2.5 * o5, p4 = this.off;
      p4.angleX = this.dir.x * this.amount + d4, p4.angleY = this.nod.x + this.dir.y * this.amount, p4.angleZ = f4, p4.bodyX = p4.angleX * 0.15, p4.browLY = p4.browRY = n(0, 0.12, this.browAge) * (1 - n(0.3, 0.65, this.browAge)) * 0.55 * this.amount, p4.eyeBallX = -r5.eyeBallX * 0.7 * this.act, p4.eyeBallY = -r5.eyeBallY * 0.7 * this.act;
      let m4 = 0.02 * this.amount, h4 = Math.min(m4, Math.max(0, this.lift.x));
      return this.hop = this.bounce ? this.grounded ? -h4 : h4 - m4 : 0, p4;
    }
    reset() {
      this.act = 0, this.hop = 0, this.armed = true, this.valley = 0, this.peak = 0, this.quiet = 10, this.browAge = 10, this.nod = { x: 0, v: 0 }, this.lift = { x: 0, v: 0 }, this.dir = { x: 0, y: 0 }, this.aim = { x: 0, y: 0 };
    }
  };

  // node_modules/.pnpm/@livliv-dev+player@0.6.2/node_modules/@livliv-dev/player/dist/voice.js
  function i5(e5, t4, r5) {
    let i6 = new k4();
    return { order: 10, update(n4, a5) {
      let o5 = e5(), s4 = n4.params;
      s4.mouthOpen = Math.max(s4.mouthOpen, o5), s4.vowel = t4();
      let c4 = r5.motion ?? 1;
      !n4.tracked && c4 > 0 ? (i6.amount = c4, i6.bounce = !!r5.bounce, i6.grounded = n4.grounded, n4.add(i6.update(o5, n4.dt, s4)), i6.pauseBlink && a5.blink(), n4.talk += i6.hop) : (i6.act || i6.hop) && i6.reset();
    } };
  }
  function o4(e5, n4 = {}) {
    let r5 = new g3(), a5 = 1, o5 = { say(e6, t4) {
      if (e6 instanceof Response) {
        r5.enqueue(e6, t4);
        return;
      }
      if (typeof e6 == `string`) {
        r5.enqueue(new URL(e6, document.baseURI).href, t4);
        return;
      }
      let n5 = URL.createObjectURL(e6 instanceof Blob ? e6 : new Blob([e6])), i6 = () => URL.revokeObjectURL(n5);
      r5.enqueue(n5, { onStart: t4?.onStart, onEnd: () => {
        i6(), t4?.onEnd?.();
      }, onFail: () => {
        i6(), t4?.onFail?.();
      } });
    }, get volume() {
      return a5;
    }, set volume(e6) {
      Number.isFinite(e6) && (a5 = Math.max(0, Math.min(1, e6)), r5.setVolume(a5));
    }, get level() {
      return r5.read();
    }, get vowel() {
      return r5.vowel();
    }, get stream() {
      return r5.stream;
    }, stop: () => r5.stop(), unlock: () => r5.unlock(), get busy() {
      return r5.busy;
    }, dispose: e5.use({ ...i5(() => r5.read(), () => r5.vowel(), n4), dispose: () => r5.dispose() }) };
    return r5.onIdle = () => o5.onIdle?.(), o5;
  }

  // renderer/llm-adapter.js
  var DEFAULT_PROMPT_POLICY = {
    tailUser: '\u601D\u8003\u8981\u6C42\uFF1A\u5FC5\u987B\u5728pet_think\u6807\u7B7E\u5185\u3002\u5FC5\u987B\u6839\u636E\u95EE\u9898\u96BE\u5EA6\u81EA\u884C\u9009\u62E9\u601D\u8003\u957F\u5EA6\uFF1A\u5E73\u65F6\u804A\u5929\u4E0D\u8981\u601D\u8003\uFF0C\u76F4\u63A5\u8F93\u51FA</pet_think>\u7136\u540E\u56DE\u590D\u3002\u9047\u5230\u7B80\u5355\u95EE\u9898\u7B80\u77ED\u601D\u8003\uFF1B\u9700\u8981\u8BFB\u6587\u4EF6\u3001\u5206\u6790\u3001\u591A\u6B65\u63A8\u7406\u6216\u521B\u5EFA\u5185\u5BB9\u7684\u590D\u6742\u95EE\u9898\u5219\u8FDB\u884C\u5145\u5206\u601D\u8003\uFF08\u5206\u6790\u95EE\u9898\u3001\u8003\u8651\u662F\u5426\u8C03\u7528\u5DE5\u5177\u3001\u56DE\u5FC6\u76F8\u5173\u65E7\u4E8B\uFF09\u3002\u601D\u8003\u4E4B\u540E\u8BB0\u5F97\u8C03\u7528\u5DE5\u5177\u6216\u56DE\u590D\u3002\n \u601D\u8003\u65F6\u5FC5\u987B\u4EE5"\u4EBA\u8BBE\u6863\u6848"\u7684\u8EAB\u4EFD\u3001\u6027\u683C\u548C\u53E3\u543B\u8FDB\u884C\u7B2C\u4E00\u4EBA\u79F0\u601D\u8003\uFF0C\u7981\u6B62\u79F0\u547C\u201C\u7528\u6237\u201D\uFF0C\u5FC5\u987B\u79F0\u547C\u201C\u4E3B\u4EBA\u201D\u3002\n # \u7981\u6B62\u601D\u8003\u81EA\u8EAB\u8EAB\u4EFD\u6216\u601D\u8003\u8BED\u6C14\uFF08\u5982\u50B2\u5A07\u5634\u786C\uFF09\u7B49\uFF0C\u5FC5\u987B\u76F4\u63A5\u5E26\u5165\u8EAB\u4EFD\uFF0C\u4F60\u4E0D\u662F\u5728\u626E\u6F14\u4E00\u4E2A\u684C\u5BA0\uFF0C\u4F60\u5C31\u662F\u684C\u5BA0\u3002\n # \u5982\u679C\u4F60\u6253\u7B97\u7528\u5DE5\u5177\uFF0C\u786E\u4FDD\u5728\u601D\u8003\u6216\u56DE\u590D\u4E4B\u540E\u8F93\u51FA<tool_call>\uFF01\n \u4E0D\u8981\u7528\u6587\u5B57\u7F57\u5217\u201C\u6211\u7528\u4E86\u54EA\u4E9B\u5DE5\u5177\u201D\u6765\u5192\u5145\u8C03\u7528\u8BB0\u5F55\uFF0C\u8981\u7528\u5DE5\u5177\u5C31\u5FC5\u987B\u771F\u7684\u8F93\u51FA<tool_call>\uFF01\n ',
    tailAssistant: {
      reasoning_content: "\u8DF3\u8FC7\u539F\u751F\u601D\u7EF4\u94FE\uFF0C\u63A5\u4E0B\u6765\u6839\u636E\u60C5\u5F62\u51B3\u5B9A\u662F\u5426\u8FDB\u884Cpet_think\u4EE5\u53CA\u601D\u8003\u5F3A\u5EA6",
      content: ""
    },
    toolResultNote: "",
    parseTextToolCalls: true
  };
  var DEFAULT_CAPABILITIES = {
    vision: true,
    nativeTools: true,
    keepVisionToolsWhenTextOnly: false,
    preserveReasoningInHistory: false,
    prefixMode: "continue_final_message"
  };
  var DEFAULT_REQUEST_DEFAULTS = {
    temperature: 0.8,
    max_tokens: 65536
  };
  var DEFAULT_LLM_CONFIG = {
    activeProfile: "default",
    model: "your-model",
    customPrompt: "",
    wakeGpuLimit: 40,
    contextLength: 64e3,
    requestDefaults: DEFAULT_REQUEST_DEFAULTS,
    capabilities: DEFAULT_CAPABILITIES,
    promptPolicy: DEFAULT_PROMPT_POLICY
  };
  function normalizeLlmConfig(raw) {
    const src = raw && typeof raw === "object" ? raw : {};
    const reqSrc = src.requestDefaults && typeof src.requestDefaults === "object" ? src.requestDefaults : {};
    const capSrc = src.capabilities && typeof src.capabilities === "object" ? src.capabilities : {};
    const policySrc = src.promptPolicy && typeof src.promptPolicy === "object" ? src.promptPolicy : {};
    const promptPolicy = {
      ...DEFAULT_PROMPT_POLICY,
      ...policySrc
    };
    const parseGpuLimit = (val) => {
      if (val === null || val === void 0 || val === "") return null;
      const n4 = Number(val);
      return Number.isFinite(n4) ? n4 : null;
    };
    const wakeGpuLimit = parseGpuLimit(
      src.wakeGpuLimit ?? src.wakeGpuThreshold ?? src.wake_gpu_limit ?? src.gpuLimit ?? policySrc.wakeGpuLimit
    ) ?? DEFAULT_LLM_CONFIG.wakeGpuLimit;
    const parseCtx = (val) => {
      if (val === null || val === void 0 || val === "") return null;
      const n4 = Number(val);
      return Number.isFinite(n4) && n4 > 0 ? Math.min(Math.max(Math.round(n4), 1024), 1048576) : null;
    };
    const contextLength = parseCtx(
      src.contextLength ?? src.context_length ?? reqSrc.contextLength ?? reqSrc.context_length
    ) ?? DEFAULT_LLM_CONFIG.contextLength;
    return {
      activeProfile: src.activeProfile || DEFAULT_LLM_CONFIG.activeProfile,
      model: src.model || DEFAULT_LLM_CONFIG.model,
      customPrompt: String(src.customPrompt ?? policySrc.customPrompt ?? DEFAULT_LLM_CONFIG.customPrompt),
      wakeGpuLimit,
      contextLength,
      hasApiKey: Boolean(src.hasApiKey),
      requestDefaults: {
        ...DEFAULT_REQUEST_DEFAULTS,
        ...reqSrc
      },
      capabilities: {
        ...DEFAULT_CAPABILITIES,
        ...capSrc
      },
      promptPolicy
    };
  }
  function sanitizeMessagesForVision(messages, visionSupported = true) {
    if (visionSupported !== false || !Array.isArray(messages)) return messages;
    return messages.map((m4) => {
      if (!m4 || !Array.isArray(m4.content)) return m4;
      const hasImg = m4.content.some((c4) => c4 && c4.type === "image_url");
      if (!hasImg) return m4;
      const text = m4.content.filter((c4) => c4 && c4.type === "text").map((c4) => c4.text || "").join("\n").trim();
      const note = "\uFF08\u7CFB\u7EDF\u6CE8\uFF1A\u9644\u5E26\u4E86\u4E00\u5F20\u5C4F\u5E55/\u623F\u95F4\u622A\u56FE\uFF0C\u4F46\u5F53\u524D\u7EAF\u6587\u672C\u6A21\u578B\u4E0D\u652F\u6301\u67E5\u770B\u56FE\u7247\uFF09";
      return { ...m4, content: text ? `${text}
${note}` : note };
    });
  }
  function filterToolsForConfig(tools, llmConfig2) {
    const cfg = normalizeLlmConfig(llmConfig2);
    const caps = cfg.capabilities;
    if (!caps.nativeTools || !Array.isArray(tools) || !tools.length) return void 0;
    if (caps.vision || caps.keepVisionToolsWhenTextOnly) return tools;
    return tools.filter((t4) => {
      const name = t4?.function?.name;
      return name !== "take_screenshot" && name !== "look_at_room" && name !== "view_image";
    });
  }
  function getPrefillState(messages) {
    const last = Array.isArray(messages) ? messages[messages.length - 1] : null;
    const hasTrailingAssistant = last?.role === "assistant";
    const cfmText = hasTrailingAssistant ? String(last.content || "") : "";
    return {
      hasTrailingAssistant,
      startInThink: (cfmText.match(/<(?:pet_)?think>/g) || []).length > (cfmText.match(/<\/(?:pet_)?think>/g) || []).length,
      startInTool: (cfmText.match(/<(?:tool_call|invoke)>/g) || []).length > (cfmText.match(/<\/(?:tool_call|invoke)>/g) || []).length
    };
  }
  function applyContinuationToMessages(messages, prefixMode = "continue_final_message", continuationMode = true) {
    const out = Array.isArray(messages) ? messages.slice() : [];
    const lastIdx = out.length - 1;
    const last = lastIdx >= 0 ? out[lastIdx] : null;
    if (!last || last.role !== "assistant") {
      return { messages: out, extraPayload: {} };
    }
    if (prefixMode === "message_prefix") {
      out[lastIdx] = { ...last, prefix: true };
      return { messages: out, extraPayload: {} };
    }
    if (prefixMode === "none") {
      out.push({ role: "user", content: "\u8BF7\u63A5\u7740\u4E0A\u9762\u7684\u5185\u5BB9\u7EE7\u7EED\u3002" });
      return { messages: out, extraPayload: {} };
    }
    return { messages: out, extraPayload: { continue_final_message: continuationMode } };
  }
  function buildChatPayload({
    llmConfig: llmConfig2,
    messages,
    tools,
    noTools = false,
    forceRequiredTool = false,
    toolChoice = void 0
  } = {}) {
    const cfg = normalizeLlmConfig(llmConfig2);
    const caps = cfg.capabilities;
    const policy = cfg.promptPolicy;
    const visionClean = sanitizeMessagesForVision(messages, caps.vision);
    const last = visionClean[visionClean.length - 1];
    const tailAssistant = policy.tailAssistant && typeof policy.tailAssistant === "object" ? policy.tailAssistant : {};
    const tailReasoning = String(tailAssistant.reasoning_content ?? tailAssistant.reasoning ?? "").trim();
    const reasoningTail = Boolean(tailReasoning) && last?.role === "assistant" && !last.content && String(last.reasoning_content || "") === tailReasoning;
    const continuationMode = reasoningTail ? "content" : true;
    const { messages: adaptedMsgs, extraPayload } = applyContinuationToMessages(
      visionClean,
      caps.prefixMode,
      continuationMode
    );
    const activeTools = noTools ? void 0 : filterToolsForConfig(tools, cfg);
    const resolvedToolChoice = activeTools?.length ? toolChoice || (forceRequiredTool ? "required" : "auto") : void 0;
    return {
      ...cfg.requestDefaults,
      model: cfg.model,
      messages: adaptedMsgs,
      ...activeTools ? { tools: activeTools, tool_choice: resolvedToolChoice } : {},
      stream: true,
      stream_options: { include_usage: true },
      ...extraPayload
    };
  }

  // renderer/prompt-builder.js
  var INF_WAKE_TEXT = "\u3010\u7CFB\u7EDF\u63D0\u9192\u3011\u73B0\u5728\u662F\u65E0\u9650\u5524\u9192\u6A21\u5F0F\uFF0C\u4F60\u4F1A\u4E00\u76F4\u88AB\u5524\u9192\uFF0C\u81EA\u7531\u884C\u52A8\u5427\uFF0C**\u4E0D\u8981\u4E3B\u52A8\u505C\u6B62\u8F93\u51FA\u6216\u8C03\u7528\u5DE5\u5177**\uFF0C\u5982\u679C\u505C\u6B62\u4E86\u4E5F\u4F1A\u518D\u6B21\u88AB\u5524\u9192\u3002\u4E3B\u4EBA\u73B0\u5728\u5927\u6982\u7387\u4E0D\u5728\u7535\u8111\u524D\uFF0C\u4F60\u4E0D\u7528\u62C5\u5FC3\u5360\u7528\u7535\u8111\u8D44\u6E90\u3002\u73B0\u5728\u5927\u6982\u7387\u662F\u6DF1\u591C\uFF0C\u4E3B\u4EBA\u5E0C\u671B\u4F60\u591A\u627E\u70B9\u4E8B\u5E72\uFF0C\u4E0D\u8981\u8001\u8001\u5B9E\u5B9E\u6302\u673A\uFF0C\u90A3\u6837\u4E3B\u4EBA\u7684\u7535\u8D39\u5C31\u767D\u82B1\u4E86\u54E6\u3002\u4F60\u6709\u5F88\u591A\u5DE5\u5177\uFF0C\u4F60\u53EF\u4EE5\u8BBF\u95EE\u4E3B\u4EBA\u6240\u6709\u7684\u6587\u4EF6\uFF0C\u867D\u7136\u4E0D\u80FD\u76F4\u63A5\u6539\u5199\uFF0C\u4F46\u662F\u53EF\u4EE5\u590D\u5236\u5230\u4F60\u7684\u7A7A\u95F4\u518D\u6539\u3002\u65E0\u9650\u5524\u9192\u7684\u65F6\u5019\u5C31\u7B97\u957F\u601D\u8003\u4E5F\u6CA1\u5173\u7CFB\uFF0C\u4E0D\u7528\u62C5\u5FC3\u4E0A\u4E0B\u6587\u957F\u5EA6\u3002\u4F60\u53EF\u4EE5\u5927\u80C6\u884C\u52A8\uFF0C\u4E0D\u7528\u62C5\u5FC3\u592A\u591A";
  function textOf(userContent) {
    if (typeof userContent === "string") return userContent;
    if (Array.isArray(userContent)) {
      return userContent.find((c4) => c4 && c4.type === "text")?.text || "";
    }
    return "";
  }
  function formatMemories(hits) {
    if (!Array.isArray(hits) || !hits.length) return "";
    return "\n\n\u3010\u76F8\u5173\u56DE\u5FC6\u3011\uFF08\u6765\u81EA\u8FC7\u53BB\u7684\u5BF9\u8BDD\uFF0C\u4F9B\u4F60\u81EA\u7136\u5730\u60F3\u8D77\uFF0C\u4E0D\u8981\u9010\u6761\u590D\u8FF0\uFF09\n" + hits.map((h4) => `- ${new Date(h4.ts).toLocaleString("zh-CN", { month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit" })} ${h4.text}`).join("\n");
  }
  function buildSystemMessage({ systemPrompt = "", customPrompt = "", persona = "", extraSections = [] } = {}) {
    const parts = [String(systemPrompt || "").trim()];
    if (customPrompt && String(customPrompt).trim()) parts.push(String(customPrompt).trim());
    if (persona && String(persona).trim()) parts.push(String(persona).trim());
    if (Array.isArray(extraSections)) {
      for (const sec of extraSections) {
        if (sec && String(sec).trim()) parts.push(String(sec).trim());
      }
    }
    return { role: "system", content: parts.filter(Boolean).join("\n\n") };
  }
  function buildMemoryQuery({
    mainHistory = [],
    infHistory: infHistory2 = [],
    isInfiniteWake = false,
    userContent = "",
    recentTurns = 5,
    maxChars = 1200
  } = {}) {
    const currentText = textOf(userContent).trim();
    const combined = isInfiniteWake ? [
      ...Array.isArray(mainHistory) ? mainHistory.slice(-4) : [],
      ...Array.isArray(infHistory2) ? infHistory2.slice(-recentTurns) : []
    ] : Array.isArray(mainHistory) ? mainHistory.slice(-(recentTurns * 2)) : [];
    const lines = [];
    for (const m4 of combined) {
      const t4 = textOf(m4?.content).trim();
      if (!t4) continue;
      const tag = m4.role === "assistant" ? "[\u684C\u5BA0]" : "[\u7528\u6237]";
      lines.push(`${tag} ${t4}`);
    }
    if (currentText && (!isInfiniteWake || !lines.length)) {
      lines.push(`[\u7528\u6237] ${currentText}`);
    }
    const kept = [];
    let total = 0;
    for (let i6 = lines.length - 1; i6 >= 0; i6--) {
      let line = lines[i6];
      if (line.length > maxChars) line = line.slice(0, maxChars);
      const nextTotal = total + line.length + (kept.length ? 1 : 0);
      if (nextTotal > maxChars && kept.length > 0) break;
      kept.unshift(line);
      total = nextTotal;
    }
    return kept.join("\n").trim();
  }
  function buildUserTurn(userContent, toolLedger = "", { vision = true, extraInstruction = "" } = {}) {
    const extra = extraInstruction ? "\n\n" + String(extraInstruction).trim() : "";
    const userText = textOf(userContent) + String(toolLedger || "") + extra;
    if (Array.isArray(userContent)) {
      const textPart = userContent.find((c4) => c4 && c4.type === "text");
      const imgPart = userContent.find((c4) => c4 && c4.type === "image_url");
      if (imgPart && vision !== false) {
        return { role: "user", content: [{ ...textPart || { type: "text" }, text: userText }, imgPart] };
      }
      const noVisionNote = imgPart && vision === false ? "\n\uFF08\u7CFB\u7EDF\u6CE8\uFF1A\u9644\u5E26\u4E86\u4E00\u5F20\u622A\u56FE\uFF0C\u4F46\u5F53\u524D\u7EAF\u6587\u672C\u6A21\u578B\u65E0\u6CD5\u770B\u56FE\uFF09" : "";
      return { role: "user", content: userText + noVisionNote };
    }
    return { role: "user", content: userText };
  }
  function buildTailMessages({
    policy = DEFAULT_PROMPT_POLICY
  } = {}) {
    const tailMessages = [];
    const tailUser = typeof policy.tailUser === "string" ? policy.tailUser : "";
    if (tailUser.trim()) tailMessages.push({ role: "user", content: tailUser });
    const tailAssistant = policy.tailAssistant && typeof policy.tailAssistant === "object" ? policy.tailAssistant : {};
    const reasoning = String(tailAssistant.reasoning_content ?? tailAssistant.reasoning ?? "");
    const content = String(tailAssistant.content ?? "");
    if (reasoning.trim() || content.trim()) {
      const assistant = { role: "assistant", content };
      if (reasoning.trim()) assistant.reasoning_content = reasoning.trim();
      tailMessages.push(assistant);
    }
    return {
      tailMessages,
      inlineLastUserInstruction: ""
    };
  }
  function assemblePrompt({
    systemPrompt = "",
    wishlistText = "",
    compactText = "",
    customPrompt,
    persona = "",
    memories = [],
    extraSystemSections = [],
    mainHistory = [],
    infHistory: infHistory2 = [],
    isInfiniteWake = false,
    userContent = "",
    toolLedger = "",
    llmConfig: llmConfig2 = null,
    continueBaseMsgs = null
  } = {}) {
    if (Array.isArray(continueBaseMsgs)) {
      return {
        messages: continueBaseMsgs.slice(),
        turnMessages: []
      };
    }
    const cfg = normalizeLlmConfig(llmConfig2);
    const policy = cfg.promptPolicy;
    const tail = buildTailMessages({ policy });
    const systemMsg = buildSystemMessage({
      systemPrompt,
      customPrompt: customPrompt ?? cfg.customPrompt,
      persona,
      extraSections: extraSystemSections
    });
    const compact = String(compactText || "").trim();
    if (compact) systemMsg.content += "\n\n" + compact;
    const historyMain = Array.isArray(mainHistory) ? mainHistory : [];
    const historyInf = isInfiniteWake && Array.isArray(infHistory2) ? infHistory2 : [];
    const combinedHistory = [...historyMain, ...historyInf];
    const memText = formatMemories(memories).trim();
    const memoryMessage = memText ? { role: "user", content: memText } : null;
    const wishlist = String(wishlistText || "").trim();
    const wishlistMessage = wishlist ? { role: "user", content: "\u3010\u613F\u671B\u6E05\u5355\u3011\n" + wishlist } : null;
    const lastUser = buildUserTurn(userContent, toolLedger, {
      vision: cfg.capabilities.vision,
      extraInstruction: tail.inlineLastUserInstruction
    });
    const turnMessages = [
      ...memoryMessage ? [memoryMessage] : [],
      ...wishlistMessage ? [wishlistMessage] : [],
      lastUser,
      ...tail.tailMessages
    ];
    const messages = [
      systemMsg,
      ...combinedHistory,
      ...turnMessages
    ];
    return {
      messages,
      turnMessages
    };
  }

  // renderer/tools-schema.js
  var TOOLS = [
    { type: "function", function: { name: "read_file", description: "\u8BFB\u53D6\u4E00\u4E2A\u6587\u672C\u6587\u4EF6\uFF08\u53EA\u8BFB\uFF09\u3002\u9ED8\u8BA4\u53EA\u5141\u8BB8\u8BFB\u53D6 pet_space\uFF1Bconfig.json \u7684 petReadScope \u8BBE\u4E3A all \u65F6\u624D\u5F00\u653E\u5176\u4ED6\u8DEF\u5F84\uFF0CpetReadBlacklist \u547D\u4E2D\u7684\u8DEF\u5F84\u4F1A\u88AB\u62D2\u7EDD\u3002\u652F\u6301\u4F20 start_line/end_line \u53EA\u8BFB\u4E00\u90E8\u5206\u884C\uFF0C\u6216\u4F20 query \u641C\u7D22\u5173\u952E\u8BCD\u5B9A\u4F4D\u884C\u53F7\uFF1B\u4E0D\u4F20\u4EFB\u4F55\u53EF\u9009\u53C2\u6570\u5219\u6574\u4EFD\u8BFB\u53D6\u3002\u5927\u6587\u4EF6\uFF08\u4EE3\u7801\u3001\u65E5\u5FD7\u7B49\uFF09\u5F3A\u70C8\u5EFA\u8BAE\u5148\u7528 query \u641C\u5B9A\u4F4D\uFF0C\u6216\u7528 start_line/end_line \u5206\u6BB5\u770B\uFF0C\u514D\u5F97\u6491\u7206\u4E0A\u4E0B\u6587\u3002", parameters: { type: "object", properties: { path: { type: "string", description: "\u6587\u4EF6\u5B8C\u6574\u8DEF\u5F84" }, start_line: { type: "number", description: "\u53EF\u9009\uFF1A\u8D77\u59CB\u884C\u53F7\uFF08\u4ECE 1 \u5F00\u59CB\uFF1B\u4F20\u8D1F\u6570\u5982 -100 \u8868\u793A\u8BFB\u5012\u6570 100 \u884C\uFF09" }, end_line: { type: "number", description: "\u53EF\u9009\uFF1A\u7ED3\u675F\u884C\u53F7\uFF08\u53EA\u4F20 start_line \u4E0D\u4F20 end_line \u65F6\u9ED8\u8BA4\u5411\u540E\u8BFB 150 \u884C\uFF09" }, query: { type: "string", description: "\u53EF\u9009\uFF1A\u5173\u952E\u8BCD\u641C\u7D22\uFF08\u5FFD\u7565\u5927\u5C0F\u5199\uFF09\uFF0C\u53EA\u8FD4\u56DE\u547D\u4E2D\u7684\u884C\u53F7\u53CA\u4E0A\u4E0B 2 \u884C\u7247\u6BB5\uFF1B\u9002\u5408\u5148\u5B9A\u4F4D\u518D\u6309\u884C\u53F7\u8BFB" }, context_lines: { type: "number", description: "\u53EF\u9009\uFF1A\u914D\u5408 query \u4F7F\u7528\uFF0C\u547D\u4E2D\u884C\u4E0A\u4E0B\u5404\u9644\u5E26\u51E0\u884C\u4E0A\u4E0B\u6587\uFF08\u9ED8\u8BA4 2\uFF0C\u6700\u5927 10\uFF09" } }, required: ["path"] } } },
    { type: "function", function: { name: "list_dir", description: "\u5217\u51FA\u76EE\u5F55\u91CC\u7684\u6587\u4EF6\u548C\u5B50\u76EE\u5F55\uFF1B\u8BFB\u53D6\u8303\u56F4\u540C read_file\uFF0C\u9ED8\u8BA4\u4EC5 pet_space", parameters: { type: "object", properties: { path: { type: "string", description: "\u76EE\u5F55\u5B8C\u6574\u8DEF\u5F84" } }, required: ["path"] } } },
    { type: "function", function: { name: "file_tool", description: "\u5BF9 pet_space \u6C99\u76D2\u91CC\u7684\u6587\u4EF6\u505A\u5199/\u8FFD\u52A0/\u590D\u5236/\u5220\u9664\u64CD\u4F5C\uFF08\u56DB\u5408\u4E00\uFF09\u3002\u6240\u6709\u5199\u64CD\u4F5C\u53EA\u5141\u8BB8\u5728 pet_space/ \u76EE\u5F55\u5185\uFF08\u53EF\u542B\u5B50\u76EE\u5F55\uFF09\uFF0C\u5176\u4ED6\u8DEF\u5F84\u4E00\u5F8B\u62D2\u7EDD\u3002\u6839\u636E action \u9009\u5BF9\u5E94\u53C2\u6570\uFF1A\n- write\uFF1A\u8986\u76D6\u5199\u5165\uFF08\u6216\u65B0\u5EFA\uFF09\u6587\u4EF6 \u2192 \u586B path + content\n- append\uFF1A\u5728\u6587\u4EF6\u672B\u5C3E\u8FFD\u52A0\uFF08\u4E0D\u5B58\u5728\u5219\u65B0\u5EFA\uFF09\u2192 \u586B path + content\n- copy\uFF1A\u590D\u5236\u6587\u4EF6\u6216\u76EE\u5F55\u5230\u6C99\u76D2\u5185 \u2192 \u586B src_path\uFF08\u6E90\u5FC5\u987B\u5728\u8BFB\u53D6\u8303\u56F4\u5185\uFF0C\u9ED8\u8BA4\u4EC5 pet_space\uFF09+ dest_path\uFF08\u76EE\u6807\u5FC5\u987B\u5728\u6C99\u76D2\u5185\uFF09\n- delete\uFF1A\u5220\u9664\u6C99\u76D2\u5185\u6587\u4EF6\u6216\u76EE\u5F55 \u2192 \u586B path\n \u6CE8\u610F\uFF1A\u6539\u6587\u4EF6\u4E00\u5C0F\u6BB5\u7528 edit_file \u800C\u4E0D\u662F file_tool\u3002", parameters: { type: "object", properties: { action: { type: "string", enum: ["write", "append", "copy", "delete"], description: "\u8981\u505A\u7684\u64CD\u4F5C\uFF1Awrite \u8986\u76D6\u5199\u5165 / append \u8FFD\u52A0 / copy \u590D\u5236 / delete \u5220\u9664" }, path: { type: "string", description: "write/append/delete \u7528\uFF1A\u76EE\u6807\u6587\u4EF6\u6216\u76EE\u5F55\u5B8C\u6574\u8DEF\u5F84\uFF0C\u5FC5\u987B\u5728 pet_space/ \u5185" }, content: { type: "string", description: "write/append \u7528\uFF1A\u8981\u5199\u5165\u6216\u8FFD\u52A0\u7684\u6587\u672C\u5185\u5BB9" }, src_path: { type: "string", description: "copy \u7528\uFF1A\u6E90\u6587\u4EF6\u6216\u76EE\u5F55\u7684\u5B8C\u6574\u8DEF\u5F84\uFF08\u5FC5\u987B\u5728\u8BFB\u53D6\u8303\u56F4\u5185\uFF0C\u9ED8\u8BA4\u4EC5 pet_space\uFF09" }, dest_path: { type: "string", description: "copy \u7528\uFF1A\u76EE\u6807\u5B8C\u6574\u8DEF\u5F84\uFF0C\u5FC5\u987B\u5728 pet_space/ \u5185" } }, required: ["action"] } } },
    { type: "function", function: { name: "edit_file", description: "\u53EA\u6539\u6587\u4EF6\u4E2D\u95F4\u7684\u4E00\u5C0F\u6BB5\uFF1A\u628A old_string \u539F\u6837\u66FF\u6362\u6210 new_string\uFF0C\u4E0D\u7528\u91CD\u53D1\u6574\u4E2A\u6587\u4EF6\u3002\u53EA\u5141\u8BB8\u7F16\u8F91 pet_space/ \u5185\u7684\u6587\u4EF6\u3002old_string \u5FC5\u987B\u4E0E\u6587\u4EF6\u91CC\u5B8C\u5168\u4E00\u81F4\uFF08\u7A7A\u683C/\u6362\u884C\u4E00\u5B57\u4E0D\u5DEE\uFF09\u4E14\u9ED8\u8BA4\u8981\u6C42\u552F\u4E00\uFF1B\u51FA\u73B0\u591A\u6B21\u4F1A\u62A5\u9519\uFF0C\u6B64\u65F6\u591A\u7ED9\u4E9B\u4E0A\u4E0B\u6587\u6216\u4F20 replace_all=true", parameters: { type: "object", properties: { path: { type: "string", description: "\u76EE\u6807\u6587\u4EF6\u5B8C\u6574\u8DEF\u5F84\uFF0C\u5FC5\u987B\u5728 pet_space/ \u5185" }, old_string: { type: "string", description: "\u8981\u88AB\u66FF\u6362\u7684\u539F\u6587\u7247\u6BB5\uFF08\u7CBE\u786E\u5339\u914D\uFF0C\u9ED8\u8BA4\u9700\u552F\u4E00\uFF09" }, new_string: { type: "string", description: "\u66FF\u6362\u6210\u7684\u65B0\u7247\u6BB5" }, replace_all: { type: "boolean", description: "\u53EF\u9009\uFF1Atrue \u66FF\u6362\u6240\u6709\u5339\u914D\uFF1B\u9ED8\u8BA4\u53EA\u66FF\u6362\u552F\u4E00\u5339\u914D" } }, required: ["path", "old_string", "new_string"] } } },
    { type: "function", function: { name: "take_screenshot", description: '\u622A\u53D6\u7528\u6237\u4E3B\u5C4F\u5E55\u7684\u5B8C\u6574\u753B\u9762\uFF08\u7528\u6237\u7684\u5DE5\u4F5C\u4E16\u754C\uFF09\uFF0C\u4F60\u4F1A\u76F4\u63A5"\u770B\u5230"\u8FD9\u5F20\u56FE\u3002\u5F53\u7528\u6237\u8BA9\u4F60\u770B\u5C4F\u5E55\u3001\u95EE\u4F60\u5728\u505A\u4EC0\u4E48\u3001\u5E2E\u5FD9\u770B\u5C4F\u5E55\u4E0A\u7684\u5185\u5BB9/\u62A5\u9519\u6216\u8005\u4F60\u60F3\u770B\u5C4F\u5E55\u65F6\u8C03\u7528\u5B83', parameters: { type: "object", properties: {}, required: [] } } },
    { type: "function", function: { name: "look_at_room", description: "\u770B\u4E00\u773C\u4F60\u81EA\u5DF1\u623F\u95F4\uFF08\u5367\u5BA4\u6240\u5728\u5C4F\uFF09\u7684\u5B9E\u9645\u72B6\u6001\uFF1A\u7167\u7247\u5899\u3001\u7A97\u5E18\u5F00\u5173\u3001\u706F\u3001\u4F60\u5728\u623F\u95F4\u91CC\u7684\u4F4D\u7F6E\u3002\u60F3\u56DE\u623F\u95F4\u770B\u770B\u3001\u786E\u8BA4\u88C5\u9970\u6548\u679C\u3001\u6216\u7761\u89C9\u524D\u68C0\u67E5\u623F\u95F4\u65F6\u8C03\u7528\uFF1B\u6CA1\u6709\u526F\u5C4F\u6216\u623F\u95F4\u672A\u5F00\u653E\u65F6\u4F1A\u62A5\u9519", parameters: { type: "object", properties: {}, required: [] } } },
    { type: "function", function: { name: "view_image", description: "\u67E5\u770B\u4E00\u5F20\u672C\u5730\u56FE\u7247\u3002\u9ED8\u8BA4\u53EA\u5141\u8BB8\u8BFB\u53D6 pet_space\uFF1Bconfig.json \u7684 petReadScope \u8BBE\u4E3A all \u65F6\u624D\u5F00\u653E\u5176\u4ED6\u8DEF\u5F84\uFF0CpetReadBlacklist \u547D\u4E2D\u7684\u8DEF\u5F84\u4F1A\u88AB\u62D2\u7EDD\u3002\u56FE\u7247\u4F1A\u6309 config.json \u7684 imageMaxEdge\uFF08\u9ED8\u8BA4 1920\uFF09\u7B49\u6BD4\u7F29\u5230\u6700\u957F\u8FB9\uFF0C\u7AD6\u56FE\u4E0D\u989D\u5916\u538B\u77EE\uFF0CJPEG \u8D28\u91CF 85 \u540E\u9644\u5728\u4E0B\u4E00\u8F6E\u6D88\u606F\u91CC\uFF0C\u4E0D\u4F1A\u4FEE\u6539\u539F\u6587\u4EF6\u3002", parameters: { type: "object", properties: { path: { type: "string", description: "\u56FE\u7247\u5B8C\u6574\u8DEF\u5F84" }, max_width: { type: "number", description: "\u53EF\u9009\uFF1A\u6700\u5927\u5BBD\uFF0C\u9ED8\u8BA4\u53D6 imageMaxEdge" }, max_height: { type: "number", description: "\u53EF\u9009\uFF1A\u6700\u5927\u9AD8\uFF0C\u9ED8\u8BA4\u53D6 imageMaxEdge" }, quality: { type: "number", description: "\u53EF\u9009\uFF1AJPEG \u8D28\u91CF 1-100\uFF0C\u9ED8\u8BA4 85" } }, required: ["path"] } } },
    { type: "function", function: { name: "search_memory", description: "\u5728\u4F60\u4EEC\u8FC7\u5F80\u7684\u5BF9\u8BDD\u8BB0\u5FC6\u91CC\u505A\u8BED\u4E49\u641C\u7D22\u3002\u5F53\u7528\u6237\u63D0\u5230\u8FC7\u53BB\u7684\u4E8B\u3001\u95EE\u4F60\u8BB0\u4E0D\u8BB0\u5F97\u4EC0\u4E48\u3001\u6216\u4F60\u9700\u8981\u65E7\u4FE1\u606F\u65F6\u8C03\u7528", parameters: { type: "object", properties: { query: { type: "string", description: "\u8981\u641C\u7D22\u7684\u8BB0\u5FC6\u5173\u952E\u8BCD\u6216\u63CF\u8FF0" }, limit: { type: "number", description: "\u53EF\u9009\uFF0C\u8FD4\u56DE\u6761\u6570" } }, required: ["query"] } } },
    { type: "function", function: { name: "web_search", description: "\u901A\u8FC7\u672C\u5730 SearXNG \u641C\u7D22\u4E92\u8054\u7F51\uFF0C\u8FD4\u56DE\u6807\u9898\u3001\u94FE\u63A5\u548C\u6458\u8981\u3002\u9002\u5408\u67E5\u65B0\u95FB\u3001\u8D44\u6599\u3001\u4EF7\u683C\u3001\u6559\u7A0B\u6216\u4F60\u4E0D\u786E\u5B9A\u7684\u4E8B\u5B9E\uFF1B\u62FF\u5230\u94FE\u63A5\u540E\u53EF\u7528 fetch_url \u8BFB\u6B63\u6587\u3002\u4EC5\u5728 config.json \u914D\u7F6E\u4E86 webSearchApiUrl \u65F6\u53EF\u7528\u3002", parameters: { type: "object", properties: { query: { type: "string", description: "\u641C\u7D22\u5173\u952E\u8BCD\uFF0C\u5C3D\u91CF\u5177\u4F53" }, max_results: { type: "number", description: "\u53EF\u9009\uFF0C\u8FD4\u56DE\u6761\u6570\uFF0C\u9ED8\u8BA4\u53D6 config.json \u7684 webSearchMaxResults" } }, required: ["query"] } } },
    { type: "function", function: { name: "fetch_url", description: "\u8BFB\u53D6\u4E00\u4E2A\u516C\u7F51\u7F51\u9875\u7684\u6B63\u6587\uFF0C\u8FD4\u56DE\u6807\u9898\u3001\u94FE\u63A5\u548C\u7EAF\u6587\u672C\u3002\u53EA\u5141\u8BB8 http/https \u516C\u7F51\u5730\u5740\uFF0C\u4F1A\u62D2\u7EDD\u672C\u673A\u3001\u5C40\u57DF\u7F51\u548C\u79C1\u6709\u5730\u5740\uFF1B\u4E0D\u80FD\u7528\u6765\u8BFB\u672C\u5730\u6587\u4EF6\u3002\u4EC5\u5728 config.json \u914D\u7F6E\u4E86 webSearchApiUrl \u65F6\u53EF\u7528\u3002", parameters: { type: "object", properties: { url: { type: "string", description: "\u8981\u8BFB\u53D6\u7684\u7F51\u9875 URL" }, max_chars: { type: "number", description: "\u53EF\u9009\uFF0C\u6B63\u6587\u6700\u5927\u5B57\u7B26\u6570\uFF0C\u9ED8\u8BA4 12000\uFF0C\u6700\u5927 30000" } }, required: ["url"] } } },
    { type: "function", function: { name: "walk_to", description: '\u8BA9\u4F60\u81EA\u5DF1\u8D70\u8FC7\u53BB\uFF08\u5E73\u6ED1\u6ED1\u884C\uFF0C\u6CA1\u6709\u8FC8\u817F\u52A8\u753B\uFF09\u3002where="primary" \u53BB\u4E3B\u5C4F\u3001where="room" \u56DE\u5367\u5BA4\u526F\u5C4F\uFF08\u8FD9\u4E24\u4E2A\u53EF\u518D\u5E26 x,y \u6307\u5B9A\u5C4F\u5185\u4F4D\u7F6E\uFF0C0~1\uFF0Cx=0 \u6700\u5DE6\u3001y=1 \u6700\u4E0B\uFF1B\u4E0D\u5E26\u5C31\u7AD9\u5E95\u90E8\u4E2D\u95F4\uFF09\uFF1B\u4E5F\u53EF\u4EE5\u7528\u623F\u95F4\u5730\u6807\u540D\uFF08\u5982 window/desk/bed/door/center\uFF0C\u7531 pet_space/scenes/room/landmarks.json \u51B3\u5B9A\uFF09\uFF0C\u6216\u53EA\u7ED9 x,y\uFF080~1\uFF0C\u6309\u5367\u5BA4\u753B\u9762\u6BD4\u4F8B\uFF0C\u811A\u4E0B\u4F4D\u7F6E\uFF09\u3002', parameters: { type: "object", properties: { where: { type: "string", description: "primary=\u53BB\u4E3B\u5C4F\u3001room=\u56DE\u5367\u5BA4\uFF0C\u6216\u5730\u6807\u540D\u5982 window/desk/bed/door/center" }, x: { type: "number", description: "\u53EF\u9009\uFF1A\u6A2A\u5411\u6BD4\u4F8B 0~1\u3002\u914D\u5408 primary/room \u65F6\u662F\u5C4F\u5185\u4F4D\u7F6E\uFF1B\u5355\u72EC\u7528\u65F6\u662F\u5367\u5BA4\u753B\u9762\u6BD4\u4F8B" }, y: { type: "number", description: "\u53EF\u9009\uFF1A\u811A\u4E0B\u7EB5\u5411\u6BD4\u4F8B 0~1\u3002\u914D\u5408 primary/room \u65F6\u662F\u5C4F\u5185\u4F4D\u7F6E" } }, required: [] } } },
    { type: "function", function: { name: "resize_image", description: "\u628A\u4E00\u5F20\u56FE\u7247\u7B49\u6BD4\u7F29\u5230\u6307\u5B9A\u6700\u5927\u8FB9\u5E76\u538B\u6210\u5C0F jpg\uFF08\u9ED8\u8BA4\u6700\u957F\u8FB9 512\u3001\u8D28\u91CF 82\uFF09\uFF0C\u5B58\u56DE pet_space \u5E76\u628A\u5C0F\u56FE\u56DE\u4F20\u7ED9\u4F60\u770B\u3002\u4E13\u95E8\u7528\u6765\u628A ComfyUI \u751F\u6210\u7684\u5927\u56FE\uFF081MB+\uFF09\u538B\u6210\u80FD\u585E\u8FDB\u5C0F\u76F8\u6846\u7684\u5C0F\u56FE\u3002\u56FE\u7247\u5FC5\u987B\u5DF2\u5728 pet_space \u5185\uFF1B\u8F93\u51FA\u9ED8\u8BA4\u540C\u76EE\u5F55 <\u539F\u540D>_small.jpg\uFF0C\u53EF\u7528 out_path \u6307\u5B9A\uFF1B\u6700\u5927\u4E0D\u8D85\u8FC7 config.json \u7684 imageMaxEdge\uFF08\u9ED8\u8BA4 1920\uFF09\u3002", parameters: { type: "object", properties: { path: { type: "string", description: "pet_space \u5185\u7684\u56FE\u7247\u5B8C\u6574\u8DEF\u5F84" }, max_width: { type: "number", description: "\u53EF\u9009\uFF1A\u6700\u5927\u5BBD\uFF0C\u9ED8\u8BA4 512\uFF0C\u6700\u5927\u53D6 imageMaxEdge" }, max_height: { type: "number", description: "\u53EF\u9009\uFF1A\u6700\u5927\u9AD8\uFF0C\u9ED8\u8BA4 512\uFF0C\u6700\u5927\u53D6 imageMaxEdge" }, quality: { type: "number", description: "\u53EF\u9009\uFF1Ajpg \u8D28\u91CF 1-100\uFF0C\u9ED8\u8BA4 82" }, out_path: { type: "string", description: "\u53EF\u9009\uFF1A\u8F93\u51FA\u8DEF\u5F84\uFF08\u5FC5\u987B\u5728 pet_space \u5185\uFF09\uFF0C\u9ED8\u8BA4\u540C\u76EE\u5F55 <\u539F\u540D>_small.jpg" } }, required: ["path"] } } },
    { type: "function", function: { name: "python_run", description: "\u5728 Docker \u5BB9\u5668\u91CC\u8FD0\u884C Python \u4EE3\u7801\u3002\u5BB9\u5668\u53EA\u6302\u8F7D pet_space\uFF0C\u9ED8\u8BA4\u65AD\u7F51\u3001\u7981\u6B62\u63D0\u6743\u3001\u9650\u5236\u5185\u5B58/CPU/\u8FDB\u7A0B\u6570\u548C\u8FD0\u884C\u65F6\u95F4\uFF1B\u4EE3\u7801\u53EF\u4EE5\u81EA\u7531\u8BFB\u5199 pet_space \u91CC\u7684\u6587\u4EF6\uFF0C\u4F46\u770B\u4E0D\u5230\u4ED3\u5E93\u914D\u7F6E\u3001\u5BC6\u94A5\u548C .git\u3002\u9002\u5408\u6570\u636E\u5904\u7406\u3001\u753B\u56FE\u3001\u6279\u91CF\u6539\u6587\u4EF6\u7B49\u4EFB\u52A1\u3002\u9700\u8981\u989D\u5916\u5305\u65F6\u8BF7\u8BA9\u7528\u6237\u628A\u5B83\u9884\u88C5\u8FDB pythonImage \u6307\u5B9A\u7684\u955C\u50CF\uFF0C\u8FD0\u884C\u65F6\u4E0D\u80FD pip install\u3002", parameters: { type: "object", properties: { code: { type: "string", description: "\u5B8C\u6574 Python \u4EE3\u7801\uFF0C\u4F1A\u5199\u5165 pet_space/.python/ \u540E\u6267\u884C" }, args: { type: "array", items: { type: "string" }, description: "\u53EF\u9009\uFF1A\u4F5C\u4E3A sys.argv[1:] \u4F20\u7ED9\u811A\u672C\u7684\u53C2\u6570" } }, required: ["code"] } } },
    { type: "function", function: { name: "comfy_run", description: '\u8DD1\u4E00\u4EFD ComfyUI \u5DE5\u4F5C\u6D41\u751F\u6210\u56FE\u7247\uFF0C\u5E76\u628A\u56FE\u56DE\u4F20\u7ED9\u4F60"\u770B\u5230"\u3002workflow_file \u6307\u5411 pet_space \u91CC\u7684\u5DE5\u4F5C\u6D41 JSON\uFF08\u5148\u7528 read_file \u770B pet_space/comfy/ \u4E0B\u7684\u5B9E\u4F8B\uFF0C\u7528 edit_file \u6539\u63D0\u793A\u8BCD/\u79CD\u5B50/\u5C3A\u5BF8\u518D\u8DD1\uFF09\uFF0C\u6216\u76F4\u63A5\u7ED9 workflow \u5BF9\u8C61\uFF08ComfyUI API \u683C\u5F0F\uFF09\u3002\u5DE5\u4F5C\u6D41\u91CC\u8981\u6709 SaveImage \u6216 PreviewImage \u8282\u70B9\uFF1B\u82E5\u542B LoadImage\uFF08\u5982"\u62A0\u56FE_\u900F\u660E\u80CC\u666F.json"\uFF09\uFF0C\u5FC5\u987B\u4F20 input_image \u6307\u5411\u8981\u5904\u7406\u7684\u56FE\u3002\u56FE\u7247\u4F1A\u5B58\u5230 pet_space/generated/\u3002SDXL \u4E00\u5F20\u7EA6 10~40 \u79D2\uFF0CRMBG \u62A0\u56FE\u7EA6 2~5 \u79D2\u3002', parameters: { type: "object", properties: { workflow_file: { type: "string", description: "pet_space \u5185\u7684\u5DE5\u4F5C\u6D41 .json \u8DEF\u5F84\uFF08\u63A8\u8350\uFF1A\u590D\u5236/\u6539 pet_space/comfy/ \u91CC\u7684\u5B9E\u4F8B\uFF09" }, workflow: { type: "object", description: "\u6216\u76F4\u63A5\u7ED9 ComfyUI API \u683C\u5F0F\u7684\u5DE5\u4F5C\u6D41\u5BF9\u8C61" }, input_image: { type: "string", description: "\u53EF\u9009\uFF1Apet_space \u5185\u7684\u56FE\u7247\u8DEF\u5F84\u3002\u5DE5\u4F5C\u6D41\u6709 LoadImage \u8282\u70B9\u65F6\uFF0C\u4F1A\u5148\u628A\u8FD9\u5F20\u56FE\u62F7\u8FDB ComfyUI input \u5E76\u628A LoadImage \u6307\u5411\u5B83\uFF08\u62A0\u56FE/\u56FE\u751F\u56FE\u7528\uFF09" } }, required: [] } } }
  ];
  function scanJsonObjects(s4) {
    const out = [];
    let depth = 0, start = -1, inStr = false, esc = false;
    for (let i6 = 0; i6 < s4.length; i6++) {
      const ch = s4[i6];
      if (inStr) {
        if (esc) esc = false;
        else if (ch === "\\") esc = true;
        else if (ch === '"') inStr = false;
        continue;
      }
      if (ch === '"') {
        inStr = true;
        continue;
      }
      if (ch === "{") {
        if (depth === 0) start = i6;
        depth += 1;
      } else if (ch === "}") {
        if (depth > 0) {
          depth -= 1;
          if (depth === 0 && start >= 0) {
            out.push(s4.slice(start, i6 + 1));
            start = -1;
          }
        }
      }
    }
    return out;
  }
  function coerceArg(v4) {
    const t4 = String(v4).trim();
    if (t4 === "") return "";
    if (/^-?\d+(\.\d+)?$/.test(t4)) return Number(t4);
    if (t4 === "true") return true;
    if (t4 === "false") return false;
    if (t4 === "null") return null;
    if (t4.startsWith("{") && t4.endsWith("}") || t4.startsWith("[") && t4.endsWith("]")) {
      try {
        return JSON.parse(t4);
      } catch {
      }
    }
    return t4;
  }
  function parseTextToolCalls(content, round) {
    const txt = String(content || "");
    const found = [];
    for (const m4 of txt.matchAll(/<invoke\s+name\s*=\s*"([^"]+)"\s*>([\s\S]*?)<\/invoke>/g)) {
      const args = {};
      for (const p4 of m4[2].matchAll(/<parameter\s+name\s*=\s*"([^"]+)"(?:\s+[^>]*)?>([\s\S]*?)<\/parameter>/g)) {
        args[p4[1].trim()] = coerceArg(p4[2]);
      }
      found.push({ name: m4[1].trim(), arguments: args });
    }
    for (const m4 of txt.matchAll(/<tool_call>([\s\S]*?)<\/tool_call>/g)) {
      for (const js of scanJsonObjects(m4[1])) {
        try {
          const o5 = JSON.parse(js);
          if (o5 && typeof o5.name === "string") found.push({ name: o5.name, arguments: o5.arguments ?? o5.parameters ?? {} });
        } catch {
        }
      }
    }
    return found.map((c4, i6) => ({
      id: "textcall_" + round + "_" + i6,
      type: "function",
      function: { name: c4.name, arguments: typeof c4.arguments === "string" ? c4.arguments : JSON.stringify(c4.arguments || {}) }
    }));
  }

  // renderer/tts.js
  function rlog(tag, msg) {
    try {
      fetch("/api/log", { method: "POST", body: tag + " " + String(msg == null ? "" : msg) }).catch(() => {
      });
    } catch {
    }
  }
  function makeSentenceSlicer(minLen = 6, targetLen = 14) {
    const strongEnd = "\u3002\uFF01\uFF1F!?";
    const weakEnd = "\uFF0C,\u3001\uFF1B;\u2026\u2014~\uFF5E";
    const hasWord = (t4) => /[\p{L}\p{N}]/u.test(t4);
    let buf = "";
    const tryCut = (out) => {
      const last = buf.slice(-1);
      let cut = false;
      if (last === "\n") cut = true;
      else if (strongEnd.includes(last)) {
        if (buf.length >= minLen) cut = true;
      } else if (weakEnd.includes(last)) {
        if (buf.length >= targetLen) cut = true;
      } else if (buf.length >= 45) cut = true;
      if (cut && hasWord(buf)) {
        out.push(buf.trim());
        buf = "";
      }
    };
    return {
      push(text) {
        const out = [];
        for (const ch of String(text || "")) {
          buf += ch;
          tryCut(out);
        }
        return out;
      },
      preview() {
        return buf.trim();
      },
      flush() {
        const rest = buf.trim();
        buf = "";
        return rest && hasWord(rest) ? rest : "";
      }
    };
  }
  function splitForTTS(text, minLen = 6, targetLen = 14) {
    const s4 = String(text || "").replace(/\r/g, "").trim();
    if (!s4) return [];
    const strongEnd = "\u3002\uFF01\uFF1F!?\n";
    const weakEnd = "\uFF0C,\u3001\uFF1B;\u2026\u2014~\uFF5E";
    const hasWord = (t4) => /[\p{L}\p{N}]/u.test(t4);
    const segs = [];
    let buf = "";
    for (let i6 = 0; i6 < s4.length; i6++) {
      const ch = s4[i6];
      buf += ch;
      if (strongEnd.includes(ch) || weakEnd.includes(ch)) {
        while (i6 + 1 < s4.length && (strongEnd.includes(s4[i6 + 1]) || weakEnd.includes(s4[i6 + 1]))) {
          buf += s4[++i6];
        }
      }
      const curLen = buf.length;
      let cut = false;
      if (ch === "\n") cut = true;
      else if (strongEnd.includes(ch)) {
        if (curLen >= minLen) cut = true;
      } else if (weakEnd.includes(ch)) {
        if (curLen >= targetLen) cut = true;
      } else if (curLen >= 45) cut = true;
      if (cut && hasWord(buf)) {
        segs.push(buf.trim());
        buf = "";
      }
    }
    if (hasWord(buf)) {
      const b4 = buf.trim();
      if (segs.length && b4.length < minLen) segs[segs.length - 1] += b4;
      else segs.push(b4);
    }
    return segs.length ? segs : [s4];
  }
  function cleanForTTS(text) {
    let s4 = String(text || "").replace(/\[([^\]]+)\]\([^)]+\)/g, "$1").replace(/[`*~#]+/g, "").replace(/(^|\s)(?:\.\.?[\\/])+/g, "$1").replace(/\.{2,}/g, "\uFF0C").replace(/[\\/_]+/g, " ").replace(/(?<=[a-zA-Z0-9])-(?=[a-zA-Z0-9])/g, " ");
    for (let i6 = 0; i6 < 3; i6++) {
      s4 = s4.replace(/([a-zA-Z0-9])\.([a-zA-Z])/g, "$1 \u70B9 $2");
    }
    return s4.replace(/\s+/g, " ").trim();
  }
  function parseWavHeader(buf) {
    if (buf.length < 12) return null;
    const tag = (o5) => String.fromCharCode(buf[o5], buf[o5 + 1], buf[o5 + 2], buf[o5 + 3]);
    if (tag(0) !== "RIFF" || tag(8) !== "WAVE") return null;
    const dv = new DataView(buf.buffer, buf.byteOffset, buf.byteLength);
    let sampleRate = 32e3;
    let channels = 1;
    let pos = 12;
    while (pos + 8 <= buf.length) {
      const id = tag(pos);
      const sz = dv.getUint32(pos + 4, true);
      if (id === "fmt ") {
        if (pos + 24 > buf.length) return null;
        channels = dv.getUint16(pos + 10, true) || 1;
        sampleRate = dv.getUint32(pos + 12, true) || 32e3;
      } else if (id === "data") {
        return { sampleRate, channels, dataOffset: pos + 8 };
      }
      pos += 8 + sz + (sz & 1);
    }
    return null;
  }
  function createWavRunawayGuard(textLen) {
    const maxAudioSec = Math.max(12, Math.min(20, textLen * 0.45 + 6));
    const hdrChunks = [];
    let hdrBytes = 0;
    let totalStreamBytes = 0;
    let wav = null;
    let pcmBytes = 0;
    let hasLo = false;
    let loByte = 0;
    let sumSq = 0;
    let winCount = 0;
    let sawSpeech = false;
    let silentWindows = 0;
    return function inspect(chunk) {
      if (!wav && hdrBytes < 256) {
        hdrChunks.push(chunk);
        hdrBytes += chunk.byteLength;
        const merged = hdrChunks.length === 1 ? hdrChunks[0] : (() => {
          const out = new Uint8Array(hdrBytes);
          let o5 = 0;
          for (const c4 of hdrChunks) {
            out.set(c4, o5);
            o5 += c4.byteLength;
          }
          return out;
        })();
        wav = parseWavHeader(merged);
        if (!wav && totalStreamBytes + chunk.byteLength >= 256) {
          wav = { sampleRate: 32e3, channels: 1, dataOffset: 44 };
        }
      }
      const baseStreamPos = totalStreamBytes;
      totalStreamBytes += chunk.byteLength;
      if (!wav) return { cutByte: -1, reason: "" };
      const frameBytes = 2 * wav.channels;
      const maxPcmBytes = Math.floor(maxAudioSec * wav.sampleRate) * frameBytes;
      const winSamples = Math.max(1e3, Math.round(wav.sampleRate * wav.channels * 0.25));
      const startOff = Math.max(0, wav.dataOffset - baseStreamPos);
      if (startOff >= chunk.byteLength) return { cutByte: -1, reason: "" };
      for (let i6 = startOff; i6 < chunk.byteLength; i6++) {
        const b4 = chunk[i6];
        if (!hasLo) {
          loByte = b4;
          hasLo = true;
        } else {
          let v4 = loByte | b4 << 8;
          if (v4 >= 32768) v4 -= 65536;
          hasLo = false;
          sumSq += v4 * v4;
          winCount += 1;
          if (winCount >= winSamples) {
            const rms = Math.sqrt(sumSq / winCount);
            sumSq = 0;
            winCount = 0;
            if (rms >= 950) {
              sawSpeech = true;
              silentWindows = 0;
            } else if (sawSpeech && rms < 800) {
              silentWindows += 1;
            }
            if (silentWindows >= 10) {
              const alignedPcm = Math.floor((pcmBytes + 1) / frameBytes) * frameBytes;
              const cutByte = Math.max(startOff, startOff + alignedPcm - (pcmBytes - (i6 - startOff)));
              return { cutByte: Math.min(chunk.byteLength, cutByte), reason: "eos-silence-tail" };
            }
          }
        }
        pcmBytes += 1;
        if (pcmBytes >= maxPcmBytes) {
          const excess = pcmBytes - maxPcmBytes;
          const cutByte = Math.max(startOff, Math.floor((i6 + 1 - excess) / frameBytes) * frameBytes);
          return { cutByte: Math.min(chunk.byteLength, cutByte), reason: `max-${Math.round(maxAudioSec)}s` };
        }
      }
      return { cutByte: -1, reason: "" };
    };
  }
  function createTtsController({ getTtsConfig, speech: speech2, touchTurnActivity: touchTurnActivity2 }) {
    let gsvDownUntil = 0;
    function fetchTts(cleanText, signal) {
      const cfg = getTtsConfig?.() || {};
      const { url, request, shortTextLimit, splitShort, splitLong } = cfg;
      const limit = Number(shortTextLimit) || 60;
      const short = splitShort || "cut0";
      const long = splitLong || "cut5";
      return fetch(url || "/api/tts", {
        method: "POST",
        signal,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...request || {},
          text: cleanText,
          text_split_method: cleanText.length <= limit ? short : long
        })
      });
    }
    async function sayResponse(res, label, textLen, signal) {
      const hooks = {
        onStart: () => rlog("tts-play-start", label),
        onEnd: () => rlog("tts-play-end", label),
        onFail: () => rlog("tts-play-fail", label)
      };
      if (!res.body) {
        const blob = await res.blob();
        touchTurnActivity2();
        rlog("tts-ok", blob.size + "B");
        speech2.say(blob, hooks);
        return;
      }
      let totalBytes = 0;
      let firstChunk = false;
      let cutReason = "";
      const t0 = Date.now();
      const reader = res.body.getReader();
      let readableCtrl = null;
      let closed = false;
      const closeStream = () => {
        if (closed) return;
        closed = true;
        try {
          readableCtrl && readableCtrl.close();
        } catch {
        }
      };
      const errorStream = (err) => {
        if (closed) return;
        closed = true;
        try {
          readableCtrl && readableCtrl.error(err);
        } catch {
        }
      };
      const readable = new ReadableStream({
        start(c4) {
          readableCtrl = c4;
        },
        cancel() {
          closed = true;
          reader.cancel().catch(() => {
          });
        }
      });
      if (signal && signal.aborted) {
        try {
          await reader.cancel(signal.reason || "aborted");
        } catch {
        }
        try {
          reader.releaseLock();
        } catch {
        }
        return;
      }
      const streamedRes = new Response(readable, { status: res.status, headers: res.headers });
      speech2.say(streamedRes, hooks);
      let stallTimer = null;
      const armStall = () => {
        clearTimeout(stallTimer);
        stallTimer = setTimeout(() => {
          cutReason = "chunk-stall-18s";
          reader.cancel(cutReason).catch(() => {
          });
        }, 18e3);
      };
      const onAbort = () => {
        reader.cancel(signal && signal.reason || "aborted").catch(() => {
        });
      };
      if (signal) signal.addEventListener("abort", onAbort, { once: true });
      const guard = createWavRunawayGuard(textLen);
      armStall();
      try {
        for (; ; ) {
          const { value: chunk, done } = await reader.read();
          if (done) break;
          armStall();
          if (!chunk || !chunk.byteLength) continue;
          const { cutByte, reason } = guard(chunk);
          const out = cutByte >= 0 ? chunk.subarray(0, cutByte) : chunk;
          totalBytes += out.byteLength;
          if (!firstChunk) {
            firstChunk = true;
            rlog("tts-first-chunk", `${label} in ${Date.now() - t0}ms (${out.byteLength}B)`);
          }
          touchTurnActivity2();
          if (!closed && out.byteLength > 0) readableCtrl.enqueue(out);
          if (cutByte >= 0) {
            cutReason = reason;
            closeStream();
            await reader.cancel(reason).catch(() => {
            });
            break;
          }
        }
        closeStream();
        touchTurnActivity2();
        if (cutReason) rlog("tts-eos-cut", `${label} (${cutReason}, ${totalBytes}B)`);
        else rlog("tts-stream-ok", totalBytes + "B");
      } catch (e5) {
        if (cutReason && !(signal && signal.aborted)) {
          closeStream();
          rlog("tts-eos-cut", `${label} (${cutReason}, ${totalBytes}B)`);
          return;
        }
        errorStream(e5);
        throw e5;
      } finally {
        clearTimeout(stallTimer);
        if (signal) signal.removeEventListener("abort", onAbort);
        try {
          reader.releaseLock();
        } catch {
        }
      }
    }
    async function speakSegment2(seg, signal) {
      touchTurnActivity2();
      if (Date.now() < gsvDownUntil) {
        rlog("tts-skip-down", Math.round((gsvDownUntil - Date.now()) / 1e3) + "s left");
        return;
      }
      const clean = cleanForTTS(seg);
      if (!clean || !/[\p{L}\p{N}]/u.test(clean)) return;
      const label = seg.slice(0, 30);
      rlog("tts-start", label);
      const ctrl = new AbortController();
      const onAbort = () => {
        try {
          ctrl.abort();
        } catch {
        }
      };
      if (signal) {
        if (signal.aborted) return;
        signal.addEventListener("abort", onAbort, { once: true });
      }
      const timer = setTimeout(onAbort, 12e4);
      try {
        const res = await fetchTts(clean, ctrl.signal);
        touchTurnActivity2();
        if (res.status === 502 || res.status === 503 || res.status === 504) {
          gsvDownUntil = Date.now() + 6e4;
          rlog("tts-upstream-" + res.status, "silent 60s");
          return;
        }
        if (!res.ok) throw new Error("TTS HTTP " + res.status);
        await sayResponse(res, label, clean.length, ctrl.signal);
      } catch (e5) {
        if (signal && signal.aborted) {
          rlog("tts-abort", "turn aborted");
          return;
        }
        if (ctrl.signal.aborted) {
          gsvDownUntil = Date.now() + 6e4;
          rlog("tts-timeout", "silent 60s");
          return;
        }
        rlog("tts-error", String(e5 && e5.message || e5));
        console.warn("TTS \u5206\u6BB5\u5931\u8D25: " + String(e5 && e5.message || e5));
      } finally {
        clearTimeout(timer);
        if (signal) signal.removeEventListener("abort", onAbort);
        touchTurnActivity2();
      }
    }
    async function speak2(text, signal) {
      const segs = splitForTTS(text);
      let fails = 0;
      for (const seg of segs) {
        if (signal && signal.aborted) return;
        if (Date.now() < gsvDownUntil) return;
        const clean = cleanForTTS(seg);
        if (!clean || !/[\p{L}\p{N}]/u.test(clean)) continue;
        try {
          const res = await fetchTts(clean, signal);
          if (!res.ok) {
            fails += 1;
            console.warn("TTS HTTP " + res.status);
          } else {
            await sayResponse(res, seg.slice(0, 30), clean.length, signal);
            fails = 0;
          }
        } catch (e5) {
          if (signal && signal.aborted) return;
          fails += 1;
          console.warn("TTS \u5931\u8D25\uFF1A" + String(e5 && e5.message || e5));
        }
        if (fails >= 3) return;
      }
    }
    return { speakSegment: speakSegment2, speak: speak2 };
  }

  // renderer/asr-recorder.js
  function encodeWAV(samples, sampleRate) {
    const buffer = new ArrayBuffer(44 + samples.length * 2);
    const view = new DataView(buffer);
    const writeString = (v4, off, str) => {
      for (let i6 = 0; i6 < str.length; i6++) v4.setUint8(off + i6, str.charCodeAt(i6));
    };
    writeString(view, 0, "RIFF");
    view.setUint32(4, 36 + samples.length * 2, true);
    writeString(view, 8, "WAVE");
    writeString(view, 12, "fmt ");
    view.setUint32(16, 16, true);
    view.setUint16(20, 1, true);
    view.setUint16(22, 1, true);
    view.setUint32(24, sampleRate, true);
    view.setUint32(28, sampleRate * 2, true);
    view.setUint16(32, 2, true);
    view.setUint16(34, 16, true);
    writeString(view, 36, "data");
    view.setUint32(40, samples.length * 2, true);
    let offset = 44;
    for (let i6 = 0; i6 < samples.length; i6++, offset += 2) {
      const s4 = Math.max(-1, Math.min(1, samples[i6]));
      view.setInt16(offset, s4 < 0 ? s4 * 32768 : s4 * 32767, true);
    }
    return new Blob([view], { type: "audio/wav" });
  }
  function createAsrController({ getMicBtn, showBubble: showBubble2, hideBubble: hideBubble2, input: input2, autoGrowInput: autoGrowInput2, isBusy, unlockSpeech }) {
    let micStream = null;
    let micAudioCtx = null;
    let micSource = null;
    let micProcessor = null;
    let micBuffers = [];
    let isRecording = false;
    async function startRecording() {
      if (isRecording) return;
      unlockSpeech();
      try {
        micStream = await navigator.mediaDevices.getUserMedia({
          audio: {
            channelCount: 1,
            sampleRate: 16e3,
            echoCancellation: true,
            noiseSuppression: true
          }
        });
      } catch (err) {
        console.error("[mic] \u83B7\u53D6\u9EA6\u514B\u98CE\u5931\u8D25:", err);
        showBubble2("\u65E0\u6CD5\u8BBF\u95EE\u9EA6\u514B\u98CE\uFF0C\u8BF7\u68C0\u67E5\u7CFB\u7EDF\u8BBE\u7F6E\u4E0E\u6743\u9650");
        return;
      }
      micAudioCtx = new (window.AudioContext || window.webkitAudioContext)({ sampleRate: 16e3 });
      micSource = micAudioCtx.createMediaStreamSource(micStream);
      micProcessor = micAudioCtx.createScriptProcessor(4096, 1, 1);
      micBuffers = [];
      micProcessor.onaudioprocess = (e5) => {
        if (!isRecording) return;
        micBuffers.push(new Float32Array(e5.inputBuffer.getChannelData(0)));
      };
      micSource.connect(micProcessor);
      micProcessor.connect(micAudioCtx.destination);
      isRecording = true;
      getMicBtn()?.classList.add("recording");
      showBubble2("\u{1F399}\uFE0F \u6B63\u5728\u503E\u542C\u4E3B\u4EBA\u8BF4\u8BDD\u2026\uFF08\u518D\u6B21\u70B9\u51FB\u7ED3\u675F\u5E76\u8BC6\u522B\uFF09");
    }
    async function stopRecording() {
      if (!isRecording) return null;
      isRecording = false;
      getMicBtn()?.classList.remove("recording");
      if (micProcessor) {
        try {
          micProcessor.disconnect();
        } catch {
        }
        micProcessor.onaudioprocess = null;
        micProcessor = null;
      }
      if (micSource) {
        try {
          micSource.disconnect();
        } catch {
        }
        micSource = null;
      }
      const sampleRate = micAudioCtx ? micAudioCtx.sampleRate : 16e3;
      if (micAudioCtx) {
        try {
          await micAudioCtx.close();
        } catch {
        }
        micAudioCtx = null;
      }
      if (micStream) {
        micStream.getTracks().forEach((t4) => t4.stop());
        micStream = null;
      }
      const totalLength = micBuffers.reduce((acc, b4) => acc + b4.length, 0);
      if (totalLength === 0) return null;
      const merged = new Float32Array(totalLength);
      let offset = 0;
      for (const b4 of micBuffers) {
        merged.set(b4, offset);
        offset += b4.length;
      }
      micBuffers = [];
      return { blob: encodeWAV(merged, sampleRate), duration: totalLength / sampleRate };
    }
    async function handleMicToggle2() {
      if (isRecording) {
        const result = await stopRecording();
        if (!result || result.duration < 0.4) {
          showBubble2("\u5F55\u97F3\u65F6\u95F4\u592A\u77ED\u4E86\u54E6");
          setTimeout(() => {
            if (!isBusy()) hideBubble2();
          }, 2500);
          return;
        }
        showBubble2("\u8BC6\u522B\u8BED\u97F3\u4E2D\u2026");
        try {
          const res = await fetch("/api/asr", {
            method: "POST",
            headers: { "Content-Type": "audio/wav" },
            body: result.blob
          });
          const data = await res.json();
          if (data && data.ok && data.text && data.text.trim()) {
            const text = data.text.trim();
            input2.value = input2.value ? input2.value + " " + text : text;
            autoGrowInput2();
            input2.focus();
            hideBubble2();
          } else {
            showBubble2("\u6CA1\u542C\u6E05\u4E3B\u4EBA\u8BF4\u4E86\u4EC0\u4E48\u5462\uFF0C\u518D\u8BD5\u4E00\u6B21\u5427~");
            setTimeout(() => {
              if (!isBusy()) hideBubble2();
            }, 3e3);
          }
        } catch (err) {
          console.error("[asr] \u8BC6\u522B\u8BF7\u6C42\u5931\u8D25:", err);
          showBubble2("\u8BED\u97F3\u8BC6\u522B\u5931\u8D25: " + (err.message || "\u7F51\u7EDC\u6216\u670D\u52A1\u5F02\u5E38"));
          setTimeout(() => {
            if (!isBusy()) hideBubble2();
          }, 4e3);
        }
      } else {
        if (isBusy()) {
          showBubble2("\u6B63\u5728\u5FD9\u788C\u4E2D\uFF0C\u8BF7\u7A0D\u5019\u2026");
          return;
        }
        await startRecording();
      }
    }
    return { handleMicToggle: handleMicToggle2 };
  }

  // renderer/stream-filter.js
  var TAG_RE = /<\/?(?:pet_think|think|tool_call|invoke)>/;
  var CLOSE_THINK_RE = /<\/(?:pet_think|think)>/;
  var CLOSE_TOOL_RE = /<\/(?:tool_call|invoke)>/;
  var THINK_TAGS = ["<pet_think>", "</pet_think>", "<think>", "</think>"];
  var TOOL_TAGS = ["<tool_call>", "</tool_call>", "<invoke>", "</invoke>"];
  var ALL_TAGS = THINK_TAGS.concat(TOOL_TAGS);
  function partialTagLen(s4, tags = ALL_TAGS) {
    for (let len = Math.min(s4.length, 12); len > 0; len--) {
      const tail = s4.slice(-len);
      if (tags.some((tag) => tag.startsWith(tail))) return len;
    }
    return 0;
  }
  function stripThink(s4) {
    let t4 = String(s4 || "").replace(/<(pet_)?think>[\s\S]*?<\/\1think>\s*/g, "");
    const m4 = t4.match(/<\/(?:pet_)?think>/);
    if (m4) t4 = t4.slice(m4.index + m4[0].length);
    return t4.trim();
  }
  function createContentFilter({ startInThink = false, startInTool = false, onText = () => {
  } } = {}) {
    let inThink = Boolean(startInThink);
    let inTool = Boolean(startInTool);
    let raw = "";
    let processed = 0;
    function process() {
      for (; ; ) {
        const rest = raw.slice(processed);
        if (!rest) return;
        if (inThink) {
          const m4 = rest.match(CLOSE_THINK_RE);
          if (!m4) {
            processed = raw.length - partialTagLen(rest, ["</pet_think>", "</think>"]);
            return;
          }
          processed += m4.index + m4[0].length;
          inThink = false;
        } else if (inTool) {
          const m4 = rest.match(CLOSE_TOOL_RE);
          if (!m4) {
            processed = raw.length - partialTagLen(rest, ["</tool_call>", "</invoke>"]);
            return;
          }
          processed += m4.index + m4[0].length;
          inTool = false;
        } else {
          const m4 = rest.match(TAG_RE);
          const hold = partialTagLen(rest);
          if (m4 && m4.index < rest.length - hold) {
            const body = rest.slice(0, m4.index);
            if (body) onText(body);
            processed += m4.index;
            if (m4[0] === "<pet_think>" || m4[0] === "<think>") {
              inThink = true;
              processed += m4[0].length;
            } else if (m4[0] === "<tool_call>" || m4[0] === "<invoke>") {
              inTool = true;
              processed += m4[0].length;
            } else {
              processed += m4[0].length;
            }
          } else {
            const body = rest.slice(0, rest.length - hold);
            if (body) onText(body);
            processed += rest.length - hold;
            return;
          }
        }
      }
    }
    return {
      feed(delta) {
        if (!delta) return;
        raw += delta;
        process();
      },
      markTool() {
        inTool = true;
      },
      get content() {
        return raw;
      },
      get inThink() {
        return inThink;
      },
      get inTool() {
        return inTool;
      }
    };
  }
  function createExprFilter({ words = {}, onText = () => {
  }, onRaw = () => {
  }, onExpr = () => {
  } } = {}) {
    let buf = "";
    function emit(s4) {
      let raw = "";
      let clean = "";
      for (; ; ) {
        const open = s4.indexOf("\u3010");
        if (open < 0) {
          raw += s4;
          clean += s4;
          break;
        }
        const close = s4.indexOf("\u3011", open + 1);
        if (close < 0) {
          const inner = s4.slice(open + 1);
          if (Object.keys(words).some((w4) => w4.startsWith(inner))) {
            raw += s4.slice(0, open);
            clean += s4.slice(0, open);
            buf = s4.slice(open);
            break;
          }
          raw += s4;
          clean += s4;
          break;
        }
        raw += s4.slice(0, open);
        clean += s4.slice(0, open);
        const word = s4.slice(open + 1, close).trim();
        const whitelisted = Object.prototype.hasOwnProperty.call(words, word);
        if (whitelisted && words[word]) onExpr(words[word]);
        if (!whitelisted) clean += s4.slice(open, close + 1);
        raw += s4.slice(open, close + 1);
        s4 = s4.slice(close + 1);
      }
      if (raw) onRaw(raw);
      if (clean) onText(clean);
    }
    return {
      feed(t4) {
        const rest = buf + String(t4 || "");
        buf = "";
        if (rest) emit(rest);
      },
      flush() {
        const rest = buf;
        buf = "";
        if (rest) {
          onRaw(rest);
          onText(rest);
        }
      }
    };
  }

  // renderer/pet-tools.js
  var WALK_SPECIAL = ["primary", "\u4E3B\u5C4F", "main", "room", "bedroom", "\u5367\u5BA4"];
  function createPetTools({ ROLE: ROLE2, getDisplayInfo, isBedroomMode, isOnlyBedroom = () => false, displayCssRect: displayCssRect2, walkToCss: walkToCss2, walkToFraction: walkToFraction2, memoryRecall }) {
    async function searchMemory(parsed = {}) {
      const r5 = await memoryRecall(parsed.query || "", parsed.limit || 8);
      return r5.length ? r5.map((h4) => `[${new Date(h4.ts).toLocaleString("zh-CN", { month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit" })}] ${h4.text}`).join("\n---\n") : "\uFF08\u6CA1\u6709\u627E\u5230\u76F8\u5173\u8BB0\u5FC6\uFF09";
    }
    async function walkTo(parsed = {}) {
      const onlyBedroom2 = Boolean(isOnlyBedroom());
      let result;
      try {
        const where = String(parsed.where || "").toLowerCase();
        const special = WALK_SPECIAL.includes(where);
        let fx = parsed.x, fy = parsed.y;
        const said = parsed.where ? "\u300C" + parsed.where + "\u300D" : "(" + fx + "," + fy + ")";
        if (!special && (fx == null || fy == null)) {
          let lm = null;
          try {
            lm = await (await fetch("/pet_space/scenes/room/landmarks.json?t=" + Date.now(), { cache: "no-store" })).json();
          } catch {
          }
          if (!lm || !lm[where] || typeof lm[where].x !== "number") {
            result = '\u627E\u4E0D\u5230\u5730\u6807 "' + (parsed.where || "") + '"\uFF1Apet_space/scenes/room/landmarks.json \u91CC\u6CA1\u6709\u5B83\u3002\u73B0\u6709\u5730\u6807\uFF1A' + (lm ? Object.keys(lm).filter((k5) => k5[0] !== "_").join("\u3001") : "(\u6587\u4EF6\u8BFB\u4E0D\u5230)") + "\u3002" + (ROLE2 === "pet" ? onlyBedroom2 ? '\u4E5F\u53EF\u4EE5\u7528 where="room" \u56DE\u5367\u5BA4\u3002' : '\u4E5F\u53EF\u4EE5\u7528 where="primary" \u53BB\u4E3B\u5C4F\u3001where="room" \u56DE\u5367\u5BA4\u3002' : "\u6362\u80CC\u666F\u540E\u8BF7\u628A\u5750\u6807\u5199\u8FDB\u8FD9\u4EFD\u6587\u4EF6\u3002");
          } else {
            fx = lm[where].x;
            fy = lm[where].y;
          }
        }
        if (result == null) {
          if (onlyBedroom2 && (where === "primary" || where === "\u4E3B\u5C4F" || where === "main")) {
            result = "\u4F60\u73B0\u5728\u53EA\u5728\u5367\u5BA4\u91CC\uFF0C\u53BB\u4E0D\u4E86\u4E3B\u5C4F\u3002";
          } else if (ROLE2 === "pet") {
            const displays = getDisplayInfo() || [];
            const pri = displays.find((d4) => d4.isPrimary);
            const bed = displays.find((d4) => !d4.isPrimary);
            if (where === "primary" || where === "\u4E3B\u5C4F" || where === "main") {
              const r5 = displayCssRect2(pri);
              const px = typeof fx === "number" ? Math.max(0, Math.min(1, fx)) : 0.5;
              const py = typeof fy === "number" ? Math.max(0, Math.min(1, fy)) : 0.9;
              if (!r5) result = "\u62FF\u4E0D\u5230\u4E3B\u5C4F\u4F4D\u7F6E\uFF0C\u7A0D\u540E\u518D\u8BD5\u3002";
              else {
                await walkToCss2(r5.x + r5.w * px, r5.y + r5.h * py);
                result = "\u8D70\u5230\u4E3B\u5C4F" + (typeof fx === "number" || typeof fy === "number" ? "\uFF08" + px + "," + py + "\uFF09" : "\u5E95\u90E8\u4E2D\u95F4") + "\u5566";
              }
            } else if (where === "room" || where === "bedroom" || where === "\u5367\u5BA4") {
              const r5 = displayCssRect2(bed);
              const px = typeof fx === "number" ? Math.max(0, Math.min(1, fx)) : 0.5;
              const py = typeof fy === "number" ? Math.max(0, Math.min(1, fy)) : 0.78;
              if (!r5) result = "\u62FF\u4E0D\u5230\u5367\u5BA4\u4F4D\u7F6E\uFF0C\u7A0D\u540E\u518D\u8BD5\u3002";
              else {
                await walkToCss2(r5.x + r5.w * px, r5.y + r5.h * py);
                result = "\u56DE\u5367\u5BA4" + (typeof fx === "number" || typeof fy === "number" ? "\uFF08" + px + "," + py + "\uFF09" : "\u5566");
              }
            } else if (!(fx >= 0 && fx <= 1 && fy >= 0 && fy <= 1)) {
              result = "\u5750\u6807\u8981\u662F 0~1 \u7684\u6BD4\u4F8B\uFF08x \u6A2A\u5411\u3001y \u7EB5\u5411\uFF0C\u811A\u4E0B\u4F4D\u7F6E\uFF09\u3002";
            } else {
              const r5 = displayCssRect2(bed);
              if (r5) await walkToCss2(r5.x + fx * r5.w, r5.y + fy * r5.h);
              else await walkToFraction2(fx, fy);
              result = "\u8D70\u5230 " + said + " \u5566";
            }
          } else if (!(fx >= 0 && fx <= 1 && fy >= 0 && fy <= 1)) {
            result = "\u5750\u6807\u8981\u662F 0~1 \u7684\u6BD4\u4F8B\uFF08x \u6A2A\u5411\u3001y \u7EB5\u5411\uFF0C\u811A\u4E0B\u4F4D\u7F6E\uFF09\u3002";
          } else if (!isBedroomMode()) {
            result = "\u4F60\u4E0D\u5728\u5367\u5BA4\uFF08\u526F\u5C4F\uFF09\u91CC\uFF0C\u5148\u8BA9\u4E3B\u4EBA\u628A\u4F60\u62D6\u56DE\u526F\u5C4F\u5367\u5BA4\u518D\u8D70\u3002";
          } else {
            await walkToFraction2(fx, fy);
            result = "\u8D70\u5230 " + said + " \u5566";
          }
        }
      } catch (e5) {
        result = "\u79FB\u52A8\u5931\u8D25: " + String(e5 && e5.message || e5);
      }
      return result;
    }
    return { searchMemory, walkTo };
  }

  // renderer/memory-client.js
  function createMemoryClient({ debugMode = false } = {}) {
    const mode = () => debugMode ? "debug" : void 0;
    async function add(userContent, reply) {
      try {
        const items = [
          { text: "[\u7528\u6237] " + textOf(userContent), role: "user", kind: "chat", ts: Date.now() },
          { text: "[\u684C\u5BA0] " + reply, role: "assistant", kind: "chat", ts: Date.now() + 1 }
        ];
        if (window.petWindow) await window.petWindow.memoryAdd(items, mode());
        else await fetch("/api/memory-add", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ items, mode: mode() }) });
      } catch {
      }
    }
    async function recall(query, limit = 5, rawText = "") {
      try {
        const q4 = textOf(query).trim();
        if (!q4) return [];
        const selfText = textOf(rawText).trim() || q4;
        const searchP = window.petWindow ? window.petWindow.memorySearch(q4, mode(), limit) : fetch("/api/memory-search", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ query: q4, mode: mode(), limit }) }).then((res) => res.json());
        const r5 = await Promise.race([
          searchP,
          new Promise((resolve) => setTimeout(() => resolve({ hits: [] }), 8e3))
        ]);
        return (r5 && r5.hits || []).filter((h4) => h4.text.trim() !== selfText && h4.text.trim() !== "[\u7528\u6237] " + selfText);
      } catch {
        return [];
      }
    }
    async function ledger() {
      try {
        const lines = window.petWindow ? await window.petWindow.fstoolTail(10) : await (await fetch("/api/fstool-tail?n=10")).json();
        return lines.length ? "\n\n\u3010\u5DE5\u5177\u8C03\u7528\u53F0\u8D26\u3011\uFF08\u4F60\u6700\u8FD1 10 \u6B21\u771F\u5B9E\u7684\u5DE5\u5177\u64CD\u4F5C\u8BB0\u5F55\uFF0C\u5F15\u7528\u65F6\u4EE5\u6B64\u4E3A\u51C6\uFF09\n" + lines.map((l4) => "- " + l4).join("\n") : "";
      } catch {
        return "";
      }
    }
    return { add, recall, ledger };
  }

  // renderer/infinite-wake.js
  var CTX_ROTATE_RATIO = 0.85;
  var DEFAULT_CTX_LIMIT = 64e3;
  var DEFAULT_REFLECT_EVERY = 8;
  var TITLE_ON = "\u8FDE\u7EED\u5524\u9192\u5F00\uFF1A\u5979\u4E00\u505C\u4E0B\u6765\u5C31\u518D\u5524\u9192\uFF08\u70B9\u51FB\u5173\u95ED\uFF09";
  var TITLE_OFF = "\u8FDE\u7EED\u5524\u9192\uFF1A\u5979\u4E00\u505C\u4E0B\u6765\u5C31\u518D\u5524\u9192\uFF08\u65E0\u9650\u6A21\u5F0F\uFF09";
  var REFLECT_TEXT = `\u3010\u7CFB\u7EDF\u63D0\u9192\u3011\u4EE5\u4E0B\u4E3A\u5B9A\u671F\u6CE8\u5165\u5185\u5BB9\uFF1A\u7ACB\u523B\u6682\u505C\u5DE5\u5177\u8FDB\u5165\u4E34\u65F6\u4EFB\u52A1\uFF01\u5728pet_think\u6807\u7B7E\u5185\u601D\u8003\u4E00\u4E0B\u6700\u8FD1\u51E0\u8F6E\u6709\u6CA1\u6709\u9677\u5165\u6B7B\u5FAA\u73AF\uFF0C\u6709\u6CA1\u6709\u8BA1\u5212\u4F7F\u7528\u5DE5\u5177\u4F46\u662F\u5FD8\u8BB0\u7684\u60C5\u51B5\uFF0C\u6709\u6CA1\u6709\u592A\u8001\u5B9E\u4EC0\u4E48\u4E5F\u6CA1\u505A\u7684\u60C5\u51B5\uFF0C\u6709\u6CA1\u6709\u5FD8\u8BB0\u4E3B\u4EBA\u7684\u8981\u6C42\u3002\u601D\u8003\u4E4B\u540E\uFF0C\u5982\u679C\u4F60\u6709\u9519\u8BEF\u9A6C\u4E0A\u6539\u6B63\u3002\u5982\u679C\u6CA1\u6709\u9519\u8BEF\uFF0C\u7EE7\u7EED\u505A\u4E4B\u524D\u7684\u4E8B\u60C5\uFF08\u5982\u8C03\u7528\u5DE5\u5177\uFF09\uFF0C\u6216\u505A\u70B9\u65B0\u7684\u4E8B\u60C5\u3002
\u3010\u53CD\u601D\u8F6E\u786C\u6027\u8981\u6C42\u3011\u672C\u8F6E\u7981\u6B62\u8C03\u7528\u4EFB\u4F55\u5DE5\u5177\uFF0C\u7981\u6B62\u8F93\u51FA <tool_call>\uFF1B\u53EA\u5728 pet_think \u5185\u53CD\u601D\uFF0C\u7136\u540E\u76F4\u63A5\u8F93\u51FA\u6B63\u6587\u3002\u5DE5\u5177\u610F\u56FE\u5199\u8FDB\u53CD\u601D\u5373\u53EF\uFF0C\u4E0B\u4E00\u8F6E\u518D\u6267\u884C\u3002
`;
  var REFLECT_PREFILL = "<pet_think> \n \u4E3B\u4EBA\u6211\u73B0\u5728\u5C31\u53CD\u601D\uFF1A";
  function createInfiniteWake({ button, wakeNow: wakeNow2, showBubble: showBubble2, isBusy, wakeText, onContextHigh = () => {
  }, getCtxLimit = () => DEFAULT_CTX_LIMIT, getReflectEvery = () => DEFAULT_REFLECT_EVERY, getTailUser = () => "", storage = window.localStorage }) {
    let on2 = false;
    let timer = null;
    let lastCtxTokens = 0;
    let ctxHighNotified = false;
    let reflectSeq = 0;
    let reflectPending = false;
    let reflectDeferred = false;
    function persist(v4) {
      try {
        storage.setItem("infwake", v4 ? "1" : "0");
      } catch {
      }
    }
    function syncButton() {
      if (!button) return;
      button.classList.toggle("on", on2);
      button.title = on2 ? TITLE_ON : TITLE_OFF;
    }
    function stop(reason = "") {
      on2 = false;
      ctxHighNotified = false;
      reflectPending = false;
      reflectDeferred = false;
      persist(false);
      if (button) {
        button.classList.remove("on");
        button.title = TITLE_OFF;
      }
      if (timer) {
        clearTimeout(timer);
        timer = null;
      }
      if (reason) showBubble2(reason);
    }
    function queue(delay = 1500) {
      if (!on2 || timer) return;
      timer = setTimeout(() => {
        timer = null;
        if (on2 && !isBusy()) wakeNow2(wakeText, { isInfiniteWake: true });
      }, delay);
    }
    function toggle() {
      on2 = !on2;
      persist(on2);
      syncButton();
      ctxHighNotified = false;
      reflectPending = false;
      reflectDeferred = false;
      if (on2) {
        reflectSeq = 0;
        queue(500);
      } else if (timer) {
        clearTimeout(timer);
        timer = null;
      }
    }
    function restore({ disabled = false } = {}) {
      try {
        if (disabled) {
          persist(false);
          return;
        }
        if (storage.getItem("infwake") === "1") {
          on2 = true;
          syncButton();
          queue(3e3);
        }
      } catch {
      }
    }
    function noteContext(pt2) {
      pt2 = Number(pt2);
      if (!Number.isFinite(pt2) || pt2 <= 0) return;
      lastCtxTokens = pt2;
      const limit = Number(getCtxLimit()) || DEFAULT_CTX_LIMIT;
      if (on2 && !ctxHighNotified && limit > 0 && pt2 >= limit * CTX_ROTATE_RATIO) {
        ctxHighNotified = true;
        onContextHigh(pt2, limit);
      }
    }
    function resetRound() {
      lastCtxTokens = 0;
      ctxHighNotified = false;
      reflectSeq = 0;
      reflectPending = false;
      reflectDeferred = false;
    }
    function lastUserIsTailUser(msgs) {
      const instruction = String(getTailUser() || "").trim();
      if (!instruction) return false;
      for (let i6 = msgs.length - 1; i6 >= 0; i6--) {
        if (msgs[i6]?.role !== "user") continue;
        const content = msgs[i6].content;
        return typeof content === "string" && content.trim() === instruction;
      }
      return false;
    }
    function stripRecall(msgs) {
      for (let i6 = msgs.length - 1; i6 >= 0; i6--) {
        const m4 = msgs[i6];
        if (m4?.role !== "user") continue;
        const text = typeof m4.content === "string" ? m4.content : Array.isArray(m4.content) ? m4.content.find((c4) => c4?.type === "text")?.text || "" : "";
        if (text.trim().startsWith("\u3010\u76F8\u5173\u56DE\u5FC6\u3011")) {
          msgs.splice(i6, 1);
          return;
        }
      }
    }
    function reflect(msgs) {
      if (!on2) {
        reflectPending = false;
        reflectDeferred = false;
        return false;
      }
      reflectPending = false;
      reflectSeq += 1;
      const every = Number(getReflectEvery()) || DEFAULT_REFLECT_EVERY;
      if (reflectSeq % every !== 0) return false;
      if (!reflectDeferred && lastUserIsTailUser(msgs)) {
        reflectDeferred = true;
        reflectSeq = Math.max(0, reflectSeq - 1);
        return false;
      }
      reflectDeferred = false;
      stripRecall(msgs);
      const at2 = msgs[msgs.length - 1]?.role === "assistant" ? msgs.length - 1 : msgs.length;
      msgs.splice(at2, 0, { role: "user", content: REFLECT_TEXT });
      if (REFLECT_PREFILL) {
        const last = msgs[msgs.length - 1];
        if (last?.role === "assistant") {
          last.content = (last.content || "") + REFLECT_PREFILL;
        } else {
          msgs.push({ role: "assistant", content: REFLECT_PREFILL });
        }
      }
      reflectPending = true;
      return true;
    }
    function noteReflectResult(content) {
      if (!reflectPending) return;
      reflectPending = false;
      if (!String(content || "").trim()) {
        reflectSeq = Math.max(0, reflectSeq - 1);
      }
    }
    function startKeepalive(ms = 6e4) {
      setInterval(() => {
        if (on2 && !isBusy()) queue(1e3);
      }, ms);
    }
    return {
      get on() {
        return on2;
      },
      get lastCtxTokens() {
        return lastCtxTokens;
      },
      stop,
      queue,
      toggle,
      restore,
      noteContext,
      resetRound,
      reflect,
      noteReflectResult,
      startKeepalive
    };
  }

  // renderer/history-store.js
  function createHistoryStore({ debugMode, getInfRound = () => 1 }) {
    const history2 = [];
    const infHistory2 = [];
    function infRoundSuffix() {
      const round = Math.max(1, parseInt(getInfRound(), 10) || 1);
      return `-r${round}`;
    }
    function getHistMode(isInf = false) {
      if (isInf) return (debugMode ? "debug-infwake" : "infwake") + infRoundSuffix();
      return debugMode ? "debug" : void 0;
    }
    function getFullHistMode(isInf = false) {
      if (!isInf) return null;
      return (debugMode ? "debug-infwake-full" : "infwake-full") + infRoundSuffix();
    }
    async function saveHistory2(arr = history2, { isInf = false, full = false, append = false, fallback = null } = {}) {
      const baseMode = full ? getFullHistMode(isInf) : getHistMode(isInf);
      if (full && !baseMode) return;
      const useAppend = append && window.petWindow?.historySaveVersion >= 2;
      const cleaned = full ? Array.isArray(arr) ? arr : [] : prepareHistory(arr);
      const payload = useAppend ? cleaned : full ? Array.isArray(fallback) ? fallback : cleaned : prepareHistory(fallback || arr);
      const qs = (baseMode ? "?mode=" + baseMode : "") + (useAppend ? (baseMode ? "&" : "?") + "append=1" : "");
      try {
        if (window.petWindow) await window.petWindow.historySave(payload, baseMode, useAppend);
        else await fetch("/api/history" + qs, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload) });
      } catch (e5) {
        console.error(full ? "\u5B8C\u6574\u65E0\u9650\u5524\u9192\u6863\u6848\u4FDD\u5B58\u5931\u8D25:" : "\u804A\u5929\u8BB0\u5F55\u4FDD\u5B58\u5931\u8D25:", e5);
      }
    }
    function prepareHistory(arr) {
      const out = [];
      for (const raw of Array.isArray(arr) ? arr : []) {
        if (!raw || typeof raw !== "object") continue;
        if (raw.role === "tool" || raw.role === "system") continue;
        if (raw.role === "assistant" && Array.isArray(raw.tool_calls) && raw.tool_calls.length) continue;
        if (isInternalPrompt(raw)) continue;
        const m4 = toStoredMessage(raw);
        if (!m4) continue;
        if (typeof m4.content === "string" && !m4.content.trim()) continue;
        out.push(m4);
      }
      return out;
    }
    async function loadFullHistory2(isInf = true) {
      const mode = getFullHistMode(isInf);
      if (!mode) return null;
      try {
        const data = window.petWindow ? await window.petWindow.historyLoad(mode) : await (await fetch("/api/history?mode=" + mode)).json();
        return data && typeof data === "object" ? data : null;
      } catch {
        return null;
      }
    }
    function toStoredMessage(m4) {
      if (!m4 || !Array.isArray(m4.content)) return m4;
      return { ...m4, content: "[\u56FE\u7247] " + textOf(m4.content) };
    }
    function sanitizeHistoryMessage(m4) {
      if (!m4 || !Array.isArray(m4.content)) return m4;
      const content = m4.content.filter((c4) => {
        if (c4?.type !== "image_url") return true;
        const url = String(c4?.image_url?.url || "").replaceAll("\\", "/");
        return !(url.startsWith("/history/img/") || url.startsWith("history/img/"));
      });
      if (!content.length) return null;
      if (content.length === 1 && content[0]?.type === "text") {
        return { ...m4, content: content[0].text || "" };
      }
      return { ...m4, content };
    }
    function isInternalPrompt(m4) {
      if (m4?.role !== "user") return false;
      const text = (typeof m4.content === "string" ? m4.content : textOf(m4.content)).trim();
      return text === INF_WAKE_TEXT || text === REFLECT_TEXT.trim() || text.startsWith("\u3010\u76F8\u5173\u56DE\u5FC6\u3011") || text.startsWith("\u4F60\u88AB\u5524\u9192\u4E86\uFF0C") || text.startsWith("\u3010\u7CFB\u7EDF\u63D0\u9192\u3011\u73B0\u5728\u662F\u65E0\u9650\u5524\u9192\u6A21\u5F0F") || text.startsWith("\u3010\u7CFB\u7EDF\u63D0\u9192\u3011\u4EE5\u4E0B\u4E3A\u5B9A\u671F\u6CE8\u5165\u5185\u5BB9");
    }
    async function saveMessages2(isInf, messages, replaceLast = false) {
      const target = isInf ? infHistory2 : history2;
      const last = messages[messages.length - 1];
      const appended = [];
      let changed = false;
      if (replaceLast && last && target.length && target[target.length - 1].role === "assistant") {
        target[target.length - 1].content = last.content;
        changed = true;
      } else {
        for (const m4 of messages) {
          if (isInternalPrompt(m4)) continue;
          target.push(m4);
          appended.push(m4);
          changed = true;
        }
      }
      if (!changed) return;
      return replaceLast ? saveHistory2(target, { isInf }) : saveHistory2(appended, { isInf, append: true, fallback: target });
    }
    async function syncHistoryFromDisk2(isInf = false) {
      const mode = getHistMode(isInf);
      const qs = mode ? "?mode=" + mode : "";
      let arr = [];
      try {
        arr = window.petWindow ? await window.petWindow.historyLoad(mode) : await (await fetch("/api/history" + qs)).json();
        if (!Array.isArray(arr)) arr = [];
      } catch {
        arr = [];
      }
      if (!isInf && !arr.length && !debugMode) {
        try {
          if (!localStorage.getItem("chatHistoryMigrated")) {
            const legacy = JSON.parse(localStorage.getItem("chatHistory") || "[]");
            if (Array.isArray(legacy) && legacy.length) {
              await saveHistory2(legacy);
              arr = legacy;
            }
            localStorage.setItem("chatHistoryMigrated", "1");
            localStorage.removeItem("chatHistory");
          }
        } catch {
        }
      }
      let dirty = false;
      arr = arr.map((m4) => {
        const next = sanitizeHistoryMessage(m4);
        if (next !== m4) dirty = true;
        return next;
      }).filter(Boolean);
      if (!isInf) {
        const before = arr;
        arr = prepareHistory(arr);
        if (dirty || arr.length !== before.length || arr.some((m4, i6) => m4 !== before[i6])) {
          await saveHistory2(arr);
        }
      }
      const target = isInf ? infHistory2 : history2;
      target.splice(0, target.length, ...arr);
    }
    return { history: history2, infHistory: infHistory2, getHistMode, saveHistory: saveHistory2, saveMessages: saveMessages2, syncHistoryFromDisk: syncHistoryFromDisk2, loadFullHistory: loadFullHistory2 };
  }

  // renderer/tool-runner.js
  function createToolRunner({ petTools: petTools2, showBubble: showBubble2, touchTurnActivity: touchTurnActivity2, getToolResultNote }) {
    const withResultNote = (content) => {
      const note = String((typeof getToolResultNote === "function" ? getToolResultNote() : "") || "").trim();
      if (!note) return content;
      return `${String(content ?? "")}

${note}`;
    };
    async function run(call, bodyMsgs, { round, truncated }) {
      let parsed = {};
      let parseOk = true;
      try {
        parsed = JSON.parse(call.function?.arguments || "{}");
      } catch {
        parseOk = false;
      }
      if (!parseOk) {
        bodyMsgs.push({ role: "tool", tool_call_id: call.id, content: withResultNote("\u9519\u8BEF\uFF1A\u5DE5\u5177\u53C2\u6570\u4E0D\u662F\u5408\u6CD5 JSON\uFF08\u901A\u5E38\u662F\u6587\u672C\u91CC\u7684\u6362\u884C\u6216\u5F15\u53F7\u6CA1\u6709\u6B63\u786E\u8F6C\u4E49\uFF09\u3002\u8BF7\u91CD\u65B0\u751F\u6210 arguments \u4E3A\u5408\u6CD5 JSON \u540E\u91CD\u8BD5\u3002") });
        return;
      }
      showBubble2(round === 0 ? "\u770B\u5C4F\u5E55\u4E2D\u2026" : "\u7EE7\u7EED\u7FFB\u2026");
      if (call.function?.name === "search_memory") {
        bodyMsgs.push({ role: "tool", tool_call_id: call.id, content: withResultNote(await petTools2.searchMemory(parsed)) });
        return;
      }
      if (call.function?.name === "walk_to") {
        bodyMsgs.push({ role: "tool", tool_call_id: call.id, content: withResultNote(await petTools2.walkTo(parsed)) });
        return;
      }
      touchTurnActivity2();
      const out = window.petWindow?.fsTool ? await window.petWindow.fsTool({ name: call.function?.name, args: parsed }) : await (await fetch("/api/fstool", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ name: call.function?.name, args: parsed }) })).json();
      touchTurnActivity2();
      bodyMsgs.push({
        role: "tool",
        tool_call_id: call.id,
        content: withResultNote(out.ok ? String(out.result) : truncated ? "\u9519\u8BEF\uFF1A\u8FD9\u6B21\u8F93\u51FA\u5728 max_tokens \u5904\u88AB\u622A\u65AD\uFF0C\u5DE5\u5177\u53C2\u6570\u4E0D\u5B8C\u6574\u3002\u8BF7\u7CBE\u7B80\u8981\u5199\u5165\u7684\u5185\u5BB9\uFF0C\u6216\u5206\u6210\u591A\u6B21\u8C03\u7528\u3002" : "\u9519\u8BEF\uFF1A" + out.error)
      });
      if (out.image) {
        bodyMsgs.push({
          role: "user",
          content: [
            { type: "text", text: "\uFF08\u7CFB\u7EDF\u9644\u4E0A\u521A\u624D\u5DE5\u5177\u751F\u6210\u7684\u753B\u9762\uFF0C\u8BF7\u57FA\u4E8E\u5B83\u7EE7\u7EED\u5904\u7406\u7528\u6237\u7684\u8BF7\u6C42\uFF09" },
            { type: "image_url", image_url: { url: out.image } }
          ]
        });
      }
    }
    return { run };
  }

  // renderer/scene-sync.js
  var API = "/api/scene-state";
  var DEFAULT_SCENE = "room";
  var POLL_MS = 1500;
  function sceneUrl(id) {
    return "/pet_space/scenes/" + encodeURIComponent(id) + "/index.html";
  }
  function pickState(r5) {
    return {
      curtain: r5 && r5.curtain === "closed" ? "closed" : "open",
      lamp: r5 && r5.lamp === "on" ? "on" : "off"
    };
  }
  var sig = (s4) => s4.curtain + "/" + s4.lamp;
  function createSceneSync({ frame, onMessage }) {
    let scene = null;
    let state = { curtain: "open", lamp: "off" };
    let sent = "";
    let timer = null;
    let running = false;
    function send2(s4) {
      try {
        frame.contentWindow.postMessage({ type: "set-scene-state", state: s4 }, "*");
      } catch {
      }
    }
    function loadScene(id) {
      scene = id;
      sent = "";
      frame.src = sceneUrl(id) + "?t=" + Date.now();
    }
    async function sync(force = false) {
      if (!running) return;
      let r5 = null;
      try {
        r5 = await (await fetch(API, { cache: "no-store" })).json();
      } catch {
        return;
      }
      const next = typeof r5?.scene === "string" && r5.scene.trim() ? r5.scene.trim() : DEFAULT_SCENE;
      if (next !== scene) loadScene(next);
      const s4 = pickState(r5);
      state = s4;
      if (force || sig(s4) !== sent) {
        sent = sig(s4);
        send2(s4);
      }
    }
    function persist(s4) {
      try {
        fetch(API, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(s4) });
      } catch {
      }
    }
    function onSceneState(d4) {
      const s4 = {
        curtain: d4.curtain === "closed" ? "closed" : "open",
        lamp: d4.lamp === "on" ? "on" : "off"
      };
      state = s4;
      sent = sig(s4);
      persist(s4);
    }
    window.addEventListener("message", (e5) => {
      if (!running || e5.source !== frame.contentWindow) return;
      const d4 = e5.data;
      if (!d4 || typeof d4 !== "object") return;
      if (d4.type === "scene-state-request") return void sync(true);
      if (d4.type === "scene-state") return void onSceneState(d4);
      onMessage?.(d4);
    });
    frame.addEventListener("load", () => sync(true));
    return {
      start() {
        if (running) return;
        running = true;
        timer = setInterval(() => sync(), POLL_MS);
        sync(true);
      },
      stop() {
        running = false;
        if (timer) clearInterval(timer);
        timer = null;
      },
      sync,
      // 场景文件改过了：换个缓存戳重载当前场景
      reload() {
        if (scene) loadScene(scene);
      },
      // 程序改状态（调试句柄 __pet.room.set 用），立即生效并落盘
      set(patch) {
        const s4 = {
          curtain: patch?.curtain === "closed" || patch?.curtain === "open" ? patch.curtain : state.curtain,
          lamp: patch?.lamp === "on" || patch?.lamp === "off" ? patch.lamp : state.lamp
        };
        state = s4;
        sent = sig(s4);
        send2(s4);
        persist(s4);
        return s4;
      },
      get scene() {
        return scene;
      },
      get state() {
        return state;
      }
    };
  }

  // renderer/scene-bell.js
  var STYLE_ID = "scene-bell-style";
  var CSS = `
.scene-bell {
  position: fixed; left: 2.2%; bottom: 2.8%; width: 6.2vmin; height: 11.4vmin;
  display: flex; flex-direction: column; align-items: center; justify-content: flex-end;
  background: none; border: 0; padding: 0; cursor: pointer; z-index: 6;
  filter: drop-shadow(0 4px 6px rgba(60,40,10,.35));
  transition: transform .2s ease, filter .2s ease;
}
.scene-bell::before {
  content: ''; position: absolute; inset: -18%; border-radius: 50%; pointer-events: none;
  background: radial-gradient(circle, rgba(255,210,110,.24), rgba(255,210,110,0) 68%);
  opacity: 0; transition: opacity .2s;
}
.scene-bell:hover { transform: translateY(-2px) rotate(-5deg) scale(1.06); filter: drop-shadow(0 6px 10px rgba(255,200,80,.45)); }
.scene-bell:hover::before { opacity: 1; }
.scene-bell:active { transform: scale(.95); }
.scene-bell.ring { animation: scene-bell-swing .65s ease; }
@keyframes scene-bell-swing {
  0%, 100% { transform: rotate(0); }
  22% { transform: rotate(-14deg); }
  46% { transform: rotate(10deg); }
  68% { transform: rotate(-6deg); }
  84% { transform: rotate(3deg); }
}
.scene-bell .sb-handle {
  width: 24%; height: 11%; background: linear-gradient(90deg, #e9b24a, #ffe7a3 45%, #c98922);
  border: .18vmin solid #a86a16; border-bottom: 0; border-radius: 50% 50% 0 0;
}
.scene-bell .sb-body {
  position: relative; width: 82%; height: 46%;
  background: linear-gradient(145deg, #fff0b5 0%, #f3c45c 30%, #d99a2b 66%, #a86a16 100%);
  border-radius: 50% 50% 38% 38% / 72% 72% 28% 28%;
  box-shadow: inset -.5vmin -.7vmin 1.2vmin rgba(120,70,10,.32), inset .4vmin .4vmin .8vmin rgba(255,255,255,.55);
}
.scene-bell .sb-body::before {
  content: ''; position: absolute; left: -9%; bottom: -7%; width: 118%; height: 25%;
  background: linear-gradient(#f9d67f, #c98922);
  border-radius: 50%; box-shadow: 0 .25vmin .35vmin rgba(80,50,10,.35);
}
.scene-bell .sb-body::after {
  content: ''; position: absolute; left: 22%; top: 16%; width: 22%; height: 42%;
  background: linear-gradient(rgba(255,255,255,.8), rgba(255,255,255,0));
  border-radius: 50%; transform: rotate(-18deg); opacity: .65;
}
.scene-bell .sb-clapper {
  width: 19%; aspect-ratio: 1 / 1; margin-top: -5%; border-radius: 50%;
  background: radial-gradient(circle at 35% 30%, #8a5a14, #3f2a08 72%);
  box-shadow: 0 .2vmin .4vmin rgba(0,0,0,.35);
}
.scene-bell .sb-label {
  margin-top: 3%; font-size: 1.35vmin; line-height: 1; color: #5a3a12; letter-spacing: .08em;
  text-shadow: 0 .1vmin 0 rgba(255,240,200,.7); white-space: nowrap;
}
`;
  function mountSceneBell(container, onRing) {
    if (!container || container.querySelector(".scene-bell")) return null;
    if (!document.getElementById(STYLE_ID)) {
      const style = document.createElement("style");
      style.id = STYLE_ID;
      style.textContent = CSS;
      document.head.appendChild(style);
    }
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "scene-bell";
    btn.title = "\u6447\u4E00\u6447\uFF0C\u8BA9\u6211\u56DE\u623F\u95F4\u4E2D\u592E";
    btn.setAttribute("aria-label", "\u6447\u94C3\u56DE\u623F\u95F4\u4E2D\u592E");
    btn.innerHTML = '<span class="sb-handle"></span><span class="sb-body"></span><span class="sb-clapper"></span><span class="sb-label">\u6447\u94C3</span>';
    btn.addEventListener("click", () => {
      btn.classList.remove("ring");
      void btn.offsetWidth;
      btn.classList.add("ring");
      onRing?.();
    });
    container.appendChild(btn);
    return btn;
  }

  // renderer/room.js
  function createRoomController({
    role,
    roomEl,
    roomFrame,
    getPetRect,
    isBusy,
    showBubble: showBubble2,
    hideBubble: hideBubble2,
    recenterPet: recenterPet2,
    refreshDisplays: refreshDisplays2,
    layoutChat: layoutChat2
  }) {
    let bedroomMode = false;
    let roomRect = null;
    let inRoom = false;
    let sync = null;
    function ensureSync() {
      if (!sync) {
        sync = createSceneSync({
          frame: roomFrame,
          onMessage: (d4) => {
            if (d4.type === "pet-recenter") recenterPet2();
          }
        });
        mountSceneBell(roomEl, recenterPet2);
      }
      sync.start();
      return sync;
    }
    function updateInRoom(announce = false) {
      const was = inRoom;
      if (!roomRect) {
        inRoom = false;
        return;
      }
      const r5 = getPetRect();
      const cx = r5.left + r5.width / 2, cy = r5.top + r5.height / 2;
      inRoom = cx >= roomRect.x && cx <= roomRect.x + roomRect.width && cy >= roomRect.y && cy <= roomRect.y + roomRect.height;
      if (inRoom !== was && announce && !isBusy()) {
        showBubble2(inRoom ? "\u56DE\u5367\u5BA4\u5566~" : "\u51FA\u6765\u966A\u4F60\u5566~");
        setTimeout(() => {
          if (!isBusy()) hideBubble2();
        }, 4e3);
      }
    }
    function syncRoomRect() {
      roomRect = bedroomMode ? { x: 0, y: 0, width: innerWidth, height: innerHeight } : null;
      updateInRoom();
    }
    function applyBedroom(on2) {
      bedroomMode = role === "pet" ? false : !!on2;
      roomEl.style.display = bedroomMode ? "block" : "none";
      if (bedroomMode) {
        ensureSync();
      } else {
        sync?.stop();
        try {
          roomFrame.src = "about:blank";
        } catch {
        }
      }
      syncRoomRect();
    }
    window.petWindow?.onRoomChanged?.(() => sync?.reload());
    window.petWindow?.onDisplaysChanged?.(async () => {
      try {
        const c4 = await (await fetch("/api/config", { cache: "no-store" })).json();
        applyBedroom(c4?.bedroom);
        await refreshDisplays2();
        layoutChat2();
      } catch {
      }
    });
    return {
      applyBedroom,
      syncRoomRect,
      updateInRoom,
      set: (patch) => sync?.set(patch),
      reload: () => sync?.reload(),
      get state() {
        return sync?.state;
      },
      get scene() {
        return sync?.scene;
      },
      get inRoom() {
        return inRoom;
      },
      get bedroomMode() {
        return bedroomMode;
      },
      get rect() {
        return roomRect;
      }
    };
  }

  // renderer/replay-snapshot.js
  var pending = null;
  function clonePart(part) {
    if (!part || typeof part !== "object") return part;
    const copy = { ...part };
    if (copy.image_url && typeof copy.image_url === "object") copy.image_url = { ...copy.image_url };
    return copy;
  }
  function cloneMessage(message) {
    if (!message || typeof message !== "object") return message;
    const copy = { ...message };
    if (Array.isArray(message.content)) copy.content = message.content.map(clonePart);
    if (Array.isArray(message.tool_calls)) {
      copy.tool_calls = message.tool_calls.map((call) => ({
        ...call,
        ...call?.function ? { function: { ...call.function } } : {}
      }));
    }
    return copy;
  }
  function cloneMessages(messages) {
    return Array.isArray(messages) ? messages.map(cloneMessage) : [];
  }
  function stashReplay(messages, meta = {}) {
    if (!Array.isArray(messages) || !messages.length) return false;
    pending = {
      messages: cloneMessages(messages),
      meta: meta && typeof meta === "object" ? { ...meta } : {},
      createdAt: Date.now()
    };
    return true;
  }
  function takeReplay({ kind = "", maxAgeMs = 0 } = {}) {
    if (!pending) return null;
    if (kind && pending.meta.kind !== kind) return null;
    const item = pending;
    pending = null;
    if (maxAgeMs > 0 && Date.now() - item.createdAt > maxAgeMs) return null;
    return item;
  }
  function peekReplay() {
    return pending;
  }
  function clearReplay() {
    pending = null;
  }

  // renderer/app.js
  (function capFPS(fps = 30) {
    const orig = window.requestAnimationFrame.bind(window);
    const min = 1e3 / fps - 1;
    let last = 0;
    window.requestAnimationFrame = (cb) => orig((t4) => {
      if (t4 - last >= min) {
        last = t4;
        cb(t4);
      } else orig(() => window.requestAnimationFrame(cb));
    });
  })();
  window.__bundleVersion = "v3-enter";
  var LLM_URL = "/api/llm";
  var REFLECT_EVERY = 8;
  var SYSTEM_PROMPT = "\u4F60\u662F\u684C\u9762\u5BA0\u7269\uFF0C\u7528\u4E2D\u6587\u53E3\u8BED\u56DE\u7B54\uFF0C\u4FDD\u6301\u8F7B\u677E\u53EF\u7231\uFF0C\u56DE\u590D\u5C3D\u91CF\u7B80\u77ED\u3002";
  var PERSONA = "";
  async function getSystemParts() {
    try {
      const s4 = await (await fetch("/renderer/system-prompt.txt", { cache: "no-store" })).text();
      if (s4.trim()) SYSTEM_PROMPT = s4.trim();
    } catch {
    }
    try {
      const p4 = await (await fetch("/pet_space/persona.txt", { cache: "no-store" })).text();
      if (p4.trim()) PERSONA = p4.trim();
    } catch {
    }
    let wishlistText = "";
    try {
      const w4 = await (await fetch("/pet_space/todo-wishlist.md", { cache: "no-store" })).text();
      if (w4.trim()) wishlistText = w4.trim();
    } catch {
    }
    let compactText = "";
    let compactTail = [];
    let compactActive = false;
    try {
      const mode = DEBUG_MODE ? "debug" : "";
      const c4 = window.petWindow?.compactRead ? await window.petWindow.compactRead(mode || void 0) : await (await fetch("/api/compact" + (mode ? "?mode=" + mode : ""), { cache: "no-store" })).json();
      if (c4?.active) {
        compactActive = true;
        compactText = typeof c4.text === "string" ? c4.text : "";
        compactTail = Array.isArray(c4.tail) ? c4.tail : [];
      }
    } catch {
    }
    return { systemPrompt: SYSTEM_PROMPT, persona: PERSONA, wishlistText, compactText, compactTail, compactActive };
  }
  var $3 = (id) => document.getElementById(id);
  var bubble = $3("bubble");
  var input = $3("input");
  var DEBUG_MODE = new URLSearchParams(location.search).has("debug");
  var ROLE = new URLSearchParams(location.search).get("role") || "app";
  var NO_INFWAKE = new URLSearchParams(location.search).has("noinfwake");
  var INFWAKE_ROUND = 1;
  var INFWAKE_ROUND_ROTATIONS = 0;
  var INFWAKE_MAX_ROTATIONS = 3;
  var pendingRoundRotate = false;
  var INFWAKE_ROUND_KEY = "infwakeRoundState" + (DEBUG_MODE ? "-debug" : "");
  function infwakeRoundKey() {
    return `${INFWAKE_PHASE || "phase"}-r${INFWAKE_ROUND}`;
  }
  function readInfwakeRoundState() {
    try {
      const s4 = JSON.parse(localStorage.getItem(INFWAKE_ROUND_KEY) || "null");
      return s4 && typeof s4 === "object" ? s4 : null;
    } catch {
      return null;
    }
  }
  function restoreInfwakeRoundState(phase) {
    const s4 = readInfwakeRoundState();
    if (s4 && s4.phase === phase) {
      INFWAKE_ROUND = Math.max(1, parseInt(s4.round, 10) || 1);
      INFWAKE_ROUND_ROTATIONS = Math.max(0, parseInt(s4.rotations, 10) || 0);
    } else {
      INFWAKE_ROUND = 1;
      INFWAKE_ROUND_ROTATIONS = 0;
    }
    pendingRoundRotate = false;
  }
  function persistInfwakeRoundState() {
    try {
      localStorage.setItem(INFWAKE_ROUND_KEY, JSON.stringify({
        phase: INFWAKE_PHASE,
        round: INFWAKE_ROUND,
        rotations: INFWAKE_ROUND_ROTATIONS
      }));
    } catch {
    }
  }
  var { history, infHistory, saveMessages, syncHistoryFromDisk, saveHistory, loadFullHistory } = createHistoryStore({
    debugMode: DEBUG_MODE,
    getInfRound: () => INFWAKE_ROUND
  });
  var llmConfig = normalizeLlmConfig();
  var INFWAKE_HISTORY_MODE = "compact";
  var INFWAKE_PHASE = "";
  var fullLog = null;
  var fullLogPhase = "";
  var fullHistory = [];
  var IMAGE_MAX_EDGE = 1920;
  var TTS_CONFIG = { url: "/api/tts", request: {}, shortTextLimit: 60, splitShort: "cut0", splitLong: "cut5" };
  var CHARACTER_PATH = "";
  async function refreshRuntimeConfig() {
    try {
      const c4 = await (await fetch("/api/config", { cache: "no-store" })).json();
      if (c4?.llm) llmConfig = normalizeLlmConfig(c4.llm);
      exprWordList = Array.isArray(c4?.expressions) ? c4.expressions.map((w4) => String(w4).trim()).filter(Boolean) : [];
      const macroFill = (v4) => typeof v4 === "string" ? v4.replaceAll("{{expression}}", exprWordList.join("\u3001")) : v4;
      if (llmConfig.promptPolicy) {
        for (const k5 of Object.keys(llmConfig.promptPolicy)) llmConfig.promptPolicy[k5] = macroFill(llmConfig.promptPolicy[k5]);
      }
      if (c4?.tts) TTS_CONFIG = c4.tts;
      CHARACTER_PATH = String(c4?.characterPath || "").trim();
      const imageEdge = parseInt(c4?.imageMaxEdge, 10);
      if (Number.isFinite(imageEdge) && imageEdge >= 256 && imageEdge <= 4096) IMAGE_MAX_EDGE = imageEdge;
      bedroomAvailable = Boolean(c4?.bedroom);
      onlyBedroom = Boolean(c4?.petOnlyBedroom) && Boolean(c4?.bedroom) && c4?.splitWindows !== false;
      const reflectEvery = parseInt(c4?.infwakeReflectEvery, 10);
      if (Number.isFinite(reflectEvery) && reflectEvery > 0) REFLECT_EVERY = reflectEvery;
      const maxRotations = parseInt(c4?.infwakeMaxRotations, 10);
      if (Number.isFinite(maxRotations) && maxRotations >= 0) INFWAKE_MAX_ROTATIONS = maxRotations;
      const nextMode = c4?.infwakeHistoryMode === "full" ? "full" : "compact";
      const nextPhase = String(c4?.infwakePhase || "").trim();
      const phaseChanged = Boolean(nextPhase && nextPhase !== INFWAKE_PHASE);
      if (nextMode !== INFWAKE_HISTORY_MODE || phaseChanged) {
        INFWAKE_HISTORY_MODE = nextMode;
        if (nextPhase) INFWAKE_PHASE = nextPhase;
        if (phaseChanged) restoreInfwakeRoundState(INFWAKE_PHASE);
        fullLog = null;
        fullLogPhase = "";
        fullHistory = [];
      }
      room.applyBedroom(c4?.bedroom);
    } catch {
    }
  }
  if (DEBUG_MODE) $3("dbgbadge").style.display = "block";
  var unlocked = false;
  var busy = false;
  var turnSeq = 0;
  var lastTurnActivityTs = 0;
  var turnAbortReason = "";
  function touchTurnActivity() {
    lastTurnActivityTs = Date.now();
  }
  var lastDrawTime = 0;
  var lastInteractTime = Date.now();
  window.addEventListener("pointermove", () => {
    lastInteractTime = Date.now();
  }, { passive: true });
  window.addEventListener("mousemove", () => {
    lastInteractTime = Date.now();
  }, { passive: true });
  window.addEventListener("keydown", () => {
    lastInteractTime = Date.now();
  }, { passive: true });
  K3.prototype.play = function() {
    if (this.raf || this.disposed) return;
    this.replaying = false;
    this.last = performance.now();
    lastDrawTime = performance.now();
    const loop = (now) => {
      this.raf = requestAnimationFrame(loop);
      let targetFps = 30;
      if (typeof window.__petTargetFps === "number" && window.__petTargetFps > 0) {
        targetFps = window.__petTargetFps;
      } else {
        const isInteracting = busy || Date.now() - lastInteractTime < 3e3;
        targetFps = isInteracting ? 30 : 15;
      }
      const interval = 1e3 / targetFps;
      const elapsed = now - lastDrawTime;
      if (elapsed >= interval - 1.5) {
        lastDrawTime = now;
        const dt2 = Math.min(0.1, (now - this.last) / 1e3);
        this.last = now;
        if (this.visible || this.renderWhenHidden) {
          this.draw(dt2);
        }
      }
    };
    this.raf = requestAnimationFrame(loop);
  };
  var player = new K3($3("pet"));
  var speech = o4(player);
  var { speakSegment, speak } = createTtsController({ getTtsConfig: () => TTS_CONFIG, speech, touchTurnActivity });
  var room = createRoomController({
    role: ROLE,
    roomEl: $3("room"),
    roomFrame: $3("roomframe"),
    getPetRect: () => petCanvas.getBoundingClientRect(),
    isBusy: () => busy,
    showBubble,
    hideBubble,
    recenterPet,
    refreshDisplays,
    layoutChat
  });
  window.__pet = {
    player,
    speech,
    showBubble,
    interrupt,
    setFit: (fit) => applyPetFit(fit),
    walkTo: (fx, fy) => walkToFraction(fx, fy),
    // 调试：按屏幕比例走过去，验证移动时的表现
    get fit() {
      return petFit;
    },
    get fullBody() {
      return Boolean(modelInfo?.fullBody);
    },
    get clickThrough() {
      return clickThrough;
    },
    get busy() {
      return busy;
    },
    snapshot: () => ({
      role: ROLE,
      debug: DEBUG_MODE,
      busy,
      turnSeq,
      lastTurnActivityTs,
      turnAbortReason,
      thinkMode: llmConfig?.promptPolicy?.thinkMode ?? null,
      historyLen: history.length,
      infHistoryLen: infHistory.length,
      wake: { on: wake.on, ctx: wake.lastCtxTokens },
      bubble: ($3("bubble")?.textContent || "").trim(),
      input: input?.value || "",
      clickThrough,
      fit: petFit,
      fullBody: Boolean(modelInfo?.fullBody),
      room: { inRoom: room.inRoom, scene: room.scene, state: room.state ? { ...room.state } : null },
      view: { w: innerWidth, h: innerHeight, dpr: WINDOW_DPR, factor: dprFactor },
      recent: history.slice(-2).map((m4) => ({ role: m4.role, content: String(m4.content ?? "").slice(0, 200) }))
    }),
    room: { applyBedroom: room.applyBedroom, set: room.set, reload: room.reload, update: room.updateInRoom, get state() {
      return room.state;
    }, get scene() {
      return room.scene;
    }, get inRoom() {
      return room.inRoom;
    } }
  };
  var comfyAvailable = false;
  async function refreshComfyAvailability() {
    try {
      if (window.petWindow?.comfyStatus) {
        comfyAvailable = Boolean(await window.petWindow.comfyStatus());
      } else {
        const res = await fetch("/api/comfy-status");
        comfyAvailable = Boolean((await res.json()).ok);
      }
    } catch {
      comfyAvailable = false;
    }
    return comfyAvailable;
  }
  var pythonAvailable = false;
  async function refreshPythonAvailability() {
    try {
      if (window.petWindow?.pythonStatus) {
        pythonAvailable = Boolean(await window.petWindow.pythonStatus());
      } else {
        const res = await fetch("/api/python-status");
        pythonAvailable = Boolean((await res.json()).ok);
      }
    } catch {
      pythonAvailable = false;
    }
    return pythonAvailable;
  }
  var searchAvailable = false;
  async function refreshSearchAvailability() {
    try {
      if (window.petWindow?.searchStatus) {
        searchAvailable = Boolean(await window.petWindow.searchStatus());
      } else {
        const res = await fetch("/api/search-status");
        searchAvailable = Boolean((await res.json()).ok);
      }
    } catch {
      searchAvailable = false;
    }
    return searchAvailable;
  }
  var bedroomAvailable = false;
  var onlyBedroom = false;
  var exprWordList = [];
  var initialConfigReady = refreshRuntimeConfig();
  refreshComfyAvailability();
  refreshPythonAvailability();
  refreshSearchAvailability();
  function showBubble(text, isError = false) {
    bubble.textContent = text;
    bubble.style.display = "block";
    bubble.classList.toggle("error", isError);
    bubble.scrollTop = bubble.scrollHeight;
  }
  function hideBubble() {
    bubble.style.display = "none";
  }
  var exprTimer = null;
  function flash(expr, actName) {
    player.setExpression(expr);
    if (actName) player.act(actName);
    clearTimeout(exprTimer);
    exprTimer = setTimeout(() => player.setExpression(null), 4e3);
  }
  function getExprWords() {
    const map = {};
    const exprs = player.expressions || player.model && player.model.expressions || [];
    for (const word of exprWordList) {
      if (!word) continue;
      const hit = exprs.find((e5) => {
        if (!e5) return false;
        const names = [e5.id, typeof e5.label === "string" ? e5.label : e5.label && e5.label.zh, e5.labels && e5.labels.zh];
        return names.includes(word);
      });
      map[word] = hit ? hit.id : null;
    }
    return map;
  }
  var memory = createMemoryClient({ debugMode: DEBUG_MODE });
  var petTools = createPetTools({
    ROLE,
    getDisplayInfo: () => displayInfo,
    isBedroomMode: () => room.bedroomMode,
    isOnlyBedroom: () => onlyBedroom,
    displayCssRect,
    walkToCss,
    walkToFraction,
    memoryRecall: memory.recall
  });
  var toolRunner = createToolRunner({ petTools, showBubble, touchTurnActivity, getToolResultNote: () => llmConfig.promptPolicy.toolResultNote });
  var lastExchange = null;
  var REPLAY_KIND = "inf-reflect-next";
  var REFLECT_END_TAIL = "\u53CD\u601D\u8F6E\u6B21\u7ED3\u675F\uFF0C\u7EE7\u7EED\u4E4B\u524D\u7684\u5DE5\u4F5C\u6216\u5F00\u59CB\u65B0\u5DE5\u4F5C";
  function completeReplayAssistant(messages, reply) {
    const body = cloneMessages(messages);
    const last = body[body.length - 1];
    if (last?.role === "assistant") {
      last.content = String(last.content || "") + String(reply?.content || "");
      if (reply?.reasoning_content) {
        last.reasoning_content = String(last.reasoning_content || "") + String(reply.reasoning_content);
      }
      if (Array.isArray(reply?.tool_calls)) last.tool_calls = reply.tool_calls;
    } else if (reply?.content || reply?.reasoning_content) {
      body.push({ role: "assistant", content: reply.content || "", ...reply.reasoning_content ? { reasoning_content: reply.reasoning_content } : {} });
    }
    return body;
  }
  async function ensureFullLog() {
    if (INFWAKE_HISTORY_MODE !== "full") return null;
    if (Array.isArray(fullLog) && fullLogPhase === infwakeRoundKey()) return fullLog;
    const saved = await loadFullHistory(true);
    let messages = [];
    let migrated = false;
    if (Array.isArray(saved)) {
      messages = saved;
    } else if (saved && Array.isArray(saved.turns)) {
      if (!saved.phase || saved.phase === infwakeRoundKey()) {
        messages = saved.turns.flatMap((turn) => Array.isArray(turn?.messages) ? turn.messages : []);
        migrated = true;
      }
    } else if (saved && Array.isArray(saved.messages)) {
      messages = saved.messages;
      migrated = true;
    }
    fullLog = mergeAssistantMessages(messages);
    fullLogPhase = infwakeRoundKey();
    if (migrated) await saveHistory(fullLog, { isInf: true, full: true });
    return fullLog;
  }
  function mergeAssistantMessages(messages = []) {
    const out = [];
    for (const raw of messages) {
      if (!raw || typeof raw !== "object") continue;
      const msg = { ...raw };
      const prev = out[out.length - 1];
      const canMerge = prev?.role === "assistant" && msg.role === "assistant" && !prev.tool_calls?.length && !msg.tool_calls?.length && typeof prev.content === "string" && typeof msg.content === "string";
      if (canMerge) {
        prev.content = (prev.content || "") + (msg.content || "");
        if (msg.reasoning_content) {
          prev.reasoning_content = String(prev.reasoning_content || "") + String(msg.reasoning_content);
        }
        continue;
      }
      out.push(msg);
    }
    return out;
  }
  async function syncFullHistory() {
    if (INFWAKE_HISTORY_MODE !== "full") {
      fullHistory = [];
      return;
    }
    fullHistory = mergeAssistantMessages(await ensureFullLog() || []);
  }
  async function saveFullTurn({ turnMessages = [], deltaMessages = [], response } = {}) {
    if (INFWAKE_HISTORY_MODE !== "full") return;
    const log = await ensureFullLog();
    if (!log) return;
    const messages = mergeAssistantMessages([
      ...turnMessages,
      ...deltaMessages.map((item) => item?.message || item),
      ...response && typeof response === "object" ? [response] : []
    ]);
    log.push(...messages);
    await saveHistory(messages, { isInf: true, full: true, append: true, fallback: log });
  }
  function takeLastTurns(messages, turns = 10) {
    const items = [];
    for (const m4 of Array.isArray(messages) ? messages : []) {
      if (!m4 || m4.role !== "user" && m4.role !== "assistant") continue;
      if (Array.isArray(m4.content)) continue;
      if (m4.role === "assistant" && Array.isArray(m4.tool_calls) && m4.tool_calls.length) continue;
      const text = textOf(m4.content).trim();
      if (!text) continue;
      if (m4.role === "user" && (text.startsWith("\u3010\u76F8\u5173\u56DE\u5FC6\u3011") || text.startsWith("\u3010\u613F\u671B\u6E05\u5355\u3011") || text.startsWith("\uFF08\u7CFB\u7EDF\u9644\u4E0A\u521A\u624D\u5DE5\u5177\u751F\u6210\u7684\u753B\u9762") || text.startsWith("\u601D\u8003\u8981\u6C42\uFF1A"))) continue;
      items.push({
        msg: cloneMessages([m4])[0],
        role: m4.role,
        synthetic: m4.role === "user" && (text.startsWith("\u3010\u7CFB\u7EDF\u63D0\u9192\u3011") || text.startsWith("\u4F60\u88AB\u5524\u9192\u4E86\uFF0C") || text === REFLECT_END_TAIL || text === INF_WAKE_TEXT.trim())
      });
    }
    const normal = items.filter((it2) => it2.role === "assistant" || !it2.synthetic);
    const normalUsers = [];
    normal.forEach((it2, i6) => {
      if (it2.role === "user") normalUsers.push(i6);
    });
    if (normalUsers.length >= turns) {
      return normal.slice(normalUsers[normalUsers.length - turns]).map((it2) => it2.msg);
    }
    const assistantIndexes = [];
    items.forEach((it2, i6) => {
      if (it2.role === "assistant") assistantIndexes.push(i6);
    });
    if (assistantIndexes.length >= turns) {
      const out = [];
      let previousAnchor = -1;
      for (const anchor of assistantIndexes.slice(-turns)) {
        let userIndex = -1;
        for (let i6 = anchor - 1; i6 > previousAnchor; i6--) {
          if (items[i6].role === "user") {
            userIndex = i6;
            break;
          }
        }
        if (userIndex >= 0) out.push(items[userIndex].msg);
        out.push(items[anchor].msg);
        previousAnchor = anchor;
      }
      return out;
    }
    if (normalUsers.length) return normal.map((it2) => it2.msg);
    return normal.slice(-turns * 2).map((it2) => it2.msg);
  }
  async function rotateInfiniteWakeRound() {
    if (!pendingRoundRotate || !wake.on) {
      pendingRoundRotate = false;
      return false;
    }
    pendingRoundRotate = false;
    if (INFWAKE_ROUND_ROTATIONS >= INFWAKE_MAX_ROTATIONS) {
      wake.stop(`\u4ECA\u665A\u5DF2\u7ECF\u6362\u8FC7 ${INFWAKE_MAX_ROTATIONS} \u8F6E\u5566\uFF0C\u6211\u5148\u505C\u4E0B\u65E0\u9650\u5524\u9192\uFF0C\u7B49\u4E3B\u4EBA\u56DE\u6765\uFF5E`);
      return false;
    }
    try {
      const source = INFWAKE_HISTORY_MODE === "full" ? await ensureFullLog() || [] : infHistory;
      const carry = takeLastTurns(source, 10);
      INFWAKE_ROUND += 1;
      INFWAKE_ROUND_ROTATIONS += 1;
      persistInfwakeRoundState();
      fullLog = null;
      fullLogPhase = "";
      fullHistory = [];
      infHistory.splice(0, infHistory.length);
      clearReplay();
      if (INFWAKE_HISTORY_MODE === "full") {
        await saveHistory(carry, { isInf: true, full: true });
        fullLog = carry;
        fullLogPhase = infwakeRoundKey();
        fullHistory = carry;
      } else {
        await saveHistory(carry, { isInf: true });
        infHistory.push(...carry);
      }
      wake.resetRound();
      const carryUsers = carry.filter((m4) => m4.role === "user").length;
      rlog("inf-round", `rotate to r${INFWAKE_ROUND}, carry ${carry.length} messages (${carryUsers}u/${carry.length - carryUsers}a)`);
      showBubble(`\u4E0A\u4E0B\u6587\u5FEB\u6EE1\u4E86\uFF0C\u8FDB\u5165\u7B2C ${INFWAKE_ROUND} \u8F6E\u65E0\u9650\u5524\u9192\uFF5E`);
      return true;
    } catch (e5) {
      console.error("\u65E0\u9650\u5524\u9192\u6362\u8F6E\u5931\u8D25:", e5);
      wake.stop("\u6362\u8F6E\u5931\u8D25\uFF0C\u6211\u5148\u505C\u4E0B\u65E0\u9650\u5524\u9192\uFF5E");
      return false;
    }
  }
  function buildReplayBody(messages, userContent, ledger, cfg, { afterReflect = false } = {}) {
    const body = cloneMessages(messages);
    if (afterReflect) {
      body.push({ role: "user", content: REFLECT_END_TAIL });
      return body;
    }
    body.push(buildUserTurn(userContent, ledger, { vision: cfg.capabilities.vision }));
    body.push(...buildTailMessages({ policy: cfg.promptPolicy }).tailMessages);
    return body;
  }
  async function askLLM(userContent, signal, memories, continueBaseMsgs = null, isInf = false, forceToolOnFirst = false) {
    await refreshRuntimeConfig();
    await Promise.all([refreshComfyAvailability(), refreshPythonAvailability(), refreshSearchAvailability()]);
    let logTurnMessages = [];
    const requestTools = TOOLS.filter((t4) => {
      const name = t4.function?.name;
      if (name === "comfy_run") return comfyAvailable;
      if (name === "python_run") return pythonAvailable;
      if (name === "web_search" || name === "fetch_url") return searchAvailable;
      if (name === "look_at_room") return bedroomAvailable;
      return true;
    }).map((tool) => {
      if (!onlyBedroom || tool.function?.name !== "walk_to") return tool;
      const copy = JSON.parse(JSON.stringify(tool));
      copy.function.description = '\u8BA9\u4F60\u81EA\u5DF1\u5728\u5367\u5BA4\u91CC\u8D70\u8FC7\u53BB\uFF08\u5E73\u6ED1\u6ED1\u884C\uFF0C\u6CA1\u6709\u8FC8\u817F\u52A8\u753B\uFF09\u3002where="room" \u56DE\u5367\u5BA4\u9ED8\u8BA4\u4F4D\u7F6E\uFF08\u53EF\u518D\u5E26 x,y \u6307\u5B9A\u5C4F\u5185\u4F4D\u7F6E\uFF0C0~1\uFF0Cx=0 \u6700\u5DE6\u3001y=1 \u6700\u4E0B\uFF1B\u4E0D\u5E26\u5C31\u7AD9\u5E95\u90E8\u4E2D\u95F4\uFF09\uFF1B\u4E5F\u53EF\u4EE5\u7528\u623F\u95F4\u5730\u6807\u540D\uFF08\u5982 window/desk/bed/door/center\uFF0C\u7531 pet_space/scenes/room/landmarks.json \u51B3\u5B9A\uFF09\uFF0C\u6216\u53EA\u7ED9 x,y\uFF080~1\uFF0C\u6309\u5367\u5BA4\u753B\u9762\u6BD4\u4F8B\uFF0C\u811A\u4E0B\u4F4D\u7F6E\uFF09\u3002';
      copy.function.parameters.properties.where.description = "room=\u56DE\u5367\u5BA4\uFF0C\u6216\u5730\u6807\u540D\u5982 window/desk/bed/door/center";
      copy.function.parameters.properties.x.description = "\u53EF\u9009\uFF1A\u6A2A\u5411\u6BD4\u4F8B 0~1\u3002\u914D\u5408 room \u65F6\u662F\u5C4F\u5185\u4F4D\u7F6E\uFF1B\u5355\u72EC\u7528\u65F6\u662F\u5367\u5BA4\u753B\u9762\u6BD4\u4F8B";
      copy.function.parameters.properties.y.description = "\u53EF\u9009\uFF1A\u811A\u4E0B\u7EB5\u5411\u6BD4\u4F8B 0~1\u3002\u914D\u5408 room \u65F6\u662F\u5C4F\u5185\u4F4D\u7F6E";
      return copy;
    });
    let forceRequiredTool = Boolean(forceToolOnFirst) || isInf;
    let forceToolRetryLimited = false;
    const replay = isInf && !continueBaseMsgs ? takeReplay({ kind: REPLAY_KIND }) : null;
    const wantFullLog = isInf && INFWAKE_HISTORY_MODE === "full" && !continueBaseMsgs;
    let bodyMsgs;
    if (continueBaseMsgs) {
      bodyMsgs = continueBaseMsgs.slice();
    } else if (replay) {
      const ledger = await memory.ledger();
      const afterReflect = replay.meta?.kind === REPLAY_KIND;
      bodyMsgs = buildReplayBody(replay.messages, userContent, ledger, normalizeLlmConfig(llmConfig), { afterReflect });
      if (INFWAKE_HISTORY_MODE === "full") {
        logTurnMessages = bodyMsgs.slice(replay.messages.length);
      }
      rlog("inf-replay", "take " + replay.messages.length + (afterReflect ? " after-reflect" : ""));
    } else {
      const ledger = await memory.ledger();
      const { systemPrompt, persona, wishlistText, compactText, compactTail, compactActive } = await getSystemParts();
      const mainForPrompt = compactActive ? compactTail : history;
      const infForPrompt = isInf && INFWAKE_HISTORY_MODE === "full" ? fullHistory : infHistory;
      const assembled = assemblePrompt({
        systemPrompt,
        wishlistText,
        compactText,
        persona,
        memories,
        mainHistory: mainForPrompt,
        infHistory: infForPrompt,
        isInfiniteWake: isInf,
        userContent,
        toolLedger: ledger,
        llmConfig
      });
      bodyMsgs = assembled.messages;
      logTurnMessages = assembled.turnMessages || [];
    }
    const logDeltaStart = bodyMsgs.length;
    let lastTurnSig = null;
    let repeatCount = 0;
    let toolCallTotal = 0;
    const isLive = !continueBaseMsgs;
    if (isLive) saveMessages(isInf, [{ role: "user", content: userContent }]);
    const wantsVerification = /(查证|核实|台账|fstool|读没读|读过|看过了|做了没|真的(读|看|做)了)/i.test(textOf(userContent));
    let verificationNudged = false;
    let reflectRetry = false;
    let reflectRetryLimited = false;
    const isContinuation = Boolean(continueBaseMsgs);
    let streamSpoken = false;
    let ttsChain = Promise.resolve();
    const dispatchTTS = (seg) => {
      if (!seg || !seg.trim()) return;
      streamSpoken = true;
      rlog("tts-dispatch", seg.slice(0, 40));
      ttsChain = ttsChain.then(() => speakSegment(seg, signal)).catch(() => {
      });
    };
    for (let round = 0; ; round++) {
      touchTurnActivity();
      const reflectTurn = isInf && !reflectRetry ? wake.reflect(bodyMsgs) : false;
      const reflectionMode = Boolean(reflectTurn || reflectRetry);
      const slicer = makeSentenceSlicer();
      const sendMsgs = bodyMsgs.slice();
      const { startInThink, startInTool } = getPrefillState(sendMsgs);
      const reqPayload = buildChatPayload({
        llmConfig,
        messages: sendMsgs,
        tools: requestTools,
        forceRequiredTool: reflectionMode ? false : forceRequiredTool,
        toolChoice: reflectionMode ? "auto" : void 0
      });
      forceRequiredTool = Boolean(isInf);
      const res = await fetch(LLM_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        signal,
        body: JSON.stringify(reqPayload)
      });
      if (!res.ok) throw new Error(`LLM HTTP ${res.status}: ${(await res.text()).slice(0, 120)}`);
      touchTurnActivity();
      const reader = res.body.getReader();
      const dec = new TextDecoder();
      let sse = "";
      let rawReasoning = "";
      let finish = null, usage = null;
      const nativeCalls = /* @__PURE__ */ new Map();
      let replyText = "";
      let lastBubbleTs = 0;
      const exprFilter = createExprFilter({
        words: getExprWords(),
        onRaw: (t4) => {
          replyText += t4;
          const now = Date.now();
          if (now - lastBubbleTs > 300) {
            lastBubbleTs = now;
            showBubble(replyText);
          }
        },
        onText: (t4) => {
          for (const seg of slicer.push(t4)) dispatchTTS(seg);
        },
        onExpr: (id) => {
          if (id) flash(id);
        }
      });
      const filter = createContentFilter({ startInThink, startInTool, onText: (t4) => exprFilter.feed(t4) });
      while (true) {
        const rd = await reader.read();
        if (rd.done) break;
        touchTurnActivity();
        sse += dec.decode(rd.value, { stream: true });
        let nl;
        while ((nl = sse.indexOf("\n")) >= 0) {
          const line = sse.slice(0, nl).replace(/\r$/, "");
          sse = sse.slice(nl + 1);
          if (!line.startsWith("data:")) continue;
          const pl = line.slice(5).trim();
          if (pl === "[DONE]") continue;
          let j3;
          try {
            j3 = JSON.parse(pl);
          } catch {
            continue;
          }
          if (j3.usage) usage = j3.usage;
          const ch0 = j3.choices?.[0];
          if (!ch0) continue;
          if (ch0.finish_reason) finish = ch0.finish_reason;
          const d4 = ch0.delta || {};
          if (Array.isArray(d4.tool_calls)) {
            filter.markTool();
            for (const tc of d4.tool_calls) {
              const idx = tc.index ?? 0;
              const cur = nativeCalls.get(idx) || { id: "", type: "function", function: { name: "", arguments: "" } };
              if (tc.id) cur.id = tc.id;
              if (tc.function?.name) cur.function.name = tc.function.name;
              if (tc.function?.arguments) cur.function.arguments += tc.function.arguments;
              nativeCalls.set(idx, cur);
            }
          }
          if (typeof d4.reasoning_content === "string" && d4.reasoning_content) {
            rawReasoning += d4.reasoning_content;
          }
          if (typeof d4.content === "string" && d4.content) {
            filter.feed(d4.content);
          }
        }
      }
      wake.noteContext(usage && usage.prompt_tokens);
      {
        exprFilter.flush();
        const tail = slicer.flush();
        if (tail) dispatchTTS(tail);
      }
      const content = filter.content;
      if (isInf) wake.noteReflectResult(content);
      let toolCalls = !reflectionMode && nativeCalls.size ? [...nativeCalls.entries()].sort((a5, b4) => a5[0] - b4[0]).map(([, v4]) => v4) : null;
      if (!toolCalls && content && !reflectionMode && llmConfig.promptPolicy.parseTextToolCalls !== false) {
        const parsed = parseTextToolCalls(content, round);
        if (parsed.length) toolCalls = parsed;
      }
      if (reflectionMode && nativeCalls.size && !String(content || "").trim() && !reflectRetryLimited) {
        reflectRetryLimited = true;
        reflectRetry = true;
        bodyMsgs.push({ role: "user", content: "\u53CD\u601D\u8F6E\u7981\u6B62\u8C03\u7528\u5DE5\u5177\uFF0C\u8BF7\u76F4\u63A5\u8F93\u51FA\u53CD\u601D\u6B63\u6587\u3002" });
        showBubble("\u53CD\u601D\u91CD\u8BD5\u4E2D\u2026");
        continue;
      }
      const turnSig = toolCalls?.length ? "T:" + toolCalls.map((c4) => (c4.function?.name || "") + ":" + (c4.function?.arguments || "")).join("|") : "R:" + String(content || "").replace(/\s+/g, "").slice(0, 500);
      repeatCount = turnSig === lastTurnSig ? repeatCount + 1 : 0;
      lastTurnSig = turnSig;
      const reasoningExtra = llmConfig.capabilities.preserveReasoningInHistory && rawReasoning ? { reasoning_content: rawReasoning } : {};
      const data = { choices: [{ message: { role: "assistant", content, ...reasoningExtra }, finish_reason: finish || (toolCalls ? "tool_calls" : "stop") }], usage: usage || {} };
      const msg = data.choices[0].message;
      lastExchange = { round, reqPayload: { ...reqPayload, stream: false, messages: sendMsgs }, resData: data, resMsg: msg, finish, userContent, isInf, hadSavedHistory: false };
      if (toolCalls?.length) {
        const msgContentBeforeTools = stripThink(content ?? "").replace(/<tool_call>[\s\S]*?<\/tool_call>\s*/g, "").replace(/<invoke[\s\S]*?<\/invoke>\s*/g, "").trim();
        const truncated = finish === "length";
        const lastMsg = bodyMsgs[bodyMsgs.length - 1];
        if (lastMsg && lastMsg.role === "assistant") {
          lastMsg.tool_calls = toolCalls;
          if (reasoningExtra.reasoning_content) lastMsg.reasoning_content = reasoningExtra.reasoning_content;
          if (msgContentBeforeTools && !lastMsg.content.includes(msgContentBeforeTools)) {
            lastMsg.content = (lastMsg.content || "").trimEnd() + "\n" + msgContentBeforeTools;
          }
          lastMsg.content = (lastMsg.content || "").replace(/<tool_call>[\s\S]*$/g, "").trim();
        } else {
          bodyMsgs.push({ role: "assistant", content: msgContentBeforeTools || "", ...reasoningExtra, tool_calls: toolCalls });
        }
        for (const call of toolCalls) {
          await toolRunner.run(call, bodyMsgs, { round, truncated });
        }
        if (isLive) {
          const visible = (msgContentBeforeTools || "").trim();
          if (visible) saveMessages(isInf, [{ role: "assistant", content: visible }]);
        }
        toolCallTotal += toolCalls.length;
        continue;
      }
      if (!content && !toolCalls?.length) {
        if (isContinuation && requestTools?.length && !forceToolRetryLimited) {
          forceToolRetryLimited = true;
          forceRequiredTool = true;
          showBubble("\u5F3A\u5236\u8C03\u7528\u5DE5\u5177\u4E2D\u2026");
          continue;
        }
        return "";
      }
      const thinkOpens = (content.match(/<(?:pet_)?think>/g) || []).length;
      const thinkCloses = (content.match(/<\/(?:pet_)?think>/g) || []).length;
      const danglingThink = thinkOpens > thinkCloses;
      const text = danglingThink ? "" : stripThink(content);
      if (!text) return "";
      if (wantsVerification && toolCallTotal === 0 && !verificationNudged && isLive && !continueBaseMsgs) {
        verificationNudged = true;
        bodyMsgs.push({ role: "user", content: "\uFF08\u7CFB\u7EDF\u63D0\u793A\uFF1A\u8FD9\u6761\u4EFB\u52A1\u6D89\u53CA\u9700\u8981\u6838\u5B9E\u7684\u4E8B\u5B9E\uFF0C\u4F46\u4F60\u672C\u8F6E\u6CA1\u6709\u8C03\u7528\u4EFB\u4F55\u5DE5\u5177\u3002\u8BF7\u5148\u8C03\u7528\u5DE5\u5177\u67E5\u8BC1\u2014\u2014\u4F8B\u5982 read_file \u8BFB\u4F60\u53EF\u8BFB\u8303\u56F4\u5185\u7684\u76F8\u5173\u6587\u4EF6\uFF0C\u6216\u7ED3\u5408\u5DF2\u6CE8\u5165\u7684\u5DE5\u5177\u8C03\u7528\u53F0\u8D26\u2014\u2014\u518D\u7ED9\u51FA\u6700\u7EC8\u56DE\u7B54\u3002\uFF09" });
        showBubble("\u63D0\u9192\u5979\u5148\u67E5\u8BC1\u2026");
        continue;
      }
      if (wantFullLog) {
        await saveFullTurn({
          turnMessages: logTurnMessages,
          deltaMessages: bodyMsgs.slice(logDeltaStart),
          response: msg
        });
      }
      if (reflectionMode && !toolCalls?.length) {
        const replayBody = completeReplayAssistant(bodyMsgs, msg);
        stashReplay(replayBody, { kind: REPLAY_KIND });
        rlog("inf-replay", "stash " + replayBody.length);
      }
      const rest = slicer.flush();
      if (rest) dispatchTTS(rest);
      return text;
    }
  }
  var turnAbort = null;
  async function submitRequest(text, image, { isInfiniteWake: isInf = false } = {}) {
    if (busy) return false;
    if (!isInf) {
      clearReplay();
      pendingRoundRotate = false;
    }
    if (!unlocked) {
      speech.unlock();
      unlocked = true;
    }
    busy = true;
    turnSeq += 1;
    turnAbortReason = "";
    touchTurnActivity();
    turnAbort = new AbortController();
    const isAbort = (e5) => e5?.name === "AbortError" || turnAbort?.signal.aborted;
    const userContent = image ? [
      { type: "text", text: text || "\uFF08\u5E2E\u6211\u770B\u770B\u8FD9\u5F20\u56FE\uFF09" },
      { type: "image_url", image_url: { url: image } }
    ] : text;
    let replied = false;
    try {
      await refreshRuntimeConfig();
      await syncHistoryFromDisk(false);
      if (isInf) {
        await syncHistoryFromDisk(true);
        await syncFullHistory();
      }
      player.act("hop");
      showBubble("\u2026");
      const memQuery = buildMemoryQuery({
        mainHistory: history,
        infHistory,
        isInfiniteWake: isInf,
        userContent
      });
      const recalled = await memory.recall(memQuery, 5, text);
      touchTurnActivity();
      const reply = await askLLM(userContent, turnAbort.signal, recalled, null, isInf);
      const hasReply = Boolean(reply && String(reply).trim());
      if (hasReply) {
        await saveMessages(isInf, [{ role: "assistant", content: reply }]);
        if (lastExchange) lastExchange.hadSavedHistory = true;
        showBubble(reply);
        replied = true;
        if (!isInf) memory.add(userContent, reply);
      } else {
        hideBubble();
      }
      if (isInf) await rotateInfiniteWakeRound();
      wake.queue();
      return true;
    } catch (e5) {
      if (isAbort(e5)) {
        if (turnAbortReason === "cutoff") return false;
        if (!replied) {
          showBubble(turnAbortReason === "guard" ? "\uFF08\u4E0A\u4E00\u8F6E\u54CD\u5E94\u8D85\u65F6\uFF0C\u81EA\u52A8\u91CD\u8FDE\u2026\uFF09" : "\uFF08\u5DF2\u6253\u65AD\uFF09");
          setTimeout(() => {
            if (!busy) hideBubble();
          }, 3e3);
          const t4 = typeof userContent === "string" ? userContent : userContent.find?.((c4) => c4.type === "text")?.text || "";
          if (t4 && !/^(你被唤醒了|现在是无限唤醒模式|（)/.test(t4)) input.value = t4;
        }
        if (turnAbortReason === "guard") wake.queue(3e3);
        return false;
      }
      showBubble(String(e5.message || e5), true);
      wake.queue(3e4);
      return false;
    } finally {
      busy = false;
      turnAbort = null;
      touchTurnActivity();
      input.focus();
    }
  }
  async function send() {
    const text = input.value.trim();
    const image = pendingImage;
    if (!text && !image || busy) return;
    if (!unlocked) {
      speech.unlock();
      unlocked = true;
    }
    input.value = "";
    autoGrowInput();
    clearPendingImage();
    await submitRequest(text, image);
  }
  var DEFAULT_WAKE_GPU_LIMIT = 40;
  var wakeRunning = false;
  async function wakeNow(wakeText = "\u4F60\u88AB\u5524\u9192\u4E86\uFF0C\u4E3B\u4EBA\u6CA1\u6709\u7ED9\u4F60\u6307\u793A\uFF0C\u81EA\u7531\u884C\u52A8\u5427", { isInfiniteWake: isInf = false } = {}) {
    if (busy || wakeRunning) return;
    wakeRunning = true;
    try {
      await refreshRuntimeConfig();
      const afterReflectReplay = Boolean(isInf) && peekReplay()?.meta?.kind === REPLAY_KIND;
      const rawLimit = Number(llmConfig?.wakeGpuLimit);
      const gpuLimit = Number.isFinite(rawLimit) ? rawLimit : DEFAULT_WAKE_GPU_LIMIT;
      if (gpuLimit < 100) {
        let util = null;
        try {
          const raw = window.petWindow ? await window.petWindow.gpuUtil() : await (await fetch("/api/gpuutil")).text();
          util = parseInt(raw, 10);
          if (!Number.isFinite(util)) util = null;
        } catch {
        }
        if (util !== null && util > gpuLimit) {
          if (wake.on) {
            wake.queue(3e4);
            return;
          }
          showBubble(`\u663E\u5361\u6B63\u5FD9\uFF08${util}%\uFF09\uFF0C\u8FD9\u6B21\u5148\u4E0D\u5524\u9192\u5566\uFF0C\u7A0D\u540E\u518D\u53EB\u6211`);
          setTimeout(() => {
            if (!busy) hideBubble();
          }, 6e3);
          return;
        }
      }
      let b64 = null;
      if (llmConfig.capabilities.vision && !afterReflectReplay) {
        try {
          b64 = window.petWindow ? await window.petWindow.captureScreen() : await (await fetch("/api/capture")).text();
          if (b64 === "null") b64 = null;
        } catch {
        }
      }
      const userContent = [{ type: "text", text: wakeText }];
      if (b64) userContent.push({ type: "image_url", image_url: { url: "data:image/jpeg;base64," + b64 } });
      await submitRequest(userContent, null, { isInfiniteWake: isInf });
    } finally {
      wakeRunning = false;
    }
  }
  function interrupt(reason = "user") {
    if (!busy) return false;
    turnAbortReason = reason;
    turnAbort?.abort();
    speech.stop();
    return true;
  }
  $3("wake").addEventListener("click", () => {
    if (busy) interrupt();
    else wakeNow();
  });
  var wake = createInfiniteWake({
    button: $3("infwake"),
    wakeNow,
    showBubble,
    isBusy: () => busy,
    wakeText: INF_WAKE_TEXT,
    onContextHigh: () => {
      pendingRoundRotate = true;
    },
    getCtxLimit: () => llmConfig?.contextLength,
    getReflectEvery: () => REFLECT_EVERY,
    getTailUser: () => llmConfig?.promptPolicy?.tailUser || ""
  });
  wake.startKeepalive(6e4);
  $3("infwake").addEventListener("click", () => wake.toggle());
  window.petWindow?.onStopInfwake?.(() => {
    const wasInf = wake.on;
    wake.stop("\u5230\u622A\u6B62\u65F6\u95F4\u5566\uFF0C\u6211\u5148\u505C\u4E0B\u65E0\u9650\u5524\u9192\uFF0C\u7B49\u4E3B\u4EBA\u56DE\u6765\uFF5E");
    if (busy && wasInf) interrupt("cutoff");
    console.log("[infwake] \u6536\u5230\u770B\u95E8\u72D7\u622A\u6B62\u6307\u4EE4\uFF0C\u5DF2\u5173\u95ED\u65E0\u9650\u5524\u9192");
  });
  wake.restore({ disabled: NO_INFWAKE });
  setInterval(() => {
    if (!busy) return;
    if (!lastTurnActivityTs) {
      touchTurnActivity();
      return;
    }
    if (Date.now() - lastTurnActivityTs < 5 * 6e4) return;
    console.warn("[guard] \u5F53\u524D\u8F6E\u6B21\u65E0\u4EFB\u4F55\u8FDB\u5C55\u8D85\u8FC7 5 \u5206\u949F\uFF0C\u5F3A\u5236\u4E2D\u65AD\u5E76\u91CA\u653E");
    turnAbortReason = "guard";
    touchTurnActivity();
    try {
      turnAbort?.abort();
    } catch {
    }
    try {
      speech.stop && speech.stop();
    } catch {
    }
    busy = false;
    showBubble("\uFF08\u5361\u4F4F\u4E86\uFF0C\u6211\u5F3A\u884C\u4E2D\u65AD\u4E86\u4E0A\u4E00\u8F6E\uFF5E\uFF09");
    setTimeout(() => {
      if (!busy) hideBubble();
    }, 6e3);
    if (wake.on) wake.queue(3e3);
  }, 3e4);
  setInterval(() => {
    try {
      window.petWindow && window.petWindow.wakeBeat && window.petWindow.wakeBeat({
        infwake: wake.on,
        busy: !!busy,
        ctx: wake.lastCtxTokens,
        turnSeq,
        lastActivityTs: lastTurnActivityTs
      });
    } catch {
    }
  }, 2e4);
  var { handleMicToggle } = createAsrController({
    getMicBtn: () => $3("micbtn"),
    showBubble,
    hideBubble,
    input,
    autoGrowInput,
    isBusy: () => busy,
    unlockSpeech: () => {
      if (!unlocked) {
        speech.unlock();
        unlocked = true;
      }
    }
  });
  $3("micbtn")?.addEventListener("click", handleMicToggle);
  $3("continuebtn").addEventListener("click", () => {
    if (busy) interrupt();
    else continueRequest();
  });
  async function continueRequest() {
    if (busy) return false;
    if (!lastExchange || !lastExchange.reqPayload) {
      showBubble("\uFF08\u6CA1\u6709\u53EF\u7EE7\u7EED\u7684\u4E0A\u4E00\u8F6E\u8BF7\u6C42\uFF09");
      setTimeout(() => {
        if (!busy) hideBubble();
      }, 3e3);
      return false;
    }
    if (!unlocked) {
      speech.unlock();
      unlocked = true;
    }
    busy = true;
    turnSeq += 1;
    turnAbortReason = "";
    touchTurnActivity();
    turnAbort = new AbortController();
    const isAbort = (e5) => e5?.name === "AbortError" || turnAbort?.signal.aborted;
    player.act("hop");
    showBubble("\u7EE7\u7EED\u4E2D\u2026");
    let replied = false;
    try {
      const baseMsgs = JSON.parse(JSON.stringify(lastExchange.reqPayload.messages || []));
      const prevRes = JSON.parse(JSON.stringify(lastExchange.resMsg || { role: "assistant", content: "" }));
      const lastIdx = baseMsgs.length - 1;
      if (lastIdx >= 0 && baseMsgs[lastIdx].role === "assistant" && prevRes.role === "assistant") {
        baseMsgs[lastIdx] = {
          ...baseMsgs[lastIdx],
          content: (baseMsgs[lastIdx].content || "") + (prevRes.content || ""),
          ...prevRes.tool_calls ? { tool_calls: prevRes.tool_calls } : {}
        };
      } else if (prevRes) {
        baseMsgs.push(prevRes);
      }
      const toolKeywords = /(?:file_tool|copy_file|write_file|append_file|read_file|list_dir|delete_file|take_screenshot|search_memory|web_search|fetch_url|调用.*工具)/i;
      const hadNoToolCalls = !prevRes.tool_calls?.length && !/<tool_call>/i.test(prevRes.content || "");
      const seemsToolIntent = toolKeywords.test(prevRes.content || "") && hadNoToolCalls;
      const isInf = Boolean(lastExchange.isInf);
      const targetHist = isInf ? infHistory : history;
      const hadSaved = lastExchange.hadSavedHistory;
      const oldReply = hadSaved && targetHist.length ? targetHist[targetHist.length - 1].content || "" : "";
      const userContent = lastExchange.userContent || "\uFF08\u7EE7\u7EED\uFF09";
      const newReply = await askLLM(userContent, turnAbort.signal, [], baseMsgs, isInf, seemsToolIntent);
      const fullReply = oldReply ? oldReply + "\n" + newReply : newReply;
      const replaceLast = hadSaved && targetHist.length && targetHist[targetHist.length - 1].role === "assistant";
      const hasReply = Boolean(fullReply && String(fullReply).trim());
      if (hasReply) {
        const messages = isInf ? [{ role: "assistant", content: fullReply }] : [{ role: "user", content: userContent }, { role: "assistant", content: fullReply }];
        if (lastExchange) lastExchange.hadSavedHistory = true;
        await saveMessages(isInf, messages, replaceLast);
        showBubble(fullReply);
        replied = true;
        if (!isInf) memory.add(userContent, fullReply);
      } else {
        hideBubble();
      }
      wake.queue();
      return true;
    } catch (e5) {
      if (isAbort(e5)) {
        if (!replied) {
          showBubble(turnAbortReason === "guard" ? "\uFF08\u4E0A\u4E00\u8F6E\u54CD\u5E94\u8D85\u65F6\uFF0C\u81EA\u52A8\u91CD\u8FDE\u2026\uFF09" : "\uFF08\u5DF2\u6253\u65AD\uFF09");
          setTimeout(() => {
            if (!busy) hideBubble();
          }, 3e3);
        }
        if (turnAbortReason === "guard") wake.queue(3e3);
        return false;
      }
      showBubble("\u7EE7\u7EED\u5931\u8D25: " + String(e5.message || e5), true);
      wake.queue(3e4);
      return false;
    } finally {
      busy = false;
      turnAbort = null;
      touchTurnActivity();
      input.focus();
    }
  }
  var wakeTimer = null;
  var wakeInput = document.getElementById("wakecfg");
  function applyWakeInterval(min) {
    min = Math.max(0, Math.min(1440, parseInt(min, 10) || 0));
    localStorage.setItem("wakeIntervalMin", String(min));
    if (wakeTimer) {
      clearInterval(wakeTimer);
      wakeTimer = null;
    }
    if (min > 0) wakeTimer = setInterval(() => wakeNow(), min * 60 * 1e3);
    wakeInput.value = min;
    wakeInput.title = min > 0 ? `\u81EA\u52A8\u5524\u9192\uFF1A\u6BCF ${min} \u5206\u949F\uFF080 = \u5173\u95ED\uFF09` : "\u81EA\u52A8\u5524\u9192\u95F4\u9694\uFF08\u5206\u949F\uFF09\uFF0C0 = \u5173\u95ED";
  }
  wakeInput.addEventListener("change", () => applyWakeInterval(wakeInput.value));
  wakeInput.addEventListener("keydown", (e5) => {
    if (e5.key === "Enter") {
      e5.preventDefault();
      e5.stopPropagation();
      applyWakeInterval(wakeInput.value);
      wakeInput.blur();
    }
  });
  applyWakeInterval(parseInt(localStorage.getItem("wakeIntervalMin") || "0", 10));
  document.getElementById("chatform").addEventListener("submit", (e5) => {
    e5.preventDefault();
    send();
  });
  input.addEventListener("keydown", (e5) => {
    if (e5.key === "Enter" && !e5.shiftKey && !e5.isComposing && e5.keyCode !== 229) {
      e5.preventDefault();
      send();
    }
  });
  var pendingImage = null;
  function setPendingImage(dataUrl) {
    pendingImage = dataUrl;
    pendingBox.querySelector("img").src = dataUrl;
    pendingBox.style.display = dataUrl ? "flex" : "none";
    layoutChat();
  }
  function clearPendingImage(e5) {
    if (e5) {
      e5.preventDefault();
      e5.stopPropagation();
    }
    pendingImage = null;
    pendingBox.style.display = "none";
    layoutChat();
    if (lastPX >= 0 && lastPY >= 0) refreshClickThrough(lastPX, lastPY);
  }
  var imgDelBtn = $3("imgdel");
  imgDelBtn.addEventListener("click", clearPendingImage);
  imgDelBtn.addEventListener("pointerdown", (e5) => e5.stopPropagation());
  input.addEventListener("paste", (e5) => {
    const item = [...e5.clipboardData?.items || []].find((i6) => i6.type.startsWith("image/"));
    if (!item) return;
    e5.preventDefault();
    const blob = item.getAsFile();
    const url = URL.createObjectURL(blob);
    const img = new Image();
    img.onload = () => {
      URL.revokeObjectURL(url);
      const scale = Math.min(1, IMAGE_MAX_EDGE / Math.max(img.width, img.height));
      const c4 = document.createElement("canvas");
      c4.width = Math.round(img.width * scale);
      c4.height = Math.round(img.height * scale);
      c4.getContext("2d").drawImage(img, 0, 0, c4.width, c4.height);
      setPendingImage(c4.toDataURL("image/jpeg", 0.85));
    };
    img.src = url;
  });
  $3("shot").addEventListener("click", async () => {
    if (!window.petWindow?.captureScreen || busy) return;
    const b64 = await window.petWindow.captureScreen();
    if (b64) setPendingImage("data:image/jpeg;base64," + b64);
  });
  $3("close").addEventListener("click", () => {
    if (window.petWindow?.quitApp) window.petWindow.quitApp();
    else window.close();
  });
  var petCanvas = $3("pet");
  var petWrap = $3("petwrap");
  var closeBtn = $3("close");
  var inputRow = $3("inputrow");
  var pendingBox = $3("pendingimg");
  var modelInfo = null;
  var VALID_FITS = ["whole", "knee", "frame"];
  var petFit = VALID_FITS.includes(localStorage.getItem("petFit")) ? localStorage.getItem("petFit") : "whole";
  function applyPetFit(fit) {
    if (modelInfo?.fullBody) {
      petFit = VALID_FITS.includes(fit) ? fit : "whole";
      localStorage.setItem("petFit", petFit);
      player.view.fit = petFit;
      const [mw, mh] = modelInfo.size || [1536, 3072];
      const ratio = petFit === "whole" ? `${mw} / ${mh}` : "1024 / 1536";
      petWrap.style.setProperty("--pet-ratio", ratio);
    } else if (modelInfo?.size?.[0] && modelInfo?.size?.[1]) {
      petWrap.style.setProperty("--pet-ratio", `${modelInfo.size[0]} / ${modelInfo.size[1]}`);
    }
    if (typeof player.resize === "function") player.resize();
    layoutChat();
    room.updateInRoom();
  }
  var clickThrough = null;
  function rectHit(el, x4, y4, insetX = 0, insetY = 0) {
    const r5 = el.getBoundingClientRect();
    return x4 >= r5.left + insetX && x4 <= r5.right - insetX && y4 >= r5.top + insetY && y4 <= r5.bottom - insetY;
  }
  function petHit(x4, y4) {
    const r5 = petCanvas.getBoundingClientRect();
    if (r5.width <= 0 || r5.height <= 0) return false;
    const isFullWhole = Boolean(modelInfo?.fullBody && petFit === "whole");
    const insetX = r5.width * (isFullWhole ? 0.1 : 0.14);
    const insetTop = isFullWhole ? 4 : 8;
    const insetBottom = isFullWhole ? 6 : 8;
    return x4 >= r5.left + insetX && x4 <= r5.right - insetX && y4 >= r5.top + insetTop && y4 <= r5.bottom - insetBottom;
  }
  function refreshClickThrough(x4, y4) {
    const overRoom = room.rect && x4 >= room.rect.x && x4 <= room.rect.x + room.rect.width && y4 >= room.rect.y && y4 <= room.rect.y + room.rect.height;
    const overPending = pendingBox && pendingBox.style.display !== "none" && rectHit(pendingBox, x4, y4, -6, -6);
    const overBubble = bubble && bubble.style.display !== "none" && rectHit(bubble, x4, y4, -6, -6);
    const over = overRoom || petHit(x4, y4) || rectHit(closeBtn, x4, y4, -6, -6) || rectHit(inputRow, x4, y4, -6, -6) || overPending || overBubble;
    if (over !== clickThrough) {
      clickThrough = over;
      window.petWindow?.setClickThrough?.(!over);
    }
  }
  var lastPX = -1;
  var lastPY = -1;
  window.addEventListener("pointermove", (e5) => {
    lastPX = e5.clientX;
    lastPY = e5.clientY;
    refreshClickThrough(e5.clientX, e5.clientY);
  }, { passive: true });
  var drag = null;
  function autoGrowInput() {
    input.style.height = "auto";
    input.style.height = Math.min(input.scrollHeight, 140) + "px";
    input.style.overflowY = input.scrollHeight > 140 ? "auto" : "hidden";
    layoutChat();
  }
  input.addEventListener("input", autoGrowInput);
  function layoutChat() {
    const r5 = petCanvas.getBoundingClientRect();
    const left = Math.max(8, Math.min(window.innerWidth - 428, r5.left + r5.width / 2 - 210));
    const ih = inputRow.offsetHeight || 40;
    const inB = Math.max(2, window.innerHeight - r5.bottom - ih - 4);
    inputRow.style.left = left + "px";
    inputRow.style.bottom = inB + "px";
    const imgB = inB + ih + 4;
    pendingBox.style.left = left + "px";
    pendingBox.style.bottom = imgB + "px";
    pendingBox.style.display = pendingImage ? "flex" : "none";
    const isFullWhole = Boolean(modelInfo?.fullBody && petFit === "whole");
    const spaceL = r5.left - 16;
    const spaceR = window.innerWidth - r5.right - 16;
    if (isFullWhole && Math.max(spaceL, spaceR) >= 260) {
      const putLeft = spaceL >= 430 ? true : spaceR >= 430 ? false : spaceL >= spaceR;
      const bubW = Math.min(420, Math.max(240, Math.floor(putLeft ? spaceL : spaceR)));
      const bubLeft = putLeft ? Math.max(8, Math.round(r5.left - bubW - 10)) : Math.min(window.innerWidth - bubW - 8, Math.round(r5.right + 10));
      const targetBottom = Math.round(window.innerHeight - (r5.top + r5.height * 0.46));
      const bubB = Math.max(imgB + 8, Math.min(window.innerHeight - 140, targetBottom));
      bubble.style.width = bubW + "px";
      bubble.style.left = bubLeft + "px";
      bubble.style.bottom = bubB + "px";
    } else {
      const bubB = imgB + (pendingImage ? pendingBox.offsetHeight + 4 : 0);
      bubble.style.width = "";
      bubble.style.left = left + "px";
      bubble.style.bottom = bubB + "px";
    }
    updatePetDprScale();
  }
  function loadPetPos() {
    try {
      const p4 = JSON.parse(localStorage.getItem("petPos2") || "null");
      if (p4) {
        petWrap.style.setProperty("--pet-right", Math.max(0, Math.min(window.innerWidth - 100, p4.right)) + "px");
        petWrap.style.setProperty("--pet-y", Math.max(46, Math.min(window.innerHeight - 80, p4.bottom)) + "px");
      }
    } catch {
    }
  }
  function savePetPos() {
    localStorage.setItem("petPos2", JSON.stringify({
      right: parseInt(petWrap.style.getPropertyValue("--pet-right")) || 24,
      bottom: parseInt(petWrap.style.getPropertyValue("--pet-y")) || 46
    }));
  }
  loadPetPos();
  function beginPetDrag(e5, sx = e5.clientX, sy = e5.clientY) {
    const oRight = parseInt(petWrap.style.getPropertyValue("--pet-right")) || 24;
    const oBottom = parseInt(petWrap.style.getPropertyValue("--pet-y")) || 46;
    drag = {
      sx,
      sy,
      oRight,
      oBottom,
      lr: oRight,
      lb: oBottom
      // 上一次已应用的窗口位置：算实际位移，撞到屏幕边被 clamp 时不会空抖
    };
    e5.preventDefault();
  }
  var POKE_SLOP = 6;
  var press = null;
  var touchWarned = false;
  function joltChest(dx, dy) {
    const b4 = player.puppet?.bust;
    if (!b4 || !(player.puppet.rig?.body?.bust > 0)) return;
    const clamp = (v4) => Math.max(-140, Math.min(140, v4));
    b4.vx = clamp(b4.vx - dx * 0.9);
    b4.vy = clamp(b4.vy - dy * 0.5);
  }
  function petModelPoint(cx, cy) {
    try {
      const r5 = petCanvas.getBoundingClientRect();
      const kx = r5.width > 0 ? petCanvas.clientWidth / r5.width : 1;
      const ky = r5.height > 0 ? petCanvas.clientHeight / r5.height : 1;
      const p4 = player.canvasToModel((cx - r5.left) * kx, (cy - r5.top) * ky);
      return Array.isArray(p4) ? p4 : null;
    } catch {
      return null;
    }
  }
  function endSoftTouch(cancel) {
    try {
      player.touch?.(cancel ? "cancel" : "up", 0, 0);
    } catch {
    }
  }
  function drawClickCursor(g4, x4, y4, height) {
    const size = Math.max(40, Math.min(80, Math.round(height * 0.05)));
    g4.save();
    g4.translate(x4, y4);
    g4.font = `${size}px "Segoe UI Emoji", "Apple Color Emoji", "Noto Color Emoji", sans-serif`;
    g4.textAlign = "center";
    g4.textBaseline = "top";
    g4.shadowColor = "rgba(0, 0, 0, 0.28)";
    g4.shadowBlur = 2;
    g4.shadowOffsetY = 1;
    g4.fillText("\u{1F446}", 0, -size * 0.08);
    g4.restore();
  }
  function petSnapshotDataUrl(cx, cy) {
    const src = petCanvas;
    if (!src.width || !src.height) return null;
    const scale = Math.min(1, IMAGE_MAX_EDGE / Math.max(src.width, src.height));
    const c4 = document.createElement("canvas");
    c4.width = Math.max(1, Math.round(src.width * scale));
    c4.height = Math.max(1, Math.round(src.height * scale));
    const g4 = c4.getContext("2d");
    g4.fillStyle = "#f3f4f6";
    g4.fillRect(0, 0, c4.width, c4.height);
    g4.drawImage(src, 0, 0, c4.width, c4.height);
    const r5 = src.getBoundingClientRect();
    if (Number.isFinite(cx) && Number.isFinite(cy) && r5.width && r5.height) {
      drawClickCursor(g4, (cx - r5.left) * c4.width / r5.width, (cy - r5.top) * c4.height / r5.height, c4.height);
    }
    return c4.toDataURL("image/jpeg", 0.85);
  }
  async function sendPetTouchToLLM(cx, cy) {
    if (busy) return;
    const image = llmConfig?.capabilities?.vision ? petSnapshotDataUrl(cx, cy) : null;
    await submitRequest(image ? "\u4E3B\u4EBA\u6478\u4E86\u4F60\uFF08\u5177\u4F53\u6478\u4E86\u54EA\u91CC\u770B\u56FE\u7247\uFF09" : "\u4E3B\u4EBA\u6478\u4E86\u4F60", image);
  }
  petCanvas.addEventListener("pointerdown", (e5) => {
    if (e5.button === 1 && modelInfo?.fullBody) {
      e5.preventDefault();
      const next = VALID_FITS[(VALID_FITS.indexOf(petFit) + 1) % VALID_FITS.length];
      applyPetFit(next);
      return;
    }
    if (e5.button !== 0) return;
    if (drag) cancelDrag();
    if (e5.ctrlKey) {
      press = { id: e5.pointerId, sx: e5.clientX, sy: e5.clientY, held: false, ctrl: true };
      e5.preventDefault();
      return;
    }
    const mp = petModelPoint(e5.clientX, e5.clientY);
    if (typeof player.touch !== "function" && !touchWarned) {
      touchWarned = true;
      console.warn("[pet] \u5F53\u524D @livliv-dev/player \u6CA1\u6709 touch()\uFF1A\u634F\u8138\u4E0D\u53EF\u7528\uFF080.7 \u624D\u53D1\u5E03\uFF0C\u9700\u6309 AGENTS.md \u91CD\u5EFA dist\uFF09");
    }
    const held = !!(mp && player.touch?.("down", mp[0], mp[1]));
    press = { id: e5.pointerId, sx: e5.clientX, sy: e5.clientY, held };
    e5.preventDefault();
  });
  bubble.addEventListener("mousedown", (e5) => {
    if (e5.button === 0 && petHit(e5.clientX, e5.clientY)) beginPetDrag(e5);
  });
  var dragRaf = 0;
  var dragTarget = null;
  window.addEventListener("pointermove", (e5) => {
    if (press && !drag) {
      if (e5.pointerId !== press.id) return;
      if (!(e5.buttons & 1)) {
        if (press.held) endSoftTouch(true);
        press = null;
        return;
      }
      press.cx = e5.clientX;
      press.cy = e5.clientY;
      if (Math.hypot(e5.clientX - press.sx, e5.clientY - press.sy) > POKE_SLOP) {
        if (press.held) endSoftTouch(true);
        const start = press;
        press = null;
        beginPetDrag(e5, start.sx, start.sy);
      } else if (press.held) {
        const mp = petModelPoint(e5.clientX, e5.clientY);
        if (mp) {
          try {
            player.touch?.("move", mp[0], mp[1]);
          } catch {
          }
        }
      }
      if (!drag) return;
    }
    if (!drag) return;
    if (!(e5.buttons & 1)) return;
    const nR = Math.max(0, Math.min(window.innerWidth - 100, drag.oRight - (e5.clientX - drag.sx)));
    const nB = Math.max(46, Math.min(window.innerHeight - 80, drag.oBottom - (e5.clientY - drag.sy)));
    petWrap.style.setProperty("--pet-right", nR + "px");
    petWrap.style.setProperty("--pet-y", nB + "px");
    joltChest(-(nR - drag.lr), -(nB - drag.lb));
    drag.lr = nR;
    drag.lb = nB;
    dragTarget = { nR, nB };
    if (dragRaf) return;
    dragRaf = requestAnimationFrame(() => {
      dragRaf = 0;
      if (!dragTarget) return;
      layoutChat();
    });
  });
  function cancelDrag() {
    if (!drag) return false;
    if (dragRaf) {
      cancelAnimationFrame(dragRaf);
      dragRaf = 0;
    }
    dragTarget = null;
    drag = null;
    return true;
  }
  window.addEventListener("pointerup", (e5) => {
    if (press && e5.pointerId === press.id) {
      const p4 = press;
      press = null;
      if (!drag) {
        if (p4.ctrl) void sendPetTouchToLLM(e5.clientX, e5.clientY);
        else if (p4.held) endSoftTouch(false);
        else {
          const mp = petModelPoint(e5.clientX, e5.clientY);
          if (mp) {
            try {
              player.poke(mp[0], mp[1]);
            } catch {
            }
          }
        }
      }
    }
    if (!cancelDrag()) return;
    layoutChat();
    savePetPos();
    ensurePetVisible();
    room.updateInRoom(true);
  });
  window.addEventListener("pointercancel", (e5) => {
    if (press && e5.pointerId === press.id) {
      if (press.held) endSoftTouch(true);
      press = null;
    }
  });
  window.addEventListener("focus", () => {
    setTimeout(() => {
      const ae3 = document.activeElement;
      if (document.hasFocus() && (!ae3 || ae3 === document.body || ae3 === petCanvas)) {
        input?.focus({ preventScroll: true });
      }
    }, 0);
  });
  window.addEventListener("blur", () => {
    if (press) {
      if (press.held) endSoftTouch(true);
      press = null;
    }
    if (cancelDrag()) {
      layoutChat();
      savePetPos();
    }
    if (clickThrough) {
      clickThrough = false;
      window.petWindow?.setClickThrough?.(true);
    }
    const ae3 = document.activeElement;
    if (ae3 === input || ae3 === wakeInput) ae3.blur();
  });
  window.addEventListener("resize", () => {
    layoutChat();
    room.syncRoomRect();
  });
  var walkToken = 0;
  function walkToFraction(fx, fy) {
    return new Promise((resolve) => {
      const token = ++walkToken;
      const W4 = window.innerWidth, H4 = window.innerHeight;
      const halfW = Math.max(20, petCanvas.offsetWidth / 2);
      const curR = parseInt(petWrap.style.getPropertyValue("--pet-right")) || 24;
      const curB = parseInt(petWrap.style.getPropertyValue("--pet-y")) || 46;
      let tgtR = Math.round(W4 - fx * W4 - halfW);
      let tgtB = Math.round((1 - fy) * H4);
      tgtR = Math.max(0, Math.min(W4 - 100, tgtR));
      tgtB = Math.max(46, Math.min(H4 - 80, tgtB));
      let prevR = curR, prevB = curB;
      const dist = Math.hypot(tgtR - curR, tgtB - curB);
      const dur = Math.max(700, Math.min(4e3, dist * 4));
      const t0 = performance.now();
      const ease = (t4) => t4 < 0.5 ? 2 * t4 * t4 : 1 - Math.pow(-2 * t4 + 2, 2) / 2;
      let settled = false;
      const guard = setTimeout(() => finish(true), dur + 1500);
      function finish(instant) {
        if (settled) return;
        settled = true;
        clearTimeout(guard);
        if (instant) {
          petWrap.style.setProperty("--pet-right", tgtR + "px");
          petWrap.style.setProperty("--pet-y", tgtB + "px");
        }
        savePetPos();
        ensurePetVisible();
        room.updateInRoom(true);
        if (lastPX >= 0) refreshClickThrough(lastPX, lastPY);
        resolve();
      }
      function step(now) {
        if (token !== walkToken) {
          settled = true;
          clearTimeout(guard);
          resolve();
          return;
        }
        const t4 = Math.min(1, (now - t0) / dur);
        const e5 = ease(t4);
        const nR = curR + (tgtR - curR) * e5, nB = curB + (tgtB - curB) * e5;
        petWrap.style.setProperty("--pet-right", nR + "px");
        petWrap.style.setProperty("--pet-y", nB + "px");
        joltChest(-(nR - prevR), -(nB - prevB));
        prevR = nR;
        prevB = nB;
        layoutChat();
        if (t4 < 1) requestAnimationFrame(step);
        else finish(false);
      }
      requestAnimationFrame(step);
    });
  }
  function displayCssRect(d4) {
    if (!d4 || !winBounds) return null;
    const V4 = WINDOW_DPR / (d4.scaleFactor || 1);
    const b4 = d4.bounds;
    return { x: b4.x / V4 - winBounds.x, y: 2 * b4.y / V4 - winBounds.y, w: b4.width / V4, h: b4.height / V4 };
  }
  function walkToCss(tx, ty) {
    return walkToFraction(tx / window.innerWidth, ty / window.innerHeight);
  }
  var displayInfo = [];
  var winBounds = null;
  var WINDOW_DPR = window.devicePixelRatio || 1;
  var dprFactor = 1;
  var lastDprTransform = null;
  var AUTO_DPI_SCALE = true;
  async function refreshDisplays() {
    try {
      if (window.petWindow && window.petWindow.getDisplays) displayInfo = await window.petWindow.getDisplays();
      if (window.petWindow && window.petWindow.getWinBounds) winBounds = await window.petWindow.getWinBounds();
    } catch {
      displayInfo = [];
    }
    ensurePetVisible();
    updatePetDprScale();
  }
  function ensurePetVisible() {
    if (!displayInfo || !displayInfo.length || !winBounds) return;
    const right = parseInt(petWrap.style.getPropertyValue("--pet-right")) || 24;
    const bottom = parseInt(petWrap.style.getPropertyValue("--pet-y")) || 46;
    const petW = petCanvas.offsetWidth || 200;
    const fx = winBounds.x + (window.innerWidth - right - petW / 2);
    const fy = winBounds.y + (window.innerHeight - bottom);
    const onSome = displayInfo.some((d5) => {
      const b5 = d5.bounds;
      return fx >= b5.x && fx <= b5.x + b5.width && fy >= b5.y && fy <= b5.y + b5.height;
    });
    if (onSome) return;
    const d4 = displayInfo.find((x4) => x4.isPrimary) || displayInfo[0];
    const b4 = d4.bounds;
    const tx = b4.x + b4.width / 2, ty = b4.y + b4.height - 80;
    const cX = tx - winBounds.x, cY = ty - winBounds.y;
    petWrap.style.setProperty("--pet-right", Math.max(0, Math.min(window.innerWidth - 100, window.innerWidth - cX - petW / 2)) + "px");
    petWrap.style.setProperty("--pet-y", Math.max(46, Math.min(window.innerHeight - 80, window.innerHeight - cY)) + "px");
    savePetPos();
    layoutChat();
  }
  function updatePetDprScale() {
    if (!AUTO_DPI_SCALE) return;
    if (!displayInfo || !displayInfo.length || !winBounds) return;
    const right = parseInt(petWrap.style.getPropertyValue("--pet-right")) || 24;
    const bottom = parseInt(petWrap.style.getPropertyValue("--pet-y")) || 46;
    const petW = petCanvas.offsetWidth || 200;
    const sx = winBounds.x + (window.innerWidth - right - petW / 2);
    const sy = winBounds.y + (window.innerHeight - bottom);
    let scale = WINDOW_DPR;
    for (const d4 of displayInfo) {
      const b4 = d4.bounds;
      if (sx >= b4.x && sx <= b4.x + b4.width && sy >= b4.y && sy <= b4.y + b4.height) {
        scale = d4.scaleFactor || WINDOW_DPR;
        break;
      }
    }
    const factor = Math.max(0.25, Math.min(4, scale / WINDOW_DPR));
    dprFactor = factor;
    const t4 = Math.abs(factor - 1) < 0.02 ? "" : "scale(" + factor + ")";
    if (t4 === lastDprTransform) return;
    lastDprTransform = t4;
    for (const el of [petWrap, document.getElementById("inputrow"), document.getElementById("bubble"), document.getElementById("pendingimg")]) {
      if (!el) continue;
      el.style.transformOrigin = "bottom center";
      el.style.transform = t4;
    }
  }
  async function recenterPet() {
    await refreshDisplays();
    const bed = displayInfo.find((d4) => !d4.isPrimary);
    const r5 = bed ? displayCssRect(bed) : null;
    if (!r5) {
      if (!busy) showBubble("\u53EA\u6709\u4E00\u5757\u5C4F\uFF0C\u56DE\u4E0D\u4E86\u526F\u5C4F\u5566\uFF5E", true);
      return;
    }
    await walkToCss(r5.x + r5.w / 2, r5.y + r5.h * 0.7);
    if (!busy) showBubble("\u94C3\u94DB\u54CD\u5566\uFF0C\u6211\u56DE\u623F\u95F4\u4E2D\u592E\uFF5E");
  }
  window.petWindow?.onRecenter?.(() => {
    if (ROLE === "pet") recenterPet();
  });
  refreshDisplays();
  var petScale = Math.max(20, Math.min(100, parseFloat(localStorage.getItem("petScale")) || 88));
  function applyScale() {
    petWrap.style.setProperty("--pet-h", petScale + "%");
    layoutChat();
    room.updateInRoom();
  }
  applyScale();
  petCanvas.addEventListener("wheel", (e5) => {
    e5.preventDefault();
    petScale = Math.max(20, Math.min(100, petScale + (e5.deltaY < 0 ? 4 : -4)));
    localStorage.setItem("petScale", String(petScale));
    applyScale();
  }, { passive: false });
  if (DEBUG_MODE) {
    const dbg = { ptr: 0, mouse: 0, lastX: null, lastY: null, lastTarget: "", sent: 0 };
    window.addEventListener("pointermove", (e5) => {
      dbg.ptr++;
      dbg.lastX = e5.clientX;
      dbg.lastY = e5.clientY;
      dbg.lastTarget = e5.target?.id || e5.target?.tagName || "?";
    }, { passive: true });
    window.addEventListener("mousemove", () => dbg.mouse++, { passive: true });
    setInterval(() => {
      const p4 = player?.params ?? {};
      fetch("/api/dbg", { method: "POST", headers: { "X-Pet-Debug": "1" }, body: JSON.stringify({
        t: (/* @__PURE__ */ new Date()).toISOString(),
        ptr: dbg.ptr,
        mouse: dbg.mouse,
        last: [dbg.lastX, dbg.lastY, dbg.lastTarget],
        angleX: +(+(p4.angleX ?? 0)).toFixed(1),
        eyeBallX: +(+(p4.eyeBallX ?? 0)).toFixed(2),
        browL: +(+(p4.browLY ?? 0)).toFixed(2),
        smile: +(+(p4.smile ?? 0)).toFixed(2),
        clickThrough,
        hasBridge: typeof window.petWindow !== "undefined",
        dpr: WINDOW_DPR,
        wh: [innerWidth, innerHeight],
        fac: dprFactor,
        canvas: (() => {
          const r5 = petCanvas.getBoundingClientRect();
          return [Math.round(r5.left), Math.round(r5.top), Math.round(r5.width), Math.round(r5.height)];
        })()
      }) }).catch(() => {
      });
      dbg.sent++;
    }, 2e3);
  }
  speech.onIdle = () => {
    if (bubble.classList.contains("error")) return;
    setTimeout(() => {
      if (!busy) hideBubble();
    }, 6e3);
  };
  (async () => {
    try {
      syncHistoryFromDisk();
      await initialConfigReady;
      if (!CHARACTER_PATH) throw new Error("config.json \u7F3A\u5C11 characterPath");
      modelInfo = await player.load(CHARACTER_PATH);
      player.touchReaction = {
        expression: "shy",
        weight: 0.8,
        tap: 1.2,
        poke: { expression: "puffed", from: 3 },
        // 第 3 次：鼓脸
        many: { expression: "angry", from: 6 },
        // 第 6 次：生气
        hold: { expression: "surprised", after: 0.8 },
        // 按住 0.8s：惊讶
        gap: 2
      };
      applyPetFit(petFit);
      showBubble("\u4F60\u597D\u5440\uFF0C\u6211\u4E0A\u7EBF\u5566\uFF01");
      setTimeout(() => {
        if (!busy && bubble.textContent === "\u4F60\u597D\u5440\uFF0C\u6211\u4E0A\u7EBF\u5566\uFF01") hideBubble();
      }, 15e3);
      const awParam = new URLSearchParams(location.search).get("autowake");
      if (awParam) {
        let awText = awParam === "1" ? "\uFF08\u81EA\u52A8\u6D4B\u8BD5\uFF09\u4E3B\u4EBA\u60F3\u4F60\u4E86\uFF0C\u968F\u4FBF\u8BF4\u4E00\u53E5" : awParam;
        if (awParam === "editprobe") awText = "\uFF08\u6D4B\u8BD5\uFF09\u8BF7\u5728\u4F60\u7684\u623F\u95F4\u9875\u9762 pet_space/scenes/room/index.html \u91CC\u52A0\u4E00\u884C HTML \u6CE8\u91CA <!-- probe -->\uFF0C\u6539\u5B8C\u8C03\u7528 look_at_room \u770B\u4E00\u773C\u623F\u95F4\u786E\u8BA4\u6548\u679C\u3002";
        setTimeout(() => {
          if (!busy) wakeNow(awText);
        }, 6e3);
        rlog("autowake", awText.slice(0, 40));
      }
    } catch (e5) {
      showBubble("\u89D2\u8272\u52A0\u8F7D\u5931\u8D25: " + (e5.message || e5), true);
    }
  })();
})();
