(() => {
  var __defProp = Object.defineProperty;
  var __getOwnPropNames = Object.getOwnPropertyNames;
  var __esm = (fn, res, err) => function __init() {
    if (err) throw err[0];
    try {
      return fn && (res = (0, fn[__getOwnPropNames(fn)[0]])(fn = 0)), res;
    } catch (e7) {
      throw err = [e7], e7;
    }
  };
  var __export = (target, all) => {
    for (var name in all)
      __defProp(target, name, { get: all[name], enumerable: true });
  };

  // node_modules/@livliv-dev/player/dist/chunks/params-DhsRldYF.js
  function a(e7, t6, n5, r5) {
    let a8 = n5 >= i.on ? true : n5 <= i.off ? false : t6, o7 = Math.max(0, r5) / i.fade;
    return [a8 ? Math.min(1, e7 + o7) : Math.max(0, e7 - o7), a8];
  }
  function o(e7, t6, a8, o7, s8, c8 = a8) {
    let l7 = r(a8), u8 = o7 >= 0.7 ? Math.max(l7, e7) : o7 <= 0.3 ? Math.min(l7, e7) : n(0, 1, t6), d6 = 1.5 * Math.max(0, s8) / i.fade + Math.abs(l7 - r(c8));
    return Math.min(e7 + d6, Math.max(e7 - d6, u8));
  }
  function h(e7) {
    let t6 = p(), n5 = e7?.tuning;
    if (!n5) return t6;
    for (let e8 of m) {
      let r5 = n5[e8];
      typeof r5 == `number` && Number.isFinite(r5) && r5 >= 0 && (t6[e8] = r5);
    }
    return t6;
  }
  var e, t, n, r, i, s, c, l, u, f, p, m;
  var init_params_DhsRldYF = __esm({
    "node_modules/@livliv-dev/player/dist/chunks/params-DhsRldYF.js"() {
      e = () => ({ angleX: 0, angleY: 0, angleZ: 0, eyeLOpen: 1, eyeROpen: 1, eyeBallX: 0, eyeBallY: 0, browLY: 0, browRY: 0, mouthOpen: 0, smile: 0, vowel: 0, bodyX: 0, bodyZ: 0, breath: 0 });
      t = { angleX: [-30, 30], angleY: [-30, 30], angleZ: [-30, 30], eyeLOpen: [0, 1], eyeROpen: [0, 1], eyeBallX: [-1, 1], eyeBallY: [-1, 1], browLY: [-1, 1], browRY: [-1, 1], mouthOpen: [0, 1], smile: [0, 1], vowel: [-1, 1], bodyX: [-10, 10], bodyZ: [-10, 10], breath: [0, 1] };
      n = (e7, t6, n5) => {
        let r5 = Math.min(1, Math.max(0, (n5 - e7) / (t6 - e7)));
        return r5 * r5 * (3 - 2 * r5);
      };
      r = (e7) => n(0.3, 0.7, e7);
      i = { on: 0.52, off: 0.48, fade: 0.06, margin: 0.08, soft: 1.3 };
      s = (e7, t6) => t6 >= 1 ? 1 : t6 <= 0 ? 0 : e7;
      c = (e7, t6) => t6 ? n(0.03, 0.06, e7) : n(0.02, 0.2, e7);
      l = 0.035;
      u = (e7, t6 = 0) => {
        let n5 = e7 / 0.075, r5 = t6 / 0.075;
        return Math.max(0, Math.min(1, n5 < 1 ? 1 - n5 : n5 < 1 + r5 ? 0 : n5 < 2.6 + r5 ? (n5 - 1 - r5) / 1.6 : 1));
      };
      f = (e7, t6 = 0) => e7 / 0.075 >= 2.6 + t6 / 0.075;
      p = () => ({ turn: 1, nod: 1, hair: 1, blink: 1, expr: 1, mouth: 1, breath: 1, gaze: 1 });
      m = /* @__PURE__ */ `turn.nod.hair.hairFront.hairBack.hairSway.hairRest.blink.expr.mouth.breath.gaze.fringe.parts.partsEar.partsCheek.partsMass.lashBounce.shading.bangsShadow.relief.fullBodyWave.hairWave.talkCoupling.eyeJelly.eyeShine`.split(`.`);
    }
  });

  // node_modules/@livliv-dev/player/dist/chunks/idle-BT4vsv_5.js
  function S(e7, t6) {
    let n5 = e7.body, r5 = Math.max(1, e7.face[2] - e7.face[0]), i7 = (n5.hip_l[0] + n5.hip_r[0]) / 2, a8 = (n5.hip_l[1] + n5.hip_r[1]) / 2, o7 = Math.max(a8 + 1, Math.min(n5.ankle_l[1], n5.ankle_r[1])), s8 = (n5.ankle_l[0] + n5.ankle_r[0]) / 2, c8 = (n5.ankle_l[1] + n5.ankle_r[1]) / 2, l7 = e7.frame ?? [0, 0, t6[0], t6[1]], u8 = [n5.knee_l, n5.knee_r].filter((e8) => !!e8 && e8[2] >= 0.3 && e8[1] > a8 && e8[1] < o7), d6 = u8.length ? u8.reduce((e8, t7) => e8 + t7[1], 0) / u8.length : a8 + 0.5 * (o7 - a8);
    return { hx: i7, hy: a8, ankleY: o7, ax: s8, ay: c8, groundY: n5.ground_y, fw: r5, uw: l7[2] - l7[0], uh: l7[3] - l7[1], kneeY: d6 };
  }
  function C(e7, t6, n5, r5) {
    let i7 = t6.frame;
    if (!i7 || e7 === `whole`) return null;
    if (e7 === `frame` || !r5) return i7;
    let a8 = i7[1], o7 = Math.min(n5[1], r5.kneeY + 0.18 * (r5.ankleY - r5.kneeY));
    if (!(o7 - a8 > i7[3] - i7[1])) return i7;
    let s8 = (i7[0] + i7[2]) / 2, c8 = (o7 - a8) * (i7[2] - i7[0]) / (i7[3] - i7[1]);
    return [s8 - c8 / 2, a8, s8 + c8 / 2, o7];
  }
  function re(e7, t6 = I()) {
    if (!e7 || typeof e7 != `object` || Array.isArray(e7)) throw k(`not-a-model`, `not a LivLiv model (model.json is not an object)`);
    if (P.has(e7)) return e7;
    let n5 = e7;
    if (n5.format === void 0 || n5.format === `livemaker-puppet`) {
      let e8 = n5.version ?? 3;
      if (e8 > 3) throw k(`not-a-model`, `this model says format "${E}" version ${e8}, which never existed`);
      return F(n5), P.add(n5), n5;
    }
    if (n5.format !== `livliv-model`) throw k(`not-a-model`, `not a LivLiv model (format "${String(n5.format)}")`);
    let r5 = n5.version;
    if (typeof r5 != `number` || r5 > 4) throw k(`newer-format`, `this model is format version ${r5}; this player reads up to 4: update the player`);
    let i7 = (n5.requires || []).filter((e8) => !D.includes(e8));
    if (i7.length) throw k(`missing-feature`, `this model needs ${i7.join(`, `)}, which this player does not have: update the player`);
    let a8 = ie(n5, t6);
    return F(a8), P.add(a8), a8;
  }
  function F(t6) {
    let n5 = (e7, t7 = `invalid`) => {
      throw k(t7, `this model is not valid: ${e7}`);
    }, r5 = (e7) => typeof e7 == `number` && Number.isFinite(e7), a8 = (e7, t7, r6) => e7 === void 0 ? [] : ((!Array.isArray(e7) || e7.length > t7) && n5(`${r6} is not a list of at most ${t7}`), e7), [o7 = NaN, s8 = NaN] = Array.isArray(t6.canvas) ? t6.canvas : [];
    r5(o7) && r5(s8) && o7 > 0 && s8 > 0 && o7 <= O.canvas && s8 <= O.canvas || n5(`its canvas ${o7} x ${s8} is out of range`, o7 > O.canvas || s8 > O.canvas ? `too-large` : `invalid`), Array.isArray(t6.layers) && t6.layers.length || n5(`it has no layers`), t6.layers.length > O.layers && n5(`it has ${t6.layers.length} layers, more than ${O.layers}`, `too-large`);
    let c8 = t6.anchors, l7 = c8?.head, u8 = (e7) => r5(e7) && Math.abs(e7) <= te;
    l7 && [l7.cx, l7.cy, l7.rx, l7.ry, c8.neck_y, c8.top_y, c8.bottom_y, c8.hair_root_y].every(u8) && l7.rx > 1e-3 && l7.ry > 1e-3 && Array.isArray(c8.face) && c8.face.length === 4 && c8.face.every(u8) || n5(`its anchors are missing or not numbers`);
    let d6 = (e7, t7) => {
      e7 != null && !u8(e7) && n5(`${t7} is not a number in range`);
    }, f7 = (e7, t7, r6, i7) => {
      e7 != null && (!Array.isArray(e7) || e7.length < t7 || e7.length > r6 || !e7.every(u8)) && n5(`${i7} is not a list of ${t7} to ${r6} numbers`);
    }, p7 = (e7, t7, r6) => {
      if (e7 != null) {
        typeof e7 != `object` && n5(`${r6} is not an object`);
        for (let n6 of t7.split(` `)) d6(e7[n6], `${r6}.${n6}`);
      }
    }, m8 = (e7, t7) => {
      if (e7 != null) {
        (typeof e7 != `object` || Array.isArray(e7)) && n5(`${t7} is not an object`);
        for (let [n6, r6] of Object.entries(e7)) d6(r6, `${t7}.${n6.slice(0, 60)}`);
      }
    };
    if (d6(c8.collar_y, `anchors.collar_y`), c8.frame != null) {
      f7(c8.frame, 4, 4, `anchors.frame`);
      let [e7, t7, r6, i7] = c8.frame;
      e7 >= -o7 && t7 >= -s8 && r6 <= 2 * o7 && i7 <= 2 * s8 && r6 - e7 >= 16 && i7 - t7 >= 16 || n5(`anchors.frame is not a box on the canvas`);
    }
    if (d6(c8.hair_bottom_y, `anchors.hair_bottom_y`), c8.body != null) {
      let e7 = c8.body;
      (typeof e7 != `object` || Array.isArray(e7)) && n5(`anchors.body is not an object`), i2.forEach((t8, r6) => {
        (r6 < 4 || e7[t8] != null) && f7(e7[t8] ?? null, 3, 3, `anchors.body.${t8}`), r6 < 4 && e7[t8] == null && n5(`anchors.body has no ${t8}`);
      }), u8(e7.ground_y) || n5(`anchors.body.ground_y is not a number in range`), d6(e7.hem_y, `anchors.body.hem_y`), f7(e7.hem_x, 2, 2, `anchors.body.hem_x`);
      let t7 = c8.body;
      Math.max(t7.hip_l[1], t7.hip_r[1]) >= Math.min(t7.ankle_l[1], t7.ankle_r[1]) && n5(`anchors.body has its hips below its ankles`), Math.min(t7.hip_l[1], t7.hip_r[1]) <= c8.neck_y + 1 && n5(`anchors.body has its hips above its neck`), c8.face[2] > c8.face[0] || n5(`anchors.face has no width`), c8.frame ?? n5(`anchors.body comes without anchors.frame`);
    }
    p7(c8.jaw, `top chin half open round wide`, `anchors.jaw`), p7(c8.chest, `cx cy rx ry`, `anchors.chest`);
    for (let e7 of a8(c8.eyes, O.eyes, `anchors.eyes`)) e7 ?? n5(`anchors.eyes has an empty entry`), f7(e7, 4, 4, `anchors.eyes`);
    for (let e7 of a8(c8.brows, O.eyes, `anchors.brows`)) f7(e7, 4, 4, `anchors.brows`);
    for (let e7 of a8(c8.brow_lines, O.eyes, `anchors.brow_lines`)) {
      if (e7 == null) continue;
      let t7 = a8(e7.x, O.points, `a brow line`).length;
      t7 || n5(`a brow line has no points`), f7(e7.x, t7, t7, `a brow line`), f7(e7.bottom ?? [], t7, t7, `a brow line`), f7(e7.lid ?? [], t7, t7, `a brow line`), e7.cap != null && f7(e7.cap, t7, t7, `a brow line`);
    }
    if (p7(t6.tuning, m.join(` `), `tuning`), t6.brow_style != null) {
      (typeof t6.brow_style != `object` || Array.isArray(t6.brow_style)) && n5(`brow_style is not an object`);
      let e7 = t6.brow_style;
      e7.over_bangs_alpha != null && (!r5(e7.over_bangs_alpha) || e7.over_bangs_alpha < 0 || e7.over_bangs_alpha > 1) && n5(`brow_style.over_bangs_alpha is not a number in 0..1`), e7.curve != null && (f7(e7.curve, 3, 3, `brow_style.curve`), e7.curve.some((e8) => e8 < -1 || e8 > 1) && n5(`brow_style.curve values must be in -1..1`));
    }
    let h7 = t6.rig;
    if (p7(h7, `yaw pitch roll bulge bulge_shape hair_limit wind breath sway brow pitch_ease jaw`, `rig`), f7(h7?.bulge_extent, 3, 5, `rig.bulge_extent`), f7(h7?.drift, 2, 2, `rig.drift`), f7(h7?.hair_drive, 3, 3, `rig.hair_drive`), p7(h7?.body, `yaw roll breath bust`, `rig.body`), p7(h7?.neck, `twist reach`, `rig.neck`), h7?.lattice != null && !(Number.isInteger(h7.lattice) && h7.lattice >= 6 && h7.lattice <= 256) && n5(`rig.lattice is not a whole number from 6 to 256`), h7?.hair != null) for (let e7 of [`front`, `back`, `side`]) f7(h7.hair[e7], 5, 5, `rig.hair.${e7}`);
    for (let e7 of a8(h7?.chains, O.chains, `rig.chains`)) {
      e7 && typeof e7.id == `string` || n5(`a chain has no id`);
      let t7 = `chain ${e7.id.slice(0, 60)}`, i7 = a8(e7.points, O.points, `${t7}'s points`);
      i7.length < 2 && n5(`${t7} has fewer than two points`);
      for (let e8 of i7) e8 ?? n5(`${t7} has an empty point`), f7(e8, 2, 2, `${t7}'s points`);
      e7.k || n5(`${t7} has no k`), f7(e7.k, 2, 2, `${t7}'s k`);
      for (let i8 of [`damp`, `drive`, `hang`, `wind`]) r5(e7[i8]) || n5(`${t7} has no ${i8}`);
      p7(e7, `depth damp drive hang wind freq limit sigma reach`, t7), m8(e7.bias, `${t7}'s bias`);
    }
    let g7 = M(t6), _6 = t6.layers.find((e7) => e7?.group === `hair_front`)?.bones, v6 = 0, y6 = 0, b6 = 0, x6 = 0;
    for (let e7 of t6.layers) {
      e7 && typeof e7 == `object` && typeof e7.id == `string` || n5(`a layer has no id`), (![e7.x, e7.y, e7.w, e7.h].every(r5) || !(e7.w > 0 && e7.h > 0) || e7.x < -o7 || e7.y < -s8 || e7.x + e7.w > 2 * o7 || e7.y + e7.h > 2 * s8) && n5(`layer ${e7.id.slice(0, 60)}'s box is out of range`), typeof e7.texture != `string` && n5(`layer ${e7.id.slice(0, 60)} has no texture`);
      for (let t8 of [e7.texture, ...a8(e7.frames, O.images, `layer ${e7.id.slice(0, 60)}'s frames`), e7.mask, e7.talk, e7.brow_tex]) t8 !== void 0 && (typeof t8 == `string` && N.test(t8) || n5(`layer ${e7.id.slice(0, 60)}: "${String(t8).slice(0, 80)}" is not a path inside the package`), ++v6 > O.images && n5(`it names more than ${O.images} images`));
      let t7 = `layer ${e7.id.slice(0, 60)}`;
      A.includes(e7.group) || n5(`${t7}'s group is not one a player knows`);
      for (let r6 of [`role`, `clip`, `param`, `toggle`]) e7[r6] != null && typeof e7[r6] != `string` && n5(`${t7}'s ${r6} is not text`);
      if (e7.toggle != null) {
        let r6 = e7.toggle.startsWith(`!`) ? e7.toggle.slice(1) : e7.toggle;
        (!r6.length || r6.length > 64) && n5(`${t7}'s toggle is not a valid id`);
      }
      e7.visemes != null && !(Array.isArray(e7.visemes) && e7.visemes.every((e8) => typeof e8 == `string`)) && n5(`${t7}'s visemes are not text`), d6(e7.depth, `${t7}'s depth`), d6(e7.fall, `${t7}'s fall`), d6(e7.fall_end, `${t7}'s fall_end`), f7(e7.pivot, 2, 2, `${t7}'s pivot`), f7(e7.range, 2, 2, `${t7}'s range`), f7(e7.rigid, 2, 2, `${t7}'s rigid`), m8(e7.blush, `${t7}'s blush`), m8(e7.show, `${t7}'s show`), m8(e7.hide, `${t7}'s hide`), m8(e7.toggle_show, `${t7}'s toggle_show`);
      let i7 = a8(e7.bones, O.chains, `${t7}'s bones`);
      new Set(i7).size !== i7.length && n5(`${t7} names a chain twice`), i7.every((e8) => typeof e8 == `string`) || n5(`${t7}'s bones are not chain ids`);
      let c9 = (Math.ceil((e7.x + e7.w) / g7) - Math.floor(e7.x / g7) + 1) * (Math.ceil((e7.y + e7.h) / g7) - Math.floor(e7.y / g7) + 1), l8 = e7.id === `brows` || e7.role === `expr_brows` || !!e7.brow_tex;
      y6 += c9, b6 += c9 * (i7.length + (l8 && Array.isArray(_6) ? _6.length : 0)), l8 && (x6 += e7.w * e7.h);
    }
    y6 > O.vertices && n5(`its layers' meshes would have ${y6} vertices, more than ${O.vertices}`, `too-large`), b6 > O.skinned && n5(`its chains would bend ${b6} vertices, more than ${O.skinned}`, `too-large`), x6 > O.texels && n5(`its brows layers cover ${x6} pixels, more than ${O.texels}`, `too-large`);
    for (let e7 of a8(t6.expressions, O.expressions, `expressions`)) e7 && typeof e7.id == `string` || n5(`an expression has no id`);
    for (let e7 of a8(t6.toggles, O.expressions, `toggles`)) !e7 || typeof e7 != `object` || typeof e7.id != `string` || !e7.id.length || e7.id.length > 64 ? n5(`a toggle has no valid id`) : (e7.group != null && (typeof e7.group != `string` || !e7.group.length || e7.group.length > 64) && n5(`toggle ${e7.id.slice(0, 60)}'s group is not valid`), e7.default != null && typeof e7.default != `boolean` && n5(`toggle ${e7.id.slice(0, 60)}'s default is not a boolean`));
    t6.keyforms === void 0 || typeof t6.keyforms == `string` && N.test(t6.keyforms) || n5(`keyforms is not a path inside the package`), t6.watermark != null && typeof t6.watermark != `string` && n5(`its watermark is not text`);
  }
  function ie(t6, n5) {
    if (!Array.isArray(t6.layers) || !t6.layers.length) throw k(`invalid`, `this model has no layers`);
    if (t6.layers.length > O.layers) throw k(`too-large`, `this model has ${t6.layers.length} layers, more than ${O.layers}`);
    let [r5, i7] = t6.canvas || [];
    if (!(r5 > 0 && i7 > 0 && r5 <= O.canvas && i7 <= O.canvas)) throw k(r5 > O.canvas || i7 > O.canvas ? `too-large` : `invalid`, `this model's canvas ${r5} x ${i7} is out of range`);
    for (let e7 of t6.layers) for (let t7 of [e7.texture, ...e7.frames || [], e7.mask, e7.talk, e7.brow_tex]) if (t7 !== void 0 && !ne.test(t7)) throw k(`invalid`, `layer ${e7.id}: "${t7}" is not an image path of the package`);
    for (let [e7, n6] of Object.entries(t6.files || {})) if (!e7.startsWith(`x-`) && (typeof n6 != `string` || !N.test(n6))) throw k(`invalid`, `files.${e7}: "${n6}" is not a path in the package`);
    let a8 = t6.layers.map(({ label: e7, expression: t7, ...n6 }) => ({ ...n6, depth: n6.depth ?? 0, name: e7 ? L(e7, `en`, n6.id) : n6.id, ...t7 ? { param: t7 } : {} })), o7;
    if (t6.tuning) {
      let n6 = {};
      for (let r6 of m) {
        let e7 = t6.tuning[r6.replace(/[A-Z]/g, (e8) => `_` + e8.toLowerCase())];
        e7 !== void 0 && (n6[r6] = e7);
      }
      o7 = n6;
    }
    let s8 = t6.profile, c8 = t6.meta?.watermark;
    return { format: t6.format, version: t6.version, name: t6.name, canvas: t6.canvas, anchors: t6.anchors, layers: a8, rig: t6.rig, tuning: o7, ...t6.brow_style === void 0 ? {} : { brow_style: t6.brow_style }, ...t6.toggles?.length ? { toggles: t6.toggles } : {}, profile: s8 && { id: s8.id, label: ``, class: { input: { facing: s8.facing, glasses: s8.glasses } }, ...s8.eyelids === `open_shut` ? { eyelids: `open_shut` } : {} }, expressions: (t6.expressions || []).map((e7) => ({ id: e7.id, label: L(e7.label, n5, e7.id), labels: e7.label, ...e7.hotkey ? { key: e7.hotkey } : {} })), keyforms: t6.files?.keyforms, watermark: c8?.kind === `livliv` ? `LivLiv` : c8?.kind === `text` ? c8.text ?? null : null, meta: t6.meta, files: t6.files };
  }
  function I() {
    return typeof navigator < `u` && navigator.language || `en`;
  }
  function L(e7, t6, n5) {
    if (!e7) return n5;
    let r5 = Object.keys(e7), i7 = (e8) => r5.find((t7) => t7.toLowerCase() === e8.toLowerCase()), a8 = t6 || `en`, o7 = a8.split(`-`)[0].toLowerCase(), s8 = o7 === `zh` && /-(hant|tw|hk|mo)\b/i.test(a8);
    for (let t7 of [a8, ...o7 === `zh` ? [s8 ? `zh-Hant` : `zh-Hans`] : [], o7, ...s8 ? [`zh`] : [], `en`, `zh`]) {
      let n6 = i7(t7);
      if (n6 && e7[n6]) return e7[n6];
    }
    return r5.length ? e7[r5[0]] : n5;
  }
  function ae(e7) {
    return /[぀-ヿ]/.test(e7) ? `ja` : /[가-힯]/.test(e7) ? `ko` : /[一-鿿]/.test(e7) ? `zh` : `en`;
  }
  function oe(e7) {
    let t6 = (e8, t7, n6) => Number.isInteger(e8) && e8 >= t7 && e8 <= n6;
    if (e7?.version !== 1 || !t6(e7.cols, 2, 4096) || !t6(e7.rows, 2, 4096) || e7.cols * e7.rows > 2 ** 22 || ![e7.cell, e7.units, e7.turn, e7.nod].every((e8) => typeof e8 == `number` && Number.isFinite(e8) && e8 > 0) || !Array.isArray(e7.keys) || e7.keys.length > 32) return false;
    let n5 = (e8) => Math.ceil(e8 / 3) * 4, r5 = n5(e7.cols * e7.rows * 4), i7 = n5(e7.cols * e7.rows);
    for (let t7 of e7.keys) if (!t7 || ![`angleX`, `angleY`, `diag`].includes(t7.param) || !Number.isFinite(t7.value) || t7.param !== `diag` && !t7.value || !t7.fields || typeof t7.fields != `object` || Object.values(t7.fields).some((e8) => typeof e8 != `string` || e8.length !== r5) || t7.same !== void 0 && !(Array.isArray(t7.same) && t7.same.every((e8) => typeof e8 == `string`))) return false;
    return Object.values(e7.mask || {}).every((e8) => typeof e8 == `string` && e8.length === i7);
  }
  function se(e7, t6, n5, r5) {
    let i7 = Math.min(t6.cols - 1.001, Math.max(0, n5 / t6.cell)), a8 = Math.min(t6.rows - 1.001, Math.max(0, r5 / t6.cell)), o7 = Math.floor(i7), s8 = Math.floor(a8), c8 = i7 - o7, l7 = a8 - s8, u8 = (n6, r6, i8) => e7[2 * (r6 * t6.cols + n6) + i8], d6 = (e8) => (u8(o7, s8, e8) * (1 - c8) + u8(o7 + 1, s8, e8) * c8) * (1 - l7) + (u8(o7, s8 + 1, e8) * (1 - c8) + u8(o7 + 1, s8 + 1, e8) * c8) * l7;
    return [d6(0) * t6.units, d6(1) * t6.units];
  }
  function ce(e7, t6, n5, r5) {
    let i7 = Math.min(t6.cols - 1.001, Math.max(0, n5 / t6.cell)), a8 = Math.min(t6.rows - 1.001, Math.max(0, r5 / t6.cell)), o7 = Math.floor(i7), s8 = Math.floor(a8), c8 = i7 - o7, l7 = a8 - s8, u8 = (n6, r6) => e7[r6 * t6.cols + n6];
    return ((u8(o7, s8) * (1 - c8) + u8(o7 + 1, s8) * c8) * (1 - l7) + (u8(o7, s8 + 1) * (1 - c8) + u8(o7 + 1, s8 + 1) * c8) * l7) / 255;
  }
  function R(e7, t6) {
    if (t6 <= e7[0][0]) return e7[0][1];
    let n5 = e7.length - 1;
    if (t6 >= e7[n5][0]) return e7[n5][1];
    let r5 = 0;
    for (; t6 > e7[r5 + 1][0]; ) r5++;
    let i7 = (t7) => t7 <= 0 || t7 >= n5 ? 0 : (e7[t7 + 1][1] - e7[t7 - 1][1]) / (e7[t7 + 1][0] - e7[t7 - 1][0]), a8 = e7[r5 + 1][0] - e7[r5][0], o7 = (t6 - e7[r5][0]) / a8, s8 = o7 * o7, c8 = s8 * o7;
    return (2 * c8 - 3 * s8 + 1) * e7[r5][1] + (c8 - 2 * s8 + o7) * i7(r5) * a8 + (-2 * c8 + 3 * s8) * e7[r5 + 1][1] + (c8 - s8) * i7(r5 + 1) * a8;
  }
  function ue(e7, t6, n5 = false) {
    let r5 = z[e7], i7 = le(t6, r5), a8 = {}, o7 = 0;
    return e7 === `nod` && (a8.angleY = -(t6 < 0.45 ? 11 * Math.sin(Math.PI * t6 / 0.45) : 6 * Math.sin(Math.PI * Math.min(t6 - 0.45, 0.45) / 0.45)) * i7), e7 === `shake` && (a8.angleX = 13 * Math.sin(2 * Math.PI * t6 / 0.5) * i7, a8.bodyX = a8.angleX * 0.15), e7 === `tilt` && (a8.angleZ = 11 * i7, a8.angleX = 3 * i7, a8.angleY = 2 * i7), e7 === `hop` && (o7 = t6 < 0.2 ? -0.025 * Math.sin(Math.PI * t6 / 0.2) : t6 < 0.6 ? 0.04 * Math.sin(Math.PI * (t6 - 0.2) / 0.4) : n5 ? -0.012 * Math.sin(Math.PI * Math.min(t6 - 0.6, 0.05) / 0.05) : 0, a8.angleY = t6 > 0.2 && t6 < 0.6 ? 5 * Math.sin(Math.PI * (t6 - 0.2) / 0.4) * i7 : 0), e7 === `shy` && (a8.angleY = -12 * i7, a8.angleX = 9 * i7, a8.angleZ = -4 * i7, a8.eyeBallX = 0.7 * i7, a8.eyeBallY = -0.5 * i7), { offsets: a8, x: 0, y: o7 };
  }
  function B(e7, t6, n5, r5 = 0) {
    let i7 = [[0, 0]], a8 = 0.5 / t6, o7 = 0;
    for (let t7 = a8 * (0.5 + r5); t7 < e7 - 0.1; t7 += a8, o7++) i7.push([+t7.toFixed(3), +(n5 * (o7 % 2 ? -1 : 1) * Math.min(1, t7 / 0.15, (e7 - t7) / 0.4)).toFixed(3)]);
    return i7.push([e7, 0]), i7;
  }
  function fe(e7, t6, n5, r5) {
    let i7 = V[e7], a8 = {}, o7 = 0, s8 = 0, c8 = 0, l7 = 0, u8 = 0, d6 = 0, f7 = 0;
    for (let [e8, p7] of Object.entries(i7.tracks)) {
      let i8 = R(p7, t6) * (de.has(e8) ? n5 : 1);
      if (e8 === `y`) o7 = r5 ? Math.min(0, i8) : i8;
      else if (e8 === `s`) u8 = i8;
      else if (e8 === `brow`) {
        let e9 = U(i8);
        a8.browLY = e9, a8.browRY = e9;
      } else if (e8 === `browL`) {
        let e9 = U(i8);
        n5 < 0 ? a8.browRY = e9 : a8.browLY = e9;
      } else if (e8 === `browR`) {
        let e9 = U(i8);
        n5 < 0 ? a8.browLY = e9 : a8.browRY = e9;
      } else if (e8 === `eye`) s8 = U(i8);
      else if (e8 === `eyeL`) {
        let e9 = U(i8);
        n5 < 0 ? l7 = e9 : c8 = e9;
      } else if (e8 === `eyeR`) {
        let e9 = U(i8);
        n5 < 0 ? c8 = e9 : l7 = e9;
      } else e8 === `mouthOpen` ? d6 = Math.max(0, Math.min(1, i8)) : e8 === `vowel` ? f7 = U(i8) : a8[e8] = i8;
    }
    return { offsets: a8, x: 0, y: o7, eye: s8, eyeL: c8, eyeR: l7, s: u8, mouthOpen: d6, vowel: f7 };
  }
  function pe(e7, t6, n5) {
    if (!t6 && !n5) return;
    let r5 = G.x, i7 = G.y, a8 = e7.eyeBallX, o7 = e7.eyeBallY, s8 = Math.max(1, (a8 / r5) ** 2 + (o7 / i7) ** 2), c8 = (e8) => ((a8 + e8 * t6) / r5) ** 2 + ((o7 + e8 * n5) / i7) ** 2, l7 = 1;
    if (c8(1) > s8) {
      let e8 = (t6 / r5) ** 2 + (n5 / i7) ** 2, u8 = 2 * (a8 * t6 / r5 ** 2 + o7 * n5 / i7 ** 2), d6 = c8(0) - s8;
      l7 = Math.max(0, Math.min(1, (-u8 + Math.sqrt(Math.max(0, u8 * u8 - 4 * e8 * d6))) / (2 * e8)));
    }
    e7.eyeBallX = Math.max(-1, Math.min(1, a8 + l7 * t6)), e7.eyeBallY = Math.max(-1, Math.min(1, o7 + l7 * n5));
  }
  function X(e7, t6) {
    let n5 = (e8) => {
      let n6 = Math.sin(e8 * 127.1 + t6 * 311.7) * 43758.5453;
      return n6 - Math.floor(n6);
    }, r5 = Math.floor(e7), i7 = e7 - r5, a8 = i7 * i7 * (3 - 2 * i7);
    return (n5(r5) * (1 - a8) + n5(r5 + 1) * a8) * 2 - 1;
  }
  function ve(e7, t6, n5, r5, i7, a8, o7) {
    if (e7.hold || t6.touching) return;
    let s8 = t6.model?.anchors.head, [c8, l7, u8, d6, f7] = t6.lastView, p7 = !!s8 && f7 > 1, m8 = p7 ? (s8.cx * c8 + u8 + 1) / 2 : 0.5, h7 = p7 ? (s8.cy * l7 + d6 + 1) / 2 : 0.3, g7 = p7 ? Math.abs(s8.rx * c8) / 2 : 0.12, _6 = p7 ? Math.abs(s8.ry * l7) / 2 : 0.1, v6 = n5 / Math.max(1, i7), y6 = r5 / Math.max(1, a8);
    e7.pointer = { x: q((v6 - m8) * 2, -1, 1), y: q(-(y6 - h7) * 1.6, -1, 1), d: Math.hypot((v6 - m8) / g7, (y6 - h7) / _6), on: o7 };
  }
  var i2, a2, o2, s2, c2, l2, u2, d, f2, p2, m2, h2, g, _, v, y, b, x, E, D, O, k, te, A, j, M, ne, N, P, z, le, V, H, de, U, W, G, me, he, K, q, J, Y, Z, Q, $, ge, _e, ye;
  var init_idle_BT4vsv_5 = __esm({
    "node_modules/@livliv-dev/player/dist/chunks/idle-BT4vsv_5.js"() {
      init_params_DhsRldYF();
      i2 = [`hip_l`, `hip_r`, `ankle_l`, `ankle_r`, `knee_l`, `knee_r`, `shoulder_l`, `shoulder_r`, `elbow_l`, `elbow_r`, `wrist_l`, `wrist_r`, `neck`];
      a2 = 0.5;
      o2 = 0.7;
      s2 = 0.5;
      c2 = [0, 0.3];
      l2 = 0.04;
      u2 = 0.01;
      d = 0.7;
      f2 = 0.35;
      p2 = 0.035;
      m2 = 4.2;
      h2 = 0.11;
      g = 2.2 * Math.PI / 180;
      _ = 0.5;
      v = 0.4;
      y = 3.2;
      b = 0.018;
      x = 0.3;
      E = `livemaker-puppet`;
      D = [`full_body`, `toggles`];
      O = { canvas: 8192, layers: 512, images: 2048, expressions: 256, eyes: 16, chains: 64, points: 256, texture: 8192, texels: 64 * 2 ** 20, modelJson: 4 * 2 ** 20, keyforms: 32 * 2 ** 20, vertices: 2 ** 21, skinned: 2 ** 20, parts: 32, partPoints: 16, ears: 8, cheeks: 4, masses: 2, lobes: 2, cuts: 4, pins: 8, needs: 16, maskCells: 16384, maskBytes: 65536, partVertices: 2 ** 18, partWork: 2 ** 22 };
      k = (e7, t6) => Object.assign(Error(t6), { code: e7 });
      te = 1e6;
      A = [`head`, `body`, `hair_back`, `hair_side`, `hair_front`, `hair_inner`];
      j = (e7, t6) => Math.max(6, Math.round(Math.max(e7, t6) / 128));
      M = (e7) => e7.rig?.lattice ?? j(e7.canvas[0], e7.canvas[1]);
      ne = /^textures\/[A-Za-z0-9_][A-Za-z0-9_.-]*\.(?:webp|png)$/;
      N = /^(?!.*(?:^|\/)\.\.(?:\/|$))[A-Za-z0-9_][A-Za-z0-9_.-]*(?:\/[A-Za-z0-9_][A-Za-z0-9_.-]*)*$/;
      P = /* @__PURE__ */ new WeakSet();
      z = { nod: 0.95, shake: 1.05, tilt: 1.8, hop: 0.65, shy: 2.4 };
      le = (e7, n5) => n(0, 0.18, e7) * (1 - n(n5 - 0.22, n5, e7));
      V = { perk: { dur: 1, tracks: { y: [[0, 0], [0.12, -6e-3], [0.3, 0.01], [0.48, 0], [0.6, -4e-3], [0.76, 6e-3], [0.95, 0]], angleY: [[0, 0], [0.14, -2], [0.32, 5], [0.5, 1], [0.64, -1], [0.8, 3], [1, 0]], angleZ: [[0, 0], [0.3, 4], [0.75, 3], [1, 0]] } }, lean: { dur: 2.2, tracks: { angleZ: [[0, 0], [0.45, 10], [1.6, 9], [2.2, 0]], angleY: [[0, 0], [0.45, -4], [1.6, -3], [2.2, 0]], angleX: [[0, 0], [0.45, 4], [1.6, 3], [2.2, 0]], bodyZ: [[0, 0], [0.6, 2.5], [1.6, 2], [2.2, 0]], eyeBallX: [[0, 0], [0.45, -0.2], [1.6, -0.15], [2.2, 0]] } }, fidget: { dur: 2.6, tracks: { angleZ: [[0, 0], [0.5, -5], [1, 4], [1.5, -4], [2, 2], [2.6, 0]], angleY: [[0, 0], [0.4, -7], [2, -6], [2.6, 0]], eyeBallY: [[0, 0], [0.2, -0.6], [2, -0.5], [2.4, 0]], eyeBallX: [[0, 0], [0.2, 0.3], [1.2, -0.3], [2, 0.2], [2.4, 0]], bodyZ: [[0, 0], [0.6, -1.5], [1.1, 1.5], [1.6, -1.2], [2.1, 0.6], [2.6, 0]] } }, turnAway: { dur: 2.8, tracks: { angleX: [[0, 0], [0.4, 13], [1.9, 11.5], [2.6, 0]], angleY: [[0, 0], [0.4, -5], [1.9, -4], [2.6, 0]], angleZ: [[0, 0], [0.45, -5], [1.9, -4], [2.6, 0]], bodyX: [[0, 0], [0.7, 2], [2, 1.5], [2.8, 0]], eyeBallX: [[0, 0], [0.15, 0.6], [1.6, 0.55], [1.9, -0.3], [2.3, -0.2], [2.7, 0]], eyeBallY: [[0, 0], [0.15, -0.3], [1.6, -0.3], [2, 0]] } }, startle: { dur: 1.5, tracks: { angleY: [[0, 0], [0.12, 8], [0.6, 6], [1.3, 0]], angleZ: [[0, 0], [0.15, -3], [0.8, -2], [1.4, 0]], brow: [[0, 0], [0.1, 0.8], [0.8, 0.6], [1.4, 0]], y: [[0, 0], [0.1, 6e-3], [0.5, 4e-3], [1, 0]] } }, blinks: { dur: 1.2, wholeEye: true, tracks: { eye: [[0, 0], [0.07, -1], [0.16, 0], [0.28, 0], [0.35, -1], [0.44, 0]], y: [[0, 0], [0.5, 0], [0.62, -8e-3], [0.8, 0.01], [1, 0]], angleY: [[0, 0], [0.5, 0], [0.8, 4], [1.1, 0]], brow: [[0, 0], [0.1, 0.4], [0.9, 0.3], [1.2, 0]] } }, droop: { dur: 3.2, tracks: { angleY: [[0, 0], [1, -10], [2.4, -9], [3.2, 0]], angleZ: [[0, 0], [1, 3], [2.4, 3], [3.2, 0]], eyeBallY: [[0, 0], [0.6, -0.5], [2.4, -0.45], [3, 0]], eye: [[0, 0], [0.8, -0.2], [2.4, -0.2], [3, 0]], brow: [[0, 0], [0.8, 0.25], [2.4, 0.2], [3.2, 0]], breath: [[0, 0], [0.8, 0.35], [2.2, -0.35], [3.2, 0]] } }, downcast: { dur: 2.6, tracks: { eyeBallX: [[0, 0], [0.25, 0.6], [2, 0.55], [2.4, 0]], eyeBallY: [[0, 0], [0.25, -0.7], [2, -0.65], [2.4, 0]], angleX: [[0, 0], [0.6, 7], [2, 6], [2.6, 0]], angleY: [[0, 0], [0.6, -6], [2, -5], [2.6, 0]], angleZ: [[0, 0], [0.7, -3], [2, -2], [2.6, 0]], eye: [[0, 0], [0.3, -0.15], [2, -0.15], [2.4, 0]] } }, huff: { dur: 2.2, tracks: { angleX: [[0, 0], [0.22, -12.5], [1.3, -11.5], [1.9, 0]], angleY: [[0, 0], [0.22, 4], [1.3, 3], [1.9, 0]], angleZ: [[0, 0], [0.25, 4], [1.3, 3], [1.9, 0]], bodyX: [[0, 0], [0.5, -2], [1.4, -1.5], [2.2, 0]], eyeBallX: [[0, 0], [0.12, -0.6], [1, -0.55], [1.25, 0.3], [1.6, 0.2], [2, 0]], eye: [[0, 0], [0.15, -0.3], [1.3, -0.25], [1.8, 0]] } }, glare: { dur: 2, tracks: { angleY: [[0, 0], [0.3, -6], [1.5, -5], [2, 0]], eyeBallY: [[0, 0], [0.2, 0.35], [1.5, 0.3], [1.9, 0]], brow: [[0, 0], [0.25, -0.5], [1.5, -0.45], [2, 0]], eye: [[0, 0], [0.25, -0.2], [1.5, -0.2], [1.9, 0]], angleZ: [[0, 0], [0.3, 2], [1.5, 2], [2, 0]] } }, ponder: { dur: 2.4, tracks: { eyeBallX: [[0, 0], [0.25, -0.55], [1.7, -0.5], [2, 0]], eyeBallY: [[0, 0], [0.25, 0.55], [1.7, 0.5], [2, 0]], angleX: [[0, 0], [0.6, -7], [1.7, -6], [2.3, 0]], angleY: [[0, 0], [0.6, 5], [1.7, 4], [2.3, 0]], angleZ: [[0, 0], [0.7, 6], [1.7, 5], [2.4, 0]], brow: [[0, 0], [0.5, 0.3], [1.7, 0.25], [2.3, 0]] } }, bounce: { dur: 0.9, tracks: { y: [[0, 0], [0.1, -0.01], [0.3, 0.026], [0.5, 0], [0.58, -6e-3], [0.72, 0]], angleY: [[0, 0], [0.1, -2], [0.3, 5], [0.55, -1], [0.85, 0]], angleZ: [[0, 0], [0.3, 3], [0.85, 0]] } }, tremble: { dur: 1.6, tracks: { angleZ: B(1.6, 9, 2), bodyX: B(1.6, 9, 1.2, 0.5), angleX: B(1.6, 7, 1.5, 0.25), angleY: [[0, 0], [0.2, -3], [1.2, -3], [1.6, 0]], brow: [[0, 0], [0.2, 0.35], [1.2, 0.3], [1.6, 0]] } }, sigh: { dur: 2.6, tracks: { breath: [[0, 0], [0.6, 0.6], [1, 0.6], [2.2, -0.5], [2.6, 0]], angleY: [[0, 0], [0.6, 3], [1, 3], [1.9, -7], [2.6, 0]], eye: [[0, 0], [1, 0], [1.5, -0.45], [2.2, -0.4], [2.6, 0]], brow: [[0, 0], [1.2, 0.3], [2.2, 0.25], [2.6, 0]], angleZ: [[0, 0], [1.6, 3], [2.6, 0]], y: [[0, 0], [0.6, 3e-3], [1.9, -6e-3], [2.6, 0]] } }, bow: { dur: 2, wholeEye: true, tracks: { angleY: [[0, 0], [0.4, -13], [0.55, -14], [1, -14], [1.15, -13], [1.6, 0]], y: [[0, 0], [0.45, -0.012], [1.1, -0.012], [1.6, 0]], eye: [[0, 0], [0.35, -1], [1.2, -1], [1.5, 0]] } }, laugh: { dur: 1.8, tracks: { angleY: [[0, 0], [0.2, 6], [0.35, 3], [0.5, 6], [0.65, 3], [0.8, 5], [0.95, 2], [1.4, 1], [1.8, 0]], y: [[0, 0], [0.2, 6e-3], [0.35, -3e-3], [0.5, 6e-3], [0.65, -3e-3], [0.8, 4e-3], [1, 0]], eye: [[0, 0], [0.15, -0.55], [1.3, -0.5], [1.7, 0]], angleZ: [[0, 0], [0.3, 5], [1.3, 4], [1.8, 0]], bodyZ: [[0, 0], [0.3, 1.5], [1.3, 1], [1.8, 0]], brow: [[0, 0], [0.2, 0.2], [1.3, 0.15], [1.8, 0]] } }, lookAway: { dur: 2.4, tracks: { eyeBallX: [[0, 0], [0.15, 0.6], [1.8, 0.58], [2.2, 0]], eyeBallY: [[0, 0], [0.15, -0.15], [1.8, -0.1], [2.2, 0]], angleX: [[0, 0], [0.5, 7], [1.8, 6], [2.4, 0]], angleZ: [[0, 0], [0.5, -2], [1.8, -2], [2.4, 0]] } }, approach: { dur: 2.4, tracks: { s: [[0, 0], [0.5, 0.05], [1.7, 0.048], [2.4, 0]], angleY: [[0, 0], [0.5, -3], [1.7, -2], [2.4, 0]], angleZ: [[0, 0], [0.6, 3], [1.7, 2], [2.4, 0]], brow: [[0, 0], [0.5, 0.2], [1.7, 0.15], [2.4, 0]] } }, stepBack: { dur: 2.4, tracks: { s: [[0, 0], [0.35, -0.05], [1.7, -0.045], [2.4, 0]], angleY: [[0, 0], [0.3, 5], [1.7, 4], [2.4, 0]], angleZ: [[0, 0], [0.4, -3], [1.7, -2], [2.4, 0]], brow: [[0, 0], [0.25, 0.5], [1.7, 0.4], [2.4, 0]] } }, squint: { dur: 2.2, tracks: { eye: [[0, 0], [0.3, -0.5], [1.7, -0.5], [2.2, 0]], brow: [[0, 0], [0.3, -0.4], [1.7, -0.35], [2.2, 0]], angleY: [[0, 0], [0.4, -3], [1.7, -3], [2.2, 0]], angleZ: [[0, 0], [0.4, 3], [1.7, 3], [2.2, 0]] } }, closeEyes: { dur: 2.4, wholeEye: true, tracks: { eye: [[0, 0], [0.25, -1], [1.8, -1], [2.1, 0]], angleY: [[0, 0], [0.4, -4], [1.8, -3], [2.4, 0]], angleZ: [[0, 0], [0.5, 4], [1.8, 3], [2.4, 0]], breath: [[0, 0], [0.6, 0.4], [1.8, -0.3], [2.4, 0]] } }, wink: { dur: 1.05, wholeEye: true, usesFace: true, tracks: { eyeL: [[0, 0], [0.075, -1], [0.58, -1], [0.68, 0]], browL: [[0, 0], [0.12, -0.22], [0.58, -0.2], [0.85, 0]], browR: [[0, 0], [0.14, 0.35], [0.6, 0.32], [0.9, 0]], angleZ: [[0, 0], [0.22, 8], [0.65, 7], [1.05, 0]], angleX: [[0, 0], [0.22, 4], [0.65, 3.5], [1.05, 0]], angleY: [[0, 0], [0.2, 3], [0.65, 2.5], [1.05, 0]], bodyZ: [[0, 0], [0.28, 1.8], [0.68, 1.5], [1.05, 0]] } }, smug: { dur: 2, usesFace: true, tracks: { eyeL: [[0, 0], [0.22, -0.34], [1.55, -0.32], [2, 0]], eyeR: [[0, 0], [0.22, -0.22], [1.55, -0.2], [2, 0]], browL: [[0, 0], [0.2, -0.22], [1.55, -0.18], [2, 0]], browR: [[0, 0], [0.2, 0.55], [1.55, 0.48], [2, 0]], angleY: [[0, 0], [0.28, 5], [1.5, 4], [2, 0]], angleZ: [[0, 0], [0.32, -5], [1.5, -4], [2, 0]], angleX: [[0, 0], [0.3, 5], [1.5, 4], [2, 0]], eyeBallX: [[0, 0], [0.2, -0.28], [1.5, -0.22], [1.9, 0]] } }, skeptical: { dur: 2, usesFace: true, tracks: { eyeL: [[0, 0], [0.22, -0.4], [1.55, -0.38], [2, 0]], eyeR: [[0, 0], [0.22, -0.14], [1.55, -0.12], [2, 0]], browL: [[0, 0], [0.2, -0.45], [1.55, -0.4], [2, 0]], browR: [[0, 0], [0.2, 0.48], [1.55, 0.42], [2, 0]], angleZ: [[0, 0], [0.3, 6], [1.5, 5], [2, 0]], angleX: [[0, 0], [0.3, -5], [1.5, -4], [2, 0]], eyeBallX: [[0, 0], [0.18, 0.45], [1.55, 0.4], [1.9, 0]] } }, gasp: { dur: 1.35, usesFace: true, tracks: { brow: [[0, 0], [0.09, 0.85], [0.75, 0.7], [1.3, 0]], mouthOpen: [[0, 0], [0.09, 0.42], [0.65, 0.34], [1.15, 0]], vowel: [[0, 0], [0.08, -0.85], [0.75, -0.8], [1.2, 0]], angleY: [[0, 0], [0.1, 7], [0.6, 5], [1.3, 0]], angleZ: [[0, 0], [0.12, -3.5], [0.65, -2.5], [1.3, 0]], y: [[0, 0], [0.09, 8e-3], [0.45, 4e-3], [0.95, 0]] } }, flinch: { dur: 0.95, wholeEye: true, usesFace: true, tracks: { eye: [[0, 0], [0.05, -1], [0.36, -1], [0.46, 0]], brow: [[0, 0], [0.06, -0.55], [0.38, -0.45], [0.75, 0]], mouthOpen: [[0, 0], [0.06, 0.28], [0.36, 0.22], [0.65, 0]], vowel: [[0, 0], [0.06, -0.75], [0.4, -0.65], [0.7, 0]], angleY: [[0, 0], [0.07, -9], [0.3, -7], [0.72, 2], [0.95, 0]], angleZ: [[0, 0], [0.08, 9], [0.35, 7], [0.9, 0]], bodyZ: [[0, 0], [0.1, 2.5], [0.38, 1.8], [0.92, 0]], y: [[0, 0], [0.08, -0.022], [0.34, -0.014], [0.8, 0]] } } };
      H = (e7) => Object.prototype.hasOwnProperty.call(V, e7);
      de = /* @__PURE__ */ new Set([`angleX`, `angleZ`, `bodyX`, `bodyZ`, `eyeBallX`]);
      U = (e7) => Math.max(-1, Math.min(1, e7));
      W = (e7) => H(e7) ? V[e7].dur : z[e7];
      G = { x: 0.78, y: 0.55 };
      me = { eyeLOpen: 0, eyeROpen: 0, angleY: -11, angleZ: 5, angleX: 0, mouthOpen: 0, smile: 0, eyeBallX: 0, eyeBallY: 0 };
      he = class {
        playing = [];
        away = false;
        auto = false;
        awayW = 0;
        faceW = 0;
        speaking = false;
        quiet = 1;
        off = {};
        y = 0;
        s = 1;
        gaze = { x: 0, y: 0 };
        grounded = false;
        play(e7, t6 = 1) {
          if (e7 === `away`) this.setAway(!this.away);
          else if (H(e7) || Object.prototype.hasOwnProperty.call(z, e7)) {
            for (let t7 of this.playing) t7.id === e7 && t7.out < 0 && (t7.out = 0);
            this.playing.push({ id: e7, t: 0, out: -1, strength: Number.isFinite(t6) ? Math.max(0, Math.min(1, t6)) : 1, side: H(e7) && Math.random() < 0.5 ? -1 : 1 });
          }
        }
        setAway(e7, t6 = false) {
          this.away = e7, this.auto = e7 && t6;
        }
        get busy() {
          return this.playing.length > 0 || this.awayW > 0;
        }
        update(e7) {
          let n5 = this.off;
          for (let e8 in n5) delete n5[e8];
          if (this.y = 0, this.s = 1, this.gaze.x = 0, this.gaze.y = 0, this.quiet = this.speaking ? 0 : Math.min(1, this.quiet + e7 / 0.3), !this.playing.length && !this.away && this.awayW === 0 && this.faceW === 0) return n5;
          let r5 = n(0.5, 1, this.quiet), i7 = 0;
          for (let a8 of this.playing) {
            a8.t += e7, a8.out >= 0 && (a8.out += e7);
            let o7 = W(a8.id), s8 = a8.out < 0 ? 1 : 1 - n(0, 0.15, a8.out), c8 = a8.strength * s8, l7 = a8.id, u8 = H(l7) ? V[l7] : null, d6 = H(l7) ? fe(l7, Math.min(a8.t, o7), a8.side, this.grounded) : ue(l7, Math.min(a8.t, o7), this.grounded);
            for (let e8 in d6.offsets) {
              let t6 = e8, r6 = d6.offsets[t6];
              r6 && (n5[t6] = (n5[t6] ?? 0) + r6 * c8);
            }
            if (this.y += d6.y * c8, d6.s && (this.s += d6.s * c8), u8 && (this.gaze.x += (d6.offsets.eyeBallX ?? 0) * c8, this.gaze.y += (d6.offsets.eyeBallY ?? 0) * c8, u8.usesFace)) {
              let e8 = n(0, 0.05, a8.t) * (1 - n(o7 - 0.16, o7, a8.t)) * s8;
              e8 > i7 && (i7 = e8);
            }
            let f7 = u8?.wholeEye ? s8 : c8;
            if (d6.eye) {
              let e8 = d6.eye * f7;
              n5.eyeLOpen = (n5.eyeLOpen ?? 0) + e8, n5.eyeROpen = (n5.eyeROpen ?? 0) + e8;
            }
            d6.eyeL && (n5.eyeLOpen = (n5.eyeLOpen ?? 0) + d6.eyeL * f7), d6.eyeR && (n5.eyeROpen = (n5.eyeROpen ?? 0) + d6.eyeR * f7), r5 > 0 && (d6.mouthOpen && (n5.mouthOpen = (n5.mouthOpen ?? 0) + d6.mouthOpen * c8 * r5), d6.vowel && (n5.vowel = (n5.vowel ?? 0) + d6.vowel * c8 * r5));
          }
          return this.playing = this.playing.filter((e8) => e8.t < W(e8.id) && e8.out < 0.15), this.awayW += (+!!this.away - this.awayW) * Math.min(1, e7 * (this.away ? 2.2 : 4)), this.awayW < 2e-3 && !this.away && (this.awayW = 0), this.faceW += (i7 - this.faceW) * Math.min(1, e7 * (i7 > this.faceW ? 24 : 10)), this.faceW < 2e-3 && i7 === 0 && (this.faceW = 0), n5;
        }
        awayPose(e7) {
          return { ...me, breath: 0.5 + 0.5 * Math.sin(e7 * 1.15) };
        }
      };
      K = (e7, t6, n5) => {
        let r5 = Math.min(1, Math.max(0, (n5 - e7) / (t6 - e7)));
        return r5 * r5 * (3 - 2 * r5);
      };
      q = (e7, t6, n5) => Math.max(t6, Math.min(n5, e7));
      J = (e7, t6, n5) => {
        let r5 = Math.abs(e7);
        return r5 <= t6 ? e7 : Math.sign(e7) * (t6 + (n5 - t6) * Math.tanh((r5 - t6) / (n5 - t6)));
      };
      Y = (e7, t6, n5, r5) => e7 < 0 || e7 > t6 + n5 + r5 ? 0 : e7 < t6 ? K(0, t6, e7) : 1 - K(t6 + n5, t6 + n5 + r5, e7);
      Z = (e7, t6) => X(e7, t6) * 0.7 + X(e7 * 2.3, t6 + 17) * 0.3;
      Q = { glance: { dur: 4, tracks: { eyeBallX: [[0, 0], [0.15, 0.8], [2.5, 0.75], [2.8, 0]], eyeBallY: [[0, 0], [0.15, 0.25], [2.5, 0.2], [2.8, 0]], angleX: [[0, 0], [0.6, 11], [2.5, 10], [3.4, 0]], angleY: [[0, 0], [0.6, 4], [2.5, 3], [3.4, 0]], angleZ: [[0, 0], [0.7, -4], [2.5, -3], [3.4, 0]], bodyX: [[0, 0], [1, 2], [2.6, 1.5], [3.8, 0]], brow: [[0, 0], [0.4, 0.25], [2.5, 0.2], [3.2, 0]], breath: [[0, 0.1], [0.6, 0.7], [2.6, 0.6], [3.6, 0], [4, 0.15]] } }, lookAround: { dur: 5, tracks: { eyeBallX: [[0, 0], [0.2, -0.8], [1.4, -0.75], [1.7, 0.1], [2, 0.8], [3.2, 0.75], [3.5, 0]], angleX: [[0, 0], [0.7, -15], [1.5, -14], [2.4, 15], [3.3, 14], [4.2, 0]], angleY: [[0, 0], [0.8, 3], [2.4, 3], [4.2, 0]], angleZ: [[0, 0], [0.8, 3], [1.7, 0], [2.5, -3], [4.2, 0]], bodyX: [[0, 0], [1, -3], [2.7, 3], [4.4, 0]], brow: [[0, 0], [0.5, 0.3], [3.4, 0.25], [4.2, 0]], breath: [[0, 0.2], [0.6, 0.8], [3.4, 0.7], [4.4, 0], [5, 0.1]] } }, sway: { dur: 6, tracks: { bodyZ: [[0, 0], [1.5, 3.5], [3, -3.5], [4.5, 3], [6, 0]], bodyX: [[0, 0], [1.5, 2], [3, -2], [4.5, 1.5], [6, 0]], angleZ: [[0, 0], [1.6, -7], [3.1, 7], [4.6, -6], [6, 0]], angleX: [[0, 0], [1.6, 4], [3.1, -4], [4.6, 3], [6, 0]], eyeBallX: [[0, 0], [1.6, -0.25], [3.1, 0.25], [4.6, -0.2], [6, 0]], eye: [[0, 1], [0.8, 0.88], [5.2, 0.88], [6, 1]], breath: [[0, 0], [0.75, 1], [1.5, 0], [2.25, 1], [3, 0], [3.75, 1], [4.5, 0], [5.25, 0.8], [6, 0]] } }, think: { dur: 4.4, tracks: { eyeBallX: [[0, 0], [0.3, -0.6], [3.4, -0.55], [3.8, 0]], eyeBallY: [[0, 0], [0.3, 0.6], [3.4, 0.55], [3.8, 0]], angleX: [[0, 0], [0.8, -9], [3.4, -8], [4.2, 0]], angleY: [[0, 0], [0.8, 6], [3.4, 5], [4.2, 0]], angleZ: [[0, 0], [0.9, 6], [3.4, 5], [4.2, 0]], brow: [[0, 0], [0.6, 0.35], [3.4, 0.3], [4.2, 0]], eye: [[0, 1], [0.6, 0.92], [3.4, 0.92], [4, 1]] } }, lookDown: { dur: 2.4, tracks: { eyeBallY: [[0, 0], [0.2, -0.85], [1.4, -0.8], [1.65, 0]], eyeBallX: [[0, 0], [0.2, -0.1], [1.4, -0.1], [1.65, 0]], angleY: [[0, 0], [0.45, -8], [1.4, -7], [1.9, 1], [2.4, 0]], angleZ: [[0, 0], [0.5, 2], [1.5, 2], [2.4, 0]], eye: [[0, 1], [0.3, 0.8], [1.4, 0.8], [1.65, 1]] } } };
      $ = { angleX: [55, 0.72], angleY: [55, 0.72], angleZ: [45, 0.75], bodyX: [14, 0.9], bodyZ: [12, 0.9] };
      ge = { wander: 1, look: 1, moves: 1, bodyTurn: 0, bodyTilt: 0, pointer: `attend`, smile: 0.4 };
      _e = { yaw: 9, yawKnee: 10, yawCap: 13, pitch: 5, pitchKnee: 6, pitchCap: 10, roll: 2, rollKnee: 8, rollCap: 12, lean: 0, bodyTurn: 1.5, eyeX: 1, eyeY: 0.8, eyeXCap: 0.78, eyeYCap: 0.55, eyeKnee: 0.7, hold: 2.2 };
      ye = class {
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
        style = { ...ge };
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
        s = Object.fromEntries(Object.keys($).map((e7) => [e7, { x: 0, v: 0 }]));
        aim = null;
        breathPhase = 0;
        breathPeriod = 3.8;
        double = false;
        seed = Math.random() * 100;
        startFrom(e7) {
          for (let t7 of Object.keys($)) this.s[t7].x = e7[t7], this.s[t7].v = 0;
          this.aim = null, this.fol = { x: 0, z: 0, x2: 0, z2: 0 };
          let t6 = q(e7.breath, 0, 1), n5 = 0, r5 = 1;
          for (let e8 = 0; e8 < 24; e8++) {
            let e9 = (n5 + r5) / 2;
            K(0, 1, e9) < t6 ? n5 = e9 : r5 = e9;
          }
          this.breathPhase = 0.4 * n5;
        }
        breath(e7) {
          this.breathPhase += e7 / this.breathPeriod, this.breathPhase >= 1 && (--this.breathPhase, this.breathPeriod = 3.2 + Math.random() * 1.4);
          let t6 = this.breathPhase;
          return t6 < 0.4 ? K(0, 0.4, t6) : t6 < 0.88 ? 1 - K(0.4, 0.88, t6) : 0;
        }
        apply(e7, t6, i7) {
          i7 = i7 > 0 ? Math.min(i7, 0.1) : 0;
          let a8 = this.style, o7 = a8.pointer === `attend` && !this.tracked;
          o7 && this.attend(t6, i7);
          let s8 = this.busy || this.hold || o7 && this.att.engaged;
          if (this.move) this.move.t += i7, s8 && (this.move.fade = Math.max(0, this.move.fade - i7 / 0.4)), (this.move.t >= Q[this.move.id].dur || this.move.fade <= 0) && (this.move = null);
          else if (s8) this.nextMove = Math.max(this.nextMove, t6 + 3);
          else if (this.moves > 0 && t6 > this.nextMove) {
            let e8 = Object.keys(Q).filter((e9) => e9 !== this.last), n5 = e8[Math.floor(Math.random() * e8.length)];
            this.move = { id: n5, t: 0, side: Math.random() < 0.5 ? -1 : 1, fade: 1 }, this.last = n5, this.nextMove = t6 + Q[n5].dur + 10 + Math.random() * 10;
          }
          let c8 = this.move, l7 = c8 ? Q[c8.id] : null, u8 = c8 ? c8.fade * K(0, 0.15, c8.t) * (1 - K(l7.dur - 0.25, l7.dur, c8.t)) : 0, d6 = (e8, t7 = 0) => {
            let n5 = l7?.tracks[e8];
            return n5 ? t7 + (R(n5, c8.t) * (e8 === `angleX` || e8 === `angleZ` || e8 === `bodyX` || e8 === `bodyZ` || e8 === `eyeBallX` ? c8.side : 1) - t7) * u8 * this.moves * (e8.startsWith(`angle`) || e8.startsWith(`body`) ? a8.moves : 1) : t7;
          }, f7 = 1;
          this.blinkT < 0 && t6 > this.nextBlink && (this.blinkT = 0, this.blinkAt = t6), this.blinkT >= 0 && (this.blinkT += i7, f7 = u(this.blinkT, this.blinkHold), f(this.blinkT, this.blinkHold) && (this.blinkT = -1, !this.double && Math.random() < 0.18 ? (this.double = true, this.nextBlink = t6 + 0.08) : (this.double = false, this.nextBlink = t6 + (1.8 + Math.random() * 3.8) / Math.max(0.2, this.blinkRate))));
          let p7 = q(d6(`eye`, 1), 0, 1) * f7;
          e7.eyeLOpen = e7.eyeROpen = o7 ? p7 * (1 - 0.16 * this.att.soft) : p7;
          let m8 = this.seed, h7 = this.look, g7 = a8.look, _6 = a8.wander, v6, y6, b6;
          if (o7) {
            let e8 = this.att, n5 = _e;
            t6 > this.nextSaccade && (e8.jitter = { x: (Math.random() - 0.5) * 0.2, y: (Math.random() - 0.5) * 0.16 }, this.nextSaccade = t6 + 0.6 + Math.random() * 1.6), this.gaze = { x: n5.eyeX * e8.x + e8.jitter.x, y: n5.eyeY * e8.y + e8.jitter.y };
            let r5 = this.gaze.x + d6(`eyeBallX`), a9 = this.gaze.y + d6(`eyeBallY`), o8 = Math.hypot(r5 / n5.eyeXCap, a9 / n5.eyeYCap), s9 = o8 > n5.eyeKnee ? J(o8, n5.eyeKnee, 1) / o8 : 1;
            v6 = r5 * s9, y6 = a9 * s9;
            let c9 = e8.slow;
            Math.hypot(v6 - c9.x, y6 - c9.y) > 0.5 && (this.blinkT < 0 && t6 - this.blinkAt > 1.2 && (this.nextBlink = Math.min(this.nextBlink, t6)), c9.x = v6, c9.y = y6), c9.x += (v6 - c9.x) * Math.min(1, i7 / 0.35), c9.y += (y6 - c9.y) * Math.min(1, i7 / 0.35);
            let l8 = this.moves > 0 ? 3 * Y(t6 - e8.notice, 0.12, 0.15, 0.5) - 2.5 * Y(t6 - e8.back, 0.15, 0.1, 0.45) : 0;
            b6 = { angleX: J(e8.x * n5.yaw * g7 + Z(t6 * 0.17, m8) * 4 * _6 + this.gaze.x * 2 + d6(`angleX`), n5.yawKnee, n5.yawCap), angleY: J(e8.y * n5.pitch * g7 + Z(t6 * 0.13, m8 + 1) * 3 * _6 + this.gaze.y * 2 + l8 + d6(`angleY`), n5.pitchKnee, n5.pitchCap), angleZ: J(e8.x * n5.roll * g7 + e8.side * 3 * e8.soft + Z(t6 * 0.11, m8 + 2) * 5 * _6 + d6(`angleZ`), n5.rollKnee, n5.rollCap), bodyX: e8.x * n5.bodyTurn * g7 + Z(t6 * 0.09, m8 + 3) * 3 * _6 + d6(`bodyX`), bodyZ: e8.x * n5.lean * g7 + Z(t6 * 0.08, m8 + 4) * 2.5 * _6 + d6(`bodyZ`) };
          } else t6 > this.nextSaccade && (this.gaze = { x: this.look.x + (Math.random() - 0.5) * 0.25, y: this.look.y * 0.8 + (Math.random() - 0.5) * 0.2 }, this.nextSaccade = t6 + 0.6 + Math.random() * 1.6), v6 = q(this.gaze.x * 1.2 + d6(`eyeBallX`), -1, 1), y6 = q(this.gaze.y + d6(`eyeBallY`), -1, 1), b6 = { angleX: h7.x * 20 * g7 + Z(t6 * 0.17, m8) * 7 * _6 + this.gaze.x * 5 + d6(`angleX`), angleY: h7.y * 13 * g7 + Z(t6 * 0.13, m8 + 1) * 4 * _6 + this.gaze.y * 3 + d6(`angleY`), angleZ: -h7.x * 4 * g7 + Z(t6 * 0.11, m8 + 2) * 6 * _6 + d6(`angleZ`), bodyX: h7.x * 4 * g7 + Z(t6 * 0.09, m8 + 3) * 3 * _6 + d6(`bodyX`), bodyZ: Z(t6 * 0.08, m8 + 4) * 2.5 * _6 + d6(`bodyZ`) };
          e7.eyeBallX += (v6 - e7.eyeBallX) * Math.min(1, i7 * 18), e7.eyeBallY += (y6 - e7.eyeBallY) * Math.min(1, i7 * 18);
          let x6 = Math.max(1, Math.ceil(i7 / (1 / 120))), S6 = this.aim ??= { ...b6 };
          for (let t7 of Object.keys($)) {
            let [n5, r5] = $[t7], a9 = 2 * Math.sqrt(n5) * r5, o8 = this.s[t7];
            for (let e8 = 0; e8 < x6; e8++) S6[t7] += (b6[t7] - S6[t7]) * Math.min(1, i7 / x6 / 0.12), o8.v += (n5 * (S6[t7] - o8.x) - a9 * o8.v) * (i7 / x6), o8.x += o8.v * (i7 / x6);
            e7[t7] = o8.x;
          }
          let C6 = this.fol, w6 = Math.min(1, i7 / 0.12);
          C6.x += (a8.bodyTurn * this.shown.x - C6.x) * w6, C6.x2 += (C6.x - C6.x2) * w6, C6.z += (a8.bodyTilt * this.shown.z - C6.z) * w6, C6.z2 += (C6.z - C6.z2) * w6, (a8.bodyTurn || a8.bodyTilt) && (e7.bodyX = q(e7.bodyX + C6.x2, -10, 10), e7.bodyZ = q(e7.bodyZ + C6.z2, -10, 10)), e7.breath = q(d6(`breath`, this.breath(i7)), 0, 1);
          let T6 = (o7 ? this.attendBrow(t6) : h7.y > 0.4 ? 0.5 : 0) - (1 - f7) * 0.15 + d6(`brow`);
          e7.browLY += (T6 - e7.browLY) * Math.min(1, i7 * 10), e7.browRY = e7.browLY, o7 ? (e7.smile = this.faceFree && t6 >= this.att.smile && t6 < this.att.smile + 1.6 ? 1 : 0, this.smiling = e7.smile > 0) : this.smiling &&= (e7.smile = 0, false);
        }
        attend(e7, t6) {
          let n5 = this.att, r5 = this.pointer;
          if (r5.on && !n5.on && (n5.notice = e7, n5.moved = e7, n5.px = r5.x, n5.py = r5.y, n5.side = Math.random() < 0.5 ? -1 : 1), r5.on) {
            let i8 = Math.hypot(r5.x - n5.px, r5.y - n5.py);
            n5.speed += (i8 / Math.max(t6, 1e-3) - n5.speed) * Math.min(1, t6 / 0.15), i8 > 3e-3 && (n5.moved = e7), n5.px = r5.x, n5.py = r5.y;
          } else n5.speed *= Math.max(0, 1 - t6 / 0.15);
          n5.on = r5.on;
          let i7 = r5.on && r5.d < 1, a8 = r5.on && (i7 || !!r5.keep || e7 - n5.moved < _e.hold);
          a8 !== n5.engaged && (!a8 && e7 - n5.since > 0.8 && (n5.back = e7, this.nextMove = Math.max(this.nextMove, e7 + 6)), n5.since = e7, n5.engaged = a8);
          let o7 = this.style.smile ?? 0;
          i7 && e7 - n5.moved > 1.2 && o7 > 0 && this.faceFree && !this.busy && !this.hold && e7 - n5.smiled > 25 && e7 > n5.smile + 1.6 && ((n5.smiled < 0 || Math.random() < o7) && (n5.smile = e7), n5.smiled = e7);
          let s8 = e7 >= n5.smile && e7 < n5.smile + 1.6 ? 0 : Math.max(i7 && e7 - n5.moved > 0.5 ? 1 : 0, Y(e7 - n5.back, 0.2, 0.6, 0.6));
          n5.soft += (s8 - n5.soft) * Math.min(1, t6 / 0.25), n5.x = a8 ? r5.x : 0, n5.y = a8 ? r5.y : 0;
        }
        attendBrow(e7) {
          let t6 = this.att, n5 = this.pointer, r5 = n5.on && e7 - t6.moved < 0.3 ? 1 - K(1, 2.2, n5.d) : 0;
          return Math.min(0.7, 0.4 * K(0.35, 0.9, t6.y) + 0.3 * K(1.5, 5, t6.speed) + 0.15 * r5 + 0.45 * Y(e7 - t6.notice, 0.08, 0.25, 0.35) + 0.2 * Y(e7 - t6.back, 0.15, 0.3, 0.5) + 0.12 * t6.soft);
        }
      };
    }
  });

  // node_modules/@livliv-dev/player/dist/chunks/anchors-J83ndyPg.js
  function e2(e7, t6, n5) {
    let r5 = t6[0] - e7[0], i7 = (t6[1] - e7[1]) * n5;
    return { x: e7[0], y: e7[1], rotation: Math.atan2(i7, r5), scale: Math.hypot(r5, i7) * 2 };
  }
  var init_anchors_J83ndyPg = __esm({
    "node_modules/@livliv-dev/player/dist/chunks/anchors-J83ndyPg.js"() {
    }
  });

  // node_modules/@livliv-dev/player/dist/chunks/parts-BGSGGx6C.js
  var parts_BGSGGx6C_exports = {};
  __export(parts_BGSGGx6C_exports, {
    n: () => i3,
    r: () => O2,
    t: () => h3
  });
  function O2(e7, n5 = () => {
  }) {
    let r5 = e7.rig?.parts;
    if (r5 == null) return [];
    if (!Array.isArray(r5) || r5.length > O.parts) return n5(`rig.parts is not a list of at most ${O.parts}: none of it is played`), [];
    let [i7, a8] = e7.canvas, o7 = Math.max(i7, a8), s8 = ([e8, t6]) => e8 >= -i7 && e8 <= 2 * i7 && t6 >= -a8 && t6 <= 2 * a8, c8 = [], l7 = /* @__PURE__ */ new Set(), u8 = {}, d6 = { ear: O.ears, cheek: O.cheeks, mass: O.masses }, f7 = 0;
    for (let e8 of r5) {
      if (!e8 || typeof e8 != `object` || Array.isArray(e8)) {
        n5(`a part is not an object`);
        continue;
      }
      let r6 = e8, i8 = r6.kind;
      if (i8 !== `ear` && i8 !== `cheek` && i8 !== `mass`) continue;
      let a9 = typeof r6.id == `string` && y2.test(r6.id) && !l7.has(r6.id) ? r6.id : null, p7 = a9 ?? (typeof r6.id == `string` ? r6.id.slice(0, 64) : `(${typeof r6.id} id)`), m8 = (e9) => (n5(`part ${p7} is not played: ${e9}`), null);
      if (r6.needs != null) {
        let e9 = r6.needs;
        if (!Array.isArray(e9) || e9.length > O.needs || !e9.every((e10) => typeof e10 == `string`)) {
          m8(`its needs is not a list of at most ${O.needs} names`);
          continue;
        }
        if (e9.some((e10) => !_2[i8].has(e10))) continue;
      }
      if (!a9) {
        m8(`its id is missing, not an id, or used twice`);
        continue;
      }
      let h7 = (e9, t6) => {
        for (let [n6, [i9, a10, o8]] of Object.entries(e9)) {
          let e10 = r6[n6];
          if (e10 == null) t6[n6] = i9;
          else if (T(e10)) t6[n6] = E2(e10, a10, o8);
          else return m8(`its ${n6} is not a number`);
        }
        return true;
      }, g7 = oe2(r6, s8, m8);
      if (!g7) continue;
      let v6 = null;
      if (v6 = i8 === `ear` ? re2(r6, a9, o7, s8, m8, h7) : i8 === `cheek` ? ie2(r6, a9, o7, s8, m8, h7) : ae2(r6, a9, o7, s8, m8, h7), !v6) continue;
      if (Object.assign(v6, g7), (u8[i8] ?? 0) >= d6[i8]) {
        m8(`a model has at most ${d6[i8]} of kind ${i8}`);
        continue;
      }
      let b6 = f7 + (g7.mask?.data.length ?? 0);
      b6 > O.maskBytes ? m8(`the masks come to more than ${O.maskBytes} bytes`) : (f7 = b6, u8[i8] = (u8[i8] ?? 0) + 1, l7.add(a9), c8.push(v6));
    }
    return c8;
  }
  function re2(e7, n5, r5, i7, c8, l7) {
    let u8 = e7.spine;
    if (!Array.isArray(u8) || u8.length < 2 || u8.length > O.partPoints || !u8.every(D2)) return c8(`its spine is not 2 to ${O.partPoints} points`);
    if (!u8.every(i7)) return c8(`its spine leaves the canvas`);
    let d6 = 0;
    for (let e8 = 1; e8 < u8.length; e8++) {
      let t6 = u8[e8][0] - u8[e8 - 1][0], n6 = u8[e8][1] - u8[e8 - 1][1];
      d6 += Math.sqrt(t6 * t6 + n6 * n6);
    }
    if (!(d6 >= 4)) return c8(`its spine is shorter than 4 px`);
    if (!D2(e7.width) || !(e7.width[0] > 0 && e7.width[1] > 0)) return c8(`its width is not two numbers above 0`);
    let f7 = { kind: `ear`, id: n5, spine: u8.map(([e8, t6]) => [e8, t6]), width: [Math.min(e7.width[0], r5), Math.min(e7.width[1], r5)] };
    if (!l7(a3, f7)) return null;
    let p7 = e7.twitch_every;
    if (p7 == null) f7.twitch_every = [...o3];
    else if (D2(p7)) {
      let e8 = E2(p7[0], s3[0], s3[1]);
      f7.twitch_every = [e8, E2(p7[1], e8, s3[1])];
    } else return c8(`its twitch_every is not two numbers`);
    return f7;
  }
  function ie2(e7, t6, n5, r5, i7, a8) {
    if (!D2(e7.center) || !r5(e7.center)) return i7(`its center is not a point on the canvas`);
    if (!D2(e7.radius) || !(e7.radius[0] > 0 && e7.radius[1] > 0)) return i7(`its radius is not two numbers above 0`);
    let o7 = [E2(e7.radius[0], 1, n5), E2(e7.radius[1], 1, n5)], s8 = { kind: `cheek`, id: t6, center: [e7.center[0], e7.center[1]], radius: o7 };
    if (!a8(c3, s8)) return null;
    if (e7.reach == null) s8.reach = l3 * o7[0];
    else if (T(e7.reach) && e7.reach > 0) s8.reach = Math.min(e7.reach, n5);
    else return i7(`its reach is not a number above 0`);
    return s8;
  }
  function ae2(e7, n5, r5, i7, a8, o7) {
    let s8 = e7.lobes;
    if (!Array.isArray(s8) || s8.length < 1 || s8.length > O.lobes) return a8(`its lobes are not 1 to ${O.lobes}`);
    let c8 = [];
    for (let e8 of s8) {
      let t6 = e8;
      if (!t6 || typeof t6 != `object` || !D2(t6.center) || !i7(t6.center) || !D2(t6.radius) || !(t6.radius[0] > 0 && t6.radius[1] > 0)) return a8(`a lobe is not a center on the canvas and a radius above 0`);
      c8.push({ center: [t6.center[0], t6.center[1]], radius: [E2(t6.radius[0], 1, r5), E2(t6.radius[1], 1, r5)] });
    }
    if (c8.sort((e8, t6) => e8.center[0] - t6.center[0]), !T(e7.max) || !(e7.max > 0)) return a8(`its max is not a number above 0`);
    let l7 = { kind: `mass`, id: n5, lobes: c8, max: Math.min(e7.max, r5) };
    if (!o7(u3, l7)) return null;
    let h7 = (e8, t6) => t6 == null ? 0 : T(t6) ? E2(t6, 0, m3[e8] * r5) : null, g7 = h7(`breath`, e7.breath), _6 = h7(`talk`, e7.talk);
    if (g7 === null || _6 === null) return a8(`its breath or talk is not a number`);
    if (l7.breath = g7, l7.talk = _6, e7.head == null) l7.head = [0, 0, 0];
    else if (Array.isArray(e7.head) && e7.head.length === 3 && e7.head.every(T)) l7.head = e7.head.map((e8) => E2(e8, 0, m3.head * r5));
    else return a8(`its head is not three numbers`);
    if (e7.band == null) l7.band = [...d2];
    else if (Array.isArray(e7.band) && e7.band.length === 3 && e7.band.every(T)) l7.band = e7.band.map((e8) => E2(e8, f3[0], f3[1]));
    else return a8(`its band is not three numbers`);
    let v6 = e7.pair;
    return v6 != null && (typeof v6 != `object` || Array.isArray(v6) || v6.hz != null && !T(v6.hz) || v6.gain != null && !T(v6.gain)) ? a8(`its pair is not an object of numbers`) : (l7.pair = { hz: v6?.hz == null ? p3.hz[0] : E2(v6.hz, p3.hz[1], p3.hz[2]), gain: v6?.gain == null ? p3.gain[0] : E2(v6.gain, p3.gain[1], p3.gain[2]) }, l7);
  }
  function oe2(n5, r5, i7) {
    let a8 = { cuts: [], pins: [], mask: null, avoid: [] };
    if (n5.cuts != null) {
      if (!Array.isArray(n5.cuts) || n5.cuts.length > O.cuts) return i7(`its cuts are not a list of at most ${O.cuts}`);
      for (let e7 of n5.cuts) {
        let t6 = e7;
        if (!t6 || t6.axis !== `x` && t6.axis !== `y` || !T(t6.from) || !T(t6.to) || t6.from === t6.to) return i7(`a cut is not an axis and two different numbers`);
        a8.cuts.push({ axis: t6.axis, from: t6.from, to: t6.to });
      }
    }
    if (n5.pins != null) {
      if (!Array.isArray(n5.pins) || n5.pins.length > O.pins) return i7(`its pins are not a list of at most ${O.pins}`);
      for (let e7 of n5.pins) {
        let n6 = e7, o7 = n6?.line;
        if (!n6 || !Array.isArray(o7) || o7.length < 2 || o7.length > O.partPoints || !o7.every(D2) || !o7.every(r5)) return i7(`a pin's line is not 2 to ${O.partPoints} points on the canvas`);
        if (!T(n6.near) || !T(n6.far) || !(n6.near >= 0) || !(n6.far > n6.near)) return i7(`a pin's near and far are not 0 <= near < far`);
        a8.pins.push({ line: o7.map(([e8, t6]) => [e8, t6]), near: n6.near, far: n6.far });
      }
    }
    if (n5.mask != null) {
      let e7 = n5.mask;
      if (typeof e7 != `object` || !D2(e7.origin) || !r5(e7.origin) || !T(e7.step) || !D2(e7.size)) return i7(`its mask is not an origin, a step and a size`);
      let [o7, s8] = e7.size;
      if (!(Number.isInteger(o7) && Number.isInteger(s8) && o7 >= 1 && s8 >= 1 && o7 * s8 <= O.maskCells)) return i7(`its mask's size is not whole numbers of at most ${O.maskCells} points`);
      if (typeof e7.data != `string` || e7.data.length !== 4 * Math.ceil(o7 * s8 / 3) || !ne2.test(e7.data)) return i7(`its mask's data is not base64 of its size`);
      let c8;
      try {
        c8 = atob(e7.data);
      } catch {
        return i7(`its mask's data is not base64`);
      }
      if (c8.length !== o7 * s8) return i7(`its mask's data is not base64 of its size`);
      let l7 = new Uint8Array(o7 * s8);
      for (let e8 = 0; e8 < l7.length; e8++) l7[e8] = c8.charCodeAt(e8);
      a8.mask = { x0: e7.origin[0], y0: e7.origin[1], step: E2(e7.step, 2, 64), w: o7, h: s8, data: l7 };
    }
    if (n5.avoid != null) {
      if (!Array.isArray(n5.avoid) || n5.avoid.length > A.length || !n5.avoid.every((t6) => A.includes(t6))) return i7(`its avoid is not a list of layer groups`);
      a8.avoid = [...new Set(n5.avoid)];
    }
    return a8;
  }
  function se2(e7, t6, n5) {
    let r5 = 1 / 0;
    for (let i7 = 1; i7 < n5.length; i7++) {
      let a8 = n5[i7 - 1][0], o7 = n5[i7 - 1][1], s8 = n5[i7][0] - a8, c8 = n5[i7][1] - o7, l7 = s8 * s8 + c8 * c8, u8 = l7 > 0 ? Math.min(1, Math.max(0, ((e7 - a8) * s8 + (t6 - o7) * c8) / l7)) : 0, d6 = e7 - a8 - u8 * s8, f7 = t6 - o7 - u8 * c8;
      r5 = Math.min(r5, Math.sqrt(d6 * d6 + f7 * f7));
    }
    return r5;
  }
  function ce2(e7, t6, n5) {
    let r5 = Math.min(e7.w - 1, Math.max(0, (t6 - e7.x0) / e7.step)), i7 = Math.min(e7.h - 1, Math.max(0, (n5 - e7.y0) / e7.step)), a8 = Math.min(Math.max(0, e7.w - 2), Math.floor(r5)), o7 = Math.min(Math.max(0, e7.h - 2), Math.floor(i7)), s8 = e7.w > 1 ? r5 - a8 : 0, c8 = e7.h > 1 ? i7 - o7 : 0, l7 = e7.data, u8 = Math.min(e7.w - 1, a8 + 1), d6 = Math.min(e7.h - 1, o7 + 1), f7 = l7[o7 * e7.w + a8], p7 = l7[o7 * e7.w + u8], m8 = l7[d6 * e7.w + a8], h7 = l7[d6 * e7.w + u8];
    return ((f7 * (1 - s8) + p7 * s8) * (1 - c8) + (m8 * (1 - s8) + h7 * s8) * c8) / 255;
  }
  function A2(e7, t6, n5) {
    let r5 = 1;
    for (let i7 of e7.cuts) {
      let e8 = i7.axis === `x` ? t6 : n5;
      if (r5 *= i7.from < i7.to ? k2(i7.from, i7.to, e8) : 1 - k2(i7.to, i7.from, e8), r5 <= 0) return 0;
    }
    for (let i7 of e7.pins) if (r5 *= k2(i7.near, i7.far, se2(t6, n5, i7.line)), r5 <= 0) return 0;
    return e7.mask && (r5 *= ce2(e7.mask, t6, n5)), r5;
  }
  function M2(e7) {
    let t6 = e7.spine, n5 = t6.length - 1, r5 = new Float64Array(n5), i7 = new Float64Array(n5), a8 = new Float64Array(n5), o7 = new Float64Array(n5), s8 = new Float64Array(n5), c8 = new Float64Array(n5), l7 = 0, u8 = 1 / 0, d6 = 1 / 0, f7 = -1 / 0, p7 = -1 / 0;
    for (let e8 = 0; e8 < n5; e8++) r5[e8] = t6[e8][0], i7[e8] = t6[e8][1], a8[e8] = t6[e8 + 1][0] - r5[e8], o7[e8] = t6[e8 + 1][1] - i7[e8], s8[e8] = a8[e8] * a8[e8] + o7[e8] * o7[e8], c8[e8] = Math.sqrt(s8[e8]), l7 += c8[e8];
    for (let [e8, n6] of t6) u8 = Math.min(u8, e8), d6 = Math.min(d6, n6), f7 = Math.max(f7, e8), p7 = Math.max(p7, n6);
    let m8 = e7.feather * e7.width[0], h7 = Math.max(e7.width[0], e7.width[1]) + m8 + 1, g7 = le2(e7);
    return { box: [u8 - h7, d6 - h7, f7 + h7, p7 + h7], cost: n5 + j2(e7), at(t7, u9) {
      let d7 = 1 / 0, f8 = 0, p8 = 0;
      for (let e8 = 0; e8 < n5; e8++) {
        if (s8[e8] > 0) {
          let n6 = Math.min(1, Math.max(0, ((t7 - r5[e8]) * a8[e8] + (u9 - i7[e8]) * o7[e8]) / s8[e8])), l8 = t7 - r5[e8] - n6 * a8[e8], m9 = u9 - i7[e8] - n6 * o7[e8], h9 = Math.sqrt(l8 * l8 + m9 * m9);
          h9 < d7 && (d7 = h9, f8 = p8 + n6 * c8[e8]);
        }
        p8 += c8[e8];
      }
      let h8 = f8 / l7, _6 = e7.width[0] + (e7.width[1] - e7.width[0]) * h8, v6 = k2(0, e7.bend, h8) * (1 - k2(_6, _6 + m8, d7));
      return g7 || v6 <= 0 ? v6 : v6 * A2(e7, t7, u9);
    } };
  }
  function N2(e7, t6, n5) {
    let r5 = Math.sqrt(((t6 - e7.center[0]) / e7.radius[0]) ** 2 + ((n5 - e7.center[1]) / e7.radius[1]) ** 2);
    if (r5 >= 1) return 0;
    let i7 = 1 - k2(0.8, 1, r5);
    return i7 > 0 ? i7 * A2(e7, t6, n5) : 0;
  }
  function P2(e7) {
    let [t6, n5] = e7.center, [r5, i7] = e7.radius, a8 = (e8, a9) => Math.sqrt(((e8 - t6) / r5) ** 2 + ((a9 - n5) / i7) ** 2);
    return { box: [t6 - r5, n5 - i7, t6 + r5, n5 + i7], cost: 1 + j2(e7), at(t7, n6) {
      let r6 = a8(t7, n6);
      if (r6 >= 1) return 0;
      let i8 = 1 - k2(e7.core, 1, r6);
      return i8 > 0 ? i8 * A2(e7, t7, n6) : 0;
    }, env(t7, n6) {
      return N2(e7, t7, n6);
    } };
  }
  function F2(e7, t6, n5, r5, i7) {
    let a8 = (n5 - e7.center[0]) / e7.radius[0], o7 = (r5 - e7.center[1]) / e7.radius[1], s8 = Math.sqrt(a8 * a8 + o7 * o7);
    if (i7 && (i7[0] = a8, i7[1] = o7), s8 <= 1) return 1;
    let c8 = o7 < 0 ? t6[0] : t6[2];
    return 1 - k2(1, 1 + (t6[1] + (c8 - t6[1]) * (o7 * o7) / (s8 * s8)), s8);
  }
  function I2(e7) {
    let t6 = 1 / 0, n5 = 1 / 0, r5 = -1 / 0, i7 = -1 / 0, a8 = 1 + Math.max(...e7.band);
    for (let o7 of e7.lobes) t6 = Math.min(t6, o7.center[0] - o7.radius[0] * a8), r5 = Math.max(r5, o7.center[0] + o7.radius[0] * a8), n5 = Math.min(n5, o7.center[1] - o7.radius[1] * a8), i7 = Math.max(i7, o7.center[1] + o7.radius[1] * a8);
    return { box: [t6, n5, r5, i7], cost: e7.lobes.length + j2(e7), at(t7, n6) {
      let r6 = 1;
      for (let i9 of e7.lobes) r6 *= 1 - F2(i9, e7.band, t7, n6);
      let i8 = 1 - r6;
      return i8 > 0 ? i8 * A2(e7, t7, n6) : 0;
    } };
  }
  function L2(e7) {
    return e7.kind === `ear` ? M2(e7) : e7.kind === `cheek` ? P2(e7) : I2(e7);
  }
  function R2(e7, t6) {
    return [Math.floor(e7.x / t6) * t6, Math.floor(e7.y / t6) * t6, Math.ceil((e7.x + e7.w) / t6) * t6, Math.ceil((e7.y + e7.h) / t6) * t6];
  }
  function ue2(e7, n5, r5, i7 = () => {
  }) {
    let a8 = 0, o7 = 0, s8 = [];
    for (let c8 of e7) {
      let [e8, l7, u8, d6] = c8.field.box, f7 = 0;
      for (let t6 of n5) {
        let [n6, i8, a9, o8] = R2(t6, r5), s9 = Math.max(e8, n6), c9 = Math.max(l7, i8), p7 = Math.min(u8, a9), m8 = Math.min(d6, o8);
        p7 < s9 || m8 < c9 || (f7 += (Math.floor(p7 / r5) - Math.ceil(s9 / r5) + 1) * (Math.floor(m8 / r5) - Math.ceil(c9 / r5) + 1));
      }
      a8 + f7 > O.partVertices || o7 + f7 * (c8.field.cost + 1) > O.partWork ? i7(`part ${c8.id} is not played: its field would cover more than this player weighs`) : (a8 += f7, o7 += f7 * (c8.field.cost + 1), s8.push(c8));
    }
    return s8;
  }
  function z3(e7, t6) {
    let n5 = 2 * Math.PI * e7, r5 = t6, i7 = 1 / 960, a8 = 0, o7 = 0, s8 = 0;
    for (let e8 = 0; e8 < 0.6; e8 += i7) {
      let t7 = e8 < 0.07 ? Math.sin(Math.PI * e8 / b2) ** 2 : 0;
      o7 += (-n5 * n5 * a8 - 2 * r5 * n5 * o7 + t7) * i7, a8 += o7 * i7, s8 = Math.max(s8, a8);
    }
    return s8 > 0 ? 1 / s8 : 0;
  }
  function de2(e7, t6) {
    let n5 = Math.cos(t6.roll), r5 = Math.sin(t6.roll), i7 = e7.ax[0] * n5 - e7.ax[1] * r5, a8 = e7.ax[0] * r5 + e7.ax[1] * n5, o7 = -(e7.a[0] * -a8 + e7.a[1] * i7) / e7.reach;
    return e7.def.drive * t6.gain * o7;
  }
  function V2() {
    let e7 = globalThis.crypto;
    return H2(e7?.getRandomValues ? e7.getRandomValues(/* @__PURE__ */ new Uint32Array(1))[0] : (Date.now() ^ performance.now() * 1e3) >>> 0);
  }
  function H2(e7) {
    let t6 = e7 >>> 0;
    return () => {
      t6 = t6 + 1831565813 >>> 0;
      let e8 = t6;
      return e8 = Math.imul(e8 ^ e8 >>> 15, e8 | 1), e8 ^= e8 + Math.imul(e8 ^ e8 >>> 7, e8 | 61), ((e8 ^ e8 >>> 14) >>> 0) / 4294967296;
    };
  }
  function be(e7, t6, n5, r5, i7) {
    let a8 = Math.max(1e-3, i7), o7 = e7 * n5[0] + t6 * n5[1], s8 = e7 - o7 * n5[0], c8 = t6 - o7 * n5[1], l7 = o7 > 0 ? o7 / a8 : o7, u8 = Math.sqrt(l7 * l7 + s8 * s8 + c8 * c8);
    if (!(u8 > 1e-6) || !(r5 > 0)) return [0, 0];
    let d6 = r5 * Math.tanh(u8 / r5) / u8, f7 = l7 * d6 * (o7 > 0 ? a8 : 1);
    return [f7 * n5[0] + s8 * d6, f7 * n5[1] + c8 * d6];
  }
  function xe(e7, t6, n5) {
    let r5 = 0;
    for (let i7 = 0; i7 + 2 < t6.length; i7 += 3) {
      let a8 = t6[i7], o7 = t6[i7 + 1], s8 = t6[i7 + 2], c8 = n5[a8], l7 = n5[o7], u8 = n5[s8];
      if (c8 === l7 && l7 === u8) continue;
      let d6 = e7[2 * a8], f7 = e7[2 * a8 + 1], p7 = e7[2 * o7] - d6, m8 = e7[2 * o7 + 1] - f7, h7 = e7[2 * s8] - d6, g7 = e7[2 * s8 + 1] - f7, _6 = p7 * g7 - m8 * h7;
      if (!(Math.abs(_6) > 1e-9)) continue;
      let v6 = l7 - c8, y6 = u8 - c8, b6 = (v6 * g7 - y6 * m8) / _6, x6 = (y6 * p7 - v6 * h7) / _6;
      r5 = Math.max(r5, Math.sqrt(b6 * b6 + x6 * x6));
    }
    return r5;
  }
  function Te(e7, t6, n5, r5 = /* @__PURE__ */ new Float64Array(32)) {
    for (let i7 = 0; i7 + 2 < t6.length; i7 += 3) {
      let a8 = t6[i7], o7 = t6[i7 + 1], s8 = t6[i7 + 2], c8 = n5[a8], l7 = n5[o7], u8 = n5[s8];
      if (c8 === l7 && l7 === u8) continue;
      let d6 = e7[2 * a8], f7 = e7[2 * a8 + 1], p7 = e7[2 * o7] - d6, m8 = e7[2 * o7 + 1] - f7, h7 = e7[2 * s8] - d6, g7 = e7[2 * s8 + 1] - f7, _6 = p7 * g7 - m8 * h7;
      if (!(Math.abs(_6) > 1e-9)) continue;
      let v6 = l7 - c8, y6 = u8 - c8, b6 = (v6 * g7 - y6 * m8) / _6, x6 = (y6 * p7 - v6 * h7) / _6;
      for (let e8 = 0; e8 < 32; e8++) {
        let t7 = -(b6 * Ce[e8] + x6 * we[e8]);
        t7 > r5[e8] && (r5[e8] = t7);
      }
    }
    return r5;
  }
  function q2(e7, t6, n5) {
    if (!e7.caps || !(t6 * t6 + n5 * n5 > 1e-12)) return e7.cap;
    let r5 = (Math.atan2(n5, t6) / (2 * Math.PI) % 1 + 1) % 1 * 32, i7 = Math.floor(r5) % 32, a8 = (i7 + 1) % 32;
    return Math.max(e7.cap, Math.min(e7.caps[i7], e7.caps[a8]));
  }
  function Ee(e7, t6, n5, r5, i7) {
    let a8 = e7.length / 2, o7 = new Float64Array(a8), s8 = new Float64Array(a8), c8 = i7 * i7;
    for (let t7 = 0; t7 < a8; t7++) {
      if (!(n5[t7] > 0)) continue;
      let i8 = e7[2 * t7] - r5[0], a9 = e7[2 * t7 + 1] - r5[1], l8 = n5[t7] * Math.exp(-(i8 * i8 + a9 * a9) / c8);
      o7[t7] = -l8 * i8, s8[t7] = -l8 * a9;
    }
    let l7 = 0;
    for (let r6 = 0; r6 + 2 < t6.length; r6 += 3) {
      let i8 = t6[r6], a9 = t6[r6 + 1], c9 = t6[r6 + 2];
      if (!n5[i8] && !n5[a9] && !n5[c9]) continue;
      let u8 = e7[2 * i8], d6 = e7[2 * i8 + 1], f7 = e7[2 * a9] - u8, p7 = e7[2 * a9 + 1] - d6, m8 = e7[2 * c9] - u8, h7 = e7[2 * c9 + 1] - d6, g7 = f7 * h7 - p7 * m8;
      if (!(Math.abs(g7) > 1e-9)) continue;
      let _6 = (e8) => ((e8[a9] - e8[i8]) * h7 - (e8[c9] - e8[i8]) * p7) / g7, v6 = (e8) => ((e8[c9] - e8[i8]) * f7 - (e8[a9] - e8[i8]) * m8) / g7, y6 = _6(o7), b6 = v6(o7), x6 = _6(s8), S6 = v6(s8), C6 = y6 * y6 + b6 * b6 + x6 * x6 + S6 * S6, w6 = y6 * S6 - b6 * x6;
      l7 = Math.max(l7, Math.sqrt((C6 + Math.sqrt(Math.max(0, C6 * C6 - 4 * w6 * w6))) / 2));
    }
    return l7;
  }
  function J2(e7, t6) {
    let n5 = e7 ?? [];
    return n5.some((e8) => e8.id === t6) ? t6 : t6 === `shy` ? n5.find((e8) => Oe(e8.label) || Object.values(e8.labels ?? {}).some(Oe))?.id ?? null : null;
  }
  function ke(e7, t6, n5, r5, i7, a8, o7) {
    let s8 = Z2(n5, r5, i7, a8, o7);
    return t6 > 0 ? s8 > e7 ? Math.min(s8, e7 + t6 / Y2) : Math.max(s8, e7 - t6 / X2) : e7;
  }
  function Z2(e7, t6, n5, r5, i7) {
    let a8 = r5 && Number.isFinite(r5.weight) ? Math.min(1, Math.max(0, r5.weight)) : 0;
    return r5 && !i7 && (n5 || t6.up >= t6.down && !t6.cancel && e7 - t6.up < (Number.isFinite(r5.tap) ? r5.tap : 0)) ? a8 : 0;
  }
  function je(e7, t6) {
    if (!t6 || typeof t6 != `object`) return null;
    let n5 = t6, r5 = e7 ?? [], i7 = (e8) => e8 && typeof e8 == `object` ? e8 : null, a8 = (e8) => typeof e8 == `string` && e8 !== `` && r5.some((t7) => t7.id === e8), o7 = (e8, t7) => typeof e8 == `number` && Number.isFinite(e8) && e8 >= 1 ? Math.ceil(e8) : t7, s8 = i7(n5.poke), c8 = i7(n5.many), l7 = i7(n5.hold), u8 = Array.isArray(n5.expressions) ? n5.expressions.slice(0, 64).map((e8) => typeof e8 == `string` && e8 !== `` ? J2(r5, e8) : null) : [];
    return { tap: typeof n5.expression == `string` && n5.expression !== `` ? J2(r5, n5.expression) : null, pool: [...new Set(u8.filter((e8) => e8 !== null))], poke: s8 && a8(s8.expression) ? { id: s8.expression, from: o7(s8.from, 3) } : null, many: c8 && a8(c8.expression) ? { id: c8.expression, from: o7(c8.from, 6) } : null, hold: l7 && a8(l7.expression) ? { id: l7.expression, after: typeof l7.after == `number` && Number.isFinite(l7.after) && l7.after > 0 ? l7.after : Ae } : null, gap: typeof n5.gap == `number` && Number.isFinite(n5.gap) && n5.gap >= 0 ? n5.gap : 2 };
  }
  function Me(e7, t6, n5, r5) {
    return Ne(t6, n5, r5) ? e7 + 1 : 1;
  }
  function Ne(e7, t6, n5) {
    return !e7.cancel && e7.up >= e7.down && t6 - e7.up <= n5;
  }
  function Pe(e7, t6, n5, r5, i7, a8 = null) {
    return e7.hold && !n5.cancel && (r5 ? i7 - n5.down : n5.up - n5.down) >= e7.hold.after ? e7.hold.id : e7.many && t6 >= e7.many.from ? e7.many.id : e7.poke && t6 >= e7.poke.from ? e7.poke.id : a8 ?? e7.tap;
  }
  function Fe(e7, t6, n5) {
    let r5 = e7.length > 1 && t6 !== null && e7.includes(t6) ? e7.filter((e8) => e8 !== t6) : e7;
    return r5[Math.min(r5.length - 1, Math.floor(n5() * r5.length))];
  }
  function Le(e7, t6, n5, r5) {
    if (!(r5 > 0)) return e7;
    let i7 = t6 !== null && n5 > 0 ? t6 : null, a8 = e7;
    if (i7 !== null && a8[a8.length - 1]?.id !== i7) {
      let e8 = a8.findIndex((e9) => e9.id === i7);
      a8 = [...a8.filter((t7, n6) => n6 !== e8), { id: i7, shown: e8 >= 0 ? a8[e8].shown : 0, going: false }];
    }
    let o7 = i7 === null ? null : a8[a8.length - 1], s8 = o7 ? n5 > o7.shown ? Math.min(n5, o7.shown + r5 / Y2) : Math.max(n5, o7.shown - r5 / X2) : 0, c8 = !o7 || s8 >= n5, l7 = [];
    for (let e8 of a8) {
      if (e8 === o7) {
        l7.push({ id: e8.id, shown: s8, going: false });
        continue;
      }
      let t7 = e8.going || c8, n6 = t7 ? Math.max(0, e8.shown - r5 / X2) : e8.shown;
      n6 > 0 && l7.push({ id: e8.id, shown: n6, going: t7 });
    }
    return l7;
  }
  function Q2(e7, t6, n5) {
    let r5 = e7 * e7 * n5 * n5, i7 = 2 * t6 * e7 * n5, a8 = 1;
    for (; r5 / (a8 * a8) + 2 * i7 / a8 > 1 && a8 < 32; ) a8++;
    return a8;
  }
  function ze(e7, t6, n5, r5, i7) {
    if (e7.kind === `ear`) {
      i7.push(r5, t6 - e7.root[0], n5 - e7.root[1]);
      return;
    }
    let a8 = e7.def;
    if (a8.kind === `cheek`) {
      i7.push(r5, N2(a8, t6, n5), t6, n5);
      return;
    }
    let o7 = F2(a8.lobes[0], a8.band, t6, n5, $2), s8 = $2[0], c8 = $2[1], l7 = 0, u8 = 0, d6 = 0;
    a8.lobes.length > 1 && (l7 = F2(a8.lobes[1], a8.band, t6, n5, $2), u8 = $2[0], d6 = $2[1]);
    let f7 = o7 + l7;
    if (!(f7 > 1e-6)) {
      i7.push(0, 0, 1, 1, 0, 0);
      return;
    }
    let p7 = (e8) => 1 + a8.swing * E2(e8, -1, 1.5);
    i7.push(o7 / f7 * r5, l7 / f7 * r5, p7(c8), p7(d6), E2(s8, -1.5, 1.5), E2(u8, -1.5, 1.5));
  }
  function Be(e7, t6, n5, r5, i7, a8, o7) {
    if (e7.kind === `ear`) {
      if (e7.theta === 0) return;
      for (let s9 = 0; s9 < t6.length; s9++) {
        let c9 = e7.theta * n5[3 * s9];
        if (c9 === 0) continue;
        let l8 = t6[s9], u9 = Math.cos(c9) - 1, d7 = Math.sin(c9), f8 = n5[3 * s9 + 1], p8 = n5[3 * s9 + 2], m8 = u9 * f8 - d7 * p8, h7 = d7 * f8 + u9 * p8, g7 = m8 * a8 - h7 * o7, _6 = m8 * o7 + h7 * a8;
        r5[2 * l8] += g7, r5[2 * l8 + 1] += _6, i7 && (i7[2 * l8] += g7, i7[2 * l8 + 1] += _6);
      }
      return;
    }
    let s8 = e7.shown;
    if (s8[0] === 0 && s8[1] === 0 && s8[2] === 0 && s8[3] === 0) return;
    if (e7.kind === `cheek`) {
      let c9 = e7.def, l8 = s8[2], u9 = ge2 * Math.min(c9.radius[0], c9.radius[1]), d7 = e7.pressAt[0], f8 = e7.pressAt[1];
      for (let e8 = 0; e8 < t6.length; e8++) {
        let c10 = 4 * e8, p8 = n5[c10], m8 = s8[0] * p8, h7 = s8[1] * p8;
        if (l8 !== 0) {
          let e9 = n5[c10 + 2] - d7, t7 = n5[c10 + 3] - f8, r6 = Math.exp(-(e9 * e9 + t7 * t7) / (u9 * u9)) * n5[c10 + 1] * l8;
          m8 -= r6 * e9, h7 -= r6 * t7;
        }
        if (m8 === 0 && h7 === 0) continue;
        let g7 = t6[e8], _6 = m8 * a8 - h7 * o7, v6 = m8 * o7 + h7 * a8;
        r5[2 * g7] += _6, r5[2 * g7 + 1] += v6, i7 && (i7[2 * g7] += _6, i7[2 * g7 + 1] += v6);
      }
      return;
    }
    let c8 = s8[0], l7 = s8[1], u8 = e7.lobes > 1, d6 = u8 ? s8[2] : c8, f7 = u8 ? s8[3] : l7, p7 = e7.def.squash;
    for (let e8 = 0; e8 < t6.length; e8++) {
      let a9 = 6 * e8, o8 = n5[a9], s9 = n5[a9 + 1], u9 = n5[a9 + 2], m8 = n5[a9 + 3], h7 = o8 * (c8 * u9 - p7 * l7 * n5[a9 + 4]) + s9 * (d6 * m8 - p7 * f7 * n5[a9 + 5]), g7 = o8 * l7 * u9 + s9 * f7 * m8, _6 = t6[e8];
      r5[2 * _6] += h7, r5[2 * _6 + 1] += g7, i7 && (i7[2 * _6] += h7, i7[2 * _6 + 1] += g7);
    }
  }
  var i3, a3, o3, s3, c3, l3, u3, d2, f3, p3, m3, h3, g2, _2, v2, y2, b2, x2, S2, C2, w, ee, te2, T, E2, D2, ne2, k2, j2, le2, B2, U2, W2, G2, fe2, pe2, me2, he3, ge2, _e2, K2, ve2, ye2, Se, Ce, we, De, Oe, Y2, X2, Ae, Ie, Re, $2;
  var init_parts_BGSGGx6C = __esm({
    "node_modules/@livliv-dev/player/dist/chunks/parts-BGSGGx6C.js"() {
      init_idle_BT4vsv_5();
      init_brand_pEfE_Hp7();
      i3 = /* @__PURE__ */ z2({ BAND_RANGE: () => f3, BEND_MAX: () => ve2, CAP_WAYS: () => 32, CHEEK: () => c3, CHEEK_REACH: () => l3, DENT_MAX: () => _e2, DENT_R: () => ge2, DRAG_SLOP: () => 4, EAR: () => a3, EAR_EVERY: () => o3, EVERY_RANGE: () => s3, FOLD_SHARE: () => K2, HOLD_DAMP: () => fe2, HOLD_HZ: () => 9, HOLD_LOST: () => 10, MASS: () => u3, MASS_BAND: () => d2, MASS_PAIR: () => p3, MASS_SCALED: () => m3, MIN_PRESS: () => me2, PARTS_GAIN_MAX: () => 2, PART_FIELDS: () => v2, PART_KINDS: () => h3, PRESS_IN_DAMP: () => pe2, PRESS_IN_HZ: () => 14, REACT_GAP: () => 2, REACT_HOLD_AFTER: () => Ae, REACT_IN: () => Y2, REACT_MANY_FROM: () => 6, REACT_OUT: () => X2, REACT_POKE_FROM: () => 3, REACT_POOL_MAX: () => 64, REACT_SEED: () => Ie, SoftRig: () => Re, TAKE: () => he3, TWITCH_BOTH: () => x2, TWITCH_FIRST: () => 2, TWITCH_FIRST_SPREAD: () => 4, TWITCH_LAG: () => S2, TWITCH_LAG_SPREAD: () => C2, TWITCH_PUSH: () => b2, Twitches: () => B2, capAlong: () => q2, cheekField: () => P2, dentNorm: () => Ee, dragCap: () => be, fieldOf: () => L2, foldCap: () => Se, latticeBox: () => R2, lobeAt: () => F2, maskAt: () => ce2, massField: () => I2, meshSlope: () => xe, moveVertices: () => Be, partsGain: () => he2, pullSlopes: () => Te, pulseUnit: () => z3, reactionDraw: () => Fe, reactionExpression: () => J2, reactionGoesOn: () => Ne, reactionIds: () => je, reactionOn: () => Z2, reactionPick: () => Pe, reactionRun: () => Me, readParts: () => O2, seeded: () => H2, sharedAt: () => A2, softRandom: () => V2, spineField: () => M2, stepReaction: () => ke, stepReactions: () => Le, vertexData: () => ze, withinBudget: () => ue2 });
      a3 = { feather: [0.35, 0, 2], bend: [1, 0.05, 1], hz: [5, 0.5, 20], damp: [0.5, 0, 2], drive: [4, 0, 20], max_angle: [12, 0, 45], hang: [0, 0, 1], twitch: [7, 0, 30] };
      o3 = [5, 10];
      s3 = [1, 120];
      c3 = { core: [0.4, 0.05, 0.95], hz: [5, 0.5, 20], damp: [0.3, 0.05, 2], inward: [0.4, 0, 1], press: [0.45, 0, 1], squish: [0.5, 0, 1] };
      l3 = 0.16;
      u3 = { hz: [2, 0.5, 6], damp: [0.3, 0.05, 1.5], swing: [0.12, 0, 0.5], squash: [0.15, 0, 0.5], drive: [0.5, 0, 3], side: [1, 0, 1.5], lag: [0.05, 0, 0.3] };
      d2 = [1.2, 0.9, 0.9];
      f3 = [0.2, 3];
      p3 = { hz: [0.92, 0.7, 1], gain: [0.9, 0.5, 1] };
      m3 = { head: 1 / 50, breath: 1 / 50, talk: 1 / 2 };
      h3 = [`ear`, `cheek`, `mass`];
      g2 = [`kind`, `id`, `needs`, `cuts`, `pins`, `mask`, `avoid`];
      _2 = { ear: /* @__PURE__ */ new Set([...g2, `spine`, `width`, `twitch_every`, ...Object.keys(a3)]), cheek: /* @__PURE__ */ new Set([...g2, `center`, `radius`, `reach`, ...Object.keys(c3)]), mass: /* @__PURE__ */ new Set([...g2, `lobes`, `band`, `pair`, `head`, `breath`, `talk`, `max`, ...Object.keys(u3)]) };
      v2 = /* @__PURE__ */ new Set([..._2.ear, ..._2.cheek, ..._2.mass]);
      y2 = /^[A-Za-z][A-Za-z0-9_]{0,63}$/;
      b2 = 0.07;
      x2 = 0.35;
      S2 = 0.06;
      C2 = 0.03;
      w = 4;
      ee = 1e-5;
      te2 = 1e-4;
      T = (e7) => typeof e7 == `number` && Number.isFinite(e7);
      E2 = (e7, t6, n5) => Math.min(n5, Math.max(t6, e7));
      D2 = (e7) => Array.isArray(e7) && e7.length === 2 && T(e7[0]) && T(e7[1]);
      ne2 = /^[A-Za-z0-9+/]*={0,2}$/;
      k2 = (e7, t6, n5) => {
        if (!(t6 > e7)) return n5 < e7 ? 0 : 1;
        let r5 = Math.min(1, Math.max(0, (n5 - e7) / (t6 - e7)));
        return r5 * r5 * (3 - 2 * r5);
      };
      j2 = (e7) => e7.pins.reduce((e8, t6) => e8 + t6.line.length - 1, 0);
      le2 = (e7) => !e7.cuts.length && !e7.pins.length && !e7.mask;
      B2 = class {
        next;
        pending = [];
        random;
        constructor(e7, t6) {
          this.random = e7, this.next = t6 + 2 + this.random() * 4;
        }
        frame(e7, t6, n5) {
          if (n5 <= 0 && (this.pending = []), t6 < this.next) return;
          let r5 = e7.filter((e8) => e8.def.twitch > 0);
          if (n5 > 0 && r5.length) {
            let e8 = this.random() < x2, i8 = Math.floor(this.random() * r5.length);
            r5.forEach((r6, a8) => {
              if (!e8 && a8 !== i8) return;
              let o7 = r6.def.twitch * (0.8 + 0.4 * this.random()) * n5, s8 = t6 + (e8 && a8 !== i8 ? S2 + C2 * this.random() : 0);
              this.pending.push({ t: s8, R: r6, deg: o7 });
            });
          }
          let i7 = (r5[0] ?? e7[0])?.def.twitch_every ?? o3;
          this.next = t6 + i7[0] + this.random() * (i7[1] - i7[0]);
        }
        force(e7, t6) {
          if (this.pending.length) {
            for (let n6 of this.pending) n6.R === e7 && n6.t <= t6.time && (e7.pulses.push({ t0: n6.t, k: e7.out * e7.unit * (n6.deg * Math.PI) / 180 }), n6.t = 1 / 0);
            e7.pulses.length > w && e7.pulses.splice(0, e7.pulses.length - w);
          }
          let n5 = 0;
          for (let r5 of e7.pulses) {
            let e8 = t6.time - r5.t0;
            e8 > 0 && e8 < 0.07 && (n5 += r5.k * Math.sin(Math.PI * e8 / b2) ** 2);
          }
          return e7.pulses.length && t6.time - e7.pulses[0].t0 > 0.07 && (e7.pulses = e7.pulses.filter((e8) => t6.time - e8.t0 <= b2)), n5;
        }
        settle() {
          this.pending.length && (this.pending = this.pending.filter((e7) => e7.t !== 1 / 0));
        }
      };
      U2 = (e7, t6) => t6 * Math.tanh(e7 / t6);
      W2 = 1e-4;
      G2 = 1e-3;
      fe2 = 0.85;
      pe2 = 0.9;
      me2 = 0.09;
      he3 = 0.15;
      ge2 = 0.4;
      _e2 = 0.9;
      K2 = 0.65;
      ve2 = 0.95;
      ye2 = () => ({ on: false, at: [0, 0], drag: [0, 0], moved: false, t0: -1 / 0, up: -1 / 0, cancel: false, last: -1 / 0 });
      Se = (e7) => e7 > 0 ? K2 / e7 : 1 / 0;
      Ce = Float64Array.from({ length: 32 }, (e7, t6) => Math.cos(2 * Math.PI * t6 / 32));
      we = Float64Array.from({ length: 32 }, (e7, t6) => Math.sin(2 * Math.PI * t6 / 32));
      De = /* @__PURE__ */ new Set([`shy`, `\u5BB3\u7F9E`, `\u7167\u308C`]);
      Oe = (e7) => typeof e7 == `string` && De.has(e7.trim().toLowerCase());
      Y2 = 0.12;
      X2 = 0.2;
      Ae = 0.8;
      Ie = 1374496513;
      Re = class {
        runs;
        turns;
        shifts;
        hasCheeks;
        twitches;
        constructor(e7, t6, n5, r5 = V2(), i7, a8 = t6) {
          this.twitches = new B2(r5, n5), this.runs = e7.map((e8, n6) => {
            let r6 = i7?.[n6] ?? L2(e8), o7 = { p: [0, 0], v: [0, 0], a: [0, 0], started: false };
            if (e8.kind === `ear`) {
              let n7 = { kind: `ear`, id: e8.id, def: e8, field: r6, motion: `turn` }, i8 = e8.spine, a9 = i8[0], s9 = i8[i8.length - 1], c9 = Math.hypot(s9[0] - a9[0], s9[1] - a9[1]) || 1, l8 = [(s9[0] - a9[0]) / c9, (s9[1] - a9[1]) / c9], u9 = Math.sign(-l8[1] * (s9[0] - t6)) || 1;
              return { kind: `ear`, part: n7, def: e8, root: [a9[0], a9[1]], ax: l8, reach: c9, out: u9, theta: 0, omega: 0, ...o7, pulses: [], unit: z3(e8.hz, e8.damp) };
            }
            let s8 = { kind: e8.kind, id: e8.id, def: e8, field: r6, motion: `shift` }, c8 = e8.kind === `mass` ? e8.lobes.length : 1, l7 = e8.kind === `mass` ? [e8.lobes.reduce((e9, t7) => e9 + t7.center[0], 0) / c8, e8.lobes.reduce((e9, t7) => e9 + t7.center[1], 0) / c8] : [e8.center[0], e8.center[1]], u8 = e8.kind === `cheek` ? [Math.sign(a8 - e8.center[0]), 0] : [0, 0];
            return { kind: e8.kind, part: s8, def: e8, anchor: l7, lobes: c8, x: /* @__PURE__ */ new Float64Array(4), u: /* @__PURE__ */ new Float64Array(4), shown: /* @__PURE__ */ new Float64Array(4), mouth: 0, ...o7, hold: ye2(), press: 0, pv: 0, pressAt: [l7[0], l7[1]], dir: u8, cap: 1 / 0, caps: null, dentNorm: 1 };
          }), this.turns = this.runs.filter((e8) => e8.kind === `ear`), this.shifts = this.runs.filter((e8) => e8.kind !== `ear`), this.hasCheeks = this.shifts.some((e8) => e8.kind === `cheek`);
        }
        frame(e7, t6) {
          this.turns.length && this.twitches.frame(this.turns, e7, t6);
        }
        follow(e7, t6, n5, r5) {
          let i7 = 1 / Math.max(r5, 1e-4);
          e7.started ||= (e7.p = [t6, n5], e7.v = [0, 0], e7.a = [0, 0], true);
          let a8 = Math.min(1, r5 * 25), o7 = e7.v[0] + ((t6 - e7.p[0]) * i7 - e7.v[0]) * a8, s8 = e7.v[1] + ((n5 - e7.p[1]) * i7 - e7.v[1]) * a8;
          e7.a[0] += ((o7 - e7.v[0]) * i7 - e7.a[0]) * a8, e7.a[1] += ((s8 - e7.v[1]) * i7 - e7.a[1]) * a8, e7.p = [t6, n5], e7.v = [o7, s8];
        }
        step(e7, t6) {
          if (!(t6.gain > 0) || !Number.isFinite(t6.root[0]) || !Number.isFinite(t6.root[1])) {
            this.rest(e7);
            return;
          }
          let n5 = e7.def, r5 = t6.dt;
          if (!(r5 > 0)) return;
          this.follow(e7, t6.root[0], t6.root[1], r5);
          let i7 = 2 * Math.PI * n5.hz, a8 = n5.damp, o7 = -Math.min(1, n5.hang * t6.gain) * t6.roll, s8 = de2(e7, t6), c8 = this.twitches.force(e7, t6), l7 = Q2(i7, a8, r5), u8 = r5 / l7;
          for (let t7 = 0; t7 < l7; t7++) {
            let t8 = -i7 * i7 * (e7.theta - o7) - 2 * a8 * i7 * e7.omega + s8 + c8;
            e7.omega += t8 * u8, e7.theta += e7.omega * u8;
          }
          let d6 = n5.max_angle * Math.PI / 180;
          e7.theta > d6 + o7 && (e7.theta = d6 + o7, e7.omega = Math.min(0, e7.omega)), e7.theta < -d6 + o7 && (e7.theta = -d6 + o7, e7.omega = Math.max(0, e7.omega)), !Number.isFinite(e7.theta) || !Number.isFinite(e7.omega) || !Number.isFinite(e7.a[0] + e7.a[1] + e7.v[0] + e7.v[1]) ? this.rest(e7) : Math.abs(o7) < ee && Math.abs(e7.theta) < ee && Math.abs(e7.omega) < te2 && !e7.pulses.length && (e7.theta = 0, e7.omega = 0);
        }
        stepShift(e7, t6) {
          if (!(t6.gain > 0)) {
            this.restShift(e7);
            return;
          }
          let n5 = t6.dt, [r5, i7] = t6.root;
          if (!(n5 > 0) || !Number.isFinite(r5) || !Number.isFinite(i7)) return;
          let a8 = e7.def;
          if (a8.kind === `cheek`) {
            e7.hold.on && t6.time - e7.hold.last > 10 && this.touchUp(t6.time, true);
            let r6 = e7.hold, i8 = r6.on || t6.time - r6.t0 < 0.09 && r6.up >= r6.t0 && !r6.cancel, o7 = i8 && !r6.moved ? 1 : 0;
            if (!i8 && e7.x.every((e8) => e8 === 0) && e7.u.every((e8) => e8 === 0) && e7.press === 0 && e7.pv === 0) {
              this.show(e7, t6.gain);
              return;
            }
            let s8 = r6.on && r6.moved ? q2(e7, r6.drag[0], r6.drag[1]) : e7.cap, c8 = Math.min(t6.gain * a8.reach, s8), l7 = e7.dir, [u8, d6] = r6.on && r6.moved ? be(r6.drag[0], r6.drag[1], l7, c8, a8.inward) : [0, 0], f7 = u8 + o7 * a8.squish * Math.min(t6.gain * a8.reach, e7.cap) * l7[0], p7 = d6 + o7 * a8.squish * Math.min(t6.gain * a8.reach, e7.cap) * l7[1];
            this.spring(e7, 0, 2 * Math.PI * (i8 ? 9 : a8.hz), i8 ? fe2 : a8.damp, 0, 0, f7, p7, n5);
            let m8 = 2 * Math.PI * (o7 ? 14 : a8.hz * 1.3), h7 = o7 ? pe2 : a8.damp, g7 = Q2(m8, h7, n5), _6 = n5 / g7;
            for (let t7 = 0; t7 < g7; t7++) e7.pv += (-m8 * m8 * (e7.press - o7) - 2 * h7 * m8 * e7.pv) * _6, e7.press += e7.pv * _6;
            !i8 && e7.x.every((e8) => Math.abs(e8) < W2) && e7.u.every((e8) => Math.abs(e8) < G2) && Math.abs(e7.press) < 1e-5 && Math.abs(e7.pv) < 1e-4 && (e7.x.fill(0), e7.u.fill(0), e7.press = 0, e7.pv = 0);
          } else {
            let o7 = Number.isFinite(t6.mouth) ? Math.min(1, Math.max(0, t6.mouth)) : 0;
            e7.started || (e7.mouth = o7), this.follow(e7, r5, i7, n5);
            let s8 = t6.gain, c8 = 2 * Math.PI * a8.hz, l7 = c8 * c8, u8 = 0.5 * a8.max, d6 = 1 / Math.max(n5, 1e-4), f7 = Math.max(0, o7 - e7.mouth) * d6;
            e7.mouth = o7;
            let p7 = s8 * (-a8.drive * a8.side * e7.a[0] - l7 * U2(a8.lag * e7.v[0], u8)), m8 = s8 * (-a8.drive * e7.a[1] - l7 * U2(a8.lag * e7.v[1], u8) + a8.talk * f7), h7 = -s8 * a8.breath * (Number.isFinite(t6.breath) ? t6.breath : 0);
            this.spring(e7, 0, c8, a8.damp, p7, m8, 0, h7, n5), e7.lobes > 1 && this.spring(e7, 1, c8 * a8.pair.hz, a8.damp, p7, m8, 0, h7, n5), h7 === 0 && e7.x.every((e8) => Math.abs(e8) < W2) && e7.u.every((e8) => Math.abs(e8) < G2) && (e7.x.fill(0), e7.u.fill(0));
          }
          !e7.x.every(Number.isFinite) || !e7.u.every(Number.isFinite) || !Number.isFinite(e7.a[0] + e7.a[1] + e7.v[0] + e7.v[1] + e7.press + e7.pv) ? this.restShift(e7) : this.show(e7, t6.gain);
        }
        spring(e7, t6, n5, r5, i7, a8, o7, s8, c8) {
          let l7 = Q2(n5, r5, c8), u8 = c8 / l7, d6 = e7.x, f7 = e7.u, p7 = 2 * t6, m8 = n5 * n5, h7 = 2 * r5 * n5;
          for (let e8 = 0; e8 < l7; e8++) f7[p7] += (-m8 * (d6[p7] - o7) - h7 * f7[p7] + i7) * u8, f7[p7 + 1] += (-m8 * (d6[p7 + 1] - s8) - h7 * f7[p7 + 1] + a8) * u8, d6[p7] += f7[p7] * u8, d6[p7 + 1] += f7[p7 + 1] * u8;
        }
        show(e7, t6 = 1) {
          let n5 = e7.x, r5 = e7.shown, i7 = e7.def;
          if (i7.kind === `mass`) r5[0] = U2(n5[0], i7.max), r5[1] = U2(n5[1], i7.max), e7.lobes > 1 && (r5[2] = U2(i7.pair.gain * n5[2], i7.max), r5[3] = U2(i7.pair.gain * n5[3], i7.max));
          else {
            let a8 = q2(e7, n5[0], n5[1]), o7 = Math.sqrt(n5[0] * n5[0] + n5[1] * n5[1]), s8 = o7 > a8 ? a8 / o7 : 1;
            r5[0] = n5[0] * s8, r5[1] = n5[1] * s8, r5[3] = 0;
            let c8 = Math.max(0, ve2 - (a8 < 1 / 0 ? K2 * o7 * s8 / a8 : 0)) / Math.max(1e-6, e7.dentNorm), l7 = Math.min(_e2, c8);
            r5[2] = e7.press === 0 ? 0 : Math.max(-l7, Math.min(l7, e7.press * i7.press * t6));
          }
        }
        settle() {
          this.twitches.settle();
        }
        get still() {
          return this.turns.every((e7) => e7.theta === 0) && this.shifts.every((e7) => e7.shown.every((e8) => e8 === 0));
        }
        get held() {
          return this.shifts.find((e7) => e7.hold.on) ?? null;
        }
        touchT = { down: -1 / 0, up: -1 / 0, cancel: false };
        touchDown(e7, t6, n5, r5) {
          this.held && this.touchUp(r5, true), e7.hold = { on: true, at: [t6[0], t6[1]], drag: [0, 0], moved: false, t0: r5, up: -1 / 0, cancel: false, last: r5 }, e7.pressAt = [n5[0], n5[1]], e7.dentNorm = 1, this.touchT = { down: r5, up: -1 / 0, cancel: false };
        }
        touchMove(e7, t6, n5 = this.held?.hold.last ?? 0) {
          let r5 = this.held;
          r5 && Number.isFinite(e7) && Number.isFinite(t6) && (r5.hold.drag = [e7, t6], r5.hold.last = n5, !r5.hold.moved && Math.hypot(e7, t6) > 4 && (r5.hold.moved = true));
        }
        touchUp(e7, t6 = false) {
          let n5 = this.held;
          n5 && (n5.hold.on = false, n5.hold.up = e7, n5.hold.cancel = t6, this.touchT = { ...this.touchT, up: e7, cancel: t6 });
        }
        rest(e7) {
          e7.theta = 0, e7.omega = 0, e7.started = false, e7.pulses = [];
        }
        restShift(e7) {
          e7.x.fill(0), e7.u.fill(0), e7.shown.fill(0), e7.started = false, e7.mouth = 0, e7.press = 0, e7.pv = 0, e7.hold.on && (this.touchT = { ...this.touchT, up: -1 / 0, cancel: true }), e7.hold = ye2();
        }
        reset() {
          for (let e7 of this.turns) this.rest(e7);
          for (let e7 of this.shifts) this.restShift(e7);
          this.twitches.pending = [], this.touchT = { down: -1 / 0, up: -1 / 0, cancel: false };
        }
        carry(e7, t6 = e7.touchT.down, n5 = 1) {
          let r5 = new Map(e7.runs.map((e8) => [e8.part.id, e8]));
          for (let e8 of this.runs) {
            let t7 = r5.get(e8.part.id);
            t7 && t7.kind === e8.kind && (e8.kind === `ear` && t7.kind === `ear` ? (Object.assign(e8, { theta: t7.theta, omega: t7.omega, pulses: t7.pulses.map((e9) => ({ ...e9 })) }), t7.root[0] === e8.root[0] && t7.root[1] === e8.root[1] && Object.assign(e8, { p: [...t7.p], v: [...t7.v], a: [...t7.a], started: t7.started })) : e8.kind !== `ear` && t7.kind !== `ear` && e8.lobes === t7.lobes && (e8.x.set(t7.x), e8.u.set(t7.u), e8.mouth = t7.mouth, e8.press = t7.press, e8.pv = t7.pv, e8.pressAt = [...t7.pressAt], e8.dentNorm = t7.dentNorm, this.show(e8, n5), t7.anchor[0] === e8.anchor[0] && t7.anchor[1] === e8.anchor[1] && Object.assign(e8, { p: [...t7.p], v: [...t7.v], a: [...t7.a], started: t7.started })));
          }
          this.twitches.next = e7.twitches.next, this.touchT = e7.held ? { down: e7.touchT.down, up: t6, cancel: false } : { ...e7.touchT };
          let i7 = new Map(this.turns.map((e8) => [e8.part.id, e8]));
          this.twitches.pending = e7.twitches.pending.flatMap((e8) => {
            let t7 = i7.get(e8.R.part.id);
            return t7 && e8.t !== 1 / 0 ? [{ ...e8, R: t7 }] : [];
          });
        }
      };
      $2 = [0, 0];
    }
  });

  // node_modules/@livliv-dev/player/dist/chunks/brand-pEfE-Hp7.js
  function B3(e7) {
    let [t6, n5 = ``] = e7.split(`?`), r5 = t6.endsWith(`.json`) ? t6 : (t6.endsWith(`/`) ? t6 : t6 + `/`) + `model.json`;
    return { file: r5, base: r5.slice(0, r5.lastIndexOf(`/`) + 1), query: n5 };
  }
  function V3(e7, t6) {
    let { base: n5, query: r5 } = B3(e7);
    return n5 + `textures.bin?v=${t6}${r5 ? `&${r5}` : ``}`;
  }
  async function H3(e7, t6) {
    try {
      let n5 = await fetch(e7, { signal: t6 });
      if (!n5.ok) return null;
      let r5 = await n5.arrayBuffer(), i7 = new DataView(r5).getUint32(0, true), a8 = JSON.parse(new TextDecoder().decode(new Uint8Array(r5, 4, i7)));
      return new Map(Object.entries(a8).filter((e8) => Array.isArray(e8[1])).map(([e8, [t7, n6]]) => [e8, new Blob([new Uint8Array(r5, 4 + i7 + t7, n6)], { type: e8.endsWith(`.png`) ? `image/png` : `image/webp` })]));
    } catch (e8) {
      if (t6?.aborted) throw e8;
      return null;
    }
  }
  function U3(e7) {
    let t6 = URL.createObjectURL(e7);
    return G3(t6).finally(() => URL.revokeObjectURL(t6));
  }
  async function W3(e7, t6) {
    let n5;
    try {
      let r5 = await fetch(e7, { signal: t6 });
      if (!r5.ok) throw Error();
      n5 = await r5.blob();
    } catch (n6) {
      throw t6.aborted ? n6 : Error(`image ` + e7);
    }
    return U3(n5);
  }
  function G3(e7) {
    return new Promise((t6, n5) => {
      let r5 = new Image();
      r5.crossOrigin = `anonymous`, r5.onload = () => t6(r5), r5.onerror = () => n5(/* @__PURE__ */ Error(`image ` + e7)), r5.src = e7;
    });
  }
  function ee2(e7, t6, n5, r5) {
    if (t6 || !(r5 > 0)) return K3;
    let i7 = (e8) => e8 != null && e8 > 0 ? Math.min(1.5, e8) : 0, a8 = i7(e7.relief), o7 = i7(e7.fullBodyWave);
    return { lash: i7(e7.lashBounce), shading: i7(e7.shading), shadow: i7(e7.bangsShadow), relief: n5 ? 0 : a8, twist: a8, hem: o7, waist: o7, hairWave: i7(e7.hairWave), talk: i7(e7.talkCoupling), jelly: i7(e7.eyeJelly), shine: +((e7.eyeShine ?? 0) > 0) };
  }
  function re3(e7) {
    let t6 = (e8) => [{ ...e8[0] }, { ...e8[1] }];
    return { frontL: t6(e7.frontL), frontR: t6(e7.frontR), sideL: t6(e7.sideL), sideR: t6(e7.sideR), backL: t6(e7.backL), backR: t6(e7.backR) };
  }
  function ie3(e7) {
    for (let t6 of [e7.frontL, e7.frontR, e7.sideL, e7.sideR, e7.backL, e7.backR]) Object.assign(t6[0], q3()), Object.assign(t6[1], q3());
  }
  function X3(e7, t6, n5, r5, i7, a8, o7, s8, c8, l7, u8, d6, f7, p7, m8, h7, g7) {
    let [_6, v6] = e7, y6 = -n5 * (_6.x - p7 - m8) - r5 * _6.vx - c8 * i7 * n5 * s8.vx * h7, b6 = -n5 * _6.y - r5 * _6.vy - l7 * i7 * n5 * s8.vy * h7;
    if (f7) {
      let e8 = f7 * h7;
      y6 -= u8 * e8, b6 -= d6 * e8;
    }
    _6.vx += y6 * t6, _6.vy += b6 * t6, _6.x += _6.vx * t6, _6.y += _6.vy * t6;
    let x6 = -a8 * (v6.x - _6.x * s8.tipX) - o7 * v6.vx, S6 = -a8 * (v6.y - _6.y * s8.tipY) - o7 * v6.vy;
    v6.vx += x6 * t6, v6.vy += S6 * t6, v6.x += v6.vx * t6, v6.y += v6.vy * t6;
    for (let e8 of [_6, v6]) e8.x = Math.max(-g7, Math.min(g7, e8.x)), e8.y = Math.max(-g7 * 0.6, Math.min(g7 * 0.6, e8.y));
  }
  function ae3(e7, t6, n5, r5, i7, a8, o7, s8, c8, l7, u8, d6, f7, p7, m8, h7 = false) {
    if (!(u8 > 0)) {
      ie3(e7);
      return;
    }
    let g7 = l7 * (i7.hairFront ?? i7.hair) * u8, _6 = l7 * (i7.hairBack ?? i7.hair) * u8, v6 = c8, y6 = h7 ? c8 * 1.35 : c8, b6 = h7 ? 1.25 : 1, [x6, S6, C6, w6, T6] = a8.front, [E5, D6, O6, k6, A6] = a8.back, [j6, M6, N6, P5, F5] = a8.side ?? a8.back, I4 = o7 ? o7[0] : 0, L4 = o7 ? o7[1] : 0, R5 = o7 ? o7[2] ?? o7[0] : 0, z6 = r5.angleX / 30 * 0.14 * c8, B5 = Math.max(0, z6) - Math.max(0, -z6) * 0.25, V5 = Math.max(0, -z6) - Math.max(0, z6) * 0.25;
    X3(e7.frontL, t6, x6 * 0.78, S6 * 0.8, C6 * 1.12, w6 * 0.72, T6 * 0.78, J3, d6, f7, p7, m8, I4 * 1.15, Math.sin(n5 * 2.35 + 0.9) * 0.85 * g7 * s8 - B5 * 0.22 * g7, -r5.angleZ * 0.22 * g7, g7, c8), X3(e7.frontR, t6, x6 * 0.68, S6 * 0.74, C6 * 1.2, w6 * 0.64, T6 * 0.72, J3, d6, f7, p7, m8, I4 * 1.22, Math.sin(n5 * 2.7 + 2.55) * 0.92 * g7 * s8 + V5 * 0.22 * g7, -r5.angleZ * 0.25 * g7, g7, c8), X3(e7.sideL, t6, j6 * 0.86, M6 * 0.82, N6 * 1.18, P5 * 0.78, F5 * 0.8, J3, d6, f7, p7, m8, R5 * 1.2, (Math.sin(n5 * 1.65 + 0.4) + 0.3 * Math.sin(n5 * 3.1 + 1.2)) * 1.35 * g7 * s8 - B5 * 0.45 * g7, -r5.angleZ * 0.3 * g7, g7, v6), X3(e7.sideR, t6, j6 * 0.74, M6 * 0.74, N6 * 1.28, P5 * 0.68, F5 * 0.72, J3, d6, f7, p7, m8, R5 * 1.3, (Math.sin(n5 * 1.88 + 2.75) + 0.3 * Math.sin(n5 * 3.45 + 3.6)) * 1.48 * g7 * s8 + V5 * 0.45 * g7, -r5.angleZ * 0.34 * g7, g7, v6), X3(e7.backL, t6, E5 * 0.88, D6 * 0.82, O6 * 1.18 * b6, k6 * 0.78, A6 * 0.78, J3, d6, f7, p7, m8, L4 * 1.2 * b6, (Math.sin(n5 * 1.18 + 0.3) + 0.35 * Math.sin(n5 * 2.3 + 1.6)) * 1.9 * b6 * _6 * s8 - B5 * 0.5 * b6 * _6, -r5.angleZ * 0.28 * b6 * _6, _6, y6), X3(e7.backR, t6, E5 * 0.76, D6 * 0.74, O6 * 1.28 * b6, k6 * 0.68, A6 * 0.7, J3, d6, f7, p7, m8, L4 * 1.3 * b6, (Math.sin(n5 * 1.35 + 2.75) + 0.35 * Math.sin(n5 * 2.6 + 4.2)) * 2.05 * b6 * _6 * s8 + V5 * 0.5 * b6 * _6, -r5.angleZ * 0.32 * b6 * _6, _6, y6);
  }
  function Z3(e7, t6, n5, r5, i7, a8, o7, s8, c8, l7) {
    let u8 = Math.min(1.4, r5), d6 = n(-0.68, 0.68, t6), f7 = Math.min(1, (0.28 + 0.72 * n(0.1, 0.78, Math.abs(t6))) * Math.min(1, u8)), p7 = Math.min(1, (0.45 + 0.55 * n(0.15, 0.85, Math.abs(t6))) * Math.min(1, u8)), m8 = Math.min(1, (0.38 + 0.62 * n(0.12, 0.82, Math.abs(t6))) * Math.min(1, u8)), h7 = e7.frontL[0].x * (1 - d6) + e7.frontR[0].x * d6, g7 = e7.frontL[0].y * (1 - d6) + e7.frontR[0].y * d6, _6 = e7.frontL[1].x * (1 - d6) + e7.frontR[1].x * d6, v6 = e7.frontL[1].y * (1 - d6) + e7.frontR[1].y * d6, y6 = o7[0].x * (1 - f7) + h7 * f7, b6 = o7[0].y * (1 - f7) + g7 * f7, x6 = o7[1].x * (1 - f7) + _6 * f7, S6 = o7[1].y * (1 - f7) + v6 * f7;
    x6 += Math.sin(n5 * 2.55 + t6 * 4.2) * (1.7 + 0.14 * Math.abs(x6)) * i7 * u8;
    let C6 = e7.sideL[0].x * (1 - d6) + e7.sideR[0].x * d6, w6 = e7.sideL[0].y * (1 - d6) + e7.sideR[0].y * d6, T6 = e7.sideL[1].x * (1 - d6) + e7.sideR[1].x * d6, E5 = e7.sideL[1].y * (1 - d6) + e7.sideR[1].y * d6, D6 = s8 ? s8[0] : c8[0], O6 = s8 ? s8[1] : c8[1], k6 = D6.x * (1 - p7) + C6 * p7, j6 = D6.y * (1 - p7) + w6 * p7, M6 = O6.x * (1 - p7) + T6 * p7 + Math.sin(n5 * 2.1 + t6 * 3.1) * (1.6 * i7 * u8), N6 = O6.y * (1 - p7) + E5 * p7, P5 = e7.backL[0].x * (1 - d6) + e7.backR[0].x * d6, F5 = e7.backL[0].y * (1 - d6) + e7.backR[0].y * d6, I4 = e7.backL[1].x * (1 - d6) + e7.backR[1].x * d6, L4 = e7.backL[1].y * (1 - d6) + e7.backR[1].y * d6, R5 = c8[0].x * (1 - m8) + P5 * m8, z6 = c8[0].y * (1 - m8) + F5 * m8, B5 = c8[1].x * (1 - m8) + I4 * m8 + Math.sin(n5 * 1.55 + t6 * 2.6) * (2.3 * a8 * u8), V5 = c8[1].y * (1 - m8) + L4 * m8;
    l7[0] = y6, l7[1] = b6, l7[2] = x6, l7[3] = S6, l7[4] = k6, l7[5] = j6, l7[6] = M6, l7[7] = N6, l7[8] = R5, l7[9] = z6, l7[10] = B5, l7[11] = V5;
  }
  function oe3(e7, t6, n5, r5 = 0) {
    if (!(n5 > 0) || Math.abs(e7) > 1.18 || t6 < -0.78 || t6 > 1.08) return 0;
    let i7 = e7 / 0.23, a8 = (t6 - 0.16) / 0.27, o7 = 0.155 * Math.exp(-(i7 * i7 + a8 * a8)), s8 = e7 / 0.34, c8 = (t6 - 0.56) / 0.26, l7 = 0.082 * Math.exp(-(s8 * s8 + c8 * c8)), u8 = (Math.abs(e7) - 0.52) / 0.34, d6 = (t6 - 0.28) / 0.3, f7 = 0.068 * Math.exp(-(u8 * u8 + d6 * d6)), p7 = e7 / 0.64, m8 = (t6 + 0.26) / 0.18, h7 = 0.036 * Math.exp(-(p7 * p7 + m8 * m8)), g7 = 0;
    if (Math.abs(r5) > 0.03 && e7 * r5 > 0) {
      let n6 = (Math.abs(e7) - 0.52) / 0.2, i8 = (t6 - 0.02) / 0.2;
      g7 = 0.075 * Math.min(1, Math.abs(r5) / 0.35) * Math.exp(-(n6 * n6 + i8 * i8));
    }
    return (o7 + l7 + f7 + h7 + g7) * n5;
  }
  function se3(e7, t6) {
    if (!(t6 > 0)) return 0;
    let n5 = Math.min(1.1, Math.abs(e7));
    return (0.058 * Math.exp(-(n5 * n5) / 0.2304) - 0.014 * n(0.45, 0.9, n5)) * t6;
  }
  function ce3(e7, t6, n5, r5, i7) {
    return !(t6 > 0) || n5 === 0 || !(i7 > 0) ? 0 : -n5 * e7 * 0.036 * r5 * t6 ** 1.35 * i7;
  }
  function le3(e7, t6, n5, r5, i7, a8, o7) {
    if (!(t6 > 0) || n5 === 0 || !(a8 > 0)) {
      o7[0] = 0, o7[1] = 0;
      return;
    }
    let s8 = t6 ** 1.12, c8 = t6 ** 1.35, l7 = Math.abs(e7), u8 = e7 * n5 > 0 ? -0.145 * Math.abs(n5) * a8 : 0.042 * Math.abs(n5) * a8, d6 = n5 * r5 * (0.26 * (1 - 0.14 * l7 * l7) * s8) + e7 * r5 * u8 * s8, f7 = -n5 * e7 * 0.048 * i7 * c8 * a8;
    o7[0] = d6, o7[1] = f7;
  }
  function ue3(e7, t6, n5, r5, i7, a8, o7, s8) {
    let c8 = o7 * s8;
    if (!(c8 > 0)) {
      e7.L = Y3(), e7.R = Y3();
      return;
    }
    let l7 = Math.max(40, r5), u8 = Math.max(-2.8, Math.min(2.8, i7 / l7)), d6 = Math.max(-2.8, Math.min(2.8, a8 / l7));
    for (let r6 of [`L`, `R`]) {
      let i8 = e7[r6], a9 = r6 === `L` ? n5.eyeLOpen : n5.eyeROpen;
      if (!i8.started) {
        i8.gx = n5.eyeBallX, i8.gy = n5.eyeBallY, i8.open = a9, i8.started = true;
        continue;
      }
      let o8 = Math.max(-1.5, Math.min(1.5, n5.eyeBallX - i8.gx)), s9 = Math.max(-1.5, Math.min(1.5, n5.eyeBallY - i8.gy)), f7 = Math.max(-1, Math.min(1, a9 - i8.open));
      i8.gx = n5.eyeBallX, i8.gy = n5.eyeBallY, i8.open = a9;
      let p7 = a9 > 0.25 && f7 > 0 ? f7 : 0, m8 = Math.hypot(o8, s9);
      i8.ivx += (-o8 * 0.3 * l7 - u8 * 0.68 * l7 * t6) * c8, i8.ivy += (s9 * 0.25 * l7 - d6 * 0.68 * l7 * t6) * c8, i8.ivx += (-260 * i8.ix - 11 * i8.ivx) * t6, i8.ivy += (-260 * i8.iy - 11 * i8.ivy) * t6, i8.ix += i8.ivx * t6, i8.iy += i8.ivy * t6;
      let h7 = 0.032 * l7 * c8;
      i8.ix = Math.max(-h7, Math.min(h7, i8.ix)), i8.iy = Math.max(-h7, Math.min(h7, i8.iy)), i8.vsq += (p7 * 2.35 - m8 * 0.45 - d6 * 0.22 * t6) * c8, i8.vsq += (-295 * i8.sq - 10.2 * i8.vsq) * t6, i8.sq = Math.max(-0.1, Math.min(0.115, i8.sq + i8.vsq * t6));
      let g7 = 7.4, _6 = r6 === `L` ? 1 : -1;
      i8.svx += (-o8 * 0.46 * l7 - p7 * 0.06 * l7 * _6 - u8 * 1.05 * l7 * t6) * c8, i8.svy += (s9 * 0.4 * l7 - p7 * 0.24 * l7 - d6 * 1.05 * l7 * t6) * c8, i8.svx += (-185 * i8.sx - g7 * i8.svx) * t6, i8.svy += (-185 * i8.sy - g7 * i8.svy) * t6, i8.sx += i8.svx * t6, i8.sy += i8.svy * t6;
      let v6 = 0.036 * l7 * c8;
      i8.sx = Math.max(-v6, Math.min(v6, i8.sx)), i8.sy = Math.max(-v6, Math.min(v6, i8.sy)), i8.vsp += (p7 * 2.8 + m8 * 1.2) * c8, i8.vsp += (-240 * i8.sp - 9.8 * i8.vsp) * t6, i8.sp = Math.max(-0.1, Math.min(0.16, i8.sp + i8.vsp * t6)), i8.vlo += a9 > 0.45 && f7 > 0 ? f7 * 1.25 * c8 : 0, i8.vlo += (-250 * i8.lo - 13 * i8.vlo) * t6, i8.lo = Math.max(-0.02, Math.min(0.06, i8.lo + i8.vlo * t6));
    }
  }
  function de3(e7, t6, n5, r5, i7) {
    let a8 = Math.min(1.5, i7 * r5);
    if (!(a8 > 0)) return { eyeHappySquint: 0, browSpeechLift: 0, irisEmotionScale: 1, cheekLiftPx: 0 };
    let o7 = Math.max(0, Math.min(1, e7.mouthOpen)), s8 = Math.max(0, Math.min(1, e7.smile)), c8 = Math.max(0, e7.vowel || 0), l7 = t6 > 0 ? Math.sin(t6 * 2.2) * 8e-3 * a8 : 0, u8 = Math.min(1, s8 * 0.85 + o7 * (0.28 + 0.22 * c8));
    return { eyeHappySquint: u8 * 0.075 * a8, browSpeechLift: (o7 * 0.16 + s8 * 0.1) * a8, irisEmotionScale: 1 + u8 * 0.026 * a8 + l7, cheekLiftPx: u8 * 0.015 * n5 * a8 };
  }
  function fe3(e7, t6, n5, r5, i7, a8, o7, s8, c8, l7, u8, d6, f7 = false, p7) {
    if (r5.hem_y == null) return;
    let m8 = n5.fw, h7 = r5.hem_y, g7 = p7 == null ? n5.hy - 1.15 * m8 : Math.min(p7, h7 - 0.5 * m8), _6 = Math.max(0.5 * m8, h7 - g7), v6 = f7 ? g7 + 0.18 * _6 : n5.hy - 0.4 * m8;
    if (t6 <= v6) return;
    let y6 = f7 ? t6 <= h7 ? Math.min(1, Math.max(0, (t6 - v6) / Math.max(1, h7 - v6))) ** 2.05 : 1 : t6 <= h7 ? Math.min(1, Math.max(0, (t6 - v6) / Math.max(1, h7 - v6))) ** 1.6 : 1 - n(h7, h7 + 0.45 * m8, t6);
    if (!(y6 > 0)) return;
    let b6 = r5.hem_x ? (r5.hem_x[0] + r5.hem_x[1]) / 2 : n5.hx, x6 = r5.hem_x ? Math.max(0.55 * m8, (r5.hem_x[1] - r5.hem_x[0]) / 2) : 0.9 * m8, S6 = (e7 - b6) / x6, C6 = !f7 && r5.hem_x ? 1 - n(0.95, 1.12, Math.abs(S6)) : 1;
    if (!(C6 > 0)) return;
    let w6 = n(n5.ankleY, n5.ankleY - 0.25 * m8, t6), T6 = y6 * C6 * w6;
    if (!(T6 > 0)) return;
    if (!f7) {
      let t7 = Math.max(-0.14 * m8, Math.min(0.14 * m8, i7));
      d6[0] += (t7 + (e7 - b6) * 0.012 * o7) * T6;
      return;
    }
    let E5 = Math.max(-1.15, Math.min(1.15, S6)), D6 = u8 * l7, O6 = Math.max(-1, Math.min(1, s8 / 20)), k6 = 0.8 + 0.2 * Math.min(1.35, Math.max(0.9, x6 / (0.95 * m8))), j6 = Math.min(1.6, Math.max(1, _6 / (1.45 * m8))), M6 = Math.max(-0.135 * m8 * k6, Math.min(0.135 * m8 * k6, i7 * k6)), N6 = Math.tanh(M6 / Math.max(1, 0.035 * m8)), P5 = 0.65 + 0.35 * Math.tanh(E5 * N6 * 1.8), F5 = Math.max(0.18, Math.cos(Math.min(1, Math.abs(E5)) * Math.PI * 0.5)), I4 = M6 * P5 + (e7 - b6) * 0.01 * o7, L4 = 0;
    if (D6 > 0) {
      let e8 = O6 * 0.046 * m8 * k6 * (0.85 + 0.15 * j6) * F5 * D6, t7 = -O6 * E5 * 0.01 * m8 * D6, n6 = y6, r6 = E5 * 6.8 - O6 * 0.9 - M6 / Math.max(1, x6) * 1.6, i8 = (0.01 * m8 + 0.018 * m8 * Math.abs(O6) + 0.036 * Math.abs(M6)) * j6 * D6, o8 = Math.sin(r6 + c8 * 2.2) * i8 * (0.28 + 0.72 * F5) * n6, s9 = Math.cos(r6 + c8 * 2.2) * i8 * 0.3 * n6, l8 = Math.abs(M6) + Math.abs(a8) * 0.022, u9 = Math.min(0.022 * m8 * k6 * j6, l8 * 0.095 * j6) * E5 * D6, d7 = -Math.min(0.012 * m8 * k6, Math.abs(M6) * 0.044 * (0.2 + 0.8 * Math.abs(E5))) * D6;
      I4 += e8 + o8 + u9, L4 += t7 + s9 + d7;
    }
    d6[0] += I4 * T6, d6[1] += L4 * T6;
  }
  function he2(e7) {
    return pe3(e7) && e7 >= 0 ? Math.min(e7, 2) : 1;
  }
  function ge3(e7) {
    let t6 = he2(e7.parts), n5 = (e8) => Math.min(2, t6 * he2(e8));
    return { ear: n5(e7.partsEar), cheek: n5(e7.partsCheek), mass: n5(e7.partsMass) };
  }
  function ve3(e7) {
    if (!e7 || typeof e7 != `object`) return null;
    let t6 = {};
    if (typeof e7.over_bangs_alpha == `number` && Number.isFinite(e7.over_bangs_alpha)) {
      let n5 = Math.min(1, Math.max(0, e7.over_bangs_alpha));
      n5 < 1 && (t6.over_bangs_alpha = n5);
    }
    if (Array.isArray(e7.curve) && e7.curve.length === 3 && e7.curve.every((e8) => typeof e8 == `number` && Number.isFinite(e8))) {
      let n5 = [Math.min(1, Math.max(-1, e7.curve[0])), Math.min(1, Math.max(-1, e7.curve[1])), Math.min(1, Math.max(-1, e7.curve[2]))];
      (n5[0] !== 0 || n5[1] !== 0 || n5[2] !== 0) && (t6.curve = n5);
    }
    return t6.over_bangs_alpha !== void 0 || t6.curve !== void 0 ? t6 : null;
  }
  function ye3(e7, t6, n5, r5) {
    let i7 = t6[0] * (1 - e7) * (1 - 2 * e7) + t6[1] * 4 * e7 * (1 - e7) + t6[2] * e7 * (2 * e7 - 1);
    return i7 > 0 ? Math.min(1, i7) * n5 : Math.max(-1, i7) * r5;
  }
  function Ce2(e7) {
    return e7.startsWith(`!`) ? { id: e7.slice(1), invert: true } : { id: e7, invert: false };
  }
  function Te2(e7) {
    let t6 = e7.profile, n5 = t6?.class?.input;
    return !!t6 && (t6.id === `anime_half` || t6.id === `painterly`) && n5?.facing === `front` && n5.glasses !== true && !e7.layers.some((e8) => e8.id === `glasses`);
  }
  function Ee2(e7, t6, n5, r5, i7) {
    let a8 = (e8) => {
      let t7 = e8.naturalWidth || e8.width, n6 = e8.naturalHeight || e8.height, r6 = document.createElement(`canvas`);
      r6.width = t7, r6.height = n6;
      let i8 = r6.getContext(`2d`, { willReadFrequently: true });
      return i8.drawImage(e8, 0, 0), { w: t7, h: n6, d: i8.getImageData(0, 0, t7, n6).data };
    }, o7 = a8(e7), s8 = a8(n5), c8 = t6.w / o7.w, l7 = t6.h / o7.h, u8 = (e8, t7) => {
      let n6 = Math.floor((e8 - r5.x) / r5.w * s8.w), i8 = Math.floor((t7 - r5.y) / r5.h * s8.h);
      return n6 >= 0 && i8 >= 0 && n6 < s8.w && i8 < s8.h && s8.d[4 * (i8 * s8.w + n6) + 3] >= 128;
    }, d6 = [];
    for (let e8 = 0; e8 < o7.h; e8++) {
      let n6 = t6.y + (e8 + 0.5) * l7, r6 = 0, a9 = 1 / 0, s9 = -1 / 0;
      for (let i8 = 0; i8 < o7.w; i8++) {
        let l8 = t6.x + (i8 + 0.5) * c8;
        o7.d[4 * (e8 * o7.w + i8) + 3] < 200 || !u8(l8, n6) || (r6++, a9 = Math.min(a9, l8), s9 = Math.max(s9, l8));
      }
      r6 && d6.push([n6, r6, i7 > 0 ? s9 : a9, i7 > 0 ? a9 : s9]);
    }
    if (!d6.length) return null;
    let f7 = Math.max(...d6.map((e8) => e8[1])), p7 = [], m8 = [], h7 = [];
    for (let [e8, t7, n6, r6] of d6) {
      if (t7 < 0.9 * f7) continue;
      let a9 = 0;
      for (; u8(n6 + i7 * (a9 + 1) * c8, e8); ) a9++;
      p7.push(a9 * c8), m8.push(n6 + i7 * c8 / 2), h7.push(Math.abs(n6 - r6) + c8);
    }
    let g7 = (e8) => e8.sort((e9, t7) => e9 - t7)[e8.length >> 1];
    return { room: g7(p7), sign: i7, inner: g7(m8), w: g7(h7) };
  }
  function De2(e7, t6) {
    let n5 = e7.naturalWidth || e7.width, r5 = e7.naturalHeight || e7.height, i7 = document.createElement(`canvas`);
    i7.width = n5, i7.height = r5;
    let a8 = i7.getContext(`2d`, { willReadFrequently: true });
    a8.drawImage(e7, 0, 0);
    let o7 = a8.getImageData(0, 0, n5, r5).data, s8 = Array(n5).fill(NaN);
    for (let e8 = 0; e8 < n5; e8++) {
      let t7 = 255, i8 = -1;
      for (let a9 = 0; a9 < r5; a9++) {
        let r6 = 4 * (a9 * n5 + e8);
        if (o7[r6 + 3] < 200) continue;
        let s9 = 0.3 * o7[r6] + 0.59 * o7[r6 + 1] + 0.11 * o7[r6 + 2];
        s9 < t7 && (t7 = s9, i8 = a9);
      }
      i8 >= 0 && t7 < 110 && (s8[e8] = i8);
    }
    if (s8.filter((e8) => !Number.isNaN(e8)).length < 0.2 * n5) return null;
    let c8 = [];
    s8.forEach((e8, i8) => {
      Number.isNaN(e8) || c8.push([t6.x + (i8 + 0.5) * (t6.w / n5), t6.y + (e8 + 0.5) * (t6.h / r5)]);
    });
    let l7 = (e8) => {
      let t7 = e8.reduce((e9, t8) => e9 + t8[0], 0) / e8.length, n6 = Math.max(1, (e8[e8.length - 1][0] - e8[0][0]) / 2), r6 = [, , , , ,].fill(0), i8 = [0, 0, 0];
      for (let [a10, o9] of e8) {
        let e9 = (a10 - t7) / n6, s10 = 1;
        for (let t8 = 0; t8 < 5; t8++) r6[t8] += s10, t8 < 3 && (i8[t8] += s10 * o9), s10 *= e9;
      }
      let a9 = [[r6[0], r6[1], r6[2]], [r6[1], r6[2], r6[3]], [r6[2], r6[3], r6[4]]], o8 = (e9) => e9[0][0] * (e9[1][1] * e9[2][2] - e9[1][2] * e9[2][1]) - e9[0][1] * (e9[1][0] * e9[2][2] - e9[1][2] * e9[2][0]) + e9[0][2] * (e9[1][0] * e9[2][1] - e9[1][1] * e9[2][0]), s9 = o8(a9);
      if (!(Math.abs(s9) > 1e-9)) return null;
      let c9 = [0, 1, 2].map((e9) => o8(a9.map((t8, n7) => t8.map((t9, r7) => r7 === e9 ? i8[n7] : t9))) / s9);
      return c9.every(Number.isFinite) ? (e9) => {
        let r7 = (e9 - t7) / n6;
        return c9[0] + c9[1] * r7 + c9[2] * r7 * r7;
      } : null;
    }, u8 = l7(c8);
    if (!u8) return null;
    let d6 = c8.map(([e8, t7]) => Math.abs(t7 - u8(e8))).sort((e8, t7) => e8 - t7), f7 = Math.max(1.5, 2.5 * d6[d6.length >> 1]), p7 = c8, m8 = c8.filter(([e8, t7]) => Math.abs(t7 - u8(e8)) <= f7), h7 = m8.length >= 0.6 * c8.length ? l7(m8) : null;
    h7 && (u8 = h7, p7 = m8);
    let g7 = p7[0][0], _6 = p7[p7.length - 1][0], v6 = u8;
    return (e8) => v6(Math.min(_6, Math.max(g7, e8)));
  }
  function Ae2(e7) {
    let t6 = e7?.hairRest;
    return typeof t6 == `number` && Number.isFinite(t6) && t6 >= 0 ? Math.min(t6, 1) : 1;
  }
  function je2(e7, t6) {
    let n5 = typeof t6 == `number` && Number.isFinite(t6) && t6 >= 0 ? t6 : 1;
    return n5 === 1 || !(e7 > 0) ? 1 : Math.min(Math.max(e7, ke2), e7 * n5) / e7;
  }
  function Pe2(e7, t6, n5, r5, i7) {
    if (!Number.isFinite(t6) || !Number.isFinite(n5) || !Number.isFinite(r5) || !Number.isFinite(i7)) return;
    [e7.x, e7.vx, e7.px, e7.pvx, e7.ax].every(Number.isFinite) || Object.assign(e7, Ne2());
    let a8 = 1 / Math.max(n5, 1e-4), o7 = Math.min(1, n5 * 25);
    e7.started || Object.assign(e7, { px: t6, pvx: 0, ax: 0, started: true });
    let s8 = e7.pvx + ((t6 - e7.px) * a8 - e7.pvx) * o7;
    if (e7.ax += ((s8 - e7.pvx) * a8 - e7.ax) * o7, e7.px = t6, e7.pvx = s8, r5 === 0 && Math.abs(e7.x) < 1e-3 && Math.abs(e7.vx) < 0.01) {
      e7.x = 0, e7.vx = 0;
      return;
    }
    let c8 = 2 * Math.PI * Q3.freq, l7 = -c8 * c8 * e7.x - 2 * Q3.damp * c8 * e7.vx - Q3.drive * r5 * e7.ax;
    e7.vx += l7 * n5, e7.x += e7.vx * n5;
    let u8 = Q3.limit * i7 * Math.max(1, r5);
    Math.abs(e7.x) > u8 && (e7.x = Math.sign(e7.x) * u8, e7.vx = 0);
  }
  function Fe2(e7, t6, n5, r5, i7) {
    return (1 - r5) * n(0, 1, (e7 - t6) / Math.max(1, n5)) ** +Q3.curve * (1 - Q3.body * i7);
  }
  function Ie2(e7, t6, n5, r5, i7) {
    let a8 = new Uint8Array(t6 * n5), o7 = [], s8 = Math.max(0, Math.floor(i7)), c8 = Le2(Le2(e7, t6, n5, s8, 1, t6), n5, t6, s8, t6, 1);
    for (let i8 = 0; i8 < Math.min(n5, Math.max(0, r5)) * t6; i8++) e7[i8] && (a8[i8] = 1, o7.push(i8));
    for (; o7.length; ) {
      let e8 = o7.pop(), r6 = e8 % t6, i8 = (e8 - r6) / t6;
      for (let s9 of [r6 > 0 ? e8 - 1 : -1, r6 < t6 - 1 ? e8 + 1 : -1, i8 > 0 ? e8 - t6 : -1, i8 < n5 - 1 ? e8 + t6 : -1]) s9 >= 0 && c8[s9] && !a8[s9] && (a8[s9] = 1, o7.push(s9));
    }
    return a8;
  }
  function Le2(e7, t6, n5, r5, i7, a8) {
    let o7 = new Uint8Array(e7.length);
    for (let s8 = 0; s8 < n5; s8++) {
      let n6 = s8 * a8, c8 = 0;
      for (let a9 = 0; a9 <= Math.min(t6 - 1, r5); a9++) c8 += e7[n6 + a9 * i7];
      for (let a9 = 0; a9 < t6; a9++) {
        c8 && (o7[n6 + a9 * i7] = 1);
        let s9 = a9 + r5 + 1, l7 = a9 - r5;
        s9 < t6 && (c8 += e7[n6 + s9 * i7]), l7 >= 0 && (c8 -= e7[n6 + l7 * i7]);
      }
    }
    return o7;
  }
  function Re2(e7, t6, n5) {
    if (!e7) return true;
    for (let r5 = -1; r5 <= 0; r5++) for (let i7 = -1; i7 <= 0; i7++) {
      let a8 = t6 + i7 - e7.ox, o7 = n5 + r5 - e7.oy;
      if (a8 >= 0 && o7 >= 0 && a8 < e7.w && o7 < e7.h && e7.r[o7 * e7.w + a8]) return true;
    }
    return false;
  }
  function ze2(e7, t6, n5, r5) {
    let i7 = Float32Array.from(e7);
    for (let e8 = 0; e8 < 2; e8++) {
      let e9 = new Float32Array(i7.length), a8 = new Float32Array(i7.length);
      for (let a9 = 0; a9 < n5; a9++) for (let n6 = 0; n6 < t6; n6++) {
        let o7 = 0, s8 = 0;
        for (let e10 = Math.max(0, n6 - r5); e10 <= Math.min(t6 - 1, n6 + r5); e10++) o7 += i7[a9 * t6 + e10], s8++;
        e9[a9 * t6 + n6] = o7 / s8;
      }
      for (let i8 = 0; i8 < t6; i8++) for (let o7 = 0; o7 < n5; o7++) {
        let s8 = 0, c8 = 0;
        for (let a9 = Math.max(0, o7 - r5); a9 <= Math.min(n5 - 1, o7 + r5); a9++) s8 += e9[a9 * t6 + i8], c8++;
        a8[o7 * t6 + i8] = s8 / c8;
      }
      i7 = a8;
    }
    return i7;
  }
  function Be2(e7, t6, n5) {
    if (!e7) return 0;
    let r5 = Math.min(e7.w - 1, Math.max(0, t6 / e7.g - 0.5)), i7 = Math.min(e7.h - 1, Math.max(0, n5 / e7.g - 0.5)), a8 = Math.floor(r5), o7 = Math.floor(i7), s8 = Math.min(e7.w - 1, a8 + 1), c8 = Math.min(e7.h - 1, o7 + 1), l7 = r5 - a8, u8 = i7 - o7, d6 = (t7, n6) => e7.a[n6 * e7.w + t7];
    return (d6(a8, o7) * (1 - l7) + d6(s8, o7) * l7) * (1 - u8) + (d6(a8, c8) * (1 - l7) + d6(s8, c8) * l7) * u8;
  }
  function Ve(e7, t6, n5, r5) {
    let i7 = Math.max(4, n5 / 16), a8 = Math.ceil(t6[0] / i7), o7 = Math.ceil(t6[1] / i7), s8;
    if (r5) s8 = r5(a8, o7, i7);
    else {
      s8 = new Float32Array(a8 * o7);
      for (let t7 = Math.max(0, Math.floor(e7.y / i7)); t7 < Math.min(o7, Math.ceil((e7.y + e7.h) / i7)); t7++) for (let n6 = Math.max(0, Math.floor(e7.x / i7)); n6 < Math.min(a8, Math.ceil((e7.x + e7.w) / i7)); n6++) s8[t7 * a8 + n6] = 1;
    }
    return { g: i7, w: a8, h: o7, a: ze2(s8, a8, o7, Math.max(1, Math.round(Q3.bodyBlur * n5 / i7))) };
  }
  function He(e7, t6, n5, r5) {
    try {
      return Ve(t6, n5, r5, (n6, r6, i7) => {
        let a8 = document.createElement(`canvas`);
        a8.width = n6, a8.height = r6;
        let o7 = a8.getContext(`2d`, { willReadFrequently: true });
        o7.drawImage(e7, t6.x / i7, t6.y / i7, t6.w / i7, t6.h / i7);
        let s8 = o7.getImageData(0, 0, n6, r6).data, c8 = new Float32Array(n6 * r6);
        for (let e8 = 0; e8 < c8.length; e8++) c8[e8] = s8[4 * e8 + 3] / 255;
        return c8;
      });
    } catch {
      return Ve(t6, n5, r5);
    }
  }
  function Ue(e7, t6, n5) {
    let r5 = M(e7), i7 = e7.layers.map((e8, t7) => ({ L: e8, i: t7 })).filter(({ L: e8, i: n6 }) => e8.group.startsWith(`hair`) && !e8.rigid && t6[n6]?.main);
    if (!i7.length) return;
    let a8 = i7.map(({ L: e8 }) => [Math.floor(e8.x / r5), Math.floor(e8.y / r5), Math.ceil((e8.x + e8.w) / r5), Math.ceil((e8.y + e8.h) / r5)]), o7 = Math.min(...a8.map((e8) => e8[0])), s8 = Math.min(...a8.map((e8) => e8[1])), c8 = Math.max(...a8.map((e8) => e8[2])) - o7, l7 = Math.max(...a8.map((e8) => e8[3])) - s8, u8 = new Uint8Array(c8 * l7);
    try {
      i7.forEach(({ L: e8, i: n6 }, i8) => {
        let [l8, d7, f7, p7] = a8[i8], m8 = f7 - l8, h7 = p7 - d7, g7 = Ge([t6[n6].main, ...t6[n6].frames], m8, h7, (e8.x - l8 * r5) / r5, (e8.y - d7 * r5) / r5, e8.w / r5, e8.h / r5);
        for (let e9 = 0; e9 < h7; e9++) for (let t7 = 0; t7 < m8; t7++) g7[e9 * m8 + t7] && (u8[(d7 - s8 + e9) * c8 + l8 - o7 + t7] = 1);
      });
    } catch {
      return;
    }
    let d6 = Math.min(Math.max(0, n5), e7.canvas[0]);
    return { ox: o7, oy: s8, w: c8, h: l7, r: Ie2(u8, c8, l7, Math.floor(e7.anchors.neck_y / r5) - s8, Math.min(64, Math.max(1, Math.round(Q3.bridge * d6 / r5)))) };
  }
  function We(e7, t6, n5, r5, i7, a8) {
    let o7 = document.createElement(`canvas`);
    o7.width = t6.w, o7.height = t6.h;
    let s8 = o7.getContext(`2d`, { willReadFrequently: true });
    s8.drawImage(e7, 0, 0, t6.w, t6.h);
    let c8 = s8.getImageData(0, 0, t6.w, t6.h).data;
    s8.clearRect(0, 0, t6.w, t6.h), s8.drawImage(n5, r5.x - t6.x, r5.y - t6.y, r5.w, r5.h);
    let l7 = s8.getImageData(0, 0, t6.w, t6.h).data, u8 = new Float32Array(i7.length / 2);
    for (let e8 = 0; e8 < u8.length; e8++) {
      let n6 = i7[2 * e8] - t6.x, r6 = i7[2 * e8 + 1] - t6.y, o8 = 0, s9 = 0, d6 = 0, f7 = 0;
      for (let e9 = Math.max(0, Math.round(r6 - a8)); e9 < Math.min(t6.h, Math.round(r6 + a8)); e9++) for (let r7 = Math.max(0, Math.round(n6 - a8)); r7 < Math.min(t6.w, Math.round(n6 + a8)); r7++) {
        let n7 = 4 * (e9 * t6.w + r7) + 3, i8 = c8[n7] / 255, a9 = l7[n7] / 255;
        o8 += i8, s9 += i8 * a9, d6 += a9, f7++;
      }
      u8[e8] = o8 > 1 ? s9 / o8 : f7 ? d6 / f7 : 0;
    }
    return u8;
  }
  function Ge(e7, t6, n5, r5 = 0, i7 = 0, a8 = t6, o7 = n5) {
    let s8 = document.createElement(`canvas`);
    s8.width = t6, s8.height = n5;
    let c8 = s8.getContext(`2d`, { willReadFrequently: true });
    c8.imageSmoothingEnabled = true;
    for (let t7 of e7) c8.drawImage(t7, r5, i7, a8, o7);
    let l7 = c8.getImageData(0, 0, t6, n5).data, u8 = new Uint8Array(t6 * n5);
    for (let e8 = 0; e8 < t6 * n5; e8++) u8[e8] = +(l7[4 * e8 + 3] > 0);
    let d6 = u8.slice();
    for (let e8 = 0; e8 < n5; e8++) for (let r6 = 0; r6 < t6; r6++) if (!u8[e8 * t6 + r6]) for (let i8 = -1; i8 <= 1; i8++) for (let a9 = -1; a9 <= 1; a9++) {
      let o8 = e8 + i8, s9 = r6 + a9;
      o8 >= 0 && o8 < n5 && s9 >= 0 && s9 < t6 && u8[o8 * t6 + s9] && (d6[e8 * t6 + r6] = 1);
    }
    return d6;
  }
  function Je(e7) {
    let t6 = e7.rig?.parts;
    return t6 != null && !(Array.isArray(t6) && !t6.length);
  }
  function Ye() {
    return qe ??= Promise.resolve().then(() => (init_parts_BGSGGx6C(), parts_BGSGGx6C_exports)).then((e7) => e7.n).then((e7) => Ke = e7, (e7) => {
      throw qe = null, k(`unreachable`, `could not load the player's code for soft parts (${e7 instanceof Error ? e7.message : String(e7)})`);
    });
  }
  function ct(e7, t6, n5, r5) {
    if (r5 < e7[1]) return ot(e7, n5) * (1 - n(0, st(e7), e7[1] - r5));
    let i7 = at(t6.x, t6.bottom, n5);
    return r5 <= i7 ? ot(e7, n5) : ot(e7, n5) * (1 - n(i7, at(t6.x, t6.lid, n5), r5));
  }
  function lt(e7, t6) {
    let n5 = t6, r5 = t6, i7 = false;
    return e7.brows?.forEach((t7, a8) => {
      let o7 = e7.brow_lines?.[a8];
      t7 && o7 && (i7 = true, n5 = Math.min(n5, 0.6 * st(t7)), o7.x.forEach((e8, n6) => {
        r5 = Math.min(r5, 0.6 * (o7.lid[n6] - o7.bottom[n6]) / Math.max(1e-3, ot(t7, e8)));
      }));
    }), i7 ? [n5, r5] : [0, 0];
  }
  function ft(e7, t6, n5) {
    let r5 = e7.out, i7 = e7.rest, a8 = e7.tri;
    for (let e8 = 0; e8 < a8.length; e8 += 3) {
      let o7 = 2 * a8[e8], s8 = 2 * a8[e8 + 1], c8 = 2 * a8[e8 + 2], l7 = r5[o7], u8 = r5[o7 + 1], d6 = r5[s8], f7 = r5[s8 + 1], p7 = r5[c8], m8 = r5[c8 + 1];
      if (t6 < l7 && t6 < d6 && t6 < p7 || t6 > l7 && t6 > d6 && t6 > p7 || n5 < u8 && n5 < f7 && n5 < m8 || n5 > u8 && n5 > f7 && n5 > m8) continue;
      let h7 = (f7 - m8) * (l7 - p7) + (p7 - d6) * (u8 - m8);
      if (Math.abs(h7) < 1e-6) continue;
      let g7 = ((f7 - m8) * (t6 - p7) + (p7 - d6) * (n5 - m8)) / h7, _6 = ((m8 - u8) * (t6 - p7) + (l7 - p7) * (n5 - m8)) / h7, v6 = 1 - g7 - _6;
      if (!(g7 < -1e-4 || _6 < -1e-4 || v6 < -1e-4)) return [g7 * i7[o7] + _6 * i7[s8] + v6 * i7[c8], g7 * i7[o7 + 1] + _6 * i7[s8 + 1] + v6 * i7[c8 + 1]];
    }
    return null;
  }
  function pt(e7) {
    let t6 = e7.points.length, n5 = new Float32Array(e7.points.flat()), r5 = new Float32Array(t6), i7 = new Float32Array(t6);
    for (let e8 = 1; e8 < t6; e8++) r5[e8] = Math.hypot(n5[2 * e8] - n5[2 * e8 - 2], n5[2 * e8 + 1] - n5[2 * e8 - 1]), i7[e8] = i7[e8 - 1] + r5[e8];
    let a8 = i7[t6 - 1] || 1;
    for (let e8 = 1; e8 < t6; e8++) i7[e8] /= a8;
    let o7 = 0;
    for (let t7 of e7.id) o7 = (o7 * 31 + t7.charCodeAt(0)) % 997;
    return { def: e7, R: n5, p: n5.slice(), q: n5.slice(), len: r5, s: i7, disp: new Float32Array(2 * t6), beta: new Float32Array(t6), W: [0, 0], V: [0, 0], acc: [0, 0], rho: 0, started: false, phase: o7 / 997 * 2 * Math.PI, moving: false };
  }
  function mt(e7) {
    let t6 = Math.floor(e7 / 5.3), n5 = e7 - t6 * 5.3 - t6 * 7919 % 13 / 13 * 3.5, r5 = n5 > 0 && n5 < 0.35 ? Math.sin(n5 / 0.35 * Math.PI) : 0;
    return 1 + 0.03 * Math.sin(e7 * 2.1) + 0.12 * r5;
  }
  function Ct(e7) {
    let t6 = e7 % 5500 / 5500;
    return t6 < 0.93 ? 1 : t6 < 0.955 ? 1 - (t6 - 0.93) / 0.025 * 0.88 : 0.12 + (t6 - 0.955) / 0.045 * 0.88;
  }
  function wt(e7, t6, n5, r5, i7, a8 = 0, o7 = _t, s8 = 0, c8 = `#222`) {
    let [l7, u8, d6, f7] = $3, p7 = r5 / f7;
    e7.save(), e7.translate(t6 - d6 * p7, n5 - r5), e7.scale(p7, p7), e7.translate(-l7, -u8), e7.lineCap = `round`, e7.lineJoin = `round`, s8 && (e7.strokeStyle = c8, e7.lineWidth = 25 + s8 * 2, e7.stroke(new Path2D(vt)), e7.lineWidth = 12.5 + s8 * 2, e7.stroke(new Path2D(yt)), e7.lineWidth = s8 * 2, e7.beginPath(), e7.ellipse(bt.cx, bt.cy, bt.r, bt.r * Ct(a8), 0, 0, Math.PI * 2), e7.stroke(), e7.stroke(new Path2D(xt))), e7.strokeStyle = i7, e7.lineWidth = 25, e7.stroke(new Path2D(vt)), e7.strokeStyle = o7, e7.lineWidth = 12.5, e7.stroke(new Path2D(yt)), e7.fillStyle = o7, e7.beginPath(), e7.ellipse(bt.cx, bt.cy, bt.r, bt.r * Ct(a8), 0, 0, Math.PI * 2), e7.fill(), e7.fill(new Path2D(xt)), e7.restore();
  }
  function Tt(e7, t6, n5 = false, r5 = 1) {
    let { corner: i7, cornerMin: a8, margin: o7, text: s8 } = St, c8 = Math.min(e7, t6), l7 = Math.max(12 * r5, c8 * o7);
    return { right: e7 - l7, y: n5 ? t6 > e7 ? t6 * St.top : l7 : t6 - l7, top: n5, logo: Math.max(a8 * r5, c8 * i7) * $3[3] / $3[2], text: Math.max(12 * r5, c8 * s8) };
  }
  function Et(e7, t6, n5, r5 = 0, i7 = 1, a8 = false, o7 = false) {
    let s8 = Tt(t6, n5, a8, i7);
    e7.save(), o7 || (e7.shadowColor = `rgba(0,0,0,.55)`, e7.shadowBlur = s8.logo * 0.12), wt(e7, s8.right, s8.top ? s8.y + s8.logo : s8.y, s8.logo, o7 ? `#fff` : `rgba(255,255,255,.95)`, r5, _t, o7 ? 9 : 0), e7.restore();
  }
  function Dt(e7, t6, n5, r5, i7 = 1, a8 = false) {
    let o7 = Tt(t6, n5, a8, i7);
    e7.save(), e7.shadowColor = `rgba(0,0,0,.6)`, e7.shadowBlur = o7.text * 0.25, Ot(e7, o7.text, o7.top), e7.fillStyle = `rgba(255,255,255,.85)`, e7.fillText(r5, o7.right, o7.y), e7.restore();
  }
  function Ot(e7, t6, n5) {
    e7.font = `600 ${t6}px system-ui, sans-serif`, e7.textAlign = `right`, e7.textBaseline = n5 ? `top` : `bottom`;
  }
  function At(e7, t6, n5) {
    if (kt ??= (typeof document > `u` ? new OffscreenCanvas(1, 1) : document.createElement(`canvas`)).getContext(`2d`), !kt) return;
    Ot(kt, t6, n5);
    let r5 = kt.measureText(e7), i7 = r5.actualBoundingBoxAscent, a8 = r5.actualBoundingBoxDescent;
    return Number.isFinite(i7) && Number.isFinite(a8) ? [i7, a8] : void 0;
  }
  function Nt(e7, t6) {
    return typeof OffscreenCanvas > `u` ? Object.assign(document.createElement(`canvas`), { width: e7, height: t6 }) : new OffscreenCanvas(e7, t6);
  }
  function Pt(e7, t6, n5) {
    let r5 = Math.round(Ct(n5) * 10), i7 = `${t6.toFixed(2)}:${r5}`, a8 = Mt.get(i7);
    if (a8) return a8;
    let { centerAlpha: o7, centerRim: s8, centerEdge: c8 } = St, l7 = Math.ceil(e7) + 8, u8 = Math.ceil(t6) + 8, d6 = e7 + jt, f7 = t6 + jt, p7 = Nt(l7, u8), m8 = p7.getContext(`2d`);
    wt(m8, d6, f7, t6, `#000`, n5, `#000`, c8, `#000`), m8.globalCompositeOperation = `destination-out`, wt(m8, d6, f7, t6, `#000`, n5, `#000`), a8 = Nt(l7, u8);
    let h7 = a8.getContext(`2d`);
    return h7.globalAlpha = s8, h7.drawImage(p7, 0, 0), h7.globalAlpha = o7, wt(h7, d6, f7, t6, `#fff`, n5, `#fff`), Mt.size > 64 && Mt.clear(), Mt.set(i7, a8), a8;
  }
  function Ft(e7, t6, n5, r5 = 0, i7 = 1, a8 = false) {
    let { center: o7, centerY: s8 } = St, c8 = Math.min(t6, n5) * o7, l7 = c8 * $3[3] / $3[2];
    e7.drawImage(Pt(c8, l7, r5), (t6 - c8) / 2 - jt, n5 * s8 - l7 / 2 - jt), Et(e7, t6, n5, r5, i7, a8);
  }
  function It(e7, t6, n5, r5 = 1, i7 = false, a8 = ``) {
    let o7 = Tt(t6, n5, i7, r5), s8 = [], c8 = (e8, r6, i8, a9) => {
      let o8 = [Math.max(0, Math.floor(e8)), Math.max(0, Math.floor(r6)), Math.min(t6, Math.ceil(i8)), Math.min(n5, Math.ceil(a9))];
      o8[2] > o8[0] && o8[3] > o8[1] && s8.push(o8);
    };
    if (e7 === `text`) {
      let e8 = o7.text * 2.5 + 2, r6 = o7.text * 0.25 * 2 + 2, i8 = a8 ? At(a8, o7.text, o7.top) : [0, 0];
      i8 ? c8(0, Math.min(o7.y - e8, o7.y - i8[0] - r6), t6, Math.max(o7.y + e8, o7.y + i8[1] + r6)) : c8(0, 0, t6, n5);
    } else {
      let e8 = o7.logo * $3[2] / $3[3], t7 = o7.top ? o7.y + o7.logo : o7.y, n6 = o7.logo * 0.3 + 2;
      c8(o7.right - e8 - n6, t7 - o7.logo - n6, o7.right + n6, t7 + n6);
    }
    if (e7 === `watermark`) {
      let { center: e8, centerY: r6 } = St, i8 = Math.min(t6, n5) * e8, a9 = i8 * $3[3] / $3[2], o8 = (t6 - i8) / 2 - jt, s9 = n5 * r6 - a9 / 2 - jt;
      c8(o8 - 2, s9 - 2, o8 + Math.ceil(i8) + 8 + 2, s9 + Math.ceil(a9) + 8 + 2);
    }
    if (s8.length === 2) {
      let [e8, t7] = s8;
      e8[0] < t7[2] && t7[0] < e8[2] && e8[1] < t7[3] && t7[1] < e8[3] && s8.splice(0, 2, [Math.min(e8[0], t7[0]), Math.min(e8[1], t7[1]), Math.max(e8[2], t7[2]), Math.max(e8[3], t7[3])]);
    }
    return s8.map(([e8, t7, n6, r6]) => [e8, t7, n6 - e8, r6 - t7]);
  }
  var R3, z2, K3, q3, te3, J3, Y3, ne3, pe3, _e3, be2, xe2, Se2, we2, Oe2, ke2, Q3, Ne2, Ke, qe, Xe, Ze, Qe, $e, et, tt, nt, rt, it, at, ot, st, ut, dt, gt, _t, $3, vt, yt, bt, xt, St, kt, jt, Mt;
  var init_brand_pEfE_Hp7 = __esm({
    "node_modules/@livliv-dev/player/dist/chunks/brand-pEfE-Hp7.js"() {
      init_idle_BT4vsv_5();
      init_params_DhsRldYF();
      init_anchors_J83ndyPg();
      R3 = Object.defineProperty;
      z2 = (e7, t6) => {
        let n5 = {};
        for (var r5 in e7) R3(n5, r5, { get: e7[r5], enumerable: true });
        return t6 || R3(n5, Symbol.toStringTag, { value: `Module` }), n5;
      };
      K3 = { lash: 0, shading: 0, shadow: 0, relief: 0, twist: 0, hem: 0, waist: 0, hairWave: 0, talk: 0, jelly: 0, shine: 0 };
      q3 = () => ({ x: 0, y: 0, vx: 0, vy: 0 });
      te3 = { vx: 0.06, vy: 0.04, tipX: 1.6, tipY: 1.4 };
      J3 = { vx: 0.085, vy: 0.055, tipX: 1.78, tipY: 1.52 };
      Y3 = () => ({ gx: 0, gy: 0, open: 1, started: false, ix: 0, ivx: 0, iy: 0, ivy: 0, sq: 0, vsq: 0, sx: 0, svx: 0, sy: 0, svy: 0, sp: 0, vsp: 0, lo: 0, vlo: 0 });
      ne3 = () => ({ frontL: [q3(), q3()], frontR: [q3(), q3()], sideL: [q3(), q3()], sideR: [q3(), q3()], backL: [q3(), q3()], backR: [q3(), q3()] });
      pe3 = (e7) => typeof e7 == `number` && Number.isFinite(e7);
      _e3 = (e7) => e7.ear > 0 || e7.cheek > 0 || e7.mass > 0;
      be2 = class {
        l = 0;
        lv = 0;
        prevL = 1;
        shutL = false;
        r = 0;
        rv = 0;
        prevR = 1;
        shutR = false;
        reset(e7 = 1, t6 = 1) {
          this.l = 0, this.lv = 0, this.prevL = e7, this.shutL = false, this.r = 0, this.rv = 0, this.prevR = t6, this.shutR = false;
        }
        carry(e7) {
          this.l = e7.l, this.lv = e7.lv, this.prevL = e7.prevL, this.shutL = e7.shutL, this.r = e7.r, this.rv = e7.rv, this.prevR = e7.prevR, this.shutR = e7.shutR;
        }
        trigger(e7, t6, n5, r5, i7, a8) {
          if (!r5 || i7 <= 0) {
            this.l = 0, this.lv = 0, this.r = 0, this.rv = 0, this.prevL = t6, this.prevR = n5, this.shutL = false, this.shutR = false;
            return;
          }
          if (!(e7 > 0)) {
            this.prevL = t6, this.prevR = n5;
            return;
          }
          let o7 = 1 / Math.max(e7, 1e-4), s8 = (e8, t7, n6) => {
            let r6 = n6;
            e8 < 0.35 && (r6 = true);
            let s9 = (e8 - t7) * o7;
            return r6 && e8 >= 0.85 && t7 < 0.85 && s9 > 1.2 ? [Math.min(1, Math.max(0.45, s9 / 8.5)) * 3.4 * i7 * a8, false] : (e8 >= 0.95 && (r6 = false), [0, r6]);
          }, [c8, l7] = s8(t6, this.prevL, this.shutL), [u8, d6] = s8(n5, this.prevR, this.shutR);
          this.lv += c8, this.shutL = l7, this.prevL = t6, this.rv += u8, this.shutR = d6, this.prevR = n5;
        }
        step(e7) {
          if (!(e7 > 0) || this.l === 0 && this.lv === 0 && this.r === 0 && this.rv === 0) return;
          let t6 = 2 * Math.PI * 8.5, n5 = t6 * t6, r5 = 0.84 * t6, i7 = (t7, i8) => {
            if (t7 === 0 && i8 === 0) return [0, 0];
            let a8 = i8 + (-n5 * t7 - r5 * i8) * e7, o7 = Math.max(-0.04, Math.min(0.07, t7 + a8 * e7));
            return Math.abs(o7) < 1e-4 && Math.abs(a8) < 1e-3 ? [0, 0] : [o7, a8];
          };
          [this.l, this.lv] = i7(this.l, this.lv), [this.r, this.rv] = i7(this.r, this.rv);
        }
      };
      xe2 = 0.18;
      Se2 = `x_toggle`;
      we2 = class {
        slots = [];
        byId = /* @__PURE__ */ new Map();
        target = {};
        shown = {};
        constructor(e7 = []) {
          let t6 = /* @__PURE__ */ new Set();
          for (let n5 of e7) {
            if (!n5 || typeof n5.id != `string` || !n5.id || this.byId.has(n5.id)) continue;
            let e8 = n5.group || null, r5 = n5.default !== false;
            r5 && e8 && (t6.has(e8) ? r5 = false : t6.add(e8));
            let i7 = { id: n5.id, group: e8, defaultOn: r5, ...n5.label ? { labels: n5.label } : {}, ...n5.hotkey && /^[1-9]$/.test(n5.hotkey) ? { hotkey: n5.hotkey } : {} };
            this.slots.push(i7), this.byId.set(n5.id, i7), this.target[n5.id] = this.shown[n5.id] = +!!r5;
          }
        }
        get size() {
          return this.slots.length;
        }
        list() {
          return this.slots.map((e7) => ({ ...e7 }));
        }
        state() {
          let e7 = {};
          for (let t6 of this.slots) e7[t6.id] = (this.target[t6.id] ?? 0) > 0.5;
          return e7;
        }
        alpha(e7) {
          return this.shown[e7] ?? 0;
        }
        set(e7, t6, n5 = false) {
          let r5 = this.byId.get(e7);
          if (!r5) return false;
          let i7 = +!!t6;
          if (this.target[e7] = i7, n5 && (this.shown[e7] = i7), i7 && r5.group) for (let t7 of this.slots) t7.id !== e7 && t7.group === r5.group && (this.target[t7.id] = 0, n5 && (this.shown[t7.id] = 0));
          return true;
        }
        setMany(e7, t6 = false) {
          for (let [n5, r5] of Object.entries(e7)) r5 || this.set(n5, false, t6);
          for (let [n5, r5] of Object.entries(e7)) r5 && this.set(n5, true, t6);
        }
        carry(e7) {
          if (!this.slots.length || !e7.slots.length) return;
          let t6 = e7.state(), n5 = [];
          for (let r5 of this.slots) r5.id in t6 && (t6[r5.id] ? n5.push(r5.id) : (this.target[r5.id] = 0, this.shown[r5.id] = e7.alpha(r5.id)));
          for (let t7 of n5) this.set(t7, true, false), this.shown[t7] = e7.alpha(t7);
        }
        step(e7) {
          if (!(e7 > 0) || !this.slots.length) return;
          let t6 = e7 / xe2;
          for (let e8 of this.slots) {
            let n5 = this.target[e8.id] ?? 0, r5 = this.shown[e8.id] ?? 0;
            r5 !== n5 && (this.shown[e8.id] = Math.abs(n5 - r5) <= t6 ? n5 : r5 + Math.sign(n5 - r5) * t6);
          }
        }
        layerAlpha(e7, t6) {
          let n5 = (e8, n6) => {
            let r6 = 0, i7 = 0;
            for (let a8 in e8) a8 !== n6 && (i7++, r6 += e8[a8] * t6(a8));
            return i7 || !n6 ? Math.min(1, Math.max(0, r6)) : 1;
          }, r5 = e7.toggle ? Ce2(e7.toggle) : null;
          return (r5 ? r5.invert ? 1 - this.alpha(r5.id) : this.alpha(r5.id) : 1) * (e7.show ? n5(e7.show, r5 ? Se2 : void 0) : 1) * (e7.toggle_show ? n5(e7.toggle_show) : 1) * (e7.hide ? 1 - n5(e7.hide) : 1);
        }
      };
      Oe2 = () => ({ yaw: 0.27, pitch: 0.22, roll: 0.5, bulge: 0.6, hair: { front: [140, 11, 0.022, 70, 7], back: [48, 5.5, 0.06, 24, 3.5] }, hair_limit: 0.25, wind: 1, breath: 1, sway: 1, brow: 0.06, body: { yaw: 0.35, roll: 0.3, breath: 1, bust: 0 } });
      ke2 = 0.3;
      Q3 = { top: 0.5, curve: 1.3, freq: 1.1, damp: 0.2, drive: 1, limit: 0.35, body: 0.75, bodyBlur: 0.25, bridge: 0.12 };
      Ne2 = () => ({ x: 0, vx: 0, px: 0, pvx: 0, ax: 0, started: false });
      Ke = null;
      qe = null;
      Xe = `#version 300 es
in vec2 aPos; in vec2 aUv; uniform vec4 uView; out vec2 vUv; out vec2 vPos;
void main(){ vUv=aUv; vPos=aPos; vec2 p=aPos*uView.xy+uView.zw; gl_Position=vec4(p.x,-p.y,0.,1.); }`;
      Ze = `#version 300 es
precision mediump float; in vec2 vUv; in vec2 vPos; uniform sampler2D uTex; uniform float uAlpha; uniform float uCut; out vec4 o;
uniform int uMode; uniform sampler2D uMask; uniform highp ivec2 uMaskOff; uniform vec4 uMaskSel; uniform float uSoft; uniform vec4 uLight;
uniform vec4 uEyes[2]; uniform float uZone;
void main(){ vec4 c=texture(uTex,vUv); if(c.a<uCut) discard;
  if(uMode==1){ o=vec4(c.a); return; }
  if(uMode==7){ float z=0.;
    for(int i=0;i<2;i++){ vec2 q=abs(vUv-uEyes[i].xy)/uEyes[i].zw; q*=q; q*=q; z=max(z,1.-smoothstep(1.,${i.soft.toFixed(2)},sqrt(sqrt(q.x+q.y)))); }
    o=c*mix(uAlpha,uZone,z); return; }
  if(uMode==3){ float a=c.a*uAlpha; o=vec4(0.48*a,0.76*a,0.68*a,0.); return; }
  if(uMode==4){
    vec2 q=(vPos-uLight.xy)/uLight.zw;
    float arch=q.y+0.24*q.x*q.x;
    float band=exp(-arch*arch*44.0)*exp(-q.x*q.x*1.35);
    float s1=0.5+0.5*sin(q.x*16.0+0.4)*cos(q.x*27.0-0.5);
    float notch=0.22+0.78*pow(s1,1.35);
    float lum=dot(c.rgb,vec3(0.299,0.587,0.114));
    float inkKeep=smoothstep(0.09,0.24,lum);
    float whiteGuard=1.0-0.55*smoothstep(0.78,0.98,lum);
    float g=band*notch*inkKeep*whiteGuard*c.a*uAlpha;
    vec3 tint=mix(c.rgb,vec3(1.0,0.99,0.97),0.46);
    o=vec4(tint*g,0.); return;
  }
  if(uMode==5){
    float dir=uLight.w;
    float nx=(vPos.x-uLight.x)/max(1.0,uLight.z);
    float side=smoothstep(0.18,1.05,nx*dir);
    float vig=smoothstep(1.30,0.20,abs((vPos.y-uLight.y)/max(1.0,uLight.z)));
    float a=side*vig*c.a*uAlpha;
    o=vec4(0.42*a,0.72*a,0.66*a,0.); return;
  }
  if(uMode==6){
    float ty=(vPos.y-uLight.y)/max(1.0,uLight.w);
    float topBand=(1.0-smoothstep(0.02,0.26,ty))*smoothstep(-0.10,0.02,ty);
    float a=topBand*c.a*uAlpha;
    o=vec4(0.52*a,0.64*a,0.44*a,0.); return;
  }
  if(uMode==2){ highp ivec2 q=ivec2(gl_FragCoord.xy)-uMaskOff, n=textureSize(uMask,0);
    float m=all(greaterThanEqual(q,ivec2(0)))&&all(lessThan(q,n))?dot(texelFetch(uMask,q,0),uMaskSel):0.;
    c*=mix(step(.5,m),m,uSoft); }
  o=c*uAlpha; }`;
      Qe = [0.12, 0.5];
      $e = 0.04;
      et = 0.055;
      tt = 0.3;
      nt = 0.65;
      rt = 0.35;
      it = 0.4;
      at = (e7, t6, n5) => {
        if (n5 <= e7[0]) return t6[0];
        for (let r5 = 1; r5 < e7.length; r5++) if (n5 <= e7[r5]) return t6[r5 - 1] + (t6[r5] - t6[r5 - 1]) * (n5 - e7[r5 - 1]) / (e7[r5] - e7[r5 - 1]);
        return t6[t6.length - 1];
      };
      ot = (e7, t6) => 1 - n(0, (e7[2] - e7[0]) * 0.45, Math.max(e7[0] - t6, t6 - e7[2], 0));
      st = (e7) => (e7[3] - e7[1]) * 1.6 + 6;
      ut = [0.5, 0.85];
      dt = class {
        gl;
        canvas;
        model;
        anchorModel = null;
        layers = [];
        byId = /* @__PURE__ */ new Map();
        bangs = null;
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
        uLight;
        uEyes;
        uZone;
        maskFb = null;
        maskTex = null;
        maskSize = [0, 0];
        chains = { front: [q3(), q3()], back: [q3(), q3()], side: [q3(), q3()] };
        hairField = ne3();
        jelly = { L: Y3(), R: Y3() };
        hairBuf = /* @__PURE__ */ new Float64Array(12);
        shadowVerts = null;
        lastHead = { x: 0, y: 0, roll: 0 };
        drive = { x: 0, y: 0, vx: 0, vy: 0, ax: 0, ay: 0, started: false };
        sway = Ne2();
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
        actS = 1;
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
        fbHemMode = `none`;
        fbSkirtTop;
        hasSplitSkirt = false;
        pv = { roll: NaN, yaw: NaN, cr: NaN, dp: NaN, mx: NaN, hs: NaN, tilt: NaN, aw: 0, cw: 1, sw: 0, aa: 0, ca: 1, sa: 0, x: 0, y: 0, dip: 0 };
        maxDpr = 2;
        size = null;
        physicsScale = 1;
        fx = K3;
        hidden = /* @__PURE__ */ new Set();
        tuning = p();
        bangsDepth = 0;
        rig = Oe2();
        expr = {};
        smileShown = 0;
        smileEyes = 0;
        smileEyesOn = false;
        smileEyesDrawn = 0;
        smileEyesW = 0;
        reactSmile = 0;
        toggleStore = new we2();
        _browStyle = null;
        lashSpring = new be2();
        lidCurveActive = false;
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
        openShut = false;
        nasal = {};
        chainRuns = [];
        get chained() {
          return this.chainRuns.length > 0;
        }
        bodyHidden = false;
        headHidden = false;
        lastView = [1, 1, 0, 0, 1, 1];
        constructor(e7) {
          this.canvas = e7;
          let t6 = e7.getContext(`webgl2`, { premultipliedAlpha: true, alpha: true, antialias: true, preserveDrawingBuffer: true, stencil: true });
          if (!t6) throw Error(`this browser has no WebGL2`);
          this.gl = t6;
          let n5 = (e8, n6) => {
            let r6 = t6.createShader(e8);
            if (t6.shaderSource(r6, n6), t6.compileShader(r6), !t6.getShaderParameter(r6, t6.COMPILE_STATUS)) throw Error(t6.getShaderInfoLog(r6) || `shader`);
            return r6;
          }, r5 = t6.createProgram();
          t6.attachShader(r5, n5(t6.VERTEX_SHADER, Xe)), t6.attachShader(r5, n5(t6.FRAGMENT_SHADER, Ze)), t6.bindAttribLocation(r5, 0, `aPos`), t6.bindAttribLocation(r5, 1, `aUv`), t6.linkProgram(r5), this.prog = r5, this.uView = t6.getUniformLocation(r5, `uView`), this.uAlpha = t6.getUniformLocation(r5, `uAlpha`), this.uTex = t6.getUniformLocation(r5, `uTex`), this.uCut = t6.getUniformLocation(r5, `uCut`), this.uMode = t6.getUniformLocation(r5, `uMode`), this.uMaskOff = t6.getUniformLocation(r5, `uMaskOff`), this.uMaskSel = t6.getUniformLocation(r5, `uMaskSel`), this.uSoft = t6.getUniformLocation(r5, `uSoft`), this.uLight = t6.getUniformLocation(r5, `uLight`), this.uEyes = t6.getUniformLocation(r5, `uEyes`), this.uZone = t6.getUniformLocation(r5, `uZone`), t6.useProgram(r5), t6.uniform1i(t6.getUniformLocation(r5, `uMask`), 1);
        }
        async load(e7, { png: t6 = false, pack: n5 = true, signal: r5, onImage: i7, keepMotion: a8 } = {}) {
          let { file: o7, base: s8, query: c8 } = B3(e7), l7 = await fetch(o7 + (c8 ? `?${c8}` : ``), { cache: `no-store`, signal: r5 });
          if (!l7.ok) throw Object.assign(/* @__PURE__ */ Error(l7.status === 404 ? `model not found` : `model.json ${l7.status}`), { status: l7.status });
          let u8 = await l7.text();
          if (u8.length > O.modelJson) throw k(`too-large`, `model.json is larger than ${O.modelJson} bytes`);
          let d6 = re(JSON.parse(u8)), f7 = d6.tex;
          if (!f7) {
            let e8 = JSON.stringify(d6.layers) + (l7.headers.get(`last-modified`) || ``), t7 = 0;
            for (let n6 = 0; n6 < e8.length; n6++) t7 = t7 * 31 + e8.charCodeAt(n6) | 0;
            f7 = (t7 >>> 0).toString(36);
          }
          let p7 = `?v=${f7}${c8 ? `&${c8}` : ``}`, m8 = d6.keyforms ? fetch(s8 + d6.keyforms + p7, { signal: r5 }).then(async (e8) => {
            let t7 = e8.ok ? await e8.text() : ``;
            return t7 && t7.length <= O.keyforms ? JSON.parse(t7) : void 0;
          }).catch(() => void 0) : void 0, h7 = t6 || !n5 ? null : await H3(V3(e7, f7), r5), g7 = (e8) => r5 ? W3(s8 + e8 + p7, r5) : G3(s8 + e8 + p7);
          await this.loadModel(d6, (e8) => {
            let t7 = h7?.get(e8);
            return t7 ? U3(t7) : g7(e8);
          }, { png: t6, keyforms: m8, signal: r5, onImage: i7, keepMotion: a8 });
        }
        async loadModel(e7, t6, { png: n5 = false, keyforms: r5, signal: i7, onImage: a8, keepMotion: o7 = false } = {}) {
          let s8 = re(e7), c8 = Je(s8) ? Ye() : void 0, l7 = 0, u8 = 0, d6 = (e8) => (a8?.(++u8, l7), e8), [f7, p7] = await Promise.all([Promise.all(s8.layers.map(async (e8) => {
            let r6 = (r7) => (l7++, t6(e8.webp && !n5 ? r7.replace(/\.png$/, `.webp`) : r7).then(d6)), [i8, a9, o8, s9, c9] = await Promise.all([r6(e8.texture), Promise.all((e8.frames || []).map(r6)), e8.mask ? r6(e8.mask) : void 0, e8.talk ? r6(e8.talk) : void 0, e8.brow_tex ? r6(e8.brow_tex) : void 0]);
            return { main: i8, frames: a9, mask: o8, talk: s9, brows: c9 };
          })), r5, c8]);
          if (i7?.aborted) throw i7.reason;
          let m8 = Math.min(O.texture, this.gl?.getParameter(this.gl.MAX_TEXTURE_SIZE) || O.texture), h7 = 0;
          for (let e8 of f7) for (let t7 of [e8.main, ...e8.frames, e8.mask, e8.talk, e8.brows]) {
            if (!t7) continue;
            let e9 = t7.naturalWidth || t7.width, n6 = t7.naturalHeight || t7.height;
            if (e9 > m8 || n6 > m8 || (h7 += e9 * n6) > O.texels) throw k(`too-large`, `this model's images are too large (${e9} x ${n6}: ${m8} px a side and ${O.texels} pixels in all at most)`);
          }
          this.install(s8, f7, p7, o7);
        }
        install(e7, t6, n5, r5 = false) {
          let i7 = this.gl, a8 = { ...this, drive: { ...this.drive }, sway: { ...this.sway }, chains: Object.fromEntries(Object.entries(this.chains).map(([e8, t7]) => [e8, t7.map((e9) => ({ ...e9 }))])) }, o7 = [];
          for (let e8 = 0; e8 < 8 && i7.getError(); e8++) ;
          try {
            this.build(e7, t6, n5, o7);
            for (let e8 = 0, t7; e8 < 8 && (t7 = i7.getError()); e8++) if (t7 === i7.OUT_OF_MEMORY) throw k(`too-large`, `the GPU ran out of memory for this model`);
          } catch (e8) {
            throw this.freeLayers(o7), Object.assign(this, a8), e8;
          }
          r5 && this.carryMotion(a8), this.freeLayers(a8.layers), this.freeMask();
        }
        carryMotion(e7) {
          for (let [t7, n6] of Object.entries(e7.chains)) this.chains[t7]?.forEach((e8, t8) => {
            n6[t8] && Object.assign(e8, n6[t8]);
          });
          let t6 = new Map(e7.chainRuns.map((e8) => [e8.def.id, e8]));
          for (let e8 of this.chainRuns) {
            let n6 = t6.get(e8.def.id);
            n6 && n6.p.length === e8.p.length && (e8.p.set(n6.p), e8.q.set(n6.q), e8.disp.set(n6.disp), e8.beta.set(n6.beta), e8.W = [...n6.W], e8.V = [...n6.V], e8.acc = [...n6.acc], e8.rho = n6.rho, e8.started = n6.started, e8.moving = n6.moving, e8.phase = n6.phase);
          }
          Object.assign(this, { lastHead: { ...e7.lastHead }, drive: { ...e7.drive }, body: { ...e7.body }, bust: { ...e7.bust }, fbm: { ...e7.fbm }, sway: { ...e7.sway }, crouch: e7.crouch, dip: e7.dip, expr: { ...e7.expr }, smileShown: e7.smileShown, smileEyes: e7.smileEyes, smileEyesOn: e7.smileEyesOn, smileEyesDrawn: e7.smileEyesDrawn, smileEyesW: e7.smileEyesW, reactSmile: e7.reactSmile, hairField: re3(e7.hairField), jelly: { L: { ...e7.jelly.L }, R: { ...e7.jelly.R } } }), this.lashSpring.carry(e7.lashSpring), this.toggleStore.carry(e7.toggleStore), this.soft && e7.soft && this.soft.carry(e7.soft, this.time, ge3(this.tuning).cheek);
          let n5 = this.soft?.hasCheeks ?? !!this.soft?.shifts.some((e8) => e8.kind === `cheek`), r5 = (e8) => !this.model?.expressions || this.model.expressions.some((t7) => t7.id === e8);
          this.reactFaces = n5 ? e7.reactFaces.filter((e8) => r5(e8.id)).map((e8) => ({ ...e8 })) : [], this.pressN = n5 ? e7.pressN : 0, this.runFace = n5 && e7.runFace !== null && this.model?.expressions?.some((t7) => t7.id === e7.runFace) ? e7.runFace : null, this.ownFace = n5 ? e7.ownFace : null, this.pv.roll = NaN;
        }
        build(e7, t6, n5, r5) {
          this.model = e7, this.openShut = e7.profile?.eyelids === `open_shut`, this.cold = true;
          let i7 = e7.layers.filter((e8) => (e8.group === `hair_back` || e8.group === `hair_side` || e8.group === `hair_inner`) && !e8.rigid), a8 = e7.anchors;
          this.swayBottom = Math.min(a8.body && a8.hair_bottom_y != null ? a8.hair_bottom_y : a8.bottom_y, i7.length ? Math.max(...i7.map((e8) => e8.y + e8.h)) : a8.bottom_y);
          let o7 = e7.layers.findIndex((e8) => e8.id === `body`);
          this.bodyCover = o7 >= 0 && t6[o7]?.main ? He(t6[o7].main, e7.layers[o7], e7.canvas, a8.face[2] - a8.face[0]) : void 0, this.hairHang = Ue(e7, t6, a8.face[2] - a8.face[0]), this.chainRuns = (e7.rig?.chains || []).map(pt);
          let s8 = e7.layers.find((e8) => e8.role === `mouth`);
          this.frameKind = (s8?.frames || [``, ``, ``]).map((e8, t7) => s8?.visemes?.[t7] || [`closed`, `half`, `open`][t7] || ``);
          let c8 = e7.anchors.jaw;
          this.frameJaw = this.frameKind.map((e8) => c8 && e8 !== `closed` && (e8 !== `half` || c8.open > 0) && c8[e8] || 0);
          let l7 = this.procJaw > 0 ? e7.rig?.jaw ?? this.procJaw : 0;
          if (c8 && l7 > 0 && !this.frameJaw.some((e8) => e8 > 0)) {
            let t7 = e7.anchors.face[3] - e7.anchors.face[1], n6 = { half: 0.45, open: 1, round: 0.7, wide: 0.35 };
            this.frameJaw = this.frameKind.map((e8) => l7 * t7 * (n6[e8] ?? 0));
          }
          this.vis = {}, this.frameKind.forEach((e8, t7) => {
            (e8 === `round` || e8 === `wide` || e8 === `shut`) && (this.vis[e8] = t7);
          });
          let u8 = e7.layers.findIndex((e8) => e8.group === `hair_front`), d6 = u8 >= 0 ? { img: t6[u8].main, def: e7.layers[u8] } : void 0;
          this.bangsDepth = d6?.def.depth ?? 0, e7.layers.forEach((e8, n6) => r5.push(this.buildLayer(e8, t6[n6].main, t6[n6].frames, t6[n6].mask, t6[n6].talk, t6[n6].brows, e8.id === `brows` || e8.role === `expr_brows` || e8.brow_tex ? d6 : void 0))), this.layers = r5, this.byId = new Map(this.layers.map((e8) => [e8.def.id, e8])), this.bangs = r5.filter((e8) => e8.def.group === `hair_front`).reduce((e8, t7) => !e8 || t7.def.w * t7.def.h > e8.def.w * e8.def.h ? t7 : e8, null), this.soft = this.buildSoft(e7), this.nasal = {};
          let f7 = e7.anchors.eyes;
          if (f7 && f7.length >= 2) {
            let n6 = f7.reduce((e8, t7) => e8 + (t7[0] + t7[2]) / 2, 0) / f7.length;
            e7.layers.forEach((r6, i8) => {
              let a9 = r6.role?.startsWith(`iris_`) ? r6.role.slice(5) : ``, o8 = r6.clip ? e7.layers.findIndex((e8) => e8.id === r6.clip) : -1, s9 = o8 >= 0 ? t6[o8].mask : void 0;
              if (!a9 || !r6.range || !s9 || this.nasal[a9]) return;
              let c9 = Ee2(t6[i8].main, r6, s9, e7.layers[o8], n6 > r6.x + r6.w / 2 ? 1 : -1);
              c9 && (this.nasal[a9] = c9);
            });
          }
          for (let e8 of [`L`, `R`]) {
            let t7 = this.layers.find((t8) => t8.def.role === `iris_${e8}`);
            if (t7) for (let n6 of this.layers) n6.def.role === `shine_${e8}` && (n6.irisRef = t7);
          }
          for (let e8 of this.layers) {
            let t7 = e8.def;
            if (t7.role !== `expr` || t7.param && t7.param !== `smile` || !(t7.w > 0 && t7.h > 0)) continue;
            let n6 = /* @__PURE__ */ new Float32Array(8), r6 = false;
            [`L`, `R`].forEach((e9, i8) => {
              let a9 = 1 / 0, o8 = 1 / 0, s9 = -1 / 0, c9 = -1 / 0;
              for (let t8 of this.layers) {
                let n7 = t8.def.role;
                (n7 === `eye_${e9}` || n7 === `lid_${e9}` || n7 === `iris_${e9}` || n7 === `shine_${e9}`) && (a9 = Math.min(a9, t8.def.x), o8 = Math.min(o8, t8.def.y), s9 = Math.max(s9, t8.def.x + t8.def.w), c9 = Math.max(c9, t8.def.y + t8.def.h));
              }
              if (!(s9 > a9 && c9 > o8)) {
                n6.set([-9, -9, 1, 1], 4 * i8);
                return;
              }
              let l8 = 1 + i.margin;
              n6.set([((a9 + s9) / 2 - t7.x) / t7.w, ((o8 + c9) / 2 - t7.y) / t7.h, (s9 - a9) / 2 * l8 / t7.w, (c9 - o8) / 2 * l8 / t7.h], 4 * i8), r6 = true;
            }), r6 && (e8.eyeZone = n6);
          }
          if (this.lidCurveActive = false, this.lidCurve && Te2(e7)) for (let n6 of [`L`, `R`]) {
            let r6 = e7.layers.findIndex((e8) => e8.role === `lid_${n6}`), i8 = r6 >= 0 ? De2(t6[r6].main, e7.layers[r6]) : null;
            if (i8) {
              this.lidCurveActive = true;
              for (let e8 of this.layers) if (e8.def.role === `eye_${n6}` || e8.def.role === `iris_${n6}` || e8.def.role === `shine_${n6}`) {
                e8.pivY = new Float32Array(e8.rest.length / 2);
                for (let t7 = 0; t7 < e8.pivY.length; t7++) e8.pivY[t7] = i8(e8.rest[2 * t7]);
                e8.pivC = i8(e8.def.x + e8.def.w / 2);
              }
            }
          }
          this._browStyle = ve3(e7.brow_style), this.tuning = h(e7), this.rig = { ...Oe2(), ...e7.rig || {}, hair: { ...Oe2().hair, ...e7.rig?.hair || {} }, body: { ...Oe2().body, ...e7.rig?.body || {} } }, this.expr = {}, this.toggleStore = new we2(e7.toggles), this.lashSpring = new be2(), this.resetMouth(), this.talkLeft = 0, this.fb = e7.anchors.body ? S(e7.anchors, e7.canvas) : null, this.hasSplitSkirt = !!this.fb && this.layers.some((e8) => e8.def.role === `skirt`), this.cutBottom = !this.fb && e7.anchors.bottom_y >= e7.canvas[1] - 4, this.resetPhysics(), this.keys = [], this.kfPair = null, this.kfFile = void 0, this.kfBytes = void 0, n5 && oe(n5) ? (this.kfFile = n5, this.prepareKeyforms(n5)) : n5 && console.warn(`LivLiv: keyforms.json is not one this player reads; the character plays on the rig alone`);
        }
        buildSoft(e7) {
          for (let e8 of this.layers) e8.inParts = void 0;
          if (this.reactIds = { key: [], ids: null }, this.runFace = null, this.ownFace = null, this.reactRandom = null, !Je(e7)) return null;
          if (!Ke) throw Error(`the soft parts' code has not come: a model with rig.parts goes in through loadModel`);
          let t6 = Ke, { readParts: n5, withinBudget: r5, fieldOf: i7, seeded: a8, softRandom: o7, REACT_SEED: s8, latticeBox: c8, vertexData: l7, meshSlope: u8, pullSlopes: d6, foldCap: f7 } = t6, p7 = (e8) => console.warn(`LivLiv: ${e8}`), m8 = n5(e7, p7);
          if (!m8.length) return null;
          let h7 = M(e7), g7 = r5(m8.map((e8) => ({ id: e8.id, field: i7(e8), p: e8 })), e7.layers, h7, p7);
          if (!g7.length) return null;
          let _6 = e7.anchors, v6 = _6.eyes ?? [], y6 = v6.length >= 2 ? v6.reduce((e8, t7) => e8 + (t7[0] + t7[2]) / 2, 0) / v6.length : _6.face ? (_6.face[0] + _6.face[2]) / 2 : _6.head.cx, b6 = typeof this.partsSeed == `number` && Number.isFinite(this.partsSeed) ? this.partsSeed : null, x6 = new t6.SoftRig(g7.map((e8) => e8.p), _6.head.cx, this.time, b6 === null ? o7() : a8(b6), g7.map((e8) => e8.field), y6);
          this.reactRandom = b6 === null ? o7() : a8(b6 ^ s8);
          for (let e8 of this.layers) {
            let [t7, n6, r6, i8] = c8(e8.def, h7), a9 = [];
            x6.runs.forEach((o8, s9) => {
              let c9 = o8.part.field, [u9, d7, f8, p8] = c9.box;
              if (u9 > r6 || f8 < t7 || d7 > i8 || p8 < n6 || o8.def.avoid.includes(e8.def.group)) return;
              let m9 = [], h8 = [];
              for (let t8 = 0; t8 < e8.rest.length / 2; t8++) {
                let n7 = e8.rest[2 * t8], r7 = e8.rest[2 * t8 + 1];
                if (n7 < u9 || n7 > f8 || r7 < d7 || r7 > p8) continue;
                let i9 = c9.at(n7, r7);
                i9 > 1e-3 && (m9.push(t8), l7(o8, n7, r7, i9, h8));
              }
              m9.length && a9.push({ k: s9, i: Int32Array.from(m9), d: Float32Array.from(h8) });
            }), a9.length && (e8.inParts = a9);
          }
          let S6 = /* @__PURE__ */ new Map(), C6 = /* @__PURE__ */ new Map();
          for (let e8 of this.layers) for (let t7 of e8.inParts ?? []) {
            if (x6.runs[t7.k].kind !== `cheek`) continue;
            let n6 = new Float32Array(e8.rest.length / 2);
            for (let e9 = 0; e9 < t7.i.length; e9++) n6[t7.i[e9]] = t7.d[4 * e9];
            S6.set(t7.k, Math.max(S6.get(t7.k) ?? 0, u8(e8.rest, e8.tri, n6))), C6.set(t7.k, d6(e8.rest, e8.tri, n6, C6.get(t7.k)));
          }
          for (let [e8, t7] of S6) {
            let n6 = x6.runs[e8];
            n6.kind !== `ear` && (n6.cap = f7(t7), n6.caps = Float64Array.from(C6.get(e8), f7));
          }
          return x6;
        }
        get parts() {
          return (this.soft?.runs ?? []).map((e7) => ({ id: e7.part.id, kind: e7.part.kind }));
        }
        prepareKeyforms(e7) {
          let t6 = this.kfBytes ??= /* @__PURE__ */ new Map(), r5 = (e8) => {
            let n5 = t6.get(e8);
            if (!n5) {
              let r6 = atob(e8);
              n5 = new Uint8Array(r6.length);
              for (let e9 = 0; e9 < r6.length; e9++) n5[e9] = r6.charCodeAt(e9);
              t6.set(e8, n5);
            }
            return n5;
          }, i7 = { params: this.params, body: { ...this.body }, bust: { ...this.bust }, mouthW: this.mouthW, smile: this.smileShown, chains: Object.values(this.chains).map((e8) => e8.map((e9) => ({ ...e9 }))) }, a8 = this.rig.body, o7 = this.tuning.turn;
          e7.keys.forEach((t7, i8) => {
            let s8 = { ...e(), [t7.param]: t7.value };
            this.params = s8, this.body = { yaw: s8.bodyX + s8.angleX * a8.yaw * o7, roll: s8.bodyZ + s8.angleZ * this.rig.body.roll * o7 };
            for (let e8 of Object.values(this.chains)) for (let t8 of e8) Object.assign(t8, q3());
            Object.assign(this.bust, { x: 0, y: 0, vx: 0, vy: 0 }), this.mouthW = [1, 0, 0], this.smileShown = 0, this.kfOff = true;
            let c8 = this.fx;
            this.fx = K3, this.deform(), this.kfOff = false, this.fx = c8;
            for (let a9 of this.layers) {
              let o8 = Object.hasOwn(t7.fields, a9.def.id) ? a9.def.id : a9.def.group === `head` ? `head` : a9.def.group.startsWith(`hair`) ? `hair` : a9.def.group === `body` && ((e8) => !!t7.fields[e8] || !!t7.same?.includes(e8))(`torso`) ? `torso` : a9.def.id, s9 = t7.fields[o8] ?? (t7.same?.includes(o8) ? t7.fields.head : void 0);
              if (a9.kf ||= [], !s9) {
                a9.kf[i8] = null;
                continue;
              }
              let c9 = r5(s9), l8 = new Int16Array(c9.buffer, c9.byteOffset, c9.byteLength >> 1), u8 = e7.mask?.[o8] ? r5(e7.mask[o8]) : void 0, d6 = new Float32Array(a9.rest.length);
              for (let t8 = 0; t8 < d6.length; t8 += 2) {
                let [r6, i9] = se(l8, e7, a9.rest[t8], a9.rest[t8 + 1]), o9 = u8 ? ce(u8, e7, a9.rest[t8], a9.rest[t8 + 1]) : 1;
                d6[t8] = (a9.rest[t8] + r6 - a9.out[t8]) * o9, d6[t8 + 1] = (a9.rest[t8 + 1] + i9 - a9.out[t8 + 1]) * o9;
              }
              a9.kf[i8] = d6;
            }
            let l7 = t7.param === `angleY`;
            this.keys.push({ param: t7.param, value: t7.value, scale: o7 * (l7 ? this.tuning.nod : 1) / (e7.turn * (l7 ? e7.nod : 1)) });
          }), this.params = i7.params, this.body = i7.body, Object.assign(this.bust, i7.bust), this.mouthW = i7.mouthW, this.smileShown = i7.smile, Object.values(this.chains).forEach((e8, t7) => e8.forEach((e9, n5) => Object.assign(e9, i7.chains[t7][n5]))), this.kfPair = e7.interp === `hermite` ? this.keys.map((e8) => this.keys.findIndex((t7) => t7.param === e8.param && e8.param !== `diag` && t7.value === -e8.value)) : null;
        }
        dispose() {
          this.anchorModel = null, this.freeLayers(this.layers), this.freeMask(), this.pickFb &&= (this.gl.deleteFramebuffer(this.pickFb), null), this.layers = [], this.bangs = null;
        }
        freeLayers(e7) {
          let t6 = this.gl;
          for (let n5 of e7) t6.deleteTexture(n5.tex), n5.frames.forEach((e8) => t6.deleteTexture(e8)), n5.mask && t6.deleteTexture(n5.mask), n5.talk && t6.deleteTexture(n5.talk), n5.browTex && t6.deleteTexture(n5.browTex), t6.deleteVertexArray(n5.vao), t6.deleteBuffer(n5.pos), t6.deleteBuffer(n5.uvs), t6.deleteBuffer(n5.tris);
        }
        freeMask() {
          let e7 = this.gl;
          this.maskFb && (e7.deleteFramebuffer(this.maskFb), e7.deleteTexture(this.maskTex), this.maskFb = this.maskTex = null, this.maskSize = [0, 0]);
        }
        texture(e7) {
          let t6 = this.gl, n5 = t6.createTexture();
          t6.bindTexture(t6.TEXTURE_2D, n5), t6.pixelStorei(t6.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
          try {
            t6.texImage2D(t6.TEXTURE_2D, 0, t6.RGBA, t6.RGBA, t6.UNSIGNED_BYTE, e7);
          } catch (e8) {
            throw t6.deleteTexture(n5), e8;
          }
          return t6.generateMipmap(t6.TEXTURE_2D), t6.texParameteri(t6.TEXTURE_2D, t6.TEXTURE_MIN_FILTER, t6.LINEAR_MIPMAP_LINEAR), t6.texParameteri(t6.TEXTURE_2D, t6.TEXTURE_MAG_FILTER, t6.LINEAR), t6.texParameteri(t6.TEXTURE_2D, t6.TEXTURE_WRAP_S, t6.CLAMP_TO_EDGE), t6.texParameteri(t6.TEXTURE_2D, t6.TEXTURE_WRAP_T, t6.CLAMP_TO_EDGE), n5;
        }
        buildLayer(e7, t6, n5, r5, i7, a8, o7) {
          let s8 = this.gl, c8 = this.model.anchors, l7 = this.model.layers.some((e8) => e8.id === `brows`), u8 = M(this.model), d6 = Math.floor(e7.x / u8), f7 = Math.floor(e7.y / u8), p7 = Math.ceil((e7.x + e7.w) / u8) - d6, m8 = Math.ceil((e7.y + e7.h) / u8) - f7, h7 = Ge([t6, ...n5], p7, m8, (e7.x - d6 * u8) / u8, (e7.y - f7 * u8) / u8, e7.w / u8, e7.h / u8), g7 = new Int32Array((p7 + 1) * (m8 + 1)).fill(-1), _6 = [], v6 = [], y6 = [], b6 = (t7, n6) => {
            let r6 = n6 * (p7 + 1) + t7;
            if (g7[r6] < 0) {
              g7[r6] = _6.length / 2;
              let i8 = (d6 + t7) * u8, a9 = (f7 + n6) * u8;
              _6.push(i8, a9), v6.push((i8 - e7.x) / e7.w, (a9 - e7.y) / e7.h);
            }
            return g7[r6];
          };
          for (let e8 = 0; e8 < m8; e8++) for (let t7 = 0; t7 < p7; t7++) {
            if (!h7[e8 * p7 + t7]) continue;
            let n6 = b6(t7, e8), r6 = b6(t7 + 1, e8), i8 = b6(t7, e8 + 1), a9 = b6(t7 + 1, e8 + 1);
            y6.push(n6, r6, i8, r6, a9, i8);
          }
          let x6 = _6.length / 2, S6 = new Float32Array(_6), C6 = new Float32Array(x6), T6 = new Float32Array(x6), E5 = new Float32Array(x6), D6 = new Float32Array(x6), O6 = this.bodyCover && e7.group !== `head` && e7.group !== `body` ? new Float32Array(x6) : void 0, k6 = new Float32Array(x6), j6 = new Float32Array(x6), M6 = new Int8Array(x6).fill(-1), N6 = new Float32Array(x6), P5 = new Float32Array(x6), F5 = new Float32Array(x6).fill(1 / 0), I4 = new Float32Array(x6), L4 = this.neckFollow > 0 && e7.group === `body` ? new Float32Array(x6) : void 0, R5 = this.model.rig?.neck, z6 = R5 && R5.twist > 0 && e7.group === `body` ? new Float32Array(x6) : void 0, B5 = o7 && (e7.id === `brows` || e7.role === `expr_brows`) ? We(t6, e7, o7.img, o7.def, S6, u8) : void 0, V5 = o7 && a8 ? We(a8, e7, o7.img, o7.def, S6, u8) : void 0, H6 = B5 || V5 ? new Float32Array(5 * x6) : void 0, U6 = c8.face[2] - c8.face[0], W6 = c8.head, G5 = c8.neck_y - 0.1 * W6.ry, K6 = Math.max(1, (c8.body && c8.hair_bottom_y != null ? c8.hair_bottom_y : c8.bottom_y) - G5), ee4 = c8.neck_y + Q3.top * W6.ry, q6 = this.swayBottom - ee4;
          for (let t7 = 0; t7 < x6; t7++) {
            let n6 = S6[2 * t7], r6 = S6[2 * t7 + 1], i8 = Math.hypot((n6 - W6.cx) / W6.rx, (r6 - W6.cy) / W6.ry);
            k6[t7] = e7.group === `head` ? e7.depth : e7.group === `hair_front` ? e7.depth * n(e7.fall_end ?? 1, e7.fall ?? 0.55, i8) : e7.depth * n(e7.fall_end ?? 1, e7.fall_end === void 0 ? 0.7 : e7.fall ?? 0.7, i8);
            let a9 = 1 - n(c8.neck_y + 0.05 * W6.ry, c8.neck_y + 1.1 * W6.ry, r6), s9 = Math.min(1, Math.max(0, (r6 - G5) / K6)), d7 = n(0, 0.55, s9), f8 = n(0.25, 1, s9) ** 1.3, p8 = n(0.95, 0.7, i8) * (1 - n(c8.neck_y - 0.2 * W6.ry, c8.neck_y + 0.3 * W6.ry, r6)), m9 = n(c8.hair_root_y + 0.25 * W6.ry, W6.cy + 0.7 * W6.ry, r6);
            if (e7.group === `head` ? C6[t7] = 1 : e7.group === `body` ? C6[t7] = 0 : (C6[t7] = p8 + (1 - p8) * a9, T6[t7] = p8 * m9 + (1 - p8) * d7, E5[t7] = p8 * m9 * m9 + (1 - p8) * f8, P5[t7] = p8, e7.group === `hair_inner` && (C6[t7] *= 0.5, T6[t7] *= 0.35, E5[t7] *= 0.35), O6 && (O6[t7] = (1 - p8) * Be2(this.bodyCover, n6, r6) * n(c8.neck_y - 0.1 * W6.ry, c8.neck_y + 0.35 * W6.ry, r6)), D6[t7] = Re2(this.hairHang, Math.round(n6 / u8), Math.round(r6 / u8)) ? Fe2(r6, ee4, q6, p8, Be2(this.bodyCover, n6, r6)) : 0), H6 && o7) {
              let e8 = 5 * t7;
              H6[e8] = o7.def.depth * n(1, o7.def.fall ?? 0.55, i8), H6[e8 + 1] = p8 + (1 - p8) * a9, H6[e8 + 2] = p8 * m9 + (1 - p8) * d7, H6[e8 + 3] = p8 * m9 * m9 + (1 - p8) * f8, H6[e8 + 4] = p8;
            }
            let h8 = e7.group === `hair_side` || e7.group === `hair_front`, g8 = this.chinFollow && e7.role === `mouth`;
            if ((e7.id === `face` || e7.role === `expr` || h8 || g8 || e7.role === `neck_shadow`) && c8.jaw && this.frameJaw.some((e8) => e8 > 0)) {
              let e8 = n(c8.jaw.top - 0.02 * W6.ry, c8.jaw.chin, r6) * (h8 ? 1 - n(c8.jaw.chin, c8.jaw.chin + 0.15 * W6.ry, r6) : 1), i9 = 1 - n(0.22 * U6, 0.5 * U6, Math.abs(n6 - W6.cx));
              I4[t7] = e8 * i9;
            }
            if (e7.role === `neck_shadow` && c8.jaw) {
              let e8 = 1 - n(c8.jaw.chin, c8.jaw.chin + tt * (c8.face[3] - c8.face[1]), r6);
              C6[t7] = e8, I4[t7] *= e8;
            }
            if (this.chinFollow && e7.group === `body` && c8.jaw) {
              let e8 = c8.face[3] - c8.face[1], i9 = (1 - n(c8.jaw.chin, c8.jaw.chin + this.chinNeck * e8, r6)) * (1 - n(this.chinNeckX[0] * U6, this.chinNeckX[1] * U6, Math.abs(n6 - W6.cx)));
              if (i9 > 0 && (C6[t7] = i9, this.frameJaw.some((e9) => e9 > 0))) {
                let e9 = n(c8.jaw.top - 0.02 * W6.ry, c8.jaw.chin, r6);
                I4[t7] = e9 * (1 - n(0.22 * U6, 0.5 * U6, Math.abs(n6 - W6.cx))) * i9;
              }
            }
            if (L4) {
              let e8 = c8.face[3] - c8.face[1];
              L4[t7] = Math.max(0, this.neckFollow * (1 - n(c8.neck_y, c8.neck_y + this.neckFollowY * e8, r6)) * (1 - n(this.neckFollowX[0] * U6, this.neckFollowX[1] * U6, Math.abs(n6 - W6.cx))) - C6[t7]);
            }
            if (z6 && R5) {
              let e8 = c8.face[3] - c8.face[1], i9 = c8.jaw?.chin ?? c8.neck_y;
              z6[t7] = Math.max(0, R5.twist * (1 - n(i9, i9 + (R5.reach ?? 0.45) * e8, r6)) * (1 - n(this.chinNeckX[0] * U6, this.chinNeckX[1] * U6, Math.abs(n6 - W6.cx))) - C6[t7]);
            }
            !c8.brows || e7.group !== `head` || (e7.role || ``).startsWith(`iris_`) || l7 && e7.id !== `brows` || c8.brows.forEach((e8, i9) => {
              let a10 = c8.brow_lines?.[i9];
              if (!e8 || !a10) return;
              let o8 = ct(e8, a10, n6, r6);
              if (o8 > j6[t7]) {
                j6[t7] = o8, M6[t7] = i9, F5[t7] = a10.cap ? at(a10.x, a10.cap, n6) : 1 / 0;
                let r7 = Math.max(1e-3, e8[2] - e8[0]), s10 = Math.min(1, Math.max(0, (n6 - e8[0]) / r7));
                N6[t7] = (e8[0] + e8[2]) * 0.5 < c8.head.cx ? 1 - s10 : s10;
              }
            });
          }
          let te5 = e7.bones?.length ? this.skinOf(e7.bones, S6) : void 0;
          te5 && !e7.bones.every((e8) => this.chainRuns.find((t7) => t7.def.id === e8)?.def.reach !== void 0) && (T6.fill(0), E5.fill(0)), e7.rigid && (T6.fill(0), E5.fill(0));
          let J6 = H6 && o7?.def.bones?.length ? this.skinOf(o7.def.bones, S6) : void 0;
          if (H6 && J6) for (let e8 = 0; e8 < x6; e8++) H6[5 * e8 + 2] = 0, H6[5 * e8 + 3] = 0;
          let Y6 = s8.createVertexArray();
          s8.bindVertexArray(Y6);
          let ne5 = s8.createBuffer();
          s8.bindBuffer(s8.ARRAY_BUFFER, ne5), s8.bufferData(s8.ARRAY_BUFFER, S6, s8.DYNAMIC_DRAW), s8.enableVertexAttribArray(0), s8.vertexAttribPointer(0, 2, s8.FLOAT, false, 0, 0);
          let re4 = s8.createBuffer();
          s8.bindBuffer(s8.ARRAY_BUFFER, re4), s8.bufferData(s8.ARRAY_BUFFER, new Float32Array(v6), s8.STATIC_DRAW), s8.enableVertexAttribArray(1), s8.vertexAttribPointer(1, 2, s8.FLOAT, false, 0, 0);
          let ie4 = s8.createBuffer();
          s8.bindBuffer(s8.ELEMENT_ARRAY_BUFFER, ie4);
          let X6 = new Uint32Array(y6);
          s8.bufferData(s8.ELEMENT_ARRAY_BUFFER, X6, s8.STATIC_DRAW), s8.bindVertexArray(null);
          let ae4 = [], Z6 = (e8) => {
            let t7 = this.texture(e8);
            return ae4.push(t7), t7;
          }, oe4, se4, ce4, le4, ue4;
          try {
            oe4 = Z6(t6), se4 = n5.map(Z6), ce4 = r5 && Z6(r5), le4 = i7 && Z6(i7), ue4 = a8 && Z6(a8);
          } catch (e8) {
            throw ae4.forEach((e9) => s8.deleteTexture(e9)), s8.deleteVertexArray(Y6), s8.deleteBuffer(ne5), s8.deleteBuffer(re4), s8.deleteBuffer(ie4), e8;
          }
          return { def: e7, tex: oe4, frames: se4, mask: ce4, talk: le4, browTex: ue4, vao: Y6, pos: ne5, uvs: re4, tris: ie4, count: y6.length, rest: S6, out: new Float32Array(S6.length), tri: X6, tw: t6.naturalWidth || t6.width, th: t6.naturalHeight || t6.height, wHead: C6, wPhys1: T6, wPhys2: E5, wSway: D6, wHold: O6, dep: k6, wBrow: j6, browSide: M6, browU: N6, browCap: F5, wFront: P5, wJaw: I4, wNeck: L4, wTwist: z6, fol: B5, folB: V5, alt: H6, outB: V5 ? new Float32Array(S6.length) : void 0, stencilRef: 0, soft: 0, maskCh: -1, skin: te5, altSkin: J6 };
        }
        skinOf(e7, t6) {
          let n5 = e7.map((e8) => this.chainRuns.findIndex((t7) => t7.def.id === e8)).filter((e8) => e8 >= 0);
          if (!n5.length) return;
          let r5 = t6.length / 2, i7 = n5.length, a8 = { B: i7, c: new Int16Array(r5 * i7), seg: new Int16Array(r5 * i7), t: new Float32Array(r5 * i7), ux: new Float32Array(r5 * i7), uy: new Float32Array(r5 * i7), w: new Float32Array(r5 * i7), sum: new Float32Array(r5) };
          for (let e8 = 0; e8 < r5; e8++) {
            let r6 = t6[2 * e8], o7 = t6[2 * e8 + 1], s8 = 0;
            n5.forEach((t7, n6) => {
              let c9 = this.chainRuns[t7], l8 = c9.R, u8 = l8.length / 2, d6 = 1 / 0, f7 = 0, p7 = 0;
              for (let e9 = 0; e9 < u8 - 1; e9++) {
                let t8 = l8[2 * e9], n7 = l8[2 * e9 + 1], i8 = l8[2 * e9 + 2] - t8, a9 = l8[2 * e9 + 3] - n7, s9 = i8 * i8 + a9 * a9 || 1, c10 = ((r6 - t8) * i8 + (o7 - n7) * a9) / s9;
                e9 > 0 && (c10 = Math.max(0, c10)), e9 < u8 - 2 && (c10 = Math.min(1, c10));
                let m9 = t8 + i8 * c10, h8 = n7 + a9 * c10, g8 = Math.hypot(r6 - m9, o7 - h8);
                g8 < d6 && (d6 = g8, f7 = e9, p7 = c10);
              }
              let m8 = e8 * i7 + n6, h7 = f7, g7 = Math.min(1, p7), _6 = l8[2 * h7] + (l8[2 * h7 + 2] - l8[2 * h7]) * g7, v6 = l8[2 * h7 + 1] + (l8[2 * h7 + 3] - l8[2 * h7 + 1]) * g7, y6 = c9.def.sigma ?? 40;
              a8.c[m8] = t7, a8.seg[m8] = h7, a8.t[m8] = p7, a8.ux[m8] = r6 - _6, a8.uy[m8] = o7 - v6, a8.w[m8] = Math.exp(-((d6 / y6) ** 2)) + 1e-6, s8 += a8.w[m8];
            });
            let c8 = 1 / 0, l7 = 1 / 0;
            for (let t7 = 0; t7 < i7; t7++) {
              let n6 = this.chainRuns[a8.c[e8 * i7 + t7]];
              a8.w[e8 * i7 + t7] /= s8, n6.def.reach !== void 0 && (l7 = Math.min(l7, n6.def.reach)), c8 = Math.min(c8, Math.hypot(a8.ux[e8 * i7 + t7], a8.uy[e8 * i7 + t7]));
            }
            if (l7 < 1 / 0) {
              let t7 = 1 - n(l7, 1.6 * l7, c8);
              for (let n6 = 0; n6 < i7; n6++) a8.w[e8 * i7 + n6] *= t7;
            }
            for (let t7 = 0; t7 < i7; t7++) a8.sum[e8] += a8.w[e8 * i7 + t7];
          }
          return a8;
        }
        skinOffset(e7, t6, n5) {
          let r5 = 0, i7 = 0;
          if (e7.sum[t6] < 1e-4) n5[0] = 0, n5[1] = 0;
          else {
            for (let n6 = 0; n6 < e7.B; n6++) {
              let a8 = t6 * e7.B + n6, o7 = this.chainRuns[e7.c[a8]], s8 = e7.seg[a8];
              if (!o7.moving) continue;
              let c8 = Math.min(1, Math.max(0, e7.t[a8])), l7 = e7.t[a8] < 0 ? 0 : 1, u8 = (o7.disp[2 * s8] + (o7.disp[2 * s8 + 2] - o7.disp[2 * s8]) * c8) * l7, d6 = (o7.disp[2 * s8 + 1] + (o7.disp[2 * s8 + 3] - o7.disp[2 * s8 + 1]) * c8) * l7, f7 = (o7.beta[s8] + (o7.beta[s8 + 1] - o7.beta[s8]) * c8) * l7, p7 = Math.cos(f7), m8 = Math.sin(f7), h7 = e7.ux[a8], g7 = e7.uy[a8], _6 = u8 + h7 * p7 - g7 * m8 - h7, v6 = d6 + h7 * m8 + g7 * p7 - g7, y6 = Math.cos(o7.rho), b6 = Math.sin(o7.rho);
              r5 += e7.w[a8] * (_6 * y6 - v6 * b6), i7 += e7.w[a8] * (_6 * b6 + v6 * y6);
            }
            n5[0] = r5, n5[1] = i7;
          }
        }
        chainRoot(e7, t6, n5, r5) {
          let [i7, a8] = e7.points[0], o7 = this.model.anchors;
          if (e7.attach === `body`) {
            let e8 = [0, 0];
            this.bodyOffset(i7, a8, t6, e8), r5[0] = i7 + e8[0], r5[1] = a8 + e8[1], r5[2] = this.fb ? this.fbTurn(a8) : this.body.roll * Math.PI / 180 * n(o7.bottom_y, o7.neck_y, a8);
          } else {
            let o8 = [0, 0];
            this.headXform(i7, a8, e7.depth ?? 0, t6, o8), r5[0] = o8[0] + n5[0], r5[1] = o8[1] + n5[1], r5[2] = t6.angleZ * Math.PI / 180 * this.rig.roll * this.tuning.turn;
          }
        }
        exprAlpha(e7) {
          return r(e7.param === `smile` || !e7.param ? this.exprOf(`smile`) : this.exprOf(e7.param));
        }
        eyesAlpha(e7, t6) {
          return e7.eyeZone ? s(this.smileEyesDrawn, t6) : t6;
        }
        exprOf(e7) {
          let t6 = e7 === `smile` ? this.smileShown : this.expr[e7] ?? 0;
          for (let n5 of this.reactFaces) n5.id === e7 && n5.shown > t6 && (t6 = n5.shown);
          return t6;
        }
        get toggles() {
          return this.toggleStore.list();
        }
        get toggleState() {
          return this.toggleStore.state();
        }
        setToggles(e7, t6 = false) {
          this.toggleStore.setMany(e7, t6);
        }
        get browStyle() {
          return this._browStyle ? { ...this._browStyle, ...this._browStyle.curve ? { curve: [...this._browStyle.curve] } : {} } : null;
        }
        setBrowStyle(e7) {
          this._browStyle = ve3(e7);
        }
        get hasBrowLines() {
          return !!this.model?.anchors?.brow_lines?.some(Boolean);
        }
        moodAlpha(e7) {
          return e7.show || e7.hide || e7.toggle || e7.toggle_show ? this.toggleStore.layerAlpha(e7, (e8) => this.exprOf(e8)) : 1;
        }
        drawnOpen(e7) {
          return this.openShut ? e7 < 0.3 ? 0 : 1 : e7;
        }
        shown(e7) {
          let t6 = e7.def, n5 = t6.role || ``;
          if (this.hidden.has(t6.id) || (t6.group === `body` ? this.bodyHidden : this.headHidden) || this.moodAlpha(t6) <= 0.01) return false;
          if (n5 === `expr`) {
            let n6 = this.exprAlpha(t6);
            return Math.max(n6, this.eyesAlpha(e7, n6)) > 0.01;
          }
          if (n5 === `expr_brows`) return this.exprAlpha(t6) > 0.01;
          if (n5.startsWith(`lid_`)) return 1 - n(0.05, 0.35, this.drawnOpen(n5 === `lid_L` ? this.params.eyeLOpen : this.params.eyeROpen)) > 0.01;
          if (n5 === `blush`) {
            let e8 = 0;
            for (let [n6, r5] of Object.entries(t6.blush || {})) e8 += r5 * this.exprOf(n6);
            return e8 > 0.01;
          }
          return true;
        }
        stepChains(e7) {
          if (!this.chainRuns.length || e7 <= 0) return;
          let t6 = this.params, n5 = this.model.anchors, r5 = [0, 0];
          this.bodyOffset(n5.head.cx, n5.neck_y, t6, r5);
          let i7 = this.physicsScale * (this.tuning.hairBack ?? this.tuning.hair), a8 = [0, 0, 0];
          for (let n6 of this.chainRuns) {
            let o7 = n6.def, s8 = n6.R, c8 = n6.p, l7 = n6.q, u8 = s8.length / 2;
            this.chainRoot(o7, t6, r5, a8), n6.started ||= (n6.W = [a8[0], a8[1]], n6.V = [0, 0], n6.acc = [0, 0], true);
            let d6 = (a8[0] - n6.W[0]) / e7, f7 = (a8[1] - n6.W[1]) / e7, p7 = (d6 - n6.V[0]) / e7, m8 = (f7 - n6.V[1]) / e7;
            n6.W = [a8[0], a8[1]], n6.V = [d6, f7], n6.rho = a8[2];
            let h7 = Math.min(1, e7 * 30);
            n6.acc[0] += (p7 - n6.acc[0]) * h7, n6.acc[1] += (m8 - n6.acc[1]) * h7;
            let g7 = Math.cos(-n6.rho), _6 = Math.sin(-n6.rho), v6 = n6.acc[0] * g7 - n6.acc[1] * _6, y6 = n6.acc[0] * _6 + n6.acc[1] * g7, b6 = 0;
            for (let [e8, t7] of Object.entries(o7.bias || {})) b6 += t7 * this.exprOf(e8);
            let x6 = -n6.rho * o7.hang + b6 * Math.PI / 180, S6 = Math.cos(x6), C6 = Math.sin(x6), w6 = o7.freq ?? 0.5, T6 = 2 * Math.PI * w6 * this.time + n6.phase, E5 = o7.wind * i7 * this.rig.wind * (Math.sin(T6) + 0.4 * Math.sin(1.7 * T6 + 2 * n6.phase)), D6 = Math.max(0, 1 - o7.damp * e7);
            for (let t7 = 1; t7 < u8; t7++) {
              let r6 = n6.s[t7], a9 = o7.k[0] + (o7.k[1] - o7.k[0]) * r6, u9 = s8[2 * t7] - s8[0], d7 = s8[2 * t7 + 1] - s8[1], f8 = s8[0] + u9 * S6 - d7 * C6 + E5 * r6, p8 = s8[1] + u9 * C6 + d7 * S6, m9 = a9 * (f8 - c8[2 * t7]) - o7.drive * i7 * v6, h8 = a9 * (p8 - c8[2 * t7 + 1]) - o7.drive * i7 * y6, g8 = c8[2 * t7] + (c8[2 * t7] - l7[2 * t7]) * D6 + m9 * e7 * e7, _7 = c8[2 * t7 + 1] + (c8[2 * t7 + 1] - l7[2 * t7 + 1]) * D6 + h8 * e7 * e7;
              l7[2 * t7] = c8[2 * t7], l7[2 * t7 + 1] = c8[2 * t7 + 1], c8[2 * t7] = g8, c8[2 * t7 + 1] = _7;
            }
            let O6 = o7.limit ?? 1 / 0;
            for (let e8 = 1; e8 < u8; e8++) {
              let t7 = c8[2 * e8] - c8[2 * e8 - 2], r6 = c8[2 * e8 + 1] - c8[2 * e8 - 1], i8 = Math.hypot(t7, r6) || 1;
              c8[2 * e8] = c8[2 * e8 - 2] + t7 / i8 * n6.len[e8], c8[2 * e8 + 1] = c8[2 * e8 - 1] + r6 / i8 * n6.len[e8];
              let a9 = c8[2 * e8] - s8[2 * e8], o8 = c8[2 * e8 + 1] - s8[2 * e8 + 1], l8 = Math.hypot(a9, o8);
              l8 > O6 && (c8[2 * e8] = s8[2 * e8] + a9 * O6 / l8, c8[2 * e8 + 1] = s8[2 * e8 + 1] + o8 * O6 / l8);
            }
            let k6 = 0;
            for (let e8 = 0; e8 < u8; e8++) n6.disp[2 * e8] = c8[2 * e8] - s8[2 * e8], n6.disp[2 * e8 + 1] = c8[2 * e8 + 1] - s8[2 * e8 + 1], k6 = Math.max(k6, Math.abs(n6.disp[2 * e8]), Math.abs(n6.disp[2 * e8 + 1]));
            n6.moving = k6 > 1e-3;
            let A6 = [];
            for (let e8 = 0; e8 < u8 - 1; e8++) {
              let t7 = s8[2 * e8 + 2] - s8[2 * e8], n7 = s8[2 * e8 + 3] - s8[2 * e8 + 1], r6 = c8[2 * e8 + 2] - c8[2 * e8], i8 = c8[2 * e8 + 3] - c8[2 * e8 + 1];
              A6.push(Math.atan2(t7 * i8 - n7 * r6, t7 * r6 + n7 * i8));
            }
            n6.beta[0] = 0;
            for (let e8 = 1; e8 < u8 - 1; e8++) n6.beta[e8] = 0.5 * (A6[e8 - 1] + A6[e8]);
            n6.beta[u8 - 1] = A6[u8 - 2];
          }
        }
        hxC = { ax: NaN, ay: NaN, az: NaN, t: NaN, n: NaN, ry: NaN, rp: NaN, rr: NaN, pe: NaN, cy: 1, sy: 0, cp: 1, sp: 0, cr: 1, sr: 0 };
        headTrig(e7) {
          let t6 = this.hxC, n5 = this.rig, r5 = this.tuning.turn, i7 = this.tuning.nod ?? 1, a8 = n5.pitch_ease ?? 0.25;
          if (t6.ax !== e7.angleX || t6.ay !== e7.angleY || t6.az !== e7.angleZ || t6.t !== r5 || t6.n !== i7 || t6.ry !== n5.yaw || t6.rp !== n5.pitch || t6.rr !== n5.roll || t6.pe !== a8) {
            let o7 = e7.angleY / 30, s8 = e7.angleX / 30 * n5.yaw * r5, c8 = o7 * (1 - a8 * o7 * o7) * n5.pitch * r5 * i7, l7 = e7.angleZ * Math.PI / 180 * n5.roll * r5;
            Object.assign(t6, { ax: e7.angleX, ay: e7.angleY, az: e7.angleZ, t: r5, n: i7, ry: n5.yaw, rp: n5.pitch, rr: n5.roll, pe: a8, cy: Math.cos(s8), sy: Math.sin(s8), cp: Math.cos(c8), sp: Math.sin(c8), cr: Math.cos(l7), sr: Math.sin(l7) });
          }
          return t6;
        }
        headXform(e7, t6, n5, r5, i7) {
          let a8 = this.model.anchors.head, o7 = (e7 - a8.cx) / a8.rx, s8 = (t6 - a8.cy) / a8.ry, c8 = this.rig, l7 = c8.bulge_shape ?? 1, u8 = c8.bulge_extent, d6 = u8 ? u8[0] : 1;
          if (u8 && u8.length > 3 && s8 > 0) {
            let e8 = Math.min(1, s8 / (u8[2] * (u8[4] ?? 1)));
            d6 += (u8[3] - u8[0]) * e8 * e8 * (3 - 2 * e8);
          }
          let f7 = u8 ? o7 / d6 : o7, p7 = u8 ? s8 / (s8 < 0 ? u8[1] : u8[2]) : s8, m8 = c8.bulge * Math.max(0, l7 === 1 ? 1 - f7 * f7 - p7 * p7 : 1 - (f7 * f7 + p7 * p7) ** +l7), h7 = this.fx.relief, { cy: g7, sy: _6, cp: v6, sp: y6, cr: b6, sr: x6 } = this.headTrig(r5), S6 = h7 > 0 && Math.hypot(_6, y6) > 1e-4 ? oe3(o7, s8, h7, _6) : 0, C6 = m8 + n5 + S6, w6 = o7 * g7 + C6 * _6, T6 = -o7 * _6 + C6 * g7, E5 = s8 * v6 - T6 * y6;
          if (h7 > 0 && Math.abs(_6) > 1e-4) {
            let e8 = 1 - n(0.95, 1.25, Math.hypot(o7, s8)), t7 = Math.max(n(0.56, 0.94, Math.abs(o7)), n(0.18, 0.62, s8)) * e8;
            if (t7 > 0) {
              let e9 = 0.16 * t7 * h7, n6 = Math.max(-0.45, Math.min(0.45, -o7 * _6)), r6 = 1 / Math.max(0.88, 1 - e9 * n6);
              w6 *= r6, E5 *= 1 + 0.14 * (r6 - 1);
            }
          }
          let D6 = c8.drift;
          w6 += (D6 ? D6[0] : 0.12) * _6, E5 -= (D6 ? D6[1] : 0.08) * y6;
          let O6 = a8.cx + w6 * a8.rx, k6 = a8.cy + E5 * a8.ry, j6 = a8.cx, M6 = this.model.anchors.neck_y, N6 = O6 - j6, P5 = k6 - M6;
          O6 = j6 + N6 * b6 - P5 * x6, k6 = M6 + N6 * x6 + P5 * b6, i7[0] = O6, i7[1] = k6;
        }
        bodyOffset(e7, t6, n5, r5, i7 = true) {
          if (this.fb) {
            this.fullBodyOffset(e7, t6, n5, r5, i7);
            return;
          }
          let a8 = this.model.anchors, o7 = a8.head, s8 = this.rig.body, c8 = n(a8.bottom_y, a8.neck_y, t6), l7 = a8.face[2] - a8.face[0], u8 = n5.breath * this.tuning.breath * this.rig.breath * s8.breath, d6 = (e7 - o7.cx) * 0.01 * u8 * c8, f7 = -u8 * 0.024 * o7.ry * c8 ** 1.3, p7 = this.body.yaw / 30, m8 = 1.4 * l7, h7 = Math.max(-1.6, Math.min(1.6, (e7 - o7.cx) / m8)), g7 = this.fx.twist;
          d6 += p7 * m8 * 0.16 * c8 ** 1.2 * (1 - 0.18 * h7 * h7) + p7 * (e7 - o7.cx) * (-0.04 - 0.055 * g7) * Math.sign(h7) * c8, g7 > 0 && p7 !== 0 && (f7 += ce3(h7, c8, p7, o7.ry, g7));
          let _6 = this.body.roll * Math.PI / 180 * c8;
          if (_6 !== 0) {
            let n6 = o7.cx, r6 = a8.bottom_y + 0.4 * (a8.bottom_y - a8.neck_y), i8 = e7 - n6, s9 = t6 - r6, c9 = Math.cos(_6), l8 = Math.sin(_6);
            d6 += i8 * (c9 - 1) - s9 * l8, f7 += i8 * l8 + s9 * (c9 - 1);
          }
          let v6 = a8.chest;
          if (v6 && i7) {
            let n6 = (e7 - v6.cx) / v6.rx, r6 = (t6 - v6.cy) / v6.ry, i8 = Math.sqrt(n6 * n6 + r6 * r6), a9 = 1 - n(0.2, 1.15, i8);
            a9 > 0 && (f7 -= u8 * 0.012 * o7.ry * a9 * (0.4 + s8.bust), d6 += this.bust.x * a9, f7 += this.bust.y * a9);
          }
          r5[0] = d6, r5[1] = f7;
        }
        upperOffset(e7, t6, n5, r5, i7, a8, o7, s8 = this.fbPose()) {
          let c8 = this.model.anchors, l7 = c8.head, u8 = this.rig.body, d6 = this.fb, f7 = i7.breath * this.tuning.breath * this.rig.breath * u8.breath, p7 = (e7 - l7.cx) * 0.01 * f7 * n5, m8 = -f7 * 0.024 * l7.ry * n5 ** 1.3, h7 = this.body.yaw / 30 * o2, g7 = 1.4 * d6.fw, _6 = Math.max(-1.6, Math.min(1.6, (e7 - l7.cx) / g7)), v6 = this.fx.twist;
          if (v6 > 0 && h7 !== 0 && n5 > 0) {
            let e8 = [0, 0];
            le3(_6, n5, h7, g7, l7.ry, v6, e8), p7 += e8[0], m8 += e8[1];
          } else p7 += h7 * g7 * 0.16 * n5 ** 1.2 * (1 - 0.18 * _6 * _6) + h7 * (e7 - l7.cx) * -0.04 * Math.sign(_6) * n5;
          if (s8.aw !== 0 && r5 > 0) {
            let n6 = e7 - d6.hx, i8 = t6 - d6.hy;
            p7 += (n6 * (s8.cw - 1) - i8 * s8.sw) * r5, m8 += (n6 * s8.sw + i8 * (s8.cw - 1)) * r5;
          }
          let y6 = c8.chest;
          if (y6 && o7) {
            let n6 = (e7 - y6.cx) / y6.rx, r6 = (t6 - y6.cy) / y6.ry, i8 = Math.sqrt(n6 * n6 + r6 * r6), a9 = 1 - n(0.2, 1.15, i8);
            a9 > 0 && (m8 -= f7 * 0.012 * l7.ry * a9 * (0.4 + u8.bust), p7 += this.bust.x * a9, m8 += this.bust.y * a9);
          }
          a8[0] = p7, a8[1] = m8;
        }
        fbWaist(e7) {
          let t6 = this.fb;
          return n(t6.hy + s2 * t6.fw, t6.hy - s2 * t6.fw, e7);
        }
        fbAnkle(e7) {
          let t6 = this.fb;
          return n(t6.ankleY - c2[0] * t6.fw, t6.ankleY - c2[1] * t6.fw, e7);
        }
        fbTurn(e7) {
          let t6 = this.fbPose();
          return t6.aw * this.fbWaist(e7) + t6.aa * this.fbAnkle(e7);
        }
        fbPose() {
          let e7 = this.pv, n5 = this.fbm;
          if (e7.roll === this.body.roll && e7.yaw === this.body.yaw && e7.cr === this.crouch && e7.dp === this.dip && e7.mx === this.move.x && e7.hs === n5.hs && e7.tilt === n5.tilt) return e7;
          let i7 = this.fb, a8 = this.model.anchors, o7 = this.body.roll * o2 * Math.PI / 180, s8 = 3 * Math.PI / 180, c8 = s8 * Math.tanh(Math.atan2(this.move.x * i7.uw, Math.max(1, i7.ankleY - a8.neck_y)) / s8), l7 = this.fx.waist, u8 = this.body.yaw / 30 * 0.042 * l7, d6 = o7 * (1 - a2) - _ * n5.tilt + u8, f7 = o7 * a2 + c8;
          return e7.roll = this.body.roll, e7.yaw = this.body.yaw, e7.cr = this.crouch, e7.dp = this.dip, e7.mx = this.move.x, e7.hs = n5.hs, e7.tilt = n5.tilt, e7.aw = d6, e7.cw = Math.cos(d6), e7.sw = Math.sin(d6), e7.aa = f7, e7.ca = Math.cos(f7), e7.sa = Math.sin(f7), e7.x = n5.hs, e7.y = -this.crouch * i7.uh, e7.dip = -this.dip * i7.uh, e7;
        }
        fullBodyOffset(e7, t6, n5, r5, i7) {
          let a8 = this.fb, o7 = this.model.anchors, s8 = n(a8.hy, o7.neck_y, t6), c8 = this.fbWaist(t6), l7 = this.fbPose();
          if (this.upperOffset(e7, t6, s8, c8, n5, r5, i7, l7), l7.x !== 0 || l7.y !== 0) {
            let e8 = Math.min(1, Math.max(0, (a8.ankleY - t6) / (a8.ankleY - a8.hy)));
            r5[0] += l7.x * e8, r5[1] += l7.y * e8;
          }
          if (l7.dip !== 0 && (r5[1] += l7.dip * c8), this.fbParts && this.partsOffset(e7, t6, r5), l7.aa !== 0) {
            let n6 = this.fbAnkle(t6);
            if (n6 > 0) {
              let i8 = e7 + r5[0] - a8.ax, o8 = t6 + r5[1] - a8.ay, s9 = a8.ankleY - c2[1] * a8.fw, c9 = Math.min(1, Math.max(0, (s9 - t6) / Math.max(1, s9 - a8.hy)));
              r5[0] += (i8 * (l7.ca - 1) - o8 * l7.sa) * n6, r5[1] += (i8 * l7.sa * c9 + o8 * (l7.ca - 1)) * n6;
            }
          }
        }
        partsOffset(e7, t6, n5) {
          let r5 = this.fb, i7 = this.fbm, a8 = this.model.anchors.body, o7 = r5.fw;
          if (i7.tilt !== 0) {
            let a9 = Math.min(1, Math.max(0, (r5.ankleY - t6) / Math.max(1, r5.ankleY - r5.hy))), s9 = t6 < r5.hy ? n(r5.hy - 1.3 * o7, r5.hy - 0.2 * o7, t6) : a9;
            n5[1] += i7.tanTilt * (e7 - r5.hx) * s9;
          }
          let s8 = this.fx.hem;
          if (s8 > 0) {
            this.fbHemMode !== `none` && fe3(e7, t6, r5, a8, i7.hem, i7.hemV, i7.breath, this.body.yaw, this.time, this.physicsScale, s8, n5, this.fbHemMode === `split`, this.fbSkirtTop);
            return;
          }
          let c8 = r5.hy - 0.4 * o7;
          if (a8.hem_y != null && t6 > c8) {
            let s9 = a8.hem_y, l7 = t6 <= s9 ? Math.min(1, Math.max(0, (t6 - c8) / Math.max(1, s9 - c8))) ** 1.6 : 1 - n(s9, s9 + 0.45 * o7, t6);
            if (l7 > 0) {
              let t7 = a8.hem_x ? (a8.hem_x[0] + a8.hem_x[1]) / 2 : r5.hx;
              n5[0] += (i7.hem + (e7 - t7) * 0.012 * i7.breath) * l7;
            }
          }
        }
        stepFb(t6) {
          let n5 = this.fb, r5 = this.fbm, i7 = this.time, o7 = this.model.anchors, d6 = n5.fw, m8 = this.physicsScale, h7 = this.fbPose(), g7 = this.hasSplitSkirt && this.fx.hem > 0, _6 = g7 ? this.fx.hem : 0, v6 = this.body.yaw / 30 * o2 * 1.4 * d6 * 0.16, y6 = Math.sin(h7.aw) * (n5.hy - o7.neck_y), S6 = p2 * d6 * (Math.sin(i7 * 2 * Math.PI / 8.6) * 0.75 + Math.sin(i7 * 2 * Math.PI / 3.9 + 1.1) * 0.25), C6 = m8 * (d * v6 - f2 * y6 + this.fbIdle * S6);
          if (r5.hv += (-9 * (r5.hs - C6) - m2 * r5.hv) * t6, r5.hs += r5.hv * t6, r5.tilt = -g * Math.max(-1.2, Math.min(1.2, r5.hs / (h2 * d6))), r5.tanTilt = Math.tan(r5.tilt), this.model.anchors.body.hem_y != null) {
            if (r5.breath = Math.sin(i7 * 1.7) * m8, g7) {
              let a8 = (n5.hy - o7.neck_y) * Math.sin(h7.aw) * 0.12 * _6, s8 = v6 * 0.32 * _6, c8 = -m8 * v * (1 + 0.12 * _6) * (r5.hs + (n5.ankleY - n5.hy) * Math.sin(h7.aa) * 0.45 + a8 + s8), f7 = m8 * b * (1 + 0.1 * _6) * d6 * (Math.sin(i7 * 1.25) + 0.45 * Math.sin(i7 * 2.7 + 0.6)), p7 = x * 0.72 * d6;
              r5.hemV += (-18.4 * (r5.hem - c8 - f7) - y * 1.25 * r5.hemV - r5.hv * 0.18 * _6) * t6, r5.hem = Math.max(-p7, Math.min(p7, r5.hem + r5.hemV * t6));
            } else {
              let a8 = -m8 * v * (r5.hs + (n5.ankleY - n5.hy) * Math.sin(h7.aa) * 0.6), o8 = m8 * b * d6 * (Math.sin(i7 * 1.3) + 0.5 * Math.sin(i7 * 2.9 + 0.6));
              r5.hemV += (-16 * (r5.hem - a8 - o8) - y * r5.hemV) * t6, r5.hem = Math.max(-x * d6, Math.min(x * d6, r5.hem + r5.hemV * t6));
            }
          }
        }
        stepBody(e7) {
          let t6 = this.params, n5 = this.rig.body, r5 = this.tuning.turn, i7 = t6.bodyX + t6.angleX * n5.yaw * r5, a8 = t6.bodyZ + t6.angleZ * n5.roll * r5, o7 = Math.min(1, e7 * 5);
          this.body.yaw += (i7 - this.body.yaw) * o7, this.body.roll += (a8 - this.body.roll) * o7;
          let s8 = this.model.anchors.chest;
          if (!s8 || n5.bust <= 0) {
            this.bust.x = this.bust.y = 0;
            return;
          }
          let c8 = [0, 0];
          this.bodyOffset(s8.cx, s8.cy, t6, c8, false);
          let l7 = 1 / Math.max(e7, 1e-4), u8 = (c8[0] - this.bust.px) * l7, d6 = (c8[1] - this.bust.py) * l7;
          this.bust.px = c8[0], this.bust.py = c8[1];
          let f7 = n5.bust * this.physicsScale;
          this.bust.vx += (-70 * this.bust.x - 7 * this.bust.vx - u8 * 3.2 * f7) * e7, this.bust.vy += (-70 * this.bust.y - 7 * this.bust.vy - d6 * 4.2 * f7) * e7, this.bust.x += this.bust.vx * e7, this.bust.y += this.bust.vy * e7;
          let p7 = 0.035 * this.model.anchors.head.ry * (0.5 + f7);
          this.bust.x = Math.max(-p7, Math.min(p7, this.bust.x)), this.bust.y = Math.max(-p7, Math.min(p7, this.bust.y));
        }
        setMove(e7, t6, n5, r5, a8, o7 = 1) {
          this.move.x = e7, this.move.s = t6, this.actS = o7, this.fb ? (this.move.y = Math.max(0, r5), this.crouch = Math.min(0, r5) + Math.max(-l2, Math.min(0, a8)), this.dip = Math.min(0, n5)) : (this.move.y = n5 + r5 + a8, this.crouch = 0, this.dip = 0);
        }
        resetMouth() {
          this.mouthFrame = 0, this.mouthAmp = 0, this.mouthShape = ``, this.mouthHeld = 1, this.mouthW = this.frameKind.map((e7, t6) => +(t6 === 0));
        }
        stepMouth(e7) {
          let t6 = Math.min(1, Math.max(0, this.params.mouthOpen)), n5 = Math.min(1, Math.max(-1, this.params.vowel || 0)), [r5, i7] = Qe, a8 = $e;
          this.mouthHeld += e7;
          let o7 = this.mouthAmp;
          o7 === 0 && t6 > r5 + a8 ? o7 = t6 > i7 + a8 ? 2 : 1 : o7 === 1 && (t6 < r5 - a8 || t6 > i7 + a8) ? o7 = t6 < r5 - a8 ? 0 : 2 : o7 === 2 && t6 < i7 - a8 && (o7 = t6 < r5 - a8 ? 0 : 1);
          let s8 = this.mouthShape;
          (!s8 || (s8 === `round` ? n5 > -0.35 : n5 < rt)) && (s8 = n5 < -0.65 ? `round` : n5 > nt ? `wide` : ``);
          let c8 = o7 > 0 && s8 && this.vis[s8] !== void 0 ? this.vis[s8] : o7;
          c8 === 0 && this.talkLeft > 0 && this.vis.shut !== void 0 && (c8 = this.vis.shut), c8 === this.mouthFrame ? (this.mouthAmp = o7, this.mouthShape = s8) : this.mouthHeld >= et && (this.mouthFrame = c8, this.mouthAmp = o7, this.mouthShape = s8, this.mouthHeld = 0);
          let l7 = this.mouthFrame;
          this.talkLeft = l7 > 0 && l7 !== this.vis.shut ? it : Math.max(0, this.talkLeft - e7);
          let u8 = Math.min(1, e7 * 28);
          for (let e8 = 0; e8 < this.mouthW.length; e8++) this.mouthW[e8] += (+(e8 === l7) - this.mouthW[e8]) * u8;
        }
        frameEase(e7, t6) {
          let [n5, r5] = Qe, i7 = this.frameKind[e7];
          return i7 === `half` ? n(n5, r5, t6) : n(i7 === `open` ? r5 : n5, 1, t6);
        }
        stepSway(e7) {
          let t6 = this.params, n5 = this.model.anchors, r5 = this.physicsScale * (this.tuning.hairBack ?? this.tuning.hair) * (this.tuning.hairSway ?? 1), i7 = [0, 0], a8 = [0, 0];
          this.headXform(n5.head.cx, n5.hair_root_y, 0, t6, i7), this.bodyOffset(n5.head.cx, n5.neck_y, t6, a8), Pe2(this.sway, 0.5 * i7[0] + 0.5 * (n5.head.cx + a8[0]), e7, r5, n5.face[2] - n5.face[0]);
        }
        stepPhysics(e7) {
          let t6 = this.params, n5 = this.model.anchors, r5 = [0, 0];
          this.headXform(n5.head.cx, n5.hair_root_y, 0, t6, r5);
          let i7 = 1 / Math.max(e7, 1e-4), a8 = (r5[0] - this.lastHead.x) * i7, o7 = (r5[1] - this.lastHead.y) * i7;
          this.lastHead = { x: r5[0], y: r5[1], roll: t6.angleZ };
          let s8 = this.rig.hair_drive, c8 = this.drive;
          if (s8) {
            let r6 = [0, 0];
            this.headXform(n5.head.cx, n5.head.cy, 0, t6, r6), c8.started || Object.assign(c8, { x: r6[0], y: r6[1], vx: 0, vy: 0, ax: 0, ay: 0, started: true });
            let a9 = Math.min(1, e7 * 25), o8 = c8.vx + ((r6[0] - c8.x) * i7 - c8.vx) * a9, s9 = c8.vy + ((r6[1] - c8.y) * i7 - c8.vy) * a9;
            c8.ax += ((o8 - c8.vx) * i7 - c8.ax) * a9, c8.ay += ((s9 - c8.vy) * i7 - c8.ay) * a9, Object.assign(c8, { x: r6[0], y: r6[1], vx: o8, vy: s9 });
          }
          let l7 = this.rig, u8 = { front: l7.hair.front, back: l7.hair.back, side: l7.hair.side }, d6 = n5.head.ry * l7.hair_limit;
          for (let n6 of l7.hair.side ? [`front`, `back`, `side`] : [`front`, `back`]) {
            let [r6, i8, f8, p7, m8] = u8[n6], h7 = this.physicsScale * ((n6 === `back` ? this.tuning.hairBack : this.tuning.hairFront) ?? this.tuning.hair), g7 = n6 === `side` ? Math.sin(this.time * 1.5 + 0.7) * 1.2 * h7 * l7.wind : Math.sin(this.time * (n6 === `front` ? 1.9 : 1.15)) * (n6 === `front` ? 0.6 : 1.8) * h7 * l7.wind, _6 = -t6.angleZ * 0.2 * h7, v6 = s8 ? n6 === `front` ? s8[0] : n6 === `back` ? s8[1] : s8[2] ?? s8[0] : 0;
            X3(this.chains[n6], e7, r6, i8, f8, p7, m8, te3, a8, o7, c8.ax, c8.ay, v6, g7, _6, h7, d6);
          }
          ae3(this.hairField, e7, this.time, t6, this.tuning, l7.hair, s8, l7.wind, d6, this.physicsScale, this.fx.hairWave, a8, o7, c8.ax, c8.ay, !!this.fb);
          let f7 = this.openShut ? { ...t6, eyeLOpen: this.drawnOpen(t6.eyeLOpen), eyeROpen: this.drawnOpen(t6.eyeROpen) } : t6;
          ue3(this.jelly, e7, f7, Math.max(40, n5.face[2] - n5.face[0]), a8, o7, this.physicsScale, this.fx.jelly), this.stepSway(e7);
        }
        update(e7, t6 = true) {
          if (!this.model) return;
          this.time += e7;
          let n5 = this.params;
          this.smileShown += (n5.smile - this.smileShown) * Math.min(1, e7 * 7), this.toggleStore.step(e7), this.stepMouth(e7), this.fx = ee2(this.tuning, this.model.profile?.id === `mascot`, this.keys.length > 0, this.physicsScale), this.lashSpring.trigger(e7, this.drawnOpen(n5.eyeLOpen), this.drawnOpen(n5.eyeROpen), this.lidCurveActive, this.fx.lash, this.physicsScale);
          for (let e8 of [`angleX`, `angleY`, `angleZ`]) n5[e8] = Math.max(t[e8][0], Math.min(t[e8][1], n5[e8]));
          let r5 = Math.max(1, Math.ceil(e7 / (1 / 120)));
          this.fbParts = false;
          let i7 = this.soft, a8 = i7 ? ge3(this.tuning) : null, o7 = i7 && _e3(a8) ? i7 : null;
          i7 && e7 > 0 && i7.frame(this.time, a8.ear), i7 && !o7 && i7.reset();
          for (let t7 = 0; t7 < r5; t7++) {
            let n6 = e7 / r5, i8 = this.time - e7 + (t7 + 1) * n6;
            this.stepBody(n6), this.stepPhysics(n6), this.stepChains(n6), e7 > 0 && this.lashSpring.step(n6), o7?.turns.length && this.stepSoft(n6, i8, a8.ear), this.fb && this.stepFb(n6), o7?.shifts.length && this.stepShift(n6, i8, a8.cheek, a8.mass);
          }
          i7?.hasCheeks || this.reactFaces.length ? this.stepReaction(e7, a8?.cheek ?? 0) : this.reactSmile = 0;
          let s8 = this.exprOf(`smile`);
          [this.smileEyes, this.smileEyesOn] = a(this.smileEyes, this.smileEyesOn, s8, e7), this.smileEyesDrawn = o(this.smileEyesDrawn, this.smileEyes, s8, Math.max(n5.smile, this.reactSmile), e7, this.smileEyesW), this.smileEyesW = s8, t6 && this.deform(a8);
        }
        deform(e7) {
          let t6 = this.params, n5 = this.model.anchors;
          this.fbParts = false;
          let r5 = [0, 0];
          this.bodyOffset(n5.head.cx, n5.neck_y, t6, r5);
          let i7 = [0, 0], a8 = [0, 0], [o7, s8] = lt(n5, n5.head.ry * this.rig.brow), c8 = (e8) => e8 > 0 ? Math.min(1, e8) * o7 : Math.max(-1, e8) * s8, l7 = this.hairField, u8 = this.jelly, d6 = this.fx, f7 = d6.jelly > 0, p7 = d6.shine > 0, m8 = de3(t6, this.time, Math.max(40, n5.face[3] - n5.face[1]), this.physicsScale, d6.talk), h7 = [c8(t6.browLY) + (f7 ? Math.max(0, u8.L.lo) * 0.45 * o7 : 0) + m8.browSpeechLift * o7, c8(t6.browRY) + (f7 ? Math.max(0, u8.R.lo) * 0.45 * o7 : 0) + m8.browSpeechLift * o7], g7 = Math.min(1, Math.max(0, t6.mouthOpen)), _6 = 0;
          this.mouthW.forEach((e8, t7) => {
            e8 > 0 && this.frameJaw[t7] > 0 && (_6 += e8 * this.frameJaw[t7] * (this.frameKind[t7] === `half` ? 0.6 + 0.4 * this.frameEase(t7, g7) : 0.75 + 0.25 * this.frameEase(t7, g7)));
          });
          let v6 = [0, 0], y6 = this.kfOff ? 0 : this.sway.x, b6 = !!this.rig.hair.side, x6 = d6.hairWave, S6 = x6 > 0, C6 = S6 ? this.physicsScale * (this.tuning.hairFront ?? this.tuning.hair) : 0, w6 = S6 ? this.physicsScale * (this.tuning.hairBack ?? this.tuning.hair) : 0, T6 = this.hairBuf ??= /* @__PURE__ */ new Float64Array(12), E5 = (e8, o8, s9, c9, u9, d7, f8) => {
            s9 < 1 ? this.bodyOffset(e8, o8, t6, a8) : (a8[0] = 0, a8[1] = 0);
            let p8 = e8 + a8[0], m9 = o8 + a8[1];
            if (s9 > 0 && (this.headXform(e8, o8, c9, t6, i7), p8 = p8 * (1 - s9) + (i7[0] + r5[0]) * s9, m9 = m9 * (1 - s9) + (i7[1] + r5[1]) * s9), u9 > 0 || d7 > 0) {
              if (S6) {
                let t7 = (e8 - n5.head.cx) / Math.max(1, n5.head.rx);
                Z3(l7, t7, this.time, x6, C6, w6, this.chains.front, b6 ? this.chains.side : null, this.chains.back, T6);
                let r6 = n(ut[0], ut[1], Math.abs(t7)), i8 = f8 * (1 - r6), a9 = f8 * r6, o9 = T6[0] * i8 + T6[4] * a9 + T6[8] * (1 - f8), s10 = T6[1] * i8 + T6[5] * a9 + T6[9] * (1 - f8), c10 = T6[2] * i8 + T6[6] * a9 + T6[10] * (1 - f8), h8 = T6[3] * i8 + T6[7] * a9 + T6[11] * (1 - f8);
                p8 += o9 * u9 + c10 * d7, m9 += s10 * u9 + h8 * d7;
              } else if (b6) {
                let t7 = this.chains.back, r6 = this.chains.front, i8 = this.chains.side, a9 = n(ut[0], ut[1], Math.abs(e8 - n5.head.cx) / n5.head.rx), o9 = f8 * (1 - a9), s10 = f8 * a9, c10 = r6[0].x * o9 + i8[0].x * s10 + t7[0].x * (1 - f8), l8 = r6[0].y * o9 + i8[0].y * s10 + t7[0].y * (1 - f8), h8 = r6[1].x * o9 + i8[1].x * s10 + t7[1].x * (1 - f8), g8 = r6[1].y * o9 + i8[1].y * s10 + t7[1].y * (1 - f8);
                p8 += c10 * u9 + h8 * d7, m9 += l8 * u9 + g8 * d7;
              } else {
                let e9 = this.chains.back, t7 = this.chains.front, n6 = t7[0].x * f8 + e9[0].x * (1 - f8), r6 = t7[0].y * f8 + e9[0].y * (1 - f8), i8 = t7[1].x * f8 + e9[1].x * (1 - f8), a9 = t7[1].y * f8 + e9[1].y * (1 - f8);
                p8 += n6 * u9 + i8 * d7, m9 += r6 * u9 + a9 * d7;
              }
            }
            v6[0] = p8, v6[1] = m9;
          }, D6 = [0, 0], O6 = this.kfOff ? [] : this.keyWeights ?? this.keys.map((e8) => e8.param === `diag` ? 0 : Math.min(2, Math.max(0, t6[e8.param] * e8.scale / e8.value)));
          if (this.kfPair && !this.kfOff && !this.keyWeights) {
            let e8 = O6.slice();
            for (let t7 = 0; t7 < e8.length; t7++) {
              let n6 = this.kfPair[t7];
              if (n6 < 0 || e8[t7] <= 0 || e8[t7] >= 1) continue;
              let r6 = e8[t7], i8 = r6 * r6 * r6 - 2 * r6 * r6 + r6;
              O6[t7] = 3 * r6 * r6 - 2 * r6 * r6 * r6 + 0.5 * i8 + r6 * r6 * r6 - r6 * r6, O6[n6] -= 0.5 * i8;
            }
          }
          let k6 = t6.angleZ * Math.PI / 180 * this.rig.roll * this.tuning.turn, j6 = this.tuning.gaze, M6 = typeof j6 == `number` && j6 >= 0 && j6 < 1 ? j6 : 1, N6 = 0;
          if (this.rig.neck) {
            let e8 = n5.jaw?.chin ?? n5.neck_y;
            this.headXform(n5.head.cx, e8, 0, t6, i7), this.bodyOffset(n5.head.cx, e8, t6, a8), N6 = i7[0] + r5[0] - (n5.head.cx + a8[0]);
          }
          let P5 = je2(this.bangsDepth, this.tuning.fringe), F5 = Ae2(this.tuning), I4 = !!this.soft && !this.kfOff && _e3(e7 ?? ge3(this.tuning)) && !this.soft.still, L4 = 1, R5 = 0;
          this.soft && (L4 = Math.cos(k6), R5 = Math.sin(k6), this.kfOff || (this.softRoll = [L4, R5]));
          let z6 = this.kfOff ? void 0 : this._browStyle?.curve, B5 = !!z6 && (z6[0] !== 0 || z6[1] !== 0 || z6[2] !== 0), V5 = this.hasSplitSkirt && d6.hem > 0;
          for (let e8 of this.layers) {
            let a9 = e8.def.role === `skirt`;
            if (this.fbParts = !!this.fb && e8.def.group === `body`, this.fbHemMode = !this.fb || e8.def.group !== `body` ? `none` : V5 ? a9 ? `split` : `none` : `merged`, this.fbSkirtTop = a9 ? e8.def.y + 0.08 * e8.def.h : void 0, !this.kfOff && !this.shown(e8)) continue;
            let c9 = e8.def, l8 = e8.rest, u9 = e8.out, g8 = c9.group === `hair_front` ? je2(c9.depth, this.tuning.fringe) : 1;
            e8.uploaded = false;
            let b7 = l8.length / 2, x7 = c9.role || ``, S7 = x7.endsWith(`_L`) ? `L` : x7.endsWith(`_R`) ? `R` : ``, C7 = x7.startsWith(`eye_`) || x7.startsWith(`iris_`) || x7.startsWith(`shine_`), w7 = S7 === `L` ? this.drawnOpen(t6.eyeLOpen) : S7 === `R` ? this.drawnOpen(t6.eyeROpen) : 1, T7 = f7 && (S7 === `L` || S7 === `R`) ? this.jelly[S7] : null, j7 = 0.12 + 0.88 * (x7.startsWith(`eye_`) ? this.drawnOpen(Math.min(1.06, Math.max(0, w7 - m8.eyeHappySquint * n(0.25, 0.75, w7)))) : w7), H6 = x7.startsWith(`iris_`), U6 = x7.startsWith(`shine_`), W6 = 0, G5 = 0;
            H6 && c9.range && (W6 = t6.eyeBallX * c9.range[0] * M6 + (T7 ? T7.ix : 0), G5 = -t6.eyeBallY * c9.range[1] * M6 + (T7 ? T7.iy : 0)), U6 && c9.range && (p7 || this.chained) && (W6 = t6.eyeBallX * c9.range[0] * M6 + (T7 ? T7.sx : 0), G5 = -t6.eyeBallY * c9.range[1] * M6 + (T7 ? T7.sy : 0));
            let K6 = W6, ee4 = 0, q6 = this.irisNasal && W6 !== 0 ? this.nasal[S7] : void 0;
            q6 && W6 * q6.sign > q6.room && (ee4 = -(Math.min(W6 * q6.sign, q6.room + (1 - this.irisNasalNarrow) * q6.w) - q6.room) / q6.w, K6 = q6.sign * q6.room - ee4 * q6.inner);
            let te5 = H6 && this.irisLid && !!c9.pivot && !!c9.range && (c9.range[0] > 0 || c9.range[1] > 0), J6 = U6 ? e8.irisRef : void 0, Y6 = J6?.def, ne5 = U6 && p7 && this.irisLid && !!c9.pivot && !!Y6 && !!Y6.pivot && !!Y6.range && (Y6.range[0] > 0 || Y6.range[1] > 0), re4 = te5 || ne5;
            te5 ? G5 += this.irisDrop * (1 - j7) * ((e8.pivC ?? c9.pivot[1]) - (c9.y + c9.h / 2)) : ne5 && (G5 += this.irisDrop * (1 - j7) * ((J6.pivC ?? Y6.pivot[1]) - (Y6.y + Y6.h / 2)));
            let ie4 = H6 && T7 && c9.range && (c9.range[0] > 0 || c9.range[1] > 0) ? T7.sq : 0;
            H6 ? e8.soft = Math.min(1, Math.hypot(W6, G5) + Math.abs(ie4) * 12 + (te5 ? (1 - j7) * c9.h / 2 : 0)) : U6 && J6 && p7 && (e8.soft = Math.max(J6.soft, T7 ? Math.min(1, Math.hypot(T7.sx, T7.sy)) : 0));
            let X6 = !this.kfOff && x7.startsWith(`eye_`) ? e8.pivY ? S7 === `L` ? this.lashSpring.l : S7 === `R` ? this.lashSpring.r : 0 : T7 ? 0.88 * T7.lo * n(0.15, 0.55, w7) : 0 : 0, ae4 = U6 ? p7 ? this.time > 0 ? mt(this.time + (S7 === `R` ? 1.3 : 0)) : 1 : this.chained ? mt(this.time + (S7 === `R` ? 1.3 : 0)) : 1 : 1, Z6 = U6 && T7 ? ae4 * (1 + T7.sp) : ae4, oe4 = c9.x + c9.w / 2, ce4 = c9.y + c9.h / 2, le4 = 0, ue4 = 0;
            c9.rigid && (this.headXform(c9.rigid[0], c9.rigid[1], c9.depth, t6, i7), le4 = i7[0] + r5[0], ue4 = i7[1] + r5[1]);
            let de4 = Math.cos(k6), fe4 = Math.sin(k6), pe4 = H6 && c9.range && (c9.range[0] > 0 || c9.range[1] > 0) ? m8.irisEmotionScale : 1, me3 = (1 - 0.55 * ie4) * pe4, he4 = (1 + ie4) * pe4, ge4 = c9.id === `face` && m8.cheekLiftPx > 0, _e4 = c9.id === `glasses` || c9.role === `glasses` ? d6.relief : 0, ve4 = _e4 > 0;
            for (let t7 = 0; t7 < b7; t7++) {
              let i8 = l8[2 * t7], a10 = l8[2 * t7 + 1];
              if (Z6 !== 1 && (i8 = oe4 + (i8 - oe4) * Z6, a10 = ce4 + (a10 - ce4) * Z6), (ie4 !== 0 || pe4 !== 1) && (i8 = oe4 + (i8 - oe4) * me3, a10 = ce4 + (a10 - ce4) * he4), ge4) {
                let e9 = (Math.abs((i8 - n5.head.cx) / Math.max(1, n5.head.rx)) - 0.5) / 0.28, t8 = ((a10 - n5.head.cy) / Math.max(1, n5.head.ry) - 0.26) / 0.22, r6 = Math.exp(-(e9 * e9 + t8 * t8));
                r6 > 0.01 && (a10 -= m8.cheekLiftPx * r6);
              }
              if (C7 && c9.pivot) {
                let n6 = e8.pivY ? e8.pivY[t7] : c9.pivot[1];
                if (i8 += K6 + ee4 * l8[2 * t7], a10 += G5, !re4 || a10 > n6) {
                  let e9 = X6 !== 0 && a10 < n6 ? j7 + X6 : j7;
                  a10 = n6 + (a10 - n6) * e9;
                }
              }
              if (e8.browSide[t7] >= 0) {
                let n6 = h7[e8.browSide[t7]];
                B5 && (n6 += ye3(e8.browU[t7], z6, o7, s8)), a10 -= Math.sign(n6) * Math.min(Math.abs(n6), e8.browCap[t7]) * e8.wBrow[t7];
              }
              if (_6 > 0 && e8.wJaw[t7] > 0 && (a10 += _6 * e8.wJaw[t7]), c9.rigid) {
                let e9 = i8 - c9.rigid[0], t8 = a10 - c9.rigid[1];
                v6[0] = le4 + e9 * de4 - t8 * fe4, v6[1] = ue4 + e9 * fe4 + t8 * de4;
              } else {
                let r6 = ve4 ? se3((i8 - n5.head.cx) / Math.max(1, n5.head.rx), _e4) : 0;
                E5(i8, a10, e8.wHold && F5 > 0 ? e8.wHead[t7] * (1 - F5 * e8.wHold[t7]) : e8.wHead[t7], (g8 === 1 ? e8.dep[t7] : e8.dep[t7] * g8) + r6, e8.wPhys1[t7], e8.wPhys2[t7], e8.wFront[t7]), y6 !== 0 && e8.wSway[t7] > 0 && (v6[0] += y6 * e8.wSway[t7]);
              }
              e8.skin && (this.skinOffset(e8.skin, t7, D6), v6[0] += D6[0], v6[1] += D6[1]);
              let d7 = v6[0], f8 = v6[1];
              if (e8.wTwist && e8.wTwist[t7] > 0 && (d7 += N6 * e8.wTwist[t7]), e8.wNeck && e8.wNeck[t7] > 0) {
                let i9 = k6 * e8.wNeck[t7], a11 = Math.cos(i9), o8 = Math.sin(i9), s9 = n5.head.cx + r5[0], c10 = n5.neck_y + r5[1], l9 = d7 - s9, u10 = f8 - c10;
                d7 = s9 + l9 * a11 - u10 * o8, f8 = c10 + l9 * o8 + u10 * a11;
              }
              let p8 = e8.fol ? e8.fol[t7] : 0, b8 = e8.folB ? e8.folB[t7] : 0;
              if (p8 > 0 || b8 > 0) {
                let n6 = 5 * t7, r6 = e8.alt, o8 = d7, s9 = f8;
                E5(i8, a10, r6[n6 + 1], P5 === 1 ? r6[n6] : r6[n6] * P5, r6[n6 + 2], r6[n6 + 3], r6[n6 + 4]), e8.altSkin && (this.skinOffset(e8.altSkin, t7, D6), v6[0] += D6[0], v6[1] += D6[1]), d7 += (v6[0] - o8) * p8, f8 += (v6[1] - s9) * p8, e8.outB && (e8.outB[2 * t7] = o8 + (v6[0] - o8) * b8, e8.outB[2 * t7 + 1] = s9 + (v6[1] - s9) * b8);
              } else e8.outB && (e8.outB[2 * t7] = d7, e8.outB[2 * t7 + 1] = f8);
              if (e8.kf) {
                let n6 = 0, r6 = 0;
                for (let i9 = 0; i9 < O6.length; i9++) {
                  let a11 = e8.kf[i9];
                  a11 && O6[i9] !== 0 && (n6 += O6[i9] * a11[2 * t7], r6 += O6[i9] * a11[2 * t7 + 1]);
                }
                if (n6 !== 0 || r6 !== 0) {
                  let i9 = k6 * (e8.wHold && F5 > 0 ? e8.wHead[t7] * (1 - F5 * e8.wHold[t7]) : e8.wHead[t7]), a11 = Math.cos(i9), o8 = Math.sin(i9), s9 = n6 * a11 - r6 * o8, c10 = n6 * o8 + r6 * a11;
                  d7 += s9, f8 += c10, e8.outB && (e8.outB[2 * t7] += s9, e8.outB[2 * t7 + 1] += c10);
                }
              }
              u9[2 * t7] = d7, u9[2 * t7 + 1] = f8;
            }
            e8.inParts && I4 && this.applySoft(e8, L4, R5);
          }
        }
        stepSoft(e7, t6, n5) {
          let r5 = this.params, i7 = this.model.anchors, a8 = [0, 0], o7 = [0, 0], s8 = this.soft;
          this.bodyOffset(i7.head.cx, i7.neck_y, r5, o7);
          let c8 = r5.angleZ * Math.PI / 180 * this.rig.roll * this.tuning.turn;
          for (let i8 of s8.turns) this.headXform(i8.root[0], i8.root[1], 0, r5, a8), s8.step(i8, { dt: e7, time: t6, gain: n5, root: [a8[0] + o7[0], a8[1] + o7[1]], roll: c8 });
          s8.settle();
        }
        stepShift(e7, t6, n5, r5) {
          let i7 = this.params, a8 = this.soft, o7 = [0, 0], s8 = i7.breath * this.tuning.breath * this.rig.breath * this.rig.body.breath;
          for (let c8 of a8.shifts) {
            if (c8.def.kind === `mass`) {
              let e8 = c8.anchor, t7 = c8.def.head;
              if (this.bodyOffset(e8[0], e8[1], i7, o7, false), o7[0] += e8[0], o7[1] += e8[1], !this.fb) {
                let [e9, t8] = this.lastView;
                this.move.x && Number.isFinite(e9) && e9 && (o7[0] += this.move.x * 2 / Math.abs(e9)), this.move.y && Number.isFinite(t8) && t8 && (o7[1] -= this.move.y * 2 / Math.abs(t8));
              }
              o7[0] += t7[0] * i7.angleX + t7[2] * i7.angleZ, o7[1] -= t7[1] * i7.angleY;
            } else o7[0] = c8.anchor[0], o7[1] = c8.anchor[1];
            a8.stepShift(c8, { dt: e7, time: t6, gain: c8.kind === `mass` ? r5 : n5, root: o7, roll: 0, mouth: i7.mouthOpen, breath: s8 });
          }
        }
        applySoft(e7, t6, n5) {
          let r5 = this.soft.runs, { moveVertices: i7 } = Ke;
          for (let a8 of e7.inParts) i7(r5[a8.k], a8.i, a8.d, e7.out, e7.outB, t6, n5);
        }
        touchIds() {
          let e7 = this.touchReaction;
          if (!e7 || typeof e7 != `object` || !this.model) return null;
          let { REACT_POOL_MAX: t6, reactionIds: n5 } = Ke, r5 = this.reactIds ??= { key: [], ids: null }, i7 = r5.key, a8 = e7.poke, o7 = e7.many, s8 = e7.hold, c8 = Array.isArray(e7.expressions) ? e7.expressions : null, l7 = c8 ? Math.min(c8.length, t6) : 0, u8 = 13 + l7, d6 = 0, f7 = i7.length === u8, p7 = (e8) => {
            Object.is(i7[d6], e8) || (f7 = false, i7[d6] = e8), d6++;
          };
          p7(this.model.expressions), p7(e7), p7(e7.expression), p7(e7.gap), p7(a8), p7(a8?.expression), p7(a8?.from), p7(o7), p7(o7?.expression), p7(o7?.from), p7(s8), p7(s8?.expression), p7(s8?.after);
          for (let e8 = 0; e8 < l7; e8++) p7(c8[e8]);
          return i7.length = u8, f7 ? r5.ids : r5.ids = n5(this.model.expressions, e7);
        }
        stepReaction(e7, t6 = ge3(this.tuning).cheek) {
          let n5 = this.soft;
          if (this.reactSmile = 0, !(n5?.hasCheeks ?? n5?.shifts.some((e8) => e8.kind === `cheek`))) {
            this.reactFaces = [];
            return;
          }
          let r5 = this.touchIds();
          if (!(t6 > 0) || r5 && !r5.tap && !r5.pool.length && this.runFace === null && !r5.poke && !r5.many && !r5.hold) {
            this.reactFaces = [];
            return;
          }
          let { reactionPick: i7, reactionOn: a8, stepReactions: o7 } = Ke, s8 = !!n5.held, c8 = n5.touchT, l7 = r5 ? i7(r5, this.pressN, c8, s8, this.time, this.runFace) : null, u8 = this.smileChosen && l7 !== `smile` || Object.entries(this.expr).some(([e8, t7]) => e8 !== l7 && t7 > 0.01), d6 = Math.max(0, Math.min(1, 1 - (this.away || 0))), f7 = l7 === null ? 0 : a8(this.time, c8, s8, this.touchReaction, u8) * d6;
          this.reactFaces = o7(this.reactFaces, l7, f7, e7), this.reactSmile = l7 === `smile` ? f7 : 0;
        }
        get touchReactionShown() {
          let e7 = this.reactFaces[this.reactFaces.length - 1];
          return e7 ? { expression: e7.id, weight: e7.shown } : null;
        }
        touch(e7, t6, n5) {
          let r5 = this.soft;
          if (!r5 || !this.model) return false;
          if (e7 === `down`) {
            let { TAKE: e8, REACT_GAP: i8, DENT_R: a8, reactionGoesOn: o7, reactionDraw: s8, reactionRun: c8, softRandom: l7, dentNorm: u8 } = Ke;
            if (!(r5.hasCheeks ?? r5.shifts.some((e9) => e9.kind === `cheek`)) || !Number.isFinite(t6) || !Number.isFinite(n5) || !(ge3(this.tuning).cheek > 0)) return false;
            let d6 = this.byId.get(`face`) ?? this.layers.find((e9) => e9.def.group === `head` && e9.inParts?.some((e10) => r5.runs[e10.k].kind === `cheek`) && this.shown(e9)), f7 = d6 && ft({ id: d6.def.id, group: d6.def.group, rest: d6.rest, out: d6.out, tri: d6.tri }, t6, n5) || [t6, n5], p7 = null, m8 = e8;
            for (let e9 of r5.shifts) {
              if (e9.kind !== `cheek`) continue;
              let t7 = e9.part.field.at(f7[0], f7[1]);
              t7 > m8 && (m8 = t7, p7 = e9);
            }
            if (!p7) return false;
            let h7 = this.touchIds(), g7 = h7?.gap ?? i8;
            o7(r5.touchT, this.time, g7) || (this.runFace = h7?.pool.length ? s8(h7.pool, this.ownFace, this.reactRandom ??= l7()) : null, this.ownFace = this.runFace ?? h7?.tap ?? null), this.pressN = c8(this.pressN, r5.touchT, this.time, g7), r5.touchDown(p7, [t6, n5], f7, this.time);
            let _6 = r5.runs.indexOf(p7), v6 = p7.def, y6 = a8 * Math.min(v6.radius[0], v6.radius[1]), b6 = 0;
            for (let e9 of this.layers) for (let t7 of e9.inParts ?? []) {
              if (t7.k !== _6) continue;
              let n6 = new Float32Array(e9.rest.length / 2);
              for (let e10 = 0; e10 < t7.i.length; e10++) n6[t7.i[e10]] = t7.d[4 * e10 + 1];
              b6 = Math.max(b6, u8(e9.rest, e9.tri, n6, p7.pressAt, y6));
            }
            return b6 > 0 && (p7.dentNorm = b6), true;
          }
          let i7 = r5.held;
          if (!i7) return false;
          if (e7 === `move`) {
            let e8 = t6 - i7.hold.at[0], a8 = n5 - i7.hold.at[1], [o7, s8] = this.softRoll;
            r5.touchMove(e8 * o7 + a8 * s8, -e8 * s8 + a8 * o7, this.time);
          } else r5.touchUp(this.time, e7 === `cancel`);
          return true;
        }
        get touching() {
          return !!this.soft?.held;
        }
        get touchAt() {
          let e7 = this.soft?.held;
          return e7 ? [e7.hold.at[0], e7.hold.at[1]] : null;
        }
        drawLayer(e7, t6, n5, r5, i7 = 0) {
          let a8 = this.gl;
          a8.bindBuffer(a8.ARRAY_BUFFER, e7.pos), r5 ? (a8.bufferSubData(a8.ARRAY_BUFFER, 0, r5), e7.uploaded = false) : e7.uploaded ||= (a8.bufferSubData(a8.ARRAY_BUFFER, 0, e7.out), true), a8.bindTexture(a8.TEXTURE_2D, t6), a8.uniform1f(this.uAlpha, n5), a8.uniform1f(this.uCut, i7), a8.bindVertexArray(e7.vao), a8.drawElements(a8.TRIANGLES, e7.count, a8.UNSIGNED_INT, 0);
        }
        warm(e7, t6, n5, r5, i7, a8) {
          let o7 = this.gl;
          this.cold = false;
          let s8 = this.layers.filter((e8) => (e8.def.role || ``).startsWith(`iris_`)), c8 = s8.map((e8) => e8.soft);
          for (let e8 of s8) e8.soft = 1;
          this.drawMasks(e7, t6, n5, r5, i7, a8), s8.forEach((e8, t7) => {
            e8.soft = c8[t7];
          });
          for (let e8 of this.layers) e8.maskCh = -1;
          o7.enable(o7.SCISSOR_TEST), o7.scissor(0, 0, 1, 1);
          for (let e8 of this.layers) for (let t7 of [e8.tex, ...e8.frames, e8.mask, e8.talk, e8.browTex]) t7 && this.drawLayer(e8, t7, 1);
          let l7 = this.layers.find((e8) => (e8.def.role || ``).startsWith(`eye_`) && e8.mask), u8 = s8[0] ?? l7;
          l7 && u8 && (o7.enable(o7.STENCIL_TEST), o7.stencilFunc(o7.ALWAYS, 1, 255), o7.stencilOp(o7.KEEP, o7.KEEP, o7.REPLACE), o7.colorMask(false, false, false, false), this.drawLayer(l7, l7.mask, 1, void 0, 0.5), o7.colorMask(true, true, true, true), o7.stencilFunc(o7.EQUAL, 1, 255), o7.stencilOp(o7.KEEP, o7.KEEP, o7.KEEP), this.drawLayer(u8, u8.tex, 1), o7.disable(o7.STENCIL_TEST)), o7.disable(o7.SCISSOR_TEST), o7.uniform1f(this.uCut, 0);
        }
        drawMasks(e7, t6, n5, r5, i7, a8) {
          let o7 = this.gl, s8 = [];
          for (let e8 of this.layers) e8.maskCh = -1;
          for (let e8 of this.softIris ? this.layers : []) {
            let t7 = e8.def.clip ? this.byId.get(e8.def.clip) : void 0;
            !(e8.def.role || ``).startsWith(`iris_`) || !t7?.mask || !(e8.soft > 0) || t7.maskCh >= 0 || s8.length >= 4 || this.hidden.has(e8.def.id) || this.hidden.has(t7.def.id) || (t7.maskCh = s8.length, s8.push(t7));
          }
          if (!s8.length) return;
          let c8 = 1 / 0, l7 = 1 / 0, u8 = -1 / 0, d6 = -1 / 0;
          for (let o8 of s8) for (let s9 = 0; s9 < o8.out.length; s9 += 2) {
            let f7 = (o8.out[s9] * n5 + i7 + 1) * e7 / 2, p7 = (1 - (o8.out[s9 + 1] * r5 + a8)) * t6 / 2;
            c8 = Math.min(c8, f7), u8 = Math.max(u8, f7), l7 = Math.min(l7, p7), d6 = Math.max(d6, p7);
          }
          if (c8 = Math.max(0, Math.floor(c8) - 2), l7 = Math.max(0, Math.floor(l7) - 2), u8 = Math.min(e7, Math.ceil(u8) + 2), d6 = Math.min(t6, Math.ceil(d6) + 2), !(u8 > c8 && d6 > l7)) for (let e8 of s8) e8.maskCh = -1;
          else {
            if (o7.activeTexture(o7.TEXTURE1), o7.bindTexture(o7.TEXTURE_2D, null), o7.activeTexture(o7.TEXTURE0), !this.maskFb || !(u8 - c8 <= this.maskSize[0] && d6 - l7 <= this.maskSize[1])) {
              let e8 = Math.max(this.maskSize[0], Math.ceil((u8 - c8) / 64) * 64), t7 = Math.max(this.maskSize[1], Math.ceil((d6 - l7) / 64) * 64);
              this.maskTex ||= o7.createTexture(), o7.bindTexture(o7.TEXTURE_2D, this.maskTex), o7.texImage2D(o7.TEXTURE_2D, 0, o7.RGBA8, e8, t7, 0, o7.RGBA, o7.UNSIGNED_BYTE, null), o7.texParameteri(o7.TEXTURE_2D, o7.TEXTURE_MIN_FILTER, o7.NEAREST), o7.texParameteri(o7.TEXTURE_2D, o7.TEXTURE_MAG_FILTER, o7.NEAREST), this.maskFb ||= o7.createFramebuffer(), o7.bindFramebuffer(o7.FRAMEBUFFER, this.maskFb), o7.framebufferTexture2D(o7.FRAMEBUFFER, o7.COLOR_ATTACHMENT0, o7.TEXTURE_2D, this.maskTex, 0), this.maskSize = [e8, t7];
            }
            o7.bindFramebuffer(o7.FRAMEBUFFER, this.maskFb), o7.viewport(-c8, -l7, e7, t6), o7.clearColor(0, 0, 0, 0), o7.clear(o7.COLOR_BUFFER_BIT), o7.disable(o7.BLEND), o7.uniform1i(this.uMode, 1), s8.forEach((e8, t7) => {
              o7.colorMask(t7 === 0, t7 === 1, t7 === 2, t7 === 3), this.drawLayer(e8, e8.mask, 1);
            }), o7.colorMask(true, true, true, true), o7.uniform1i(this.uMode, 0), o7.enable(o7.BLEND), o7.bindFramebuffer(o7.FRAMEBUFFER, null), o7.viewport(0, 0, e7, t6), o7.activeTexture(o7.TEXTURE1), o7.bindTexture(o7.TEXTURE_2D, this.maskTex), o7.activeTexture(o7.TEXTURE0), o7.uniform2i(this.uMaskOff, c8, l7);
          }
        }
        render() {
          let e7 = this.gl, t6 = this.canvas, n5 = Math.min(this.maxDpr, window.devicePixelRatio || 1), [r5, i7] = this.size ?? [Math.round(t6.clientWidth * n5), Math.round(t6.clientHeight * n5)];
          if ((t6.width !== r5 || t6.height !== i7) && (t6.width = r5, t6.height = i7), e7.viewport(0, 0, r5, i7), !(r5 >= 1 && i7 >= 1)) return;
          let a8 = () => {
            e7.clearColor(...this.background), e7.clearStencil(0), e7.clear(e7.COLOR_BUFFER_BIT | e7.STENCIL_BUFFER_BIT);
          };
          if (!this.model) {
            a8();
            return;
          }
          e7.useProgram(this.prog), e7.enable(e7.BLEND), e7.blendFunc(e7.ONE, e7.ONE_MINUS_SRC_ALPHA), e7.activeTexture(e7.TEXTURE0), e7.uniform1i(this.uTex, 0), e7.uniform1i(this.uMode, 0);
          let [s8, c8] = this.model.canvas, l7 = this.view, u8 = this.move, d6 = this.model.anchors, f7 = d6.head, p7 = d6.frame ? C(this.focusHead ? `frame` : this.fit, d6, this.model.canvas, this.fb) : null, m8 = p7 ? p7[2] - p7[0] : s8, g7 = p7 ? p7[3] - p7[1] : c8, _6 = p7 ? p7[0] + p7[2] : s8, v6 = p7 ? p7[1] + p7[3] : c8, y6 = (e8, t7) => (this.focusHead ? -(f7.cy + f7.ry * 0.15) * (2 * e8) / i7 : -v6 * e8 / i7) + this.panY - 2 * t7, b6 = (e8, t7) => -(2 * e8 * c8 / i7 + t7), x6 = Math.min(r5 / m8, i7 / g7) * this.zoom, S6 = this.cutBottom ? Math.max(b6(x6 * l7.s, y6(x6 * l7.s, l7.y)), -1) : 0, C6 = !!this.fb && !p7 && !this.focusHead, w6 = (e8) => {
            let t7 = y6(e8, l7.y + u8.y);
            return this.cutBottom && (t7 += Math.max(0, b6(e8, t7) - S6)), C6 && (t7 += (c8 - 2 * this.fb.groundY) * (e8 - x6 * l7.s) / i7), t7;
          }, T6 = x6 * l7.s * u8.s, E5 = w6(T6);
          if (this.actS > 1) {
            let e8 = (e9, t8) => -(d6.top_y * 2 * e9 / i7 + t8), t7 = T6 / this.actS, n6 = e8(t7, w6(t7)), r6 = Math.max(n6, 1 - 2 * u2);
            if (n6 < 1 && e8(T6, E5) > r6) {
              if (C6) {
                let n7 = t7, i8 = T6;
                for (let t8 = 0; t8 < 20; t8++) {
                  let t9 = (n7 + i8) / 2;
                  e8(t9, w6(t9)) > r6 ? i8 = t9 : n7 = t9;
                }
                T6 = n7, E5 = w6(T6);
              } else E5 += e8(T6, E5) - r6;
            }
          }
          let D6 = 2 * T6 / r5, O6 = 2 * T6 / i7, k6 = (this.focusHead ? -f7.cx * D6 : -_6 * T6 / r5) + 2 * (l7.x + (this.fb ? 0 : u8.x));
          e7.uniform4f(this.uView, D6, O6, k6, E5), this.cold && this.prewarm && this.warm(r5, i7, D6, O6, k6, E5), this.drawMasks(r5, i7, D6, O6, k6, E5), a8(), this.lastView = [D6, O6, k6, E5, r5, i7], this.anchorModel = this.model;
          let j6 = this.params, M6 = (e8, t7) => {
            let n6 = Math.min(1, Math.max(0, j6.mouthOpen)), r6 = this.mouthFrame, i8 = e8.def.pivot ? e8.def.pivot[1] : e8.def.y, a9 = this.frameKind[r6] === `half` ? 0.88 + 0.12 * this.frameEase(r6, n6) : 0.9 + 0.1 * this.frameEase(r6, n6), o7;
            if (r6 > 0 && r6 !== this.vis.shut) {
              o7 = e8.out.slice();
              let t8 = this.chinFollow ? e8.wJaw : void 0;
              for (let n7 = 1; n7 < o7.length; n7 += 2) o7[n7] += (e8.rest[n7] - i8) * (a9 - 1) * (t8 ? 1 - t8[n7 >> 1] : 1);
            }
            this.drawLayer(e8, e8.frames[r6], t7, o7);
          }, N6 = this.talkLeft > 0 ? this.layers.findLastIndex((e8) => e8.def.role === `expr`) : -1, P5 = (e8) => this.exprAlpha(e8), F5 = null, L4 = this.layers.findLastIndex((e8) => e8.def.id === `brows` || e8.def.role === `expr_brows`), R5 = L4 < 0, z6 = () => {
            if (R5 = true, !this.headHidden) {
              for (let e8 of this.layers) if (e8.browTex && e8.def.role === `expr` && !this.hidden.has(e8.def.id) && (!this.only || this.only(e8.def))) {
                let t7 = P5(e8.def) * this.moodAlpha(e8.def);
                t7 > 0.01 && this.drawLayer(e8, e8.browTex, t7, e8.outB);
              }
            }
          }, B5 = 0, V5 = this.fx, H6 = V5.shadow, U6 = V5.shading, W6 = H6 > 0 && !this.headHidden && !this.only && !!this.bangs && this.bangs.def.depth > 0, G5 = U6 > 0 && !this.headHidden && !this.only, K6 = f7.cx, ee4 = f7.cy;
          if (G5) {
            let e8 = [0, 0], t7 = [0, 0];
            this.bodyOffset(f7.cx, d6.neck_y, j6, e8), this.headXform(f7.cx, f7.cy, 0, j6, t7), K6 = t7[0] + e8[0], ee4 = t7[1] + e8[1];
          }
          let q6 = false;
          for (let t7 = 0; t7 < this.layers.length; t7++) {
            let n6 = this.layers[t7], r6 = n6.def, i8 = r6.role || ``;
            if (F5 && t7 > N6 && (M6(...F5), F5 = null), !R5 && t7 > L4 && z6(), this.hidden.has(r6.id) || (r6.group === `body` ? this.bodyHidden : this.headHidden) || this.only && !this.only(r6)) continue;
            let a9 = this.moodAlpha(r6);
            if (a9 <= 0.01) n6.stencilRef = 0;
            else {
              if (n6 === this.bangs && W6 && q6) {
                let t8 = Math.max(40, d6.face[3] - d6.face[1]), r7 = j6.angleX / 30, i9 = j6.angleY / 30, a10 = this.hairField, o7 = a10 ? 0.5 * (a10.frontL[0].x + a10.frontL[1].x + a10.frontR[0].x + a10.frontR[1].x) : 0, s9 = (this.chains.front[0].x + this.chains.front[1].x + o7) * 0.5, c9 = (-r7 * 0.032 * t8 + s9 * 0.36) * H6, l8 = (0.025 * t8 + i9 * 0.02 * t8) * H6;
                (!this.shadowVerts || this.shadowVerts.length < n6.out.length) && (this.shadowVerts = new Float32Array(n6.out.length));
                let u9 = this.shadowVerts.subarray(0, n6.out.length);
                e7.enable(e7.STENCIL_TEST), e7.stencilFunc(e7.EQUAL, 251, 255), e7.stencilOp(e7.KEEP, e7.KEEP, e7.KEEP), e7.blendFuncSeparate(e7.ZERO, e7.ONE_MINUS_SRC_COLOR, e7.ZERO, e7.ONE), e7.uniform1i(this.uMode, 3);
                for (let [e8, t9] of [[0.48, 0.088 * H6], [1, 0.062 * H6]]) {
                  let r8 = c9 * e8, i10 = l8 * e8;
                  for (let e9 = 0; e9 < n6.out.length; e9 += 2) u9[e9] = n6.out[e9] + r8, u9[e9 + 1] = n6.out[e9 + 1] + i10;
                  this.drawLayer(n6, n6.tex, Math.min(0.18, t9), u9);
                }
                e7.uniform1i(this.uMode, 0), e7.blendFunc(e7.ONE, e7.ONE_MINUS_SRC_ALPHA), e7.disable(e7.STENCIL_TEST);
              }
              if (i8 !== `hole` && i8 !== `edge` && i8 !== `edge_wide` || this.masks) {
                if (i8 === `mouth` && n6.frames.length >= 3) t7 < N6 ? F5 = [n6, a9] : M6(n6, a9);
                else if (i8 === `expr`) {
                  let t8 = P5(r6), i9 = this.eyesAlpha(n6, t8), o7 = this.talkLeft > 0 && n6.talk ? n6.talk : n6.tex;
                  i9 === t8 ? t8 > 0.01 && this.drawLayer(n6, o7, t8 * a9) : Math.max(t8, i9) > 0.01 && (e7.uniform1i(this.uMode, 7), e7.uniform4fv(this.uEyes, n6.eyeZone), e7.uniform1f(this.uZone, i9 * a9), this.drawLayer(n6, o7, (t8 > 0.01 ? t8 : 0) * a9), e7.uniform1i(this.uMode, 0));
                } else if (i8 === `expr_brows`) {
                  let e8 = P5(r6);
                  e8 > 0.01 && this.drawLayer(n6, n6.tex, e8 * a9);
                } else if (r6.id === `brows`) {
                  let e8 = 0;
                  for (let t9 of this.layers) t9.def.role === `expr` && (t9.def.brows === `redrawn` || t9.browTex) && !this.hidden.has(t9.def.id) && (e8 = Math.max(e8, P5(t9.def)));
                  let t8 = (1 - e8) * (this._browStyle?.over_bangs_alpha ?? 1);
                  t8 > 0.01 && this.drawLayer(n6, n6.tex, t8 * a9);
                } else if (i8.startsWith(`lid_`)) {
                  let e8 = this.drawnOpen(i8 === `lid_L` ? j6.eyeLOpen : j6.eyeROpen), t8 = 1 - n(0.05, 0.35, e8);
                  t8 > 0.01 && this.drawLayer(n6, n6.tex, t8 * a9);
                } else if (i8.startsWith(`eye_`)) {
                  let t8 = this.drawnOpen(i8 === `eye_L` ? j6.eyeLOpen : j6.eyeROpen);
                  this.drawLayer(n6, n6.tex, c(t8, this.blinkHandover) * a9), n6.stencilRef = 0, n6.mask && n6.maskCh < 0 && (B5 = B5 % 250 + 1, n6.stencilRef = B5, e7.enable(e7.STENCIL_TEST), e7.stencilFunc(e7.ALWAYS, B5, 255), e7.stencilOp(e7.KEEP, e7.KEEP, e7.REPLACE), e7.colorMask(false, false, false, false), this.drawLayer(n6, n6.mask, 1, void 0, 0.5), e7.colorMask(true, true, true, true), e7.disable(e7.STENCIL_TEST));
                } else if (i8 === `blush`) {
                  let e8 = 0;
                  for (let [t8, n7] of Object.entries(r6.blush || {})) e8 += n7 * this.exprOf(t8);
                  e8 > 0.01 && this.drawLayer(n6, n6.tex, Math.min(1, e8) * a9);
                } else if (i8.startsWith(`iris_`) || i8.startsWith(`shine_`)) {
                  let t8 = r6.clip ? this.byId.get(r6.clip) : void 0, o7 = this.drawnOpen(i8.endsWith(`_L`) ? j6.eyeLOpen : j6.eyeROpen), s9 = c(o7, this.blinkHandover) * a9;
                  if (t8 && t8.maskCh >= 0) {
                    let r7 = t8.maskCh;
                    e7.uniform1i(this.uMode, 2), e7.uniform4f(this.uMaskSel, +(r7 === 0), +(r7 === 1), +(r7 === 2), +(r7 === 3)), e7.uniform1f(this.uSoft, n6.soft), this.drawLayer(n6, n6.tex, s9), e7.uniform1i(this.uMode, 0);
                  } else t8 && t8.stencilRef && (e7.enable(e7.STENCIL_TEST), e7.stencilFunc(e7.EQUAL, t8.stencilRef, 255), e7.stencilOp(e7.KEEP, e7.KEEP, e7.KEEP), this.drawLayer(n6, n6.tex, s9), e7.disable(e7.STENCIL_TEST));
                  if (G5 && i8.startsWith(`iris_`) && t8 && t8.mask && o7 > 0.12) {
                    let n7 = 1 / 0, r7 = -1 / 0;
                    for (let e8 = 1; e8 < t8.out.length; e8 += 2) {
                      let i9 = t8.out[e8];
                      i9 < n7 && (n7 = i9), i9 > r7 && (r7 = i9);
                    }
                    r7 > n7 + 4 && (e7.blendFuncSeparate(e7.ZERO, e7.ONE_MINUS_SRC_COLOR, e7.ZERO, e7.ONE), e7.uniform1i(this.uMode, 6), e7.uniform4f(this.uLight, 0, n7, 0, r7 - n7), this.drawLayer(t8, t8.mask, Math.min(0.065, 0.045 * c(o7, this.blinkHandover) * U6)), e7.uniform1i(this.uMode, 0), e7.blendFunc(e7.ONE, e7.ONE_MINUS_SRC_ALPHA));
                  }
                } else {
                  if (this.drawLayer(n6, n6.tex, a9), r6.group === `body` && G5 && Math.abs(this.body.yaw) > 0.5) {
                    let t8 = Math.min(1, Math.abs(this.body.yaw) / 22), r7 = Math.max(120, (d6.face[2] - d6.face[0]) * (this.fb ? 1.75 : 1.45)), i9 = this.fb ? (d6.neck_y + (d6.body?.hem_y ?? this.fb.hy)) * 0.52 : (d6.neck_y + d6.bottom_y) * 0.5;
                    e7.blendFuncSeparate(e7.ZERO, e7.ONE_MINUS_SRC_COLOR, e7.ZERO, e7.ONE), e7.uniform1i(this.uMode, 5), e7.uniform4f(this.uLight, K6, i9, r7, this.body.yaw < 0 ? -1 : 1), this.drawLayer(n6, n6.tex, Math.min(0.095, 0.068 * t8 * U6) * a9), e7.uniform1i(this.uMode, 0), e7.blendFunc(e7.ONE, e7.ONE_MINUS_SRC_ALPHA);
                  }
                  if (r6.id === `face`) {
                    if (G5 && Math.abs(j6.angleX) > 0.5) {
                      let t8 = Math.min(1, Math.abs(j6.angleX) / 30);
                      e7.blendFuncSeparate(e7.ZERO, e7.ONE_MINUS_SRC_COLOR, e7.ZERO, e7.ONE), e7.uniform1i(this.uMode, 5), e7.uniform4f(this.uLight, K6, ee4, f7.rx, j6.angleX < 0 ? -1 : 1), this.drawLayer(n6, n6.tex, Math.min(0.1, 0.072 * t8 * U6) * a9), e7.uniform1i(this.uMode, 0), e7.blendFunc(e7.ONE, e7.ONE_MINUS_SRC_ALPHA);
                    }
                    W6 && (e7.enable(e7.STENCIL_TEST), e7.stencilFunc(e7.ALWAYS, 251, 255), e7.stencilOp(e7.KEEP, e7.KEEP, e7.REPLACE), e7.colorMask(false, false, false, false), this.drawLayer(n6, n6.tex, 1, void 0, 0.45), e7.colorMask(true, true, true, true), e7.disable(e7.STENCIL_TEST), q6 = true);
                  }
                  if (n6 === this.bangs && G5) {
                    let t8 = j6.angleX / 30, r7 = j6.angleY / 30, i9 = this.hairField, o7 = i9 ? 0.5 * (i9.frontL[0].x + i9.frontR[0].x) : 0, s9 = K6 + t8 * 0.34 * f7.rx + (this.chains.front[0].x + o7) * 0.4, c9 = ee4 - 0.47 * f7.ry - r7 * 0.22 * f7.ry;
                    e7.blendFuncSeparate(e7.DST_ALPHA, e7.ONE, e7.ZERO, e7.ONE), e7.uniform1i(this.uMode, 4), e7.uniform4f(this.uLight, s9, c9, f7.rx * 1, f7.ry * 0.76), this.drawLayer(n6, n6.tex, Math.min(0.21, 0.155 * U6) * a9), e7.uniform1i(this.uMode, 0), e7.blendFunc(e7.ONE, e7.ONE_MINUS_SRC_ALPHA);
                  }
                }
              }
            }
          }
          F5 && M6(...F5), R5 || z6(), e7.bindVertexArray(null);
        }
        anchor(e7) {
          if (!this.model || this.anchorModel !== this.model) return null;
          let t6 = this.model.anchors, n5 = this.params, r5 = t6.head, i7 = e7 === `body`, a8 = [0, 0];
          i7 || this.bodyOffset(r5.cx, t6.neck_y, n5, a8);
          let o7 = (e8, t7) => {
            let r6 = [0, 0];
            i7 ? (this.bodyOffset(e8, t7, n5, r6), r6[0] += e8, r6[1] += t7) : (this.headXform(e8, t7, 0, n5, r6), r6[0] += a8[0], r6[1] += a8[1]);
            let [o8, s9, c9, l8] = this.lastView;
            return [(r6[0] * o8 + c9 + 1) / 2, (r6[1] * s9 + l8 + 1) / 2];
          }, [, , , , s8, c8] = this.lastView;
          if (e7 === `eyes`) {
            let e8 = t6.eyes;
            if (!e8?.length) return null;
            if (e8.length >= 2) {
              let t7 = e8.slice(0, 2).sort((e9, t8) => e9[0] + e9[2] - (t8[0] + t8[2])), n7 = (t7[0][0] + t7[0][2]) / 2, r7 = (t7[0][1] + t7[0][3]) / 2, i9 = (t7[1][0] + t7[1][2]) / 2, a9 = (t7[1][1] + t7[1][3]) / 2;
              return e2(o7((n7 + i9) / 2, (r7 + a9) / 2), o7(i9, a9), c8 / s8);
            }
            let n6 = e8[0], r6 = (n6[0] + n6[2]) / 2, i8 = (n6[1] + n6[3]) / 2;
            return e2(o7(r6, i8), o7(n6[2], i8), c8 / s8);
          }
          if (e7 === `crown`) {
            let e8 = Math.max(t6.top_y, Math.min(r5.cy - r5.ry, t6.hair_root_y));
            return e2(o7(r5.cx, e8), o7(r5.cx + r5.rx, e8), c8 / s8);
          }
          let l7 = e7 === `head` ? r5.cx : t6.chest?.cx ?? r5.cx, u8 = e7 === `head` ? r5.cy : t6.chest?.cy ?? (t6.neck_y + (this.fb ? this.fb.hy : t6.bottom_y)) / 2, d6 = e7 === `head` ? r5.rx : r5.rx * 1.5;
          return e2(o7(l7, u8), o7(l7 + d6, u8), c8 / s8);
        }
        canvasToModel(e7, t6) {
          let [n5, r5, i7, a8, o7, s8] = this.lastView, c8 = this.canvas, l7 = 2 * e7 * (o7 / Math.max(1, c8.clientWidth)) / o7 - 1, u8 = 2 * t6 * (s8 / Math.max(1, c8.clientHeight)) / s8 - 1;
          return [(l7 - i7) / n5, (u8 - a8) / r5];
        }
        poke(e7, t6, n5 = 1) {
          let r5 = 0;
          for (let i7 of this.chainRuns) {
            let a8 = i7.R, o7 = a8.length / 2, s8 = 1.5 * (i7.def.sigma ?? 40) + 20, c8 = 1 / 0;
            for (let n6 = 0; n6 < o7; n6++) c8 = Math.min(c8, Math.hypot(a8[2 * n6] - e7, a8[2 * n6 + 1] - t6));
            if (c8 > s8) continue;
            r5++;
            let l7 = e7 < a8[0] ? 1 : -1;
            for (let e8 = 1; e8 < o7; e8++) {
              let t7 = (1 - c8 / s8) * i7.s[e8] * 9 * n5;
              i7.q[2 * e8] -= l7 * t7, i7.q[2 * e8 + 1] += t7 * 0.3;
            }
          }
          return r5;
        }
        retune() {
          let e7 = this.kfFile;
          if (!e7 || !this.model) return;
          let t6 = this.chainRuns.map((e8) => ({ p: e8.p.slice(), q: e8.q.slice(), disp: e8.disp.slice(), beta: e8.beta.slice(), started: e8.started, moving: e8.moving })), n5 = Object.values(this.chains).map((e8) => e8.map((e9) => ({ ...e9 }))), r5 = re3(this.hairField), i7 = { L: { ...this.jelly.L }, R: { ...this.jelly.R } }, a8 = { lastHead: { ...this.lastHead }, drive: { ...this.drive }, body: { ...this.body }, bust: { ...this.bust }, fbm: { ...this.fbm }, sway: { ...this.sway }, crouch: this.crouch, dip: this.dip, kfOff: this.kfOff, react: this.reactFaces }, o7 = this.soft;
          this.soft = null, this.resetPhysics(), this.keys = [], this.kfPair = null;
          for (let e8 of this.layers) e8.kf = void 0;
          this.prepareKeyforms(e7), this.chainRuns.forEach((e8, n6) => {
            let r6 = t6[n6];
            e8.p.set(r6.p), e8.q.set(r6.q), e8.disp.set(r6.disp), e8.beta.set(r6.beta), e8.started = r6.started, e8.moving = r6.moving;
          }), Object.values(this.chains).forEach((e8, t7) => e8.forEach((e9, r6) => Object.assign(e9, n5[t7][r6]))), this.hairField = r5, this.jelly = i7, Object.assign(this, { lastHead: a8.lastHead, drive: a8.drive, body: a8.body, bust: a8.bust, fbm: a8.fbm, sway: a8.sway, crouch: a8.crouch, dip: a8.dip }), this.kfOff = a8.kfOff, this.reactFaces = a8.react, this.soft = o7, this.pv.roll = NaN;
        }
        resetPhysics() {
          for (let e7 of this.chainRuns) e7.p.set(e7.R), e7.q.set(e7.R), e7.disp.fill(0), e7.beta.fill(0), e7.started = false, e7.moving = false;
          for (let e7 of Object.values(this.chains)) for (let t6 of e7) Object.assign(t6, q3());
          this.hairField = ne3(), this.jelly = { L: Y3(), R: Y3() }, this.lastHead = { x: 0, y: 0, roll: 0 }, this.drive.started = false, this.sway = Ne2(), this.body = { yaw: 0, roll: 0 }, this.bust = { x: 0, y: 0, vx: 0, vy: 0, px: 0, py: 0 }, this.fbm = { hs: 0, hv: 0, tilt: 0, tanTilt: 0, hem: 0, hemV: 0, breath: 0 }, this.crouch = 0, this.dip = 0, this.pv.roll = NaN, this.soft?.reset(), this.reactFaces = [], this.pressN = 0, this.reactSmile = 0, this.lashSpring.reset(this.drawnOpen(this.params.eyeLOpen), this.drawnOpen(this.params.eyeROpen));
        }
        snapshot() {
          return this.canvas.toDataURL(`image/png`);
        }
        meshes() {
          return this.layers.filter((e7) => this.shown(e7)).map((e7) => ({ id: e7.def.id, group: e7.def.group, role: e7.def.role, clip: e7.def.clip, rest: e7.rest, out: e7.out, tri: e7.tri }));
        }
        rgbaAt(e7, t6, n5) {
          let r5 = this.byId.get(e7);
          if (!r5) return null;
          let i7 = this.texelOf(r5, t6, n5);
          return this.gl.bindFramebuffer(this.gl.FRAMEBUFFER, null), i7;
        }
        layersAt(e7, t6, { faint: n5 = 8, solid: r5 = 2 } = {}) {
          let [i7, a8, o7, s8, c8, l7] = this.lastView, u8 = (2 * e7 / c8 - 1 - o7) / i7, d6 = (2 * t6 / l7 - 1 - s8) / a8, f7 = [];
          if (!this.model) return { at: [u8, d6], layers: f7 };
          let p7 = this.meshes(), m8 = new Map(p7.map((e8) => [e8.id, e8])), h7 = 0;
          for (let e8 = p7.length - 1; e8 >= 0 && h7 < r5; e8--) {
            let t7 = p7[e8], r6 = ft(t7, u8, d6), i8 = r6 && this.rgbaAt(t7.id, r6[0], r6[1]);
            if (!r6 || !i8 || i8[3] < n5) continue;
            let a9 = t7.clip ? m8.get(t7.clip) : void 0;
            if (a9) {
              let e9 = ft(a9, u8, d6), t8 = e9 && this.rgbaAt(a9.id, e9[0], e9[1]);
              if (!t8 || t8[3] < 128) continue;
            }
            f7.push({ id: t7.id, role: t7.role, group: t7.group, rgba: i8, rest: r6 }), i8[3] >= 128 && h7++;
          }
          return { at: [u8, d6], layers: f7 };
        }
        pickFb = null;
        texelOf(e7, t6, n5) {
          let r5 = this.gl, i7 = e7.def, a8 = (t6 - i7.x) / i7.w, o7 = (n5 - i7.y) / i7.h;
          if (!(a8 >= 0 && o7 >= 0 && a8 < 1 && o7 < 1)) return null;
          this.pickFb ??= r5.createFramebuffer();
          let s8 = /* @__PURE__ */ new Uint8Array(4);
          return r5.bindFramebuffer(r5.FRAMEBUFFER, this.pickFb), r5.framebufferTexture2D(r5.FRAMEBUFFER, r5.COLOR_ATTACHMENT0, r5.TEXTURE_2D, e7.tex, 0), r5.readPixels(Math.floor(a8 * e7.tw), Math.floor(o7 * e7.th), 1, 1, r5.RGBA, r5.UNSIGNED_BYTE, s8), s8[3] ? [s8[0] * 255 / s8[3], s8[1] * 255 / s8[3], s8[2] * 255 / s8[3], s8[3]] : [0, 0, 0, 0];
        }
      };
      gt = `LivLiv`;
      _t = `#ff4d5e`;
      $3 = [27, 44, 430, 133];
      vt = `M101.5 62.5V141.5Q101.5 158.5 115.5 158.5M145 107.5V158.5M176.3 107.5L200.5 158.5L224.7 107.5M257.5 62.5V141.5Q257.5 158.5 271.5 158.5M303 107.5V158.5M335.3 107.5L359.5 158.5L383.7 107.5`;
      yt = `M40.5 122L49.5 142.1M60.5 122L69.5 142.1M421.5 122L412.5 142.1M441.5 122L432.5 142.1`;
      bt = { cx: 145, cy: 67, r: 13.5 };
      xt = `M293.5 69H312.5A8 8 0 0 1 312.5 85H293.5A8 8 0 0 1 293.5 69Z`;
      St = { center: 0.3, centerY: 0.62, centerAlpha: 0.3, centerRim: 0.2, centerEdge: 3.2, corner: 0.13, cornerMin: 64, margin: 0.035, text: 0.026, top: 0.12 };
      jt = 4;
      Mt = /* @__PURE__ */ new Map();
    }
  });

  // node_modules/@livliv-dev/player/dist/chunks/align-V3ePfGu7.js
  var align_V3ePfGu7_exports = {};
  __export(align_V3ePfGu7_exports, {
    Sound: () => g4,
    fitFeatures: () => y4,
    fitScore: () => v4,
    mouth: () => S4,
    segment: () => _4,
    textTrack: () => b4,
    trackOf: () => x4
  });
  function _4(e7, t6) {
    let n5 = e7.D, r5 = e7.n, i7 = t6.length, a8 = w4(n5), o7 = new Uint8Array(r5), s8 = new Float64Array(r5);
    for (let e8 = 0; e8 < r5; e8++) o7[e8] = +(n5[e8] > a8 - c4), s8[e8] = C4((n5[e8] - (a8 - 30)) / 15) * 0.6;
    let d6 = t6.map((e8, n6) => (e8.w ?? 1) * (n6 === i7 - 1 || t6[n6 + 1].pause ? 1.3 : 1)), f7 = 0, p7 = r5;
    for (; f7 < r5 && !o7[f7]; ) f7++;
    for (; p7 > 0 && !o7[p7 - 1]; ) p7--;
    f7 >= r5 && (f7 = 0, p7 = r5);
    let m8 = 0;
    for (let e8 = f7; e8 < p7; ) if (o7[e8]) m8++, e8++;
    else {
      let t7 = e8;
      for (; t7 < p7 && !o7[t7]; ) t7++;
      m8 += Math.min(t7 - e8, 10), e8 = t7;
    }
    let h7 = m8 / d6.reduce((e8, t7) => e8 + t7, 0), g7 = new Float64Array((r5 + 1) * 61).fill(-1e9);
    for (let e8 = 0; e8 < r5; e8++) {
      let t7 = -1e9;
      for (let i8 = 1; i8 <= u4; i8++) e8 + i8 - 1 < r5 && (t7 = Math.max(t7, n5[e8 + i8 - 1])), g7[e8 * 61 + i8] = t7;
    }
    let _6 = new Float64Array(r5 + 1), v6 = new Float64Array(r5 + 1);
    for (let e8 = 0; e8 < r5; e8++) _6[e8 + 1] = _6[e8] + +!o7[e8], v6[e8 + 1] = v6[e8] + s8[e8];
    let y6 = new Float64Array((r5 + 1) * 58), b6 = new Float64Array((r5 + 1) * 58);
    for (let e8 = 0; e8 <= r5; e8++) for (let t7 = 0; t7 < 58; t7++) {
      let n6 = e8 - l4 - t7;
      if (n6 < 0) break;
      y6[e8 * 58 + t7] = 1.5 * C4((a8 - 18 - g7[n6 * 61 + l4 + t7]) / 12), b6[e8 * 58 + t7] = 0.15 * Math.max(0, _6[e8] - _6[n6] - 6);
    }
    let x6 = new Float64Array(r5 + 1);
    for (let e8 = 0; e8 < r5; e8++) {
      let t7 = -1e9, i8 = 1 / 0;
      for (let i9 = e8; i9 < Math.min(r5, e8 + 8); i9++) t7 = Math.max(t7, n5[i9]);
      for (let t8 = Math.max(0, e8 - 2); t8 < Math.min(r5, e8 + 2); t8++) i8 = Math.min(i8, n5[t8]);
      x6[e8] = Math.max(t7, -1e9) - i8;
    }
    let S6 = 1e18, T6 = new Float64Array(r5 + 1).fill(S6);
    T6[0] = 0;
    let E5 = [], D6 = [], O6 = /* @__PURE__ */ new Float64Array(58), k6 = new Float64Array(r5 + 1);
    for (let e8 = 0; e8 < i7; e8++) {
      let n6 = t6[e8], i8 = e8 === 0 || n6.pause ? 0 : 1, a9 = new Float64Array(r5 + 1), o8 = new Int32Array(r5 + 1), c8 = S6, u8 = -1;
      for (let e9 = 0; e9 <= r5; e9++) {
        e9 > 0 && (T6[e9 - 1] < c8 && (c8 = T6[e9 - 1], u8 = e9 - 1), c8 += s8[e9 - 1]);
        let t7 = c8 + i8;
        T6[e9] <= t7 ? (a9[e9] = T6[e9], o8[e9] = e9) : (a9[e9] = t7, o8[e9] = u8);
      }
      let f8 = h7 * d6[e8];
      for (let e9 = 0; e9 < 58; e9++) O6[e9] = 0.5 * ((Math.log(l4 + e9) - Math.log(f8)) / 0.45) ** 2;
      let p8 = n6.onset ?? `consonant`;
      for (let e9 = 0; e9 <= r5; e9++) {
        let t7 = C4(x6[e9] / (p8 === `consonant` ? 15 : 10));
        k6[e9] = p8 === `consonant` ? -0.8 * t7 : p8 === `soft` ? -0.4 * t7 : 0.3 * C4((x6[e9] - 6) / 10);
      }
      let m9 = new Float64Array(r5 + 1), g8 = new Int32Array(r5 + 1);
      for (let e9 = 0; e9 <= r5; e9++) {
        let t7 = S6, n7 = 0;
        for (let r6 = 0, i9 = e9 - l4, o9 = e9 * 58; r6 < 58 && i9 >= 0; r6++, i9--) {
          let e10 = a9[i9] + O6[r6] + k6[i9] + y6[o9 + r6] + b6[o9 + r6];
          e10 < t7 && (t7 = e10, n7 = r6);
        }
        m9[e9] = t7, g8[e9] = n7;
      }
      E5.push(g8), D6.push(o8), T6 = m9;
    }
    let A6 = 0, j6 = S6;
    for (let e8 = 0; e8 <= r5; e8++) {
      let t7 = T6[e8] + v6[r5] - v6[e8];
      t7 < j6 && (j6 = t7, A6 = e8);
    }
    let M6 = Array(i7), N6 = Array(i7);
    for (let e8 = i7 - 1; e8 >= 0; e8--) {
      let t7 = l4 + E5[e8][A6], n6 = A6 - t7;
      M6[e8] = n6, N6[e8] = A6, A6 = D6[e8][n6];
    }
    return { nuclei: M6.map((t7, i8) => {
      let a9 = Math.min(N6[i8], r5);
      if (a9 <= t7) return t7;
      let o8 = Array.from({ length: a9 - t7 }, (e8, n6) => t7 + n6).sort((e8, t8) => n5[t8] - n5[e8] || e8 - t8);
      return o8.find((t8) => e7.voicedNear(t8, 1)) ?? o8[0];
    }), starts: M6, cost: j6 / Math.max(i7, 1) };
  }
  function v4(e7, t6, n5, r5) {
    let i7 = y4(e7, t6, n5, r5), a8 = m5.bias;
    for (let e8 = 0; e8 < i7.length; e8++) a8 += m5.weights[e8] * (i7[e8] - m5.mean[e8]) / m5.sd[e8];
    return a8;
  }
  function y4(e7, t6, n5, r5) {
    let i7 = e7.D, a8 = e7.n, s8 = w4(i7), { nuclei: l7, starts: u8 } = n5, d6 = t6.length, f7 = Math.abs(e7.peaks().length - d6) / Math.max(1, d6), p7 = 0, m8 = a8;
    for (; p7 < a8 && !(i7[p7] > s8 - c4); ) p7++;
    for (; m8 > 0 && !(i7[m8 - 1] > s8 - c4); ) m8--;
    p7 >= a8 && (p7 = 0, m8 = a8);
    let g7 = [];
    for (let e8 = p7; e8 < m8; ) if (i7[e8] > s8 - c4) e8++;
    else {
      let t7 = e8;
      for (; t7 < m8 && !(i7[t7] > s8 - c4); ) t7++;
      t7 - e8 >= 15 && g7.push((e8 + t7) / 2), e8 = t7;
    }
    let _6 = [];
    for (let e8 = 1; e8 < d6; e8++) t6[e8].pause && _6.push(e8);
    let v6 = (e8, t7) => l7[t7 - 1] < e8 && e8 < l7[t7], y6 = _6.filter((e8) => g7.some((t7) => v6(t7, e8))).length, b6 = g7.filter((e8) => _6.some((t7) => v6(e8, t7))).length, x6 = (_6.length - y6 + (g7.length - b6)) / Math.max(1, _6.length + g7.length), S6 = /* @__PURE__ */ new Map(), C6 = /* @__PURE__ */ new Map(), T6 = 0;
    for (let e8 = 0; e8 < d6; e8++) {
      let n6 = l7[e8] - o4, i8 = n6 >= 0 && n6 < r5.length ? r5[n6] : 0, a9 = i8 > 0.3 ? `wide` : i8 < -0.3 ? `round` : `a`, s9 = h5[t6[e8].v];
      a9 === s9 && T6++, S6.set(s9, (S6.get(s9) ?? 0) + 1), C6.set(a9, (C6.get(a9) ?? 0) + 1);
    }
    let E5 = d6 ? T6 / d6 : 0, D6 = 0;
    for (let [e8, t7] of S6) D6 += t7 * (C6.get(e8) ?? 0);
    D6 /= Math.max(1, d6) ** 2;
    let O6 = (E5 - D6) / Math.max(1e-6, 1 - D6), k6 = u8.map((e8, t7) => Math.log(Math.max((t7 + 1 < d6 ? u8[t7 + 1] : a8) - e8, 1))), A6 = k6.reduce((e8, t7) => e8 + t7, 0) / Math.max(1, d6), j6 = Math.sqrt(k6.reduce((e8, t7) => e8 + (t7 - A6) ** 2, 0) / Math.max(1, d6));
    return [n5.cost, f7, x6, O6, j6];
  }
  function b4(e7, t6, n5, r5, i7) {
    return x4(e7, t6, n5, r5, i7);
  }
  function x4(e7, t6, n5, r5, i7, o7) {
    if (!Array.isArray(n5) || !n5.length || !e7.length || !(t6 > 0) || !n5.every((e8) => e8 && h5[e8.v] && (e8.w === void 0 || e8.w > 0 && e8.w < 1 / 0))) return null;
    let s8 = Math.ceil(e7.length / Math.max(1, Math.round(t6 / a5)));
    if (s8 > d3 || n5.length * l4 > s8) return null;
    let c8 = new g4(e7, t6, o7);
    if (w4(c8.D) <= -99) return null;
    let u8 = _4(c8, n5);
    return v4(c8, n5, u8, i7) >= m5.threshold ? S4(n5, u8.nuclei, c8.D, r5) : null;
  }
  function S4(e7, t6, n5, r5) {
    let i7 = r5.length, a8 = e7.length, s8 = r5.slice(), c8 = new Float32Array(i7), l7 = (e8, t7, n6, r6) => {
      let a9 = Math.max(0, t7 - o4), s9 = Math.max(0, Math.min(i7, n6 - o4));
      for (let t8 = a9; t8 < s9; t8++) e8[t8] = r6(e8[t8]);
    }, u8 = (e8) => Math.min(e8, f4), d6 = false;
    for (let n6 = 0; n6 < a8; n6++) {
      let r6 = t6[n6], i8 = n6 > 0 ? t6[n6 - 1] : r6 - 24, o7 = n6 + 1 < a8 ? t6[n6 + 1] : r6 + 24, f7 = Math.max(r6 - 12, Math.floor((i8 + r6) / 2) + 1), p7 = Math.min(r6 + 12, Math.floor((r6 + o7) / 2)) + 1, m8 = h5[e7[n6].v];
      if (m8 === `round`) l7(c8, f7, p7, () => -1), d6 = false;
      else if (m8 === `a`) d6 = false;
      else if (d6) l7(s8, f7, p7, u8), d6 = false;
      else {
        let e8 = Math.min(8, Math.max(4, T4(0.4 * (p7 - f7)))), t7 = Math.max(f7, r6 - (e8 >> 1)), n7 = Math.min(p7, t7 + e8);
        l7(s8, f7, t7, u8), l7(s8, n7, p7, u8), l7(c8, t7, n7, () => 1), d6 = true;
      }
    }
    for (let r6 = 0; r6 < a8; r6++) {
      let i8 = e7[r6], a9 = t6[r6];
      if (!i8.close || i8.pause || r6 === 0) continue;
      let o7 = Math.max(t6[r6 - 1] + 3, a9 - 25);
      o7 >= a9 - 2 && (o7 = a9 - 6);
      let c9 = a9 - 6;
      if (o7 >= 0) {
        c9 = o7;
        for (let e8 = o7; e8 < a9; e8++) n5[e8] < n5[c9] && (c9 = e8);
      }
      let u9 = Math.min(T4(c9 + 0.35 * (a9 - c9)), a9 - 3);
      l7(s8, u9 - 7, u9, () => 0);
    }
    return { env: s8, vowel: c8 };
  }
  function C4(e7) {
    return Math.min(1, Math.max(0, e7));
  }
  function w4(e7) {
    let t6 = -1 / 0;
    for (let n5 = 0; n5 < e7.length; n5++) e7[n5] > t6 && (t6 = e7[n5]);
    return t6;
  }
  function T4(e7) {
    let t6 = Math.floor(e7), n5 = e7 - t6;
    return n5 > 0.5 ? t6 + 1 : n5 < 0.5 || t6 % 2 == 0 ? t6 : t6 + 1;
  }
  var a5, o4, s4, c4, l4, u4, d3, f4, p5, m5, h5, g4;
  var init_align_V3ePfGu7 = __esm({
    "node_modules/@livliv-dev/player/dist/chunks/align-V3ePfGu7.js"() {
      init_talk_MyLl_X7v();
      a5 = 100;
      o4 = 3;
      s4 = 0.45;
      c4 = 35;
      l4 = 3;
      u4 = 60;
      d3 = 2e3;
      f4 = 0.42;
      p5 = { dip: 1.5, under: 20, gap: 6 };
      m5 = { mean: [-0.360517643461488, 0.16743399604510728, 0.5604938271604939, 0.11113173757603223, 0.32430057366582354], sd: [0.10594506137517527, 0.16778637621917156, 0.4854285831808498, 0.27988964454312476, 0.13958853053181466], weights: [-0.5810272082029224, -0.6016364363709664, -0.6215677296400837, 1.2206098224574382, -0.048122221042796565], bias: -2.3871392026880582, threshold: -1.8976507986451399 };
      h5 = { a: `a`, \u0259: `a`, o: `round`, u: `round`, i: `wide`, e: `wide`, \u00FC: `wide` };
      g4 = class {
        D;
        n;
        voi;
        v;
        x;
        sr;
        constructor(t6, o7, s8) {
          this.x = t6, this.sr = o7;
          let c8 = Math.max(1, Math.round(o7 / a5)), l7 = this.n = Math.ceil(t6.length / c8), u8 = Math.floor(0.025 * o7), d6 = Math.max(1024, 1 << Math.ceil(Math.log2(u8))), f7 = s8?.length === l7 && d6 === 1 << Math.ceil(Math.log2(u8)) ? s8 : void 0;
          if (!f7) {
            let e7 = D5(u8), a8 = new Float64Array(d6), s9 = new Float64Array(d6), p8 = new Float64Array(l7);
            for (let n5 = 0; n5 < l7; n5++) O5(t6, n5 * c8 - (u8 >> 1), e7, a8, s9), p8[n5] = k5(a8, s9, o7 / d6, 300, 2500);
            f7 = p8;
          }
          let p7 = f7;
          this.D = Float64Array.from({ length: l7 }, (t7, n5) => j5(p7, n5)), this.voi = new Float64Array(l7).fill(NaN);
          let m8 = Math.floor(0.04 * o7);
          this.v = { win: D5(m8), y: new Float64Array(m8), hop: c8 };
        }
        voicing(e7) {
          if (e7 < 0 || e7 >= this.n) return 0;
          let n5 = this.voi[e7];
          if (Number.isNaN(n5)) {
            let { win: r5, y: i7, hop: a8 } = this.v;
            n5 = this.voi[e7] = M5(this.x, e7 * a8 - (r5.length >> 1), this.sr, r5, i7);
          }
          return n5;
        }
        voicedNear(e7, t6) {
          for (let n5 = e7 - t6; n5 <= e7 + t6; n5++) if (n5 >= 0 && n5 < this.n && this.voicing(n5) > s4) return true;
          return false;
        }
        peaks() {
          let e7 = this.D, t6 = this.n, n5 = w4(e7) - p5.under, r5 = [];
          for (let i7 = 1; i7 < t6 - 1; i7++) e7[i7] >= e7[i7 - 1] && e7[i7] > e7[i7 + 1] && e7[i7] > n5 && this.voicedNear(i7, 2) && r5.push(i7);
          for (; ; ) {
            let t7 = -1;
            for (let n6 = 0; n6 + 1 < r5.length; n6++) {
              let i7 = r5[n6], a8 = r5[n6 + 1], o7 = 1 / 0;
              for (let t8 = i7; t8 <= a8; t8++) o7 = Math.min(o7, e7[t8]);
              if (Math.min(e7[i7], e7[a8]) - o7 < p5.dip || a8 - i7 < p5.gap) {
                let n7 = e7[i7] < e7[a8] ? i7 : a8;
                (t7 < 0 || e7[n7] < e7[t7]) && (t7 = n7);
              }
            }
            if (t7 < 0 || r5.length < 2) return r5;
            r5.splice(r5.indexOf(t7), 1);
          }
        }
      };
    }
  });

  // node_modules/@livliv-dev/player/dist/chunks/talk-MyLl-X7v.js
  function l5(e7) {
    let t6 = c5.get(e7);
    if (!t6) {
      let n5 = [];
      for (let t7 = 1, r6 = 0; t7 < e7; t7++) {
        let i7 = e7 >> 1;
        for (; r6 & i7; i7 >>= 1) r6 ^= i7;
        r6 ^= i7, t7 < r6 && n5.push(t7, r6);
      }
      let r5 = new Float64Array(2 * e7);
      for (let t7 = 2, n6 = 0; t7 <= e7; t7 <<= 1) {
        let e8 = -2 * Math.PI / t7, i7 = Math.cos(e8), a8 = Math.sin(e8), o7 = 1, s8 = 0;
        for (let e9 = 0; e9 < t7 / 2; e9++) {
          r5[n6++] = o7, r5[n6++] = s8;
          let e10 = o7 * i7 - s8 * a8;
          s8 = o7 * a8 + s8 * i7, o7 = e10;
        }
      }
      c5.set(e7, t6 = { swaps: Uint32Array.from(n5), tw: r5 });
    }
    return t6;
  }
  function u5(e7, t6) {
    let n5 = e7.length, { swaps: r5, tw: i7 } = l5(n5);
    for (let n6 = 0; n6 < r5.length; n6 += 2) {
      let i8 = r5[n6], a8 = r5[n6 + 1], o7 = e7[i8];
      e7[i8] = e7[a8], e7[a8] = o7, o7 = t6[i8], t6[i8] = t6[a8], t6[a8] = o7;
    }
    for (let r6 = 2, a8 = 0; r6 <= n5; a8 += r6, r6 <<= 1) {
      let o7 = r6 >> 1;
      for (let s8 = 0; s8 < n5; s8 += r6) for (let n6 = 0; n6 < o7; n6++) {
        let r7 = s8 + n6, c8 = r7 + o7, l7 = i7[a8 + 2 * n6], u8 = i7[a8 + 2 * n6 + 1], d6 = e7[c8] * l7 - t6[c8] * u8, f7 = e7[c8] * u8 + t6[c8] * l7;
        e7[c8] = e7[r7] - d6, t6[c8] = t6[r7] - f7, e7[r7] += d6, t6[r7] += f7;
      }
    }
  }
  function d4(e7, t6) {
    let n5 = e7.length, { swaps: r5, tw: i7 } = l5(n5);
    for (let n6 = 0; n6 < r5.length; n6 += 2) {
      let i8 = r5[n6], a8 = r5[n6 + 1], o7 = e7[i8];
      e7[i8] = e7[a8], e7[a8] = o7, o7 = t6[i8], t6[i8] = t6[a8], t6[a8] = o7;
    }
    for (let r6 = 2, a8 = 0; r6 <= n5; a8 += r6, r6 <<= 1) {
      let o7 = r6 >> 1;
      for (let s8 = 0; s8 < n5; s8 += r6) for (let n6 = 0; n6 < o7; n6++) {
        let r7 = s8 + n6, c8 = r7 + o7, l7 = i7[a8 + 2 * n6], u8 = i7[a8 + 2 * n6 + 1], d6 = e7[c8] * l7 - t6[c8] * u8, f7 = e7[c8] * u8 + t6[c8] * l7;
        e7[c8] = e7[r7] - d6, t6[c8] = t6[r7] - f7, e7[r7] += d6, t6[r7] += f7;
      }
    }
  }
  function f5(e7, t6, n5, r5, i7 = 0, a8 = new s5(), o7 = 0, c8 = n5.length, l7 = new Float32Array(n5.length)) {
    let d6 = t6 / r5, f7 = 1 << Math.round(Math.log2(0.0213 * t6)), p7 = Float32Array.from({ length: f7 }, (e8, t7) => 0.42 - 0.5 * Math.cos(2 * Math.PI * t7 / (f7 - 1)) + 0.08 * Math.cos(4 * Math.PI * t7 / (f7 - 1))), m8 = new Float32Array(f7), h7 = new Float32Array(f7), g7 = new Float32Array(f7 / 2);
    for (let s8 = o7; s8 < c8; s8++) {
      let o8 = Math.round((s8 + i7) * d6);
      for (let t7 = 0; t7 < f7; t7++) {
        let n6 = o8 - f7 / 2 + t7;
        m8[t7] = (n6 >= 0 && n6 < e7.length ? e7[n6] : 0) * p7[t7], h7[t7] = 0;
      }
      u5(m8, h7);
      for (let e8 = 0; e8 < f7 / 2; e8++) g7[e8] = m8[e8] * m8[e8] + h7[e8] * h7[e8];
      l7[s8] = a8.push(g7, t6 / f7, n5[s8], 1 / r5);
    }
    return l7;
  }
  function E4(e7) {
    let t6 = Math.floor(0.025 * e7), n5 = Math.floor(0.04 * e7), r5 = 1 << Math.ceil(Math.log2(t6));
    return { w: t6, v: n5, win: D5(t6), vwin: D5(n5), size: r5, re: new Float64Array(r5), im: new Float64Array(r5), y: new Float64Array(n5) };
  }
  function D5(e7) {
    return Float64Array.from({ length: e7 }, (t6, n5) => 0.5 - 0.5 * Math.cos(2 * Math.PI * n5 / (e7 - 1)));
  }
  function O5(e7, t6, n5, r5, i7) {
    r5.fill(0), i7.fill(0);
    for (let i8 = 0; i8 < n5.length; i8++) {
      let a8 = t6 + i8;
      r5[i8] = (a8 >= 0 && a8 < e7.length ? e7[a8] : 0) * n5[i8];
    }
    d4(r5, i7);
  }
  function k5(e7, t6, n5, r5, i7) {
    let a8 = 0;
    for (let o7 = Math.ceil(r5 / n5); o7 * n5 < i7 && o7 <= e7.length / 2; o7++) a8 += e7[o7] * e7[o7] + t6[o7] * t6[o7];
    return a8;
  }
  function j5(e7, t6) {
    let n5 = 0;
    for (let r5 = -2; r5 <= 2; r5++) n5 += (e7[t6 + r5] ?? 0) * A5[r5 + 2];
    return 10 * Math.log10(n5 + 1e-10);
  }
  function M5(e7, t6, n5, r5, i7) {
    let a8 = r5.length, o7 = 0;
    for (let n6 = 0; n6 < a8; n6++) {
      let r6 = t6 + n6;
      i7[n6] = r6 >= 0 && r6 < e7.length ? e7[r6] : 0, o7 += i7[n6];
    }
    o7 /= a8;
    for (let e8 = 0; e8 < a8; e8++) i7[e8] = (i7[e8] - o7) * r5[e8];
    let s8 = 0;
    for (let e8 = 0; e8 < a8; e8++) s8 += i7[e8] * i7[e8];
    let c8 = -1 / 0;
    for (let e8 = Math.floor(n5 / 500); e8 < Math.floor(n5 / 75); e8++) {
      let t7 = 0;
      for (let n6 = 0; n6 + e8 < a8; n6++) t7 += i7[n6] * i7[n6 + e8];
      t7 > c8 && (c8 = t7);
    }
    return c8 / Math.max(s8, 1e-12);
  }
  function F4() {
    return P4 ??= Promise.resolve().then(() => (init_align_V3ePfGu7(), align_V3ePfGu7_exports)).then((e7) => {
      N5 = e7;
    });
  }
  function U5(e7, t6) {
    let n5 = (t7) => String.fromCharCode(e7[t7], e7[t7 + 1], e7[t7 + 2], e7[t7 + 3]);
    if (e7.length >= 12 && (n5(0) !== `RIFF` || n5(8) !== `WAVE`)) return null;
    let r5 = new DataView(e7.buffer, e7.byteOffset, e7.byteLength), i7 = 12, a8 = 0, o7 = 0, s8 = false;
    for (; e7.length >= 12 && i7 + 8 <= e7.length; ) {
      let t7 = n5(i7), c8 = r5.getUint32(i7 + 4, true);
      if (t7 === `data`) return s8 ? { rate: a8, channels: o7, data: i7 + 8 } : null;
      if (t7 === `fmt `) {
        if (i7 + 24 > e7.length) break;
        s8 = r5.getUint16(i7 + 8, true) === 1 && r5.getUint16(i7 + 22, true) === 16, o7 = r5.getUint16(i7 + 10, true), a8 = r5.getUint32(i7 + 12, true);
      }
      i7 += 8 + c8 + (c8 & 1);
    }
    return t6 ? null : void 0;
  }
  function W5(e7, t6, n5, r5) {
    let i7 = new DataView(e7.buffer, e7.byteOffset + t6), a8 = new Float32Array(n5);
    for (let e8 = 0; e8 < n5; e8++) a8[e8] = i7.getInt16(e8 * r5, true) / 32768;
    return a8;
  }
  function G4(e7, t6) {
    let n5 = new Uint8Array(e7.length + t6.length);
    return n5.set(e7), n5.set(t6, e7.length), n5;
  }
  function K5(e7) {
    if (e7.length === 1) return e7[0];
    let t6 = new Float32Array(e7.reduce((e8, t7) => e8 + t7.length, 0)), n5 = 0;
    for (let r5 of e7) t6.set(r5, n5), n5 += r5.length;
    return t6;
  }
  function Y5(e7, t6, n5 = 0) {
    let r5 = Math.max(1, Math.round(t6 / I3)), i7 = Math.ceil(e7.length / r5), a8 = 1 - Math.exp(-2 * Math.PI * 1500 / t6), o7 = 1 - Math.exp(-2 * Math.PI * 150 / t6), s8 = new Float32Array(i7), c8 = 0, l7 = 0;
    for (let t7 = 0; t7 < e7.length; t7++) {
      c8 += (e7[t7] - c8) * a8, l7 += (c8 - l7) * o7;
      let n6 = c8 - l7;
      s8[Math.floor(t7 / r5)] += n6 * n6;
    }
    let u8 = new Float32Array(i7), d6 = 0;
    for (let e8 = 0; e8 < i7; e8++) u8[e8] = Math.sqrt((s8[e8] + (s8[e8 + 1] ?? 0)) / (2 * r5)), d6 = Math.max(d6, u8[e8]);
    if (!d6) return { env: new Float32Array(i7), own: 0 };
    let f7 = Array.from(u8).filter((e8) => e8 > d6 * 0.05).sort((e8, t7) => e8 - t7), p7 = f7[Math.floor(f7.length * 0.9)] || d6, m8 = n5 > 0 ? (f7.length * p7 + z5 * n5) / (f7.length + z5) : p7, h7 = m8 * 0.1, g7 = u8.map((e8) => Math.min(1, Math.max(0, (e8 - h7) / Math.max(m8 - h7, 1e-6))) ** 0.75), _6 = new Float32Array(i7), v6 = 0;
    for (let e8 = 0; e8 < i7; e8++) {
      let t7 = 0;
      for (let n7 = e8 - 10; n7 <= e8 + 10; n7++) t7 += g7[Math.min(i7 - 1, Math.max(0, n7))];
      t7 /= 21;
      let n6 = Math.min(1, Math.max(0, g7[e8] * 0.6 + (g7[e8] - t7) * 1.2));
      v6 += (n6 - v6) * (n6 > v6 ? 0.6 : 0.45), _6[e8] = v6;
    }
    return { env: Float32Array.from({ length: i7 }, (e8, t7) => _6[t7 + L3] ?? 0), own: p7 };
  }
  var t3, n3, r3, i5, a6, o5, s5, c5, g5, _5, v5, y5, b5, x5, S5, C5, w5, T5, ee3, A5, N5, P4, I3, L3, R4, z5, B4, V4, H5, q5, X5, Z5, Q5, te4, $5, ne4;
  var init_talk_MyLl_X7v = __esm({
    "node_modules/@livliv-dev/player/dist/chunks/talk-MyLl-X7v.js"() {
      init_params_DhsRldYF();
      t3 = [300, 900, 1800, 3500];
      n3 = [250, 650, 650, 1300];
      r3 = 15;
      i5 = 10;
      a6 = 3;
      o5 = 8;
      s5 = class {
        center = r3;
        value = 0;
        seen = 0;
        push(e7, r5, s8, c8) {
          let l7 = (t6, n5) => {
            let i7 = 1e-12;
            for (let a8 = Math.ceil(t6 / r5); a8 * r5 < n5 && a8 < e7.length; a8++) i7 += e7[a8];
            return i7;
          }, u8 = 10 * Math.log10(l7(t3[0], t3[1]) / l7(t3[2], t3[3])), d6 = 10 * Math.log10(l7(n3[0], n3[1]) / l7(n3[2], n3[3])), f7 = 0;
          if (s8 > 0.15) {
            if (s8 > 0.3) {
              this.seen += c8;
              let e9 = Math.min(1, c8 / Math.min(3, 0.3 + this.seen));
              this.center += (Math.min(24, Math.max(8, u8)) - this.center) * e9;
            }
            let e8 = (u8 - this.center) / i5, t6 = (this.center - u8) / a6 * Math.min(1, Math.max(0, (d6 - o5 + 4) / 4));
            f7 = Math.max(-1, Math.min(1, t6 > 0 ? t6 : -Math.max(0, e8)));
          }
          return this.value += (f7 - this.value) * Math.min(1, c8 / 0.035), this.value;
        }
        reset() {
          this.value = 0;
        }
      };
      c5 = /* @__PURE__ */ new Map();
      g5 = 100;
      _5 = [100, 400];
      v5 = [1e3, 4e3];
      y5 = [300, 2500];
      b5 = 25;
      x5 = 12;
      S5 = 15;
      C5 = 35;
      w5 = 0.45;
      T5 = 2;
      ee3 = class {
        band = [];
        low = [];
        high = [];
        level = [];
        top = -1 / 0;
        seen = 0;
        runFrom = -1;
        hann;
        update(e7, t6, n5) {
          let r5 = Math.max(1, Math.round(t6 / g5)), i7 = Math.ceil(e7.length / r5), a8 = this.hann ??= E4(t6);
          for (let o8 = this.band.length; o8 < i7 && (n5 || o8 * r5 - (a8.w >> 1) + a8.w <= e7.length); o8++) this.bands(e7, o8 * r5 - (a8.w >> 1), t6, a8);
          let o7 = this.band.length;
          for (let e8 = this.level.length; e8 < (n5 ? i7 : o7 - 2); e8++) {
            let t7 = j5(this.band, e8);
            this.level.push(t7), t7 > this.top && (this.top = t7);
          }
          let s8 = [], c8 = n5 ? i7 : this.level.length - S5;
          for (let n6 = this.seen; n6 < c8; n6++) this.murmur(e7, n6 * r5, n6, t6, a8) ? this.runFrom < 0 && (this.runFrom = n6) : this.close(n6, s8);
          return this.seen = Math.max(this.seen, c8), n5 && this.close(i7, s8), s8;
        }
        close(e7, t6) {
          if (this.runFrom >= 0 && e7 - this.runFrom >= T5) for (let n5 = this.runFrom; n5 < e7; n5++) t6.push(n5);
          this.runFrom = -1;
        }
        murmur(e7, t6, n5, r5, i7) {
          let a8 = this.level[n5];
          if (!(this.low[n5] - this.high[n5] > b5) || !(a8 > this.top - C5)) return false;
          let o7 = -1 / 0;
          for (let e8 = Math.max(0, n5 - S5); e8 <= Math.min(this.level.length - 1, n5 + S5); e8++) o7 = Math.max(o7, this.level[e8]);
          return a8 < o7 - x5 && M5(e7, t6 - (i7.v >> 1), r5, i7.vwin, i7.y) > w5;
        }
        bands(e7, t6, n5, r5) {
          let { re: i7, im: a8 } = r5, o7 = n5 / r5.size;
          O5(e7, t6, r5.win, i7, a8), this.band.push(k5(i7, a8, o7, y5[0], y5[1])), this.low.push(10 * Math.log10(k5(i7, a8, o7, _5[0], _5[1]) + 1e-10)), this.high.push(10 * Math.log10(k5(i7, a8, o7, v5[0], v5[1]) + 1e-10));
        }
      };
      A5 = [0.25, 0.75, 1, 0.75, 0.25].map((e7) => e7 / 3);
      I3 = 100;
      L3 = 3;
      R4 = 15;
      z5 = 50;
      B4 = 24e3;
      V4 = class {
        ctx = null;
        gen = 0;
        loads = new AbortController();
        order = Promise.resolve();
        clips = [];
        tail = 0;
        pending = 0;
        watchdog = 0;
        cue = new s5();
        levels = [];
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
        setVolume(e7) {
          this.volume = e7, this.out && (this.out.gain.value = e7);
        }
        unlock() {
          if (!this.ctx) {
            let e7 = window.AudioContext || window.webkitAudioContext;
            if (!e7) return;
            let t6 = !!window.webkitAudioContext;
            try {
              this.ctx = t6 ? new e7() : new e7({ sampleRate: B4 });
            } catch {
              this.ctx = new e7();
            }
            try {
              let e8 = navigator.audioSession;
              e8 && (e8.type = `playback`);
            } catch {
            }
            this.out = this.ctx.createGain(), this.out.gain.value = this.volume, this.out.connect(this.ctx.destination), this.ctx.onstatechange = () => this.onState?.();
          }
          if (this.ctx.state !== `running`) {
            this.ctx.resume().catch(() => {
            });
            let e7 = this.ctx.createBuffer(1, 1, 22050), t6 = this.ctx.createBufferSource();
            t6.buffer = e7, t6.connect(this.ctx.destination), t6.start();
          }
        }
        get busy() {
          return this.pending > 0 || this.clips.length > 0;
        }
        enqueue(e7, t6, n5) {
          this.unlock();
          let r5 = this.ctx;
          if (!r5) {
            t6?.onFail?.();
            return;
          }
          let i7 = t6 && { ...t6 };
          i7 && this.owed.add(i7);
          let a8 = this.gen, o7 = new H5(e7, r5, this.loads.signal), s8 = {};
          n5 && Promise.all([n5, F4()]).then(([e8]) => {
            if (!Array.isArray(e8) || !e8.length || a8 !== this.gen) return;
            s8.syl = e8;
            let t7 = s8.clip;
            t7 && t7.syl === void 0 && (t7.syl = e8, t7.complete && this.clips.includes(t7) && this.show(t7));
          }, () => {
          }), this.pending++, this.order = this.order.then(async () => {
            let e8 = null;
            for (let t7; (t7 = await o7.next()) && a8 === this.gen; ) e8 = this.play(e8, t7, o7.rate, i7, o7.streamed, s8.syl), s8.clip ??= e8;
            if (a8 === this.gen) {
              if (this.pending--, e8) {
                let t7 = e8.complete;
                e8.complete = true, o7.failed && this.settle(i7, false), t7 || this.update(e8), this.retire(e8);
              } else this.settle(i7, false);
              this.check();
            }
          });
        }
        stop() {
          this.gen++, this.loads.abort(), this.loads = new AbortController(), this.pending = 0;
          for (let e8 of this.clips) for (let t6 of e8.pieces) {
            t6.src.onended = null;
            try {
              t6.src.stop();
            } catch {
            }
          }
          this.clips = [], this.tail = 0, clearTimeout(this.watchdog), clearInterval(this.ticker), this.ticker = 0;
          let e7 = [...this.owed];
          this.owed.clear();
          for (let t6 of e7) t6.onFail?.();
        }
        read() {
          return this.at(`env`);
        }
        vowel() {
          return this.at(`vowel`);
        }
        at(e7) {
          let t6 = this.ctx;
          if (!t6 || !this.clips.length) return 0;
          let n5 = this.heardTime(t6);
          for (let t7 of this.clips) for (let r5 of t7.pieces) if (n5 >= r5.at && n5 < r5.at + r5.n / t7.rate) {
            let i7 = (r5.from / t7.rate + n5 - r5.at) * I3, a8 = Math.floor(i7), o7 = i7 - a8, s8 = t7[e7], c8 = s8[a8] ?? 0;
            return c8 + ((s8[a8 + 1] ?? 0) - c8) * o7;
          }
          return 0;
        }
        dispose() {
          this.stop(), this.onIdle = void 0, this.capture?.stream.getTracks().forEach((e7) => e7.stop()), this.capture = null, this.ctx?.close().catch(() => {
          }), this.ctx = null, this.out = null;
        }
        heardTime(e7) {
          let t6 = e7.getOutputTimestamp?.();
          return t6 && t6.contextTime && t6.performanceTime ? t6.contextTime + Math.max(0, performance.now() - t6.performanceTime) / 1e3 : e7.currentTime - (e7.outputLatency || 0) - (e7.baseLatency || 0);
        }
        play(e7, t6, n5, r5, i7 = false, a8) {
          let o7 = this.ctx, s8 = /* @__PURE__ */ new Float32Array(), c8 = e7 ?? { pieces: [], rate: n5, x: new q5(), env: s8, vowel: s8, envDone: 0, vowelDone: 0, hooks: r5, raw: { env: s8, vowel: s8 }, murmur: new ee3(), shut: [], usual: i7 ? this.usual() : 0, streamed: i7, syl: a8 };
          e7 || this.clips.push(c8);
          let l7 = c8.x.n;
          c8.x.push(t6), i7 || (c8.complete = true, this.update(c8));
          let u8 = o7.createBuffer(1, t6.length, c8.rate), d6 = o7.createBufferSource();
          u8.getChannelData(0).set(t6);
          let f7 = Math.max(o7.currentTime + 0.04, this.tail);
          d6.buffer = u8, d6.connect(this.out ?? o7.destination), d6.start(f7);
          let p7 = { at: f7, from: l7, n: t6.length, src: d6 };
          c8.pieces.push(p7), this.tail = f7 + t6.length / c8.rate, i7 && this.update(c8), d6.onended = () => {
            p7.over = true, this.retire(c8);
          }, clearTimeout(this.watchdog);
          let m8 = o7.currentTime;
          return this.watchdog = window.setTimeout(() => {
            o7.currentTime - m8 < 0.1 && this.clips.length && (this.stop(), this.check());
          }, (this.tail - m8 + 2) * 1e3), c8.hooks && !this.ticker && (this.ticker = window.setInterval(() => this.tick(), 25)), c8;
        }
        tick() {
          let e7 = this.ctx;
          if (e7) {
            let t6 = this.heardTime(e7);
            for (let e8 of this.clips) {
              let n5 = e8.pieces[0], r5 = e8.pieces[e8.pieces.length - 1];
              e8.hooks && n5 && (!e8.started && t6 >= n5.at && this.begin(e8), e8.started && e8.complete && t6 >= r5.at + r5.n / e8.rate && this.settle(e8.hooks, true));
            }
          }
          this.owed.size || (clearInterval(this.ticker), this.ticker = 0);
        }
        begin(e7) {
          e7.started = true, e7.hooks?.onStart?.();
        }
        settle(e7, t6) {
          e7 && this.owed.delete(e7) && (t6 ? e7.onEnd?.() : e7.onFail?.());
        }
        update(e7) {
          let t6 = e7.x.view(), { env: n5, own: r5 } = Y5(t6, e7.rate, e7.usual), i7 = n5.length, a8 = e7.complete ? i7 : Math.max(e7.envDone, i7 - R4), o7 = new Float32Array(i7), s8 = new Float32Array(i7);
          o7.set(e7.raw.env.subarray(0, e7.envDone)), o7.set(n5.subarray(e7.envDone), e7.envDone), s8.set(e7.raw.vowel.subarray(0, e7.vowelDone)), f5(t6, e7.rate, o7, I3, L3, this.cue, e7.vowelDone, a8, s8), e7.raw = { env: o7, vowel: s8 }, e7.envDone = e7.vowelDone = a8;
          for (let n6 of e7.murmur.update(t6, e7.rate, !!e7.complete)) {
            let t7 = n6 - L3;
            t7 >= 0 && t7 < a8 && e7.shut.push(t7);
          }
          this.show(e7), e7.complete && !e7.told && r5 > 0 && (e7.told = true, this.levels = [...this.levels, r5].slice(-9));
        }
        show(e7) {
          if (e7.complete && e7.syl && N5) {
            let t7 = this.ctx, n6 = e7.pieces[0], r5 = !!t7 && !!n6 && this.heardTime(t7) >= n6.at, i7 = null;
            try {
              r5 || (i7 = N5.trackOf(e7.x.view(), e7.rate, e7.syl, e7.raw.env, e7.raw.vowel, e7.murmur.band));
            } catch {
            }
            if (e7.syl = null, i7) {
              e7.env = i7.env, e7.vowel = i7.vowel, e7.text = true;
              return;
            }
          }
          if (e7.text) return;
          let t6 = e7.raw.env.slice(), n5 = e7.raw.vowel.slice();
          for (let r5 of e7.shut) t6[r5] = n5[r5] = 0;
          e7.env = t6, e7.vowel = n5;
        }
        usual() {
          let e7 = [...this.levels].sort((e8, t6) => e8 - t6);
          return e7[e7.length >> 1] ?? 0;
        }
        retire(e7) {
          let t6 = this.ctx;
          if (!t6 || !e7.complete || e7.pieces.some((e8) => !e8.over)) return;
          let n5 = Math.max(0, t6.currentTime - this.heardTime(t6));
          window.setTimeout(() => {
            this.clips = this.clips.filter((t7) => t7 !== e7), e7.hooks && this.owed.has(e7.hooks) && (e7.started || this.begin(e7), this.settle(e7.hooks, true)), this.check();
          }, Math.min(400, n5 * 1e3));
        }
        check() {
          this.busy || this.onIdle?.();
        }
      };
      H5 = class {
        rate = B4;
        failed = false;
        streamed = false;
        got = [];
        ended = false;
        wake = null;
        constructor(e7, t6, n5) {
          this.load(e7, t6, n5).catch(() => {
            this.failed = true;
          }).finally(() => {
            this.ended = true, this.poke();
          });
        }
        async next() {
          for (; ; ) {
            if (this.got.length) {
              let e7 = K5(this.got);
              return this.got = [], e7;
            }
            if (this.ended) return null;
            await new Promise((e7) => {
              this.wake = e7;
            });
          }
        }
        poke() {
          let e7 = this.wake;
          this.wake = null, e7?.();
        }
        push(e7) {
          e7.length && (this.got.push(e7), this.poke());
        }
        async load(e7, t6, n5) {
          let r5 = typeof e7 == `string` ? await fetch(e7, { signal: n5 }) : e7;
          if (!r5.ok) throw Error(String(r5.status));
          if (!r5.body) {
            await this.decode(await r5.arrayBuffer(), t6);
            return;
          }
          let i7 = r5.body.getReader(), a8 = () => {
            i7.cancel(n5.reason).catch(() => {
            });
          };
          if (n5.aborted) a8();
          else {
            n5.addEventListener(`abort`, a8, { once: true });
            try {
              if (/wav/.test(r5.headers.get(`content-type`) || ``)) await this.pcm(i7, t6);
              else {
                let e8 = [];
                for (; ; ) {
                  let { value: t7, done: n6 } = await i7.read();
                  if (n6) break;
                  e8.push(t7);
                }
                let r6 = new Uint8Array(e8.reduce((e9, t7) => e9 + t7.length, 0)), a9 = 0;
                for (let t7 of e8) r6.set(t7, a9), a9 += t7.length;
                n5.aborted || await this.decode(r6.buffer, t6);
              }
            } finally {
              n5.removeEventListener(`abort`, a8), i7.releaseLock();
            }
          }
        }
        async decode(e7, t6) {
          let n5 = await t6.decodeAudioData(e7);
          this.rate = n5.sampleRate, n5.duration > 0.05 && this.push(n5.getChannelData(0));
        }
        async pcm(e7, t6) {
          let n5 = /* @__PURE__ */ new Uint8Array(), r5;
          for (; ; ) {
            let { value: t7, done: i7 } = await e7.read();
            if (t7?.length && (n5 = n5.length ? G4(n5, t7) : t7), r5 === void 0 && (r5 = U5(n5, !!i7)), r5) {
              r5.rate >= 3e3 && r5.rate <= 384e3 && (this.rate = r5.rate);
              let e8 = 2 * r5.channels, t8 = Math.floor((n5.length - r5.data) / e8);
              t8 > 0 && (this.streamed = true, this.push(W5(n5, r5.data, t8, e8)), n5 = n5.slice(r5.data + t8 * e8), r5.data = 0);
            }
            if (i7) break;
          }
          r5 === null && await this.decode(n5.slice().buffer, t6);
        }
      };
      q5 = class {
        a = /* @__PURE__ */ new Float32Array(16384);
        n = 0;
        push(e7) {
          if (this.n + e7.length > this.a.length) {
            let t6 = new Float32Array(Math.max(2 * this.a.length, this.n + e7.length));
            t6.set(this.a.subarray(0, this.n)), this.a = t6;
          }
          this.a.set(e7, this.n), this.n += e7.length;
        }
        view() {
          return this.a.subarray(0, this.n);
        }
      };
      X5 = 0.25;
      Z5 = 0.35;
      Q5 = 0.15;
      te4 = 0.2;
      $5 = (e7, t6, n5, r5) => {
        e7.v += (-t6 * e7.x - n5 * e7.v) * r5, e7.x += e7.v * r5;
      };
      ne4 = class {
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
        update(t6, n5, r5) {
          this.t += n5, this.quiet += n5, this.sinceNod += n5, this.sinceBrow += n5, this.pauseBlink = false;
          let i7 = this.act;
          if (t6 > te4 && (this.quiet = 0), this.act += (+(this.quiet < 0.35) - this.act) * Math.min(1, n5 * (this.quiet < 0.35 ? 6 : 1.2)), i7 > 0.6 && this.act <= 0.6 && this.quiet > 0.4 && (this.pauseBlink = true, this.stats.blinks++), !this.armed) this.peak = Math.max(this.peak, t6), t6 < this.peak - Q5 && (this.armed = true, this.valley = t6);
          else if (this.valley = Math.min(this.valley, t6), t6 - this.valley > X5 && t6 > Z5) {
            this.armed = false, this.peak = t6, this.stats.onsets++;
            let e7 = this.act < 0.3;
            e7 && (this.aim = { x: (Math.random() * 2 - 1) * 5, y: (Math.random() - 0.3) * 2.5 }), this.sinceNod > 0.35 && (e7 || Math.random() < 0.35) && (this.nod.v -= (e7 ? 70 : 35 + Math.random() * 30) * this.amount, this.sinceNod = 0, this.stats.nods++), this.sinceBrow > 1.2 && Math.random() < (e7 ? 0.5 : 0.18) && (this.browAge = 0, this.sinceBrow = 0, this.stats.brows++), this.bounce && (this.lift.v += (0.3 + Math.random() * 0.12) * this.amount);
          }
          let a8 = Math.max(1, Math.ceil(n5 / (1 / 120)));
          for (let e7 = 0; e7 < a8; e7++) $5(this.nod, 150, 15, n5 / a8), $5(this.lift, 230, 19, n5 / a8);
          this.browAge += n5;
          let o7 = this.act * this.amount, s8 = this.phase, c8 = this.t, l7 = this.quiet < 0.35, u8 = Math.min(1, n5 * (l7 ? 3 : 0.45));
          this.dir.x += ((l7 ? this.aim.x : 0) - this.dir.x) * u8, this.dir.y += ((l7 ? this.aim.y : 0) - this.dir.y) * u8;
          let d6 = (Math.sin(c8 * 0.9 + s8[0]) * 0.6 + Math.sin(c8 * 1.7 + s8[1]) * 0.4) * 3.5 * o7, f7 = (Math.sin(c8 * 0.7 + s8[2]) * 0.6 + Math.sin(c8 * 1.3 + s8[0]) * 0.4) * 2.5 * o7, p7 = this.off;
          p7.angleX = this.dir.x * this.amount + d6, p7.angleY = this.nod.x + this.dir.y * this.amount, p7.angleZ = f7, p7.bodyX = p7.angleX * 0.15, p7.browLY = p7.browRY = n(0, 0.12, this.browAge) * (1 - n(0.3, 0.65, this.browAge)) * 0.55 * this.amount, p7.eyeBallX = -r5.eyeBallX * 0.7 * this.act, p7.eyeBallY = -r5.eyeBallY * 0.7 * this.act;
          let m8 = 0.02 * this.amount, h7 = Math.min(m8, Math.max(0, this.lift.x));
          return this.hop = this.bounce ? this.grounded ? -h7 : h7 - m8 : 0, p7;
        }
        reset() {
          this.act = 0, this.hop = 0, this.armed = true, this.valley = 0, this.peak = 0, this.quiet = 10, this.browAge = 10, this.nod = { x: 0, v: 0 }, this.lift = { x: 0, v: 0 }, this.dir = { x: 0, y: 0 }, this.aim = { x: 0, y: 0 };
        }
      };
    }
  });

  // node_modules/@livliv-dev/player/dist/chunks/zh-table-DBr3_h1B.js
  var zh_table_DBr3_h1B_exports = {};
  __export(zh_table_DBr3_h1B_exports, {
    FIRST: () => e5,
    TABLE: () => t4
  });
  var e5, t4;
  var init_zh_table_DBr3_h1B = __esm({
    "node_modules/@livliv-dev/player/dist/chunks/zh-table-DBr3_h1B.js"() {
      e5 = 19968;
      t4 = `HM5M55505555MCTP5AA5SIMMAINGGM;AA4A<4NI5;A;05GMS9555LAG105NGMLYOEHH4BAAA8HHMB5G3:HI15G5;;HH0PAMNM55A5GGAMM45YM2G24MFSNE545ATS;SMS54LHS:2T;MM6GTSTTGMBMMS;;0S0M0MA05555H5;DN5MM45MNM=<S5RAN::MM0H;::M;MCA15MSI:G?5:I5MM55ESSAGG:S5;=5LH5555HD8:350SGI<BS5095:09M3GMOT5;BHM5HM0BME3AMI5E5G<ASTST5N5;0S55:5YMNG;SF=GLLS1YLA;YM7M5IHMH;S525GCYI5MNMGA<0M5;IA;THEAALGLSYB0SM51OS;45;013J54IM;ASS55MHMM;A5M54HM55LHMJGY<0F>6:G5MYGAHF;5M5X55;;555LFMBAG;;AAMXYGM;S=45OSTMG6AY5GBYHE4G5LB;MS5OGEMLEI1TM5MATM;AMN4L4MSAEAY51S1GQ900OTMIG5MIA0S4045G;5OSGG855SSM75AHMM5MSS5S3MGSGYSL:A<@G:;GM7BY45S5NM5MLH;SN4G;5MNTI@MNON95<6S;;5MA5MOS505AN<SY5MEIMGPMHSY55;;<AAO5@SN95SAMG5ENFLFT521S55SM5SS5G5O5B05A03I5555GIG@5RSB5G7G05T5G55MM555MNMS@O1MRF2SS5HG5555GS;CM4554M;5NM=S5S55A;9SY65SGL=GSGS5JNM55I9A05HYF5H5MS5SG55555I0F5A54LMS8BLGL5RRX51T15MM<5M;L;NFG54GSL@5@5NR46BT5NGG5GS5S;SPG56S6MGMNNM~5SA92;A~ML5F0RS4T1G@M54GS5MIMYSM90SAMHM5G24RN254;G;55G2A2AYPJFHS5YFHJM58GYNJALESJIG559IGGSG5N:1EJGSR5SMAPGMG;GM4M5LG5SHA0L5J;SMAMLLLMGM3339YG;9DME9I95555;ISG5G0GM5555555::59SHM5S;G6M5M50SLNR@;55EGY55JLG1OSS1L5O5M5;55SGA6M5S5M;SSMS5AMMM@@;NASS4S555SALMQ=5M5M50=MAM5GSM=NYA;SA5B5E;S;555555FL751A555S55ARYI@S5SSS5AMSHSM5S>LGL0S1G5B2RM;SMGGFSY5HG>LM44SA005>5SR;M;M5=JM4BBP;YSMFC8MR5PGYY5BHY6;4DF1MMM55S5HS3SGY5S2YYXL;4S15TA1ABT6G551GHG7Y5;C61EG5AGI5O4M3AH55555G5Y3SS55QGTSSS5SRR5GASMIYH;NOLYMYSR5G;BS1MM05S0OGAS5245M=5=5OC55F<FM5<SSSN0GM2HN5MS4MSSYMSBM6MM55N6ML;5L00N;M510S0M;2ML;AMSAQN;N5NLS5SGAM0SNML54LNNNMGL@YY6RGS55555505<5M<53A513@MGAYAOY51AMNASRGAGYL55AM551M;5MM<A=N5M5M:5M4GPY2M;S0M;M5;GJALG555NX02<AHYAL;HQIMMSC?1;965M;;MGMHBB54SMSA6AGB50YX6;P58;B5E5GM;4;EH5<LONA65B6MS76:8L4<MAMASMHMIMGMNY;45OH5;GJ5YY55AA=1IE0;5;5ABE5A05G5ACFGL5MSAM6655MHRMPJM0MA;G555S555S6SAAN4H0I;GGGA055<S150;5055ISR5M5A9MF><5NF=2;<M5L4G;G5S4=;541PRSEC5;;A;<NGGO5A;H05GS0LM5AA;B50AMMM2>GAY44A5545MG<9MGMAN556L50;<RTS45MAG05@;AA5M;L055;B6S5GMM555NMIS5;0M;Q4SI54;H51;;5RA@NMS5=M45Y5MM0A55BN45T;4SA5SA50@TH50<PGT5S55M;MSGN5Y5ARS4T5M5N575L<5N2H7CSMTS@G5GM0;5A5;BGGS0A255;55;FA0M1BSM;MS460MM5A~5AMR;M58;4505GI00RS;>AA5MM5G555555051@5G5GSA<S;5Y=;22GRG55N7H55J5524A745MG5SS5M5E45MG55SY6;3MS55G5T;;5NMM5RY;SHCSMYRFMNH55<AMFSSM65HM5N0BS5T7558;5M5IIHSLM45AF55NAIAMM5M5Y85MFS=<RHG8G;L@545>NLFF>5;II5A>MAGN5H4S455SA5A5R55L55LH@45GM;S5G4R44@NSHAMLSSMH455;5NGOTGGSN6A;GGGN:AYLLGA5AG<AH;CT5N:STMASNNSGCNN0GGG5RSH544G0GM;CF505N;ABSIH;SS;A555555MR>M5MM1YHMPYF;377555A;IMMMM5MMS5L1B9S=15;Y5MA5IS5L5IG0?0FAD;AS1M;LGEGMS4FFF051JMGM;XMMR5HAS5E50AAS50H3ANSS;5A6ISG055555540MSN1E1HH5YSM;073SBY5M24S;5M;RRC;5CMYAGNRMTC0SSIM0Y:;G5G5505G75MAHMHOM;M5YLG;5;LSSM5T67GG:30S;0;A4G;H;IRAS5A11TM2S46;5GT560N1MP5GAH9GSM;5;SIR55:50SMM5H5;B5GGMJ56;G5SGLG155SSB;Y;;0GN5SN6S@54577;FF<SP>55G@M21M;GM55BS;MMA5MM5DSN5;S54NS5;Y551C5G3S>;;;M;AA5;D9555NGS05M5;HIIS5NBS54Y554SYSM;00554MR5FN5N5FFRLL45YNR10M:555;H2;G5GG;HGY;A2;AHMGG59O5OSYLEA5GS45SM0N2GAANM0AAM88HA;5;S5E50055M55ANIH55A55T516R5MN1SM49S9SSSA5M557H5557M5Q5Y7S0;650B05RAT5M9AI4AXFM4SS5A455S3MAFQ0G5E25:EMN56G1GM;G0MT2?MN5@N4M9ITA9N3BTSG1LAA554NASM6P>MI;S6;Y3;J1DELMMM4502SGMMNMY5I:0G5GM555S5A4SSHRMMMS;5Y5NJRO6<N5;HMSSMGNG0@0454IS5L;S2EAPN;AAM4M4T4=RS;M5M56ISSPBNB0NTMT0LSYYSMSAG5F066@PG=Y=5L015GMS3<R5QQSSLSM;MSSMG04IHAAEM:04;H0YLSS55H5;M50B4@5AYTNM@P54MS<S;2ES5HGP5P0HSSNPN;AMSAR24MON0GG0S1YASG0IMNHFFM@P102ASM55;NSFJHMG4S514410IIH1TRS2H55BLLMSNM55;5:4>;GG0:52OGB5A52SS>4R5S;MYH5MS4MN55P33SHS5EMI5S5R5M4GH504L25AMMTIFF4N5HS4NHPI>;MLG@N4N5L544SH5SSJL4NG4MSSSGT2M;;EOM5M8M51MGFS<554;4PGSG50MLEMLS=F4RRH4PLF5S5GTA0GG0@0GHM;JG5GG5AM0H1MMG;;SM<5H5MSG;YG55515N55;;F5JA5IG55MNMHJAM;;SELI5PM5TMLMLMT15LM>5Y5MGB4ML5;NS5S4Y5HH1MG19;SMY5XSA=95E;;555N;YGS55S56665SG;55>554SS;00<440200050ASGA5G5S55MHM5LMN4YI;MIYSSYMSB5MMIMS;SL5MN26@IMQGSGXXM;XYSYS4SGM;;L50SL6SSFHM:B5;TGSM:N1000BS6MS90M;SM5SY5S0451AA0Y5;AS=L5YNEA5LAI055NYG=J05LMIG5SA2GSHO;1@6EYSF665SGHDM0N5MJRMGN<55L05;4566TSC5Y994L<SF5;;G;Y55HB4544SSGGG5L5Y4MJ;;GGS005:::SA;AHG5;N5INGS7GGG5GHM;5T009A0MHMM506G5XNP5MM5M;PSBTG4;NNNG5SF;MTM@GSM655FS5@BG5MN7SASBRAMM@GG5455S;MG@55505Y5SS55MTOF5;=M5N45L44M;A;5S050S5HS4NNHRSMS;MM0SNHF5LSTNHFSLSFFSFMY5HSNN4S554SSRNNNSN555A5MY55RGA5YGYBCC5AAMHM1M55HMYS1YME5IMCM53RM91MMG5N555>O1S=RMA=MM>HHI5SF55;S5;MYM15SAI5505N55M;A2GA;YJN<EH1ISG155J5;SG52D1A;D15M5EMG35II5J55981APGSS45IRSIIM505<<M5IM;55>MIM;5S01SYFB5GHM1S02;MEG1Q5HM5MAGA5GSG2M<CI;4IM0G5BAGGMTT2A;5QA6N@5R4AMCMAAM0A@H45FHG5GMM25BQ5G5I5SLL4FMHSMBLMHYNMM1SS4SGR5OHMF9YNH5IHH65M6MMG5HGEGBSM51;M5S5EMJSG5FM;HJS05@SM5555755II;5SA;3IASO55A5GJA0SMMS5FF5SMSSHHHHNN5M6GNNTM515I7B15HMMAAM1GH0;IMLE0;G0M5MY;05XA0;MYMGGM4G;1MGM5MGA4TSSSM5O5EYN10NM;1M;;MO;G;5S5SPF51YMMIH::5M5M::55;;5MM;M02M3HSJ6GGBMBM5<0GG5TOMMS;5;SR;G@5SM5G5955GB<55YH15JOA;0Y1F4;1CSGGY5RMAM5HG<EM7MNL5EMI<SSGI5YGIGM5BGS>MHM:YMM4;5>MSR55S5GS;M5GMGA0SSM5HG5LSMYM5X;6;GSGSM5N7;;S65GN5;4T2BBNI;5NTGSM;LM55SMCHSSMO2H;GS;SBB<L45GHNLL46SSSBJGQO;S58LM55M5MGS:M5;LMA;A5M0NMM4TA;S5MMR0AG;M5MNS6AGSBSY5;;OS555A4T5SS5;G:M;OJGM5AOSN;SNTTIS5JIHPB55H6;25;T0SN@5TG5:9HSSSGTGGM0G5MGY5LS5;B5Y;=5NM;B0L55HMYS55T;JG;G1DDAM555SJ;5G0525S5AS5R<GMHX5N52S;BM5MM@SMMTI4G<GMG;MY7OOG5;MRISS5;HHMM55ASSGS;53944G5MSJM4B5SGS5;IHGS455MG55NSGMMY5;SH02HL;Y5840LNA5MTH5808SM>48AM@@N0=M55<E@P;S5845S45MY5;HR4J5S555;NBSYGFM;<S;S5A55GM5SS5MM5MS5;55;SSTSNFG5MMA5YGGG6MM2GL3AOSG5HH5GQNAA55A:C15:3F5A555TG5;5AGAB;SM:A850@1;4MS15TE0MIMM6;5;MN5O5Y6GNS1M5;T0:HG5=AA5;=E110;5A:5TG1IM74CI50;501;LNMMI5>P;0AYJG5E5G55DR4E111L45SY51AA0YA1511MLYAFS5B4L=;S;AMS;LGGS5;55HS;SI5M41M5MAAAMS0F;;55G45R5XS0SRYM40<5S455;MSST0A@A=;M;;55;PFY7SHM540S595BYAG;AGA=X155RS;GNSC0C;N5XAA4;1S55N0M7;RJ8E1Y5<0SNG;SSG74R@A<MS;S5:M5AA5=M5;M55M1GSLN0S;45HAN;R55;ISMGSNAAYSS;11SF5JSM585557N@S;ASTNS4G@IN5AS2MR5MG;HYBO05N50Y0<;5MM44;5AAGSS;G5SSNSN55O0N746M5;@G;5AMFSA55;;=GF1A5;05MF4SAA5SA5MP6S@5555115L5GM05S65S;6S@S55;B6;5;G10IA555AAG55I95MMA5R;M5F@@G5G5555S4>5SHM0MR25AG;55>>;5;150AS4MHSOO4;S4S5HS;;54GM555;RL;S55M555;=;SE47E5=AA5NCM;R5SF55555<S5BR4F5A;CAM5;5MM5SM55S5I=0YN68AJM5A5M45YNFNNL<SIL;MMA>SSR51AFR4M10R5G5RSYAL45HFFSS5S4SHP4565S;@YJM5455LS055S4L4MSSMYCCA5<5HG513;=SAJBG;;5JG;MY5J;A;ATM01Y5ARRI5SAH55;N;MA5A5M05JG050;M;EG4YGH555AHRIL556SMM5IS54Q114T4NA;45GS5T;5<5AMMHE55YA55AMMAAMLAG5G355TMO<P1M52XOI@E3SMMLG5H@5STHMM31355STBMMMAL5AM5S5YY54555MY5M50M0JJ;;BTO0;1S;;G35S5SJ;9MGHMMN;35;Y05IMHS=;L;5PA>OY;5GMMTQS2L56G0I0AFS555M55SSY5MMM5GGN5555NTS55Y0S;AM;;C;;B0S5;0SASACMM5LMMMMS;HM00L45055QS;H5TSYJSNHGNGM24S400;0ACJ55565M5NL0MM85S5D>GL5S15S54S5MOL;MHM55NNL5G5Q;55H5M;51MN0NFG8Y0CL;5S4NAFMFF4@455NGNNYN;NG;G55;2;;MS5YSHS9IN<479ELQYMX5A;44SJ50;5MMHG0G448FD;N>75GGDG:1CAA5LSMAIA;M5F5SST5B55Y3BMLM5;:1AM52MH5GGLMG55SP04A2022MN5QOSG50SG;1G5MAGAG1GM<MAM2II0039HE4MG0AM;0LR6P5AMGT5;G5MLFS;G5955SGI5MM5555A1>HNNMRIAHLIL4;13G5M0E1>5M4@25G;5<;SA54LBMM555GCA0ES1A;4GI@55MGOM550;AMM@PLF5515MFGF;L4BGY5M;MLH5;L;557:51:IMAHMYGSS66<3G545RH0;;HM;54ES;S55N5F00SHAGMGG555SASAST5~HS@504;5M55S55YA5;OMAM=7ERGSM4@9M6Y5G4AM<P1F75MSG50GIM5MM:O;S50@55M5X;5;9G8BLLAMHAYMS;AG53NMLI5?5M4RSALLMI:GSPMM5;5;Q11O;G;5ML7TTGYG550MA3;5MNNTSH;:S:MAE;4AA5599;ML0AF5SHAYY;A45MS0YO5AMI7MG585SSMGS5SS@MSJE;75HA;ANENN55GSH;MNN5S;T;5<OI0AY@04N7SSSSM9SAMSD2GGGR:M4T<PGSS0;OSMSNG;TANPMMS5AH@5@:S5IM5546T;XY;GIS5H5E@J4FGSY50;15NMJG50S55Q5S2;NSFMMS6M@F5S5M;5;MGM55;15;;S@MAAS55S5PY55AA50S55S5FIG5MMRSBSA5555M;S7<G5G5SRH55SS52MM5:4;GLAM53G5;GRF4J@5G;G51FA;5G52>4057G5MS;SGMN5SH6YM5SGCG5S;;N5M;S35>B54L@5S:35A4T;;;58Y;GSSSSM@5ALRGG;9G4;SG@45GM;M5MAMFSGN5G55LFHMS5SS;5YSHMCNR9S5MS=I;G5SMS5M5S55H1G;LL58H55PM5IAMSLLH55H@MNMJ5S;MS=;G;P<M5SRR5FL5XPS<XM5GNLQAAR5GMGFNLG;S6G5RTF45SSY5LHSH<H5F=54Y5;NGSY5AT@L545SN44GRL14TL5SM5MTHS<Y5GM5HSMY;TS45AM0MMYMM5555555HMSTS5N;B5M<GM5Y7M55;55GH6TA5M;MCBMCC0YSM;M;GSSL;TLS56MS;>>0>G0S;55YYG5S15AGMTRH?MN5;5MS;T6AIMM5H5AS5H5G5RIGSSG<5GHMH55;5YSSSG5MH<S5H5B5DPP0SGTIIIIII5255IR555DAY6FSYD5AA55OYASI5525GGA;S55XD2GF5CF5558FYSMMJS2MO4M5S590RIE;GMMHM5000;M0G5XM0TTSS;IB5S:L;3AMMAI;P5S555A5035MA2AM5I5SBBYMFG5MBGA5MMSJG0MMRYG5SMOO56G3GSG@M9YYMH<TN5N;;5<;GAMDXP5PJG1I5MO1S5A@P;9<L:59NG>PGY5AAA;LJH3Q<SM5G5NM5GYSAH5GS=SJ7;G:<GG532MGIM3MGL;L1=MMLY5G;RSSE1J50MB57SFF5@S=;MH1SNSS5;HNAS0RMM6ME5MMHBM5G5@@0GM>RHJSM=N5SGYG55SY6AFIYGM55JA051BY@H5MS55;MA;3SM@5;GFYMRAN;Y512A<M=A5GHCH4545L;EBR;9HTG45M5GGPS;OS;G;IR5M5;RGB5SM6G;S;MLSMRS5G44RN<T5M;:S5;E5MA50A5NG<5AG;<Y;4;5ASS;SMM5MGANL5A755GM3MF4Y5GR;7QGSI5TLTF5JML:HSY5TR;1;GN4;MNSS2MH=7N6@QMN;M;N;FMGHSP1MTN;;@5GS4TAMYG35=<<MN6FS;N;5NGSJ;2HN<G2;P5;4SM61PRMMPSAN55PS>YM7SSG95HH5MS;55TIJMG;BYG555AN5FAN41<S545S;RM0M2H4S9SY@N5=H=MN5NANR08;;;550@A5J5MH:2CNL5BM65;MG0MATAHF;GAL5MF01GG165P;S55MMMMMES5;M5;SI5S;H5FMN;2H;X440I5TAGI1M5A;5MJ0FGG<53B;2MT1M05MMMF@FMAG@M55LN55G;5<;NMJ5>55R40M59SH2M25@7G55GY5ASN54SM05GHGAG5H5G;YRMNIT5=5SSB1M1NGSSMFMY;5J:G4;GH;0555YSN5GG5SI555GGCLN;;;G;554;5;GMG75T@GE5;SS5MTF4LTLP555;STLMSL0MBS5RSN05;5255HSIY5MMARFAM9;MSSG5GM;G4IRJMGJLHH8MMIM5FS<5HHSMAM4Y0CANIGSHIAQ58SN@5XL<0FMMHG0SS1;15>@SC;;GIASFM5HFLM5HSNS5SGF4S3G4GLHJMRSH9LHSN554S435NA9;R4GYBS35SN5H554NLJ55555H51G44404YSN5NTA1P5;S55SGL55A5SMA5550MG9@G6CHFSI51N51D54S5;5MM55N5O55;G;5E1SSLASY51G155I0G5G5SNMRM5AGA4M5Y;SR50AASHBA0MNGP55G45GS;=NS5;S5Y35NS~5M:RMEGSCMAM0574NY9MFGMG;YGS5MN55YMSMBNX5N58Y5O9L;;;MSBG5E<5G9IG@MGM5NNHST54IG5;55GR;N;;SG55S9RSM55SIHGN55M445NGGTP5N5MG@P5Y5N3AS0RGS551GT4M4OAS5556=5SMBMT;;MTG45G0YJRHBFGN5@MI1GFSGH@7SH;SGTGHM0N@5<:G2;55;SMMMH5M55N54NY5Y;;;59M4TLG593NY4P5HG8M5HTHS4555SMSGRSGSLNHS5S5F4FS;YMA50;41FL>1@X40Y5A4LFS4NMSFN54N4GSG5Y;J54G4L5T551;1;N0N5SSEN1SN0G5615;5S5B5O115S1G5T5OS1=5<<G0;@@IA>5D4:232D5BN;OMSG<;;DMSSSM;M2;SBGMLL=M5M7S;GY5S9O;Y5GMO@S25N2;G55MLGR11=MANSASS13AM5A0;552<5=A0H55T5@M5GDOIYH;15AGLQIL0<ASY5=GSL5;5;5MY55FAG4G5M5;T;TI2MSL5H54OMN5L5SM1Q51ML1H4RS5;NAGJ5HM;085G;RS@GGSN9<NMG2N5S504S5AO<<P50;=J5NA2N5TM55H;552M5>55005S7SII5CLYG04A5A;5;SGS5SS5SYLOA@8R45AF5SJ454@SMSS2MXFTG0A5M:1MGM55ATMT02GBE6S0IO1NS8S0SP5IN5S5L5H0ISESM=MA55=M;4;;HG5J5@I;;S3FM5SL5SAGNA0Y@GGMHY16505;SGY1O45H;66;MBB;YPOMSG5SNAS4LAE@0MLLMRAA90SI5;JTY;4J;NSGA7;GM6;5M70FG5N5OLMI1SAM3MGGS;T2P;SMM5@JSN45S5S55RS55N04GHT5R;@MFA06B;MH25@5L4SS5AS500IG5;5GMHSGMLMAAS0R85HNHNFB;A;YY5L4GG5SCM3M@MSM0I5Y555;5S5;SSGTMFIG6S4MMS4<5RGLM@L5GMSS4FFL54HJ5G55555=S=GM114L0~5S17356<~~0GLHIM1S5M~58CSIOA;~MHMS@M<857L;BI56HN55;SS55;M;55R;G;B5FEB79LS<5;5SE4SIM5M;58II@Y@5DT3E;SSSSNESDA15054@7;GDD;S5I5MRMR1H35;TDYH@;SA55SM05;5;RM5@S5L55AISSIS5GGMH:4MIS45;AA55YRL0;<1SSM5SIHLG59G1I5;MSM5;3M;YMQY55S5IR;BMS;GHSNS50MM;0PAM5GG2I55ELMAAB54A5SH7555Q2LMMS0MIIJGS6NTS0GG5;GMTA940;GTA65G5HH@5SMM5H6M51S@5ARS5O551;G@HGA55A;S5@@>MHH5E4F5@4SQ5H;01S5SFTNHBIRLG5LSL4OMM0SS;8LA4MSSHHYB5S@44==S13;311OM552;1S5SML5>M5750655I0ASM05555;S55N=550M5L1;5I51AYA;S5GYYA5G5GJMHTO5G7;H;H=0;05NS;TS3551EA;5F58LMYS150FYA50GLDM5Y20MMNS5;MM19;JJ;MTP1325P25SAM0;0;A5;5Y;H;P>G;;PMNSLMM55SIJFSGJSM:JSM5S>;50N>G>;;PA555M;AS62SM;4S5S;0:MGR0M;L4SSSSGIID;LFHS5AT;25MS;5;SPGASSS5R2Y3<2ASJ6A5;;A5G>J29;5H5A>;G@M21;S80:OM5CG;;;4;S5NYG>LSSN0S5SG5YPA5LY0A8PIPR5SSPAF8F52MG55G2MMTA;SMH;MA;HYA5A505;N1MMMMM5B;G5M355255SLEJ655MM5SI60I;NS5;;0NM93>5YT;AAM5;6EDG4OFI7L1:===;50LFGBL5G;SG5S645FS0;HMNG7M4GA55MN5H;5S54GT552@B;;<@H2SN5;TM5F;SRGA;7NSG;MGMLY=M;5S;F0SS:OHSBM:0S4OM;4NSMAASHO;INA;555M47SM55SM;9SSS2GRG6M@M515IN5RAS5MR1NTS;;450;55M07@F55;HR1M>MSGMA:M54Y;;SMLM55155MLS5M55;STS;;;RSGNS5H5IITI60;ST481M=025S5RRMLL3S1HLFF>=5545NMML:;NMM52S0SMMM7SG:HM<M5EEJGM5PAYGG;SM5JXT5B51GS5MM5;5SM;5;M5A5MG5SLFIM5MF5I;S<MHMA;ENBS0MHPMMOA;BM55M25ESMTMMM55SSLFJ5L4NM5R@TTLSM;GAM:GM55HSIRAAG95T;2MMIMTJG1ILL<GI=L>;RM0AMMGYMAM;GMA;HMMS:GHGSFEM54EYSX;5MM;G5S0:FGA:;11MMM;:7;IASTGR5HMOMEI@SGGY;56SMTMY;M55M55GFSFM5D5PMMFGMH6A;;H5SMS5C5AGSXSF;S4@TIMS6;A5X1;4AL5S0AGMGGT;M05;G4S50O10I0G555BS0M50555G5;A5<5G;AYG5SAAH<00TYG0055TS5Y4MBS5555F;S4555GA5FSLGMESGGM5;9G2Y5GLFIMM51MYGGGM5HGMYSI5L5;;;0M5MGG:7TM52G0GM515MM5;0SNG55;IISHG5;5MG4MGLSJ15ME;735MML;FEA3553M2=MSGFJO@SYMH0SIGA;5MS;F35GGM55;GA4I55;;ETG1L4Y5S5G5M;5MGA55M;N555A55T<S5S=4AIII;55TS5GM;M5AF=ML5YE5GGSSYS5N;G=;SA@55@SSO;5SI;MGHGN;XBGAMS5MP355O9G5SAA2SGSM@T;5NA5Q@;ARS55F7GLIAG5MG5F4SCLSIMGN755I1ATP5;5SHG5AGI5MSG@;FRA55A:5G5=J5545SESJS55;5;455FM5M1M15YFFN=555ASRCA4M4STN5;5MRAMHM;5A3AASA;FFSAHT4FSR4SNGYRO55LM@HNATJM3;;;X;RSML;5S5I1B55@9ISH;J5G1L5Y=>G5AMG5LMGGGM;NAL51496Y;4SE45MLNFYMS15LGMA5555O@PAYGGS5MLSE@OGA55A5555J59555>55@M455=5GGS@5RLAMR54JMAMG;A<M5AYNGT;0:66A4MA@?MG;I;5GMM9T:5MG3ASA51MEMMMAG5RMES;=GYLG550EA;5GMGSGG1Y>GS5M:5SSGA51S5GM5;5SG5S5@S7SESGF5HRSSY5SGM55SSMSSMP;X;AG1G55M;AMASGMEMSS;EMGMNG9MY:G;ALX4AS5MM;M0SSANM50507S5AS:@M5IALPMSSG;AMMM4MQRJTG3XYH5MY5S;S4PM5GMJ2NS1MAO5;GPNENAA2SRGOTHM5MT;555NGY;N;SHMHSL1G1ASMS5T5SMF5ET;5FG5;SG;G555I9GLANMGRSS2MXD1RJSGM5S3X7H5>05;SM5A4SS5;AM55LT34A;S45RAS55M5T5;SM;S555GS5I5HFSH5YMIS4CY5M70>RS55<YRS55F5H54SS5@L54RRMATGAS;NM05M:NTG;I554:G:9M63G;@GS5SERG;MMGA1EG5HM51FSG4S5SSS5@S5G;5SAMS5MMMYLHYMQA5;;NPA7A5@SG50XSM;5SP4M2MTSMA5OSAS5MXOJNMEF;9S55LHSI12RHA>5S45;5S5555?S5?S?M=I555HHM55;5;M6HR5F500505@@E;3GGY2GJ515MSE;N5S5ATM034GMI2@13L5NIM;G@MSJ5@IMM40J55P0<<9150G555LHGMA5HSFYY55ASH05ST;S5NM3595RR;@55TGHG69GMMSE57H4HIL@MYMS5MM;5SS55G5MSQ55MGSSMOG0SA;;501HRA0L7503HSS504452;MAAASS654445RMM;55T1IHMY5YAG4:M5<@@515@M4A<>56HMN5GMTM55G;M1R5;;L;<04FML560SAYR5;RIMYIMA6YIGMLMYGSRSGR6SRRG0;GMSRM5LSLMMFTT5MGHGM55@HRMA;5;=55M:5FANG5F55<5GM5EQ9O1S3;<40;4GT60MISMMQ;M5;G5S;NAS5Q1=YSO55MQMLIME1;SAO5;M1DYG;MHY0FG5FMFN15H55;GM5GG60;O:MS;5MSPSSS22MSL555M4JF40=60A5M<;AR5MP;;S;SGAMA1;RCAA44IG@LR5SS4SI1:ORSS5SRM44NN:;AEEYQ50GIAGM<PL5MA@<M0M4G54TG@65G0SN5T55I5ESLP0;S1SX0A5GS;H=4MIS5XI<5FA1515E5>M5X5HXMS;LG7L54SS5;3M55GS:5S9H5555F;RIBSGHS4R5;GMSIY4<5S1M54NFA5@Y54L5;S<55L5M5RAM5APRMM;SSMA5;AST50TGMMATTMYAM;;;AM5GMS5CC55S5;5BA555H315315531IFGS5LG;A=S;55FG1M5E59L5T4MTN=8RY5A;ODS515HA55@5S0G;55FHMSA8MFF55;4SS;NEINN55H:M50455S70H5PJ5STT5GGGM2MSSM5IE;NBMM56S:EASFYMMMN91RMM553BSAMTM0G20Q:5GH<OHSNLI6S55GGMN4L55M2MLB;DO1AJHHYO@GLL=I5A0S7GH5GYSR5GIPE;GINEA235221M>MMMMMFG4NSHG;JLFH;S5;T5MRBMSMSMA52555ETGM5SH53FFG2GGSGY5ES55MM55M605M:SM5ILM4G5554I;5SM5MF;M@HYM;H2GA0GNLAE:H;ICTMGSS;;BOM;LCG>L5AAA5A;7YP8MM;;YNM<A55<A50G@5S4E6>6S4D54RM<GSA<HHG;22M0MMYGSAG4FYNYR;;C55AE:5AGS5851LG=51MSMMMSC5M55;5GLQM007ANGSL5GS5GM;S5;I55Q4M8IN555NH5M0;4;AAS@IH1=1MHHH55A;50TTERSS4;<;5TO206@HAA5PAAG1@MN0YSEXM79GGANGGM5:;5MJ5;C5GASN=N1MG5550YGSN;SM;MMM4G0NPTGM554S55S55@N1<AHM;MT;4F8LS5NLYM1GYG@ASSG=ANGT51CC4AM9T;SM@56J5;;JAY@MG4F65AM5@FASO0SIG;A5;O45ML;4TLH>552GG70RGMIAM;SNS5THM4IFYC5R52NLM1;5MGF;5MPY2=MA;;SNG0J@GG5=5JG4SSHSRGHA;G5AS25;5ARLA0ILNMS;=8<5SY5RRRT5G5S2T1<YF4S6MQSS3F9S;R0YES5BGM5MF65MST;LT56MGMFRST0M5150NSSMM50PH:55;5R;N5M5SI5;S3MSGSGS5G5MY01AGYSINLA2F15M5;;6LH5G5M3SYSMO5J4M52GSS4<SGXHYSLH4R5MMO;0>513A5SG5N@S<5T1LGG0L5SM4AABRRM;FGS8TITYMGS>AGG7R=4HSTYRRH5HFA5NLY03P5S4M52RRS9MNS55LMJR5@MSFS5;RS5H48OGGFRXM5SGGYAEYYFGT55YA1N55SIMGGA5MAMM5S;;T5MGS8;S55MH25361MS66R1INNYMGHM5NSSMMG05D0995G5E4SEMA1SL5A<5IM<;5YLE45AIISG5OIG5Y;SLG5GHL;Y>;MSS2E00RGHSA5LHIM5;H0>GSSGM24;54MMMSA5B5S;O65GS9;;ES;BEL4IGN<S5NMSSS<MGQYJMMTY485MM:LS55;55T1QIN;HNASSRLMN4A0G61M050HA5M4;SSM2YPTSMS5NO@NENPNEFS<A25HMG5GGMENS84GGASL<TY4@;FH5141MMMMN6RA1FFMBA5MHI55HG4;GS2JH6H;G55M255M5MM0FNM5;1YITS@@MGH55650;;22A@2MGL255525>SMA;M775YO41SMM55Q4SSSH55545BGYMG;5LS5HM55MM5;@MH5LSSRG;S2SMFS85FAASI;P3RS4JL;LARFG5GFLF9NI4GSHGM5YSG52YSGAS5XOXMG265PMMN5NYLSGSG5SS0GN5GN5;;YHHC5T15H5;E;95S4G5HGGSMS4M:MMYNP504S45AL5110AI55Y;SA;H1=M0E;MM41H2A4AS;YOTMJ==EMMG:55S=S6;FGSH5R5M55Y;;4G5;;LS;=;HT;@AYMHC5S5YLRRGS?5I;5NLM5AA145OOQN@ANGMMYHMA5;MMMEGSOS;5AA;N11ET5NSOGX15T5A55FNF4GA1SM54HSS5GR4L;MXHSSSN15M5;15IES5SSM553=5MO4240;S5SF5RIM5G5I4EFMSG0M1S=;4FMS4;5Y5MS1H40MM095E3E1;MMS5ONSSO2JJPMM5@SJ5R0MYM5NMST46GM1MJHAY5M5;S@YSNSY@4;M5S5NSJM54SMMMSTAMY5AMGSM5MG5MM55S;MSSGGS;AMGLMFM5IMG5GMSGMHLSMNMNNMEAA5GM3Y5G55YSH:YH5MAMYH6900G;HMS5:;<MG3M5;N5;YHHGM;;;Y;G;AMM5GESSLM0L41A5HY05HHY5IIGY15G5GM;BYYH5;M55M;5ASSSS555N;AGJ5J6SNG56I5HRG55BT;MM:G465NMM5O5<;5M50T5;SSBB5GCSMA;AG55SS;YG5S0SQM5HLH5IA5;;MM5SNYMG;;ASA4SG5:;15OTSYOMSM;56GMSECMSMTM5MSH0S4;9G0N5S;@M>NNM;A5S=S5A;HJ5JM5;SMG1MSM5NS;500FT1GML>>5;>S;SR@5<;MA00M;HG525555Y;;M5S;446HSM;5=S5B;5M55;C;S555SSM5M54H05IS5HH54@SS5GA50HSTSSG;S5R;N5LHO;N6ANA054H4;SR55H55NGNMME:MSG545MAYHYM:5S<Y0:Y6:GG9;3S;G;IGMG5G;MAMY5IHH5RM5MSS;G;55ASSYH;555;YASBT5B5<S5AGNMGA@GAQ;NTS;554;S5;H>;S5SSSNN6TS5M0NMJOY>5GS01MSJM2;S>5;54CSNS5;GSG5MG5GMMA45GFA5MML;0IGS9MMNNMGS;H;HS1A6G55S;5YEMI5TG59M=65IMG9HM150I4IA4<5>MA5;;5>02LLIT552IMHY>G55SO;NE5G;H50IA355;M6GMIM6SOO25;5QSHM2;IFLS5OM5YS555SHY;;IIA;55A45M;5SO;S2SSE5GGMM5GMG;T15495M;H5EA5;4H1;0MS1T;55NC50HM5S5IGGN5SF55O;ENG5;S15AM35IOAG56S7MSS552Q;HSM5SMLF5M5MA;4;EGMG5MIA;O549SE55;N5T;5H5MM;4GM;;;;55AALAE55M5GHSMSMMM;;SY5MM5SNYMMG5SM5AR5AGM5GHYSS5ASFY5AMMYM55555M655G11G;;SE;S3M5N1MN5A5HRLP1SGA5M15GYSME1Y5=LYL;HMAS5AGS55SGS5MFOM555S55ISAMYMGGGMR5CS;DG4B5A5>5SM<NASMRYR:F:5YM0SM=GSHGG5G7M;SMTA;5BGM5;5S55YEGSO@@M5SS5AM55RSMMR1@5IGF4G55GMSMM5M1GR75ROSY;;S3GG;=GGSSL55SC4;5555IIGYG5;AMBNRLRMLM5G5NFLSN54S45R5YM5AMSSL;G59YMAAG4:@0MY5G4NP5Y@4AMNM5HT;0SYNNM5S3:55G;;564M245S5GGY5ML50;3507OGG1GF61AM0;HMMI6GY55F5SA5M;4T5<0H;0EMAL:;54MS0AA5H7S;RI5O:144@M0S5A;;<GGEME675T65G;5NF555N;S;55C493L;;55HMS6TSGROLLFL;0SS5:56:4GG;FAMHG;L0MM5M5ASF5;E4ROS;04AMAEM6GON55F;LMGMMISO44MS1OOOSO1MOO;FFF5AAH:OOMT4555STTMYHA2M50G;H5TM503B565;5MNNRM;L5MHG5;56M=GS;5GAYMSG<J7M4HSSRYSGM51AL;GSYC<5AAGAMMGMMAH;G5BM;G5Y9RASLG47AS755F<AMTASNMH5N@I@T5S;SN5MMTM;<T6OA655A55N4HA0A@Y5MMNG5S20550M5MG5;;M@MAL;4SSTH64YMI02SS55;62OO4LN0@LHM;MB55T2FGM5E5I3M4M;1N;AS1BY<55AIII5O0MANL5SGMGT5;SMM5AM5MS@455;4TN;AMXEBE5545;YH=MOLTC5MIMAA5AI4L;<C55YB5HANP@O6GSTTAS55A5JMFGMANB5T5BI25E4H5G5N525Y;IYI;N;25L=58N5598A5R55<MN55L5M95L<MAAOAH5TANS2;YA;9NET5S5AA5GG=A5J4AA<GMS5;HG5PG5RCS5NM4NF4N5O5;5SSG;MSGGYM5A;T=;AJSAATB055551;TL54H5C5M53FHLYNH4FYANLJJ4M55JNO5M<MMLGN4MMM5H455M=A1E;M14E4555A5M35555M2LMMMH5MGMXSASINM13;MANSEC4M6S;AHS15:5@9THMIAGHY5HGM5LA55NF6MAMLGMJG;LIMG=ITMAC<S5;MMMY5MMS51;I;GM=GM5=GSE52SELNI01=SAG;DMMM5D55HM55OSGMG5M6;IM>5HYAG5G>RMTY:;MG5MSMSISG5J50SSAY54MIFJHH50A<;5S4M055RM;A5;A5MA5GGAXP40MTOBGT5M=55G5950MMS5T55ARMM;5RNG;YS62CL1R;5L;IG;G@SY5NS5555:ALIFL5=SJS70IS0SR0G5;GRSM;7RG;5MMSSMTM525SMR5GAG;F8F5154;3B405G;SOA4385HMRASGGNGE@M6Y;M5G055T;;5NE55SMGSS>55AAG5NJS5SGSGS;S;OGMANP10SSPA515RA5@0N@6F5A5LAS=15I55MBH55@5;5A05;;4HN5RM5;2SGGA5964FA<G5A5SRA02>@IN@M5GHF0;5SM552B59M1G@AGF5S5L5M5575S;F5MCS5=L;A5;SM@45OS35S055S5;4S4SM5MSG;0HSS@5CS3;M55SQSFSSTRA5SARIS5NAA5Y95OH0GY5G;SMR;AMIHSLYSSS5MPLRM55574GAAX11FS5F6FMS4=S055SM55RR5Y1@545RS5G4M5H;M5=4GS555358X05M5C5Y;5G4O51S0MYBA53AA@1TS;SG=;=C=N5D55S<S=LAS21MS5ILIAM54620<;5N4M5GX5H55GMMAS5S555;J;;5H5G50HFG4CB4;R;5AL;GA56AAR9M@5SRM4MY05;@A27M;;;5MG@SSMMSSAO5MSY8MSH55M655G5A550GP@MQP>;=;R5SR4@51H5IF152@7BMMGS@5S4CF;4C55;AR5ARH5145555A0SY4J58255A8NI5I5557G:5SSSJ5SA54575LOI:05;;3GGSJ;;4XM5YNN5YL55;N6N6;T6G1GY0610NHAS4GS9SR55;S55AMS5515MS5I55565855N5I65:NSGSJ5854S65JX53;;;AN4GTN5M6;NN54YSAS;S5S55EE:SMSB5MH0A6;1O;T4MIM30H;S;6YMGASL0AAIIEMFF;MA@>5GAS6ST55Y5M;EI55;MCAN;GS5RTSOQAHS:HYS;IL5SF;SHG0:5GNHGMTFNNRSS05SSH5NS;TBN0M5M550MH54LS;5SS0S9L6M5MHMSFMLLLS;M;S4HSNMSG0MG5MASMBYGG5@TA5S5<55G5BMMA@L4S5MMTTS4?;D691TLM0LR01BS5GB5YMD;55M;OPLMAA5QG5HLG;LLGHBL5L5GH22T@8IBNAHMH05;STFF5M101IN9MM288RLA0Q5FL09L1;;;IMMMS;M;MMMSMSQQ5JPP1NSSN;M5S:MGB:MMS@1H54>G51H05OSG10IH;5SS00;G555M2HS55SG755IAY4S@16AA;5DYSOMS65A5OS1;IA5@S5SMS555GSSG0S4N:EPS;N555A@T;N;15AT5INSG0GN:E5NT5AASSSMH5T5:75HT70H5GNMMS5;5YHY6GSM5T01;M51=L;MR;566NSA;HH5STIRE5ASS5@M;HTG5MSSI4SMMSM455S;SSMH5M66N65B5NSMHN5SS5SR4102G055GYNS5F8ISIF4RSNMM55;YY0G;M1G5TFL=MS5M;HG;HISS5HH;MB65N6R2S55R5FIS915E551515R5S5Y1MN00A5A3@M@11@11141;9A90515YMA0@111Q3QQMM5MMMA5;5;:TSMH33;HAHAIS51MSM1MA5:S55I0GM50S6N:M5=R6CYAGTM0;AMSSISCN5Q5N564TG5SSSA059NG5G5=5MS@A5N6>52ITAM5S55M5HM4;B5N55958N>55@54MMMAM;M:TM3HSM1MAH645;:5MI=A6TRYA;S55SGA5N>=@AM2554ASA59=LI=G5QS00ESTM9IM2T95MA;MYGMOML5T6M5X<=1SAHY6YG=5NOAYGFYI55L;5E0MIAAM@2O5MF;GYS;G65=GH@A55@YGM245GSSY6;M0FSA;O;54G;MMNQ5N;0BOGOSQ5SATMS5GS@M5ASAS;M@7;M5GNNA55MM5FM@5>051GYIMTY5=G5L5;@A;S5SN@5MHNAIANFX;5M5YM5L12TAYMYL=X5MMEYAGAF5H552H55@5O1L;NMMYMM;SGG5OMS5B0@S51@G5AM55GNNNT5H0AS1OMMMG55A5;S;OI;5TS@=51=M5I>4@5G5SMI5F55555451;;M3A425;I35IM34M1I2E6FYGAAM755AMLIGM7G;SG;SAG4AMR;I72522;YRSS45ALIR4AA4GMA5AAA5TT;NEMSG@S5TSPMM5S;1=PYN54TSM04N5M1I>MYAN5T5:S1GA5MY6655;>S;1NIF6GF5394<O>;5Y5ILA=AIEIMNY51<;IRM51E5YGMG55SGA560N5GHR@GMHIN5GSS;S4E5AAYMP55AMTR;;;GBA5C55L5558;LAMB;MM;5R;M5SGAG4QLH;FA5M:LAL8GMRGTMM;5MAMG4GSOO5SSNNT;@S5RNAASI60E555AGM@S6S5B35@2MM5M;506BSM6@;R0:SJM5YS;2MA1MMG5A5B55SOTY5=5YG5;553SLY2M;595A5S555SHL5RG0FMYGGLRLP;56F5LST5M<;F31;1IRF<5E=1AI5SS5N6GSA5M5S55Y;LRSLM5;55YMBMLMAQ;5GLR5M;MM9SI5M6N56AE5S5O50M5501S:1SO2JBNMS5L;G5L554HELACNE5M9F5M9J1NMGME16SMT?0SSI5;1N0;396<5;FLPEAJLOM;NMY5M5Y0GGT0T0STSHSB650MN;55RG0MG@F>;:5AAM@;R645MG5ACBST=YYIMYYGMM665GB;451FIGE0A7MSO5FSSYG0NMLNSGA;;MMHHMM4GM;;YSH;MGHM2@0AMGM6S2E;GN;NO;PGH5BYG53;HNS6M;G55@@MGS;5MMH0NMLSAMMHG255S;M5;00H<MM@BXI5ATBSHMM5H5IHG5354N5ASSG2;THF5SSHIG@MHM;T5N0ILGJH8MNTRCF;F5NH5YL44AMNJM<051;GGF050LMYNSAMM65A;A;4GB=LSG6TSMBS20;O7S;;NGG;6GAMPBH06@MHS;HH;@45ATF55HG855FMLSSASSNAF<GM1G1GYGSJJT@;YLLMFAYML5S5JL;5LMMLNG22;5EPPE1YY>ES4YPM9EYP28>S>A:955M5SAG55GGLRMSSHS5M;>>S5G<SH5NYPNMNL5G5NNN50;55HP5NGFM9EEPJNGY50GM80OAIN5AMJ4MMGGG95NI55MN5;GG9Q615AGY;M<MMBYM;YNGMMSNRI0A5BBAS65A65F4M5MMMMMMM;;;0HS1;S5MNY5LLGSS;RA0ATTGHL;AYTN<6<HMASGM0M;;HYL15MHTAY<F1G1NFFG55L5FG5SAOSNS;SST~~~~5~0~~~A~~~~A~~~~~4~~~~~~~54~~;~~~~4552~~~~;5~~~~~~~~~~~~~~~~~~~~~0SL~~514AGM40AJ2C5~4M`;
    }
  });

  // node_modules/@livliv-dev/player/dist/chunks/syllables-DRnNglca.js
  var syllables_DRnNglca_exports = {};
  __export(syllables_DRnNglca_exports, {
    syllablesOf: () => o6
  });
  async function o6(e7, t6) {
    if (!s6(e7, t6)) return null;
    let n5 = c6(e7, await (a7 ??= Promise.resolve().then(() => (init_zh_table_DBr3_h1B(), zh_table_DBr3_h1B_exports))));
    return n5?.length ? n5 : null;
  }
  function s6(e7, t6) {
    return t6 ? /^zh(-|$)/i.test(t6) : r4.test(e7) && !i6.test(e7);
  }
  function c6(t6, i7) {
    t6 = t6.normalize(`NFKC`);
    let a8 = [], o7 = true, s8 = ``, c8 = (e7) => {
      a8.push(o7 ? { ...e7, pause: true } : e7), o7 = false;
    }, f7 = (t7) => {
      if (t7 === `\u513F` && u6.has(s8 + t7)) return;
      s8 = t7, t7 === `\u3007` && (t7 = `\u96F6`);
      let n5 = t7.codePointAt(0) - i7.FIRST, r5 = n5 >= 0 && n5 < i7.TABLE.length ? i7.TABLE.charCodeAt(n5) - 48 : -1;
      c8(r5 >= 0 && r5 < e6.length * 6 ? l6(e6[Math.floor(r5 / 6)], r5 % 6) : { v: `a` });
    }, g7 = (e7) => {
      for (let t7 of e7) f7(t7);
    }, _6 = /(\d{1,2}):(\d\d)(?!\d)|(\d{1,3}(?:,\d{3})+|\d+)(\.\d+)?(%)?|([A-Za-z])|([\s\S])/gu;
    for (let e7; e7 = _6.exec(t6); ) if (e7[1]) g7(h6(e7[1], e7[2]));
    else if (e7[3]) {
      let n5 = e7[3].replace(/,/g, ``), r5 = t6[_6.lastIndex] ?? ``, i8 = t6[e7.index - 1] ?? ``;
      e7[5] && g7(`\u767E\u5206\u4E4B`), e7[4] ? g7(`${m6(n5)}\u70B9${p6(e7[4].slice(1))}`) : r5 === `\u5E74` && n5.length === 4 ? g7(p6(n5)) : n5 === `2` && !e7[5] && i8 !== `\u7B2C` && d5.test(r5) ? g7(`\u4E24`) : g7(m6(n5));
    } else if (e7[6]) return null;
    else n4.test(e7[7]) ? o7 = true : r4.test(e7[7]) ? f7(e7[7]) : s8 = ``;
    return a8;
  }
  function l6(e7, n5) {
    let [r5, i7] = t5[n5], a8 = { v: e7 };
    return r5 !== `consonant` && (a8.onset = r5), i7 && (a8.close = i7), a8;
  }
  function p6(e7) {
    return [...e7].map((e8) => f6[+e8]).join(``);
  }
  function m6(e7) {
    return e7.length > 1 && e7[0] === `0` || e7.length > 8 ? p6(e7) : g6(+e7);
  }
  function h6(e7, t6) {
    return (+e7 == 2 ? `\u4E24` : g6(+e7)) + `\u70B9` + (t6 === `00` ? `` : t6[0] === `0` ? `\u96F6` + f6[+t6[1]] : g6(+t6));
  }
  function g6(e7) {
    if (e7 === 0) return `\u96F6`;
    let t6 = (e8, t7) => {
      let n6 = ``, r6 = false;
      for (let [i7, a8] of [[`\u5343`, 1e3], [`\u767E`, 100], [`\u5341`, 10], [``, 1]]) {
        let o7 = Math.floor(e8 / a8) % 10;
        o7 ? (r6 && (n6 += `\u96F6`), n6 += (o7 === 1 && a8 === 10 && !n6 && t7 ? `` : o7 === 2 && a8 >= 100 && !n6 && t7 ? `\u4E24` : f6[o7]) + i7, r6 = false) : n6 && (r6 = true);
      }
      return n6;
    }, n5 = Math.floor(e7 / 1e4), r5 = e7 % 1e4;
    return n5 ? (n5 === 2 ? `\u4E24` : t6(n5, true)) + `\u4E07` + (r5 ? (r5 < 1e3 ? `\u96F6` : ``) + t6(r5, false) : ``) : t6(r5, true);
  }
  var e6, t5, n4, r4, i6, a7, u6, d5, f6;
  var init_syllables_DRnNglca = __esm({
    "node_modules/@livliv-dev/player/dist/chunks/syllables-DRnNglca.js"() {
      e6 = [`a`, `\u0259`, `o`, `u`, `i`, `e`, `\xFC`];
      t5 = [[`vowel`, void 0], [`consonant`, `lips`], [`soft`, `lips`], [`consonant`, `teeth`], [`soft`, void 0], [`consonant`, void 0]];
      n4 = /[，。！？、；：…—～~,.!?;:\n\r]/;
      r4 = /\p{Script=Han}/u;
      i6 = /[぀-ヿㇰ-ㇿ가-힯]/;
      u6 = new Set(`\u4F1A\u513F \u70B9\u513F \u54EA\u513F \u8FD9\u513F \u90A3\u513F \u73A9\u513F \u5757\u513F \u5B69\u513F \u4E8B\u513F \u5473\u513F \u52B2\u513F \u6D3B\u513F \u7A7A\u513F \u8FB9\u513F \u4EFD\u513F`.split(` `));
      d5 = /^[个位只本次天年种件点张条句分岁遍份双杯块台部场首篇层家周秒斤米倍人名下节门辆套盒碗瓶口对小万千百亿]$/;
      f6 = `\u96F6\u4E00\u4E8C\u4E09\u56DB\u4E94\u516D\u4E03\u516B\u4E5D`;
    }
  });

  // node_modules/@livliv-dev/player/dist/index.js
  init_idle_BT4vsv_5();
  init_brand_pEfE_Hp7();
  init_params_DhsRldYF();

  // node_modules/@livliv-dev/player/dist/chunks/base-ChA42S04.js
  init_idle_BT4vsv_5();
  init_params_DhsRldYF();

  // node_modules/@livliv-dev/player/dist/chunks/feel-SMCmvFPu.js
  var e3 = (e7) => typeof e7 == `number` && Number.isFinite(e7) && e7 >= 0 ? e7 : 1;

  // node_modules/@livliv-dev/player/dist/chunks/errors-ohqiRK3N.js
  var e4 = class extends Error {
    code;
    status;
    constructor(e7, t6, n5 = {}) {
      super(t6, n5.cause === void 0 ? void 0 : { cause: n5.cause }), this.name = `LivLivError`, this.code = e7, n5.status !== void 0 && (this.status = n5.status);
    }
  };

  // node_modules/@livliv-dev/player/dist/chunks/profile-9LodmXsv.js
  init_params_DhsRldYF();
  var t2 = [`angleX`, `angleY`, `angleZ`, `eyeLOpen`, `eyeROpen`, `eyeBallX`, `eyeBallY`, `browLY`, `browRY`, `mouthOpen`, `smile`, `bodyX`];
  var n2 = (e7, t6, n5) => Math.max(t6, Math.min(n5, e7));
  function r2(t6) {
    return { input: [...t[t6]], output: [...t[t6]], smoothing: 0, curve: 1 };
  }
  function i4(i7) {
    if (!i7 || typeof i7 != `object` || Array.isArray(i7)) return {};
    let a8 = {};
    for (let o7 of t2) {
      let t6 = i7[o7];
      if (!t6 || typeof t6 != `object` || Array.isArray(t6)) continue;
      let s8 = t6, c8 = r2(o7), [l7, u8] = t[o7], d6 = (e7) => Array.isArray(e7) && e7.length === 2 && e7.every((e8) => typeof e8 == `number` && Number.isFinite(e8)) ? [n2(e7[0], l7, u8), n2(e7[1], l7, u8)] : null, f7 = d6(s8.input), p7 = d6(s8.output);
      f7 && f7[1] - f7[0] > 1e-6 && (c8.input = f7), p7 && (c8.output = p7), typeof s8.smoothing == `number` && Number.isFinite(s8.smoothing) && (c8.smoothing = n2(s8.smoothing, 0, 1)), typeof s8.curve == `number` && Number.isFinite(s8.curve) && (c8.curve = n2(s8.curve, 0.2, 3)), a8[o7] = c8;
    }
    return a8;
  }
  var a4 = class {
    rules = {};
    previous = {};
    last = null;
    constructor(e7) {
      this.profile = e7 ?? {};
    }
    get profile() {
      return i4(this.rules);
    }
    set profile(e7) {
      let n5 = i4(e7);
      for (let e8 of t2) JSON.stringify(n5[e8]) !== JSON.stringify(this.rules[e8]) && delete this.previous[e8];
      this.rules = n5;
    }
    get sample() {
      return this.last && { input: { ...this.last.input }, output: { ...this.last.output } };
    }
    apply(e7, t6) {
      let r5 = { ...e7 };
      for (let i7 of Object.keys(this.rules)) {
        let a8 = this.rules[i7], [o7, s8] = a8.input, c8 = n2((e7[i7] - o7) / (s8 - o7), 0, 1);
        if (o7 < 0 && s8 > 0) {
          let e8 = -o7 / (s8 - o7);
          c8 = c8 < e8 ? e8 - e8 * ((e8 - c8) / e8) ** +a8.curve : e8 + (1 - e8) * ((c8 - e8) / (1 - e8)) ** a8.curve;
        } else c8 **= +a8.curve;
        let l7 = a8.output[0] + c8 * (a8.output[1] - a8.output[0]), u8 = this.previous[i7] ?? l7, d6 = a8.smoothing ? 1 - Math.exp(-Math.max(0, t6) / (0.5 * a8.smoothing)) : 1;
        r5[i7] = this.previous[i7] = u8 + (l7 - u8) * d6;
      }
      return this.last = { input: { ...e7 }, output: r5 }, r5;
    }
    reset() {
      this.previous = {}, this.last = null;
    }
  };

  // node_modules/@livliv-dev/player/dist/chunks/base-ChA42S04.js
  var p4 = [`angleX`, `angleY`, `angleZ`, `eyeLOpen`, `eyeROpen`, `eyeBallX`, `eyeBallY`, `browLY`, `browRY`, `bodyX`, `bodyZ`, `breath`];
  var m4 = (e7, t6, n5) => Math.min(n5, Math.max(t6, e7));
  var h4 = 0.4;
  var g3 = class {
    lv = new ye();
    P = e();
    turn = { x: 0, y: 0 };
    held = false;
    resumed = null;
    constructor() {
      typeof matchMedia < `u` && matchMedia(`(prefers-reduced-motion: reduce)`).matches && (this.lv.moves = 0);
    }
    apply(e7, t6, n5, r5) {
      let i7 = this.lv;
      i7.busy = r5.busy, i7.tracked = r5.tracked, i7.faceFree = r5.faceFree, i7.hold = !!r5.hold, i7.look = this.turn, i7.apply(this.P, t6, n5);
      let a8 = this.resumed, o7 = a8 ? Math.min(1, Math.max(0, (t6 - a8.t) / h4)) : 1, s8 = o7 * o7 * (3 - 2 * o7);
      a8 && s8 >= 1 && (this.resumed = null);
      for (let t7 of p4) e7[t7] = a8 && s8 < 1 ? a8.from[t7] + (this.P[t7] - a8.from[t7]) * s8 : this.P[t7];
      e7.smile = Math.max(e7.smile, this.P.smile);
    }
    resume(e7, t6) {
      this.lv.startFrom(e7);
      for (let t7 of [`eyeBallX`, `eyeBallY`, `browLY`, `browRY`]) this.P[t7] = e7[t7];
      this.resumed = { from: { ...e7 }, t: t6 };
    }
    shown(e7) {
      this.lv.shown.x = e7.angleX, this.lv.shown.z = e7.angleZ;
    }
    pointer(t6, n5, r5, i7, a8, o7) {
      this.held || this.lv.hold || (ve(this.lv, t6, n5, r5, i7, a8, o7), o7 && (this.turn = { x: m4((n5 / Math.max(1, i7) - 0.5) * 2, -1, 1), y: m4(-(r5 / Math.max(1, a8) - 0.3) * 1.6, -1, 1) }));
    }
    leave() {
      !this.held && !this.lv.hold && (this.lv.pointer.on = false), this.turn = { x: 0, y: 0 };
    }
    lookAt(e7, t6, n5, r5, i7) {
      this.held = false, t6 === null ? (this.lv.pointer = { ...this.lv.pointer, on: false, keep: false }, this.turn = { x: 0, y: 0 }) : (this.pointer(e7, (t6 + 1) / 2 * r5, (1 - n5) / 2 * i7, r5, i7, true), this.lv.pointer.keep = true, this.held = true, this.turn = { x: t6, y: n5 });
    }
    blink(e7) {
      this.lv.nextBlink = Math.min(this.lv.nextBlink, e7);
    }
  };
  var _3 = /* @__PURE__ */ new WeakSet();
  var v3 = /* @__PURE__ */ new WeakMap();
  function y3(e7, t6) {
    if (!t6 || _3.has(e7) || v3.has(e7)) return;
    let n5 = setTimeout(() => {
      v3.delete(e7), _3.add(e7), t6.getExtension(`WEBGL_lose_context`)?.loseContext();
    });
    v3.set(e7, () => clearTimeout(n5));
  }
  function b3(e7) {
    if (v3.get(e7)?.(), v3.delete(e7), _3.has(e7)) throw new e4(`released`, `LivLiv: this canvas gave up its WebGL context with dispose({ release: true }): use a new canvas`);
  }
  var x3 = (e7, t6, n5) => Math.min(n5, Math.max(t6, e7));
  var S3 = (e7) => new DOMException(`LivLiv: ${e7}`, `AbortError`);
  var C3 = () => new e4(`context-lost`, `LivLiv: this canvas has lost its WebGL context: use a new canvas and a new player`);
  async function w2(e7, t6, n5 = (e8) => e8) {
    let r5 = e7.headers.get(`content-encoding`) ? 0 : Number(e7.headers.get(`content-length`)) || 0;
    if (!e7.body) return e7.blob();
    let i7 = e7.body.getReader(), a8 = [], o7 = 0;
    for (; ; ) {
      let { done: e8, value: s8 } = await i7.read();
      if (e8) break;
      a8.push(s8), o7 += s8.byteLength, r5 && t6.progress(n5(Math.min(1, o7 / r5)));
    }
    return new Blob(a8);
  }
  var T2 = e();
  var E3 = Object.keys(t);
  function D3(e7) {
    for (let t6 of E3) {
      let n5 = +e7[t6];
      e7[t6] = n5 === n5 ? x3(n5, t[t6][0], t[t6][1]) : T2[t6];
    }
  }
  var O3 = (e7, t6) => typeof e7 == `number` && Number.isFinite(e7) ? e7 : t6;
  var k3 = /* @__PURE__ */ new WeakMap();
  function A3(e7, t6) {
    k3.set(e7, t6);
  }
  var j3 = [`frame`, `whole`, `knee`];
  function M3(e7) {
    if (e7 != null && (typeof e7 != `number` || !(e7 >= 0))) throw TypeError(`LivLiv: maxFrameRate is a number of frames a second (0 or Infinity: no limit)`);
    return e7 ? Math.max(16, e7) : 1 / 0;
  }
  var N3 = class {
    canvas;
    params = e();
    idle;
    bodyMotion = 1;
    followPointer;
    renderWhenHidden;
    get maxFrameRate() {
      return this.frameRate;
    }
    set maxFrameRate(e7) {
      this.frameRate = M3(e7), this.gap = this.frameRate < 1 / 0 ? 1e3 / this.frameRate : 0;
    }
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
    idler = new g3();
    parameterFilter = new a4();
    was = { tracked: false, mouth: 0 };
    idleGap = false;
    actions = new he();
    drivers = [];
    expr = {};
    exprId = null;
    exprDelay = 0;
    exprHold = 0;
    exprPrev = null;
    exprGoing = null;
    exprRate = 8;
    smile = 0;
    raf = 0;
    last = 0;
    frameRate = 1 / 0;
    gap = 0;
    due = 0;
    tick = 1e3 / 60;
    visible = true;
    io;
    queue = Promise.resolve();
    lost = false;
    running = null;
    posterOver = null;
    frame;
    ground = { crouch: 0, dip: 0, talk: 0 };
    actScale = 1;
    constructor(e7, t6, n5) {
      this.canvas = e7, this.parameterProfile = n5.parameterProfile ?? {}, this.idle = n5.idle ?? true, this.followPointer = n5.followPointer ?? `page`, this.lang = n5.lang || I(), this.renderWhenHidden = n5.renderWhenHidden ?? false, this.maxFrameRate = n5.maxFrameRate ?? 1 / 0, this.frame = { params: t6, dt: 0, time: 0, tracked: false, move: { x: 0, y: 0, s: 1 }, talk: 0, grounded: false, add(e8) {
        for (let [n6, r5] of Object.entries(e8)) r5 && (t6[n6] = x3(t6[n6] + r5, t[n6][0], t[n6][1]));
      } }, addEventListener(`pointermove`, this.onMove), document.addEventListener(`pointerleave`, this.onLeave), e7.addEventListener(`webglcontextlost`, this.onLost), typeof IntersectionObserver < `u` && (this.io = new IntersectionObserver((e8) => {
        this.visible = e8[e8.length - 1].isIntersecting;
      }), this.io.observe(e7)), (n5.autoplay ?? true) && this.play();
    }
    get grounded() {
      return false;
    }
    get overlayExpressions() {
      return false;
    }
    get shownToggles() {
    }
    applyToggles(e7) {
    }
    place(e7) {
      let t6 = this.frame;
      t6.move.y = t6.move.y + t6.talk + e7, this.ground.crouch = 0, this.ground.dip = 0, this.ground.talk = 0;
    }
    get contextLost() {
      return this.lost || !!this.gl?.isContextLost();
    }
    get model() {
      return this.info;
    }
    get tuning() {
      let e7 = this.feel;
      return this.feelView?.of !== e7 && (this.feelView = { of: e7, view: Object.freeze({ ...e7 }) }), this.feelView.view;
    }
    feelView = null;
    setTuning(e7) {
      if (!e7 || typeof e7 != `object` || Array.isArray(e7)) throw TypeError(`LivLiv: setTuning takes an object of feel settings`);
      let t6 = Object.entries(e7);
      for (let [e8, n6] of t6) {
        if (!m.includes(e8)) throw TypeError(`LivLiv: setTuning: "${e8}" is not a feel setting (${m.join(`, `)})`);
        if (n6 != null && !(typeof n6 == `number` && Number.isFinite(n6) && n6 >= 0)) throw TypeError(`LivLiv: setTuning: ${e8} must be a number from 0 up, not ${String(n6)}`);
      }
      let n5 = this.feel, r5 = this.ownFeel, i7 = [], o7 = e3(n5.blink), s8 = p();
      for (let [e8, a8] of t6) {
        let t7 = n5[e8];
        a8 == null ? r5[e8] === void 0 ? e8 in s8 ? n5[e8] = 1 : delete n5[e8] : n5[e8] = r5[e8] : n5[e8] = Math.min(10, a8), Object.is(t7, n5[e8]) || i7.push(e8);
      }
      let l7 = this.idler.lv, d6 = this.clock, f7 = (e8) => Math.max(0.2, e8);
      i7.includes(`blink`) && l7.blinkT < 0 && l7.nextBlink > d6 && (l7.nextBlink = d6 + (l7.nextBlink - d6) * f7(o7) / f7(e3(n5.blink))), i7.length && (this.feelView = null, this.retuned(i7));
    }
    retuned(e7) {
    }
    get expressions() {
      return this.info?.expressions ?? [];
    }
    get playing() {
      return this.raf !== 0;
    }
    start({ signal: e7, onProgress: t6, poster: n5 }, r5) {
      let i7, a8, o7 = new Promise((e8, t7) => {
        i7 = e8, a8 = t7;
      }), s8 = (e8) => {
        e8?.name === `AbortError` && o7.catch(() => {
        }), a8(e8);
      };
      if (e7?.aborted) return s8(e7.reason), o7;
      if (this.disposed) return s8(S3(`the player was disposed`)), o7;
      if (this.contextLost) return s8(C3()), o7;
      this.running?.abort(S3(`a newer load took its place`));
      let c8 = this.running = new AbortController(), l7 = () => c8.abort(e7.reason);
      e7?.addEventListener(`abort`, l7, { once: true }), this.setPoster(n5);
      let u8 = (e8) => {
        try {
          t6?.(e8);
        } catch (e9) {
          console.error(e9);
        }
      }, d6 = -1, f7 = false, p7 = { signal: c8.signal, progress(e8) {
        e8 > d6 && !f7 && (d6 = e8, u8({ step: `download`, progress: e8 }));
      }, build() {
        f7 || (d6 >= 0 && d6 < 1 && u8({ step: `download`, progress: 1 }), f7 = true, u8({ step: `build` }));
      } }, m8 = () => {
        e7?.removeEventListener(`abort`, l7), this.running === c8 && (this.running = null);
      };
      return r5(p7).then((e8) => {
        m8(), i7(e8);
      }, (e8) => {
        let t7 = this.running === c8;
        m8(), t7 && this.setPoster(), s8(c8.signal.aborted ? c8.signal.reason : e8);
      }), o7;
    }
    setPoster(e7) {
      let t6 = this.canvas.style;
      if (this.posterOver) {
        for (let [e8, n6] of Object.entries(this.posterOver)) t6.setProperty(e8, n6);
        this.posterOver = null;
      }
      if (!e7 || this.info) return;
      let n5 = { "background-image": `url(${JSON.stringify(String(e7))})`, "background-position": `center`, "background-size": `contain`, "background-repeat": `no-repeat` };
      this.posterOver = Object.fromEntries(Object.keys(n5).map((e8) => [e8, t6.getPropertyValue(e8)]));
      for (let [e8, r5] of Object.entries(n5)) t6.setProperty(e8, r5);
    }
    inTurn(e7) {
      let t6 = this.queue.then(e7);
      return this.queue = t6.catch(() => {
      }), t6;
    }
    neutral(e7 = false, t6 = () => false) {
      if (this.replaying = false, this.exprDelay = 0, this.exprHold = 0, this.exprPrev = null, this.exprGoing = null, this.exprRate = 8, e7) {
        this.exprId && !t6(this.exprId) && (this.exprId = null);
        for (let e8 of Object.keys(this.expr)) t6(e8) || delete this.expr[e8];
      } else this.exprId = null, this.expr = {}, this.smile = 0, this.parameterFilter.reset(), this.ground = { crouch: 0, dip: 0, talk: 0 }, this.actScale = 1;
    }
    get parameterProfile() {
      return this.parameterFilter.profile;
    }
    set parameterProfile(e7) {
      this.parameterFilter.profile = e7;
    }
    get parameterSample() {
      return this.parameterFilter.sample;
    }
    setExpression(e7, t6 = 1, n5) {
      if (e7 !== null && !this.expressions.some((t7) => t7.id === e7)) return false;
      let r5 = x3(t6, 0, 1), i7 = this.exprId, a8 = i7 === `smile` ? this.smile > 0.02 : i7 !== null && (this.shownExpr[i7] ?? 0) > 0.02, o7 = r5 > 0 ? e7 : null, s8 = n5?.speed, c8 = s8 === 0;
      return this.exprRate = c8 ? 1 / 0 : 8 * (typeof s8 == `number` && Number.isFinite(s8) && s8 > 0 ? x3(s8, 0.25, 4) : 1), this.overlayExpressions && !c8 && a8 && i7 !== `smile` && o7 !== null && o7 !== `smile` && o7 !== i7 && r5 > 0.02 ? (this.exprHold = 0.12, this.exprPrev = i7, this.exprGoing = null) : (this.exprHold = 0, this.exprPrev = null), n5?.blink && !c8 && this.idle && !this.was.tracked && !this.actions.away ? !a8 && o7 !== null && r5 > 0.02 ? (this.idler.blink(this.clock - 1e-3), this.exprDelay = 0.08) : (a8 && (o7 === null || r5 <= 0.02) && this.idler.blink(this.clock - 1e-3), this.exprDelay = 0) : this.exprDelay = 0, this.exprId = o7, this.smile = o7 === `smile` ? r5 : 0, this.expr = o7 === null || o7 === `smile` ? {} : { [o7]: r5 }, true;
    }
    act(e7, t6 = 1) {
      if (e7 === `away`) throw TypeError(`LivLiv: act('away') is setAway(true) now`);
      this.actions.play(e7, t6);
    }
    setAway(e7) {
      this.actions.setAway(e7);
    }
    lookAt(e7, t6 = 0) {
      this.idler.lookAt(this.seen(), e7 === null ? null : x3(e7, -1, 1), x3(t6, -1, 1), this.canvas.clientWidth, this.canvas.clientHeight);
    }
    blink() {
      this.idler.blink(this.clock);
    }
    use(e7) {
      return this.disposed ? (e7.dispose?.(), () => {
      }) : (this.drivers.push(e7), this.drivers.sort((e8, t6) => (e8.order ?? 0) - (t6.order ?? 0)), () => {
        let t6 = this.drivers.indexOf(e7);
        t6 >= 0 && (this.drivers.splice(t6, 1), e7.dispose?.());
      });
    }
    play() {
      if (this.raf || this.disposed) return;
      this.replaying = false, this.last = this.due = performance.now();
      let e7 = this.last, t6 = (n5) => {
        this.raf = requestAnimationFrame(t6);
        let r5 = this.gap;
        if (r5) {
          if (this.tick += (Math.min(n5 - e7, 50) - this.tick) / 8, e7 = n5, n5 < this.due - this.tick / 2) return;
          this.due = n5 - this.due < r5 ? this.due + r5 : n5 + r5;
        }
        let i7 = Math.min(Math.max(0.05, r5 / 500), (n5 - this.last) / 1e3);
        this.last = n5, (this.visible || this.renderWhenHidden) && this.draw(i7);
      };
      this.raf = requestAnimationFrame(t6);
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
      let e7 = { params: { ...this.frame.params }, move: { ...this.frame.move }, expr: { ...this.shownExpr }, view: { ...this.view } }, t6 = this.shownToggles;
      return t6 && Object.keys(t6).length && (e7.toggles = { ...t6 }), this.grounded && Object.assign(e7, this.ground), this.actScale !== 1 && (e7.actionScale = this.actScale), e7;
    }
    renderPose(e7, t6 = 0, n5) {
      if (this.playing) throw TypeError(`LivLiv: pause the player before rendering a recorded pose`);
      if (!Number.isFinite(t6) || t6 < 0 || n5 && (n5.length !== 2 || n5.some((e8) => !Number.isInteger(e8) || e8 < 1))) throw TypeError(`LivLiv: renderPose needs a nonnegative dt and positive integer output dimensions`);
      if (!this.drawable || this.disposed || this.contextLost) return;
      let r5 = this.frame, i7 = this.view, a8 = e7.move, o7 = e7.view;
      Object.assign(r5.params, e7.params), D3(r5.params), Object.assign(r5.move, { x: O3(a8?.x, 0), y: O3(a8?.y, 0), s: O3(a8?.s, 1) }), this.actScale = O3(e7.actionScale, 1) > 0 ? O3(e7.actionScale, 1) : 1;
      let s8 = this.grounded, c8 = (e8) => s8 ? x3(O3(e8, 0), -0.15, 0) : 0;
      s8 && (r5.move.y = Math.max(0, r5.move.y)), this.ground = { crouch: c8(e7.crouch), dip: c8(e7.dip), talk: c8(e7.talk) }, Object.assign(i7, { x: O3(o7?.x, i7.x), y: O3(o7?.y, i7.y), zoom: O3(o7?.zoom, i7.zoom), head: typeof o7?.head == `boolean` ? o7.head : i7.head, fit: j3.includes(o7?.fit) ? o7.fit : i7.fit });
      let l7 = this.shownExpr;
      for (let e8 of Object.keys(l7)) delete l7[e8];
      for (let [t7, n6] of Object.entries(e7.expr ?? {})) l7[t7] = x3(O3(n6, 0), 0, 1);
      this.exprHold = 0, this.exprPrev = null, this.exprGoing = null, e7.toggles && typeof e7.toggles == `object` && this.applyToggles(e7.toggles), this.replaying = true, this.replaySize = n5 ?? null, this.renderSize = this.replaySize, k3.get(this)?.frame(false, 0);
      try {
        this.show(t6);
      } finally {
        this.renderSize = null;
      }
      this.onFrame?.(this.getPose());
    }
    dispose({ release: e7 = false } = {}) {
      let t6 = this.gl;
      this.stop(), e7 && y3(this.canvas, t6);
    }
    stop() {
      if (!this.disposed) {
        this.pause(), this.disposed = true, this.running?.abort(S3(`the player was disposed`)), this.setPoster(), removeEventListener(`pointermove`, this.onMove), document.removeEventListener(`pointerleave`, this.onLeave), this.canvas.removeEventListener(`webglcontextlost`, this.onLost), this.io?.disconnect();
        for (let e7 of this.drivers.splice(0)) e7.dispose?.();
        this.onFrame = void 0, this.free(), this.info = null;
      }
    }
    draw(e7) {
      if (!this.drawable || this.disposed || this.contextLost) return;
      let t6 = this.frame, n5 = t6.params, i7 = this.clock, a8 = this.shownExpr, o7 = this.actions;
      if (this.idler.shown(n5), Object.assign(n5, this.params), this.idler.lv.blinkRate = e3(this.feel.blink), this.idler.lv.blinkHold = this.blinkHold, this.idle && this.idleGap) {
        let e8 = { ...n5 };
        D3(e8), this.idler.resume(e8, i7), this.idleGap = false;
      } else this.idle || (this.idleGap = true);
      let c8 = k3.get(this), l7 = false;
      for (let e8 in a8) if (a8[e8] > 0.02) {
        l7 = true;
        break;
      }
      this.idle && this.idler.apply(n5, i7, e7, { busy: o7.busy || this.was.mouth > 0.05, tracked: this.was.tracked, hold: c8?.holding() ?? false, faceFree: !this.smile && !this.exprId && !l7 && !c8?.reacting() }), Object.assign(t6, { dt: e7, time: i7, tracked: false, talk: 0, grounded: this.grounded }), Object.assign(t6.move, { x: 0, y: 0, s: 1 });
      for (let e8 of this.drivers) e8.update(t6, this);
      this.was = { tracked: t6.tracked, mouth: n5.mouthOpen }, o7.grounded = t6.grounded, o7.speaking = this.was.mouth > 0.05;
      let d6 = o7.update(e7), f7 = o7.gaze;
      (f7.x || f7.y) && (d6.eyeBallX = (d6.eyeBallX ?? 0) - f7.x, d6.eyeBallY = (d6.eyeBallY ?? 0) - f7.y), t6.add(d6), pe(n5, f7.x, f7.y);
      let p7 = Number.isFinite(this.bodyMotion) ? x3(this.bodyMotion, 0, 1) : 1;
      n5.bodyX *= p7, n5.bodyZ *= p7, this.exprDelay > 0 && (this.exprDelay = Math.max(0, this.exprDelay - e7));
      let m8 = this.exprDelay > 0, h7 = m8 ? null : this.exprId, g7 = this.overlayExpressions ? o7.faceW : 0, _6 = Math.max(o7.awayW, g7), v6 = 1 - _6, y6 = (m8 ? 0 : this.smile) * (1 - g7);
      if (this.overlayExpressions) {
        let e8 = 0;
        for (let t7 in a8) t7 !== `smile` && (e8 = Math.max(e8, r(a8[t7])));
        e8 > 0 && (n5.smile *= 1 - e8);
      }
      if (y6 > 0 && (n5.smile = Math.max(n5.smile, y6)), c8?.frame(y6 > 0.02, o7.awayW), o7.awayW) for (let [e8, t7] of Object.entries(o7.awayPose(i7))) n5[e8] += (t7 - n5[e8]) * o7.awayW;
      D3(n5), Object.assign(n5, this.parameterFilter.apply(n5, e7));
      let b6 = h7 && h7 !== `smile` ? this.expr[h7] ?? 0 : 0;
      h7 && h7 !== `smile` && !(h7 in a8) && (a8[h7] = 0);
      let S6 = this.exprRate;
      this.exprHold > 0 && (this.exprHold = Math.max(0, this.exprHold - e7), (h7 === null || (a8[h7] ?? 0) >= Math.min(0.72, b6 * 0.9) || this.exprHold === 0 || _6 > 0.05) && (this.exprGoing = this.exprPrev, this.exprHold = 0, this.exprPrev = null));
      let C6 = this.overlayExpressions && this.exprHold > 0 ? this.exprPrev : null, w6 = C6 === null ? null : h7;
      for (let t7 in a8) {
        let n6 = t7 === h7;
        if (t7 === C6 && !n6) continue;
        let r5 = n6 ? b6 * v6 : 0, i8 = t7 === w6 ? 3 : t7 === this.exprGoing && !n6 ? 2 : 1, o8 = a8[t7] + (r5 - a8[t7]) * (S6 === 1 / 0 ? 1 : Math.min(1, e7 * S6 * i8));
        t7 === this.exprGoing && (o8 < 0.3 || n6) && (this.exprGoing = null), !n6 && o8 < 2e-3 && r5 === 0 ? delete a8[t7] : a8[t7] = o8;
      }
      this.exprGoing !== null && !(this.exprGoing in a8) && (this.exprGoing = null);
      let T6 = t6.move;
      T6.x = O3(T6.x, 0), T6.y = O3(T6.y, 0), T6.s = O3(T6.s, 1), t6.talk = O3(t6.talk, 0), T6.s *= o7.s, this.actScale = o7.s, this.place(o7.y), this.show(e7), this.onFrame?.(this.getPose()), this.posterOver && this.setPoster();
    }
    onMove = (e7) => {
      if (!this.followPointer) return;
      let t6 = this.canvas.getBoundingClientRect(), n5 = !(e7.clientX < t6.left || e7.clientX > t6.right || e7.clientY < t6.top || e7.clientY > t6.bottom);
      this.idler.pointer(this.seen(), e7.clientX - t6.left, e7.clientY - t6.top, t6.width, t6.height, this.followPointer === `page` || n5);
    };
    onLeave = () => this.idler.leave();
    onLost = () => {
      this.lost = true, this.running?.abort(C3()), this.onContextLost?.();
    };
  };

  // node_modules/@livliv-dev/player/dist/index.js
  var D4 = { entries: 2048, bytes: 256 * 2 ** 20, modelJson: O.modelJson, keyforms: O.keyforms };
  var O4 = (e7, t6 = `invalid`) => new e4(t6, `LivLiv: ${e7}`);
  var k4 = { webp: `image/webp`, png: `image/png`, jpg: `image/jpeg`, jpeg: `image/jpeg`, json: `application/json` };
  async function A4(e7) {
    let t6 = new Uint8Array(await e7.slice(0, 4).arrayBuffer());
    return t6.length === 4 && t6[0] === 80 && t6[1] === 75 && (t6[2] === 3 && t6[3] === 4 || t6[2] === 5 && t6[3] === 6);
  }
  var j4 = (e7) => e7.startsWith(`/`) || /^[A-Za-z]:/.test(e7) || e7.split(`/`).some((e8) => e8 === `..` || e8 === `.`);
  async function M4(e7, t6) {
    t6?.throwIfAborted();
    let n5 = Math.min(e7.size, 65557), r5 = new DataView(await e7.slice(e7.size - n5).arrayBuffer()), i7 = -1;
    for (let e8 = r5.byteLength - 22; e8 >= 0; e8--) if (r5.getUint32(e8, true) === 101010256) {
      i7 = e8;
      break;
    }
    if (i7 < 0) throw O4(`this is not a ZIP (no end record)`, `not-a-model`);
    let a8 = r5.getUint16(i7 + 10, true), o7 = r5.getUint32(i7 + 12, true), s8 = r5.getUint32(i7 + 16, true);
    if (a8 === 65535 || o7 === 4294967295 || s8 === 4294967295) throw O4(`ZIP64 packages are not supported`, `too-large`);
    if (a8 > D4.entries) throw O4(`the package has ${a8} entries, more than ${D4.entries}`, `too-large`);
    let c8 = new DataView(await e7.slice(s8, s8 + o7).arrayBuffer()), l7 = new TextDecoder(), u8 = /* @__PURE__ */ new Map(), d6 = 0;
    for (let n6 = 0, r6 = 0; r6 < a8; r6++) {
      if (t6?.throwIfAborted(), n6 + 46 > c8.byteLength || c8.getUint32(n6, true) !== 33639248) throw O4(`the package is damaged (central directory)`);
      let r7 = c8.getUint16(n6 + 8, true), i8 = c8.getUint16(n6 + 10, true), a9 = c8.getUint32(n6 + 20, true), o8 = c8.getUint32(n6 + 24, true), s9 = c8.getUint16(n6 + 28, true), f7 = c8.getUint16(n6 + 30, true), p7 = c8.getUint16(n6 + 32, true), m8 = c8.getUint32(n6 + 42, true), h7 = l7.decode(new Uint8Array(c8.buffer, c8.byteOffset + n6 + 46, s9));
      n6 += 46 + s9 + f7 + p7;
      let g7 = h7.replace(/\\/g, `/`), _6 = g7.slice(g7.lastIndexOf(`/`) + 1);
      if (g7.endsWith(`/`) || g7.startsWith(`__MACOSX/`) || _6.startsWith(`._`) || _6 === `.DS_Store` || _6 === `Thumbs.db`) continue;
      if (j4(g7)) throw O4(`the package holds a path outside itself: ${h7}`);
      if (r7 & 1) throw O4(`${g7} is encrypted`);
      if (u8.has(g7)) throw O4(`${g7} is in the package twice`);
      let v6 = _6 === `keyforms.json`;
      if (o8 > (_6 === `model.json` ? D4.modelJson : v6 ? D4.keyforms : D4.bytes) || (d6 += o8) > D4.bytes) throw O4(`${g7} is too large (${o8} bytes)`, `too-large`);
      let y6 = new DataView(await e7.slice(m8, m8 + 30).arrayBuffer());
      if (y6.byteLength < 30 || y6.getUint32(0, true) !== 67324752) throw O4(`the package is damaged (${g7})`);
      let b6 = m8 + 30 + y6.getUint16(26, true) + y6.getUint16(28, true), x6 = e7.slice(b6, b6 + a9), S6 = k4[_6.slice(_6.lastIndexOf(`.`) + 1).toLowerCase()] || ``;
      if (b6 + a9 > e7.size) throw O4(`the package is damaged (${g7} runs past its end)`);
      if (i8 === 0) {
        if (a9 !== o8) throw O4(`the package is damaged (${g7})`);
        u8.set(g7, x6.slice(0, a9, S6));
      } else if (i8 === 8) {
        if (!P3()) {
          if (v6) {
            console.warn(`LivLiv: this browser cannot inflate ${g7}; the character plays without it`);
            continue;
          }
          throw O4(`this browser cannot open the compressed ${g7} (no DecompressionStream): store it uncompressed`, `missing-feature`);
        }
        u8.set(g7, await F3(x6, o8, g7, S6, t6));
      } else throw O4(`${g7} uses ZIP method ${i8}; a package stores its files or deflates them`);
    }
    return t6?.throwIfAborted(), u8;
  }
  var N4;
  function P3() {
    if (N4 === void 0) try {
      N4 = typeof DecompressionStream < `u` && !!new DecompressionStream(`deflate-raw`);
    } catch {
      N4 = false;
    }
    return N4;
  }
  async function F3(e7, t6, n5, r5, i7) {
    let a8 = e7.stream().pipeThrough(new DecompressionStream(`deflate-raw`)).getReader(), o7 = [], s8 = 0;
    try {
      for (; ; ) {
        i7?.throwIfAborted();
        let { done: e8, value: r6 } = await a8.read();
        if (e8) break;
        if (s8 += r6.length, s8 > t6) throw a8.cancel(), O4(`${n5} inflates past its ${t6} bytes`);
        o7.push(r6);
      }
    } catch (e8) {
      throw i7?.aborted ? (await a8.cancel(i7.reason), i7.reason) : e8.message?.startsWith(n5) ? e8 : O4(`the package is damaged (${n5}: ${e8.message})`);
    }
    if (s8 !== t6) throw O4(`the package is damaged (${n5}: ${s8} bytes, ${t6} expected)`);
    return new Blob(o7, { type: r5 });
  }
  function z4(e7) {
    let t6;
    for (let n5 of e7) (n5 === `model.json` || n5.endsWith(`/model.json`)) && (t6 === void 0 || n5.length < t6.length) && (t6 = n5);
    return t6;
  }
  var H4 = `#version 300 es
in vec2 aPos; out vec2 vUv;
void main(){ vUv=vec2(aPos.x*.5+.5,.5-aPos.y*.5); gl_Position=vec4(aPos,0.,1.); }`;
  var U4 = `#version 300 es
precision mediump float; in vec2 vUv; uniform sampler2D uTex; out vec4 o;
void main(){ o=texture(uTex,vUv); }`;
  var W4 = class {
    logo = false;
    text = null;
    gl;
    prog;
    vao;
    buf;
    tex;
    c = document.createElement(`canvas`);
    drawn = ``;
    boxes = [];
    constructor(e7) {
      this.gl = e7;
      let t6 = (t7, n6) => {
        let r5 = e7.createShader(t7);
        return e7.shaderSource(r5, n6), e7.compileShader(r5), r5;
      }, n5 = this.prog = e7.createProgram();
      e7.attachShader(n5, t6(e7.VERTEX_SHADER, H4)), e7.attachShader(n5, t6(e7.FRAGMENT_SHADER, U4)), e7.bindAttribLocation(n5, 0, `aPos`), e7.linkProgram(n5), this.vao = e7.createVertexArray(), e7.bindVertexArray(this.vao), this.buf = e7.createBuffer(), e7.bindBuffer(e7.ARRAY_BUFFER, this.buf), e7.bufferData(e7.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), e7.STATIC_DRAW), e7.enableVertexAttribArray(0), e7.vertexAttribPointer(0, 2, e7.FLOAT, false, 0, 0), e7.bindVertexArray(null), this.tex = e7.createTexture(), e7.bindTexture(e7.TEXTURE_2D, this.tex), e7.texParameteri(e7.TEXTURE_2D, e7.TEXTURE_MIN_FILTER, e7.LINEAR), e7.texParameteri(e7.TEXTURE_2D, e7.TEXTURE_MAG_FILTER, e7.LINEAR), e7.texParameteri(e7.TEXTURE_2D, e7.TEXTURE_WRAP_S, e7.CLAMP_TO_EDGE), e7.texParameteri(e7.TEXTURE_2D, e7.TEXTURE_WRAP_T, e7.CLAMP_TO_EDGE);
    }
    set(e7, t6, n5 = true) {
      this.logo = e7 === `livliv`, this.text = e7 === `text` ? t6 : null, this.center = n5;
    }
    center = true;
    draw(e7, t6) {
      let n5 = this.logo ? gt : this.text, r5 = this.gl;
      if (!n5) return;
      let i7 = r5.drawingBufferWidth, a8 = r5.drawingBufferHeight, o7 = `${i7}x${a8}:${t6}:${this.logo ? Math.round(Ct(e7) * 10) : ``}:${this.logo}:${this.center}:${n5}`;
      if (r5.activeTexture(r5.TEXTURE0), r5.bindTexture(r5.TEXTURE_2D, this.tex), o7 !== this.drawn) {
        this.drawn = o7;
        let c8 = this.c;
        (c8.width !== i7 || c8.height !== a8) && (c8.width = i7, c8.height = a8);
        let l7 = c8.getContext(`2d`);
        l7.clearRect(0, 0, i7, a8), l7.save();
        let d6 = this.logo && this.center ? `watermark` : this.logo ? `logo` : `text`;
        d6 === `watermark` ? Ft(l7, i7, a8, e7, t6) : d6 === `logo` ? Et(l7, i7, a8, e7, t6) : Dt(l7, i7, a8, n5, t6), l7.restore(), this.boxes = It(d6, i7, a8, t6, false, n5), r5.pixelStorei(r5.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true), r5.texImage2D(r5.TEXTURE_2D, 0, r5.RGBA, r5.RGBA, r5.UNSIGNED_BYTE, c8);
      }
      r5.viewport(0, 0, i7, a8), r5.useProgram(this.prog), r5.disable(r5.STENCIL_TEST), r5.enable(r5.BLEND), r5.blendFunc(r5.ONE, r5.ONE_MINUS_SRC_ALPHA), r5.bindVertexArray(this.vao), r5.enable(r5.SCISSOR_TEST);
      for (let [e8, t7, n6, i8] of this.boxes) r5.scissor(e8, a8 - t7 - i8, n6, i8), r5.drawArrays(r5.TRIANGLE_STRIP, 0, 4);
      r5.disable(r5.SCISSOR_TEST), r5.bindVertexArray(null);
    }
    dispose() {
      let e7 = this.gl;
      e7.deleteTexture(this.tex), e7.deleteBuffer(this.buf), e7.deleteVertexArray(this.vao), e7.deleteProgram(this.prog);
    }
  };
  var K4 = { zh: `\u7B11`, "zh-Hant": `\u7B11`, en: `Smile`, ja: `\u7B11\u9854` };
  var q4 = `this browser has no WebGL2`;
  var J4 = class extends N3 {
    puppet;
    mark;
    static isSupported() {
      let e7 = document.createElement(`canvas`).getContext(`webgl2`);
      return e7?.getExtension(`WEBGL_lose_context`)?.loseContext(), !!e7;
    }
    constructor(e7, t6 = {}) {
      M3(t6.maxFrameRate), b3(e7);
      let n5;
      try {
        n5 = new dt(e7);
      } catch (t7) {
        throw e7.getContext(`webgl2`)?.isContextLost() ? new e4(`context-lost`, `LivLiv: this canvas has lost its WebGL context: use a new canvas`, { cause: t7 }) : new e4(`no-webgl`, typeof WebGL2RenderingContext > `u` ? `LivLiv: this browser has no WebGL2` : t7.message === q4 ? `LivLiv: could not start WebGL2 on this canvas: it is turned off in this browser, or the canvas already draws in 2D` : `LivLiv: could not start WebGL2 on this canvas (${t7.message})`, { cause: t7 });
      }
      super(e7, n5.params, t6), this.puppet = n5, this.puppet.maxDpr = t6.maxPixelRatio ?? 2, this.partsSeed = t6.partsSeed ?? null, this.puppet.prewarm = true, this.mark = new W4(this.puppet.gl), A3(this, { holding: () => this.puppet.touching, reacting: () => !!this.puppet.touchReactionShown, frame: (e8, t7) => {
        this.puppet.smileChosen = e8, this.puppet.away = t7;
      } });
    }
    get partsSeed() {
      return this.puppet.partsSeed;
    }
    set partsSeed(e7) {
      this.puppet.partsSeed = typeof e7 == `number` && Number.isFinite(e7) ? e7 : null;
    }
    get maxPixelRatio() {
      return this.puppet.maxDpr;
    }
    set maxPixelRatio(e7) {
      this.puppet.maxDpr = e7;
    }
    get blinkHandover() {
      return this.puppet.blinkHandover;
    }
    set blinkHandover(e7) {
      this.puppet.blinkHandover = !!e7;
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
    get overlayExpressions() {
      return true;
    }
    get feel() {
      return this.puppet.tuning;
    }
    get ownFeel() {
      return h(this.puppet.model);
    }
    get blinkHold() {
      return this.puppet.blinkHandover ? l : 0;
    }
    retunePending = false;
    retuned(e7) {
      e7.some((e8) => e8 === `turn` || e8 === `nod` || e8 === `fringe` || e8 === `hairRest`) && (this.retunePending = true);
    }
    seen() {
      return this.puppet;
    }
    canvasToModel(e7, t6) {
      return this.puppet.canvasToModel(e7, t6);
    }
    poke(e7, t6, n5 = 1) {
      return this.puppet.poke(e7, t6, n5);
    }
    touch(e7, t6, n5) {
      return this.puppet.touch(e7, t6, n5);
    }
    get touching() {
      return this.puppet.touching;
    }
    get touchReaction() {
      return this.puppet.touchReaction;
    }
    set touchReaction(e7) {
      this.puppet.touchReaction = e7;
    }
    get touchReactionShown() {
      return this.puppet.touchReactionShown;
    }
    load(e7, t6 = {}) {
      return this.start(t6, (n5) => this.loadNow(e7, n5, !!t6.continueMotion));
    }
    async loadNow(n5, r5, i7) {
      let a8 = this.puppet, { signal: o7 } = r5, s8 = null;
      if (typeof n5 == `string` || n5 instanceof URL) {
        let e7 = new URL(String(n5), document.baseURI);
        if (/\.(vrm|glb)$/i.test(e7.pathname)) throw X4();
        if (/\.(livliv|zip)$/i.test(e7.pathname)) {
          if (r5.progress(0), s8 = await Q4(e7.href, r5), o7.aborted) throw o7.reason;
        } else r5.progress(0), await a8.load(e7.href, { pack: false, signal: o7, keepMotion: i7, onImage: (e8, t6) => {
          r5.progress(e8 / t6), e8 === t6 && r5.build();
        } }).catch((t6) => {
          throw Y4(t6, e7.href);
        });
      } else s8 = n5;
      if (s8) {
        r5.build();
        let { model: e7, image: t6, keyforms: n6 } = await $4(s8);
        if (o7.aborted) throw o7.reason;
        await a8.loadModel(e7, t6, { keyforms: n6, signal: o7, keepMotion: i7 }).catch((e8) => {
          throw Y4(e8, `model.json`);
        });
      }
      if (this.disposed) throw a8.dispose(), S3(`the player was disposed`);
      if (a8.gl.isContextLost()) throw C3();
      let c8 = a8.model, l7 = c8.expressions || (c8.layers.some((e7) => e7.id === `expr_smile`) ? [{ id: `smile`, label: ``, labels: K4 }] : []);
      this.info = { name: c8.name, format: c8.format || `livemaker-puppet`, version: c8.version ?? 3, size: c8.canvas, fullBody: a8.grounded, expressions: l7.map(({ id: n6, label: r6, labels: i8, key: a9 }) => {
        let o8 = i8 || { [ae(r6)]: r6 };
        return { id: n6, label: L(o8, this.lang, n6), labels: o8, ...a9 && /^[1-9]$/.test(a9) ? { hotkey: a9 } : {} };
      }), watermark: c8.watermark ?? null, meta: c8.meta ?? null, parts: a8.parts, toggles: a8.toggles.map((e7) => e7.labels ? { ...e7, label: L(e7.labels, this.lang, e7.id) } : e7) };
      let u8 = c8.meta ? c8.meta.watermark?.kind ?? `none` : c8.watermark === `LivLiv` ? `livliv` : c8.watermark ? `text` : `none`;
      return this.mark.set(u8, c8.watermark ?? null, c8.meta?.watermark?.center !== false), this.retunePending = false, this.neutral(i7, (e7) => this.info.expressions.some((t6) => t6.id === e7)), this.playing || this.resize(), this.info;
    }
    get toggles() {
      return this.info && !this.disposed ? this.puppet.toggleState : {};
    }
    setToggles(e7) {
      if (!e7 || typeof e7 != `object` || Array.isArray(e7)) throw TypeError(`LivLiv: setToggles takes an object of toggle slots, { id: true or false }`);
      for (let [t6, n5] of Object.entries(e7)) if (typeof n5 != `boolean`) throw TypeError(`LivLiv: setToggles: ${t6} must be true or false, not ${String(n5)}`);
      this.info && !this.disposed && this.puppet.setToggles(e7, !this.playing);
    }
    getAnchor(e7) {
      return this.info && !this.disposed ? this.puppet.anchor(e7) : null;
    }
    get shownToggles() {
      return this.info && !this.disposed ? this.puppet.toggleState : void 0;
    }
    applyToggles(e7) {
      this.info && !this.disposed && this.puppet.setToggles(e7, true);
    }
    get grounded() {
      return this.puppet.grounded;
    }
    place(e7) {
      let t6 = this.puppet, n5 = this.frame;
      t6.grounded ? (t6.setMove(n5.move.x, n5.move.s, n5.talk, e7, n5.move.y), n5.move.y = t6.move.y, this.ground = { crouch: t6.crouch, dip: t6.dip, talk: n5.talk }) : super.place(e7);
    }
    show(e7) {
      let t6 = this.puppet, n5 = this.frame, r5 = this.view, i7 = this.ground;
      this.retunePending && (this.retunePending = false, t6.retune()), t6.view = { x: r5.x, y: r5.y, s: r5.zoom }, t6.focusHead = r5.head, t6.fit = r5.fit === `whole` || r5.fit === `knee` ? r5.fit : `frame`, t6.move = { ...n5.move }, t6.actS = this.actScale, t6.crouch = i7.crouch, t6.dip = i7.dip, t6.size = this.renderSize, t6.update(e7), t6.render(), this.mark.draw(performance.now(), this.renderSize ? 1 : t6.gl.drawingBufferWidth / Math.max(1, this.canvas.clientWidth));
    }
    free() {
      let e7 = this.puppet.gl;
      this.puppet.dispose(), this.mark.dispose(), e7.deleteProgram(this.puppet.prog), e7.clearColor(0, 0, 0, 0), e7.clear(e7.COLOR_BUFFER_BIT);
    }
  };
  function Y4(e7, t6) {
    let n5 = e7;
    if (n5 instanceof e4 || n5?.name === `AbortError`) return e7;
    let r5 = String(n5?.message || e7), i7 = e7;
    return n5?.status ? new e4(`http`, `LivLiv: could not load ${t6} (HTTP ${n5.status})`, { status: n5.status, cause: i7 }) : r5.startsWith(`image `) ? new e4(`missing-file`, `LivLiv: could not load the image ${r5.slice(6)}: it is missing, or on another origin that sends no CORS header`, { cause: i7 }) : n5 instanceof SyntaxError ? new e4(`not-a-model`, `LivLiv: ${t6} is not a model.json (${r5})`, { cause: i7 }) : n5 instanceof TypeError && /fetch|load failed|network/i.test(r5) ? new e4(`unreachable`, `LivLiv: could not load ${t6}: unreachable, or on another origin that sends no CORS header`, { cause: i7 }) : new e4(n5?.code ?? `invalid`, r5.startsWith(`LivLiv`) ? r5 : `LivLiv: ${r5}`, { cause: i7 });
  }
  var X4 = () => new e4(`not-a-model`, `LivLiv: this is a VRM or glTF file, and a Player plays LivLiv models: use a BodyPlayer with VrmBody (@livliv-dev/player/vrm)`);
  var Z4 = async (e7) => {
    let t6 = new DataView(await e7.slice(0, 4).arrayBuffer());
    return t6.byteLength === 4 && t6.getUint32(0, true) === 1179937895;
  };
  async function Q4(e7, t6) {
    for (let n5 = true; ; n5 = false) try {
      let n6 = await fetch(e7, { signal: t6.signal });
      if (!n6.ok) throw Object.assign(/* @__PURE__ */ Error(`HTTP ${n6.status}`), { status: n6.status });
      return await w2(n6, t6);
    } catch (r5) {
      if (t6.signal.aborted) throw r5;
      let i7 = r5.status;
      if (i7 && i7 < 500) throw Y4(r5, e7);
      if (!n5) throw i7 ? Y4(r5, e7) : new e4(`unreachable`, `LivLiv: could not load ${e7}: unreachable or the connection dropped, or on another origin that sends no CORS header`, { cause: r5 });
    }
  }
  async function $4(e7) {
    let t6 = /* @__PURE__ */ new Map(), n5 = (e8) => e8.replace(/\\/g, `/`).replace(/^(\.\/|\/)+/, ``), r5 = async (e8) => {
      if (await Z4(e8)) throw X4();
      if (!await A4(e8)) throw new e4(`not-a-model`, `LivLiv: this file is not a .livliv package (not a ZIP)`);
      return M4(e8).catch((e9) => {
        throw Y4(e9, `the package`);
      });
    };
    if (e7 instanceof Blob) (await r5(e7)).forEach((e8, n6) => t6.set(n6, e8));
    else if (e7 instanceof Map) e7.forEach((e8, r6) => t6.set(n5(r6), e8));
    else if (Symbol.iterator in e7) for (let r6 of e7) t6.set(n5(r6.webkitRelativePath || r6.name), r6);
    else for (let [r6, i8] of Object.entries(e7)) t6.set(n5(r6), i8);
    let i7 = (e8) => e8 === `model.json` || e8.endsWith(`/model.json`);
    if (!(e7 instanceof Blob) && ![...t6.keys()].some(i7)) {
      for (let e8 of t6.values()) if (await A4(e8)) {
        let n6 = await r5(e8);
        t6.clear(), n6.forEach((e9, n7) => t6.set(n7, e9));
        break;
      }
    }
    let a8 = z4(t6.keys());
    if (!a8 && [...t6.keys()].some((e8) => /\.(vrm|glb)$/i.test(e8))) throw X4();
    if (!a8) throw new e4(`missing-file`, `LivLiv: no model.json among the files`);
    let s8 = a8.slice(0, a8.length - 10);
    if (t6.get(a8).size > D4.modelJson) throw new e4(`too-large`, `LivLiv: ${a8} is larger than ${D4.modelJson} bytes`);
    let c8;
    try {
      c8 = re(JSON.parse(await t6.get(a8).text()));
    } catch (e8) {
      throw Y4(e8, a8);
    }
    let u8 = /* @__PURE__ */ new Map();
    t6.forEach((e8, t7) => u8.set(t7.slice(t7.lastIndexOf(`/`) + 1), e8));
    let d6 = (e8) => t6.get(s8 + n5(e8)) ?? u8.get(e8.slice(e8.lastIndexOf(`/`) + 1)), f7 = (e8) => {
      let t7 = d6(e8);
      return t7 ? U3(t7) : Promise.reject(new e4(`missing-file`, `LivLiv: ${e8} is not among the files`));
    }, p7, m8 = c8.keyforms ? d6(c8.keyforms) : void 0;
    return m8 && m8.size <= D4.keyforms && (p7 = await m8.text().then((e8) => JSON.parse(e8)).catch(() => void 0)), c8.keyforms && !p7 && console.warn(`LivLiv: ${c8.keyforms} is missing or unreadable; the character plays on the rig alone`), { model: c8, image: f7, keyforms: p7 };
  }

  // node_modules/@livliv-dev/player/dist/voice.js
  init_talk_MyLl_X7v();
  async function s7(e7, t6) {
    return (await Promise.resolve().then(() => (init_syllables_DRnNglca(), syllables_DRnNglca_exports))).syllablesOf(e7, t6);
  }
  function c7(e7, t6, n5) {
    let r5 = new ne4();
    return { order: 10, update(i7, a8) {
      let o7 = e7(), s8 = i7.params;
      s8.mouthOpen = Math.max(s8.mouthOpen, o7), s8.vowel = t6();
      let c8 = n5.motion ?? 1;
      !i7.tracked && c8 > 0 ? (r5.amount = c8, r5.bounce = !!n5.bounce, r5.grounded = i7.grounded, i7.add(r5.update(o7, i7.dt, s8)), r5.pauseBlink && a8.blink(), i7.talk += r5.hop) : (r5.act || r5.hop) && r5.reset();
    } };
  }
  function u7(e7, t6 = {}) {
    let r5 = new V4(), i7 = 1, a8 = { say(e8, t7) {
      let { onStart: n5, onEnd: i8, onFail: a9 } = t7 ?? {}, o7 = n5 || i8 || a9 ? { onStart: n5, onEnd: i8, onFail: a9 } : void 0, c8 = t7?.syllables ?? (t7?.text ? s7(t7.text, t7.lang) : void 0);
      if (e8 instanceof Response) {
        r5.enqueue(e8, o7, c8);
        return;
      }
      if (typeof e8 == `string`) {
        r5.enqueue(new URL(e8, document.baseURI).href, o7, c8);
        return;
      }
      let l7 = URL.createObjectURL(e8 instanceof Blob ? e8 : new Blob([e8])), u8 = () => URL.revokeObjectURL(l7);
      r5.enqueue(l7, { onStart: n5, onEnd: () => {
        u8(), i8?.();
      }, onFail: () => {
        u8(), a9?.();
      } }, c8);
    }, get volume() {
      return i7;
    }, set volume(e8) {
      Number.isFinite(e8) && (i7 = Math.max(0, Math.min(1, e8)), r5.setVolume(i7));
    }, get level() {
      return r5.read();
    }, get vowel() {
      return r5.vowel();
    }, get stream() {
      return r5.stream;
    }, stop: () => r5.stop(), unlock: () => r5.unlock(), get busy() {
      return r5.busy;
    }, dispose: e7.use({ ...c7(() => r5.read(), () => r5.vowel(), t6), dispose: () => r5.dispose() }) };
    return r5.onIdle = () => a8.onIdle?.(), a8;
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
      const n5 = Number(val);
      return Number.isFinite(n5) ? n5 : null;
    };
    const wakeGpuLimit = parseGpuLimit(
      src.wakeGpuLimit ?? src.wakeGpuThreshold ?? src.wake_gpu_limit ?? src.gpuLimit ?? policySrc.wakeGpuLimit
    ) ?? DEFAULT_LLM_CONFIG.wakeGpuLimit;
    const parseCtx = (val) => {
      if (val === null || val === void 0 || val === "") return null;
      const n5 = Number(val);
      return Number.isFinite(n5) && n5 > 0 ? Math.min(Math.max(Math.round(n5), 1024), 1048576) : null;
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
      butler: src.butler || null,
      // 管家覆写区域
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
    return messages.map((m8) => {
      if (!m8 || !Array.isArray(m8.content)) return m8;
      const hasImg = m8.content.some((c8) => c8 && c8.type === "image_url");
      if (!hasImg) return m8;
      const text = m8.content.filter((c8) => c8 && c8.type === "text").map((c8) => c8.text || "").join("\n").trim();
      const note = "\uFF08\u7CFB\u7EDF\u6CE8\uFF1A\u9644\u5E26\u4E86\u4E00\u5F20\u5C4F\u5E55/\u623F\u95F4\u622A\u56FE\uFF0C\u4F46\u5F53\u524D\u7EAF\u6587\u672C\u6A21\u578B\u4E0D\u652F\u6301\u67E5\u770B\u56FE\u7247\uFF09";
      return { ...m8, content: text ? `${text}
${note}` : note };
    });
  }
  function filterToolsForConfig(tools, llmConfig2) {
    const cfg = normalizeLlmConfig(llmConfig2);
    const caps = cfg.capabilities;
    if (!caps.nativeTools || !Array.isArray(tools) || !tools.length) return void 0;
    if (caps.vision || caps.keepVisionToolsWhenTextOnly) return tools;
    return tools.filter((t6) => {
      const name = t6?.function?.name;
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
      return userContent.find((c8) => c8 && c8.type === "text")?.text || "";
    }
    return "";
  }
  function stripMasterInputTags(value) {
    if (typeof value !== "string") return value;
    return value.replace(/<master_input>\s*/gi, "").replace(/\s*<\/master_input>/gi, "");
  }
  function sanitizeHistoryMessage(m8) {
    if (!m8 || typeof m8 !== "object") return m8;
    if (typeof m8.content === "string") {
      const content = stripMasterInputTags(m8.content);
      return content === m8.content ? m8 : { ...m8, content };
    }
    if (Array.isArray(m8.content)) {
      let changed = false;
      const content = m8.content.map((c8) => {
        if (c8 && c8.type === "text" && typeof c8.text === "string") {
          const text = stripMasterInputTags(c8.text);
          if (text !== c8.text) {
            changed = true;
            return { ...c8, text };
          }
        }
        return c8;
      });
      return changed ? { ...m8, content } : m8;
    }
    return m8;
  }
  function formatMemories(hits) {
    if (!Array.isArray(hits) || !hits.length) return "";
    const lines = [];
    for (const h7 of hits) {
      const text = h7 && typeof h7.text === "string" ? h7.text.trim() : "";
      if (!text) continue;
      const date = new Date(h7.ts);
      const when = Number.isNaN(date.getTime()) ? "" : date.toLocaleString("zh-CN", { month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit" });
      lines.push(`- ${when ? when + " " : ""}${text}`);
    }
    if (!lines.length) return "";
    return "\n\n\u3010\u76F8\u5173\u56DE\u5FC6\u3011\uFF08\u6765\u81EA\u8FC7\u53BB\u7684\u5BF9\u8BDD\uFF0C\u4F9B\u4F60\u81EA\u7136\u5730\u60F3\u8D77\uFF0C\u4E0D\u8981\u9010\u6761\u590D\u8FF0\uFF09\n" + lines.join("\n");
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
    const rawTurns = Number(recentTurns);
    const turns = Number.isFinite(rawTurns) ? Math.max(0, Math.floor(rawTurns)) : 5;
    const tail = (arr, count) => count > 0 && Array.isArray(arr) ? arr.slice(-count) : [];
    const combined = isInfiniteWake ? [
      ...tail(mainHistory, 4),
      ...tail(infHistory2, turns)
    ] : tail(mainHistory, turns * 2);
    const lines = [];
    for (const m8 of combined) {
      const t6 = textOf(m8?.content).trim();
      if (!t6) continue;
      const tag = m8.role === "assistant" ? "[\u684C\u5BA0]" : "[\u7528\u6237]";
      lines.push(`${tag} ${t6}`);
    }
    const autoPrompt = currentText === INF_WAKE_TEXT || currentText.startsWith("\u3010\u7CFB\u7EDF\u63D0\u9192\u3011");
    if (currentText && (!isInfiniteWake || !autoPrompt)) {
      lines.push(`[\u7528\u6237] ${currentText}`);
    }
    const budget = Number.isFinite(Number(maxChars)) && Number(maxChars) > 0 ? Math.floor(Number(maxChars)) : 1200;
    const kept = [];
    let total = 0;
    for (let i7 = lines.length - 1; i7 >= 0; i7--) {
      let line = lines[i7];
      if (line.length > budget) line = line.slice(0, budget);
      const nextTotal = total + line.length + (kept.length ? 1 : 0);
      if (nextTotal > budget && kept.length > 0) break;
      kept.unshift(line);
      total = nextTotal;
    }
    return kept.join("\n").trim();
  }
  function buildUserTurn(userContent, toolLedger = "", { vision = true, extraInstruction = "", tagLastUserMessage = false } = {}) {
    const extra = extraInstruction ? "\n\n" + String(extraInstruction).trim() : "";
    const rawInput = textOf(userContent);
    const userInput = tagLastUserMessage ? `<master_input>
${rawInput}
</master_input>` : rawInput;
    const userText = userInput + String(toolLedger || "") + extra;
    if (Array.isArray(userContent)) {
      const textPart = userContent.find((c8) => c8 && c8.type === "text");
      const imgParts = userContent.filter((c8) => c8 && c8.type === "image_url");
      const imgPart = imgParts[0];
      if (imgPart && vision !== false) {
        return { role: "user", content: [{ ...textPart || { type: "text" }, text: userText }, ...imgParts] };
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
    noteText = "",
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
    continueBaseMsgs = null,
    tagLastUserMessage = false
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
    const historyMain = (Array.isArray(mainHistory) ? mainHistory : []).map(sanitizeHistoryMessage);
    const historyInf = isInfiniteWake && Array.isArray(infHistory2) ? infHistory2 : [];
    const combinedHistory = [...historyMain, ...historyInf];
    const memText = formatMemories(memories).trim();
    const memoryMessage = memText ? { role: "user", content: memText } : null;
    const note = String(noteText || "").trim();
    const noteMessage = note ? { role: "user", content: "\u3010Note\u3011\n" + note } : null;
    const lastUser = buildUserTurn(userContent, toolLedger, {
      vision: cfg.capabilities.vision,
      extraInstruction: tail.inlineLastUserInstruction,
      tagLastUserMessage
    });
    const turnMessages = [
      ...memoryMessage ? [memoryMessage] : [],
      ...noteMessage ? [noteMessage] : [],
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
    { type: "function", function: { name: "talk_to_butler", description: "\u4E3B\u52A8\u627E\u7BA1\u5BB6\u8BF4\u8BDD\u3001\u6C47\u62A5\u6216\u8BF7\u6559\u3002\u53EA\u6709\u7BA1\u5BB6\u5728\u7EBF\u65F6\u53EF\u7528\uFF1B\u4F60\u7684\u8BDD\u4F1A\u76F4\u63A5\u4EA4\u7ED9\u7BA1\u5BB6\uFF0C\u5E76\u540C\u6B65\u8FD4\u56DE\u5979\u7684\u56DE\u590D\u3002\u53EA\u5728\u786E\u5B9E\u9700\u8981\u548C\u7BA1\u5BB6\u6C9F\u901A\u65F6\u8C03\u7528\uFF0C\u4E0D\u8981\u62FF\u5B83\u5BD2\u6684\u6216\u5728\u540C\u4E00\u8F6E\u53CD\u590D\u8C03\u7528\u3002", parameters: { type: "object", properties: { message: { type: "string", description: "\u4F60\u60F3\u5BF9\u7BA1\u5BB6\u8BF4\u7684\u8BDD" } }, required: ["message"] } } },
    { type: "function", function: { name: "web_search", description: "\u901A\u8FC7\u914D\u7F6E\u7684\u641C\u7D22\u540E\u7AEF\uFF08SearXNG \u6216 Tavily \u7B49\uFF09\u641C\u7D22\u4E92\u8054\u7F51\uFF0C\u8FD4\u56DE\u6807\u9898\u3001\u94FE\u63A5\u548C\u6458\u8981\u3002\u9002\u5408\u67E5\u65B0\u95FB\u3001\u8D44\u6599\u3001\u4EF7\u683C\u3001\u6559\u7A0B\u6216\u4F60\u4E0D\u786E\u5B9A\u7684\u4E8B\u5B9E\uFF1B\u62FF\u5230\u94FE\u63A5\u540E\u53EF\u7528 fetch_url \u8BFB\u6B63\u6587\u3002\u4EC5\u5728 config.json \u914D\u7F6E\u4E86 webSearchApiUrl \u65F6\u53EF\u7528\u3002", parameters: { type: "object", properties: { query: { type: "string", description: "\u641C\u7D22\u5173\u952E\u8BCD\uFF0C\u5C3D\u91CF\u5177\u4F53" }, max_results: { type: "number", description: "\u53EF\u9009\uFF0C\u8FD4\u56DE\u6761\u6570\uFF0C\u9ED8\u8BA4\u53D6 config.json \u7684 webSearchMaxResults" } }, required: ["query"] } } },
    { type: "function", function: { name: "fetch_url", description: "\u8BFB\u53D6\u4E00\u4E2A\u7F51\u9875\u7684\u6B63\u6587\uFF0C\u8FD4\u56DE\u6807\u9898\u3001\u94FE\u63A5\u548C\u7EAF\u6587\u672C\u3002\u53EA\u5141\u8BB8 http/https\uFF1B\u4E0D\u80FD\u7528\u6765\u8BFB\u672C\u5730\u6587\u4EF6\u3002\u4EC5\u5728 config.json \u914D\u7F6E\u4E86 webSearchApiUrl \u65F6\u53EF\u7528\u3002", parameters: { type: "object", properties: { url: { type: "string", description: "\u8981\u8BFB\u53D6\u7684\u7F51\u9875 URL" }, max_chars: { type: "number", description: "\u53EF\u9009\uFF0C\u6B63\u6587\u6700\u5927\u5B57\u7B26\u6570\uFF0C\u9ED8\u8BA4 12000\uFF0C\u6700\u5927 30000" } }, required: ["url"] } } },
    { type: "function", function: { name: "walk_to", description: '\u8BA9\u4F60\u81EA\u5DF1\u8D70\u8FC7\u53BB\uFF08\u5E73\u6ED1\u6ED1\u884C\uFF0C\u6CA1\u6709\u8FC8\u817F\u52A8\u753B\uFF09\u3002where="primary" \u53BB\u4E3B\u5C4F\u3001where="room" \u56DE\u5367\u5BA4\u526F\u5C4F\uFF08\u8FD9\u4E24\u4E2A\u53EF\u518D\u5E26 x,y \u6307\u5B9A\u5C4F\u5185\u4F4D\u7F6E\uFF0C0~1\uFF0Cx=0 \u6700\u5DE6\u3001y=1 \u6700\u4E0B\uFF1B\u4E0D\u5E26\u5C31\u7AD9\u5E95\u90E8\u4E2D\u95F4\uFF09\uFF1B\u4E5F\u53EF\u4EE5\u7528\u623F\u95F4\u5730\u6807\u540D\uFF08\u5982 window/desk/bed/door/center\uFF0C\u7531 pet_space/scenes/room/landmarks.json \u51B3\u5B9A\uFF09\uFF0C\u6216\u53EA\u7ED9 x,y\uFF080~1\uFF0C\u6309\u5367\u5BA4\u753B\u9762\u6BD4\u4F8B\uFF0C\u811A\u4E0B\u4F4D\u7F6E\uFF09\u3002', parameters: { type: "object", properties: { where: { type: "string", description: "primary=\u53BB\u4E3B\u5C4F\u3001room=\u56DE\u5367\u5BA4\uFF0C\u6216\u5730\u6807\u540D\u5982 window/desk/bed/door/center" }, x: { type: "number", description: "\u53EF\u9009\uFF1A\u6A2A\u5411\u6BD4\u4F8B 0~1\u3002\u914D\u5408 primary/room \u65F6\u662F\u5C4F\u5185\u4F4D\u7F6E\uFF1B\u5355\u72EC\u7528\u65F6\u662F\u5367\u5BA4\u753B\u9762\u6BD4\u4F8B" }, y: { type: "number", description: "\u53EF\u9009\uFF1A\u811A\u4E0B\u7EB5\u5411\u6BD4\u4F8B 0~1\u3002\u914D\u5408 primary/room \u65F6\u662F\u5C4F\u5185\u4F4D\u7F6E" } }, required: [] } } },
    { type: "function", function: { name: "resize_image", description: "\u628A\u4E00\u5F20\u56FE\u7247\u7B49\u6BD4\u7F29\u5230\u6307\u5B9A\u6700\u5927\u8FB9\u5E76\u538B\u6210\u5C0F jpg\uFF08\u9ED8\u8BA4\u6700\u957F\u8FB9 512\u3001\u8D28\u91CF 82\uFF09\uFF0C\u5B58\u56DE pet_space \u5E76\u628A\u5C0F\u56FE\u56DE\u4F20\u7ED9\u4F60\u770B\u3002\u4E13\u95E8\u7528\u6765\u628A ComfyUI \u751F\u6210\u7684\u5927\u56FE\uFF081MB+\uFF09\u538B\u6210\u80FD\u585E\u8FDB\u5C0F\u76F8\u6846\u7684\u5C0F\u56FE\u3002\u56FE\u7247\u5FC5\u987B\u5DF2\u5728 pet_space \u5185\uFF1B\u8F93\u51FA\u9ED8\u8BA4\u540C\u76EE\u5F55 <\u539F\u540D>_small.jpg\uFF0C\u53EF\u7528 out_path \u6307\u5B9A\uFF1B\u6700\u5927\u4E0D\u8D85\u8FC7 config.json \u7684 imageMaxEdge\uFF08\u9ED8\u8BA4 1920\uFF09\u3002", parameters: { type: "object", properties: { path: { type: "string", description: "pet_space \u5185\u7684\u56FE\u7247\u5B8C\u6574\u8DEF\u5F84" }, max_width: { type: "number", description: "\u53EF\u9009\uFF1A\u6700\u5927\u5BBD\uFF0C\u9ED8\u8BA4 512\uFF0C\u6700\u5927\u53D6 imageMaxEdge" }, max_height: { type: "number", description: "\u53EF\u9009\uFF1A\u6700\u5927\u9AD8\uFF0C\u9ED8\u8BA4 512\uFF0C\u6700\u5927\u53D6 imageMaxEdge" }, quality: { type: "number", description: "\u53EF\u9009\uFF1Ajpg \u8D28\u91CF 1-100\uFF0C\u9ED8\u8BA4 82" }, out_path: { type: "string", description: "\u53EF\u9009\uFF1A\u8F93\u51FA\u8DEF\u5F84\uFF08\u5FC5\u987B\u5728 pet_space \u5185\uFF09\uFF0C\u9ED8\u8BA4\u540C\u76EE\u5F55 <\u539F\u540D>_small.jpg" } }, required: ["path"] } } },
    { type: "function", function: { name: "python_run", description: "\u5728 Docker \u5BB9\u5668\u91CC\u8FD0\u884C Python \u4EE3\u7801\u3002\u5BB9\u5668\u53EA\u6302\u8F7D pet_space \u5230 /workspace/pet_space\uFF0C\u5DE5\u4F5C\u76EE\u5F55\u662F /workspace\uFF0C\u6240\u4EE5\u4EE3\u7801\u91CC\u76F4\u63A5\u7528\u76F8\u5BF9\u8DEF\u5F84 pet_space/... \u8BFB\u5199\uFF08\u548C\u666E\u901A\u6587\u4EF6\u5DE5\u5177\u4E00\u81F4\uFF09\u3002\u9ED8\u8BA4\u65AD\u7F51\u3001\u7981\u6B62\u63D0\u6743\u3001\u9650\u5236\u5185\u5B58/CPU/\u8FDB\u7A0B\u6570\u548C\u8FD0\u884C\u65F6\u95F4\uFF1B\u770B\u4E0D\u5230\u4ED3\u5E93\u914D\u7F6E\u3001\u5BC6\u94A5\u548C .git\u3002\u9002\u5408\u6570\u636E\u5904\u7406\u3001\u753B\u56FE\u3001\u6279\u91CF\u6539\u6587\u4EF6\u7B49\u4EFB\u52A1\u3002\u8FD0\u884C\u73AF\u5883\u5DF2\u7ECF\u5305\u542B pet_space/.python/packages \u91CC\u5B89\u88C5\u8FC7\u7684\u5305\uFF1B\u9700\u8981\u989D\u5916\u5305\u65F6\u5148\u8C03\u7528 python_install \u5B89\u88C5\uFF0C\u8FD0\u884C\u65F6\u4E0D\u80FD\u8054\u7F51\u4E5F\u4E0D\u80FD pip install\u3002", parameters: { type: "object", properties: { code: { type: "string", description: "\u5B8C\u6574 Python \u4EE3\u7801\uFF0C\u4F1A\u5199\u5165 pet_space/.python/ \u540E\u6267\u884C" }, args: { type: "array", items: { type: "string" }, description: "\u53EF\u9009\uFF1A\u4F5C\u4E3A sys.argv[1:] \u4F20\u7ED9\u811A\u672C\u7684\u53C2\u6570" } }, required: ["code"] } } },
    { type: "function", function: { name: "python_install", description: "\u7ED9\u684C\u5BA0\u7684 Python \u73AF\u5883\u5B89\u88C5\u5305\uFF0C\u5B89\u88C5\u5230 pet_space/.python/packages\uFF0C\u4E4B\u540E python_run \u53EF\u4EE5\u76F4\u63A5 import\u3002\u5B89\u88C5\u5BB9\u5668\u9700\u8981\u8054\u7F51\uFF0C\u4F46\u53EA\u6302\u8F7D\u8FD9\u4E2A\u5305\u76EE\u5F55\u3001\u6839\u6587\u4EF6\u7CFB\u7EDF\u53EA\u8BFB\u3001\u9650\u5236\u8D44\u6E90\uFF1B\u53EA\u63A5\u53D7 PyPI \u5305\u540D\u548C\u7248\u672C\u7EA6\u675F\uFF0C\u4F8B\u5982 requests\u3001numpy==2.1.0\uFF0C\u4E0D\u63A5\u53D7 URL \u6216\u672C\u5730\u8DEF\u5F84\u3002", parameters: { type: "object", properties: { packages: { type: "array", items: { type: "string" }, description: '\u8981\u5B89\u88C5\u7684\u5305\u540D\u5217\u8868\uFF0C\u4F8B\u5982 ["requests", "numpy==2.1.0"]' } }, required: ["packages"] } } },
    { type: "function", function: { name: "comfy_run", description: '\u8DD1\u4E00\u4EFD ComfyUI \u5DE5\u4F5C\u6D41\u751F\u6210\u56FE\u7247\uFF0C\u5E76\u628A\u56FE\u56DE\u4F20\u7ED9\u4F60"\u770B\u5230"\u3002workflow_file \u6307\u5411 pet_space \u91CC\u7684\u5DE5\u4F5C\u6D41 JSON\uFF08\u5148\u7528 read_file \u770B pet_space/comfy/ \u4E0B\u7684\u5B9E\u4F8B\uFF0C\u7528 edit_file \u6539\u63D0\u793A\u8BCD/\u79CD\u5B50/\u5C3A\u5BF8\u518D\u8DD1\uFF09\uFF0C\u6216\u76F4\u63A5\u7ED9 workflow \u5BF9\u8C61\uFF08ComfyUI API \u683C\u5F0F\uFF09\u3002\u5DE5\u4F5C\u6D41\u91CC\u8981\u6709 SaveImage \u6216 PreviewImage \u8282\u70B9\uFF1B\u82E5\u542B LoadImage\uFF08\u5982"\u62A0\u56FE_\u900F\u660E\u80CC\u666F.json"\uFF09\uFF0C\u5FC5\u987B\u4F20 input_image \u6307\u5411\u8981\u5904\u7406\u7684\u56FE\u3002\u56FE\u7247\u4F1A\u5B58\u5230 pet_space/generated/\u3002SDXL \u4E00\u5F20\u7EA6 10~40 \u79D2\uFF0CRMBG \u62A0\u56FE\u7EA6 2~5 \u79D2\u3002', parameters: { type: "object", properties: { workflow_file: { type: "string", description: "pet_space \u5185\u7684\u5DE5\u4F5C\u6D41 .json \u8DEF\u5F84\uFF08\u63A8\u8350\uFF1A\u590D\u5236/\u6539 pet_space/comfy/ \u91CC\u7684\u5B9E\u4F8B\uFF09" }, workflow: { type: "object", description: "\u6216\u76F4\u63A5\u7ED9 ComfyUI API \u683C\u5F0F\u7684\u5DE5\u4F5C\u6D41\u5BF9\u8C61" }, input_image: { type: "string", description: "\u53EF\u9009\uFF1Apet_space \u5185\u7684\u56FE\u7247\u8DEF\u5F84\u3002\u5DE5\u4F5C\u6D41\u6709 LoadImage \u8282\u70B9\u65F6\uFF0C\u4F1A\u5148\u628A\u8FD9\u5F20\u56FE\u62F7\u8FDB ComfyUI input \u5E76\u628A LoadImage \u6307\u5411\u5B83\uFF08\u62A0\u56FE/\u56FE\u751F\u56FE\u7528\uFF09" } }, required: [] } } }
  ];
  function scanJsonObjects(s8) {
    const out = [];
    let depth = 0, start = -1, inStr = false, esc = false;
    for (let i7 = 0; i7 < s8.length; i7++) {
      const ch = s8[i7];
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
        if (depth === 0) start = i7;
        depth += 1;
      } else if (ch === "}") {
        if (depth > 0) {
          depth -= 1;
          if (depth === 0 && start >= 0) {
            out.push(s8.slice(start, i7 + 1));
            start = -1;
          }
        }
      }
    }
    return out;
  }
  function coerceArg(v6) {
    const t6 = String(v6).trim();
    if (t6 === "") return "";
    if (/^-?\d+(\.\d+)?$/.test(t6)) return Number(t6);
    if (t6 === "true") return true;
    if (t6 === "false") return false;
    if (t6 === "null") return null;
    if (t6.startsWith("{") && t6.endsWith("}") || t6.startsWith("[") && t6.endsWith("]")) {
      try {
        return JSON.parse(t6);
      } catch {
      }
    }
    return t6;
  }
  function parseTextToolCalls(content, round) {
    const txt = String(content || "");
    const found = [];
    for (const m8 of txt.matchAll(/<invoke\s+name\s*=\s*"([^"]+)"\s*>([\s\S]*?)<\/invoke>/g)) {
      const args = {};
      for (const p7 of m8[2].matchAll(/<parameter\s+name\s*=\s*"([^"]+)"(?:\s+[^>]*)?>([\s\S]*?)<\/parameter>/g)) {
        args[p7[1].trim()] = coerceArg(p7[2]);
      }
      found.push({ name: m8[1].trim(), arguments: args });
    }
    for (const m8 of txt.matchAll(/<tool_call>([\s\S]*?)<\/tool_call>/g)) {
      for (const js of scanJsonObjects(m8[1])) {
        try {
          const o7 = JSON.parse(js);
          if (o7 && typeof o7.name === "string") found.push({ name: o7.name, arguments: o7.arguments ?? o7.parameters ?? {} });
        } catch {
        }
      }
    }
    return found.map((c8, i7) => ({
      id: "textcall_" + round + "_" + i7,
      type: "function",
      function: { name: c8.name, arguments: typeof c8.arguments === "string" ? c8.arguments : JSON.stringify(c8.arguments || {}) }
    }));
  }

  // renderer/tts.js
  function rlog(tag, msg) {
    try {
      fetch("/api/log", { method: "POST", body: tag + " " + String(msg == null ? "" : msg).replace(/\r?\n+/g, " \u23CE ") }).catch(() => {
      });
    } catch {
    }
  }
  var TTS_STRONG_END = "\u3002\uFF01\uFF1F!?";
  var TTS_WEAK_END = "\uFF0C,\u3001\uFF1B;\u2026\u2014~\uFF5E";
  var TTS_HARD_LEN = 45;
  var TTS_WORD_RE = /[\p{L}\p{N}]/u;
  var hasTtsWord = (t6) => TTS_WORD_RE.test(t6);
  function shouldCutAt(ch, len, minLen, targetLen) {
    if (ch === "\n") return true;
    if (TTS_STRONG_END.includes(ch)) return len >= minLen;
    if (TTS_WEAK_END.includes(ch)) return len >= targetLen;
    return len >= TTS_HARD_LEN;
  }
  function makeSentenceSlicer(minLen = 6, targetLen = 14) {
    let buf = "";
    const tryCut = (out) => {
      const last = buf.slice(-1);
      if (shouldCutAt(last, buf.length, minLen, targetLen) && hasTtsWord(buf)) {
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
        return rest && hasTtsWord(rest) ? rest : "";
      }
    };
  }
  function cleanForTTS(text) {
    let s8 = String(text || "").replace(/\[([^\]]+)\]\([^)]+\)/g, "$1").replace(/[`*~#]+/g, "").replace(/(^|\s)(?:\.\.?[\\/])+/g, "$1").replace(/\.{2,}/g, "\uFF0C").replace(/[\\/_]+/g, " ").replace(/(?<=[a-zA-Z0-9])-(?=[a-zA-Z0-9])/g, " ");
    for (let i7 = 0; i7 < 3; i7++) {
      s8 = s8.replace(/([a-zA-Z0-9])\.([a-zA-Z])/g, "$1 \u70B9 $2");
    }
    return s8.replace(/\s+/g, " ").trim();
  }
  function parseWavHeader(buf) {
    if (buf.length < 12) return null;
    const tag = (o7) => String.fromCharCode(buf[o7], buf[o7 + 1], buf[o7 + 2], buf[o7 + 3]);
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
          let o7 = 0;
          for (const c8 of hdrChunks) {
            out.set(c8, o7);
            o7 += c8.byteLength;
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
      for (let i7 = startOff; i7 < chunk.byteLength; i7++) {
        const b6 = chunk[i7];
        if (!hasLo) {
          loByte = b6;
          hasLo = true;
        } else {
          let v6 = loByte | b6 << 8;
          if (v6 >= 32768) v6 -= 65536;
          hasLo = false;
          sumSq += v6 * v6;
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
              const cutByte = Math.max(startOff, startOff + alignedPcm - (pcmBytes - (i7 - startOff)));
              return { cutByte: Math.min(chunk.byteLength, cutByte), reason: "eos-silence-tail" };
            }
          }
        }
        pcmBytes += 1;
        if (pcmBytes >= maxPcmBytes) {
          const excess = pcmBytes - maxPcmBytes;
          const cutByte = Math.max(startOff, Math.floor((i7 + 1 - excess) / frameBytes) * frameBytes);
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
        start(c8) {
          readableCtrl = c8;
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
      } catch (e7) {
        if (cutReason && !(signal && signal.aborted)) {
          closeStream();
          rlog("tts-eos-cut", `${label} (${cutReason}, ${totalBytes}B)`);
          return;
        }
        errorStream(e7);
        throw e7;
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
      } catch (e7) {
        if (signal && signal.aborted) {
          rlog("tts-abort", "turn aborted");
          return;
        }
        if (ctrl.signal.aborted) {
          gsvDownUntil = Date.now() + 6e4;
          rlog("tts-timeout", "silent 60s");
          return;
        }
        rlog("tts-error", String(e7 && e7.message || e7));
        console.warn("TTS \u5206\u6BB5\u5931\u8D25: " + String(e7 && e7.message || e7));
      } finally {
        clearTimeout(timer);
        if (signal) signal.removeEventListener("abort", onAbort);
        touchTurnActivity2();
      }
    }
    return { speakSegment: speakSegment2 };
  }

  // renderer/sse-stream.js
  function parseSseJsonLine(line) {
    const clean = String(line ?? "").replace(/\r$/, "");
    if (!clean.startsWith("data:")) return null;
    const payload = clean.slice(5).trim();
    if (!payload || payload === "[DONE]") return null;
    try {
      return JSON.parse(payload);
    } catch {
      return null;
    }
  }
  async function readSseJson(stream, onJson) {
    if (!stream) return;
    const reader = stream.getReader();
    const dec = new TextDecoder();
    let buf = "";
    const processLine = (line) => {
      const j6 = parseSseJsonLine(line);
      if (j6) onJson(j6);
    };
    try {
      while (true) {
        const { value, done } = await reader.read();
        if (done) break;
        buf += dec.decode(value, { stream: true });
        let nl;
        while ((nl = buf.indexOf("\n")) >= 0) {
          processLine(buf.slice(0, nl));
          buf = buf.slice(nl + 1);
        }
      }
      buf += dec.decode();
      if (buf.trim()) processLine(buf);
    } finally {
      try {
        reader.releaseLock();
      } catch {
      }
    }
  }

  // renderer/chat-stream.js
  function mergeNativeToolCalls(nativeCalls, deltas) {
    for (const tc of deltas) {
      const idx = tc.index ?? 0;
      const cur = nativeCalls.get(idx) || { id: "", type: "function", function: { name: "", arguments: "" } };
      if (tc.id) cur.id = tc.id;
      if (tc.type) cur.type = tc.type;
      if (tc.function?.name) {
        const nextName = String(tc.function.name);
        if (!cur.function.name) cur.function.name = nextName;
        else if (nextName !== cur.function.name) {
          if (nextName.startsWith(cur.function.name)) cur.function.name = nextName;
          else if (!cur.function.name.endsWith(nextName)) cur.function.name += nextName;
        }
      }
      if (tc.function?.arguments) {
        cur.function.arguments += typeof tc.function.arguments === "string" ? tc.function.arguments : JSON.stringify(tc.function.arguments);
      }
      nativeCalls.set(idx, cur);
    }
  }
  function sortedNativeToolCalls(nativeCalls) {
    return [...nativeCalls.entries()].sort((a8, b6) => a8[0] - b6[0]).map(([, v6]) => v6);
  }
  async function consumeChatStream(body, { touch, filter, read = readSseJson }) {
    let rawReasoning = "";
    let finish = null;
    let usage = null;
    const nativeCalls = /* @__PURE__ */ new Map();
    await read(body, (j6) => {
      touch();
      if (j6.usage) usage = j6.usage;
      const ch0 = j6.choices?.[0];
      if (!ch0) return;
      if (ch0.finish_reason) finish = ch0.finish_reason;
      const d6 = ch0.delta || {};
      if (Array.isArray(d6.tool_calls)) {
        filter.markTool();
        mergeNativeToolCalls(nativeCalls, d6.tool_calls);
      }
      if (typeof d6.reasoning_content === "string" && d6.reasoning_content) rawReasoning += d6.reasoning_content;
      if (typeof d6.content === "string" && d6.content) filter.feed(d6.content);
    });
    return { rawReasoning, finish, usage, nativeCalls };
  }

  // renderer/stream-filter.js
  var TAG_RE = /<\/?(?:pet_think|think|tool_call|invoke)>/;
  var CLOSE_THINK_RE = /<\/(?:pet_think|think)>/;
  var CLOSE_TOOL_RE = /<\/(?:tool_call|invoke)>/;
  var THINK_TAGS = ["<pet_think>", "</pet_think>", "<think>", "</think>"];
  var TOOL_TAGS = ["<tool_call>", "</tool_call>", "<invoke>", "</invoke>"];
  var ALL_TAGS = THINK_TAGS.concat(TOOL_TAGS);
  function partialTagLen(s8, tags = ALL_TAGS) {
    for (let len = Math.min(s8.length, 12); len > 0; len--) {
      const tail = s8.slice(-len);
      if (tags.some((tag) => tag.startsWith(tail))) return len;
    }
    return 0;
  }
  function stripThink(s8) {
    let t6 = String(s8 || "").replace(/<(pet_)?think>[\s\S]*?<\/\1think>\s*/g, "");
    const m8 = t6.match(/<\/(?:pet_)?think>/);
    if (m8) t6 = t6.slice(m8.index + m8[0].length);
    return t6.trim();
  }
  function createContentFilter({ startInThink = false, startInTool = false, onText = () => {
  } } = {}) {
    let inThink = Boolean(startInThink);
    let inTool = Boolean(startInTool);
    let toolLocked = false;
    let raw = "";
    let processed = 0;
    function process() {
      for (; ; ) {
        const rest = raw.slice(processed);
        if (!rest) return;
        if (inThink) {
          const m8 = rest.match(CLOSE_THINK_RE);
          if (!m8) {
            processed = raw.length - partialTagLen(rest, ["</pet_think>", "</think>"]);
            return;
          }
          processed += m8.index + m8[0].length;
          inThink = false;
        } else if (inTool) {
          if (toolLocked) {
            processed = raw.length;
            return;
          }
          const m8 = rest.match(CLOSE_TOOL_RE);
          if (!m8) {
            processed = raw.length - partialTagLen(rest, ["</tool_call>", "</invoke>"]);
            return;
          }
          processed += m8.index + m8[0].length;
          inTool = false;
        } else {
          const m8 = rest.match(TAG_RE);
          const hold = partialTagLen(rest);
          if (m8 && m8.index < rest.length - hold) {
            const body = rest.slice(0, m8.index);
            if (body) onText(body);
            processed += m8.index;
            if (m8[0] === "<pet_think>" || m8[0] === "<think>") {
              inThink = true;
              processed += m8[0].length;
            } else if (m8[0] === "<tool_call>" || m8[0] === "<invoke>") {
              inTool = true;
              processed += m8[0].length;
            } else {
              processed += m8[0].length;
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
        toolLocked = true;
        processed = raw.length;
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
  function createExprFilter({ words = {}, actions = {}, onText = () => {
  }, onRaw = () => {
  }, onExpr = () => {
  }, onAct = () => {
  } } = {}) {
    const keys = [.../* @__PURE__ */ new Set([...Object.keys(words), ...Object.keys(actions)])];
    let buf = "";
    function emit(s8) {
      let raw = "";
      let clean = "";
      for (; ; ) {
        const open = s8.indexOf("\u3010");
        if (open < 0) {
          raw += s8;
          clean += s8;
          break;
        }
        const close = s8.indexOf("\u3011", open + 1);
        if (close < 0) {
          const inner = s8.slice(open + 1);
          if (keys.some((w6) => w6.startsWith(inner))) {
            raw += s8.slice(0, open);
            clean += s8.slice(0, open);
            buf = s8.slice(open);
            break;
          }
          raw += s8;
          clean += s8;
          break;
        }
        raw += s8.slice(0, open);
        clean += s8.slice(0, open);
        const word = s8.slice(open + 1, close).trim();
        const isExpr = Object.prototype.hasOwnProperty.call(words, word);
        const isAct = Object.prototype.hasOwnProperty.call(actions, word);
        if (isExpr && words[word]) onExpr(words[word]);
        if (isAct && actions[word]) onAct(actions[word]);
        if (!isExpr && !isAct) clean += s8.slice(open, close + 1);
        raw += s8.slice(open, close + 1);
        s8 = s8.slice(close + 1);
      }
      if (raw) onRaw(raw);
      if (clean) onText(clean);
    }
    return {
      feed(t6) {
        const rest = buf + String(t6 || "");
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

  // renderer/chat-turn.js
  function mergeToolCallsIntoLastAssistant(bodyMsgs, toolCalls, { reasoningContent = "", msgContentBeforeTools = "" } = {}) {
    const lastMsg = bodyMsgs[bodyMsgs.length - 1];
    if (lastMsg && lastMsg.role === "assistant") {
      lastMsg.tool_calls = toolCalls;
      if (reasoningContent) lastMsg.reasoning_content = reasoningContent;
      if (msgContentBeforeTools && !String(lastMsg.content || "").includes(msgContentBeforeTools)) {
        lastMsg.content = (lastMsg.content || "").trimEnd() + "\n" + msgContentBeforeTools;
      }
      lastMsg.content = (lastMsg.content || "").replace(/<tool_call>[\s\S]*$/g, "").trim();
      return lastMsg;
    }
    const created = { role: "assistant", content: msgContentBeforeTools || "", tool_calls: toolCalls };
    if (reasoningContent) created.reasoning_content = reasoningContent;
    bodyMsgs.push(created);
    return created;
  }
  function extractVisibleReply(content) {
    const raw = String(content ?? "");
    const opens = (raw.match(/<(?:pet_)?think>/g) || []).length;
    const closes = (raw.match(/<\/(?:pet_)?think>/g) || []).length;
    return opens > closes ? "" : stripThink(raw);
  }
  function injectButlerCheckpoint(bodyMsgs, { report, stagePrompt, noToolsPrompt, prefill }) {
    const cleanReport = String(report || "").trim();
    let at2 = bodyMsgs[bodyMsgs.length - 1]?.role === "assistant" ? bodyMsgs.length - 1 : bodyMsgs.length;
    if (cleanReport) {
      bodyMsgs.splice(at2, 0, { role: "user", content: "\u6765\u81EA\u7BA1\u5BB6\n" + cleanReport });
      at2 += 1;
    }
    if (stagePrompt) {
      bodyMsgs.splice(at2, 0, { role: "user", content: stagePrompt });
      at2 += 1;
    }
    bodyMsgs.splice(at2, 0, { role: "user", content: noToolsPrompt });
    const last = bodyMsgs[bodyMsgs.length - 1];
    if (last?.role === "assistant") last.content = (last.content || "") + prefill;
    else bodyMsgs.push({ role: "assistant", content: prefill });
    return { report: Boolean(cleanReport), stagePrompt: Boolean(stagePrompt) };
  }

  // renderer/asr-recorder.js
  function encodeWAV(samples, sampleRate) {
    const buffer = new ArrayBuffer(44 + samples.length * 2);
    const view = new DataView(buffer);
    const writeString = (v6, off, str) => {
      for (let i7 = 0; i7 < str.length; i7++) v6.setUint8(off + i7, str.charCodeAt(i7));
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
    for (let i7 = 0; i7 < samples.length; i7++, offset += 2) {
      const s8 = Math.max(-1, Math.min(1, samples[i7]));
      view.setInt16(offset, s8 < 0 ? s8 * 32768 : s8 * 32767, true);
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
    let startingRecording = false;
    function showTemporaryBubble(text, ms) {
      showBubble2(text);
      setTimeout(() => {
        if (!isBusy()) hideBubble2();
      }, ms);
    }
    async function releaseAudioGraph() {
      const sampleRate = micAudioCtx ? micAudioCtx.sampleRate : 16e3;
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
      if (micAudioCtx) {
        try {
          await micAudioCtx.close();
        } catch {
        }
        micAudioCtx = null;
      }
      if (micStream) {
        micStream.getTracks().forEach((t6) => t6.stop());
        micStream = null;
      }
      return sampleRate;
    }
    async function transcribe(blob) {
      const res = await fetch("/api/asr", {
        method: "POST",
        headers: { "Content-Type": "audio/wav" },
        body: blob
      });
      if (res && res.ok === false) throw new Error("HTTP " + res.status);
      const data = await res.json();
      return data && data.ok && data.text ? String(data.text).trim() : "";
    }
    async function startRecording() {
      if (isRecording || startingRecording) return;
      startingRecording = true;
      try {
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
        try {
          micAudioCtx = new (window.AudioContext || window.webkitAudioContext)({ sampleRate: 16e3 });
          micSource = micAudioCtx.createMediaStreamSource(micStream);
          micProcessor = micAudioCtx.createScriptProcessor(4096, 1, 1);
          micBuffers = [];
          micProcessor.onaudioprocess = (e7) => {
            if (!isRecording) return;
            micBuffers.push(new Float32Array(e7.inputBuffer.getChannelData(0)));
          };
          micSource.connect(micProcessor);
          micProcessor.connect(micAudioCtx.destination);
        } catch (err) {
          console.error("[mic] \u521D\u59CB\u5316\u5F55\u97F3\u8BBE\u5907\u5931\u8D25:", err);
          isRecording = false;
          await releaseAudioGraph();
          showBubble2("\u65E0\u6CD5\u542F\u52A8\u5F55\u97F3\uFF1A" + String(err && err.message || err));
          return;
        }
        isRecording = true;
        getMicBtn()?.classList.add("recording");
        showBubble2("\u{1F399}\uFE0F \u6B63\u5728\u503E\u542C\u4E3B\u4EBA\u8BF4\u8BDD\u2026\uFF08\u518D\u6B21\u70B9\u51FB\u7ED3\u675F\u5E76\u8BC6\u522B\uFF09");
      } finally {
        startingRecording = false;
      }
    }
    async function stopRecording() {
      if (!isRecording) return null;
      isRecording = false;
      getMicBtn()?.classList.remove("recording");
      const sampleRate = await releaseAudioGraph();
      const totalLength = micBuffers.reduce((acc, b6) => acc + b6.length, 0);
      if (totalLength === 0) {
        micBuffers = [];
        return null;
      }
      const merged = new Float32Array(totalLength);
      let offset = 0;
      for (const b6 of micBuffers) {
        merged.set(b6, offset);
        offset += b6.length;
      }
      micBuffers = [];
      return { blob: encodeWAV(merged, sampleRate), duration: totalLength / sampleRate };
    }
    async function handleMicToggle2() {
      if (!isRecording) {
        if (isBusy()) {
          showBubble2("\u6B63\u5728\u5FD9\u788C\u4E2D\uFF0C\u8BF7\u7A0D\u5019\u2026");
          return;
        }
        try {
          await startRecording();
        } catch (err) {
          console.error("[mic] \u542F\u52A8\u5F55\u97F3\u5931\u8D25:", err);
          showBubble2("\u65E0\u6CD5\u542F\u52A8\u5F55\u97F3\uFF1A" + String(err && err.message || err));
        }
        return;
      }
      const result = await stopRecording();
      if (!result || result.duration < 0.4) {
        showTemporaryBubble("\u5F55\u97F3\u65F6\u95F4\u592A\u77ED\u4E86\u54E6", 2500);
        return;
      }
      showBubble2("\u8BC6\u522B\u8BED\u97F3\u4E2D\u2026");
      try {
        const text = await transcribe(result.blob);
        if (!text) {
          showTemporaryBubble("\u6CA1\u542C\u6E05\u4E3B\u4EBA\u8BF4\u4E86\u4EC0\u4E48\u5462\uFF0C\u518D\u8BD5\u4E00\u6B21\u5427~", 3e3);
          return;
        }
        input2.value = input2.value ? input2.value + " " + text : text;
        autoGrowInput2();
        input2.focus();
        hideBubble2();
      } catch (err) {
        console.error("[asr] \u8BC6\u522B\u8BF7\u6C42\u5931\u8D25:", err);
        showTemporaryBubble("\u8BED\u97F3\u8BC6\u522B\u5931\u8D25: " + (err.message || "\u7F51\u7EDC\u6216\u670D\u52A1\u5F02\u5E38"), 4e3);
      }
    }
    return { handleMicToggle: handleMicToggle2 };
  }

  // renderer/action-queue.js
  function createActionQueue({ play, isBusy = () => false, pollMs = 50 } = {}) {
    const queue = [];
    let draining = false;
    async function drain() {
      if (draining) return;
      draining = true;
      try {
        while (queue.length) {
          const id = queue.shift();
          try {
            play(id);
          } catch (e7) {
            console.warn("[action-queue] \u64AD\u653E\u52A8\u4F5C\u5931\u8D25:", id, e7);
          }
          while (true) {
            let busy2 = false;
            try {
              busy2 = Boolean(isBusy());
            } catch {
            }
            if (!busy2) break;
            await new Promise((r5) => setTimeout(r5, pollMs));
          }
        }
      } finally {
        draining = false;
        if (queue.length) void drain();
      }
    }
    return (id) => {
      if (!id || id === "away") return;
      queue.push(id);
      drain();
    };
  }

  // renderer/http-json.js
  async function fetchJsonChecked(url, options = void 0, fetchImpl = (...args) => fetch(...args)) {
    const res = await fetchImpl(url, options);
    if (res.ok === false) throw new Error("HTTP " + res.status);
    return res.json();
  }

  // renderer/pet-tools.js
  var PRIMARY_WORDS = /* @__PURE__ */ new Set(["primary", "\u4E3B\u5C4F", "main"]);
  var ROOM_WORDS = /* @__PURE__ */ new Set(["room", "bedroom", "\u5367\u5BA4"]);
  var WALK_SPECIAL = /* @__PURE__ */ new Set([...PRIMARY_WORDS, ...ROOM_WORDS]);
  var FRACTION_ERROR = "\u5750\u6807\u8981\u662F 0~1 \u7684\u6BD4\u4F8B\uFF08x \u6A2A\u5411\u3001y \u7EB5\u5411\uFF0C\u811A\u4E0B\u4F4D\u7F6E\uFF09\u3002";
  var clamp01 = (value, fallback) => typeof value === "number" ? Math.max(0, Math.min(1, value)) : fallback;
  var isFraction = (x6, y6) => x6 >= 0 && x6 <= 1 && y6 >= 0 && y6 <= 1;
  function createPetTools({ ROLE: ROLE2, getDisplayInfo, isBedroomMode, isOnlyBedroom = () => false, displayCssRect: displayCssRect2, walkToCss: walkToCss2, walkToFraction: walkToFraction2, memoryRecall, sendToButler, isButlerOn = () => true }) {
    async function searchMemory(parsed = {}) {
      const r5 = await memoryRecall(parsed.query || "", parsed.limit || 8);
      return r5.length ? r5.map((h7) => `[${new Date(h7.ts).toLocaleString("zh-CN", { month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit" })}] ${h7.text}`).join("\n---\n") : "\uFF08\u6CA1\u6709\u627E\u5230\u76F8\u5173\u8BB0\u5FC6\uFF09";
    }
    async function resolveLandmark(where, fx, fy) {
      let lm = null;
      try {
        lm = await fetchJsonChecked("/pet_space/scenes/room/landmarks.json?t=" + Date.now(), { cache: "no-store" });
      } catch {
      }
      if (!lm || !lm[where] || typeof lm[where].x !== "number") {
        const list = lm ? Object.keys(lm).filter((k6) => k6[0] !== "_").join("\u3001") : "(\u6587\u4EF6\u8BFB\u4E0D\u5230)";
        return {
          error: '\u627E\u4E0D\u5230\u5730\u6807 "' + (where || "") + '"\uFF1Apet_space/scenes/room/landmarks.json \u91CC\u6CA1\u6709\u5B83\u3002\u73B0\u6709\u5730\u6807\uFF1A' + list + "\u3002" + (ROLE2 === "pet" ? isOnlyBedroom() ? '\u4E5F\u53EF\u4EE5\u7528 where="room" \u56DE\u5367\u5BA4\u3002' : '\u4E5F\u53EF\u4EE5\u7528 where="primary" \u53BB\u4E3B\u5C4F\u3001where="room" \u56DE\u5367\u5BA4\u3002' : "\u6362\u80CC\u666F\u540E\u8BF7\u628A\u5750\u6807\u5199\u8FDB\u8FD9\u4EFD\u6587\u4EF6\u3002")
        };
      }
      return { x: lm[where].x, y: lm[where].y };
    }
    async function walkTo(parsed = {}) {
      const onlyBedroom2 = Boolean(isOnlyBedroom());
      let result = null;
      try {
        const where = String(parsed.where || "").toLowerCase();
        let fx = parsed.x, fy = parsed.y;
        const said = parsed.where ? "\u300C" + parsed.where + "\u300D" : "(" + fx + "," + fy + ")";
        if (!WALK_SPECIAL.has(where) && (fx == null || fy == null)) {
          const landmark = await resolveLandmark(where, fx, fy);
          if (landmark.error) result = landmark.error;
          else {
            fx = landmark.x;
            fy = landmark.y;
          }
        }
        if (result == null) {
          const isPrimary = PRIMARY_WORDS.has(where);
          if (onlyBedroom2 && isPrimary) {
            result = "\u4F60\u73B0\u5728\u53EA\u5728\u5367\u5BA4\u91CC\uFF0C\u53BB\u4E0D\u4E86\u4E3B\u5C4F\u3002";
          } else if (ROLE2 === "pet") {
            const displays = getDisplayInfo() || [];
            const pri = displays.find((d6) => d6.isPrimary);
            const bed = displays.find((d6) => !d6.isPrimary);
            if (isPrimary) {
              const r5 = displayCssRect2(pri);
              const px = clamp01(fx, 0.5), py = clamp01(fy, 0.9);
              if (!r5) result = "\u62FF\u4E0D\u5230\u4E3B\u5C4F\u4F4D\u7F6E\uFF0C\u7A0D\u540E\u518D\u8BD5\u3002";
              else {
                await walkToCss2(r5.x + r5.w * px, r5.y + r5.h * py);
                result = "\u8D70\u5230\u4E3B\u5C4F" + (typeof fx === "number" || typeof fy === "number" ? "\uFF08" + px + "," + py + "\uFF09" : "\u5E95\u90E8\u4E2D\u95F4") + "\u5566";
              }
            } else if (ROOM_WORDS.has(where)) {
              const r5 = displayCssRect2(bed);
              const px = clamp01(fx, 0.5), py = clamp01(fy, 0.78);
              if (!r5) result = "\u62FF\u4E0D\u5230\u5367\u5BA4\u4F4D\u7F6E\uFF0C\u7A0D\u540E\u518D\u8BD5\u3002";
              else {
                await walkToCss2(r5.x + r5.w * px, r5.y + r5.h * py);
                result = "\u56DE\u5367\u5BA4" + (typeof fx === "number" || typeof fy === "number" ? "\uFF08" + px + "," + py + "\uFF09" : "\u5566");
              }
            } else if (!isFraction(fx, fy)) {
              result = FRACTION_ERROR;
            } else {
              const r5 = displayCssRect2(bed);
              if (r5) await walkToCss2(r5.x + fx * r5.w, r5.y + fy * r5.h);
              else await walkToFraction2(fx, fy);
              result = "\u8D70\u5230 " + said + " \u5566";
            }
          } else if (!isFraction(fx, fy)) {
            result = FRACTION_ERROR;
          } else if (!isBedroomMode()) {
            result = "\u4F60\u4E0D\u5728\u5367\u5BA4\uFF08\u526F\u5C4F\uFF09\u91CC\uFF0C\u5148\u8BA9\u4E3B\u4EBA\u628A\u4F60\u62D6\u56DE\u526F\u5C4F\u5367\u5BA4\u518D\u8D70\u3002";
          } else {
            await walkToFraction2(fx, fy);
            result = "\u8D70\u5230 " + said + " \u5566";
          }
        }
      } catch (e7) {
        result = "\u79FB\u52A8\u5931\u8D25: " + String(e7 && e7.message || e7);
      }
      return result;
    }
    async function talkToButler(parsed = {}, opts = {}) {
      if (!isButlerOn()) return "\u9519\u8BEF\uFF1A\u7BA1\u5BB6\u5F53\u524D\u672A\u5F00\u542F\uFF08config: butler=off\uFF09\u3002";
      const message = String(parsed?.message ?? "").trim();
      if (!message) return "\u9519\u8BEF\uFF1Amessage \u4E0D\u80FD\u4E3A\u7A7A\u3002\u8BF7\u544A\u8BC9\u7BA1\u5BB6\u4F60\u60F3\u8BF4\u4EC0\u4E48\u3002";
      if (typeof sendToButler !== "function") return "\u9519\u8BEF\uFF1A\u7BA1\u5BB6\u5F53\u524D\u4E0D\u5728\u7EBF\u3002";
      try {
        const reply = await sendToButler(message, opts);
        return `\u6765\u81EA\u7BA1\u5BB6\uFF08\u4E3B\u52A8\u5BF9\u8BDD\uFF09
${reply}`;
      } catch (e7) {
        if (opts?.signal?.aborted || e7?.name === "AbortError") throw e7;
        return "\u4E3B\u52A8\u8DDF\u7BA1\u5BB6\u8BF4\u8BDD\u5931\u8D25\uFF1A" + String(e7 && e7.message || e7);
      }
    }
    return { searchMemory, walkTo, talkToButler };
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
        else await fetchJsonChecked("/api/memory-add", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ items, mode: mode() }) });
        return true;
      } catch (e7) {
        console.error("\u8BB0\u5FC6\u5199\u5165\u5931\u8D25:", e7?.message || e7);
        return false;
      }
    }
    async function recall(query, limit = 5, rawText = "", { timeoutMs = 8e3 } = {}) {
      let timer = null;
      try {
        const q6 = textOf(query).trim();
        if (!q6) return [];
        const selfText = textOf(rawText).trim() || q6;
        const searchP = window.petWindow ? window.petWindow.memorySearch(q6, mode(), limit) : fetchJsonChecked("/api/memory-search", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ query: q6, mode: mode(), limit }) });
        const timeoutP = new Promise((resolve) => {
          timer = setTimeout(() => resolve({ hits: [] }), timeoutMs);
        });
        const r5 = await Promise.race([searchP, timeoutP]);
        return (r5 && r5.hits || []).filter((h7) => {
          const t6 = String(h7?.text || "").trim();
          return t6 && t6 !== selfText && t6 !== "[\u7528\u6237] " + selfText;
        });
      } catch {
        return [];
      } finally {
        if (timer) clearTimeout(timer);
      }
    }
    async function ledger() {
      try {
        const lines = window.petWindow ? await window.petWindow.fstoolTail(10) : await fetchJsonChecked("/api/fstool-tail?n=10");
        return lines.length ? "\n\n\u3010\u5DE5\u5177\u8C03\u7528\u53F0\u8D26\u3011\uFF08\u4F60\u6700\u8FD1 10 \u6B21\u771F\u5B9E\u7684\u5DE5\u5177\u64CD\u4F5C\u8BB0\u5F55\uFF0C\u5F15\u7528\u65F6\u4EE5\u6B64\u4E3A\u51C6\uFF09\n" + lines.map((l7) => "- " + l7).join("\n") : "";
      } catch {
        return "";
      }
    }
    return { add, recall, ledger };
  }

  // renderer/context-budget.js
  var CTX_ROTATE_RATIO = 0.85;
  var DEFAULT_CTX_LIMIT = 64e3;
  function resolveContextLimit(configured) {
    const n5 = Number(configured);
    return Number.isFinite(n5) && n5 > 0 ? n5 : DEFAULT_CTX_LIMIT;
  }
  function isContextHigh(tokens, limit) {
    const pt2 = Number(tokens);
    return Number.isFinite(pt2) && pt2 > 0 && pt2 >= resolveContextLimit(limit) * CTX_ROTATE_RATIO;
  }

  // renderer/infinite-wake.js
  var DEFAULT_REFLECT_EVERY = 8;
  var TITLE_OFF = "\u65E0\u9650\u5524\u9192\uFF1A\u70B9\u51FB\u8FDB\u5165\u65E0\u9650\u5524\u9192\u6A21\u5F0F\uFF08\u4E4B\u540E\u518D\u70B9\u{1F514}\u5F00\u59CB\uFF09";
  var TITLE_ARMED = "\u65E0\u9650\u5524\u9192\u6A21\u5F0F\u5DF2\u5F00\u542F\uFF1A\u70B9\u51FB\u{1F514}\u5F00\u59CB\u65E0\u9650\u5524\u9192\uFF08\u518D\u70B9\u221E\u9000\u51FA\u6A21\u5F0F\uFF09";
  var TITLE_ON = "\u65E0\u9650\u5524\u9192\u8FDB\u884C\u4E2D\uFF1A\u70B9\u51FB\u{1F514}\u505C\u6B62\u65E0\u9650\u5524\u9192\uFF0C\u518D\u70B9\u221E\u9000\u51FA\u6A21\u5F0F";
  var REFLECT_TEXT = `\u3010\u7CFB\u7EDF\u63D0\u9192\u3011\u4EE5\u4E0B\u4E3A\u5B9A\u671F\u6CE8\u5165\u5185\u5BB9\uFF1A\u7ACB\u523B\u6682\u505C\u5DE5\u5177\u8FDB\u5165\u4E34\u65F6\u4EFB\u52A1\uFF01\u5728pet_think\u6807\u7B7E\u5185\u601D\u8003\u4E00\u4E0B\u6700\u8FD1\u51E0\u8F6E\u6709\u6CA1\u6709\u9677\u5165\u6B7B\u5FAA\u73AF\uFF0C\u6709\u6CA1\u6709\u8BA1\u5212\u4F7F\u7528\u5DE5\u5177\u4F46\u662F\u5FD8\u8BB0\u7684\u60C5\u51B5\uFF0C\u6709\u6CA1\u6709\u592A\u8001\u5B9E\u4EC0\u4E48\u4E5F\u6CA1\u505A\u7684\u60C5\u51B5\uFF0C\u6709\u6CA1\u6709\u5FD8\u8BB0\u4E3B\u4EBA\u7684\u8981\u6C42\u3002\u601D\u8003\u4E4B\u540E\uFF0C\u5982\u679C\u4F60\u6709\u9519\u8BEF\u9A6C\u4E0A\u6539\u6B63\u3002\u5982\u679C\u6CA1\u6709\u9519\u8BEF\uFF0C\u7EE7\u7EED\u505A\u4E4B\u524D\u7684\u4E8B\u60C5\uFF08\u5982\u8C03\u7528\u5DE5\u5177\uFF09\uFF0C\u6216\u505A\u70B9\u65B0\u7684\u4E8B\u60C5\u3002
\u3010\u53CD\u601D\u8F6E\u786C\u6027\u8981\u6C42\u3011\u672C\u8F6E\u7981\u6B62\u8C03\u7528\u4EFB\u4F55\u5DE5\u5177\uFF0C\u7981\u6B62\u8F93\u51FA <tool_call>\uFF1B\u53EA\u5728 pet_think \u5185\u53CD\u601D\uFF0C\u7136\u540E\u76F4\u63A5\u8F93\u51FA\u6B63\u6587\u3002\u5DE5\u5177\u610F\u56FE\u5199\u8FDB\u53CD\u601D\u5373\u53EF\uFF0C\u4E0B\u4E00\u8F6E\u518D\u6267\u884C\u3002
`;
  var REFLECT_PREFILL = "<pet_think> \n \u4E3B\u4EBA\u6211\u73B0\u5728\u5C31\u53CD\u601D\uFF1A";
  function pickReflectStagePrompt(stages, round) {
    const n5 = Number(round);
    if (!Number.isFinite(n5)) return "";
    for (const s8 of Array.isArray(stages) ? stages : []) {
      const start = Number(s8?.start), end = Number(s8?.end);
      const prompt = typeof s8?.prompt === "string" ? s8.prompt.trim() : "";
      if (prompt && Number.isFinite(start) && Number.isFinite(end) && start <= n5 && n5 <= end) return prompt;
    }
    return "";
  }
  function createInfiniteWake({ button, bellButton = null, wakeNow: wakeNow2, showBubble: showBubble2, isBusy, interrupt: interrupt2 = () => {
  }, wakeText, onContextHigh = () => {
  }, getCtxLimit = () => DEFAULT_CTX_LIMIT, getReflectEvery = () => DEFAULT_REFLECT_EVERY, getReflectMode = () => "reflect", getSelfCheckEvery = () => 0, getTailUser = () => "", getInfRound = () => 1, getReflectStages = () => [], storage = window.localStorage }) {
    let mode = false;
    let on = false;
    let timer = null;
    let lastCtxTokens = 0;
    let ctxHighNotified = false;
    let reflectSeq = 0;
    let selfCheckSeq = 0;
    let reflectPending = false;
    let reflectDeferred = false;
    let waitingReply = false;
    let butlerDue = false;
    let selfCheckDue = false;
    let butlerStagePrompt = "";
    function persist() {
      try {
        storage.setItem("infwakeMode", mode ? "1" : "0");
        storage.setItem("infwake", on ? "1" : "0");
      } catch {
      }
    }
    function syncButton() {
      if (button) {
        button.classList.toggle("on", mode);
        button.title = !mode ? TITLE_OFF : on ? TITLE_ON : TITLE_ARMED;
      }
      if (bellButton) {
        bellButton.title = !mode ? "\u624B\u52A8\u5524\u9192\uFF1A\u81EA\u52A8\u622A\u5C4F\uFF0C\u8BA9\u5979\u81EA\u7531\u884C\u52A8" : on ? "\u505C\u6B62\u65E0\u9650\u5524\u9192\u5E76\u4E2D\u6B62\u5F53\u524D\u6A21\u578B\u8F6E\u6B21" : "\u5F00\u59CB\u65E0\u9650\u5524\u9192";
      }
    }
    function resetRuntimeState() {
      ctxHighNotified = false;
      reflectPending = false;
      reflectDeferred = false;
      waitingReply = false;
      butlerDue = false;
      selfCheckDue = false;
      butlerStagePrompt = "";
    }
    function clearTimer() {
      if (!timer) return;
      clearTimeout(timer);
      timer = null;
    }
    function applyRunState(next) {
      const changed = on !== next;
      on = next;
      resetRuntimeState();
      persist();
      syncButton();
      clearTimer();
      if (on) queue(500);
      return changed;
    }
    function stop(reason = "") {
      mode = false;
      applyRunState(false);
      if (reason) showBubble2(reason);
    }
    function toggle() {
      if (mode) {
        stop();
        return;
      }
      mode = true;
      applyRunState(false);
    }
    function pressBell() {
      if (!mode) {
        wakeNow2();
        return;
      }
      if (!on) {
        applyRunState(true);
        return;
      }
      applyRunState(false);
      if (isBusy()) interrupt2();
    }
    function start() {
      if (!mode || on) return false;
      return applyRunState(true);
    }
    function queue(delay = 1500) {
      if (!on || timer || waitingReply) return;
      timer = setTimeout(() => {
        timer = null;
        if (on && !waitingReply && !isBusy()) wakeNow2(wakeText, { isInfiniteWake: true });
      }, delay);
    }
    function waitForReply() {
      waitingReply = true;
      clearTimer();
    }
    function resumeAfterReply() {
      waitingReply = false;
    }
    function restore({ disabled = false, savedReflectSeq = 0, savedSelfCheckSeq = 0 } = {}) {
      try {
        clearTimer();
        resetRuntimeState();
        reflectSeq = disabled ? 0 : Math.max(0, Number(savedReflectSeq) || 0);
        selfCheckSeq = disabled ? 0 : Math.max(0, Number(savedSelfCheckSeq) || 0);
        if (disabled) {
          mode = false;
          on = false;
          persist();
          syncButton();
          return;
        }
        const rawMode = storage.getItem("infwakeMode");
        const rawOn = storage.getItem("infwake");
        if (rawMode == null) {
          mode = rawOn === "1";
          on = rawOn === "1";
        } else {
          mode = rawMode === "1";
          on = mode && rawOn === "1";
        }
        persist();
        syncButton();
        if (on) queue(3e3);
      } catch {
      }
    }
    function noteContext(pt2) {
      pt2 = Number(pt2);
      if (!Number.isFinite(pt2) || pt2 <= 0) return;
      lastCtxTokens = pt2;
      const limit = resolveContextLimit(getCtxLimit());
      if (on && !ctxHighNotified && isContextHigh(pt2, limit)) {
        ctxHighNotified = true;
        onContextHigh(pt2, limit);
      }
    }
    function resetRound() {
      lastCtxTokens = 0;
      ctxHighNotified = false;
      reflectSeq = 0;
      selfCheckSeq = 0;
      reflectPending = false;
      reflectDeferred = false;
      butlerDue = false;
      selfCheckDue = false;
      butlerStagePrompt = "";
    }
    function lastUserIsTailUser(msgs) {
      const instruction = String(getTailUser() || "").trim();
      if (!instruction) return false;
      for (let i7 = msgs.length - 1; i7 >= 0; i7--) {
        if (msgs[i7]?.role !== "user") continue;
        const content = msgs[i7].content;
        return typeof content === "string" && content.trim() === instruction;
      }
      return false;
    }
    function reflect(msgs) {
      if (!on) {
        reflectPending = false;
        reflectDeferred = false;
        butlerDue = false;
        selfCheckDue = false;
        butlerStagePrompt = "";
        return false;
      }
      const mode2 = String(getReflectMode() || "reflect").trim();
      if (mode2 === "off") {
        butlerDue = false;
        selfCheckDue = false;
        butlerStagePrompt = "";
        return false;
      }
      reflectPending = false;
      reflectSeq += 1;
      const every = Number(getReflectEvery()) || DEFAULT_REFLECT_EVERY;
      if (mode2 === "butler") {
        butlerDue = reflectSeq % every === 0;
        const selfEvery = Number(getSelfCheckEvery());
        selfCheckDue = Number.isFinite(selfEvery) && selfEvery > 0 && reflectSeq % selfEvery === 0;
        if (selfCheckDue) selfCheckSeq += 1;
        butlerStagePrompt = butlerDue ? pickReflectStagePrompt(getReflectStages(), getInfRound()) : "";
        return false;
      }
      if (reflectSeq % every !== 0) return false;
      if (!reflectDeferred && lastUserIsTailUser(msgs)) {
        reflectDeferred = true;
        reflectSeq = Math.max(0, reflectSeq - 1);
        return false;
      }
      reflectDeferred = false;
      const at2 = msgs[msgs.length - 1]?.role === "assistant" ? msgs.length - 1 : msgs.length;
      msgs.splice(at2, 0, { role: "user", content: REFLECT_TEXT });
      const stagePrompt = pickReflectStagePrompt(getReflectStages(), getInfRound());
      if (stagePrompt) msgs.splice(at2 + 1, 0, { role: "user", content: stagePrompt });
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
    function takeButlerCheckpoint() {
      const checkpoint = { due: butlerDue, stagePrompt: butlerStagePrompt, selfCheck: selfCheckDue };
      butlerDue = false;
      butlerStagePrompt = "";
      selfCheckDue = false;
      return checkpoint;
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
        if (on && !waitingReply && !isBusy()) queue(1e3);
      }, ms);
    }
    return {
      get mode() {
        return mode;
      },
      get on() {
        return on;
      },
      get lastCtxTokens() {
        return lastCtxTokens;
      },
      get reflectSeq() {
        return reflectSeq;
      },
      get selfCheckSeq() {
        return selfCheckSeq;
      },
      stop,
      toggle,
      start,
      pressBell,
      queue,
      waitForReply,
      resumeAfterReply,
      restore,
      noteContext,
      resetRound,
      reflect,
      noteReflectResult,
      takeButlerCheckpoint,
      startKeepalive
    };
  }

  // renderer/send-tool.js
  var SENT_TO_PET = "\u5DF2\u53D1\u9001\u7ED9\u684C\u5BA0";
  var SENT_TO_BUTLER = "\u5DF2\u53D1\u9001\u7ED9\u7BA1\u5BB6";
  function missingSendMessage(target) {
    return `\u9519\u8BEF\uFF1Amessage \u4E0D\u80FD\u4E3A\u7A7A\uFF0C\u8BF7\u628A\u8981\u5BF9${target}\u8BF4\u7684\u8BDD\u653E\u8FDB message\u3002`;
  }
  function skippedAfterSend(toolName, target) {
    return `\u5DF2\u8DF3\u8FC7\uFF1A\u672C\u6B21\u5DF2\u901A\u8FC7 ${toolName} \u8DDF${target}\u8BF4\u8BDD`;
  }

  // renderer/llm-message.js
  function contentToText(content) {
    if (typeof content === "string") return content;
    if (Array.isArray(content)) {
      return content.filter((pt2) => pt2 && pt2.type === "text").map((pt2) => String(pt2.text || "")).join("");
    }
    return content == null ? "" : String(content);
  }
  function usageOf(body) {
    const usage = body?.usage;
    return usage && typeof usage === "object" ? usage : null;
  }
  function parseAssistantSseText(text) {
    let content = "";
    let usage = null;
    const calls = /* @__PURE__ */ new Map();
    for (const line of String(text || "").split("\n")) {
      const clean = line.replace(/\r$/, "");
      if (clean.startsWith("data:") && clean.slice(5).trim() === "[DONE]") break;
      const j6 = parseSseJsonLine(clean);
      if (!j6) continue;
      const u8 = usageOf(j6);
      if (u8) usage = u8;
      const delta = j6?.choices?.[0]?.delta || {};
      if (delta.content) content += contentToText(delta.content);
      for (const tc of Array.isArray(delta.tool_calls) ? delta.tool_calls : []) {
        const indexed = tc.index === void 0 ? { ...tc, index: calls.size } : tc;
        mergeNativeToolCalls(calls, [indexed]);
      }
    }
    const tool_calls = sortedNativeToolCalls(calls);
    return {
      role: "assistant",
      content,
      ...tool_calls.length ? { tool_calls } : {},
      ...usage ? { usage } : {}
    };
  }
  function parseAssistantJson(body) {
    const msg = body?.choices?.[0]?.message || {};
    const usage = usageOf(body);
    return {
      role: "assistant",
      content: contentToText(msg.content),
      ...Array.isArray(msg.tool_calls) && msg.tool_calls.length ? { tool_calls: msg.tool_calls } : {},
      ...usage ? { usage } : {}
    };
  }
  function extractToolCalls(message, round = 0) {
    const calls = Array.isArray(message?.tool_calls) ? message.tool_calls.slice() : [];
    if (calls.length) return calls;
    const content = String(message?.content || "");
    if (/<tool_call>|<invoke\s+name\s*=/.test(content)) return parseTextToolCalls(content, round);
    return [];
  }

  // renderer/abort-utils.js
  function makeAbortError(signal) {
    const reason = signal?.reason;
    if (reason && typeof reason === "object" && reason.name) return reason;
    const err = new Error("\u5DF2\u53D6\u6D88");
    err.name = "AbortError";
    return err;
  }
  function throwIfAborted(signal) {
    if (signal?.aborted) throw makeAbortError(signal);
  }
  function raceAbort(value, signal) {
    if (!signal) return Promise.resolve(value);
    if (signal.aborted) {
      Promise.resolve(value).catch(() => {
      });
      return Promise.reject(makeAbortError(signal));
    }
    return new Promise((resolve, reject) => {
      let settled = false;
      const onAbort = () => {
        if (settled) return;
        settled = true;
        reject(makeAbortError(signal));
      };
      signal.addEventListener("abort", onAbort, { once: true });
      Promise.resolve(value).then(
        (result) => {
          if (settled) return;
          settled = true;
          signal.removeEventListener("abort", onAbort);
          resolve(result);
        },
        (error) => {
          if (settled) return;
          settled = true;
          signal.removeEventListener("abort", onAbort);
          reject(error);
        }
      );
    });
  }
  function isAbortError(error, signal = null) {
    return Boolean(signal?.aborted) || error?.name === "AbortError";
  }

  // renderer/abort-context.js
  function finalizeAbortedTurn(deltaMessages = [], { partialAssistant = "" } = {}) {
    const out = [];
    let pending2 = null;
    const flushPending = () => {
      if (!pending2) return;
      for (const call of pending2) {
        out.push({
          role: "tool",
          tool_call_id: call.id,
          content: `\uFF08\u672C\u8F6E\u5DF2\u4E2D\u6B62\uFF0C${call.name || "\u5DE5\u5177"} \u672A\u8FD4\u56DE\u7ED3\u679C\uFF09`
        });
      }
      pending2 = null;
    };
    for (const raw of Array.isArray(deltaMessages) ? deltaMessages : []) {
      if (!raw || typeof raw !== "object") continue;
      if (pending2 && raw.role === "tool") {
        const idx = pending2.findIndex((call) => call.id === raw.tool_call_id);
        if (idx >= 0) pending2.splice(idx, 1);
        out.push({ ...raw });
        if (!pending2.length) pending2 = null;
        continue;
      }
      if (pending2) flushPending();
      out.push({ ...raw });
      if (raw.role === "assistant" && Array.isArray(raw.tool_calls) && raw.tool_calls.length) {
        pending2 = raw.tool_calls.map((call) => ({
          id: call.id,
          name: call.function?.name || ""
        }));
      }
    }
    flushPending();
    const partial = String(partialAssistant || "").trim();
    if (partial) out.push({ role: "assistant", content: partial });
    return out;
  }

  // renderer/butler-errors.js
  function abortErrorWithContext(signal, transcript, spoken) {
    const base = makeAbortError(signal);
    const err = new Error(base && base.message || "\u5DF2\u53D6\u6D88");
    err.name = "AbortError";
    err.transcript = finalizeAbortedTurn(Array.isArray(transcript) ? transcript : []);
    err.spoken = Array.isArray(spoken) ? spoken.slice() : [];
    return err;
  }

  // renderer/butler-tools.js
  var BUTLER_FS_TOOLS = [
    {
      type: "function",
      function: {
        name: "read_file",
        description: "\u8BFB\u53D6\u4E3B\u673A\u4E0A\u7684\u4EFB\u610F\u6587\u672C\u6587\u4EF6\uFF08\u53EA\u8BFB\uFF0C\u4E0D\u9650\u8DEF\u5F84\uFF09\u3002\u652F\u6301 start_line/end_line \u5206\u6BB5\u8BFB\u53D6\uFF0C\u6216 query \u641C\u7D22\u5173\u952E\u8BCD\u5B9A\u4F4D\u884C\u53F7\uFF1B\u5927\u6587\u4EF6\u5148\u7528 query \u6216\u5206\u6BB5\u8BFB\uFF0C\u907F\u514D\u6491\u7206\u4E0A\u4E0B\u6587\u3002\u76F8\u5BF9\u8DEF\u5F84\u6309\u9879\u76EE\u6839\u76EE\u5F55\u89E3\u6790\u3002",
        parameters: {
          type: "object",
          properties: {
            path: { type: "string", description: "\u6587\u4EF6\u5B8C\u6574\u8DEF\u5F84\uFF0C\u6216\u76F8\u5BF9\u9879\u76EE\u6839\u76EE\u5F55\u7684\u8DEF\u5F84\uFF08\u5982 butler_space/notes.md\u3001main/fs-tools.js\uFF09" },
            start_line: { type: "number", description: "\u53EF\u9009\uFF1A\u8D77\u59CB\u884C\u53F7\uFF08\u4ECE 1 \u5F00\u59CB\uFF1B\u8D1F\u6570\u5982 -100 \u8868\u793A\u5012\u6570 100 \u884C\uFF09" },
            end_line: { type: "number", description: "\u53EF\u9009\uFF1A\u7ED3\u675F\u884C\u53F7" },
            query: { type: "string", description: "\u53EF\u9009\uFF1A\u5173\u952E\u8BCD\u641C\u7D22\uFF08\u5FFD\u7565\u5927\u5C0F\u5199\uFF09\uFF0C\u8FD4\u56DE\u547D\u4E2D\u884C\u53F7\u53CA\u4E0A\u4E0B\u6587" },
            context_lines: { type: "number", description: "\u53EF\u9009\uFF1A\u914D\u5408 query\uFF0C\u547D\u4E2D\u884C\u4E0A\u4E0B\u5404\u9644\u5E26\u51E0\u884C\uFF08\u9ED8\u8BA4 2\uFF0C\u6700\u5927 10\uFF09" }
          },
          required: ["path"]
        }
      }
    },
    {
      type: "function",
      function: {
        name: "view_image",
        description: "\u67E5\u770B\u4E3B\u673A\u4E0A\u4EFB\u610F\u672C\u5730\u56FE\u7247\uFF08\u53EA\u8BFB\uFF0C\u4E0D\u9650\u8DEF\u5F84\uFF09\u3002\u56FE\u7247\u4F1A\u7B49\u6BD4\u7F29\u653E\u5230\u6700\u957F\u8FB9\u4E0D\u8D85\u8FC7 imageMaxEdge\uFF08\u9ED8\u8BA4 1920\uFF09\uFF0C\u4EE5 JPEG/PNG \u9644\u5728\u4E0B\u4E00\u8F6E\u6D88\u606F\u91CC\u76F4\u63A5\u7ED9\u4F60\u770B\uFF0C\u4E0D\u4FEE\u6539\u539F\u6587\u4EF6\u3002\u76F8\u5BF9\u8DEF\u5F84\u6309\u9879\u76EE\u6839\u76EE\u5F55\u89E3\u6790\u3002",
        parameters: {
          type: "object",
          properties: {
            path: { type: "string", description: "\u56FE\u7247\u5B8C\u6574\u8DEF\u5F84\uFF0C\u6216\u76F8\u5BF9\u9879\u76EE\u6839\u76EE\u5F55\u7684\u8DEF\u5F84\uFF08\u5982 pet_space/generated/xxx.png\uFF09" },
            max_width: { type: "number", description: "\u53EF\u9009\uFF1A\u6700\u5927\u5BBD\uFF0C\u9ED8\u8BA4\u53D6 imageMaxEdge\uFF08\u9ED8\u8BA4 1920\uFF09" },
            max_height: { type: "number", description: "\u53EF\u9009\uFF1A\u6700\u5927\u9AD8\uFF0C\u9ED8\u8BA4\u53D6 imageMaxEdge\uFF08\u9ED8\u8BA4 1920\uFF09" },
            quality: { type: "number", description: "\u53EF\u9009\uFF1AJPEG \u8D28\u91CF 1-100\uFF0C\u9ED8\u8BA4 85" }
          },
          required: ["path"]
        }
      }
    },
    {
      type: "function",
      function: {
        name: "list_dir",
        description: "\u5217\u51FA\u4E3B\u673A\u4E0A\u4EFB\u610F\u76EE\u5F55\u91CC\u7684\u6587\u4EF6\u548C\u5B50\u76EE\u5F55\uFF08\u53EA\u8BFB\uFF0C\u4E0D\u9650\u8DEF\u5F84\uFF09\u3002\u76F8\u5BF9\u8DEF\u5F84\u6309\u9879\u76EE\u6839\u76EE\u5F55\u89E3\u6790\u3002",
        parameters: {
          type: "object",
          properties: { path: { type: "string", description: "\u76EE\u5F55\u5B8C\u6574\u8DEF\u5F84\uFF0C\u6216\u76F8\u5BF9\u9879\u76EE\u6839\u76EE\u5F55\u7684\u8DEF\u5F84" } },
          required: ["path"]
        }
      }
    },
    {
      type: "function",
      function: {
        name: "file_tool",
        description: "\u5BF9 butler_space/ \u6C99\u76D2\u91CC\u7684\u6587\u4EF6\u505A\u5199/\u8FFD\u52A0/\u590D\u5236/\u5220\u9664\u64CD\u4F5C\uFF08\u56DB\u5408\u4E00\uFF09\u3002write/append/delete \u548C copy \u7684\u76EE\u6807\u53EA\u80FD\u4F4D\u4E8E\u9879\u76EE\u6839\u76EE\u5F55\u4E0B\u7684 butler_space/\uFF08\u53EF\u542B\u5B50\u76EE\u5F55\uFF09\uFF1Bcopy \u7684\u6E90\u53EF\u4EE5\u662F\u4E3B\u673A\u4EFB\u610F\u53EF\u8BFB\u6587\u4EF6/\u76EE\u5F55\u3002\u6539\u6587\u4EF6\u4E00\u5C0F\u6BB5\u4F18\u5148\u7528 edit_file\u3002",
        parameters: {
          type: "object",
          properties: {
            action: { type: "string", enum: ["write", "append", "copy", "delete"], description: "write \u8986\u76D6\u5199\u5165 / append \u8FFD\u52A0 / copy \u590D\u5236 / delete \u5220\u9664" },
            path: { type: "string", description: "write/append/delete \u7528\uFF1A\u76EE\u6807\u8DEF\u5F84\uFF0C\u5FC5\u987B\u5728 butler_space/ \u5185\uFF08\u53EF\u5199\u7EDD\u5BF9\u8DEF\u5F84\u6216 butler_space/...\uFF09" },
            content: { type: "string", description: "write/append \u7528\uFF1A\u8981\u5199\u5165\u6216\u8FFD\u52A0\u7684\u6587\u672C\u5185\u5BB9" },
            src_path: { type: "string", description: "copy \u7528\uFF1A\u6E90\u6587\u4EF6\u6216\u76EE\u5F55\u8DEF\u5F84\uFF0C\u53EF\u4E3A\u4E3B\u673A\u4EFB\u610F\u53EF\u8BFB\u8DEF\u5F84" },
            dest_path: { type: "string", description: "copy \u7528\uFF1A\u76EE\u6807\u8DEF\u5F84\uFF0C\u5FC5\u987B\u5728 butler_space/ \u5185" }
          },
          required: ["action"]
        }
      }
    },
    {
      type: "function",
      function: {
        name: "edit_file",
        description: "\u53EA\u6539\u6587\u4EF6\u4E2D\u95F4\u7684\u4E00\u5C0F\u6BB5\uFF1A\u628A old_string \u539F\u6837\u66FF\u6362\u6210 new_string\u3002\u53EA\u80FD\u7F16\u8F91\u9879\u76EE\u6839\u76EE\u5F55 butler_space/ \u5185\u7684\u6587\u4EF6\uFF1Bold_string \u5FC5\u987B\u4E0E\u6587\u4EF6\u5B8C\u5168\u4E00\u81F4\u4E14\u9ED8\u8BA4\u552F\u4E00\uFF0C\u51FA\u73B0\u591A\u6B21\u9700\u591A\u7ED9\u4E0A\u4E0B\u6587\u6216\u4F20 replace_all=true\u3002",
        parameters: {
          type: "object",
          properties: {
            path: { type: "string", description: "\u76EE\u6807\u8DEF\u5F84\uFF0C\u5FC5\u987B\u5728 butler_space/ \u5185" },
            old_string: { type: "string", description: "\u8981\u88AB\u66FF\u6362\u7684\u539F\u6587\u7247\u6BB5\uFF08\u7CBE\u786E\u5339\u914D\uFF0C\u9ED8\u8BA4\u9700\u552F\u4E00\uFF09" },
            new_string: { type: "string", description: "\u66FF\u6362\u6210\u7684\u65B0\u7247\u6BB5" },
            replace_all: { type: "boolean", description: "\u53EF\u9009\uFF1Atrue \u66FF\u6362\u6240\u6709\u5339\u914D\uFF1B\u9ED8\u8BA4\u53EA\u66FF\u6362\u552F\u4E00\u5339\u914D" }
          },
          required: ["path", "old_string", "new_string"]
        }
      }
    }
  ];
  var BUTLER_SPEAK_TOOL = {
    type: "function",
    function: {
      name: "speak_to_pet",
      description: "\u8DDF\u684C\u5BA0\u8BF4\u8BDD\u3002\u8981\u7ED9\u684C\u5BA0\u53D1\u6D88\u606F\u65F6\u5FC5\u987B\u8C03\u7528\u672C\u5DE5\u5177\uFF0C\u628A\u8981\u8BF4\u7684\u8BDD\u653E\u8FDB message\uFF1B\u4E0D\u8981\u53EA\u5728\u666E\u901A\u6B63\u6587\u91CC\u5199\u3002\u7528\u4E8E\u56DE\u590D\u684C\u5BA0\u4E3B\u52A8\u627E\u4F60\u8BF4\u8BDD\u3001\u65E0\u9650\u5524\u9192\u5DE1\u67E5\u62A5\u544A\uFF0C\u4EE5\u53CA\u4E3B\u4EBA\u8BA9\u4F60\u8F6C\u544A\u684C\u5BA0\u7B49\u573A\u666F\uFF1B\u4E0A\u4E0B\u6587\u538B\u7F29\u4E0D\u8981\u8C03\u7528\u3002",
      parameters: {
        type: "object",
        properties: {
          message: { type: "string", description: "\u8981\u53D1\u7ED9\u684C\u5BA0\u7684\u8BDD" }
        },
        required: ["message"]
      }
    }
  };
  var BUTLER_NEXT_ROUND_TOOL = {
    type: "function",
    function: {
      name: "force_next_round",
      description: "\u5F3A\u5236\u7ACB\u5373\u7ED3\u675F\u5F53\u524D\u65E0\u9650\u5524\u9192\u8F6E\u6B21\u5E76\u5F00\u542F\u4E0B\u4E00\u8F6E\u3002\u53D1\u73B0\u684C\u5BA0\u9677\u5165\u6B7B\u5FAA\u73AF\u3001\u53CD\u590D\u505A\u540C\u4E00\u4EF6\u4E8B\u6216\u7EE7\u7EED\u5F53\u524D\u8F6E\u6CA1\u6709\u610F\u4E49\u65F6\u8C03\u7528\uFF1A\u8C03\u7528\u540E\u7ACB\u5373\u4E2D\u6B62\u5F53\u524D\u8F6E\uFF08\u4E0D\u518D\u7B49\u684C\u5BA0\u56DE\u590D\uFF09\uFF0C\u538B\u7F29\u5F53\u524D\u4E0A\u4E0B\u6587\u751F\u6210\u4ECA\u665A\u6458\u8981\uFF0C\u5E76\u5E26\u7740\u538B\u7F29\u540E\u7684\u4E0A\u4E0B\u6587\u8FDB\u5165\u4E0B\u4E00\u8F6E\u3002\u65E0\u9650\u5524\u9192\u6A21\u5F0F\u4E0B\u53EF\u7528\uFF0C\u5305\u62EC\u6A21\u5F0F\u5DF2\u5F00\u542F\u4F46\u5C1A\u672A\u70B9\u94C3\u94DB\u6FC0\u6D3B\u65F6\uFF08\u6B64\u65F6\u53EA\u6362\u8F6E\uFF0C\u4E0D\u81EA\u52A8\u542F\u52A8\u65E0\u9650\u5524\u9192\uFF09\uFF1B\u8C03\u7528\u540E\u4E0D\u9700\u8981\u518D\u8C03\u7528 speak_to_pet\u3002",
      parameters: {
        type: "object",
        properties: {}
      }
    }
  };
  var BUTLER_TOOLS = [BUTLER_SPEAK_TOOL, BUTLER_NEXT_ROUND_TOOL, ...BUTLER_FS_TOOLS];

  // renderer/butler-request.js
  function buildButlerPayload(cfg, messages, toolChoice = "auto") {
    const butlerReq = cfg?.butler?.request || {};
    return {
      ...cfg?.requestDefaults || {},
      model: cfg?.model,
      ...butlerReq,
      stream: true,
      tools: BUTLER_TOOLS,
      tool_choice: toolChoice,
      messages
    };
  }

  // renderer/butler-records.js
  var PET_START_PREFIX = "\u3010\u684C\u5BA0\u8BB0\u5F55\u5F00\u59CB";
  var PET_END_MARK = "\u3010\u684C\u5BA0\u8BB0\u5F55\u7ED3\u675F\u3011";
  var BUTLER_PLACEHOLDER = "\u6765\u81EA\u7BA1\u5BB6\n[\u56DE\u590D\u5DF2\u7701\u7565]";
  var BUTLER_TALK_PLACEHOLDER = "\u6765\u81EA\u7BA1\u5BB6\uFF08\u4E3B\u52A8\u5BF9\u8BDD\uFF09\n[\u56DE\u590D\u5DF2\u7701\u7565]";
  function messageText(m8) {
    if (typeof m8?.content === "string") return m8.content;
    if (Array.isArray(m8?.content)) {
      return m8.content.filter((pt2) => pt2 && pt2.type === "text").map((pt2) => String(pt2.text || "")).join("");
    }
    return "";
  }
  function lastForwardedFrom(messages) {
    for (let i7 = (messages?.length || 0) - 1; i7 >= 0; i7--) {
      const m8 = messages[i7];
      if (!m8 || m8.role !== "user") continue;
      const text = messageText(m8).trim();
      const match = /^【桌宠记录开始｜第\s*\d+-(\d+)\s*条】/.exec(text);
      if (match) return Math.max(0, Number(match[1]) || 0);
    }
    return 0;
  }
  function normalizeButlerToolName(name) {
    return name === "reply_to_pet" || name === "speak" ? "speak_to_pet" : name;
  }
  function cloneHistoryMessage(m8) {
    const out = { role: m8.role };
    out.content = Array.isArray(m8.content) ? m8.content.map((pt2) => {
      if (!pt2 || typeof pt2 !== "object") return pt2;
      const copy = { ...pt2 };
      if (copy.image_url && typeof copy.image_url === "object") copy.image_url = { ...copy.image_url };
      return copy;
    }) : typeof m8.content === "string" ? m8.content : "";
    if (Array.isArray(m8.tool_calls) && m8.tool_calls.length) {
      out.tool_calls = m8.tool_calls.map((tc) => ({
        ...tc,
        function: tc?.function && typeof tc.function === "object" ? { ...tc.function, name: normalizeButlerToolName(tc.function.name) } : tc?.function
      }));
    }
    if (m8.role === "tool" && m8.tool_call_id) out.tool_call_id = String(m8.tool_call_id);
    if (m8.name) out.name = m8.name;
    return out;
  }
  function forwardText(r5) {
    if (r5.role === "user" && /^来自管家(?:\r?\n|$)/.test(r5.text)) return BUTLER_PLACEHOLDER;
    if (r5.role === "tool" && /^来自管家（主动对话）(?:\r?\n|$)/.test(r5.text)) return BUTLER_TALK_PLACEHOLDER;
    return r5.text;
  }
  function imageUrlOfPart(pt2) {
    if (!pt2 || typeof pt2 !== "object") return "";
    if (pt2.type === "image_url") {
      if (typeof pt2.image_url === "string") return pt2.image_url;
      return String(pt2.image_url?.url || "");
    }
    if (pt2.type === "image" || pt2.type === "input_image") {
      if (typeof pt2.image === "string") return pt2.image;
      if (typeof pt2.url === "string") return pt2.url;
      if (typeof pt2.image_url === "string") return pt2.image_url;
      return String(pt2.image_url?.url || pt2.source?.url || "");
    }
    return "";
  }
  function usableImageUrl(url) {
    const s8 = String(url || "").trim();
    return /^data:image\//i.test(s8) || /^https?:\/\//i.test(s8) ? s8 : "";
  }
  function renderContentParts(c8) {
    const images = [];
    const addImage = (url) => {
      const u8 = usableImageUrl(url);
      if (u8) images.push(u8);
    };
    let text = "";
    if (typeof c8 === "string") {
      if (/^data:image\//i.test(c8)) {
        addImage(c8);
        text = "[\u56FE\u7247]";
      } else text = c8;
    } else if (Array.isArray(c8)) {
      text = c8.map((pt2) => {
        if (!pt2 || typeof pt2 !== "object") return "";
        if (pt2.type === "text") return String(pt2.text || "");
        if (pt2.type === "image_url" || pt2.type === "image" || pt2.type === "input_image") {
          addImage(imageUrlOfPart(pt2));
          return "[\u56FE\u7247]";
        }
        return "";
      }).filter(Boolean).join("\n");
    }
    return { text, images };
  }
  function actionNote(m8) {
    const calls = Array.isArray(m8.tool_calls) ? m8.tool_calls : [];
    if (!calls.length) return "";
    return calls.map((tc) => {
      const fn = tc?.function || {};
      const rawArgs = typeof fn.arguments === "string" ? fn.arguments : fn.arguments == null ? "" : JSON.stringify(fn.arguments);
      return `[\u52A8\u4F5C] ${fn.name || "?"}${rawArgs ? " " + rawArgs : ""}`;
    }).join("\n");
  }
  function collectRoundRecords(source) {
    const out = [];
    for (const m8 of Array.isArray(source) ? source : []) {
      if (!m8 || m8.role !== "user" && m8.role !== "assistant" && m8.role !== "tool") continue;
      const { text: contentText, images } = renderContentParts(m8.content);
      let text = contentText;
      const note = actionNote(m8);
      if (note) text = text + (text ? "\n" : "") + note;
      if (!text.trim() && !images.length) continue;
      out.push({ role: m8.role, text, images });
    }
    return out;
  }
  function buildCheckUserMessage(fresh, startNo, instruction) {
    const records = Array.isArray(fresh) ? fresh : [];
    const endNo = startNo + records.length - 1;
    const header = `${PET_START_PREFIX}\uFF5C\u7B2C ${startNo}-${endNo} \u6761\u3011`;
    const lines = records.map((r5, i7) => `[${startNo + i7}] ${r5.role}: ${forwardText(r5)}`);
    if (!records.some((r5) => Array.isArray(r5.images) && r5.images.length > 0)) {
      return { role: "user", content: `${header}
${lines.join("\n")}
${PET_END_MARK}

${instruction}` };
    }
    const parts = [{ type: "text", text: header + "\n" }];
    records.forEach((r5, i7) => {
      parts.push({ type: "text", text: lines[i7] + (i7 < records.length - 1 ? "\n" : "") });
      for (const url of r5.images || []) parts.push({ type: "image_url", image_url: { url } });
    });
    parts.push({ type: "text", text: `
${PET_END_MARK}

${instruction}` });
    return { role: "user", content: parts };
  }
  function contextTranscript(messages) {
    const lines = [];
    for (const m8 of Array.isArray(messages) ? messages : []) {
      if (!m8 || !["user", "assistant", "tool"].includes(m8.role)) continue;
      const { text } = renderContentParts(m8.content);
      let body = text;
      const note = actionNote(m8);
      if (note) body = (body ? body + "\n" : "") + note;
      if (body.trim()) lines.push(`[${m8.role}] ${body}`);
    }
    return lines.join("\n");
  }
  function splitContextChunks(text, maxChars) {
    const chunks = [];
    const limit = Math.max(1, Math.floor(Number(maxChars) || 4e3));
    let cur = "";
    for (const line of String(text || "").split("\n")) {
      if (line.length > limit) {
        if (cur) {
          chunks.push(cur);
          cur = "";
        }
        for (let i7 = 0; i7 < line.length; i7 += limit) chunks.push(line.slice(i7, i7 + limit));
        continue;
      }
      if (cur && cur.length + line.length + 1 > limit) {
        chunks.push(cur);
        cur = line;
      } else {
        cur += (cur ? "\n" : "") + line;
      }
    }
    if (cur) chunks.push(cur);
    return chunks;
  }

  // renderer/butler-loop.js
  function toolResultMessage(toolCallId, content) {
    return { role: "tool", tool_call_id: toolCallId, content };
  }
  function buildAssistantToolMessage(msg, calls, step) {
    const used = /* @__PURE__ */ new Set();
    return {
      role: "assistant",
      content: msg.content || "",
      tool_calls: calls.map((c8, i7) => {
        const fallback = `butler_call_${step}_${i7}`;
        let id = c8.id || fallback;
        if (used.has(id)) id = fallback;
        for (let n5 = 1; used.has(id); n5++) id = `${fallback}_${n5}`;
        used.add(id);
        return {
          id,
          type: c8.type || "function",
          function: {
            name: normalizeButlerToolName(c8.function?.name || c8.name || ""),
            arguments: typeof c8.function?.arguments === "string" ? c8.function.arguments : JSON.stringify(c8.function?.arguments ?? {})
          }
        };
      })
    };
  }
  function parseToolCallArgs(raw) {
    let parsed = raw;
    if (typeof raw === "string" && raw.trim()) {
      try {
        parsed = JSON.parse(raw);
      } catch {
        return { ok: false, args: {} };
      }
    }
    const args = parsed && typeof parsed === "object" && !Array.isArray(parsed) ? parsed : {};
    return { ok: true, args };
  }
  function skippedToolResultMessages(calls, completedIds, content) {
    return calls.filter((c8) => !completedIds.has(c8.id)).map((c8) => toolResultMessage(c8.id, content));
  }
  function forceNextRoundFailureMessages(calls, forceId, failure) {
    const reason = failure || "\u5F53\u524D\u65E0\u6CD5\u5F3A\u5236\u5F00\u542F\u4E0B\u4E00\u8F6E";
    return calls.map((c8) => toolResultMessage(
      c8.id,
      c8.id === forceId ? "\u9519\u8BEF\uFF1A" + reason : "\u5DF2\u8DF3\u8FC7\uFF1A\u5F3A\u5236\u5F00\u542F\u4E0B\u4E00\u8F6E\u5931\u8D25"
    ));
  }
  function buildPendingImagesMessage(urls) {
    return {
      role: "user",
      content: [
        { type: "text", text: "\uFF08\u7CFB\u7EDF\u9644\u4E0A\u521A\u624D\u5DE5\u5177\u8BFB\u53D6\u7684\u56FE\u7247\uFF0C\u8BF7\u57FA\u4E8E\u5B83\u7EE7\u7EED\u5904\u7406\uFF09" },
        ...urls.map((url) => ({ type: "image_url", image_url: { url } }))
      ]
    };
  }

  // renderer/butler.js
  var RULES_URL = "/butler/rules.md";
  var INF_RULES_URL = "/butler/inf.md";
  var INF_POST_URL = "/butler/infpost.md";
  var POST_TALK_URL = "/butler/posttalktobutler.md";
  var INF_SELFCHECK_URL = "/butler/infselfcheck.md";
  var PET_TALK_START = "\u3010\u684C\u5BA0\u4E3B\u52A8\u53D1\u8A00\u3011";
  var PET_TALK_END = "\u3010\u684C\u5BA0\u4E3B\u52A8\u53D1\u8A00\u7ED3\u675F\u3011";
  var CHAR_PER_TOKEN = 1.5;
  var BUTLER_CTX_FALLBACK = 65536;
  var COMPACT_INSTRUCTION = `\u8BF7\u628A\u4EE5\u4E0A\u4E0A\u4E0B\u6587\u538B\u7F29\u6210\u4E00\u4EFD\u53EF\u4EE5\u76F4\u63A5\u66FF\u4EE3\u539F\u6587\u7EE7\u7EED\u5DE5\u4F5C\u7684\u6458\u8981\u3002\u4FDD\u7559\uFF1A\u6574\u4F53\u76EE\u6807\u4E0E\u8FDB\u5EA6\u3001\u5F53\u524D\u6B63\u5728\u505A\u7684\u4E8B\u3001\u5DF2\u7ECF\u5B8C\u6210\u6216\u786E\u8BA4\u7684\u7ED3\u8BBA\u3001\u672A\u5B8C\u6210\u4E8B\u9879\u548C\u4E0B\u4E00\u6B65\u3001\u5173\u952E\u6587\u4EF6/\u8DEF\u5F84/\u53C2\u6570\u3001\u91CD\u8981\u8981\u6C42\u548C\u91CD\u8981\u6559\u8BAD\uFF1B\u5220\u9664\u5BD2\u6684\u3001\u91CD\u590D\u8FC7\u7A0B\u3001\u5DF2\u5931\u6548\u7EC6\u8282\u548C\u538B\u7F29\u8BF7\u6C42\u672C\u8EAB\u3002\u4E0D\u8981\u8C03\u7528\u4EFB\u4F55\u5DE5\u5177\uFF0C\u4E5F\u4E0D\u8981\u628A\u6458\u8981\u653E\u8FDB\u5DE5\u5177\u8C03\u7528\uFF1B\u601D\u8003\u540E\u76F4\u63A5\u5728\u6B63\u6587\u8F93\u51FA\u6458\u8981\u6B63\u6587\u3002`;
  function createButler({ getLlmConfig, getHistoryFor, getRound, rlog: rlog2, loadHistory, saveHistory: saveHistory2, getRoundKey, speakToPet, forceNextRound, getButlerBridge = null, onContextHigh = null, requestTimeoutMs = 6e5 }) {
    let history2 = [];
    let historyKey = "";
    let forwardedCount = 0;
    let contextHighNotified = false;
    let historyLock = Promise.resolve();
    function withHistoryLock(fn, signal) {
      let started = false;
      const begin = () => {
        started = true;
        throwIfAborted(signal);
        return fn();
      };
      const run = historyLock.then(begin, begin);
      historyLock = run.catch(() => {
      });
      if (!signal) return run;
      if (signal.aborted) return Promise.reject(makeAbortError(signal));
      return new Promise((resolve, reject) => {
        let settled = false;
        const onAbort = () => {
          if (settled || started) return;
          settled = true;
          reject(makeAbortError(signal));
        };
        signal.addEventListener("abort", onAbort, { once: true });
        run.then(
          (value) => {
            if (settled) return;
            settled = true;
            signal.removeEventListener("abort", onAbort);
            resolve(value);
          },
          (err) => {
            if (settled) return;
            settled = true;
            signal.removeEventListener("abort", onAbort);
            reject(err);
          }
        );
      });
    }
    async function appendHistory(added, { isInf = false } = {}) {
      if (!Array.isArray(added) || !added.length) return;
      history2.push(...added);
      if (typeof saveHistory2 !== "function") return;
      await saveHistory2(added, { append: true, fallback: history2, isInf });
    }
    function noteContextUsage(usage, isInf) {
      if (!isInf || contextHighNotified || typeof onContextHigh !== "function") return;
      if (typeof getButlerBridge === "function" && getButlerBridge()?.enabled) return;
      const pt2 = Number(usage?.prompt_tokens);
      if (!Number.isFinite(pt2) || pt2 <= 0) return;
      const limit = resolveContextLimit(getLlmConfig()?.contextLength);
      if (!isContextHigh(pt2, limit)) return;
      contextHighNotified = true;
      onContextHigh(pt2, limit);
    }
    async function requestButlerTurn({ userMsg, messages, isInf = false, signal = null, onAborted = null }) {
      try {
        return await requestLlmWithTools(messages, requestTimeoutMs, { signal, isInf });
      } catch (e7) {
        if (!isAbortError(e7, signal)) throw e7;
        if (typeof onAborted === "function") await onAborted(e7);
        const transcript = Array.isArray(e7?.transcript) ? e7.transcript : [];
        await appendHistory([userMsg, ...transcript], { isInf });
        throw e7;
      }
    }
    async function ensureHistory(isInf = true) {
      const key = isInf ? String((typeof getRoundKey === "function" ? getRoundKey() : null) ?? getRound?.() ?? "r1") : "normal";
      if (historyKey === key) return;
      let loaded = [];
      if (typeof loadHistory === "function") {
        try {
          loaded = await loadHistory({ isInf });
        } catch (e7) {
          rlog2?.("butler", "\u5386\u53F2\u52A0\u8F7D\u5931\u8D25\uFF1A" + (e7?.message || e7));
          throw e7;
        }
      }
      history2 = Array.isArray(loaded) ? loaded.filter((m8) => m8 && ["user", "assistant", "tool"].includes(m8.role) && (typeof m8.content === "string" || Array.isArray(m8.content) || m8.role === "assistant" && Array.isArray(m8.tool_calls) && m8.tool_calls.length > 0)).map(cloneHistoryMessage) : [];
      forwardedCount = lastForwardedFrom(history2);
      contextHighNotified = false;
      historyKey = key;
    }
    async function loadRules(isInf = false) {
      try {
        const res = await fetch(RULES_URL, { cache: "no-store" });
        if (res && res.ok === false) return "";
        const base = (await res.text()).trim();
        if (!isInf) return base;
        try {
          const infRes = await fetch(INF_RULES_URL, { cache: "no-store" });
          if (infRes && infRes.ok === false) return base;
          const inf = (await infRes.text()).trim();
          return [base, inf].filter(Boolean).join("\n\n");
        } catch {
          return base;
        }
      } catch {
        return "";
      }
    }
    async function loadInfPost() {
      try {
        const res = await fetch(INF_POST_URL, { cache: "no-store" });
        if (!res.ok) return "";
        return (await res.text()).trim();
      } catch {
        return "";
      }
    }
    async function loadPostTalk() {
      try {
        const res = await fetch(POST_TALK_URL, { cache: "no-store" });
        if (!res.ok) return "";
        return (await res.text()).trim();
      } catch {
        return "";
      }
    }
    async function loadSelfCheckPrompt() {
      try {
        const res = await fetch(INF_SELFCHECK_URL, { cache: "no-store" });
        if (!res.ok) return "";
        return (await res.text()).trim();
      } catch {
        return "";
      }
    }
    async function parseLlmMessage(res) {
      const ct2 = res.headers.get("content-type") || "";
      if (ct2.includes("application/json")) {
        return parseAssistantJson(await res.json());
      }
      return parseAssistantSseText(await res.text());
    }
    async function runButlerFsTool(name, args, { signal = null } = {}) {
      throwIfAborted(signal);
      const call = { name, args: args && typeof args === "object" ? args : {}, scope: "butler" };
      if (typeof window !== "undefined" && window.petWindow?.fsTool) {
        return raceAbort(window.petWindow.fsTool(call), signal);
      }
      const res = await fetch("/api/fstool", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(call),
        signal
      });
      if (!res.ok) throw new Error("HTTP " + res.status);
      return res.json();
    }
    async function requestLlmMessage(messages, { timeoutMs = 6e5, toolChoice = "auto", signal = null } = {}) {
      const cfg = getLlmConfig();
      const payload = buildButlerPayload(cfg, messages, toolChoice);
      const timeoutSignal = AbortSignal.timeout(timeoutMs);
      const requestSignal = signal ? AbortSignal.any([signal, timeoutSignal]) : timeoutSignal;
      const classifyError = (e7) => {
        if (signal?.aborted) return e7;
        if (timeoutSignal.aborted || e7?.name === "TimeoutError") return new Error("\u7BA1\u5BB6\u8BF7\u6C42\u8D85\u65F6");
        return e7;
      };
      try {
        const res = await fetch("/api/llm", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
          signal: requestSignal
        });
        if (!res.ok) throw new Error("HTTP " + res.status);
        return await parseLlmMessage(res);
      } catch (e7) {
        throw classifyError(e7);
      }
    }
    async function requestLlmWithTools(messages, timeoutMs = 6e5, { signal = null, isInf = false } = {}) {
      const working = messages.slice();
      const transcript = [];
      const spoken = [];
      const pushToolResultMessage = (m8) => {
        working.push(m8);
        transcript.push(cloneHistoryMessage(m8));
      };
      const pushToolResult = (toolCallId, content) => {
        pushToolResultMessage(toolResultMessage(toolCallId, content));
      };
      const throwAborted = () => {
        throw abortErrorWithContext(signal, transcript, spoken);
      };
      for (let step = 0; ; step++) {
        if (signal?.aborted) throwAborted();
        let msg;
        try {
          msg = await requestLlmMessage(working, { timeoutMs, signal });
        } catch (e7) {
          if (isAbortError(e7, signal)) throwAborted();
          throw e7;
        }
        noteContextUsage(msg.usage, isInf);
        const calls = extractToolCalls(msg, step);
        if (!calls.length) return { reply: msg.content || "", transcript, spoken };
        const assistantMsg = buildAssistantToolMessage(msg, calls, step);
        working.push(assistantMsg);
        transcript.push(cloneHistoryMessage(assistantMsg));
        const forceCall = assistantMsg.tool_calls.find((c8) => c8.function.name === "force_next_round");
        if (forceCall) {
          let ok = false;
          let failure = "";
          try {
            if (typeof forceNextRound === "function") ok = Boolean(await forceNextRound());
            else failure = "\u5F53\u524D\u4E0D\u652F\u6301\u5F3A\u5236\u5F00\u542F\u4E0B\u4E00\u8F6E";
          } catch (e7) {
            failure = String(e7?.message || e7);
          }
          if (ok) {
            transcript.push(cloneHistoryMessage(toolResultMessage(forceCall.id, "\u5DF2\u5F3A\u5236\u5F00\u542F\u4E0B\u4E00\u8F6E")));
            for (const m8 of skippedToolResultMessages(assistantMsg.tool_calls, /* @__PURE__ */ new Set([forceCall.id]), "\u5DF2\u8DF3\u8FC7\uFF1A\u672C\u6B21\u5DF2\u5F3A\u5236\u5F00\u542F\u4E0B\u4E00\u8F6E")) {
              transcript.push(cloneHistoryMessage(m8));
            }
            return { reply: "", transcript, spoken, forceNextRound: true };
          }
          for (const m8 of forceNextRoundFailureMessages(assistantMsg.tool_calls, forceCall.id, failure)) {
            pushToolResultMessage(m8);
          }
          continue;
        }
        const completed = /* @__PURE__ */ new Set();
        const pendingImages = [];
        for (const c8 of assistantMsg.tool_calls) {
          if (signal?.aborted) throwAborted();
          const { ok: argsOk, args } = parseToolCallArgs(c8.function.arguments);
          if (!argsOk) {
            pushToolResult(c8.id, "\u9519\u8BEF\uFF1A\u5DE5\u5177\u53C2\u6570\u4E0D\u662F\u5408\u6CD5 JSON\uFF0C\u8BF7\u91CD\u65B0\u751F\u6210\u5408\u6CD5 JSON \u540E\u91CD\u8BD5\u3002");
            completed.add(c8.id);
            continue;
          }
          const toolName = normalizeButlerToolName(c8.function.name);
          if (toolName === "speak_to_pet") {
            const message = typeof args.message === "string" ? args.message.trim() : "";
            if (!message) {
              pushToolResult(c8.id, missingSendMessage("\u684C\u5BA0"));
              completed.add(c8.id);
              continue;
            }
            spoken.push(message);
            pushToolResult(c8.id, SENT_TO_PET);
            completed.add(c8.id);
            for (const m8 of skippedToolResultMessages(assistantMsg.tool_calls, completed, skippedAfterSend("speak_to_pet", "\u684C\u5BA0"))) {
              transcript.push(cloneHistoryMessage(m8));
            }
            return { reply: message, transcript, spoken };
          }
          let resultText;
          try {
            const out = await runButlerFsTool(toolName, args, { signal });
            if (signal?.aborted) throwAborted();
            resultText = out && out.ok ? String(out.result ?? "") : "\u9519\u8BEF\uFF1A" + String(out?.error || "\u672A\u77E5\u9519\u8BEF");
            if (out && out.ok && typeof out.image === "string") {
              const url = usableImageUrl(out.image);
              if (url) pendingImages.push(url);
            }
          } catch (e7) {
            if (isAbortError(e7, signal)) throwAborted();
            resultText = "\u9519\u8BEF\uFF1A" + String(e7?.message || e7);
          }
          if (signal?.aborted) throwAborted();
          pushToolResult(c8.id, resultText);
          completed.add(c8.id);
        }
        if (pendingImages.length) {
          pushToolResultMessage(buildPendingImagesMessage(pendingImages));
        }
        if (signal?.aborted) throwAborted();
      }
    }
    async function appendLog(line) {
      try {
        const res = await fetch("/api/butler-log", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ line })
        });
        if (res.ok === false) throw new Error("HTTP " + res.status);
      } catch (e7) {
        rlog2?.("butler", "\u5BA1\u8BA1\u65E5\u5FD7\u5199\u5165\u5931\u8D25\uFF1A" + (e7?.message || e7));
      }
    }
    function roundRecords(isInf, sourceMessages = null) {
      return collectRoundRecords(Array.isArray(sourceMessages) ? sourceMessages : getHistoryFor(isInf) || []);
    }
    async function runConversation({ userMsg, isInf = false, signal = null, onAborted = null, resolveReply = null }) {
      const rules = await loadRules(isInf);
      if (!rules) throw new Error("butler/rules.md \u8BFB\u4E0D\u5230");
      const messages = [
        { role: "system", content: rules },
        ...history2,
        userMsg
      ];
      const { reply: rawReply, transcript: toolTranscript, spoken = [], forceNextRound: forced = false } = await requestButlerTurn({
        userMsg,
        messages,
        isInf,
        signal,
        onAborted
      });
      if (forced) {
        await appendHistory([userMsg, ...toolTranscript], { isInf });
        return { forced: true, reply: "", spoken, transcript: toolTranscript };
      }
      const reply = typeof resolveReply === "function" ? resolveReply(rawReply, spoken) : stripThink(rawReply).trim();
      if (!reply) throw new Error(rawReply ? "\u7BA1\u5BB6\u56DE\u590D\u8FC7\u6EE4\u601D\u8003\u540E\u4E3A\u7A7A" : "\u7BA1\u5BB6\u8FD4\u56DE\u7A7A");
      await appendHistory([userMsg, ...toolTranscript, { role: "assistant", content: reply }], { isInf });
      return { forced: false, reply, spoken, transcript: toolTranscript };
    }
    async function chatDirect(userText, { isInf = false, signal = null } = {}) {
      const input2 = String(userText ?? "").trim();
      if (!input2) throw new Error("\u8F93\u5165\u4E3A\u7A7A");
      return withHistoryLock(async () => {
        await ensureHistory(isInf);
        const userMsg = { role: "user", content: input2 };
        const result = await runConversation({
          userMsg,
          isInf,
          signal,
          resolveReply: (rawReply, spoken) => stripThink(rawReply).trim() || (spoken.length ? SENT_TO_PET : "")
        });
        if (result.forced) return "\u5DF2\u5F3A\u5236\u5F00\u542F\u4E0B\u4E00\u8F6E";
        if (result.spoken.length && typeof speakToPet === "function") {
          for (const message of result.spoken) {
            try {
              await speakToPet(message);
            } catch (e7) {
              rlog2?.("butler", "speak_to_pet \u6295\u9012\u7ED9\u684C\u5BA0\u5931\u8D25\uFF1A" + (e7?.message || e7));
            }
          }
        }
        return result.reply;
      }, signal);
    }
    async function requestBridgeReply(message, { signal = null, wake: wake2 = false, images = [], selfCheck = false } = {}) {
      const res = await fetch("/api/butler-dsh", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message, wake: wake2, images, selfCheck: Boolean(selfCheck) }),
        signal
      });
      if (!res.ok) throw new Error("HTTP " + res.status);
      const out = await res.json();
      if (!out || out.ok === false) throw new Error(String(out?.error || "\u7BA1\u5BB6\u6865\u9519\u8BEF"));
      const reply = String(out.reply ?? "").trim();
      if (!reply) throw new Error("\u7BA1\u5BB6\u6865\u56DE\u590D\u4E3A\u7A7A");
      return reply;
    }
    async function petTalk(message, { isInf = false, signal = null } = {}) {
      const input2 = String(message ?? "").trim();
      if (!input2) throw new Error("message \u4E0D\u80FD\u4E3A\u7A7A");
      return withHistoryLock(async () => {
        await ensureHistory(isInf);
        const postTalk = await loadPostTalk();
        const content = [
          `${PET_TALK_START}
${input2}
${PET_TALK_END}`,
          postTalk
        ].filter(Boolean).join("\n\n");
        const userMsg = { role: "user", content };
        if (typeof getButlerBridge === "function" && getButlerBridge()?.enabled) {
          try {
            const reply = await requestBridgeReply(userMsg.content, { signal, wake: isInf });
            await appendHistory([userMsg, { role: "assistant", content: reply }], { isInf });
            return reply;
          } catch (e7) {
            if (isAbortError(e7, signal)) throw e7;
            rlog2?.("butler", "DSH \u6865\u5931\u8D25\uFF0C\u56DE\u9000\u5E94\u7528\u5185\u8111\uFF1A" + (e7?.message || e7));
          }
        }
        const result = await runConversation({ userMsg, isInf, signal });
        return result.forced ? "\u5DF2\u5F3A\u5236\u5F00\u542F\u4E0B\u4E00\u8F6E" : result.reply;
      }, signal);
    }
    async function logButlerSpeech(text, { isInf = false } = {}) {
      const t6 = String(text ?? "").trim();
      if (!t6) return;
      return withHistoryLock(async () => {
        await ensureHistory(isInf);
        await appendHistory([{ role: "assistant", content: `\u3010\u5BF9\u684C\u5BA0\u8BF4\u3011
${t6}` }], { isInf });
      });
    }
    async function compressContext({ previousSummary = "", messages = [], instruction = "", isInf = false, signal = null } = {}) {
      throwIfAborted(signal);
      const rules = await loadRules(isInf);
      if (!rules) throw new Error("butler/rules.md \u8BFB\u4E0D\u5230");
      const transcript = contextTranscript(messages);
      let summary = String(previousSummary || "").trim();
      if (!transcript.trim()) return summary;
      const cfg = getLlmConfig();
      const ctxLen = Number(cfg?.contextLength) > 0 ? Number(cfg.contextLength) : BUTLER_CTX_FALLBACK;
      const maxChars = Math.max(4e3, Math.floor(ctxLen * 0.5 * CHAR_PER_TOKEN));
      const chunks = splitContextChunks(transcript, maxChars);
      const command = String(instruction || "").trim() || COMPACT_INSTRUCTION;
      for (const chunk of chunks) {
        throwIfAborted(signal);
        const parts = [];
        if (summary) parts.push(`\u3010\u5DF2\u6709\u6458\u8981\u3011
${summary}`);
        parts.push(`\u3010\u5F85\u538B\u7F29\u4E0A\u4E0B\u6587\u3011
${chunk}`);
        const msg = await requestLlmMessage([
          { role: "system", content: rules },
          { role: "user", content: parts.join("\n\n") },
          { role: "user", content: command }
        ], { timeoutMs: 3e8, toolChoice: "none", signal });
        const rawReply = msg.content || "";
        const next = stripThink(rawReply).trim();
        if (!next) throw new Error(rawReply ? "\u538B\u7F29\u7ED3\u679C\u8FC7\u6EE4\u601D\u8003\u540E\u4E3A\u7A7A" : "\u538B\u7F29\u8FD4\u56DE\u7A7A");
        summary = next;
      }
      return summary;
    }
    async function assembleCheck(isInf, sourceMessages, { instruction = "" } = {}) {
      await ensureHistory(isInf);
      const records = roundRecords(isInf, sourceMessages);
      if (!records.length) {
        rlog2?.("butler", "\u65E0\u9650\u5524\u9192\u8BB0\u5F55\u4E3A\u7A7A\uFF0C\u8DF3\u8FC7\u672C\u6B21");
        return null;
      }
      if (records.length < forwardedCount) {
        rlog2?.("butler", `\u672C\u8F6E\u5F53\u524D\u8BB0\u5F55${records.length}\u6761\u5C11\u4E8E\u5DF2\u8F6C\u53D1\u6C34\u4F4D${forwardedCount}\uFF0C\u4ECE\u5F53\u524D\u5C3E\u90E8\u7EE7\u7EED`);
        forwardedCount = records.length;
      }
      const fresh = records.slice(forwardedCount);
      if (!fresh.length) {
        rlog2?.("butler", "\u81EA\u4E0A\u6B21\u68C0\u67E5\u540E\u6CA1\u6709\u65B0\u7684\u684C\u5BA0\u8BB0\u5F55\uFF0C\u8DF3\u8FC7\u672C\u6B21");
        return null;
      }
      const startNo = forwardedCount + 1;
      const endNo = records.length;
      const userMsg = buildCheckUserMessage(fresh, startNo, instruction);
      return { userMsg, fresh, startNo, endNo };
    }
    function splitCheckMessage(content) {
      if (typeof content === "string") return { text: content.trim(), images: [] };
      if (!Array.isArray(content)) return { text: String(content ?? "").trim(), images: [] };
      const out = [];
      const images = [];
      let shots = 0;
      for (const p7 of content) {
        if (p7?.type === "text") out.push(String(p7.text ?? ""));
        else if (p7?.type === "image_url") {
          shots += 1;
          const url = String(p7?.image_url?.url ?? p7?.image_url ?? p7?.url ?? "").trim();
          if (/^data:image\//i.test(url)) images.push(url);
        }
      }
      if (shots) out.push(`(\u622A\u56FE \xD7${shots})`);
      return { text: out.join("\n").trim(), images };
    }
    async function selfCheckViaBridge(isInf = true, { signal = null } = {}) {
      const prompt = await loadSelfCheckPrompt();
      if (!prompt) {
        rlog2?.("butler", "butler/infselfcheck.md \u8BFB\u4E0D\u5230\uFF0C\u81EA\u68C0\u8DF3\u8FC7");
        return "";
      }
      return withHistoryLock(async () => {
        try {
          throwIfAborted(signal);
          await ensureHistory(isInf);
          const round = Number(getRound?.()) || 1;
          const roundHeader = `\u3010\u81EA\u68C0\u3011\u7B2C${round}\u8F6E`;
          const userMsg = { role: "user", content: `${roundHeader}

${prompt}` };
          let bridgeReport = "";
          try {
            bridgeReport = await requestBridgeReply(roundHeader, { signal, wake: true, images: [], selfCheck: true });
          } catch (e7) {
            if (isAbortError(e7, signal)) throw makeAbortError(signal);
            rlog2?.("butler", "\u81EA\u68C0\u6865\u5931\u8D25\uFF0C\u8DF3\u8FC7\u672C\u6B21\uFF1A" + (e7?.message || e7));
            return "";
          }
          const report = stripThink(String(bridgeReport ?? "")).trim();
          if (!report) {
            rlog2?.("butler", "\u81EA\u68C0\u56DE\u590D\u4E3A\u7A7A\uFF0C\u8DF3\u8FC7\u672C\u6B21");
            return "";
          }
          await appendHistory([userMsg, { role: "assistant", content: report }], { isInf });
          const firstLine = report.split("\n").find((l7) => l7.trim()) || "";
          await appendLog(`${(/* @__PURE__ */ new Date()).toLocaleString("zh-CN")} | \u7B2C${round}\u8F6E \u81EA\u68C0 | \u6865 | ${firstLine.slice(0, 60)}`);
          rlog2?.("butler", `\u7B2C${round}\u8F6E \u81EA\u68C0\uFF08\u6865\uFF09\uFF1A` + firstLine.slice(0, 40));
          return report;
        } catch (e7) {
          if (isAbortError(e7, signal)) {
            rlog2?.("butler", "\u81EA\u68C0\u5DF2\u4E2D\u6B62");
            throw makeAbortError(signal);
          }
          rlog2?.("butler", "\u81EA\u68C0\u5931\u8D25\uFF1A" + e7.message);
          return "";
        }
      }, signal);
    }
    async function check(isInf = true, sourceMessages = null, { signal = null, stagePrompt = "" } = {}) {
      return withHistoryLock(async () => {
        try {
          throwIfAborted(signal);
          const rules = await loadRules(isInf);
          if (!rules) {
            rlog2?.("butler", "rules.md \u8BFB\u4E0D\u5230\uFF0C\u8DF3\u8FC7\u672C\u6B21");
            return "";
          }
          const checkInstruction = isInf ? await loadInfPost() : "";
          const instruction = [checkInstruction, stagePrompt].filter(Boolean).join("\n\n");
          const cfg = getLlmConfig();
          const assembled = await assembleCheck(isInf, sourceMessages, { instruction });
          if (!assembled) return "";
          const { userMsg, fresh, endNo } = assembled;
          const round = Number(getRound?.()) || 1;
          const ctxLen = Number(cfg?.contextLength) > 0 ? Number(cfg.contextLength) : BUTLER_CTX_FALLBACK;
          const messages = [
            { role: "system", content: rules },
            ...history2,
            userMsg
          ];
          const butlerReq = cfg?.butler?.request || {};
          const llmResult = await requestButlerTurn({
            userMsg,
            messages,
            isInf,
            signal,
            onAborted: () => {
              forwardedCount = endNo;
            }
          });
          const { reply: rawReport, transcript: toolTranscript, forceNextRound: forced = false } = llmResult;
          if (forced) {
            await appendHistory([userMsg, ...toolTranscript], { isInf });
            forwardedCount = endNo;
            await appendLog(`${(/* @__PURE__ */ new Date()).toLocaleString("zh-CN")} | \u7B2C${round}\u8F6E \u65B0\u589E${fresh.length}\u6761(\u7D2F\u8BA1${endNo}) | \u5F3A\u5236\u5F00\u542F\u4E0B\u4E00\u8F6E`);
            rlog2?.("butler", `\u7B2C${round}\u8F6E \u68C0\u67E5\u65B0\u589E${fresh.length}\u6761(\u7D2F\u8BA1${endNo})\uFF1A\u5F3A\u5236\u5F00\u542F\u4E0B\u4E00\u8F6E`);
            return "";
          }
          const report = stripThink(rawReport).trim();
          if (!report) {
            rlog2?.("butler", rawReport ? "\u7BA1\u5BB6\u56DE\u590D\u8FC7\u6EE4\u601D\u8003\u540E\u4E3A\u7A7A\uFF0C\u8DF3\u8FC7\u672C\u6B21" : "\u7BA1\u5BB6\u8FD4\u56DE\u7A7A\uFF0C\u8DF3\u8FC7\u672C\u6B21");
            return "";
          }
          const assistantMsg = { role: "assistant", content: report };
          await appendHistory([userMsg, ...toolTranscript, assistantMsg], { isInf });
          forwardedCount = endNo;
          const firstLine = report.split("\n").find((l7) => l7.trim()) || "";
          await appendLog(`${(/* @__PURE__ */ new Date()).toLocaleString("zh-CN")} | \u7B2C${round}\u8F6E \u65B0\u589E${fresh.length}\u6761(\u7D2F\u8BA1${endNo}) | ${firstLine.slice(0, 60)}`);
          rlog2?.("butler", `\u7B2C${round}\u8F6E \u68C0\u67E5\u65B0\u589E${fresh.length}\u6761(\u7D2F\u8BA1${endNo}\uFF0C\u6863\u6848${ctxLen}/effort ${butlerReq.reasoning_effort || "-"})\uFF1A` + firstLine.slice(0, 40));
          return report;
        } catch (e7) {
          if (isAbortError(e7, signal)) {
            rlog2?.("butler", "\u68C0\u67E5\u5DF2\u4E2D\u6B62");
            throw makeAbortError(signal);
          }
          rlog2?.("butler", "\u68C0\u67E5\u5931\u8D25\uFF1A" + e7.message);
          return "";
        }
      }, signal);
    }
    async function checkViaBridge(isInf = true, sourceMessages = null, { signal = null, stagePrompt = "", selfCheck = false } = {}) {
      const enabled = typeof getButlerBridge === "function" && getButlerBridge()?.enabled;
      if (!enabled) {
        if (selfCheck) {
          rlog2?.("butler", "\u6865\u672A\u542F\u7528\uFF0C\u81EA\u68C0\u8DF3\u8FC7");
          return "";
        }
        return check(isInf, sourceMessages, { signal, stagePrompt });
      }
      if (selfCheck) return selfCheckViaBridge(isInf, { signal });
      let report = "";
      let fallback = false;
      report = await withHistoryLock(async () => {
        try {
          throwIfAborted(signal);
          const checkInstruction = isInf ? await loadInfPost() : "";
          const instruction = [checkInstruction, stagePrompt].filter(Boolean).join("\n\n");
          const assembled = await assembleCheck(isInf, sourceMessages, { instruction });
          if (!assembled) return "";
          const { userMsg, fresh, endNo } = assembled;
          const round = Number(getRound?.()) || 1;
          let reply = "";
          try {
            const bridgeInput = splitCheckMessage(userMsg.content);
            reply = await requestBridgeReply(bridgeInput.text, { signal, wake: true, images: bridgeInput.images });
          } catch (e7) {
            if (isAbortError(e7, signal)) throw makeAbortError(signal);
            rlog2?.("butler", "\u68C0\u67E5\u6865\u5931\u8D25\uFF0C\u56DE\u9000\u5E94\u7528\u5185\u68C0\u67E5\uFF1A" + (e7?.message || e7));
            fallback = true;
            return "";
          }
          const bridgeReport = stripThink(String(reply ?? "")).trim();
          if (!bridgeReport) {
            rlog2?.("butler", "\u7BA1\u5BB6\u68C0\u67E5\u56DE\u590D\u4E3A\u7A7A\uFF0C\u8DF3\u8FC7\u672C\u6B21");
            return "";
          }
          await appendHistory([userMsg, { role: "assistant", content: bridgeReport }], { isInf });
          forwardedCount = endNo;
          const firstLine = bridgeReport.split("\n").find((l7) => l7.trim()) || "";
          await appendLog(`${(/* @__PURE__ */ new Date()).toLocaleString("zh-CN")} | \u7B2C${round}\u8F6E \u65B0\u589E${fresh.length}\u6761(\u7D2F\u8BA1${endNo}) | \u6865 | ${firstLine.slice(0, 60)}`);
          rlog2?.("butler", `\u7B2C${round}\u8F6E \u6865\u68C0\u67E5\u65B0\u589E${fresh.length}\u6761(\u7D2F\u8BA1${endNo})\uFF1A` + firstLine.slice(0, 40));
          return bridgeReport;
        } catch (e7) {
          if (isAbortError(e7, signal)) {
            rlog2?.("butler", "\u68C0\u67E5\u5DF2\u4E2D\u6B62");
            throw makeAbortError(signal);
          }
          rlog2?.("butler", "\u68C0\u67E5\u5931\u8D25\uFF1A" + e7.message);
          return "";
        }
      }, signal);
      if (fallback) return check(isInf, sourceMessages, { signal, stagePrompt });
      return report;
    }
    async function getWatermark(isInf = true) {
      await ensureHistory(isInf);
      return { watermark: forwardedCount, records: roundRecords(isInf).length };
    }
    async function setWatermark(value, isInf = true) {
      await ensureHistory(isInf);
      const n5 = Number(value);
      if (!Number.isInteger(n5) || n5 < 0) throw new Error("\u6C34\u4F4D\u5FC5\u987B\u662F\u975E\u8D1F\u6574\u6570");
      forwardedCount = n5;
      return { watermark: forwardedCount, records: roundRecords(isInf).length };
    }
    async function watermarkToEnd(isInf = true) {
      await ensureHistory(isInf);
      const total = roundRecords(isInf).length;
      if (total < forwardedCount) throw new Error(`\u5F53\u524D\u8BB0\u5F55\u6570 ${total} \u5C0F\u4E8E\u5DF2\u8F6C\u53D1\u6C34\u4F4D ${forwardedCount}\uFF0C\u5386\u53F2\u53EF\u80FD\u8FD8\u6CA1\u52A0\u8F7D\u5B8C`);
      forwardedCount = total;
      return { watermark: forwardedCount, records: total };
    }
    return { check, checkViaBridge, chatDirect, compressContext, petTalk, logButlerSpeech, getWatermark, setWatermark, watermarkToEnd };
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
    function getButlerHistMode(isInf = true) {
      if (!isInf) return debugMode ? "debug-butler-normal" : "butler-normal";
      return (debugMode ? "debug-butler" : "butler") + infRoundSuffix();
    }
    async function loadHistoryMode(mode) {
      if (window.petWindow) return window.petWindow.historyLoad(mode);
      return fetchJsonChecked("/api/history?mode=" + encodeURIComponent(mode));
    }
    async function persistHistoryMode(payload, mode, append, errorLabel) {
      const qs = (mode ? "?mode=" + encodeURIComponent(mode) : "") + (append ? (mode ? "&" : "?") + "append=1" : "");
      try {
        if (window.petWindow) await window.petWindow.historySave(payload, mode, append);
        else {
          const res = await fetch("/api/history" + qs, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload) });
          if (res.ok === false) throw new Error("HTTP " + res.status);
        }
      } catch (e7) {
        console.error(errorLabel, e7);
      }
    }
    async function saveHistory2(arr = history2, { isInf = false, full = false, append = false, fallback = null } = {}) {
      const baseMode = full ? getFullHistMode(isInf) : getHistMode(isInf);
      if (full && !baseMode) return;
      const useAppend = append && window.petWindow?.historySaveVersion >= 2;
      const cleaned = full ? Array.isArray(arr) ? arr : [] : prepareHistory(arr, { filterMasterInputTag: !isInf });
      const payload = useAppend ? cleaned : full ? Array.isArray(fallback) ? fallback : cleaned : prepareHistory(fallback || arr, { filterMasterInputTag: !isInf });
      await persistHistoryMode(payload, baseMode, useAppend, full ? "\u5B8C\u6574\u65E0\u9650\u5524\u9192\u6863\u6848\u4FDD\u5B58\u5931\u8D25:" : "\u804A\u5929\u8BB0\u5F55\u4FDD\u5B58\u5931\u8D25:");
    }
    function prepareHistory(arr, { filterMasterInputTag = false } = {}) {
      const out = [];
      for (const raw of Array.isArray(arr) ? arr : []) {
        if (!raw || typeof raw !== "object") continue;
        if (raw.role === "tool" || raw.role === "system") continue;
        if (raw.role === "assistant" && Array.isArray(raw.tool_calls) && raw.tool_calls.length) continue;
        if (isInternalPrompt(raw)) continue;
        let m8 = toStoredMessage(raw);
        if (!m8) continue;
        if (filterMasterInputTag && typeof m8.content === "string") {
          const content = stripMasterInputTags(m8.content);
          if (content !== m8.content) m8 = { ...m8, content };
        }
        if (typeof m8.content === "string" && !m8.content.trim()) continue;
        out.push(m8);
      }
      return out;
    }
    async function loadFullHistory2(isInf = true, { strict = false } = {}) {
      const mode = getFullHistMode(isInf);
      if (!mode) return null;
      try {
        const data = await loadHistoryMode(mode);
        return data && typeof data === "object" ? data : null;
      } catch (e7) {
        if (strict) throw e7;
        return null;
      }
    }
    async function loadButlerHistory2({ isInf = true, strict = false } = {}) {
      try {
        const data = await loadHistoryMode(getButlerHistMode(isInf));
        return Array.isArray(data) ? data : [];
      } catch (e7) {
        if (strict) throw e7;
        return [];
      }
    }
    async function saveButlerHistory2(messages = [], { append = false, fallback = null, isInf = true } = {}) {
      const mode = getButlerHistMode(isInf);
      const payload = append ? Array.isArray(messages) ? messages : [] : Array.isArray(fallback) ? fallback : Array.isArray(messages) ? messages : [];
      await persistHistoryMode(payload, mode, append, "\u7BA1\u5BB6\u5386\u53F2\u4FDD\u5B58\u5931\u8D25:");
    }
    function toStoredMessage(m8) {
      if (!m8 || !Array.isArray(m8.content)) return m8;
      return { ...m8, content: "[\u56FE\u7247] " + textOf(m8.content) };
    }
    function sanitizeHistoryMessage2(m8) {
      if (!m8 || !Array.isArray(m8.content)) return m8;
      const content = m8.content.filter((c8) => {
        if (c8?.type !== "image_url") return true;
        const url = String(c8?.image_url?.url || "").replaceAll("\\", "/");
        return !(url.startsWith("/history/img/") || url.startsWith("history/img/"));
      });
      if (!content.length) return null;
      if (content.length === 1 && content[0]?.type === "text") {
        return { ...m8, content: content[0].text || "" };
      }
      return { ...m8, content };
    }
    function isInternalPrompt(m8) {
      if (m8?.role !== "user") return false;
      const text = (typeof m8.content === "string" ? m8.content : textOf(m8.content)).trim();
      return text === INF_WAKE_TEXT || text === REFLECT_TEXT.trim() || text.startsWith("\u3010\u76F8\u5173\u56DE\u5FC6\u3011") || text.startsWith("\u4F60\u88AB\u5524\u9192\u4E86\uFF0C") || text.startsWith("\u3010\u7CFB\u7EDF\u63D0\u9192\u3011\u73B0\u5728\u662F\u65E0\u9650\u5524\u9192\u6A21\u5F0F") || text.startsWith("\u3010\u7CFB\u7EDF\u63D0\u9192\u3011\u4EE5\u4E0B\u4E3A\u5B9A\u671F\u6CE8\u5165\u5185\u5BB9");
    }
    async function saveMessages2(isInf, messages, replaceLast = false) {
      const target = isInf ? infHistory2 : history2;
      const last = messages[messages.length - 1];
      const appended = [];
      let changed = false;
      if (replaceLast && last && target.length && target[target.length - 1].role === "assistant") {
        target[target.length - 1].content = isInf ? last.content : stripMasterInputTags(last.content);
        changed = true;
      } else {
        for (const m8 of messages) {
          if (isInternalPrompt(m8)) continue;
          const stored = !isInf && typeof m8.content === "string" ? { ...m8, content: stripMasterInputTags(m8.content) } : m8;
          target.push(stored);
          appended.push(stored);
          changed = true;
        }
      }
      if (!changed) return;
      return replaceLast ? saveHistory2(target, { isInf }) : saveHistory2(appended, { isInf, append: true, fallback: target });
    }
    async function syncHistoryFromDisk2(isInf = false) {
      const mode = getHistMode(isInf);
      let arr = [];
      let loadFailed = false;
      try {
        const loaded = mode ? await loadHistoryMode(mode) : window.petWindow ? await window.petWindow.historyLoad(mode) : await fetchJsonChecked("/api/history");
        arr = Array.isArray(loaded) ? loaded : [];
      } catch {
        loadFailed = true;
        arr = [];
      }
      if (loadFailed) return;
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
      arr = arr.map((m8) => {
        const next = sanitizeHistoryMessage2(m8);
        if (next !== m8) dirty = true;
        return next;
      }).filter(Boolean);
      if (!isInf) {
        const before = arr;
        arr = prepareHistory(arr, { filterMasterInputTag: true });
        if (dirty || arr.length !== before.length || arr.some((m8, i7) => m8 !== before[i7])) {
          await saveHistory2(arr);
        }
      }
      const target = isInf ? infHistory2 : history2;
      target.splice(0, target.length, ...arr);
    }
    return { history: history2, infHistory: infHistory2, getHistMode, getFullHistMode, getButlerHistMode, saveHistory: saveHistory2, saveMessages: saveMessages2, syncHistoryFromDisk: syncHistoryFromDisk2, loadFullHistory: loadFullHistory2, loadButlerHistory: loadButlerHistory2, saveButlerHistory: saveButlerHistory2 };
  }

  // renderer/butler-inbound.js
  function createButlerInbound({ wake: wake2, isBusy, deliver }) {
    const queue = [];
    let delivering = false;
    function enqueue(item) {
      queue.push(item);
      void pump();
    }
    function enqueueSpeech(message) {
      const text = String(message ?? "").trim();
      if (!text) return false;
      enqueue({ text, prefix: "\u6765\u81EA\u7BA1\u5BB6\n", resumeWake: false });
      return true;
    }
    function enqueueTalkReply(message, { isInf = false } = {}) {
      const text = String(message ?? "").trim();
      if (!text) return false;
      if (isInf) wake2.waitForReply();
      enqueue({ text, prefix: "\u6765\u81EA\u7BA1\u5BB6\uFF08\u4E3B\u52A8\u5BF9\u8BDD\uFF09\n", resumeWake: Boolean(isInf) });
      return true;
    }
    async function pump() {
      if (delivering || !queue.length || isBusy()) return;
      const item = queue.shift();
      delivering = true;
      try {
        await deliver(item.prefix + item.text, { isInfiniteWake: Boolean(wake2.mode) });
      } catch (e7) {
        console.error("\u6295\u9012\u7BA1\u5BB6\u6D88\u606F\u5931\u8D25:", e7);
      } finally {
        delivering = false;
        if (item.resumeWake) {
          wake2.resumeAfterReply();
          if (!queue.length && wake2.on) wake2.queue();
        }
        if (queue.length) void pump();
      }
    }
    return { enqueueSpeech, enqueueTalkReply, pump };
  }

  // renderer/tool-runner.js
  function createToolRunner({ petTools: petTools2, showBubble: showBubble2, touchTurnActivity: touchTurnActivity2, getToolResultNote }) {
    const withResultNote = (content, outputLimitWarning = "") => {
      let text = String(content ?? "");
      const warning = String(outputLimitWarning || "").trim();
      if (warning) text += `

${warning}`;
      const note = String((typeof getToolResultNote === "function" ? getToolResultNote() : "") || "").trim();
      if (note) text += `

${note}`;
      return text;
    };
    async function run(call, bodyMsgs, { round, truncated, outputLimitWarning = "", isInf = false, talkState = null, signal = null }) {
      const pushResult = (content) => bodyMsgs.push({
        role: "tool",
        tool_call_id: call.id,
        content: withResultNote(content, outputLimitWarning)
      });
      let parsed = {};
      let parseOk = true;
      try {
        parsed = JSON.parse(call.function?.arguments || "{}");
      } catch {
        parseOk = false;
      }
      if (!parseOk) {
        pushResult("\u9519\u8BEF\uFF1A\u5DE5\u5177\u53C2\u6570\u4E0D\u662F\u5408\u6CD5 JSON\uFF08\u901A\u5E38\u662F\u6587\u672C\u91CC\u7684\u6362\u884C\u6216\u5F15\u53F7\u6CA1\u6709\u6B63\u786E\u8F6C\u4E49\uFF09\u3002\u8BF7\u91CD\u65B0\u751F\u6210 arguments \u4E3A\u5408\u6CD5 JSON \u540E\u91CD\u8BD5\u3002");
        return;
      }
      throwIfAborted(signal);
      showBubble2(round === 0 ? "\u770B\u5C4F\u5E55\u4E2D\u2026" : "\u7EE7\u7EED\u7FFB\u2026");
      const name = call.function?.name;
      const toolHandlers = {
        search_memory: async () => {
          pushResult(await petTools2.searchMemory(parsed));
        },
        walk_to: async () => {
          pushResult(await petTools2.walkTo(parsed));
        },
        talk_to_butler: async () => {
          if (talkState?.used) return pushResult("\u672C\u8F6E\u5DF2\u7ECF\u627E\u8FC7\u7BA1\u5BB6\u4E86\uFF0C\u4E0D\u8981\u53CD\u590D\u8C03\u7528\u3002");
          const message = String(parsed?.message ?? "").trim();
          if (!message) return pushResult(missingSendMessage("\u7BA1\u5BB6"));
          if (talkState) talkState.used = true;
          showBubble2("\u627E\u7BA1\u5BB6\u8BF4\u8BDD\u4E2D\u2026");
          touchTurnActivity2();
          const content = String(await petTools2.talkToButler(parsed, { isInf, signal }) ?? "");
          touchTurnActivity2();
          const talked = /^来自管家（主动对话）(?:\r?\n|$)/.test(content);
          if (talked) {
            bodyMsgs.push({ role: "tool", tool_call_id: call.id, content: SENT_TO_BUTLER });
            const butlerReply = content.replace(/^来自管家（主动对话）(?:\r?\n)?/, "").trim();
            return { stopLoop: true, reply: message, butlerReply };
          }
          pushResult(content);
        }
      };
      if (toolHandlers[name]) {
        try {
          return await toolHandlers[name]();
        } catch (e7) {
          if (isAbortError(e7, signal)) throw e7;
          pushResult("\u9519\u8BEF\uFF1A" + String(e7?.message || e7));
        }
        return;
      }
      touchTurnActivity2();
      throwIfAborted(signal);
      let out;
      try {
        if (window.petWindow?.fsTool) {
          out = await raceAbort(window.petWindow.fsTool({ name, args: parsed }), signal);
        } else {
          const res = await fetch("/api/fstool", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ name, args: parsed }),
            signal
          });
          if (res.ok === false) throw new Error("HTTP " + res.status);
          out = await res.json();
        }
      } catch (e7) {
        if (isAbortError(e7, signal)) throw e7;
        pushResult("\u9519\u8BEF\uFF1A\u5DE5\u5177\u63A5\u53E3\u8C03\u7528\u5931\u8D25\uFF1A" + String(e7?.message || e7));
        return;
      }
      if (!out || typeof out !== "object") {
        pushResult("\u9519\u8BEF\uFF1A\u5DE5\u5177\u63A5\u53E3\u8FD4\u56DE\u683C\u5F0F\u5F02\u5E38");
        return;
      }
      touchTurnActivity2();
      pushResult(out.ok ? String(out.result ?? "") : truncated ? "\u9519\u8BEF\uFF1A\u8FD9\u6B21\u8F93\u51FA\u5728 max_tokens \u5904\u88AB\u622A\u65AD\uFF0C\u5DE5\u5177\u53C2\u6570\u4E0D\u5B8C\u6574\u3002\u8BF7\u7CBE\u7B80\u8981\u5199\u5165\u7684\u5185\u5BB9\uFF0C\u6216\u5206\u6210\u591A\u6B21\u8C03\u7528\u3002" : "\u9519\u8BEF\uFF1A" + String(out.error ?? "\u672A\u77E5\u9519\u8BEF"));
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

  // renderer/butler-bridge.js
  function createButlerBridgeBus() {
    const handlers = /* @__PURE__ */ new Map();
    return {
      on(type, fn) {
        const key = String(type);
        handlers.set(key, fn);
        return () => handlers.delete(key);
      },
      has(type) {
        return handlers.has(String(type));
      },
      dispatch(msg) {
        const key = String(msg?.type ?? "");
        const fn = handlers.get(key);
        if (!fn) return false;
        fn(msg?.payload ?? {}, msg);
        return true;
      }
    };
  }

  // renderer/scene-sync.js
  var API = "/api/scene-state";
  var DEFAULT_SCENE = "room";
  var POLL_MS = 1500;
  function sceneUrl(id) {
    return "/pet_space/scenes/" + encodeURIComponent(id) + "/index.html";
  }
  function sanitizeSceneState(input2) {
    return {
      curtain: input2 && input2.curtain === "closed" ? "closed" : "open",
      lamp: input2 && input2.lamp === "on" ? "on" : "off"
    };
  }
  function patchSceneState(current, patch) {
    return {
      curtain: patch?.curtain === "closed" || patch?.curtain === "open" ? patch.curtain : current.curtain,
      lamp: patch?.lamp === "on" || patch?.lamp === "off" ? patch.lamp : current.lamp
    };
  }
  var sig = (s8) => s8.curtain + "/" + s8.lamp;
  function createSceneSync({ frame, onMessage, onError = null }) {
    let scene = null;
    let state = { curtain: "open", lamp: "off" };
    let sent = "";
    let timer = null;
    let running = false;
    let stamp = 0;
    let opSeq = 0;
    function send2(s8) {
      try {
        frame.contentWindow.postMessage({ type: "set-scene-state", state: s8 }, "*");
      } catch {
      }
    }
    function loadScene(id) {
      scene = id;
      sent = "";
      stamp = Math.max(Date.now(), stamp + 1);
      frame.src = sceneUrl(id) + "?t=" + stamp;
    }
    async function sync(force = false) {
      if (!running) return;
      const seq = ++opSeq;
      let r5 = null;
      try {
        const res = await fetch(API, { cache: "no-store" });
        if (!res.ok) return;
        r5 = await res.json();
      } catch {
        return;
      }
      if (!running || seq !== opSeq) return;
      const next = typeof r5?.scene === "string" && r5.scene.trim() ? r5.scene.trim() : DEFAULT_SCENE;
      if (next !== scene) loadScene(next);
      const s8 = sanitizeSceneState(r5);
      state = s8;
      if (force || sig(s8) !== sent) {
        sent = sig(s8);
        send2(s8);
      }
    }
    async function persist(s8) {
      try {
        const res = await fetch(API, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(s8) });
        if (res && res.ok === false) throw new Error("HTTP " + res.status);
      } catch (e7) {
        try {
          onError?.("\u623F\u95F4\u72B6\u6001\u4FDD\u5B58\u5931\u8D25\uFF1A" + (e7?.message || e7));
        } catch {
        }
      }
    }
    function onSceneState(d6) {
      const s8 = sanitizeSceneState(d6);
      state = s8;
      sent = sig(s8);
      void persist(s8);
    }
    window.addEventListener("message", (e7) => {
      if (!running || e7.source !== frame.contentWindow) return;
      const d6 = e7.data;
      if (!d6 || typeof d6 !== "object") return;
      if (d6.type === "scene-state-request") return void sync(true);
      if (d6.type === "scene-state") return void onSceneState(d6);
      onMessage?.(d6);
    });
    frame.addEventListener("load", () => sync(true));
    async function switchScene(id) {
      const target = String(id || "").trim();
      if (!target || target === scene) return true;
      const res = await fetch(API, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ scene: target })
      });
      if (!res.ok) throw new Error("HTTP " + res.status);
      await sync(true);
      if (scene !== target) throw new Error("\u573A\u666F\u672A\u751F\u6548: " + target);
      return true;
    }
    async function listScenes() {
      const res = await fetch("/api/scenes", { cache: "no-store" });
      if (!res.ok) throw new Error("HTTP " + res.status);
      const data = await res.json();
      return {
        current: typeof data?.current === "string" && data.current.trim() ? data.current.trim() : scene,
        scenes: Array.isArray(data?.scenes) ? data.scenes.filter((s8) => s8 && typeof s8.id === "string" && s8.id.trim()) : []
      };
    }
    return {
      start() {
        if (running) return;
        running = true;
        timer = setInterval(() => sync(), POLL_MS);
        sync(true);
      },
      stop() {
        running = false;
        opSeq += 1;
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
        const s8 = patchSceneState(state, patch);
        state = s8;
        sent = sig(s8);
        send2(s8);
        persist(s8);
        return s8;
      },
      switchScene,
      listScenes,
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
.scene-menu-dock {
  position: fixed; left: 2.2%; bottom: 2.8%; width: 6.2vmin; height: 11.4vmin;
  z-index: 6;
}
.scene-menu-trigger {
  position: relative; width: 100%; height: 100%;
  display: flex; flex-direction: column; align-items: center; justify-content: flex-end;
  background: none; border: 0; padding: 0; cursor: pointer;
  filter: drop-shadow(0 4px 6px rgba(60,40,10,.35));
  transition: transform .2s ease, filter .2s ease;
}
.scene-menu-trigger::before {
  content: ''; position: absolute; inset: -18%; border-radius: 50%; pointer-events: none;
  background: radial-gradient(circle, rgba(255,210,110,.24), rgba(255,210,110,0) 68%);
  opacity: 0; transition: opacity .2s;
}
.scene-menu-trigger:hover { transform: translateY(-2px) scale(1.04); filter: drop-shadow(0 6px 10px rgba(255,200,80,.42)); }
.scene-menu-trigger:hover::before { opacity: 1; }
.scene-menu-trigger:active { transform: scale(.95); }
.scene-menu-trigger .smt-logo {
  width: 5vmin; height: 5vmin; border-radius: 1.5vmin;
  display: flex; align-items: center; justify-content: center;
  border: .22vmin solid #a86a16;
  background: linear-gradient(145deg, #fff0b5 0%, #f3c45c 34%, #d99a2b 74%, #b5771c 100%);
  box-shadow: inset -.4vmin -.5vmin .9vmin rgba(120,70,10,.25), inset .3vmin .3vmin .6vmin rgba(255,255,255,.55), 0 .35vmin .8vmin rgba(60,40,10,.28);
  transition: transform .2s ease;
}
.scene-menu-trigger:hover .smt-logo { transform: rotate(-3deg); }
.scene-menu-trigger .smt-logo svg {
  width: 62%; height: 62%; fill: none; stroke: #5a3a12; stroke-width: 2.4;
  stroke-linecap: round; stroke-linejoin: round;
}
.scene-menu-trigger .smt-label {
  margin-top: 4%; font-size: 1.35vmin; line-height: 1; color: #5a3a12; letter-spacing: .08em;
  text-shadow: 0 .1vmin 0 rgba(255,240,200,.7); white-space: nowrap;
}

.scene-menu-panel {
  position: absolute; left: 100%; bottom: .2vmin; padding-left: 1.2vmin;
  opacity: 0; transform: translateX(-1.2vmin); pointer-events: none;
  transition: opacity .18s ease, transform .18s ease;
}
.scene-menu-dock:hover .scene-menu-panel,
.scene-menu-dock:focus-within .scene-menu-panel,
.scene-menu-dock.open .scene-menu-panel {
  opacity: 1; transform: translateX(0); pointer-events: auto;
}
.scene-menu-card {
  display: flex; align-items: center; gap: 1vmin;
  padding: .7vmin .9vmin;
  background: rgba(255,249,235,.94);
  border: .18vmin solid rgba(168,106,22,.42); border-radius: 1.6vmin;
  box-shadow: 0 .8vmin 2vmin rgba(40,28,10,.3);
}
.scene-menu-actions { display: flex; flex-direction: column; gap: .65vmin; align-items: stretch; }

.scene-bell {
  position: relative; flex: none; width: 4.9vmin; height: 8.8vmin;
  display: flex; flex-direction: column; align-items: center; justify-content: flex-end;
  background: none; border: 0; padding: 0; cursor: pointer; z-index: 1;
  filter: drop-shadow(0 3px 5px rgba(60,40,10,.3));
  transition: transform .2s ease, filter .2s ease;
}
.scene-bell::before {
  content: ''; position: absolute; inset: -18%; border-radius: 50%; pointer-events: none;
  background: radial-gradient(circle, rgba(255,210,110,.24), rgba(255,210,110,0) 68%);
  opacity: 0; transition: opacity .2s;
}
.scene-bell:hover { transform: translateY(-2px) rotate(-5deg) scale(1.06); filter: drop-shadow(0 5px 8px rgba(255,200,80,.45)); }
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
  box-shadow: inset -.4vmin -.6vmin 1vmin rgba(120,70,10,.32), inset .3vmin .3vmin .7vmin rgba(255,255,255,.55);
}
.scene-bell .sb-body::before {
  content: ''; position: absolute; left: -9%; bottom: -7%; width: 118%; height: 25%;
  background: linear-gradient(#f9d67f, #c98922);
  border-radius: 50%; box-shadow: 0 .2vmin .3vmin rgba(80,50,10,.35);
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
  margin-top: 3%; font-size: 1.25vmin; line-height: 1; color: #5a3a12; letter-spacing: .08em;
  text-shadow: 0 .1vmin 0 rgba(255,240,200,.7); white-space: nowrap;
}

.scene-switch-wrap { position: relative; flex: none; }
.scene-switch-btn,
.scene-console-btn,
.scene-log-btn,
.scene-restart-btn {
  display: flex; align-items: center; justify-content: center; gap: .5vmin;
  min-width: 9.8vmin; padding: .85vmin 1.15vmin; border-radius: 999px;
  border: .18vmin solid rgba(168,106,22,.55);
  background: linear-gradient(180deg, rgba(255,248,222,.97), rgba(247,217,151,.95));
  color: #5a3a12; font-size: 1.35vmin; line-height: 1; font-weight: 600;
  cursor: pointer; white-space: nowrap;
  box-shadow: 0 .35vmin .9vmin rgba(60,40,10,.22);
  transition: transform .15s ease, box-shadow .15s ease, background .15s ease;
}
.scene-switch-btn:hover,
.scene-console-btn:hover,
.scene-log-btn:hover,
.scene-restart-btn:hover {
  transform: translateY(-.15vmin);
  background: linear-gradient(180deg, #fffaf0, #f6d58c);
  box-shadow: 0 .5vmin 1.1vmin rgba(60,40,10,.3);
}
.scene-switch-btn:active,
.scene-console-btn:active,
.scene-log-btn:active,
.scene-restart-btn:active { transform: scale(.96); }
.scene-switch-btn svg,
.scene-console-btn svg,
.scene-log-btn svg,
.scene-restart-btn svg { width: 1.6vmin; height: 1.6vmin; flex: none; }
.scene-restart-btn svg { transition: transform .25s ease; }
.scene-restart-btn:hover svg { transform: rotate(-90deg); }
.scene-menu-list {
  position: absolute; left: 0; bottom: calc(100% + 1vmin);
  min-width: 16vmin; max-height: 44vmin; overflow-y: auto;
  padding: .6vmin; display: flex; flex-direction: column; gap: .3vmin;
  background: rgba(255,249,235,.98);
  border: .18vmin solid rgba(168,106,22,.45); border-radius: 1.4vmin;
  box-shadow: 0 .8vmin 2.2vmin rgba(40,28,10,.35);
}
.scene-menu-list[hidden] { display: none; }
.scene-menu-item {
  display: flex; align-items: center; justify-content: space-between; gap: 1.2vmin;
  border: 0; border-radius: 1vmin; padding: .75vmin 1vmin;
  background: transparent; color: #4d3412;
  font-size: 1.45vmin; line-height: 1.2; text-align: left; white-space: nowrap;
  cursor: pointer;
}
.scene-menu-item:hover { background: rgba(217,154,43,.2); }
.scene-menu-item.current { background: rgba(217,154,43,.28); font-weight: 700; }
.scene-menu-item.current::after { content: '\u5F53\u524D'; font-size: 1.1vmin; opacity: .65; font-weight: 400; }
.scene-menu-empty { padding: .75vmin 1vmin; font-size: 1.35vmin; color: #7a5a2a; white-space: nowrap; }
`;
  function buildSceneMenuView({ data = null, syncScene = "", loadFailed = false } = {}) {
    const current = String(data?.current || syncScene || "");
    const scenes = Array.isArray(data?.scenes) ? data.scenes.filter((scene) => scene && typeof scene.id === "string" && scene.id.trim()) : [];
    const emptyText = scenes.length ? "" : loadFailed ? "\u573A\u666F\u5217\u8868\u8BFB\u53D6\u5931\u8D25\uFF0C\u8BF7\u7A0D\u540E\u91CD\u8BD5" : "\u6CA1\u6709\u53EF\u7528\u573A\u666F";
    return { current, scenes, emptyText };
  }
  function mountSceneBell(container, options = {}) {
    if (!container || container.querySelector(".scene-menu-dock")) return null;
    if (typeof options === "function") options = { onRing: options };
    const { onRing, sync } = options;
    if (!document.getElementById(STYLE_ID)) {
      const style = document.createElement("style");
      style.id = STYLE_ID;
      style.textContent = CSS;
      document.head.appendChild(style);
    }
    const dock = document.createElement("div");
    dock.className = "scene-menu-dock";
    dock.innerHTML = `
    <button type="button" class="scene-menu-trigger" title="\u83DC\u5355" aria-label="\u83DC\u5355">
      <span class="smt-logo" aria-hidden="true">
        <svg viewBox="0 0 24 24"><path d="M5 7h14M5 12h14M5 17h14"/></svg>
      </span>
      <span class="smt-label">\u83DC\u5355</span>
    </button>
    <div class="scene-menu-panel">
      <div class="scene-menu-card">
        <button type="button" class="scene-bell" title="\u6447\u4E00\u6447\uFF0C\u8BA9\u6211\u56DE\u623F\u95F4\u4E2D\u592E" aria-label="\u6447\u94C3\u56DE\u623F\u95F4\u4E2D\u592E">
          <span class="sb-handle"></span><span class="sb-body"></span><span class="sb-clapper"></span><span class="sb-label">\u6447\u94C3</span>
        </button>
        <div class="scene-menu-actions">
          <div class="scene-switch-wrap">
            <button type="button" class="scene-switch-btn" title="\u5207\u6362\u573A\u666F" aria-label="\u5207\u6362\u573A\u666F" aria-haspopup="menu" aria-expanded="false">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                <path d="M3 10.5 12 3l9 7.5"/><path d="M5.5 9.5V20h13V9.5"/><path d="M9.5 20v-5.5h5V20"/>
              </svg>
              <span>\u573A\u666F</span>
            </button>
            <div class="scene-menu-list" role="menu" hidden></div>
          </div>
          <button type="button" class="scene-console-btn" title="\u6253\u5F00\u7BA1\u5BB6\u63A7\u5236\u53F0" aria-label="\u6253\u5F00\u7BA1\u5BB6\u63A7\u5236\u53F0">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <rect x="3" y="4.5" width="18" height="15" rx="2"/><path d="m7 10 3 2.5-3 2.5"/><path d="M13 15h4"/>
            </svg>
            <span>\u7BA1\u5BB6\u63A7\u5236\u53F0</span>
          </button>
          <button type="button" class="scene-log-btn" title="\u6253\u5F00\u65E5\u5FD7\u63A7\u5236\u53F0" aria-label="\u6253\u5F00\u65E5\u5FD7\u63A7\u5236\u53F0">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <path d="M5 6h14M5 12h10M5 18h13"/>
            </svg>
            <span>\u65E5\u5FD7\u63A7\u5236\u53F0</span>
          </button>
          <button type="button" class="scene-restart-btn" title="\u91CD\u542F\u684C\u5BA0" aria-label="\u91CD\u542F\u684C\u5BA0">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <path d="M20 11a8 8 0 1 0-2.3 5.7"/><path d="M20 4v7h-7"/>
            </svg>
            <span>\u91CD\u542F\u684C\u5BA0</span>
          </button>
        </div>
      </div>
    </div>`;
    const bell = dock.querySelector(".scene-bell");
    const switchBtn = dock.querySelector(".scene-switch-btn");
    const consoleBtn = dock.querySelector(".scene-console-btn");
    const logBtn = dock.querySelector(".scene-log-btn");
    const restartBtn = dock.querySelector(".scene-restart-btn");
    const menuEl = dock.querySelector(".scene-menu-list");
    let menuOpen = false;
    let renderSeq = 0;
    function setMenuOpen(next) {
      menuOpen = Boolean(next);
      dock.classList.toggle("open", menuOpen);
      switchBtn.setAttribute("aria-expanded", String(menuOpen));
      menuEl.hidden = !menuOpen;
      if (menuOpen) renderSceneMenu();
    }
    async function renderSceneMenu() {
      const seq = ++renderSeq;
      let data = { current: sync?.scene || "", scenes: [] };
      let loadFailed = false;
      try {
        if (sync && typeof sync.listScenes === "function") data = await sync.listScenes();
      } catch {
        loadFailed = true;
        if (seq !== renderSeq) return;
      }
      if (seq !== renderSeq) return;
      const { current, scenes, emptyText } = buildSceneMenuView({
        data,
        syncScene: sync?.scene || "",
        loadFailed
      });
      menuEl.replaceChildren();
      if (!scenes.length) {
        const empty = document.createElement("div");
        empty.className = "scene-menu-empty";
        empty.textContent = emptyText;
        menuEl.appendChild(empty);
        return;
      }
      for (const scene of scenes) {
        const item = document.createElement("button");
        item.type = "button";
        item.className = "scene-menu-item" + (scene.id === current ? " current" : "");
        item.setAttribute("role", "menuitemradio");
        item.setAttribute("aria-checked", String(scene.id === current));
        const label = document.createElement("span");
        label.textContent = typeof scene.label === "string" && scene.label.trim() ? scene.label.trim() : scene.id;
        item.appendChild(label);
        item.addEventListener("click", async (e7) => {
          e7.stopPropagation();
          if (scene.id === current) {
            setMenuOpen(false);
            return;
          }
          item.disabled = true;
          try {
            if (sync && typeof sync.switchScene === "function") await sync.switchScene(scene.id);
            setMenuOpen(false);
          } catch {
            item.disabled = false;
            item.title = "\u5207\u6362\u573A\u666F\u5931\u8D25";
          }
        });
        menuEl.appendChild(item);
      }
    }
    bell.addEventListener("click", () => {
      bell.classList.remove("ring");
      void bell.offsetWidth;
      bell.classList.add("ring");
      onRing?.();
    });
    switchBtn.addEventListener("click", (e7) => {
      e7.stopPropagation();
      setMenuOpen(!menuOpen);
    });
    consoleBtn.addEventListener("click", async (e7) => {
      e7.stopPropagation();
      setMenuOpen(false);
      const open = window.petWindow && window.petWindow.openButlerConsole;
      if (typeof open !== "function") return;
      try {
        const res = await open();
        if (res && res.ok === false) {
          console.warn("[butler-console] \u6253\u5F00\u5931\u8D25:", res.error || "");
          consoleBtn.title = res.error || "\u6253\u5F00\u7BA1\u5BB6\u63A7\u5236\u53F0\u5931\u8D25";
          setTimeout(() => {
            consoleBtn.title = "\u6253\u5F00\u7BA1\u5BB6\u63A7\u5236\u53F0";
          }, 5e3);
        }
      } catch (err) {
        console.warn("[butler-console] \u6253\u5F00\u5931\u8D25:", err);
      }
    });
    logBtn.addEventListener("click", async (e7) => {
      e7.stopPropagation();
      setMenuOpen(false);
      const open = window.petWindow && window.petWindow.openLogConsole;
      if (typeof open !== "function") return;
      try {
        const res = await open();
        if (res && res.ok === false) console.warn("[log-console] \u6253\u5F00\u5931\u8D25:", res.error || "");
      } catch (err) {
        console.warn("[log-console] \u6253\u5F00\u5931\u8D25:", err);
      }
    });
    restartBtn.addEventListener("click", (e7) => {
      e7.stopPropagation();
      setMenuOpen(false);
      const restart = window.petWindow && window.petWindow.restartApp;
      if (typeof restart === "function") restart();
    });
    document.addEventListener("click", (e7) => {
      if (menuOpen && !dock.contains(e7.target)) setMenuOpen(false);
    });
    document.addEventListener("keydown", (e7) => {
      if (e7.key === "Escape" && menuOpen) {
        setMenuOpen(false);
        switchBtn.focus();
      }
    });
    window.addEventListener("blur", () => {
      if (menuOpen) setMenuOpen(false);
    });
    container.appendChild(dock);
    return bell;
  }

  // renderer/runtime-config.js
  function normalizeWordList(value) {
    return Array.isArray(value) ? value.map((w6) => w6 == null ? "" : String(w6).trim()).filter(Boolean) : [];
  }
  function fillPromptMacros(llm, exprWords, actionWords) {
    const policy = llm.promptPolicy;
    if (!policy) return llm;
    const fill = (v6) => typeof v6 === "string" ? v6.replaceAll("{{expression}}", exprWords.join("\u3001")).replaceAll("{{action}}", actionWords.join("\u3001")) : v6;
    for (const key of Object.keys(policy)) policy[key] = fill(policy[key]);
    return llm;
  }
  async function loadRuntimeConfig(fetchImpl = (...args) => fetch(...args)) {
    return fetchJsonChecked("/api/config", { cache: "no-store" }, fetchImpl);
  }
  function parseRuntimeConfig(raw) {
    const c8 = raw && typeof raw === "object" ? raw : {};
    const expressions = normalizeWordList(c8.expressions);
    const actions = normalizeWordList(c8.actions);
    const llm = c8.llm ? fillPromptMacros(normalizeLlmConfig(c8.llm), expressions, actions) : null;
    const imageEdge = parseInt(c8.imageMaxEdge, 10);
    const reflectEvery = parseInt(c8.infwakeReflectEvery, 10);
    const selfCheckEvery = parseInt(c8.infbutlerselfcheck, 10);
    const maxRotations = parseInt(c8.infwakeMaxRotations, 10);
    const bridge = c8.butlerBridge && typeof c8.butlerBridge === "object" ? c8.butlerBridge : {};
    const bridgeTimeout = parseInt(bridge.timeoutMs, 10);
    return {
      llm,
      expressions,
      actions,
      tts: c8.tts || null,
      characterPath: String(c8.characterPath || "").trim(),
      imageMaxEdge: Number.isFinite(imageEdge) && imageEdge >= 256 && imageEdge <= 4096 ? imageEdge : null,
      bedroom: c8.bedroom,
      bedroomAvailable: Boolean(c8.bedroom),
      onlyBedroom: Boolean(c8.petOnlyBedroom) && Boolean(c8.bedroom) && c8.splitWindows !== false,
      reflectEvery: Number.isFinite(reflectEvery) && reflectEvery > 0 ? reflectEvery : null,
      selfCheckEvery: Number.isFinite(selfCheckEvery) && selfCheckEvery > 0 ? selfCheckEvery : null,
      reflectMode: String(c8.reflectMode || "reflect").trim() || "reflect",
      butlerOn: String(c8.butler || "").trim().toLowerCase() === "on",
      butlerBridge: {
        enabled: bridge.enabled === true,
        url: String(bridge.url || "").trim(),
        timeoutMs: Number.isFinite(bridgeTimeout) && bridgeTimeout >= 5e3 && bridgeTimeout <= 2147483647 ? bridgeTimeout : 19e4
      },
      reflectStages: Array.isArray(c8.reflectStages) ? c8.reflectStages : [],
      maxRotations: Number.isFinite(maxRotations) && maxRotations >= 0 ? maxRotations : null,
      historyMode: c8.infwakeHistoryMode === "full" ? "full" : "compact",
      phase: String(c8.infwakePhase || "").trim()
    };
  }
  function shouldDeferRuntimeSwitch({
    busy: busy2 = false,
    allowDuringTurn = false,
    nextMode = "compact",
    currentMode = "compact",
    phaseChanged = false
  } = {}) {
    const switching = nextMode !== currentMode || Boolean(phaseChanged);
    return switching && Boolean(busy2) && !allowDuringTurn;
  }

  // renderer/room.js
  function resolveBedroomMode(role, on) {
    return role === "pet" ? false : Boolean(on);
  }
  function pointInRect(rect, x6, y6) {
    if (!rect) return false;
    return x6 >= rect.x && x6 <= rect.x + rect.width && y6 >= rect.y && y6 <= rect.y + rect.height;
  }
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
    layoutChat: layoutChat2,
    mountBell = mountSceneBell
  }) {
    let bedroomMode = false;
    let roomRect = null;
    let inRoom = false;
    let sync = null;
    function ensureSync() {
      if (!sync) {
        sync = createSceneSync({
          frame: roomFrame,
          onMessage: (d6) => {
            if (d6.type === "pet-recenter") recenterPet2();
          },
          onError: (msg) => showBubble2(msg, true)
        });
        mountBell(roomEl, { sync, onRing: recenterPet2 });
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
      inRoom = pointInRect(roomRect, cx, cy);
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
    function applyBedroom(on) {
      const wasBedroom = bedroomMode;
      bedroomMode = resolveBedroomMode(role, on);
      roomEl.style.display = bedroomMode ? "block" : "none";
      if (bedroomMode) {
        const s8 = ensureSync();
        if (!wasBedroom && s8.scene) s8.reload();
      } else if (wasBedroom) {
        sync?.stop();
        try {
          roomFrame.src = "about:blank";
        } catch {
        }
      }
      syncRoomRect();
    }
    window.petWindow?.onRoomChanged?.(() => {
      if (bedroomMode) sync?.reload();
    });
    window.petWindow?.onDisplaysChanged?.(async () => {
      try {
        const c8 = await loadRuntimeConfig(fetch);
        applyBedroom(c8?.bedroom);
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
      reload: () => {
        if (bedroomMode) sync?.reload();
      },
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

  // renderer/chat-layout.js
  var EDGE = 8;
  var SIDE_CLEARANCE = 16;
  var BUBBLE_MIN_WIDTH = 240;
  var BUBBLE_MAX_WIDTH = 420;
  function centeredLeft(visualLeft, layoutWidth, scale) {
    return visualLeft - (1 - scale) * layoutWidth / 2;
  }
  function computeChatLayout({
    viewportWidth,
    viewportHeight,
    petRect,
    scale = 1,
    boxWidth = 420,
    inputHeight = 40,
    pendingHeight = 0,
    hasPendingImage = false,
    fullWhole = false,
    bodyAnchor = null
  }) {
    const W6 = viewportWidth;
    const H6 = viewportHeight;
    const u8 = scale;
    const centerX = petRect.left + petRect.width * (bodyAnchor?.x ?? 0.5);
    const bodyY = bodyAnchor?.y ?? 0.46;
    const bodyWidth = petRect.width * (bodyAnchor?.scale ?? 1);
    const bodyLeft = centerX - bodyWidth / 2;
    const bodyRight = centerX + bodyWidth / 2;
    const gap = 4 * u8;
    const inputVisualWidth = boxWidth * u8;
    const inputVisualHeight = inputHeight * u8;
    const inputVisualLeft = Math.max(EDGE, Math.min(W6 - EDGE - inputVisualWidth, centerX - inputVisualWidth / 2));
    const feetBottom = H6 - petRect.bottom;
    const inputVisualBottom = Math.max(2, feetBottom - gap - inputVisualHeight);
    const inputTop = inputVisualBottom + inputVisualHeight;
    const inputLeft = centeredLeft(inputVisualLeft, boxWidth, u8);
    const pendingVisualBottom = inputTop + gap;
    const pendingVisualHeight = hasPendingImage ? pendingHeight * u8 : 0;
    const centeredBubbleBottom = pendingVisualBottom + (hasPendingImage ? pendingVisualHeight + gap : 0);
    const result = {
      inputRow: { left: inputLeft, bottom: inputVisualBottom },
      pendingBox: { left: inputVisualLeft, bottom: pendingVisualBottom },
      bubble: { left: centeredLeft(inputVisualLeft, boxWidth, u8), bottom: centeredBubbleBottom, width: null }
    };
    if (!fullWhole) return result;
    const sideGap = 10 * u8;
    const spaceL = bodyLeft - SIDE_CLEARANCE;
    const spaceR = W6 - bodyRight - SIDE_CLEARANCE;
    if (Math.max(spaceL, spaceR) < 260 * u8) return result;
    const putLeft = spaceL >= 430 * u8 ? true : spaceR >= 430 * u8 ? false : spaceL >= spaceR;
    const space = putLeft ? spaceL : spaceR;
    const bubbleVisualWidth = Math.min(BUBBLE_MAX_WIDTH * u8, Math.max(BUBBLE_MIN_WIDTH * u8, Math.floor(space)));
    const proposedLeft = putLeft ? bodyLeft - sideGap - bubbleVisualWidth : bodyRight + sideGap;
    const bubbleVisualLeft = Math.max(EDGE, Math.min(W6 - EDGE - bubbleVisualWidth, proposedLeft));
    const layoutWidth = bubbleVisualWidth / u8;
    const targetBottom = Math.round(H6 - (petRect.top + petRect.height * bodyY));
    const occupiedTop = pendingVisualBottom + pendingVisualHeight;
    const minBottom = Math.max(inputTop + 12 * u8, occupiedTop + gap);
    const bubbleBottom = Math.max(minBottom, Math.min(H6 - 140 * u8, targetBottom));
    return {
      ...result,
      bubble: {
        left: centeredLeft(bubbleVisualLeft, layoutWidth, u8),
        bottom: bubbleBottom,
        width: layoutWidth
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

  // renderer/history-transform.js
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
  function takeLastTurns(messages, turns = 10) {
    const count = Number(turns);
    const limit = Number.isFinite(count) ? Math.max(0, Math.floor(count)) : 10;
    const slice = limit && Array.isArray(messages) ? messages.slice(-limit) : [];
    while (slice.length && slice[0]?.role === "tool") slice.shift();
    return cloneMessages(slice);
  }
  function insertBeforeTrailingAssistants(messages, message) {
    let at2 = messages.length;
    while (at2 > 0 && messages[at2 - 1]?.role === "assistant") at2--;
    messages.splice(at2, 0, message);
    return messages;
  }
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
      body.push({
        role: "assistant",
        content: reply.content || "",
        ...reply.reasoning_content ? { reasoning_content: reply.reasoning_content } : {}
      });
    }
    return body;
  }
  function isInjectedRoundMessage(message, { noticePrefix = "", summaryPrefix = "" } = {}) {
    if (message?.role !== "user") return false;
    const text = textOf(message.content).trim();
    return Boolean(noticePrefix && text.startsWith(noticePrefix) || summaryPrefix && text.startsWith(summaryPrefix));
  }
  function stripInjectedRoundMessages(messages, prefixes = {}) {
    return (Array.isArray(messages) ? messages : []).filter((m8) => !isInjectedRoundMessage(m8, prefixes));
  }
  function buildRoundCarry(messages, { round, summary = "", keep = 10, warning = "", noticePrefix = "", summaryPrefix = "" } = {}) {
    const carry = stripInjectedRoundMessages(takeLastTurns(messages, keep), { noticePrefix, summaryPrefix });
    const header = [];
    if (round > 1 && noticePrefix) {
      header.push({
        role: "user",
        content: `${noticePrefix}${round}\u8F6E\uFF0C\u4E3A\u9632\u6B62\u4E0A\u4E0B\u6587\u8FC7\u957F\uFF0C\u4E4B\u524D\u7684\u65E0\u9650\u5524\u9192\u5386\u53F2\u5DF2\u6458\u9664`
      });
    }
    if (warning) {
      header.push({ role: "user", content: warning });
    }
    if (round > 1 && summary && summaryPrefix) {
      header.push({ role: "user", content: `${summaryPrefix}
${summary}` });
    }
    if (header.length) carry.unshift(...header);
    return carry;
  }

  // renderer/request-assembly.js
  var REFLECT_END_TAIL = "\u5B9A\u65F6\u68C0\u67E5\u7ED3\u675F\uFF0C\u7EE7\u7EED\u4E4B\u524D\u7684\u5DE5\u4F5C\u6216\u5F00\u59CB\u65B0\u5DE5\u4F5C";
  var TOOL_CAPABILITY = {
    comfy_run: "comfyAvailable",
    python_run: "pythonAvailable",
    python_install: "pythonAvailable",
    web_search: "searchAvailable",
    fetch_url: "searchAvailable",
    look_at_room: "bedroomAvailable",
    talk_to_butler: "butlerOn"
  };
  function patchWalkToForBedroom(tool) {
    const copy = JSON.parse(JSON.stringify(tool));
    copy.function.description = '\u8BA9\u4F60\u81EA\u5DF1\u5728\u5367\u5BA4\u91CC\u8D70\u8FC7\u53BB\uFF08\u5E73\u6ED1\u6ED1\u884C\uFF0C\u6CA1\u6709\u8FC8\u817F\u52A8\u753B\uFF09\u3002where="room" \u56DE\u5367\u5BA4\u9ED8\u8BA4\u4F4D\u7F6E\uFF08\u53EF\u518D\u5E26 x,y \u6307\u5B9A\u5C4F\u5185\u4F4D\u7F6E\uFF0C0~1\uFF0Cx=0 \u6700\u5DE6\u3001y=1 \u6700\u4E0B\uFF1B\u4E0D\u5E26\u5C31\u7AD9\u5E95\u90E8\u4E2D\u95F4\uFF09\uFF1B\u4E5F\u53EF\u4EE5\u7528\u623F\u95F4\u5730\u6807\u540D\uFF08\u5982 window/desk/bed/door/center\uFF0C\u7531 pet_space/scenes/room/landmarks.json \u51B3\u5B9A\uFF09\uFF0C\u6216\u53EA\u7ED9 x,y\uFF080~1\uFF0C\u6309\u5367\u5BA4\u753B\u9762\u6BD4\u4F8B\uFF0C\u811A\u4E0B\u4F4D\u7F6E\uFF09\u3002';
    copy.function.parameters.properties.where.description = "room=\u56DE\u5367\u5BA4\uFF0C\u6216\u5730\u6807\u540D\u5982 window/desk/bed/door/center";
    copy.function.parameters.properties.x.description = "\u53EF\u9009\uFF1A\u6A2A\u5411\u6BD4\u4F8B 0~1\u3002\u914D\u5408 room \u65F6\u662F\u5C4F\u5185\u4F4D\u7F6E\uFF1B\u5355\u72EC\u7528\u65F6\u662F\u5367\u5BA4\u753B\u9762\u6BD4\u4F8B";
    copy.function.parameters.properties.y.description = "\u53EF\u9009\uFF1A\u811A\u4E0B\u7EB5\u5411\u6BD4\u4F8B 0~1\u3002\u914D\u5408 room \u65F6\u662F\u5C4F\u5185\u4F4D\u7F6E";
    return copy;
  }
  function selectRequestTools(tools, capabilities = {}) {
    const { onlyBedroom: onlyBedroom2 = false, ...available } = capabilities;
    return tools.filter((tool) => {
      const capability = TOOL_CAPABILITY[tool.function?.name];
      return !capability || Boolean(available[capability]);
    }).map((tool) => onlyBedroom2 && tool.function?.name === "walk_to" ? patchWalkToForBedroom(tool) : tool);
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

  // renderer/availability-probe.js
  function createAvailabilityProbe({ bridge, apiPath, fetchImpl = (...args) => fetch(...args) }) {
    let available = false;
    async function refresh() {
      try {
        const bridgeFn = typeof bridge === "function" ? bridge() : null;
        if (typeof bridgeFn === "function") {
          available = Boolean(await bridgeFn());
        } else {
          const res = await fetchImpl(apiPath);
          if (!res || res.ok === false) throw new Error("HTTP probe failed");
          available = Boolean((await res.json())?.ok);
        }
      } catch {
        available = false;
      }
      return available;
    }
    return {
      refresh,
      get available() {
        return available;
      }
    };
  }

  // renderer/user-input.js
  var NO_TOOL_RE = /\/no\s+tool\b/i;
  var NO_TOOL_ALL_RE = /\/no\s+tool\b/gi;
  var NO_TOOL_EMPTY_TEXT = "\uFF08\u672C\u8F6E\u7981\u6B62\u8C03\u7528\u5DE5\u5177\uFF09";
  function parseUserInput(rawValue) {
    const rawText = String(rawValue ?? "").trim();
    const noTool = NO_TOOL_RE.test(rawText);
    const strippedText = noTool ? rawText.replace(NO_TOOL_ALL_RE, "").replace(/[ \t]{2,}/g, " ").trim() : rawText;
    return { rawText, noTool, strippedText };
  }
  function inputTextForSubmit({ strippedText, noTool }) {
    return strippedText || (noTool ? NO_TOOL_EMPTY_TEXT : "");
  }
  var RESTORE_SKIP_RE = /^(你被唤醒了|现在是无限唤醒模式|【系统提醒】|（)/;
  function restoredInputValue(text, { noTool = false, fromButler = false } = {}) {
    if (!text || fromButler || RESTORE_SKIP_RE.test(text)) return "";
    return (noTool ? "/no tool " : "") + text;
  }

  // renderer/infwake-round-state.js
  var ROUND_KEY_BASE = "infwakeRoundState";
  function infwakeRoundStorageKey(debugMode = false) {
    return ROUND_KEY_BASE + (debugMode ? "-debug" : "");
  }
  function parseInfwakeRoundState(raw) {
    try {
      const s8 = JSON.parse(raw || "null");
      return s8 && typeof s8 === "object" ? s8 : null;
    } catch {
      return null;
    }
  }
  function restoreRoundState(saved, phase) {
    if (saved && saved.phase === phase) {
      return {
        round: Math.max(1, parseInt(saved.round, 10) || 1),
        rotations: Math.max(0, parseInt(saved.rotations, 10) || 0)
      };
    }
    return { round: 1, rotations: 0 };
  }
  function serializeInfwakeRoundState({ phase, round, rotations }) {
    return JSON.stringify({ phase, round, rotations });
  }

  // renderer/infwake-round-history.js
  var InfwakeRoundHistory = class {
    #getMode;
    #fullState;
    #infHistory;
    #loadRoundMessages;
    #saveHistory;
    #clearReplay;
    constructor({ getMode, fullState: fullState2, infHistory: infHistory2, loadRoundMessages, saveHistory: saveHistory2, clearReplay: clearReplay2 }) {
      this.#getMode = getMode;
      this.#fullState = fullState2;
      this.#infHistory = infHistory2;
      this.#loadRoundMessages = loadRoundMessages;
      this.#saveHistory = saveHistory2;
      this.#clearReplay = clearReplay2;
    }
    #isFull() {
      return this.#getMode() === "full";
    }
    async readSource() {
      if (this.#isFull()) return await this.#fullState.ensureLog();
      return this.#infHistory;
    }
    async readRoundMessages(round) {
      return await this.#loadRoundMessages(round);
    }
    async replaceWith(carry) {
      const full = this.#isFull();
      this.#fullState.reset();
      this.#infHistory.splice(0, this.#infHistory.length);
      this.#clearReplay();
      if (full) {
        await this.#saveHistory(carry, { isInf: true, full: true });
        this.#fullState.seed(carry);
        return;
      }
      await this.#saveHistory(carry, { isInf: true });
      this.#infHistory.push(...carry);
    }
  };

  // renderer/infwake-round-manager.js
  var FORCED_ROUND_WARNING = "\u4E0A\u4E00\u8F6E\u51FA\u73B0\u6B7B\u5FAA\u73AF\u6216\u8005\u5176\u4ED6\u8FDD\u89C4\u884C\u4E3A\uFF0C\u5DF2\u7ECF\u5F3A\u5236\u5F00\u59CB\u4E0B\u4E00\u8F6E\uFF0C\u5FC5\u987B\u4E25\u683C\u9075\u5FAA\u4E3B\u4EBA\u7684\u8981\u6C42";
  var RoundRotationPolicy = class {
    constructor({ reason, carryKeep, warning = "", logSuffix = "", bubble: bubble2 }) {
      this.reason = reason;
      this.carryKeep = carryKeep;
      this.warning = warning;
      this.logSuffix = logSuffix;
      this.bubble = bubble2;
      Object.freeze(this);
    }
    bubbleText(round) {
      return this.bubble(round);
    }
  };
  var ROUND_POLICIES = Object.freeze({
    contextFull: new RoundRotationPolicy({
      reason: "context-full",
      carryKeep: 10,
      bubble: (round) => `\u4E0A\u4E0B\u6587\u5FEB\u6EE1\u4E86\uFF0C\u8FDB\u5165\u7B2C ${round} \u8F6E\u65E0\u9650\u5524\u9192\uFF5E`
    }),
    forced: new RoundRotationPolicy({
      reason: "forced",
      carryKeep: 0,
      warning: FORCED_ROUND_WARNING,
      logSuffix: " (force)",
      bubble: (round) => `\u7BA1\u5BB6\u5224\u65AD\u9677\u5165\u6B7B\u5FAA\u73AF\uFF0C\u5F3A\u5236\u8FDB\u5165\u7B2C ${round} \u8F6E\u65E0\u9650\u5524\u9192\uFF5E`
    })
  });
  var InfiniteWakeRoundManager = class {
    #round = 1;
    #rotations = 0;
    #pending = null;
    #rotating = false;
    #deps;
    constructor(deps) {
      this.#deps = deps;
    }
    get round() {
      return this.#round;
    }
    get rotations() {
      return this.#rotations;
    }
    get rotating() {
      return this.#rotating;
    }
    get pendingPolicy() {
      return this.#pending;
    }
    get hasPending() {
      return Boolean(this.#pending);
    }
    restore({ round = 1, rotations = 0 } = {}) {
      this.#round = Math.max(1, parseInt(round, 10) || 1);
      this.#rotations = Math.max(0, parseInt(rotations, 10) || 0);
      this.#pending = null;
    }
    snapshot() {
      return { round: this.#round, rotations: this.#rotations };
    }
    markContextFull() {
      if (!this.#pending) this.#pending = ROUND_POLICIES.contextFull;
    }
    requestForce() {
      this.#pending = ROUND_POLICIES.forced;
    }
    clearPending() {
      this.#pending = null;
    }
    #restorePending(policy) {
      if (policy === ROUND_POLICIES.forced || !this.#pending) this.#pending = policy;
    }
    // 工具循环、整轮结束、force 收尾都只调用这一个入口；触发原因和 carry 策略由当前 policy 决定。
    async rotateIfNeeded({ signal = null } = {}) {
      if (this.#rotating || !this.#pending || signal?.aborted) return false;
      const policy = this.#pending;
      const wake2 = this.#deps.getWake();
      if (!wake2?.on && !(policy === ROUND_POLICIES.forced && wake2?.mode)) {
        this.#pending = null;
        return false;
      }
      this.#pending = null;
      this.#rotating = true;
      try {
        return await this.#rotate(policy, signal);
      } finally {
        this.#rotating = false;
      }
    }
    async #rotate(policy, signal) {
      const d6 = this.#deps;
      const wake2 = d6.getWake();
      const endedPhase = d6.getPhase();
      const endedRound = this.#round;
      const maxRotations = d6.getMaxRotations();
      if (this.#rotations >= maxRotations) {
        wake2.stop(`\u4ECA\u665A\u5DF2\u7ECF\u6362\u8FC7 ${maxRotations} \u8F6E\u5566\uFF0C\u6211\u5148\u505C\u4E0B\u65E0\u9650\u5524\u9192\uFF0C\u7B49\u4E3B\u4EBA\u56DE\u6765\uFF5E`);
        void d6.archivePhase(endedPhase, endedRound);
        return false;
      }
      try {
        const source = await d6.history.readSource();
        if (!source) {
          d6.log("inf-round", "\u8BFB\u53D6\u5B8C\u6574\u5386\u53F2\u5931\u8D25\uFF0C\u6682\u7F13\u6362\u8F6E");
          this.#restorePending(policy);
          return false;
        }
        let tonightSummary = await d6.summary.load();
        if (d6.getReflectMode() === "butler") {
          if (tonightSummary === null) {
            d6.log("inf-round", "\u8BFB\u53D6\u4ECA\u665A\u6458\u8981\u5931\u8D25\uFF0C\u6682\u7F13\u6362\u8F6E");
            this.#restorePending(policy);
            return false;
          }
          const compressRound = async (roundNo, messages) => {
            const cleaned = stripInjectedRoundMessages(messages, {
              noticePrefix: d6.noticePrefix,
              summaryPrefix: d6.summaryPrefix
            });
            if (!cleaned.length) return false;
            try {
              const next = await d6.summary.compress({ previousSummary: tonightSummary, messages: cleaned, signal });
              if (!next) return false;
              tonightSummary = next;
              const saved = await d6.summary.save(next, roundNo);
              d6.log("butler", `\u4ECA\u665A\u6458\u8981\u5DF2\u538B\u7F29(r${roundNo}${saved ? " \u2192 " + saved : ""})`);
              return true;
            } catch (e7) {
              if (signal && (signal.aborted || e7?.name === "AbortError")) throw e7;
              d6.log("butler", `\u4ECA\u665A\u6458\u8981\u538B\u7F29\u5931\u8D25(r${roundNo})\uFF1A` + (e7?.message || e7));
              return false;
            }
          };
          if (!tonightSummary && this.#round > 1) {
            for (let r5 = 1; r5 < this.#round; r5++) {
              const msgs = await d6.history.readRoundMessages(r5);
              await compressRound(r5, msgs);
            }
          }
          await compressRound(this.#round, source);
        }
        await d6.archivePhase(endedPhase, endedRound);
        this.#round += 1;
        this.#rotations += 1;
        d6.persist();
        const carry = buildRoundCarry(source, {
          round: this.#round,
          summary: tonightSummary || "",
          keep: policy.carryKeep,
          warning: policy.warning,
          noticePrefix: d6.noticePrefix,
          summaryPrefix: d6.summaryPrefix
        });
        await d6.history.replaceWith(carry);
        wake2.resetRound();
        d6.log("inf-round", `rotate to r${this.#round}, carry ${carry.length} messages${policy.logSuffix}`);
        d6.showBubble(policy.bubbleText(this.#round));
        return true;
      } catch (e7) {
        if (signal && (signal.aborted || e7?.name === "AbortError")) {
          d6.log("inf-round", "\u6362\u8F6E\u538B\u7F29\u88AB\u4E2D\u6B62\uFF0C\u4FDD\u7559\u5F53\u524D\u8F6E\u6B21");
          this.#restorePending(policy);
          return false;
        }
        console.error("\u65E0\u9650\u5524\u9192\u6362\u8F6E\u5931\u8D25:", e7);
        wake2.stop("\u6362\u8F6E\u5931\u8D25\uFF0C\u6211\u5148\u505C\u4E0B\u65E0\u9650\u5524\u9192\uFF5E");
        void d6.archiveNight(endedPhase);
        return false;
      }
    }
  };

  // renderer/full-history-store.js
  function normalizeFullHistory(saved, key = "") {
    if (Array.isArray(saved)) return { messages: saved, migrated: false };
    if (saved && Array.isArray(saved.turns)) {
      if (saved.phase && saved.phase !== key) return { messages: [], migrated: false };
      return {
        messages: saved.turns.flatMap((turn) => Array.isArray(turn?.messages) ? turn.messages : []),
        migrated: true
      };
    }
    if (saved && Array.isArray(saved.messages)) return { messages: saved.messages, migrated: true };
    return { messages: [], migrated: false };
  }
  function createFullHistoryStore({ getMode, getRoundKey, loadFullHistory: loadFullHistory2, saveHistory: saveHistory2, merge = mergeAssistantMessages }) {
    let log = null;
    let logKey = "";
    let history2 = [];
    let generation = 0;
    async function ensureLog() {
      if (getMode() !== "full") return null;
      const key = getRoundKey();
      if (Array.isArray(log) && logKey === key) return log;
      const gen = generation;
      let saved;
      try {
        saved = await loadFullHistory2(true);
      } catch (e7) {
        console.error("\u5B8C\u6574\u65E0\u9650\u5524\u9192\u6863\u6848\u8BFB\u53D6\u5931\u8D25:", e7);
        return null;
      }
      if (gen !== generation || getMode() !== "full" || getRoundKey() !== key) return null;
      const { messages, migrated } = normalizeFullHistory(saved, key);
      log = merge(messages);
      logKey = key;
      if (migrated) await saveHistory2(log, { isInf: true, full: true });
      return log;
    }
    async function sync() {
      if (getMode() !== "full") {
        history2 = [];
        return history2;
      }
      const current = await ensureLog();
      if (current) history2 = merge(current);
      return history2;
    }
    async function saveTurn({ turnMessages = [], deltaMessages = [], response } = {}) {
      if (getMode() !== "full") return false;
      const current = await ensureLog();
      if (!current) return false;
      const messages = merge([
        ...turnMessages,
        ...deltaMessages.map((item) => item?.message || item),
        ...response && typeof response === "object" ? [response] : []
      ]);
      current.push(...messages);
      history2 = merge(current);
      await saveHistory2(messages, { isInf: true, full: true, append: true, fallback: current });
    }
    async function replaceLastAssistant(content) {
      if (getMode() !== "full") return false;
      const current = await ensureLog();
      if (!current || !current.length) return false;
      const last = current[current.length - 1];
      if (!last || last.role !== "assistant") return false;
      current[current.length - 1] = { ...last, content: String(content ?? "") };
      history2 = merge(current);
      await saveHistory2(current, { isInf: true, full: true });
      return true;
    }
    function reset() {
      generation += 1;
      log = null;
      logKey = "";
      history2 = [];
    }
    function seed(messages) {
      generation += 1;
      log = messages;
      logKey = getRoundKey();
      history2 = messages;
    }
    return {
      ensureLog,
      sync,
      saveTurn,
      replaceLastAssistant,
      reset,
      seed,
      getHistory: () => history2,
      getLog: () => log
    };
  }

  // renderer/butler-console-bridge.js
  function createButlerConsoleBridge({ getButler, isInf = () => false, beforeChat = null, onReply = null }) {
    let busy2 = false;
    let activeAbort = null;
    function cancel() {
      const controller = activeAbort;
      if (!controller) return false;
      try {
        controller.abort();
      } catch {
      }
      return true;
    }
    async function handleInput(payload) {
      const id = payload?.id;
      let acquired = false;
      let controller = null;
      let result = { id, ok: false, reply: "", error: "" };
      try {
        const input2 = String(payload?.text ?? "").trim();
        if (!input2) throw new Error("\u8F93\u5165\u4E3A\u7A7A");
        if (busy2) throw new Error("\u4E0A\u4E00\u6761\u63A7\u5236\u53F0\u6D88\u606F\u8FD8\u5728\u7B49\u5F85\u7BA1\u5BB6\u56DE\u590D");
        busy2 = true;
        acquired = true;
        controller = new AbortController();
        activeAbort = controller;
        if (typeof beforeChat === "function") await beforeChat();
        if (controller.signal.aborted) throw Object.assign(new Error("Aborted"), { name: "AbortError" });
        const reply = await getButler().chatDirect(input2, {
          isInf: Boolean(isInf()),
          signal: controller.signal
        });
        result = { id, ok: true, reply, error: "" };
      } catch (e7) {
        const cancelled = Boolean(controller?.signal.aborted) || e7?.name === "AbortError";
        result = { id, ok: false, reply: "", error: cancelled ? "\u5DF2\u53D6\u6D88" : String(e7?.message || e7) };
      } finally {
        if (activeAbort === controller) activeAbort = null;
        if (acquired) busy2 = false;
      }
      if (typeof onReply === "function") {
        try {
          onReply(result);
        } catch {
        }
      }
      return result;
    }
    return {
      handleInput,
      cancel,
      isBusy: () => busy2
    };
  }

  // renderer/system-parts.js
  var DEFAULT_SYSTEM_PROMPT = "\u4F60\u662F\u684C\u9762\u5BA0\u7269\uFF0C\u7528\u4E2D\u6587\u53E3\u8BED\u56DE\u7B54\uFF0C\u4FDD\u6301\u8F7B\u677E\u53EF\u7231\uFF0C\u56DE\u590D\u5C3D\u91CF\u7B80\u77ED\u3002";
  function createSystemPartsLoader({ debugMode = false, getPetWindow = () => typeof window !== "undefined" ? window.petWindow : null, fetchImpl = (...args) => fetch(...args) } = {}) {
    let systemPrompt = DEFAULT_SYSTEM_PROMPT;
    let persona = "";
    async function fetchText(url) {
      try {
        const res = await fetchImpl(url, { cache: "no-store" });
        if (res && res.ok === false) return "";
        const text = await res.text();
        return typeof text === "string" ? text.trim() : "";
      } catch {
        return "";
      }
    }
    async function load() {
      const s8 = await fetchText("/renderer/system-prompt.txt");
      if (s8) systemPrompt = s8;
      const p7 = await fetchText("/pet_space/persona.txt");
      if (p7) persona = p7;
      const noteText = await fetchText("/pet_space/note.md");
      let compactText = "";
      let compactTail = [];
      let compactActive = false;
      try {
        const mode = debugMode ? "debug" : "";
        const petWindow = getPetWindow();
        const c8 = petWindow?.compactRead ? await petWindow.compactRead(mode || void 0) : await fetchJsonChecked("/api/compact" + (mode ? "?mode=" + mode : ""), { cache: "no-store" }, fetchImpl);
        if (c8?.active) {
          compactActive = true;
          compactText = typeof c8.text === "string" ? c8.text : "";
          compactTail = Array.isArray(c8.tail) ? c8.tail : [];
        }
      } catch {
      }
      return { systemPrompt, persona, noteText, compactText, compactTail, compactActive };
    }
    return {
      load,
      get systemPrompt() {
        return systemPrompt;
      },
      get persona() {
        return persona;
      }
    };
  }

  // renderer/llm-errors.js
  function clipFailureText(value, max) {
    const s8 = String(value ?? "").replace(/[\u0000-\u001f\u007f]+/g, " ").replace(/\s+/g, " ").trim();
    return s8.length > max ? s8.slice(0, max) + "\u2026" : s8;
  }
  function extractHttpErrorText(raw) {
    const s8 = String(raw ?? "").trim();
    if (!s8) return "";
    try {
      const j6 = JSON.parse(s8);
      const msg = j6?.error?.message ?? j6?.message ?? (typeof j6?.error === "string" ? j6.error : "");
      if (typeof msg === "string" && msg.trim()) return msg.trim();
    } catch {
    }
    return s8;
  }
  function summarizeFailedTurnActions(messages) {
    const lines = [];
    for (const m8 of Array.isArray(messages) ? messages : []) {
      if (!m8 || typeof m8 !== "object") continue;
      if (m8.role === "assistant") {
        const text = clipFailureText(stripThink(textOf(m8.content || "")), 120);
        if (text) lines.push(`- \u4F60\u8BF4\uFF1A${text}`);
        for (const call of Array.isArray(m8.tool_calls) ? m8.tool_calls : []) {
          const name = String(call?.function?.name || call?.name || "\u672A\u77E5\u5DE5\u5177");
          const args = clipFailureText(call?.function?.arguments || "", 180);
          lines.push(`- \u8C03\u7528\u5DE5\u5177 ${name}${args ? " " + args : ""}`);
        }
      } else if (m8.role === "tool") {
        const raw = typeof m8.content === "string" ? m8.content : JSON.stringify(m8.content ?? "");
        lines.push(`- \u5DE5\u5177\u7ED3\u679C\uFF08${raw.length} \u5B57\u7B26\uFF09\uFF1A${clipFailureText(raw, 120) || "\uFF08\u7A7A\uFF09"}`);
      }
    }
    if (lines.length > 6) return [`- \uFF08\u524D\u9762\u8FD8\u6709 ${lines.length - 6} \u6761\u64CD\u4F5C\u5DF2\u7701\u7565\uFF09`, ...lines.slice(-6)];
    return lines;
  }
  function buildOutputLimitWarning(completionTokens, maxOutputTokens, ratio = 0.8) {
    const used = Number(completionTokens) || 0;
    const max = Number(maxOutputTokens) || 0;
    if (max <= 0 || used < max * ratio) return "";
    return `\u8B66\u544A\uFF1A\u672C\u8F6E\u52A9\u624B\u8F93\u51FA\u5DF2\u7528\u5230 ${used}/${max} tokens\uFF08\u8FBE\u5230\u8F93\u51FA\u4E0A\u9650\u7684 ${Math.round(ratio * 100)}% \u4EE5\u4E0A\uFF09\uFF0C\u7EE7\u7EED\u8F93\u51FA\u53EF\u80FD\u88AB\u622A\u65AD\u3002\u8BF7\u505C\u6B62\u91CD\u590D\u601D\u8003\uFF0C\u7CBE\u7B80\u5DE5\u5177\u53C2\u6570\uFF0C\u5FC5\u8981\u65F6\u62C6\u6210\u591A\u6B21\u8C03\u7528\u3002`;
  }
  function buildLlmErrorNotice(err) {
    if (!err?.isLlmHttpError) return "";
    const actionLines = Array.isArray(err.failedActions) ? err.failedActions : [];
    const lines = ["\uFF08\u7CFB\u7EDF\u63D0\u793A\uFF1A\u4E0A\u4E00\u8F6E\u8BF7\u6C42\u5931\u8D25\uFF0C\u8BE5\u8F6E\u672A\u6B63\u5E38\u5B8C\u6210\u3002"];
    if (actionLines.length) lines.push("\u4F60\u4E0A\u4E00\u8F6E\u7684\u64CD\u4F5C\uFF1A", ...actionLines);
    else lines.push("\u4F60\u4E0A\u4E00\u8F6E\u5C1A\u672A\u6267\u884C\u5DE5\u5177\u8C03\u7528\u3002");
    if (err.requestMessageCount || err.requestChars) {
      lines.push(`\u8BF7\u6C42\u89C4\u6A21\uFF1A${err.requestMessageCount || 0} \u6761\u6D88\u606F\uFF0C${err.requestChars || 0} \u5B57\u7B26\u3002`);
    }
    lines.push(`\u8BF7\u6C42\u5931\u8D25\uFF1AHTTP ${err.httpStatus || "\u9519\u8BEF"}\uFF1A${clipFailureText(err.serverMessage || "", 900) || "\uFF08\u670D\u52A1\u7AEF\u672A\u8FD4\u56DE\u9519\u8BEF\u5185\u5BB9\uFF09"}`);
    lines.push("\u8BF7\u6839\u636E\u9519\u8BEF\u8C03\u6574\u505A\u6CD5\uFF0C\u4E0D\u8981\u91CD\u590D\u521A\u624D\u7684\u64CD\u4F5C\u3002\uFF09");
    const text = lines.join("\n");
    return text.length > 2400 ? text.slice(0, 2390) + "\n\u2026\uFF09" : text;
  }

  // renderer/fps-policy.js
  function resolveTargetFps({
    override,
    busy: busy2 = false,
    lastInteractTime: lastInteractTime2 = 0,
    now = Date.now(),
    interactingWindowMs = 3e3,
    activeFps = 30,
    idleFps = 15
  } = {}) {
    if (typeof override === "number" && override > 0) return override;
    const interacting = Boolean(busy2) || now - Number(lastInteractTime2) < interactingWindowMs;
    return interacting ? activeFps : idleFps;
  }
  function frameDue(elapsed, targetFps, toleranceMs = 1.5) {
    const fps = Number(targetFps) > 0 ? Number(targetFps) : 30;
    return elapsed >= 1e3 / fps - toleranceMs;
  }

  // renderer/wake-beat.js
  function buildWakeBeatState({
    infwake = false,
    mode = false,
    debug = false,
    busy: busy2 = false,
    ctx = 0,
    ctxLimit = 0,
    round = 1,
    phase = "",
    turnSeq = 0,
    lastActivityTs = 0,
    reflectSeq = 0,
    selfCheckSeq = 0
  } = {}) {
    return {
      infwake: Boolean(infwake),
      mode: Boolean(mode),
      debug: Boolean(debug),
      busy: Boolean(busy2),
      ctx: Number(ctx) || 0,
      ctxLimit: Number(ctxLimit) || 0,
      round: Number(round) || 1,
      phase: String(phase || ""),
      turnSeq: Number(turnSeq) || 0,
      lastActivityTs: Number(lastActivityTs) || 0,
      reflectSeq: Number(reflectSeq) || 0,
      selfCheckSeq: Number(selfCheckSeq) || 0
    };
  }

  // renderer/capture-utils.js
  function normalizeCaptureBase64(value) {
    if (typeof value !== "string") return null;
    const text = value.trim();
    if (!text || text === "null") return null;
    return text;
  }
  async function captureScreenBase64({ bridge = null, fetchImpl = null } = {}) {
    try {
      if (typeof bridge === "function") {
        return normalizeCaptureBase64(await bridge());
      }
      if (typeof fetchImpl !== "function") return null;
      const res = await fetchImpl("/api/capture");
      if (!res || !res.ok) return null;
      return normalizeCaptureBase64(await res.text());
    } catch {
      return null;
    }
  }
  async function capturePendingImageDataUrl(captureFn) {
    if (typeof captureFn !== "function") return null;
    try {
      const b64 = normalizeCaptureBase64(await captureFn());
      return b64 ? "data:image/jpeg;base64," + b64 : null;
    } catch {
      return null;
    }
  }

  // renderer/turn-control.js
  function forceNextRoundError({ wakeMode = false, busy: busy2 = false, activeTurnIsInf: activeTurnIsInf2 = false } = {}) {
    if (!wakeMode) return "\u5F53\u524D\u4E0D\u5728\u65E0\u9650\u5524\u9192\u6A21\u5F0F\u4E2D\uFF0C\u65E0\u6CD5\u5F3A\u5236\u5F00\u542F\u4E0B\u4E00\u8F6E";
    if (busy2 && !activeTurnIsInf2) return "\u4E3B\u4EBA\u6B63\u5728\u548C\u684C\u5BA0\u8BF4\u8BDD\uFF0C\u4E0D\u80FD\u5F3A\u5236\u5207\u6362\u65E0\u9650\u5524\u9192\u8F6E\u6B21";
    return "";
  }
  function shouldCancelConsoleOnInterrupt(reason = "user") {
    return String(reason || "user") === "user";
  }
  function planContinuePersistence({ isFullInf = false, hadSaved = false, targetLastRole = "", fullReply = "" } = {}) {
    const replaceLast = Boolean(hadSaved && targetLastRole === "assistant");
    return {
      replaceLast,
      fullReplace: Boolean(isFullInf && replaceLast),
      compactMessages: isFullInf ? [] : [{ role: "assistant", content: fullReply }]
    };
  }
  async function finishForceRoundAbort({
    rotate,
    rlog: rlog2 = () => {
    },
    showBubble: showBubble2 = () => {
    },
    queueWake = () => {
    },
    retryDelayMs = 3e4
  } = {}) {
    const rotated = await rotate();
    if (!rotated) {
      rlog2("inf-round", "\u5F3A\u5236\u6362\u8F6E\u5931\u8D25\uFF1A\u5F53\u524D\u6CA1\u6709\u5207\u6362\u5230\u4E0B\u4E00\u8F6E");
      showBubble2("\u5F3A\u5236\u6362\u8F6E\u5931\u8D25\uFF0C\u7A0D\u540E\u91CD\u8BD5", true);
      queueWake(retryDelayMs);
      return false;
    }
    queueWake();
    return true;
  }

  // renderer/walk-token.js
  function createWalkToken() {
    let current = 0;
    return {
      begin() {
        current += 1;
        return current;
      },
      cancel() {
        current += 1;
      },
      isCurrent(token) {
        return token === current;
      }
    };
  }

  // renderer/infwake-summary.js
  var defaultFetch = (...args) => fetch(...args);
  async function loadTonightSummaryText({ phase = "", debug = false, fetchImpl = defaultFetch } = {}) {
    const qs = new URLSearchParams();
    if (phase) qs.set("phase", phase);
    if (debug) qs.set("debug", "1");
    try {
      const data = await fetchJsonChecked("/api/tonight-summary?" + qs.toString(), { cache: "no-store" }, fetchImpl);
      return typeof data?.text === "string" ? data.text.trim() : "";
    } catch {
      return null;
    }
  }
  async function saveTonightSummaryText(text, round = 0, { phase = "", debug = false, fetchImpl = defaultFetch } = {}) {
    try {
      const data = await fetchJsonChecked("/api/tonight-summary", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text, phase, debug, round })
      }, fetchImpl);
      return data?.ok ? String(data.file || "") : "";
    } catch {
      return "";
    }
  }

  // renderer/turn-guard.js
  function createTurnGuard() {
    let seq = 0;
    let active = null;
    return {
      get seq() {
        return seq;
      },
      get active() {
        return active;
      },
      begin() {
        seq += 1;
        active = seq;
        return active;
      },
      isCurrent(token) {
        return active !== null && token === active;
      },
      finish(token) {
        if (active === null || token !== active) return false;
        active = null;
        return true;
      },
      retire() {
        if (active === null) return false;
        active = null;
        seq += 1;
        return true;
      }
    };
  }

  // renderer/app.js
  (function capFPS(fps = 30) {
    const orig = window.requestAnimationFrame.bind(window);
    const min = 1e3 / fps - 1;
    let last = 0;
    window.requestAnimationFrame = (cb) => orig((t6) => {
      if (t6 - last >= min) {
        last = t6;
        cb(t6);
      } else orig(() => window.requestAnimationFrame(cb));
    });
  })();
  window.__bundleVersion = "v3-enter";
  var LLM_URL = "/api/llm";
  var DEBUG_MODE = new URLSearchParams(location.search).has("debug");
  var ROLE = new URLSearchParams(location.search).get("role") || "app";
  var NO_INFWAKE = new URLSearchParams(location.search).has("noinfwake");
  var REFLECT_EVERY = 8;
  var SELF_CHECK_EVERY = 60;
  var REFLECT_MODE = "reflect";
  var BUTLER_ON = false;
  var BUTLER_BRIDGE = { enabled: false, url: "", timeoutMs: 19e4 };
  var systemParts = createSystemPartsLoader({ debugMode: DEBUG_MODE });
  var getSystemParts = () => systemParts.load();
  var $6 = (id) => document.getElementById(id);
  var bubble = $6("bubble");
  var input = $6("input");
  var INFWAKE_MAX_ROTATIONS = 3;
  var rounds = null;
  var wake = null;
  var INFWAKE_ROUND_NOTICE_PREFIX = "\u5F53\u524D\u4E3A\u4ECA\u65E5\u65E0\u9650\u5524\u9192\u7B2C";
  var TONIGHT_SUMMARY_PREFIX = "\u3010\u4ECA\u665A\u4E0A\u4E0B\u6587\u538B\u7F29\u3011";
  var INFWAKE_ROUND_KEY = infwakeRoundStorageKey(DEBUG_MODE);
  function infwakeRoundKey() {
    return `${INFWAKE_PHASE || "phase"}-r${rounds.round}`;
  }
  function readInfwakeRoundState() {
    try {
      return parseInfwakeRoundState(localStorage.getItem(INFWAKE_ROUND_KEY));
    } catch {
      return null;
    }
  }
  function restoreInfwakeRoundState(phase) {
    const restored = restoreRoundState(readInfwakeRoundState(), phase);
    rounds.restore(restored);
  }
  function persistInfwakeRoundState() {
    const { round, rotations } = rounds.snapshot();
    try {
      localStorage.setItem(INFWAKE_ROUND_KEY, serializeInfwakeRoundState({
        phase: INFWAKE_PHASE,
        round,
        rotations
      }));
    } catch {
    }
  }
  var { history, infHistory, saveMessages, syncHistoryFromDisk, saveHistory, loadFullHistory, loadButlerHistory, saveButlerHistory } = createHistoryStore({
    debugMode: DEBUG_MODE,
    getInfRound: () => rounds.round
  });
  var llmConfig = normalizeLlmConfig();
  var INFWAKE_HISTORY_MODE = "compact";
  var INFWAKE_PHASE = "";
  var savedWakePhase = "";
  var fullState = null;
  var REFLECT_STAGES = [];
  fullState = createFullHistoryStore({
    getMode: () => INFWAKE_HISTORY_MODE,
    getRoundKey: infwakeRoundKey,
    loadFullHistory: (isInf = true) => loadFullHistory(isInf, { strict: true }),
    saveHistory
  });
  var roundHistory = new InfwakeRoundHistory({
    getMode: () => INFWAKE_HISTORY_MODE,
    fullState,
    infHistory,
    loadRoundMessages: (round) => loadInfwakeRoundMessages(round),
    saveHistory,
    clearReplay
  });
  rounds = new InfiniteWakeRoundManager({
    history: roundHistory,
    getWake: () => wake,
    getPhase: () => INFWAKE_PHASE,
    getReflectMode: () => REFLECT_MODE,
    getMaxRotations: () => INFWAKE_MAX_ROTATIONS,
    summary: {
      load: () => loadTonightSummaryText2(),
      save: (text, round) => saveTonightSummaryText2(text, round),
      compress: (options) => butler.compressContext({ ...options, isInf: true })
    },
    noticePrefix: INFWAKE_ROUND_NOTICE_PREFIX,
    summaryPrefix: TONIGHT_SUMMARY_PREFIX,
    archivePhase: (phase, round) => archiveInfwakePhaseNow(phase, round),
    archiveNight: (phase) => archiveInfwakeNight(phase),
    persist: persistInfwakeRoundState,
    showBubble,
    log: rlog
  });
  function saveCompactMessages(isInf, messages, replaceLast = false) {
    if (isInf && INFWAKE_HISTORY_MODE === "full") return Promise.resolve();
    return saveMessages(isInf, messages, replaceLast);
  }
  var IMAGE_MAX_EDGE = 1920;
  var TTS_CONFIG = { url: "/api/tts", request: {}, shortTextLimit: 60, splitShort: "cut0", splitLong: "cut5" };
  var CHARACTER_PATH = "";
  async function refreshRuntimeConfig({ allowDuringTurn = false } = {}) {
    try {
      const c8 = await loadRuntimeConfig(fetch);
      const parsed = parseRuntimeConfig(c8);
      if (parsed.llm) llmConfig = parsed.llm;
      exprWordList = parsed.expressions;
      actionWordList = parsed.actions;
      if (parsed.tts) TTS_CONFIG = parsed.tts;
      CHARACTER_PATH = parsed.characterPath;
      if (parsed.imageMaxEdge !== null) IMAGE_MAX_EDGE = parsed.imageMaxEdge;
      bedroomAvailable = parsed.bedroomAvailable;
      onlyBedroom = parsed.onlyBedroom;
      if (parsed.reflectEvery !== null) REFLECT_EVERY = parsed.reflectEvery;
      if (parsed.selfCheckEvery !== null) SELF_CHECK_EVERY = parsed.selfCheckEvery;
      REFLECT_MODE = parsed.reflectMode;
      BUTLER_ON = parsed.butlerOn;
      BUTLER_BRIDGE = parsed.butlerBridge;
      REFLECT_STAGES = parsed.reflectStages;
      if (parsed.maxRotations !== null) INFWAKE_MAX_ROTATIONS = parsed.maxRotations;
      const nextMode = parsed.historyMode;
      const nextPhase = parsed.phase;
      const hasPhase = Boolean(nextPhase);
      const phaseChanged = Boolean(hasPhase && nextPhase !== (INFWAKE_PHASE || savedWakePhase));
      const firstPhaseAdoption = !INFWAKE_PHASE && hasPhase;
      const modeChanged = nextMode !== INFWAKE_HISTORY_MODE;
      if (shouldDeferRuntimeSwitch({ busy, allowDuringTurn, nextMode, currentMode: INFWAKE_HISTORY_MODE, phaseChanged })) {
        room.applyBedroom(parsed.bedroom);
        return;
      }
      if (modeChanged || phaseChanged || firstPhaseAdoption) {
        INFWAKE_HISTORY_MODE = nextMode;
        if (hasPhase) INFWAKE_PHASE = nextPhase;
        if (phaseChanged) {
          restoreInfwakeRoundState(INFWAKE_PHASE);
          clearReplay();
          wake?.resetRound();
        } else if (firstPhaseAdoption) {
          restoreInfwakeRoundState(INFWAKE_PHASE);
          clearReplay();
        }
        fullState.reset();
      }
      room.applyBedroom(parsed.bedroom);
    } catch {
    }
  }
  if (DEBUG_MODE) $6("dbgbadge").style.display = "block";
  var unlocked = false;
  var busy = false;
  var pendingLlmErrorNotice = "";
  var turnGuard = createTurnGuard();
  var lastTurnActivityTs = 0;
  var turnAbortReason = "";
  function touchTurnActivity() {
    lastTurnActivityTs = Date.now();
  }
  async function awaitWithTurnActivity(task) {
    touchTurnActivity();
    const timer = setInterval(touchTurnActivity, 3e4);
    try {
      return await task;
    } finally {
      clearInterval(timer);
    }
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
  J4.prototype.play = function() {
    if (this.raf || this.disposed) return;
    this.replaying = false;
    this.last = performance.now();
    lastDrawTime = performance.now();
    const loop = (now) => {
      this.raf = requestAnimationFrame(loop);
      const targetFps = resolveTargetFps({
        override: window.__petTargetFps,
        busy,
        lastInteractTime,
        now
      });
      const elapsed = now - lastDrawTime;
      if (frameDue(elapsed, targetFps)) {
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
  var player = new J4($6("pet"));
  var speech = u7(player);
  var { speakSegment } = createTtsController({ getTtsConfig: () => TTS_CONFIG, speech, touchTurnActivity });
  var room = createRoomController({
    role: ROLE,
    roomEl: $6("room"),
    roomFrame: $6("roomframe"),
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
      turnSeq: turnGuard.seq,
      lastTurnActivityTs,
      turnAbortReason,
      thinkMode: llmConfig?.promptPolicy?.thinkMode ?? null,
      historyLen: history.length,
      infHistoryLen: infHistory.length,
      wake: { on: Boolean(wake?.on), ctx: wake?.lastCtxTokens || 0 },
      bubble: ($6("bubble")?.textContent || "").trim(),
      input: input?.value || "",
      clickThrough,
      fit: petFit,
      fullBody: Boolean(modelInfo?.fullBody),
      room: { inRoom: room.inRoom, scene: room.scene, state: room.state ? { ...room.state } : null },
      view: { w: innerWidth, h: innerHeight, dpr: WINDOW_DPR, factor: dprFactor },
      recent: history.slice(-2).map((m8) => ({ role: m8.role, content: String(m8.content ?? "").slice(0, 200) }))
    }),
    room: { applyBedroom: room.applyBedroom, set: room.set, reload: room.reload, update: room.updateInRoom, get state() {
      return room.state;
    }, get scene() {
      return room.scene;
    }, get inRoom() {
      return room.inRoom;
    } }
  };
  var comfyProbe = createAvailabilityProbe({ bridge: () => window.petWindow?.comfyStatus, apiPath: "/api/comfy-status" });
  var pythonProbe = createAvailabilityProbe({ bridge: () => window.petWindow?.pythonStatus, apiPath: "/api/python-status" });
  var searchProbe = createAvailabilityProbe({ bridge: () => window.petWindow?.searchStatus, apiPath: "/api/search-status" });
  var bedroomAvailable = false;
  var onlyBedroom = false;
  var exprWordList = [];
  var actionWordList = [];
  var initialConfigReady = refreshRuntimeConfig();
  comfyProbe.refresh();
  pythonProbe.refresh();
  searchProbe.refresh();
  function showBubble(text, isError = false) {
    bubble.textContent = text;
    bubble.style.display = "block";
    bubble.classList.toggle("error", isError);
    bubble.scrollTop = bubble.scrollHeight;
  }
  function hideBubble() {
    bubble.style.display = "none";
  }
  var EXPR_GAP_MS = 1e3;
  var exprTimer = null;
  var exprQueue = [];
  var exprNextTimer = null;
  var exprLastShownAt = 0;
  function scheduleExprDrain(delay) {
    if (exprNextTimer) return;
    exprNextTimer = setTimeout(() => {
      exprNextTimer = null;
      drainExprQueue();
    }, delay);
  }
  function drainExprQueue() {
    if (!exprQueue.length || exprNextTimer) return;
    const wait = Math.max(0, EXPR_GAP_MS - (Date.now() - exprLastShownAt));
    if (wait > 0) {
      scheduleExprDrain(wait);
      return;
    }
    const expr = exprQueue.shift();
    exprLastShownAt = Date.now();
    player.setExpression(expr);
    clearTimeout(exprTimer);
    exprTimer = setTimeout(() => player.setExpression(null), 4e3);
    if (exprQueue.length) scheduleExprDrain(EXPR_GAP_MS);
  }
  function flash(expr) {
    if (!expr) return;
    exprQueue.push(expr);
    drainExprQueue();
  }
  function getExprWords() {
    const map = {};
    const exprs = player.expressions || player.model && player.model.expressions || [];
    for (const word of exprWordList) {
      if (!word) continue;
      const hit = exprs.find((e7) => {
        if (!e7) return false;
        const names = [e7.id, typeof e7.label === "string" ? e7.label : e7.label && e7.label.zh, e7.labels && e7.labels.zh];
        return names.includes(word);
      });
      map[word] = hit ? hit.id : null;
    }
    return map;
  }
  function getActionWords() {
    const map = {};
    for (const word of actionWordList) {
      if (word && word !== "away") map[word] = word;
    }
    return map;
  }
  var queueAction = createActionQueue({
    play: (id) => player.act(id),
    isBusy: () => Boolean(player.actions?.playing?.length)
  });
  var memory = createMemoryClient({ debugMode: DEBUG_MODE });
  var petTools = createPetTools({
    ROLE,
    getDisplayInfo: () => displayInfo,
    isBedroomMode: () => room.bedroomMode,
    isOnlyBedroom: () => onlyBedroom,
    displayCssRect,
    walkToCss,
    walkToFraction,
    memoryRecall: memory.recall,
    sendToButler: (message, opts) => butler.petTalk(message, opts),
    isButlerOn: () => BUTLER_ON
  });
  var toolRunner = createToolRunner({ petTools, showBubble, touchTurnActivity, getToolResultNote: () => llmConfig.promptPolicy.toolResultNote });
  var lastExchange = null;
  var REPLAY_KIND = "inf-reflect-next";
  var CHECK_PREFILL = "<pet_think>\n";
  var CHECK_NO_TOOLS_PROMPT = "\u672C\u8F6E\u7981\u6B62\u8C03\u7528\u4EFB\u4F55\u5DE5\u5177\uFF0C\u7981\u6B62\u8F93\u51FA <tool_call>\uFF1B\u8BF7\u5728pet_think\u6807\u7B7E\u5185\u601D\u8003\uFF0C\u601D\u8003\u540E\u76F4\u63A5\u5728\u6B63\u6587\u8F93\u51FA\u5BF9\u7BA1\u5BB6\u7684\u56DE\u590D\uFF0C\u4E0D\u8981\u628A\u56DE\u590D\u653E\u8FDB\u5DE5\u5177\u8C03\u7528\u3002";
  function loadTonightSummaryText2() {
    return loadTonightSummaryText({ phase: INFWAKE_PHASE, debug: DEBUG_MODE, fetchImpl: fetch });
  }
  function saveTonightSummaryText2(text, round = 0) {
    return saveTonightSummaryText(text, round, { phase: INFWAKE_PHASE, debug: DEBUG_MODE, fetchImpl: fetch });
  }
  async function loadInfwakeRoundMessages(round) {
    const kind = INFWAKE_HISTORY_MODE === "full" ? "infwake-full" : "infwake";
    const mode = (DEBUG_MODE ? "debug-" : "") + kind + "-r" + round;
    try {
      const data = window.petWindow ? await window.petWindow.historyLoad(mode) : await fetchJsonChecked("/api/history?mode=" + encodeURIComponent(mode), { cache: "no-store" }, fetch);
      return Array.isArray(data) ? data : [];
    } catch {
      return [];
    }
  }
  function forceRoundAbort() {
    const e7 = new Error("force-next-round");
    e7.name = "AbortError";
    return e7;
  }
  async function askLLM(userContent, signal, memories, continueBaseMsgs = null, isInf = false, forceToolOnFirst = false, forceToolEveryRound = false, noTool = false, tagLastUserMessage = false) {
    await refreshRuntimeConfig();
    await Promise.all([comfyProbe.refresh(), pythonProbe.refresh(), searchProbe.refresh()]);
    let logTurnMessages = [];
    const requestTools = selectRequestTools(TOOLS, {
      comfyAvailable: comfyProbe.available,
      pythonAvailable: pythonProbe.available,
      searchAvailable: searchProbe.available,
      bedroomAvailable,
      butlerOn: BUTLER_ON,
      onlyBedroom
    });
    let forceRequiredTool = Boolean(forceToolOnFirst) || Boolean(forceToolEveryRound);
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
      const { systemPrompt, persona, noteText, compactText, compactTail, compactActive } = await getSystemParts();
      const mainForPrompt = compactActive ? compactTail : history;
      const infForPrompt = isInf && INFWAKE_HISTORY_MODE === "full" ? fullState.getHistory() : infHistory;
      const assembled = assemblePrompt({
        systemPrompt,
        noteText,
        compactText,
        persona,
        memories,
        mainHistory: mainForPrompt,
        infHistory: infForPrompt,
        isInfiniteWake: isInf,
        userContent,
        toolLedger: ledger,
        llmConfig,
        tagLastUserMessage
      });
      bodyMsgs = assembled.messages;
      logTurnMessages = assembled.turnMessages || [];
    }
    if (pendingLlmErrorNotice) {
      const noticeMsg = { role: "user", content: pendingLlmErrorNotice };
      pendingLlmErrorNotice = "";
      insertBeforeTrailingAssistants(bodyMsgs, noticeMsg);
      insertBeforeTrailingAssistants(logTurnMessages, noticeMsg);
      rlog("llm-error-notice", "\u5DF2\u6CE8\u5165\u4E0A\u4E00\u8F6E\u8BF7\u6C42\u5931\u8D25\u63D0\u793A");
    }
    let logDeltaStart = bodyMsgs.length;
    const rollRoundForToolLoop = async () => {
      if (wantFullLog && bodyMsgs.length > logDeltaStart) {
        await fullState.saveTurn({
          turnMessages: logTurnMessages,
          deltaMessages: bodyMsgs.slice(logDeltaStart)
        });
        logDeltaStart = bodyMsgs.length;
        logTurnMessages = [];
      }
      const rotated = await rounds.rotateIfNeeded({ signal });
      if (signal?.aborted) {
        if (turnAbortReason === "force-round") throw forceRoundAbort();
        const e7 = new Error("aborted");
        e7.name = "AbortError";
        throw e7;
      }
      if (!rotated) {
        if (!wake.on) return false;
        rlog("inf-round", "\u6362\u8F6E\u6682\u7F13\uFF0C\u7EE7\u7EED\u5F53\u524D\u5DE5\u5177\u5FAA\u73AF");
        return true;
      }
      const ledger = await memory.ledger();
      const { systemPrompt, persona, noteText, compactText, compactTail, compactActive } = await getSystemParts();
      const infForPrompt = INFWAKE_HISTORY_MODE === "full" ? fullState.getHistory() : infHistory;
      const assembled = assemblePrompt({
        systemPrompt,
        noteText,
        compactText,
        persona,
        memories,
        mainHistory: compactActive ? compactTail : history,
        infHistory: infForPrompt,
        isInfiniteWake: true,
        userContent,
        toolLedger: ledger,
        llmConfig,
        tagLastUserMessage
      });
      bodyMsgs = assembled.messages;
      logTurnMessages = assembled.turnMessages || [];
      logDeltaStart = bodyMsgs.length;
      return true;
    };
    const runButlerCheckpoint = async () => {
      if (!isInf || REFLECT_MODE !== "butler" || reflectRetry) return false;
      const { due, stagePrompt, selfCheck } = wake.takeButlerCheckpoint();
      if (!due && !selfCheck) return false;
      let snapshot = null;
      let report = "";
      if (due) {
        if (INFWAKE_HISTORY_MODE === "full") {
          snapshot = mergeAssistantMessages([
            ...fullState.getHistory(),
            ...logTurnMessages,
            ...bodyMsgs.slice(logDeltaStart)
          ]);
        }
        rlog("butler", "\u68C0\u67E5\u70B9\u547D\u4E2D\uFF0C\u7B49\u5F85\u7BA1\u5BB6\u56DE\u590D");
        const rawReport = await awaitWithTurnActivity(butler.checkViaBridge(isInf, snapshot, { signal: turnAbort?.signal, stagePrompt }));
        touchTurnActivity();
        if (turnAbortReason === "force-round") throw forceRoundAbort();
        report = stripThink(rawReport).trim();
      }
      if (selfCheck) {
        rlog("butler", due ? "\u81EA\u68C0\u68C0\u67E5\u70B9\u547D\u4E2D\uFF08\u4E32\u884C\u5728\u5B9A\u671F\u68C0\u67E5\u4E4B\u540E\uFF09\uFF0C\u7B49\u5F85\u7BA1\u5BB6\u56DE\u590D" : "\u81EA\u68C0\u68C0\u67E5\u70B9\u547D\u4E2D\uFF0C\u7B49\u5F85\u7BA1\u5BB6\u56DE\u590D");
        const selfRaw = await awaitWithTurnActivity(butler.checkViaBridge(isInf, snapshot, { signal: turnAbort?.signal, stagePrompt, selfCheck: true }));
        touchTurnActivity();
        if (turnAbortReason === "force-round") throw forceRoundAbort();
        const selfReport = stripThink(String(selfRaw ?? "")).trim();
        if (report && selfReport) report = `${report}

\u3010\u81EA\u68C0\u3011
${selfReport}`;
        else if (selfReport) report = selfReport;
      }
      if (!report && !stagePrompt) return false;
      const injected = injectButlerCheckpoint(bodyMsgs, {
        report,
        stagePrompt,
        noToolsPrompt: CHECK_NO_TOOLS_PROMPT,
        prefill: CHECK_PREFILL
      });
      if (injected.report) rlog("butler", "\u68C0\u67E5\u62A5\u544A\u5DF2\u4F5C\u4E3A user \u6D88\u606F\u6CE8\u5165");
      if (injected.stagePrompt) rlog("butler", "reflect-stages \u9636\u6BB5\u63D0\u793A\u8BCD\u5DF2\u6CE8\u5165");
      rlog("butler", "\u68C0\u67E5\u70B9\u7981\u6B62\u5DE5\u5177\u63D0\u793A\u8BCD\u5DF2\u6CE8\u5165");
      return true;
    };
    let toolCallTotal = 0;
    const talkState = { used: false };
    const isLive = !continueBaseMsgs;
    if (isLive) saveCompactMessages(isInf, [{ role: "user", content: userContent }]);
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
    let roundVisibleText = "";
    let roundVisibleSaved = false;
    let roundAssistantCommitted = false;
    try {
      for (let round = 0; ; round++) {
        if (isInf && rounds.hasPending) {
          const rotated = await rollRoundForToolLoop();
          if (!rotated) return "";
        }
        roundVisibleText = "";
        roundVisibleSaved = false;
        roundAssistantCommitted = false;
        if (turnAbortReason === "force-round") throw forceRoundAbort();
        touchTurnActivity();
        const reflectTurn = isInf && !reflectRetry ? wake.reflect(bodyMsgs) : false;
        const butlerTurn = isInf && REFLECT_MODE === "butler" && !reflectRetry ? await runButlerCheckpoint() : false;
        const reflectionMode = Boolean(reflectTurn || butlerTurn || reflectRetry);
        const slicer = makeSentenceSlicer();
        const sendMsgs = bodyMsgs.slice();
        const { startInThink, startInTool } = getPrefillState(sendMsgs);
        const reqPayload = buildChatPayload({
          llmConfig,
          messages: sendMsgs,
          tools: requestTools,
          // 保留 tools 定义以不破坏前缀缓存；反思/管家检查点轮或 /no tool 在解码层用 tool_choice:'none' 禁止调用工具
          forceRequiredTool: reflectionMode || noTool ? false : forceRequiredTool,
          toolChoice: reflectionMode || noTool ? "none" : void 0
        });
        forceRequiredTool = Boolean(forceToolEveryRound);
        const reqBody = JSON.stringify(reqPayload);
        const res = await fetch(LLM_URL, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          signal,
          body: reqBody
        });
        if (!res.ok) {
          const rawError = await res.text();
          const err = new Error(`LLM HTTP ${res.status}: ${rawError.slice(0, 120)}`);
          err.isLlmHttpError = true;
          err.httpStatus = res.status;
          err.serverMessage = extractHttpErrorText(rawError);
          err.failedActions = summarizeFailedTurnActions(bodyMsgs.slice(logDeltaStart));
          err.requestMessageCount = sendMsgs.length;
          err.requestChars = reqBody.length;
          throw err;
        }
        touchTurnActivity();
        let replyText = "";
        let lastBubbleTs = 0;
        const exprFilter = createExprFilter({
          words: getExprWords(),
          actions: getActionWords(),
          onRaw: (t6) => {
            replyText += t6;
            roundVisibleText = replyText;
            const now = Date.now();
            if (now - lastBubbleTs > 300) {
              lastBubbleTs = now;
              showBubble(replyText);
            }
          },
          onText: (t6) => {
            for (const seg of slicer.push(t6)) dispatchTTS(seg);
          },
          onExpr: (id) => {
            if (id) flash(id);
          },
          onAct: (id) => {
            if (id) queueAction(id);
          }
        });
        const filter = createContentFilter({ startInThink, startInTool, onText: (t6) => exprFilter.feed(t6) });
        const stream = await consumeChatStream(res.body, { touch: touchTurnActivity, filter });
        const { rawReasoning, finish, usage, nativeCalls } = stream;
        wake.noteContext(usage && usage.prompt_tokens);
        {
          exprFilter.flush();
          const tail = slicer.flush();
          if (tail) dispatchTTS(tail);
        }
        const content = filter.content;
        if (isInf) wake.noteReflectResult(content);
        let toolCalls = !reflectionMode && !noTool && nativeCalls.size ? sortedNativeToolCalls(nativeCalls) : null;
        if (!toolCalls && content && !reflectionMode && !noTool && llmConfig.promptPolicy.parseTextToolCalls !== false) {
          const parsed = parseTextToolCalls(content, round);
          if (parsed.length) toolCalls = parsed;
        }
        if (reflectionMode && nativeCalls.size && !String(content || "").trim() && !reflectRetryLimited) {
          reflectRetryLimited = true;
          reflectRetry = true;
          bodyMsgs.push({ role: "user", content: "\u672C\u8F6E\u7981\u6B62\u8C03\u7528\u5DE5\u5177\uFF0C\u8BF7\u76F4\u63A5\u8F93\u51FA\u6B63\u6587\u3002" });
          showBubble("\u91CD\u8BD5\u4E2D\u2026");
          continue;
        }
        const reasoningExtra = llmConfig.capabilities.preserveReasoningInHistory && rawReasoning ? { reasoning_content: rawReasoning } : {};
        const data = { choices: [{ message: { role: "assistant", content, ...reasoningExtra }, finish_reason: finish || (toolCalls ? "tool_calls" : "stop") }], usage: usage || {} };
        const msg = data.choices[0].message;
        lastExchange = { round, reqPayload: { ...reqPayload, stream: false, messages: sendMsgs }, resData: data, resMsg: msg, finish, userContent, isInf, forceToolEveryRound, noTool, hadSavedHistory: false };
        if (toolCalls?.length) {
          const msgContentBeforeTools = stripThink(content ?? "").replace(/<tool_call>[\s\S]*?<\/tool_call>\s*/g, "").replace(/<invoke[\s\S]*?<\/invoke>\s*/g, "").trim();
          roundVisibleText = msgContentBeforeTools;
          const truncated = finish === "length";
          const maxOutputTokens = Number(reqPayload.max_tokens) || Number(llmConfig.requestDefaults?.max_tokens) || 0;
          const completionTokens = Number(usage?.completion_tokens) || 0;
          const outputLimitWarning = buildOutputLimitWarning(completionTokens, maxOutputTokens);
          mergeToolCallsIntoLastAssistant(bodyMsgs, toolCalls, {
            reasoningContent: reasoningExtra.reasoning_content,
            msgContentBeforeTools
          });
          roundAssistantCommitted = true;
          let talkStop = null;
          for (let i7 = 0; i7 < toolCalls.length; i7++) {
            const call = toolCalls[i7];
            const outcome = await toolRunner.run(call, bodyMsgs, { round, truncated, outputLimitWarning, isInf, talkState, signal });
            if (!outcome?.stopLoop) continue;
            talkStop = outcome;
            const completed = new Set(toolCalls.slice(0, i7 + 1).map((c8) => c8.id));
            bodyMsgs.push(...skippedToolResultMessages(toolCalls, completed, skippedAfterSend("talk_to_butler", "\u7BA1\u5BB6")));
            break;
          }
          if (isLive) {
            const visible = (msgContentBeforeTools || "").trim();
            if (visible) {
              saveCompactMessages(isInf, [{ role: "assistant", content: visible }]);
              roundVisibleSaved = true;
            }
          }
          toolCallTotal += toolCalls.length;
          if (talkStop) {
            const text2 = stripThink(talkStop.reply || "").trim();
            if (talkStop.butlerReply !== void 0) {
              butlerInbound.enqueueTalkReply(talkStop.butlerReply, { isInf });
            }
            if (wantFullLog) {
              await fullState.saveTurn({
                turnMessages: logTurnMessages,
                deltaMessages: bodyMsgs.slice(logDeltaStart),
                response: text2 ? { role: "assistant", content: text2 } : null
              });
            }
            if (text2) dispatchTTS(text2);
            return text2;
          }
          continue;
        }
        if (!content) {
          if (isContinuation && requestTools?.length && !noTool && !forceToolRetryLimited) {
            forceToolRetryLimited = true;
            forceRequiredTool = true;
            showBubble("\u5F3A\u5236\u8C03\u7528\u5DE5\u5177\u4E2D\u2026");
            continue;
          }
          return "";
        }
        const text = extractVisibleReply(content);
        if (!text) return "";
        if (wantsVerification && toolCallTotal === 0 && !verificationNudged && isLive && !continueBaseMsgs && !noTool) {
          verificationNudged = true;
          bodyMsgs.push({ role: "user", content: "\uFF08\u7CFB\u7EDF\u63D0\u793A\uFF1A\u8FD9\u6761\u4EFB\u52A1\u6D89\u53CA\u9700\u8981\u6838\u5B9E\u7684\u4E8B\u5B9E\uFF0C\u4F46\u4F60\u672C\u8F6E\u6CA1\u6709\u8C03\u7528\u4EFB\u4F55\u5DE5\u5177\u3002\u8BF7\u5148\u8C03\u7528\u5DE5\u5177\u67E5\u8BC1\u2014\u2014\u4F8B\u5982 read_file \u8BFB\u4F60\u53EF\u8BFB\u8303\u56F4\u5185\u7684\u76F8\u5173\u6587\u4EF6\uFF0C\u6216\u7ED3\u5408\u5DF2\u6CE8\u5165\u7684\u5DE5\u5177\u8C03\u7528\u53F0\u8D26\u2014\u2014\u518D\u7ED9\u51FA\u6700\u7EC8\u56DE\u7B54\u3002\uFF09" });
          showBubble("\u63D0\u9192\u5979\u5148\u67E5\u8BC1\u2026");
          continue;
        }
        if (wantFullLog) {
          await fullState.saveTurn({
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
    } catch (e7) {
      if (e7?.name === "AbortError" || signal?.aborted) {
        const abortText = stripThink(roundVisibleText || "").trim();
        if (isLive && abortText && !roundVisibleSaved) {
          await saveCompactMessages(isInf, [{ role: "assistant", content: abortText }]);
        }
        if (wantFullLog) {
          const delta = finalizeAbortedTurn(bodyMsgs.slice(logDeltaStart), {
            partialAssistant: roundAssistantCommitted ? "" : abortText
          });
          await fullState.saveTurn({ turnMessages: logTurnMessages, deltaMessages: delta });
        }
      }
      throw e7;
    }
  }
  var turnAbort = null;
  var activeTurnIsInf = false;
  var butlerConsoleBridge = null;
  function beginTurn({ bubbleText = null, hop = false, isInf = false } = {}) {
    if (!unlocked) {
      speech.unlock();
      unlocked = true;
    }
    busy = true;
    activeTurnIsInf = Boolean(isInf);
    const token = turnGuard.begin();
    turnAbortReason = "";
    touchTurnActivity();
    turnAbort = new AbortController();
    if (hop) queueAction("hop");
    if (bubbleText !== null) showBubble(bubbleText);
    return { signal: turnAbort.signal, token };
  }
  function isTurnAbort(e7) {
    return e7?.name === "AbortError" || Boolean(turnAbort?.signal.aborted);
  }
  function endTurn(token) {
    if (!turnGuard.finish(token)) return false;
    busy = false;
    activeTurnIsInf = false;
    turnAbort = null;
    touchTurnActivity();
    input.focus();
    setTimeout(() => {
      void butlerInbound.pump();
    }, 0);
    return true;
  }
  async function handleTurnAbort({ replied, restoreText = "" }) {
    if (turnAbortReason === "force-round") {
      return finishForceRoundAbort({
        rotate: () => rounds.rotateIfNeeded(),
        rlog,
        showBubble,
        queueWake: (delayMs) => delayMs === void 0 ? wake.queue() : wake.queue(delayMs)
      });
    }
    if (turnAbortReason === "cutoff") return false;
    if (!replied) {
      showBubble(turnAbortReason === "guard" ? "\uFF08\u4E0A\u4E00\u8F6E\u54CD\u5E94\u8D85\u65F6\uFF0C\u81EA\u52A8\u91CD\u8FDE\u2026\uFF09" : "\uFF08\u5DF2\u6253\u65AD\uFF09");
      setTimeout(() => {
        if (!busy) hideBubble();
      }, 3e3);
      if (restoreText) input.value = restoreText;
    }
    if (turnAbortReason === "guard") wake.queue(3e3);
    return false;
  }
  function handleTurnFailure(e7, prefix = "") {
    if (e7?.isLlmHttpError) pendingLlmErrorNotice = buildLlmErrorNotice(e7);
    showBubble(prefix + String(e7.message || e7), true);
    wake.queue(3e4);
    return false;
  }
  function restoredInputText(userContent, { noTool = false, fromButler = false } = {}) {
    const t6 = typeof userContent === "string" ? userContent : userContent.find?.((c8) => c8.type === "text")?.text || "";
    return restoredInputValue(t6, { noTool, fromButler });
  }
  async function submitRequest(text, image, { isInfiniteWake: isInf = false, fromUser = false, noTool = false, fromButler = false } = {}) {
    if (busy) return false;
    if (fromUser || fromButler) clearReplay();
    if (!isInf) rounds.clearPending();
    const { signal, token } = beginTurn({ isInf });
    const userContent = image ? [
      { type: "text", text: text || "\uFF08\u5E2E\u6211\u770B\u770B\u8FD9\u5F20\u56FE\uFF09" },
      { type: "image_url", image_url: { url: image } }
    ] : text;
    let replied = false;
    try {
      await refreshRuntimeConfig({ allowDuringTurn: true });
      await syncHistoryFromDisk(false);
      if (isInf) {
        if (INFWAKE_HISTORY_MODE === "full") {
          infHistory.splice(0, infHistory.length);
          await fullState.sync();
        } else {
          await syncHistoryFromDisk(true);
        }
      }
      queueAction("hop");
      showBubble("\u2026");
      const memHistory = isInf && INFWAKE_HISTORY_MODE === "full" ? fullState.getHistory() : infHistory;
      const memQuery = buildMemoryQuery({
        mainHistory: history,
        infHistory: memHistory,
        isInfiniteWake: isInf,
        userContent
      });
      const recalled = await memory.recall(memQuery, 5, text);
      touchTurnActivity();
      const reply = await askLLM(userContent, signal, recalled, null, isInf, false, isInf && !fromUser && !fromButler, noTool, fromUser);
      if (!turnGuard.isCurrent(token)) return false;
      const hasReply = Boolean(reply && String(reply).trim());
      if (hasReply) {
        await saveCompactMessages(isInf, [{ role: "assistant", content: reply }]);
        if (lastExchange) lastExchange.hadSavedHistory = true;
        showBubble(reply);
        replied = true;
        if (!isInf) memory.add(userContent, reply);
      } else {
        hideBubble();
      }
      if (isInf) await rounds.rotateIfNeeded({ signal: turnAbort?.signal });
      if (turnAbort?.signal?.aborted) {
        return await handleTurnAbort({
          replied,
          restoreText: restoredInputText(userContent, { noTool, fromButler })
        });
      }
      wake.queue();
      return true;
    } catch (e7) {
      if (!turnGuard.isCurrent(token)) return false;
      if (isTurnAbort(e7)) {
        return await handleTurnAbort({
          replied,
          restoreText: restoredInputText(userContent, { noTool, fromButler })
        });
      }
      return handleTurnFailure(e7);
    } finally {
      endTurn(token);
    }
  }
  async function send() {
    const parsed = parseUserInput(input.value);
    const { rawText, noTool, strippedText } = parsed;
    const image = pendingImage;
    if (!rawText && !image || busy) return;
    if (!unlocked) {
      speech.unlock();
      unlocked = true;
    }
    input.value = "";
    autoGrowInput();
    clearPendingImage();
    const text = inputTextForSubmit(parsed);
    await submitRequest(text, image, { isInfiniteWake: wake.mode, fromUser: true, noTool });
  }
  var DEFAULT_WAKE_GPU_LIMIT = 40;
  var wakeRunning = false;
  async function wakeNow(wakeText = "\u4F60\u88AB\u5524\u9192\u4E86\uFF0C\u4E3B\u4EBA\u6CA1\u6709\u7ED9\u4F60\u6307\u793A\uFF0C\u81EA\u7531\u884C\u52A8\u5427", { isInfiniteWake: isInf = false } = {}) {
    if (isInf && rounds.rotating) {
      wake.queue(1500);
      return;
    }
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
        b64 = await captureScreenBase64({
          bridge: window.petWindow?.captureScreen ? () => window.petWindow.captureScreen() : null,
          fetchImpl: fetch
        });
      }
      if (isInf && !wake.on) return;
      const userContent = [{ type: "text", text: wakeText }];
      if (b64) userContent.push({ type: "image_url", image_url: { url: "data:image/jpeg;base64," + b64 } });
      await submitRequest(userContent, null, { isInfiniteWake: isInf });
    } finally {
      wakeRunning = false;
    }
  }
  function interrupt(reason = "user") {
    let stopped = shouldCancelConsoleOnInterrupt(reason) && Boolean(butlerConsoleBridge?.cancel());
    if (busy) {
      turnAbortReason = reason;
      turnAbort?.abort();
      speech.stop();
      stopped = true;
    }
    return stopped;
  }
  wake = createInfiniteWake({
    button: $6("infwake"),
    bellButton: $6("wake"),
    wakeNow,
    showBubble,
    isBusy: () => busy,
    interrupt: () => interrupt(),
    wakeText: INF_WAKE_TEXT,
    onContextHigh: () => {
      rounds.markContextFull();
    },
    getCtxLimit: () => llmConfig?.contextLength,
    getReflectEvery: () => REFLECT_EVERY,
    getSelfCheckEvery: () => SELF_CHECK_EVERY,
    getReflectMode: () => REFLECT_MODE,
    getTailUser: () => llmConfig?.promptPolicy?.tailUser || "",
    getInfRound: () => rounds.round,
    getReflectStages: () => REFLECT_STAGES
  });
  $6("wake").addEventListener("click", () => wake.pressBell());
  $6("stopbtn").addEventListener("click", () => interrupt());
  wake.startKeepalive(6e4);
  var butlerInbound = createButlerInbound({
    wake,
    isBusy: () => busy,
    deliver: (text, { isInfiniteWake }) => submitRequest(text, null, { isInfiniteWake, fromButler: true })
  });
  async function requestForceNextRound() {
    const denyReason = forceNextRoundError({ wakeMode: wake.mode, busy, activeTurnIsInf });
    if (denyReason) throw new Error(denyReason);
    rounds.requestForce();
    if (busy) {
      interrupt("force-round");
      return true;
    }
    const rotated = await rounds.rotateIfNeeded();
    if (!rotated) throw new Error("\u5F3A\u5236\u6362\u8F6E\u5931\u8D25\uFF0C\u5F53\u524D\u6CA1\u6709\u5207\u6362\u5230\u4E0B\u4E00\u8F6E");
    if (wake.on) wake.queue();
    return true;
  }
  var butler = createButler({
    getLlmConfig: () => llmConfig,
    getHistoryFor: (isInf) => isInf ? INFWAKE_HISTORY_MODE === "full" ? fullState.getHistory() : infHistory : history,
    getRound: () => rounds.round,
    getRoundKey: () => infwakeRoundKey(),
    rlog,
    loadHistory: (opts) => loadButlerHistory({ ...opts || {}, strict: true }),
    saveHistory: saveButlerHistory,
    speakToPet: (message) => butlerInbound.enqueueSpeech(message),
    forceNextRound: () => requestForceNextRound(),
    getButlerBridge: () => BUTLER_BRIDGE,
    onContextHigh: () => {
      if (wake?.on) rounds.markContextFull();
    }
  });
  $6("infwake").addEventListener("click", () => {
    const wasOn = wake.on;
    wake.toggle();
    if (wasOn && !wake.on) {
      if (busy) interrupt();
      void archiveInfwakeNight(INFWAKE_PHASE);
    }
  });
  async function archiveInfwakePhaseNow(phase = INFWAKE_PHASE, round = 0) {
    try {
      const res = await fetch("/api/infwake/archive", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ phase, round })
      });
      if (res.ok === false) throw new Error("HTTP " + res.status);
    } catch (e7) {
      console.warn("[infwake] \u5F52\u6863\u5931\u8D25:", e7?.message || e7);
    }
  }
  async function archiveInfwakeNight(phase = INFWAKE_PHASE) {
    const deadline = Date.now() + 2e4;
    while (busy && Date.now() < deadline) await new Promise((resolve) => setTimeout(resolve, 250));
    await new Promise((resolve) => setTimeout(resolve, 1e3));
    await archiveInfwakePhaseNow(phase, 0);
  }
  window.petWindow?.onStopInfwake?.(() => {
    const wasInf = wake.on;
    const phase = INFWAKE_PHASE;
    wake.stop("\u5230\u622A\u6B62\u65F6\u95F4\u5566\uFF0C\u6211\u5148\u505C\u4E0B\u65E0\u9650\u5524\u9192\uFF0C\u7B49\u4E3B\u4EBA\u56DE\u6765\uFF5E");
    if (busy && wasInf && activeTurnIsInf) interrupt("cutoff");
    void archiveInfwakeNight(phase);
    console.log("[infwake] \u6536\u5230\u770B\u95E8\u72D7\u622A\u6B62\u6307\u4EE4\uFF0C\u5DF2\u5173\u95ED\u65E0\u9650\u5524\u9192");
  });
  var savedWakeSeq = { reflectSeq: 0, selfCheckSeq: 0 };
  try {
    const savedWakeState = window.petWindow?.wakeStateReadSync?.();
    if (savedWakeState && typeof savedWakeState === "object") {
      savedWakeSeq = { reflectSeq: Number(savedWakeState.reflectSeq) || 0, selfCheckSeq: Number(savedWakeState.selfCheckSeq) || 0 };
      savedWakePhase = String(savedWakeState.phase || "").trim();
    }
  } catch {
  }
  console.log("[wake] restore: savedReflectSeq=" + savedWakeSeq.reflectSeq + " savedSelfCheckSeq=" + savedWakeSeq.selfCheckSeq + " disabled=" + NO_INFWAKE);
  wake.restore({ disabled: NO_INFWAKE, savedReflectSeq: savedWakeSeq.reflectSeq, savedSelfCheckSeq: savedWakeSeq.selfCheckSeq });
  butlerConsoleBridge = createButlerConsoleBridge({
    getButler: () => butler,
    isInf: () => Boolean(wake.mode),
    beforeChat: async () => {
      await refreshRuntimeConfig();
      if (!BUTLER_ON) throw new Error("\u7BA1\u5BB6\u672A\u5F00\u542F\uFF08config: butler=off\uFF09");
    },
    onReply: (result) => {
      try {
        window.petWindow?.butlerConsoleReply?.(result);
      } catch {
      }
    }
  });
  window.petWindow?.onButlerConsoleInput?.((payload) => {
    void butlerConsoleBridge.handleInput(payload);
  });
  window.petWindow?.onButlerConsoleCancel?.(() => {
    butlerConsoleBridge.cancel();
  });
  window.petWindow?.onButlerWatermarkRequest?.((payload) => {
    void (async () => {
      const id = payload?.id;
      const scope = String(payload?.scope || "auto");
      const isInf = scope === "normal" ? false : scope === "inf" ? true : Boolean(wake.mode);
      try {
        if (isInf && INFWAKE_HISTORY_MODE === "full") await fullState.sync();
        let out;
        if (payload?.action === "set") out = await butler.setWatermark(payload.value, isInf);
        else if (payload?.action === "toEnd") out = await butler.watermarkToEnd(isInf);
        else out = await butler.getWatermark(isInf);
        window.petWindow?.butlerWatermarkReply?.({ id, ok: true, scope: isInf ? "inf" : "normal", ...out });
      } catch (e7) {
        window.petWindow?.butlerWatermarkReply?.({ id, ok: false, error: String(e7?.message || e7) });
      }
    })();
  });
  var butlerBridgeBus = createButlerBridgeBus();
  butlerBridgeBus.on("speak-to-pet", ({ message } = {}) => {
    const text = String(message ?? "").trim();
    if (!text) return;
    butler.logButlerSpeech(text, { isInf: Boolean(wake.mode) }).catch((e7) => rlog?.("butler", "speak-to-pet \u843D\u8BB0\u5F55\u5931\u8D25\uFF1A" + (e7?.message || e7)));
    butlerInbound.enqueueSpeech(text);
  });
  butlerBridgeBus.on("force-next-round", () => {
    void requestForceNextRound().catch((e7) => rlog?.("butler", "force-next-round \u6362\u8F6E\u5931\u8D25\uFF1A" + (e7?.message || e7)));
  });
  window.petWindow?.onButlerBridge?.((msg) => butlerBridgeBus.dispatch(msg));
  setInterval(() => {
    if (!busy) return;
    if (!lastTurnActivityTs) {
      touchTurnActivity();
      return;
    }
    if (Date.now() - lastTurnActivityTs < 10 * 6e4) return;
    console.warn("[guard] \u5F53\u524D\u8F6E\u6B21\u65E0\u4EFB\u4F55\u8FDB\u5C55\u8D85\u8FC7 10 \u5206\u949F\uFF0C\u5F3A\u5236\u4E2D\u65AD\u5E76\u91CA\u653E");
    turnAbortReason = "guard";
    touchTurnActivity();
    const aborted = turnAbort;
    turnGuard.retire();
    turnAbort = null;
    busy = false;
    activeTurnIsInf = false;
    try {
      aborted?.abort();
    } catch {
    }
    try {
      speech.stop && speech.stop();
    } catch {
    }
    showBubble("\uFF08\u5361\u4F4F\u4E86\uFF0C\u6211\u5F3A\u884C\u4E2D\u65AD\u4E86\u4E0A\u4E00\u8F6E\uFF5E\uFF09");
    setTimeout(() => {
      if (!busy) hideBubble();
    }, 6e3);
    setTimeout(() => {
      void butlerInbound.pump();
    }, 0);
    if (wake.on) wake.queue(3e3);
  }, 3e4);
  function sendWakeBeat() {
    try {
      const state = buildWakeBeatState({
        infwake: wake.on,
        mode: wake.mode,
        debug: DEBUG_MODE,
        busy,
        ctx: wake.lastCtxTokens,
        ctxLimit: llmConfig?.contextLength,
        round: rounds.round,
        phase: INFWAKE_PHASE,
        turnSeq: turnGuard.seq,
        lastActivityTs: lastTurnActivityTs,
        reflectSeq: wake?.reflectSeq ?? 0,
        selfCheckSeq: wake?.selfCheckSeq ?? 0
      });
      const sent = window.petWindow && window.petWindow.wakeBeat && window.petWindow.wakeBeat(state);
      if (sent && typeof sent.catch === "function") sent.catch(() => {
      });
    } catch {
    }
  }
  sendWakeBeat();
  setInterval(sendWakeBeat, 2e4);
  var { handleMicToggle } = createAsrController({
    getMicBtn: () => $6("micbtn"),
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
  $6("micbtn")?.addEventListener("click", handleMicToggle);
  $6("continuebtn").addEventListener("click", () => {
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
    const { signal, token } = beginTurn({ hop: true, bubbleText: "\u7EE7\u7EED\u4E2D\u2026", isInf: Boolean(lastExchange.isInf) });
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
      const isFullInf = isInf && INFWAKE_HISTORY_MODE === "full";
      const targetHist = isInf ? isFullInf ? fullState.getHistory() : infHistory : history;
      const hadSaved = lastExchange.hadSavedHistory;
      const oldReply = hadSaved && targetHist.length ? targetHist[targetHist.length - 1].content || "" : "";
      const userContent = lastExchange.userContent || "\uFF08\u7EE7\u7EED\uFF09";
      const newReply = await askLLM(userContent, signal, [], baseMsgs, isInf, seemsToolIntent, Boolean(lastExchange.forceToolEveryRound), Boolean(lastExchange.noTool), false);
      if (!turnGuard.isCurrent(token)) return false;
      const fullReply = oldReply ? oldReply + "\n" + newReply : newReply;
      const savePlan = planContinuePersistence({
        isFullInf,
        hadSaved,
        targetLastRole: targetHist.length ? targetHist[targetHist.length - 1].role : "",
        fullReply
      });
      const hasReply = Boolean(fullReply && String(fullReply).trim());
      if (hasReply) {
        if (isFullInf) {
          if (savePlan.fullReplace) await fullState.replaceLastAssistant(fullReply);
        } else {
          await saveCompactMessages(isInf, savePlan.compactMessages, savePlan.replaceLast);
        }
        if (lastExchange) lastExchange.hadSavedHistory = true;
        showBubble(fullReply);
        replied = true;
        if (!isInf) memory.add(userContent, fullReply);
      } else {
        hideBubble();
      }
      wake.queue();
      return true;
    } catch (e7) {
      if (!turnGuard.isCurrent(token)) return false;
      if (isTurnAbort(e7)) return await handleTurnAbort({ replied });
      return handleTurnFailure(e7, "\u7EE7\u7EED\u5931\u8D25: ");
    } finally {
      endTurn(token);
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
  wakeInput.addEventListener("keydown", (e7) => {
    if (e7.key === "Enter") {
      e7.preventDefault();
      e7.stopPropagation();
      applyWakeInterval(wakeInput.value);
      wakeInput.blur();
    }
  });
  applyWakeInterval(parseInt(localStorage.getItem("wakeIntervalMin") || "0", 10));
  document.getElementById("chatform").addEventListener("submit", (e7) => {
    e7.preventDefault();
    send();
  });
  input.addEventListener("keydown", (e7) => {
    if (e7.key === "Enter" && !e7.shiftKey && !e7.isComposing && e7.keyCode !== 229) {
      e7.preventDefault();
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
  function clearPendingImage(e7) {
    if (e7) {
      e7.preventDefault();
      e7.stopPropagation();
    }
    pendingImage = null;
    pendingBox.style.display = "none";
    layoutChat();
    if (lastPX >= 0 && lastPY >= 0) refreshClickThrough(lastPX, lastPY);
  }
  var imgDelBtn = $6("imgdel");
  imgDelBtn.addEventListener("click", clearPendingImage);
  imgDelBtn.addEventListener("pointerdown", (e7) => e7.stopPropagation());
  input.addEventListener("paste", (e7) => {
    const item = [...e7.clipboardData?.items || []].find((i7) => i7.type.startsWith("image/"));
    if (!item) return;
    e7.preventDefault();
    const blob = item.getAsFile();
    const url = URL.createObjectURL(blob);
    const img = new Image();
    img.onload = () => {
      URL.revokeObjectURL(url);
      const scale = Math.min(1, IMAGE_MAX_EDGE / Math.max(img.width, img.height));
      const c8 = document.createElement("canvas");
      c8.width = Math.round(img.width * scale);
      c8.height = Math.round(img.height * scale);
      c8.getContext("2d").drawImage(img, 0, 0, c8.width, c8.height);
      setPendingImage(c8.toDataURL("image/jpeg", 0.85));
    };
    img.src = url;
  });
  $6("shot").addEventListener("click", async () => {
    if (!window.petWindow?.captureScreen || busy) return;
    const dataUrl = await capturePendingImageDataUrl(() => window.petWindow.captureScreen());
    if (dataUrl) setPendingImage(dataUrl);
  });
  $6("close").addEventListener("click", () => {
    if (window.petWindow?.quitApp) window.petWindow.quitApp();
    else window.close();
  });
  var petCanvas = $6("pet");
  var petWrap = $6("petwrap");
  var closeBtn = $6("close");
  var inputRow = $6("inputrow");
  var pendingBox = $6("pendingimg");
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
  function rectHit(el, x6, y6, insetX = 0, insetY = 0) {
    const r5 = el.getBoundingClientRect();
    return x6 >= r5.left + insetX && x6 <= r5.right - insetX && y6 >= r5.top + insetY && y6 <= r5.bottom - insetY;
  }
  function petHit(x6, y6) {
    const r5 = petCanvas.getBoundingClientRect();
    if (r5.width <= 0 || r5.height <= 0) return false;
    const isFullWhole = Boolean(modelInfo?.fullBody && petFit === "whole");
    const insetX = r5.width * (isFullWhole ? 0.1 : 0.14);
    const insetTop = isFullWhole ? 4 : 8;
    const insetBottom = isFullWhole ? 6 : 8;
    return x6 >= r5.left + insetX && x6 <= r5.right - insetX && y6 >= r5.top + insetTop && y6 <= r5.bottom - insetBottom;
  }
  function refreshClickThrough(x6, y6) {
    const overRoom = room.rect && x6 >= room.rect.x && x6 <= room.rect.x + room.rect.width && y6 >= room.rect.y && y6 <= room.rect.y + room.rect.height;
    const overPending = pendingBox && pendingBox.style.display !== "none" && rectHit(pendingBox, x6, y6, -6, -6);
    const overBubble = bubble && bubble.style.display !== "none" && rectHit(bubble, x6, y6, -6, -6);
    const over = overRoom || petHit(x6, y6) || rectHit(closeBtn, x6, y6, -6, -6) || rectHit(inputRow, x6, y6, -6, -6) || overPending || overBubble;
    if (over !== clickThrough) {
      clickThrough = over;
      window.petWindow?.setClickThrough?.(!over);
    }
  }
  var lastPX = -1;
  var lastPY = -1;
  window.addEventListener("pointermove", (e7) => {
    lastPX = e7.clientX;
    lastPY = e7.clientY;
    refreshClickThrough(e7.clientX, e7.clientY);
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
    updatePetDprScale();
    pendingBox.style.display = pendingImage ? "flex" : "none";
    const anchor = player.getAnchor?.("body");
    const layout = computeChatLayout({
      viewportWidth: window.innerWidth,
      viewportHeight: window.innerHeight,
      petRect: petCanvas.getBoundingClientRect(),
      scale: dprFactor,
      boxWidth: inputRow.offsetWidth || 420,
      inputHeight: inputRow.offsetHeight || 40,
      pendingHeight: pendingImage ? pendingBox.offsetHeight : 0,
      hasPendingImage: Boolean(pendingImage),
      fullWhole: Boolean(modelInfo?.fullBody && petFit === "whole"),
      bodyAnchor: anchor ? { x: anchor.x, y: anchor.y, scale: anchor.scale } : null
    });
    inputRow.style.left = layout.inputRow.left + "px";
    inputRow.style.bottom = layout.inputRow.bottom + "px";
    pendingBox.style.left = layout.pendingBox.left + "px";
    pendingBox.style.bottom = layout.pendingBox.bottom + "px";
    bubble.style.left = layout.bubble.left + "px";
    bubble.style.bottom = layout.bubble.bottom + "px";
    bubble.style.width = layout.bubble.width === null ? "" : layout.bubble.width + "px";
  }
  function loadPetPos() {
    try {
      const p7 = JSON.parse(localStorage.getItem("petPos2") || "null");
      if (p7) {
        petWrap.style.setProperty("--pet-right", Math.max(0, Math.min(window.innerWidth - 100, p7.right)) + "px");
        petWrap.style.setProperty("--pet-y", Math.max(46, Math.min(window.innerHeight - 80, p7.bottom)) + "px");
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
  var walkGate = createWalkToken();
  function beginPetDrag(e7, sx = e7.clientX, sy = e7.clientY) {
    walkGate.cancel();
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
    e7.preventDefault();
  }
  var POKE_SLOP = 6;
  var press = null;
  var touchWarned = false;
  function joltChest(dx, dy) {
    const b6 = player.puppet?.bust;
    if (!b6 || !(player.puppet.rig?.body?.bust > 0)) return;
    const clamp = (v6) => Math.max(-140, Math.min(140, v6));
    b6.vx = clamp(b6.vx - dx * 0.9);
    b6.vy = clamp(b6.vy - dy * 0.5);
  }
  function petModelPoint(cx, cy) {
    try {
      const r5 = petCanvas.getBoundingClientRect();
      const kx = r5.width > 0 ? petCanvas.clientWidth / r5.width : 1;
      const ky = r5.height > 0 ? petCanvas.clientHeight / r5.height : 1;
      const p7 = player.canvasToModel((cx - r5.left) * kx, (cy - r5.top) * ky);
      return Array.isArray(p7) ? p7 : null;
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
  function drawClickCursor(g7, x6, y6, height) {
    const size = Math.max(40, Math.min(80, Math.round(height * 0.05)));
    g7.save();
    g7.translate(x6, y6);
    g7.font = `${size}px "Segoe UI Emoji", "Apple Color Emoji", "Noto Color Emoji", sans-serif`;
    g7.textAlign = "center";
    g7.textBaseline = "top";
    g7.shadowColor = "rgba(0, 0, 0, 0.28)";
    g7.shadowBlur = 2;
    g7.shadowOffsetY = 1;
    g7.fillText("\u{1F446}", 0, -size * 0.08);
    g7.restore();
  }
  function petSnapshotDataUrl(cx, cy) {
    const src = petCanvas;
    if (!src.width || !src.height) return null;
    const scale = Math.min(1, IMAGE_MAX_EDGE / Math.max(src.width, src.height));
    const c8 = document.createElement("canvas");
    c8.width = Math.max(1, Math.round(src.width * scale));
    c8.height = Math.max(1, Math.round(src.height * scale));
    const g7 = c8.getContext("2d");
    g7.fillStyle = "#f3f4f6";
    g7.fillRect(0, 0, c8.width, c8.height);
    g7.drawImage(src, 0, 0, c8.width, c8.height);
    const r5 = src.getBoundingClientRect();
    if (Number.isFinite(cx) && Number.isFinite(cy) && r5.width && r5.height) {
      drawClickCursor(g7, (cx - r5.left) * c8.width / r5.width, (cy - r5.top) * c8.height / r5.height, c8.height);
    }
    return c8.toDataURL("image/jpeg", 0.85);
  }
  async function sendPetTouchToLLM(cx, cy) {
    if (busy) return;
    const image = llmConfig?.capabilities?.vision ? petSnapshotDataUrl(cx, cy) : null;
    await submitRequest(image ? "\u4E3B\u4EBA\u6478\u4E86\u4F60\uFF08\u5177\u4F53\u6478\u4E86\u54EA\u91CC\u770B\u56FE\u7247\uFF09" : "\u4E3B\u4EBA\u6478\u4E86\u4F60", image);
  }
  petCanvas.addEventListener("pointerdown", (e7) => {
    if (e7.button === 1 && modelInfo?.fullBody) {
      e7.preventDefault();
      const next = VALID_FITS[(VALID_FITS.indexOf(petFit) + 1) % VALID_FITS.length];
      applyPetFit(next);
      return;
    }
    if (e7.button !== 0) return;
    if (drag) cancelDrag();
    if (e7.ctrlKey) {
      press = { id: e7.pointerId, sx: e7.clientX, sy: e7.clientY, held: false, ctrl: true };
      e7.preventDefault();
      return;
    }
    const mp = petModelPoint(e7.clientX, e7.clientY);
    if (typeof player.touch !== "function" && !touchWarned) {
      touchWarned = true;
      console.warn("[pet] \u5F53\u524D @livliv-dev/player \u6CA1\u6709 touch()\uFF1A\u634F\u8138\u4E0D\u53EF\u7528\uFF080.7 \u624D\u53D1\u5E03\uFF0C\u9700\u6309 AGENTS.md \u91CD\u5EFA dist\uFF09");
    }
    const held = !!(mp && player.touch?.("down", mp[0], mp[1]));
    press = { id: e7.pointerId, sx: e7.clientX, sy: e7.clientY, held };
    e7.preventDefault();
  });
  bubble.addEventListener("mousedown", (e7) => {
    if (e7.button === 0 && petHit(e7.clientX, e7.clientY)) beginPetDrag(e7);
  });
  var dragRaf = 0;
  var dragTarget = null;
  window.addEventListener("pointermove", (e7) => {
    if (press && !drag) {
      if (e7.pointerId !== press.id) return;
      if (!(e7.buttons & 1)) {
        if (press.held) endSoftTouch(true);
        press = null;
        return;
      }
      if (press.held) {
        const mp = petModelPoint(e7.clientX, e7.clientY);
        if (mp) {
          try {
            player.touch?.("move", mp[0], mp[1]);
          } catch {
          }
        }
        return;
      }
      press.cx = e7.clientX;
      press.cy = e7.clientY;
      if (Math.hypot(e7.clientX - press.sx, e7.clientY - press.sy) > POKE_SLOP) {
        const start = press;
        press = null;
        beginPetDrag(e7, start.sx, start.sy);
      }
      if (!drag) return;
    }
    if (!drag) return;
    if (!(e7.buttons & 1)) return;
    const nR = Math.max(0, Math.min(window.innerWidth - 100, drag.oRight - (e7.clientX - drag.sx)));
    const nB = Math.max(46, Math.min(window.innerHeight - 80, drag.oBottom - (e7.clientY - drag.sy)));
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
  window.addEventListener("pointerup", (e7) => {
    if (press && e7.pointerId === press.id) {
      const p7 = press;
      press = null;
      if (!drag) {
        if (p7.ctrl) void sendPetTouchToLLM(e7.clientX, e7.clientY);
        else if (p7.held) endSoftTouch(false);
        else {
          const mp = petModelPoint(e7.clientX, e7.clientY);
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
  window.addEventListener("pointercancel", (e7) => {
    if (press && e7.pointerId === press.id) {
      if (press.held) endSoftTouch(true);
      press = null;
    }
    if (cancelDrag()) {
      layoutChat();
      savePetPos();
      ensurePetVisible();
      room.updateInRoom(true);
    }
  });
  window.addEventListener("focus", () => {
    setTimeout(() => {
      const ae4 = document.activeElement;
      if (document.hasFocus() && (!ae4 || ae4 === document.body || ae4 === petCanvas)) {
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
    const ae4 = document.activeElement;
    if (ae4 === input || ae4 === wakeInput) ae4.blur();
  });
  window.addEventListener("resize", () => {
    layoutChat();
    room.syncRoomRect();
  });
  function walkToFraction(fx, fy) {
    return new Promise((resolve) => {
      const token = walkGate.begin();
      const W6 = window.innerWidth, H6 = window.innerHeight;
      const halfW = Math.max(20, petCanvas.offsetWidth / 2);
      const curR = parseInt(petWrap.style.getPropertyValue("--pet-right")) || 24;
      const curB = parseInt(petWrap.style.getPropertyValue("--pet-y")) || 46;
      let tgtR = Math.round(W6 - fx * W6 - halfW);
      let tgtB = Math.round((1 - fy) * H6);
      tgtR = Math.max(0, Math.min(W6 - 100, tgtR));
      tgtB = Math.max(46, Math.min(H6 - 80, tgtB));
      let prevR = curR, prevB = curB;
      const dist = Math.hypot(tgtR - curR, tgtB - curB);
      const dur = Math.max(700, Math.min(4e3, dist * 4));
      const t0 = performance.now();
      const ease = (t6) => t6 < 0.5 ? 2 * t6 * t6 : 1 - Math.pow(-2 * t6 + 2, 2) / 2;
      let settled = false;
      const guard = setTimeout(() => finish(true), dur + 1500);
      function finish(instant) {
        if (settled) return;
        settled = true;
        clearTimeout(guard);
        if (!walkGate.isCurrent(token)) {
          resolve();
          return;
        }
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
        if (!walkGate.isCurrent(token)) {
          settled = true;
          clearTimeout(guard);
          resolve();
          return;
        }
        const t6 = Math.min(1, (now - t0) / dur);
        const e7 = ease(t6);
        const nR = curR + (tgtR - curR) * e7, nB = curB + (tgtB - curB) * e7;
        petWrap.style.setProperty("--pet-right", nR + "px");
        petWrap.style.setProperty("--pet-y", nB + "px");
        joltChest(-(nR - prevR), -(nB - prevB));
        prevR = nR;
        prevB = nB;
        layoutChat();
        if (t6 < 1) requestAnimationFrame(step);
        else finish(false);
      }
      requestAnimationFrame(step);
    });
  }
  function displayCssRect(d6) {
    if (!d6 || !winBounds) return null;
    const V5 = WINDOW_DPR / (d6.scaleFactor || 1);
    const b6 = d6.bounds;
    return { x: b6.x / V5 - winBounds.x, y: 2 * b6.y / V5 - winBounds.y, w: b6.width / V5, h: b6.height / V5 };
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
    const onSome = displayInfo.some((d7) => {
      const b7 = d7.bounds;
      return fx >= b7.x && fx <= b7.x + b7.width && fy >= b7.y && fy <= b7.y + b7.height;
    });
    if (onSome) return;
    const d6 = displayInfo.find((x6) => x6.isPrimary) || displayInfo[0];
    const b6 = d6.bounds;
    const tx = b6.x + b6.width / 2, ty = b6.y + b6.height - 80;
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
    for (const d6 of displayInfo) {
      const b6 = d6.bounds;
      if (sx >= b6.x && sx <= b6.x + b6.width && sy >= b6.y && sy <= b6.y + b6.height) {
        scale = d6.scaleFactor || WINDOW_DPR;
        break;
      }
    }
    const factor = Math.max(0.25, Math.min(4, scale / WINDOW_DPR));
    dprFactor = factor;
    const t6 = Math.abs(factor - 1) < 0.02 ? "" : "scale(" + factor + ")";
    if (t6 === lastDprTransform) return;
    lastDprTransform = t6;
    for (const el of [petWrap, inputRow, bubble]) {
      el.style.transformOrigin = "bottom center";
      el.style.transform = t6;
    }
    pendingBox.style.transformOrigin = "bottom left";
    pendingBox.style.transform = t6;
  }
  async function recenterPet() {
    try {
      await window.petWindow?.ensurePetBounds?.();
    } catch {
    }
    await refreshDisplays();
    const bed = displayInfo.find((d6) => !d6.isPrimary);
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
  petCanvas.addEventListener("wheel", (e7) => {
    e7.preventDefault();
    petScale = Math.max(20, Math.min(100, petScale + (e7.deltaY < 0 ? 4 : -4)));
    localStorage.setItem("petScale", String(petScale));
    applyScale();
  }, { passive: false });
  if (DEBUG_MODE) {
    const dbg = { ptr: 0, mouse: 0, lastX: null, lastY: null, lastTarget: "", sent: 0 };
    window.addEventListener("pointermove", (e7) => {
      dbg.ptr++;
      dbg.lastX = e7.clientX;
      dbg.lastY = e7.clientY;
      dbg.lastTarget = e7.target?.id || e7.target?.tagName || "?";
    }, { passive: true });
    window.addEventListener("mousemove", () => dbg.mouse++, { passive: true });
    setInterval(() => {
      const p7 = player?.params ?? {};
      fetch("/api/dbg", { method: "POST", headers: { "X-Pet-Debug": "1" }, body: JSON.stringify({
        t: (/* @__PURE__ */ new Date()).toISOString(),
        ptr: dbg.ptr,
        mouse: dbg.mouse,
        last: [dbg.lastX, dbg.lastY, dbg.lastTarget],
        angleX: +(+(p7.angleX ?? 0)).toFixed(1),
        eyeBallX: +(+(p7.eyeBallX ?? 0)).toFixed(2),
        browL: +(+(p7.browLY ?? 0)).toFixed(2),
        smile: +(+(p7.smile ?? 0)).toFixed(2),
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
      requestAnimationFrame(() => layoutChat());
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
    } catch (e7) {
      showBubble("\u89D2\u8272\u52A0\u8F7D\u5931\u8D25: " + (e7.message || e7), true);
    }
  })();
})();
