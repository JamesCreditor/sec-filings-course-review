var de = (s, t = document) => t.querySelector(s),
    Bn = de("#stage"),
    Ng = de("#screens"),
    ge = de("#bubble"),
    ui = de("#caption"),
    Mh = de("#hand"),
    $e = LINES,
    ur = DURS;
var Th = /[?&]qa=1/.test(location.search),
    db = Th && +(location.search.match(/[?&]fast=(\d+)/) || [0, 1])[1] || 1,
    Dg = {};
function fb(s) {
    return Dg[s] || (Dg[s] = Object.assign(new Audio(`audio/${s}.mp3`), { preload: "auto" }))
}
Object.keys($e).forEach(fb);
var Sh = new Audio,
    zn = new Audio,
    Og = Promise.resolve();
function Ao(s, t, e) {
    return s === zn && Ve && !e ? Promise.resolve() : (s.src = `audio/${t}.mp3`, s.currentTime = 0, s.play())
}
var cr = null, yf = {},
    pb = ["tap", "pop", "wrong", "tada", "chime", "whoosh", "sting", "page", "boing", "plop", "star", "yum"],
    Fg = !1;
function Mf() {
    let s = innerWidth, t = innerHeight, e = Math.min(s / 1280, t / 720);
    Bn.style.transform = `translate(${(s - 1280 * e) / 2}px,${(t - 720 * e) / 2}px) scale(${e})`;
    let n = t > s && s < 700;
    de("#rotate").classList.toggle("hide", !n || Fg)
}
addEventListener("resize", Mf);
Mf();
de("#rotateOk").onclick = () => { Fg = !0, Mf() };
var at = Ig(de("#gl"), { maxDpr: 1.6 });
at.resize(1280, 720);
var us = (s, t, e) => new at.THREE.Vector3(s, t, e),
    Ro = Lg(at),
    Kn = { id: 0, alive: () => !1 },
    di = !1, Fi = !1,
    ls = class extends Error {};
function dn(s) { if (!s.alive()) throw new ls }
function lt(s, t = Kn) {
    return new Promise((e, n) => {
        let i = 0, last = Date.now(),
            a = setInterval(() => {
                if (!t.alive()) { clearInterval(a), n(new ls); return }
                let now = Date.now();
                !di && !Fi && (i += now - last), last = now, i >= s && (clearInterval(a), e())
            }, 40)
    })
}
var Ve = null, or = !1;
function ft(s, t = Kn) {
    let e = mb(s, t);
    return e.catch(() => {}), e
}
function mb(s, t) {
    return new Promise((e, n) => {
        if (!t.alive()) return n(new ls);
        let [i, r] = $e[s], a = Sh;
        ui.textContent = "", ui.dataset.t = r;
        let o = !1,
            c = () => { o || (ui.textContent = or ? r : "", i === "NEO" && at.setTalking(!0)) },
            l = f => {
                if (o) return;
                if (o = !0, at.setTalking(!1), a.onended = null, a.onerror = null, a.onplaying = null, Ve = null, f) {
                    ui.textContent = "", ui.dataset.t = "", a.pause(), n(new ls); return
                }
                ui.textContent = "", ui.dataset.t = "", e()
            };
        Ve = { a, fin: l, r: t };
        let h = !1,
            u = () => {
                h || (h = !0, c(), lt(1000 + r.split(" ").length * 380, t).then(() => l(!1), () => l(!0)))
            };
        if (Th) {
            c(), lt((ur[s] || 2) * 1e3 / db, t).then(() => l(!1), () => l(!0));
            return
        }
        Og.then(() => {
            if (o) return;
            hr || zn.pause(), a.onended = null, a.onerror = null, a.src = `audio/${s}.mp3`, a.onplaying = c, a.onended = () => l(!1), a.onerror = u, !di && !Fi && a.play().catch(u);
            let started = Date.now(), last = -1, still = 0;
            let watch = setInterval(() => {
                if (o) { clearInterval(watch); return }
                if (a.ended || a.duration && a.currentTime >= a.duration - .08) { clearInterval(watch), l(!1); return }
                if (a.currentTime === last) still += 250; else still = 0, last = a.currentTime;
                if (Date.now() - started > 1200 && still > 1800) { clearInterval(watch), u() }
            }, 250)
        })
    })
}
function mt(s, t = .7) {
    if (Ve) return;
    if (cr && yf[s]) {
        let n = cr.createBufferSource(), i = cr.createGain();
        i.gain.value = t, n.buffer = yf[s], n.connect(i).connect(cr.destination), n.start();
        return
    }
    let e = new Audio(`audio/sfx_${s}.mp3`);
    e.volume = t, e.play().catch(() => {})
}
function ki() {
    Ve && Ve.fin(!0), hr || zn.pause(), ui.textContent = ""
}
function It(s) {
    let t = document.createElement("div");
    return t.innerHTML = s.trim(), t.firstChild
}
var Ft = s => {
        s.classList.remove("out"), requestAnimationFrame(() => requestAnimationFrame(() => {
            s.classList.contains("out") || s.classList.add("in")
        }))
    },
    sn = s => { s.classList.remove("in"), s.classList.add("out") };
function rn(s) {
    s.querySelectorAll(".word").forEach((t, e) => setTimeout(() => t.classList.add("in"), 120 + e * 140))
}
function an(s) {
    return s.split(" ").map(t => `<span class="word">${t}</span>`).join(" ")
}
var bh = 0, wh = 0;
function Ah() {
    at.camera.updateMatrixWorld();
    let s = at.neo, t = s.position.y;
    if (s.userData.sprite) {
        let spr = s.userData.sprite, body = ar(spr), headH = (body.bottom - body.top) * .46;
        return {
            body,
            head: {
                left: body.left + (body.right - body.left) * .12,
                right: body.right - (body.right - body.left) * .08,
                top: body.top,
                bottom: body.top + headH
            }
        }
    }
    return { body: ar(s), head: ar(s.userData.head) }
}
function ar(s) {
    let t = at.THREE;
    return (n => {
        let i = new t.Box3;
        n.updateWorldMatrix(!0, !0), n.traverseVisible(l => {
            l.isMesh && l.geometry && (l.geometry.boundingBox || l.geometry.computeBoundingBox(), i.union(l.geometry.boundingBox.clone().applyMatrix4(l.matrixWorld)))
        }), i.isEmpty() && i.setFromObject(n);
        let r = 1e9, a = 1e9, o = -1e9, c = -1e9;
        for (let l of [i.min.x, i.max.x]) for (let h of [i.min.y, i.max.y]) for (let u of [i.min.z, i.max.z]) {
            let f = at.worldToStage(new t.Vector3(l, h, u));
            r = Math.min(r, f.x), a = Math.min(a, f.y), o = Math.max(o, f.x), c = Math.max(c, f.y)
        }
        return { left: r, top: a, right: o, bottom: c }
    })(s)
}
function df(s) {
    let t = Bn.getBoundingClientRect(), e = t.width / 1280, n = s.getBoundingClientRect();
    return { left: (n.left - t.left) / e, top: (n.top - t.top) / e, right: (n.right - t.left) / e, bottom: (n.bottom - t.top) / e }
}
function nn(s, t, e = 8) {
    let n = Math.min(s.right, t.right) - Math.max(s.left, t.left) + e,
        i = Math.min(s.bottom, t.bottom) - Math.max(s.top, t.top) + e;
    return n > 0 && i > 0 ? n * i : 0
}
function kg() {
    let s = o => {
            for (let c = o; c && c !== Bn; c = c.parentElement) {
                let l = getComputedStyle(c);
                if (l.visibility === "hidden" || +l.opacity < .05) return !1
            }
            return !0
        },
        n = [...document.querySelectorAll(".scr > *:not(.h1)")].filter(o => o.offsetParent !== null && !o.closest(".out")),
        i = o => o.right > o.left && o.bottom > o.top,
        r = n.filter(s).map(df).filter(i),
        a = n.filter(o => !s(o)).map(df).filter(i),
        e = [...document.querySelectorAll(".scr .h1")].filter(s).map(df).filter(o => o.right > o.left);
    return { heads: e, boxes: r, soon: a }
}
function bf(s, t) {
    let keepIn = ge.classList.contains("in");
    ge.querySelector("span").textContent = s, ge.className = "bubble " + t + (keepIn ? " in" : ""), ge.style.right = "auto", ge.style.bottom = "auto", ge.style.left = "0px", ge.style.top = "0px";
    let c = ge.offsetWidth, l = ge.offsetHeight,
        { body: h, head: u } = Ah(),
        f = (u.top + u.bottom) / 2,
        g = 40,
        { heads: x, boxes: m, soon: p } = kg();
    let hit = v => x.some(N => nn(v, N, 6)) || m.some(N => nn(v, N, 6)) || p.some(N => nn(v, N, 4)) || nn(v, h, 4) || v.right > h.left - 8 || v.bottom > 640 || v.right > 1268 || v.top < 64;
    let place = () => {
        let x0 = Math.max(12, h.left - g - c),
            y0 = Math.max(72, Math.min(536 - l, u.top + 8));
        return { left: x0, top: y0, right: x0 + c, bottom: y0 + l }
    };
    let box = place();
    if (hit(box) || box.left < 12) { ge.classList.add("compact"), c = ge.offsetWidth, l = ge.offsetHeight, box = place() }
    if (hit(box) || box.left < 12) { ge.classList.add("tight"), c = ge.offsetWidth, l = ge.offsetHeight, box = place() }
    let cls = "sideR";
    if (hit(box) || box.left < 12) {
        let x0 = Math.max(12, h.left - g - c);
        for (let y0 = Math.max(72, u.top + 8); y0 <= 536 - l; y0 += 8) {
            let lower = { left: x0, top: y0, right: x0 + c, bottom: y0 + l };
            if (!hit(lower) && lower.left >= 12 && lower.right <= h.left - 8) { box = lower; break }
        }
    }
    if (hit(box) || box.left < 12) {
        let x0 = Math.max(12, Math.min(1268 - c, (u.left + u.right) / 2 - c / 2)),
            y0 = Math.max(72, u.top - l - 16);
        let above = { left: x0, top: y0, right: x0 + c, bottom: y0 + l };
        if (!hit(above) && above.bottom < u.top - 4) box = above, cls = "bot"
    }
    ge.className = "bubble " + cls + " " + t + (ge.classList.contains("compact") ? " compact" : "") + (ge.classList.contains("tight") ? " tight" : "") + (keepIn ? " in" : "");
    ge.style.left = box.left + "px", ge.style.top = box.top + "px";
    ge.style.setProperty("--ty", Math.max(16, Math.min(l - 44, f - box.top - 14)) + "px");
    ge.style.setProperty("--tx", Math.max(18, Math.min(c - 46, (u.left + u.right) / 2 - box.left - 14)) + "px");
    let Tfix = ++bh;
    clearInterval(wh), keepIn ? ge.classList.add("in") : requestAnimationFrame(() => { Tfix === bh && ge.classList.add("in") }), wh = setInterval(() => {
        if (Tfix !== bh) { clearInterval(wh); return }
        if (!ge.classList.contains("in") || Bg()) return;
        bf(s, t)
    }, 300)
}
function Bg() {
    let s = parseFloat(ge.style.left), t = parseFloat(ge.style.top),
        e = { left: s, top: t, right: s + ge.offsetWidth, bottom: t + ge.offsetHeight },
        { body: n, head: i } = Ah(), r = kg();
    return e.right <= n.left - 6 && e.right <= i.left + 10 && !(nn(e, n, 0) || nn(e, i, 0) || r.heads.some(a => nn(e, a, 0)) || r.boxes.some(a => nn(e, a, 0)))
}
function Ye(s, t = "") { bf(s, t) }
function Oi(s, t = "") { bf(s, t) }
function _e() { bh++, clearInterval(wh), ge.classList.remove("in") }
var ra = null;
function Re(s, t = .62, e = .6) {
    we(), ra = s, s.classList.add("cueGlow");
    let n = Bn.getBoundingClientRect(), i = n.width / 1280, r = s.getBoundingClientRect();
    Mh.style.left = (r.left - n.left) / i + r.width / i * t + "px", Mh.style.top = (r.top - n.top) / i + r.height / i * e + "px", Mh.classList.remove("hide")
}
function we() { Mh.classList.add("hide"), ra && ra.classList.remove("cueGlow"), ra = null }
var Zt = { level: "NK", visited: {} },
    jn = new vh,
    oa = [
        { id: "title", time: "30 Min", st: 0, build: buildTitle },
        { id: "s01", time: "1 Min", st: 1, build: buildWelcome, hint: "hsimple", simple: "hsimple" },
        { id: "s02", time: "2 Min", st: 1, build: buildRecall, hint: "h2", simple: "hsimple" },
        { id: "s03", time: "2.5 Min", st: 2, build: buildWatch, hint: "hhint", simple: "hsimple" },
        { id: "s04", time: "2 Min", st: 2, build: buildFix, hint: "hhint", simple: "hsimple" },
        { id: "s05", time: "2.5 Min", st: 2, build: buildMethod, hint: "h5", simple: "hsimple" },
        { id: "s06", time: "4 Min", st: 3, build: buildMissing, hint: "h6", simple: "hsimple" },
        { id: "s07", time: "4 Min", st: 3, build: buildOrder, hint: "h7", simple: "hsimple" },
        { id: "s08", time: "2 Min", st: 4, build: buildPredict, hint: "h8", simple: "hsimple" },
        { id: "s09", time: "5 Min", st: 4, build: buildRepair, hint: "h9", simple: "hsimple" },
        { id: "s10", time: "3 Min", st: 5, build: buildQuiz, hint: "h11", simple: "hsimple" },
        { id: "s11", time: "2 Min", st: 5, build: buildEnd }
    ],
    _f = [null, ["Recall", "Think back"], ["Model", "Watch and learn"], ["Practise", "Your turn"], ["Apply", "Use what you learned"], ["Check", "Show what you know"]],
    ff = 0, vf = !1;
function gb(s) {
    let t = de("#stages");
    t.classList.toggle("hide", !s), s && (t.innerHTML = `<span class="sl">Part ${s} of 5 · ${_f[s][0]}</span><div class="sb">${[1, 2, 3, 4, 5].map(e => `<i class="${e < s ? "done" : e === s ? "cur" : ""}"></i>`).join("")}</div>`)
}
async function xb(s, t, e) {
    let n = It(`<div class="stageBan pop"><small>Part ${t} of 5</small><b>${_f[t][0]}</b><span>${_f[t][1]}</span></div>`);
    s.append(n), Ft(n), await ft("st" + t, e), await lt(250, e), sn(n), await lt(380, e), n.remove()
}
function So(s) {
    Zt.cp = { s: oa[Rn].id, p: s }, jn.save({ loc: Rn, data: Zt })
}
var Rh = s => Bi(oa.findIndex(t => t.id === s)),
    Rn = 0,
    Hg = { hint: "hhint", simple: "hsimple", ex: "hex", adult: "hadult" };
async function Bi(s, t = !1) {
    let e = ++Kn.id,
        n = { id: e, alive: () => Kn.id === e },
        i = Kn;
    if (Kn = n, i.id = -1, ki(), we(), _e(), Tf(!0), document.querySelectorAll(".spot").forEach(c => c.classList.remove("spot")), di = !1, at.paused = !1, de("#pauseBtn").classList.remove("paused"), t || (de("#fade").classList.add("on"), mt("whoosh", .45), await new Promise(c => setTimeout(c, 480))), !n.alive()) return;
    Rn = s;
    let r = oa[s];
    Ng.innerHTML = "", at.reset(), clearProps(), de("#timeFlag").textContent = r.time, de("#timeFlag").classList.toggle("hide", !r.time), gb(r.st), de("#prevBtn").disabled = s === 0, Hg = {
        hint: r.hint || "hhint", simple: r.simple || "hsimple", ex: r.ex || "hex", adult: "hadult"
    };
    let a = t && Zt.cp && Zt.cp.s === r.id && Zt.cp.p || 0;
    Zt.cp = { s: r.id, p: a };
    let o = It('<div class="scr"></div>');
    Ng.appendChild(o), Zt.visited[r.id] = 1, jn.save({ loc: s, data: Zt }), setTimeout(() => de("#fade").classList.remove("on"), t ? 0 : 60);
    try {
        r.st && r.st !== ff ? (ff = r.st, await xb(o, r.st, n)) : ff = r.st, vf && (vf = !1, Ye($e.wback[1]), await ft("wback", n), _e()), await r.build(o, n, a)
    } catch (c) {
        c instanceof ls || console.error(c)
    }
}

var Qn = s => `img/pics/${s}.webp`,
    Vg = '<svg viewBox="0 0 24 24"><path d="M7 5l12 7-12 7z"/></svg>',
    Gg = '<svg viewBox="0 0 24 24"><path d="M4 12a8 8 0 1 0 2.5-5.8"/><path d="M4 4v5h5"/></svg>';
function Cn(s = 3.95) {
    at.sit(false), at.neo.position.set(Math.min(s, 4.12), 0, .4), at.neo.rotation.y = -.4
}
async function Pn() { await at.setCam([0, 2.6, 11], [0, 1.6, 0], 0) }
function pic(s, t = {}) {
    let e = t.w ? `style="width:${t.w}px;height:${t.h || t.w}px${t.pos ? `;position:absolute;left:${t.x}px;top:${t.y}px` : ""}"` : "";
    return It(`<div class="pcard ${t.cls || ""}" data-k="${s}" ${e}><img src="${Qn(s)}" alt="${t.alt || s}" draggable="false">${t.cap ? `<span class="cap">${t.cap}</span>` : ""}</div>`)
}
function ds(s, t, e, n = "Next", i) {
    let r = It(`<button class="btn mid pop" style="position:absolute;left:${t}px;top:${e}px">${n} ${Vg}</button>`);
    return s.append(r), r.onclick = () => {
        !r.classList.contains("in") || r.getAttribute("aria-disabled") === "true" || (mt("tap"), we(), (i || (() => Bi(Rn + 1)))())
    }, r
}
function Sb(s, t, e) {
    let n = It(`<button class="btn mid alt pop" style="position:absolute;left:${t}px;top:${e}px">${Gg} Watch again</button>`);
    return s.append(n), n.onclick = () => { n.classList.contains("in") && (mt("tap"), we(), Bi(Rn)) }, n
}
async function Co(s, t, { replay: e = !0, key: n = "b6", y: i = 500 } = {}) {
    document.querySelectorAll("#screens .instr.in").forEach(sn);
    let r = e ? Sb(s, 96, i) : null,
        a = ds(s, e ? 430 : 110, i);
    r && Ft(r), await lt(150, t), Ft(a), await lt(220, t), Re(a), await ft(n, t)
}
function fi(s, t, e) {
    let n = It(`<div class="instr tap pop" style="left:${t}px;top:${e}px"></div>`);
    return s.append(n), {
        e: n,
        async set(i, r) {
            n.classList.contains("in") && (sn(n), await lt(280, r)), n.className = "instr tap pop", n.textContent = i, Ft(n)
        },
        hide() { sn(n) }
    }
}
async function waitContinue(t, y = 500) {
    document.querySelectorAll("#screens .instr.in").forEach(el => { el.classList.remove("in"); el.style.display = "none" });
    let s = document.querySelector("#screens .scr") || document.getElementById("screens");
    let a = ds(s, 96, y, "Continue");
    a.dataset.label = "Continue";
    a.id = "continueBtn", a.onclick = null;
    Ft(a), await lt(220, t), Re(a, .58, -.18);
    await ft("cgo", t);
    await new Promise((e, n) => {
        let i = setInterval(() => { if (!t.alive()) { clearInterval(i), n(new ls) } }, 80);
        a.onclick = () => {
            if (!a.classList.contains("in")) return;
            clearInterval(i), mt("tap"), we(), e()
        }
    });
    sn(a), await lt(280, t), a.remove()
}
async function sayOk(t, key, bubble) {
    Ye(bubble || $e[key][1], "ok"), at.cheer(2.2), await ft(key, t), _e()
}
async function sayTry(t, key, bubble) {
    at.puzzled(!0), Ye(bubble || $e[key][1]), await ft(key, t), at.puzzled(!1), _e()
}

var props = [];
function clearProps() {
    props.forEach(p => { p.parent && p.parent.remove(p) }), props = []
}
function mat(color, extra = {}) {
    return new at.THREE.MeshPhysicalMaterial({ color, roughness: extra.r ?? .45, metalness: 0, clearcoat: .35 })
}
function addProp(mesh) {
    at.scene.add(mesh), at.track(mesh), props.push(mesh), mesh.traverse(o => { if (o.isMesh) o.castShadow = o.receiveShadow = true });
    return mesh
}
function makeBottle(open) {
    let g = new at.THREE.Group, T = at.THREE;
    let body = new T.Mesh(new T.CylinderGeometry(.28, .32, .7, 24), mat(0x3ED5E4));
    body.position.y = .35, g.add(body);
    let neck = new T.Mesh(new T.CylinderGeometry(.12, .14, .18, 16), mat(0x7C5CC4));
    neck.position.y = .78, g.add(neck);
    if (!open) {
        let cap = new T.Mesh(new T.CylinderGeometry(.14, .14, .1, 16), mat(0x475569));
        cap.position.y = .9, g.add(cap), g.userData.cap = cap
    }
    return g
}
function makeWand() {
    let g = new at.THREE.Group, T = at.THREE;
    let stick = new T.Mesh(new T.CylinderGeometry(.045, .045, 1.05, 12), mat(0x7C5CC4));
    stick.position.y = .52, g.add(stick);
    let ring = new T.Mesh(new T.TorusGeometry(.2, .035, 12, 28), mat(0x3ED5E4, { r: .2 }));
    ring.position.y = 1.08, g.add(ring);
    let rim = new T.Mesh(new T.TorusGeometry(.2, .012, 8, 28), mat(0xffffff, { r: .3 }));
    rim.position.y = 1.08, rim.position.z = .02, g.add(rim);
    return g
}
function makeBubbles() {
    let g = new at.THREE.Group, T = at.THREE;
    [[0, 1.35, 0, .2], [.32, 1.62, .1, .28], [-.26, 1.78, -.05, .16], [.12, 2.05, .05, .22], [-.08, 2.28, 0, .14]].forEach(([x, y, z, r]) => {
        let b = new T.Mesh(new T.SphereGeometry(r, 18, 14), new T.MeshPhysicalMaterial({ color: 0x3ED5E4, transparent: true, opacity: .82, roughness: .08, clearcoat: 1 }));
        b.position.set(x, y, z), g.add(b);
        let shine = new T.Mesh(new T.SphereGeometry(r * .28, 10, 8), new T.MeshBasicMaterial({ color: 0xffffff }));
        shine.position.set(x - r * .3, y + r * .3, z + r * .4), g.add(shine)
    });
    return g
}
function makeBowl(food) {
    let g = new at.THREE.Group, T = at.THREE;
    let bowl = new T.Mesh(new T.SphereGeometry(.38, 20, 12, 0, Math.PI * 2, 0, Math.PI / 2), mat(0x7C5CC4));
    bowl.rotation.x = Math.PI, bowl.position.y = .38, g.add(bowl);
    if (food) {
        let f = new T.Mesh(new T.SphereGeometry(.12, 12, 10), mat(0xF6C344));
        f.position.set(-.08, .28, .05), g.add(f);
        let f2 = f.clone(); f2.position.set(.1, .3, -.04), g.add(f2)
    }
    return g
}
function makeCat() {
    let g = new at.THREE.Group, T = at.THREE;
    let fur = mat(0x8A7BBB), dark = mat(0x5E4E9A);
    let body = new T.Mesh(new T.SphereGeometry(.36, 18, 14), fur);
    body.scale.set(1.25, .85, .9), body.position.set(0, .34, 0), g.add(body);
    let head = new T.Mesh(new T.SphereGeometry(.28, 16, 12), fur);
    head.position.set(.34, .62, .08), g.add(head);
    [-1, 1].forEach(s => {
        let ear = new T.Mesh(new T.ConeGeometry(.09, .2, 8), dark);
        ear.position.set(.34, .9, .08 + s * .14), g.add(ear);
        let eye = new T.Mesh(new T.SphereGeometry(.045, 10, 8), mat(0x3ED5E4));
        eye.position.set(.56, .66, .08 + s * .1), g.add(eye);
        let leg = new T.Mesh(new T.CylinderGeometry(.07, .08, .28, 10), fur);
        leg.position.set(s * .16, .14, .16), g.add(leg)
    });
    let nose = new T.Mesh(new T.SphereGeometry(.035, 8, 8), mat(0xF6C344));
    nose.position.set(.6, .58, .08), g.add(nose);
    let tail = new T.Mesh(new T.TorusGeometry(.22, .045, 8, 16, Math.PI), fur);
    tail.position.set(-.38, .42, 0), tail.rotation.z = .8, g.add(tail);
    g.userData.head = head;
    return g
}
function makeBucket() {
    let g = new at.THREE.Group, T = at.THREE;
    let b = new T.Mesh(new T.CylinderGeometry(.34, .26, .52, 20), mat(0x3ED5E4));
    b.position.y = .26, g.add(b);
    let sand = new T.Mesh(new T.SphereGeometry(.22, 12, 10), mat(0xF6C344));
    sand.scale.y = .45, sand.position.y = .42, g.add(sand), g.userData.sand = sand;
    let handle = new T.Mesh(new T.TorusGeometry(.22, .025, 8, 18, Math.PI), mat(0x7C5CC4));
    handle.position.y = .52, g.add(handle);
    return g
}
function makeCastle() {
    let g = new at.THREE.Group, T = at.THREE;
    let sand = mat(0xF6C344);
    [[-.28, .22], [.28, .22], [0, .22]].forEach(([x, y], i) => {
        let tower = new T.Mesh(new T.CylinderGeometry(.16, .2, i === 2 ? .7 : .48, 8), sand);
        tower.position.set(x, i === 2 ? .35 : .24, i === 2 ? -.05 : .12), g.add(tower);
        let cap = new T.Mesh(new T.ConeGeometry(.2, .22, 8), mat(0x7C5CC4));
        cap.position.set(x, i === 2 ? .8 : .58, i === 2 ? -.05 : .12), g.add(cap)
    });
    let wall = new T.Mesh(new T.BoxGeometry(.7, .28, .42), sand);
    wall.position.y = .16, g.add(wall);
    return g
}
function makeTeddy() {
    let g = new at.THREE.Group, T = at.THREE;
    let fur = mat(0xC49A6C), dark = mat(0x8A6238);
    let body = new T.Mesh(new T.SphereGeometry(.4, 18, 14), fur);
    body.scale.set(1, 1.05, .85), body.position.y = .48, g.add(body);
    let head = new T.Mesh(new T.SphereGeometry(.3, 16, 12), fur);
    head.position.y = 1.08, g.add(head);
    [-1, 1].forEach(s => {
        let ear = new T.Mesh(new T.SphereGeometry(.12, 12, 10), fur);
        ear.position.set(s * .24, 1.32, 0), g.add(ear);
        let eye = new T.Mesh(new T.SphereGeometry(.04, 8, 8), mat(0x0F172A));
        eye.position.set(s * .1, 1.12, .26), g.add(eye);
        let arm = new T.Group;
        arm.position.set(s * .38, .72, .05);
        let limb = new T.Mesh(new T.CylinderGeometry(.09, .1, .36, 10), fur);
        limb.position.y = -.18, arm.add(limb);
        let paw = new T.Mesh(new T.SphereGeometry(.11, 10, 8), fur);
        paw.position.y = -.38, arm.add(paw);
        g.add(arm), g.userData[s < 0 ? "armL" : "armR"] = arm
    });
    let nose = new T.Mesh(new T.SphereGeometry(.05, 8, 8), dark);
    nose.position.set(0, 1.02, .28), g.add(nose);
    let belly = new T.Mesh(new T.SphereGeometry(.2, 12, 10), mat(0xE4E3EE));
    belly.scale.z = .4, belly.position.set(0, .46, .28), g.add(belly);
    return g
}
function place(obj, x, z) {
    obj.position.set(x, 0, z), addProp(obj);
    return obj
}
async function neoDo(kind, t, hold = 1.4) {
    at.sit(false), at.neo.position.y = 0;
    if (kind === "stand") { at.pose("stand", hold), at.hop() }
    if (kind === "clap") at.pose("clap", hold);
    if (kind === "sit") { at.sit(true), at.neo.position.y = 0 }
    if (kind === "wave") { at.pose(""), at.wave(hold) }
    if (kind === "bow") at.pose("bow", hold);
    if (kind === "hold") at.pose("hold", hold);
    await lt(Math.min(900, hold * 500), t)
}
function light(row, key) {
    row.querySelectorAll(".pcard").forEach(c => c.classList.toggle("lit", c.dataset.k === key))
}
function choicePic(key, cap, x, y) {
    return It(`<button class="choiceCard" data-k="${key}" style="left:${x}px;top:${y}px">${pic(key, { cap, alt: cap }).outerHTML}</button>`)
}

async function buildTitle(s, t) {
    await at.setCam([0, 4.2, 15], [0, 2, 0], 0), at.neo.position.set(3.55, 0, .6), at.neo.rotation.y = -.42;
    let bottle = place(makeBottle(false), 1.15, 1.7);
    bottle.scale.setScalar(1.15);
    let e = It('<div class="kicker pop" style="left:96px;top:128px">Picture algorithms</div>'),
        n = It(`<div class="h1" style="left:96px;top:196px;width:640px;font-size:44px">${an("Picture Instructions")}<br>${an("Follow, Find the Gap, Fix")}</div>`),
        sub = It('<div class="goalChip pop" style="left:96px;top:400px">Pictures can tell me what to do!</div>'),
        i = It(`<button class="btn big pop" style="position:absolute;left:96px;top:490px">Start ${Vg}</button>`);
    s.append(e, n, sub, i), i.onclick = () => { i.classList.contains("in") && (mt("tap"), we(), Rh("s01")) };
    at.setCam([0, 2.6, 11], [0, 1.6, 0], 2.4), Ft(e), await ft("t1", t), rn(n), await ft("t2", t), Ft(sub), Ye("Pictures can tell me what to do!"), at.wave(2.2), await ft("t3", t), _e(), Ft(i), await lt(200, t), Re(i), await ft("t4", t)
}
async function buildWelcome(s, t) {
    await Pn(), at.neo.visible = !1;
    let e = It(`<div class="h1 sm" style="left:80px;top:76px;width:640px">${an("Welcome to Picture Instructions!")}</div>`),
        n = It(`<div class="glass panel pop" style="left:80px;top:168px;width:340px;height:278px;padding:18px 16px">
     <h2 id="lvlHead">Adult: choose a level</h2>
     <button class="lvl sel" data-l="NK"><span class="tick"><svg viewBox="0 0 24 24"><path d="M5 12l5 5 9-10"/></svg></span>Nursery or K</button>
     <button class="lvl" data-l="G12"><span class="tick"><svg viewBox="0 0 24 24"><path d="M5 12l5 5 9-10"/></svg></span>Grades 1 to 2</button></div>`),
        i = It('<div class="glass see today pop" style="left:440px;top:168px;width:230px;height:278px"><b>Today: follow, find the gap, fix!</b></div>'),
        r = It(`<button class="btn pop" style="position:absolute;left:80px;top:490px">Let's go! ${Vg}</button>`);
    s.append(e, n, i, r), n.querySelectorAll(".lvl").forEach(h => {
        h.classList.toggle("sel", h.dataset.l === Zt.level), h.onclick = () => {
            Zt.level = h.dataset.l, n.querySelectorAll(".lvl").forEach(u => u.classList.toggle("sel", u === h)), mt("tap"), jn.save({ loc: Rn, data: Zt })
        }
    }), r.onclick = () => { r.classList.contains("in") && (mt("tap"), we(), Rh("s02")) };
    rn(e), await ft("w1", t);
    let a = at.flyIn(us(3.7, 0, .4), us(4.15, 0, .4));
    at.neo.rotation.y = -.35, await Promise.race([a, lt(900, t)]), at.wave(4), Ye("Hi! I can follow pictures."), await ft("w2", t), _e(), Ft(n), await ft("w3", t), Ft(i), Ye("Today: follow, find the gap, fix!"), await ft("w4", t), _e(), Ft(r), Re(r), await ft("w5", t)
}
async function buildRecall(s, t) {
    await Pn(), Cn(3.95);
    let e = It(`<div class="h1 sm" style="left:80px;top:76px;width:680px">${an("Remember Our Command Cards?")}</div>`);
    s.append(e), rn(e), await ft("r1", t);
    let cards = [["stand", "Stand up."], ["clap", "Clap your hands."], ["sit", "Sit down."]];
    let row = It('<div class="picStrip recallStrip pop" style="left:48px;top:168px"></div>');
    cards.forEach(([k, cap]) => row.append(pic(k, { cap, alt: cap })));
    s.append(row), Ft(row), Ye("I do one card at a time."), await ft("r2", t), _e();
    await neoDo("stand", t), await ft("r2a", t);
    await neoDo("clap", t, 2.2), await ft("r2b", t);
    await neoDo("sit", t), await ft("r2c", t);
    at.sit(false), at.pose(""), at.neo.position.y = 0;
    let ask = fi(s, 80, 500);
    await ask.set("Do each card with Neo!", t), await ft("r3", t);
    at.pose("clap", 120);
    await ask.set("Neo is clapping. Tap that card.", t), await ft("r4", t);
    let tries = 0, done = false;
    await new Promise((resolve, reject) => {
        let stop = setInterval(() => { if (!t.alive()) { clearInterval(stop), reject(new ls) } }, 80);
        row.querySelectorAll(".pcard").forEach(card => {
            card.classList.add("tapme"), card.onclick = async () => {
                if (done || !t.alive()) return;
                mt("tap");
                if (card.dataset.k === "clap") {
                    done = true, clearInterval(stop), card.classList.add("sel"), ask.hide(), await sayOk(t, "rok", "Yes! The clap card."), resolve()
                } else {
                    tries++, card.classList.add("shake");
                    if (tries < 2) await sayTry(t, "rtry", "Look at Neo's hands.");
                    else {
                        done = true, clearInterval(stop), ask.hide(), row.querySelector('[data-k="clap"]').classList.add("glow"), at.pose("clap", 4), await ft("rshow", t), resolve()
                    }
                }
            }
        })
    });
    await waitContinue(t)
}
function strip(items, left, top) {
    let row = It(`<div class="picStrip pop" style="left:${left}px;top:${top}px"></div>`);
    items.forEach((it, i) => {
        if (i) row.append(It('<svg class="arrowR" viewBox="0 0 24 24" style="align-self:center;margin-top:40px"><path d="M4 12h14M13 6l6 6-6 6"/></svg>'));
        if (it === "gap") row.append(It('<div class="gap">?</div>'));
        else row.append(pic(it.k, { cap: it.cap, alt: it.cap }))
    });
    return row
}
async function buildWatch(s, t) {
    await Pn(), Cn(3.8);
    let bottle = place(makeBottle(false), 1.35, 1.15);
    let e = It(`<div class="h1 sm" style="left:80px;top:76px;width:640px">${an("Watch: The Bubble Routine")}</div>`);
    let goal = It('<div class="goalChip pop" style="left:80px;top:132px">Goal: blow bubbles!</div>');
    let row = strip([{ k: "bottle", cap: "Open the bottle." }, "gap", { k: "blow", cap: "Blow bubbles." }], 64, 204);
    s.append(e, goal, row), rn(e), await ft("b1", t), Ft(goal), Ye("My goal: blow bubbles!"), await ft("b2", t), _e(), Ft(row), await ft("b3", t);
    light(row, "bottle"), at.pose("hold", 6), await at.tween(bottle.position, { x: 2.55, y: .85 }, .45, "out");
    bottle.userData.cap && (bottle.userData.cap.visible = false);
    await lt(350, t), light(row, "blow"), at.pose(""), at.surprise(2);
    let nob = It('<div class="goalChip pop" style="left:80px;top:470px">No bubbles!</div>');
    s.append(nob), Ft(nob), Ye("Huh? No bubbles!"), await ft("b4", t), _e();
    let note = It('<div class="goalChip pop" style="left:80px;top:400px">A step is missing.</div>');
    s.append(note), Ft(note), await ft("b5", t);
    sn(note), sn(nob), await lt(280, t), note.remove(), nob.remove();
    await Co(s, t, { key: "b6", y: 500 })
}
async function buildFix(s, t) {
    await Pn(), Cn(3.8);
    place(makeBottle(true), 1.2, 1.2);
    let wand = place(makeWand(), 1.85, 1.35);
    let e = It(`<div class="h1 sm" style="left:80px;top:76px;width:640px">${an("Fix It and Run It Again")}</div>`);
    let row = strip([{ k: "bottle", cap: "Open the bottle." }, { k: "dip", cap: "Dip the wand." }, { k: "blow", cap: "Blow bubbles." }], 40, 168);
    wand.position.y = .2;
    s.append(e, row), rn(e), await ft("f1", t), Ft(row), Ye("The missing step is: dip the wand."), await ft("f2", t), _e();
    let run = It('<div class="goalChip pop" style="left:80px;top:478px">Run it again from the start.</div>');
    s.append(run), Ft(run), await ft("f3", t);
    light(row, "bottle"), at.pose("hold", 2), await ft("f4", t);
    light(row, "dip"), at.pose("hold", 4), await at.tween(wand.position, { x: 1.35, y: -.35 }, .45, "inOut"), await at.tween(wand.position, { x: 1.7, y: .45 }, .4, "out");
    light(row, "blow");
    let bubbles = place(makeBubbles(), 2.15, 1.05);
    bubbles.scale.setScalar(.2), await at.tween(bubbles.scale, { x: 1, y: 1, z: 1 }, .6, "back");
    Ye("Bubbles! The fix worked."), at.cheer(2), await ft("f5", t), _e();
    sn(run), await lt(240, t), run.remove();
    await Co(s, t, { key: "f6", y: 500 })
}
async function buildMethod(s, t) {
    await Pn(), Cn(3.95);
    let e = It(`<div class="h1 sm" style="left:80px;top:76px;width:640px">${an("Follow, Find the Gap, Fix")}</div>`);
    s.append(e), rn(e), await ft("m1", t);
    let steps = [
        ["1", "Follow the pictures, left to right.", "m2"],
        ["2", "Find the gap where it stops working.", "m3"],
        ["3", "Fix it, then run it again.", "m4"]
    ];
    for (let i = 0; i < steps.length; i++) {
        let row = It(`<div class="stepRow pop" style="top:${150 + i * 78}px"><span class="n">${steps[i][0]}</span>${steps[i][1]}</div>`);
        s.append(row), Ft(row), await ft(steps[i][2], t)
    }
    s.querySelectorAll(".stepRow").forEach((r, i) => { r.classList.add("mini"), r.style.top = 128 + i * 56 + "px" });
    let panel = It('<div class="panelL quiz pop" style="left:72px;top:300px;width:600px;height:210px"></div>');
    s.append(panel);
    let q = It('<div class="qtxt" style="position:absolute;left:20px;right:20px;top:12px;text-align:center">Neo fixed a strip. What now?</div>');
    let a = It('<button class="choice" style="left:24px;top:78px;width:260px;min-height:108px">Run it again.</button>');
    let b = It('<button class="choice" style="left:316px;top:78px;width:260px;min-height:108px">Guess it is fine.</button>');
    panel.append(q, a, b), Ft(panel), await ft("m5", t);
    a.classList.add("tapme"), b.classList.add("tapme");
    let tries = 0;
    await new Promise((resolve, reject) => {
        let stop = setInterval(() => { if (!t.alive()) { clearInterval(stop), reject(new ls) } }, 80);
        let finish = async (ok) => {
            a.onclick = b.onclick = null, clearInterval(stop);
            if (ok) { a.classList.add("ok"), await sayOk(t, "mok") }
            else { a.classList.add("ok"), b.classList.add("no"), await ft("mshow", t) }
            resolve()
        };
        a.onclick = () => finish(true);
        b.onclick = async () => {
            tries++, b.classList.add("shake");
            if (tries < 2) await sayTry(t, "mtry");
            else finish(false)
        }
    });
    sn(panel), await lt(300, t), panel.remove(), s.querySelectorAll(".stepRow").forEach(r => r.remove()), await waitContinue(t)
}
async function pourInto(bowl, t) {
    let T = at.THREE;
    let bag = new T.Mesh(new T.BoxGeometry(.26, .34, .16), mat(0xF6C344));
    bag.position.set(bowl.position.x - .05, 1.25, bowl.position.z + .05), addProp(bag);
    await at.tween(bag.rotation, { z: 1.15 }, .4, "inOut");
    [[-.08, .3, .04], [.1, .32, -.03], [0, .28, .08]].forEach(([x, y, z]) => {
        let bit = new T.Mesh(new T.SphereGeometry(.09, 10, 8), mat(0xF6C344));
        bit.position.set(x, y, z), bowl.add(bit)
    });
    await at.tween(bag.position, { y: 1.6 }, .25, "out"), bag.visible = false;
    await lt(120, t)
}
async function buildMissing(s, t) {
    await Pn(), Cn(3.9);
    let bowl = place(makeBowl(false), 0.85, 1.35), cat = place(makeCat(), 2.05, 1.15);
    let g12 = Zt.level === "G12";
    let e = It(`<div class="h1 sm" style="left:80px;top:76px;width:640px">${an("Choose the Missing Card")}</div>`);
    let goal = It('<div class="goalChip pop" style="left:80px;top:124px">Goal: feed the cat.</div>');
    let row = strip([{ k: "bowl", cap: "Get the bowl." }, "gap", { k: "cateat", cap: "The cat eats." }], 48, 204);
    s.append(e, goal, row), rn(e), await ft("c1", t), Ft(goal), Ye("My goal: feed the cat."), await ft("c2", t), _e(), Ft(row), await ft("c3", t);
    let ask = fi(s, 64, 404);
    await ask.set("Which card fills the gap?", t);
    let choices = g12 ? [["pour", "Pour the food."], ["blow", "Blow bubbles."], ["fill", "Fill the bucket."]] : [["pour", "Pour the food."], ["blow", "Blow bubbles."]];
    let cards = choices.map((c, i) => choicePic(c[0], c[1], 64 + i * 168, 456));
    cards.forEach(c => s.append(c)), cards.forEach(Ft), await ft("c4", t), g12 && await ft("cg12", t);
    let tries = 0;
    await new Promise((resolve, reject) => {
        let stop = setInterval(() => { if (!t.alive()) { clearInterval(stop), reject(new ls) } }, 80);
        cards.forEach(btn => {
            btn.classList.add("tapme");
            btn.onclick = async () => {
                if (!t.alive()) return;
                mt("tap");
                if (btn.dataset.k === "pour") {
                    clearInterval(stop), btn.classList.add("ok"), cards.forEach(x => x.onclick = null), ask.hide();
                    row.querySelector(".gap").replaceWith(pic("pour", { cap: "Pour the food." }));
                    await pourInto(bowl, t);
                    if (cat.userData.head) await at.tween(cat.userData.head.position, { y: .42 }, .35, "inOut");
                    await sayOk(t, "cok"), resolve()
                } else {
                    tries++, btn.classList.add("shake");
                    if (tries < 2) await sayTry(t, "ctry");
                    else {
                        clearInterval(stop), cards.find(x => x.dataset.k === "pour").classList.add("ok"), ask.hide();
                        row.querySelector(".gap") && row.querySelector(".gap").replaceWith(pic("pour", { cap: "Pour the food." }));
                        await pourInto(bowl, t), await ft("cshow", t), resolve()
                    }
                }
            }
        })
    });
    cards.forEach(c => { sn(c), c.remove() });
    await waitContinue(t, 520)
}
async function neoCastle(bucket, t) {
    at.pose("hold", 2), bucket.userData.sand && (bucket.userData.sand.visible = true), await lt(450, t);
    at.pose("clap", 1.2), await lt(450, t);
    await at.tween(bucket.rotation, { z: Math.PI }, .45, "inOut"), await lt(200, t);
    await at.tween(bucket.position, { y: .7 }, .4, "out");
    place(makeCastle(), 1.45, 1.15), at.pose(""), at.cheer(1.6)
}
async function buildOrder(s, t) {
    await Pn(), Cn(4.05);
    let bucket = place(makeBucket(), 1.35, 1.2);
    bucket.userData.sand.visible = false;
    let e = It(`<div class="h1 sm" style="left:72px;top:70px;width:700px">${an("Put a Four-Step Strip in Order")}</div>`);
    let goal = It('<div class="goalChip pop" style="left:72px;top:118px">Goal: make a sandcastle.</div>');
    s.append(e, goal), rn(e), await ft("k1", t), Ft(goal), Ye("My goal: make a sandcastle."), await ft("k2", t), _e(), await ft("k3", t);
    let order = ["fill", "pat", "turn", "lift"];
    let labels = { fill: "Fill bucket.", pat: "Pat sand.", turn: "Turn over.", lift: "Lift bucket." };
    let shown = ["turn", "fill", "lift", "pat"];
    let tray = It('<div class="orderTray pop" style="left:36px;top:196px"></div>');
    shown.forEach(k => tray.append(pic(k, { cap: labels[k], alt: labels[k] })));
    let boxes = It('<div class="orderBoxes pop" style="left:36px;top:448px"></div>');
    for (let i = 1; i <= 4; i++) {
        boxes.append(It(`<div class="box" data-i="${i}"><span class="num">${i}</span></div>`));
        if (i < 4) boxes.append(It('<svg class="arrowR" viewBox="0 0 24 24"><path d="M4 12h14M13 6l6 6-6 6"/></svg>'))
    }
    s.append(tray, boxes), Ft(tray), Ft(boxes);
    let ask = fi(s, 56, 590);
    await ask.set("Tap a card, then a box: 1, 2, 3, 4.", t), await ft("k4", t);
    let picked = null, placed = {}, locked = false;
    function trayCard(k) { return tray.querySelector(`.pcard[data-k="${k}"]`) }
    tray.querySelectorAll(".pcard").forEach(card => {
        card.onclick = () => {
            if (locked || card.classList.contains("used")) return;
            mt("tap"), tray.querySelectorAll(".pcard").forEach(c => c.classList.remove("sel")), card.classList.add("sel"), picked = card
        }
    });
    boxes.querySelectorAll(".box").forEach(box => {
        box.onclick = () => {
            if (locked) return;
            let filled = box.querySelector(".pcard");
            if (filled) {
                mt("tap");
                let k = filled.dataset.k;
                filled.remove(), delete placed[box.dataset.i];
                let card = trayCard(k);
                card && card.classList.remove("used");
                return
            }
            if (!picked) return;
            mt("tap");
            let k = picked.dataset.k;
            placed[box.dataset.i] = k, picked.classList.add("used"), picked.classList.remove("sel");
            box.append(pic(k, { alt: labels[k] })), picked = null
        }
    });
    let run = It(`<button class="btn mid pop" style="position:absolute;left:80px;top:556px">Run it ${Vg}</button>`);
    s.append(run);
    let showRun = () => {
        let full = Object.keys(placed).length === 4;
        if (full) { ask.hide(), Ft(run), Re(run) }
        else { sn(run), ask.e.classList.contains("in") || Ft(ask.e) }
    };
    let watch = setInterval(showRun, 200);
    await ft("k5", t);
    let tries = 0;
    await new Promise((resolve, reject) => {
        let stop = setInterval(() => { if (!t.alive()) { clearInterval(stop), clearInterval(watch), reject(new ls) } }, 80);
        run.onclick = async () => {
            if (!run.classList.contains("in")) return;
            if (Object.keys(placed).length < 4) { await ask.set("Fill all 4 boxes first.", t); return }
            we(), mt("tap"), locked = true;
            let ok = order.every((k, i) => placed[i + 1] === k);
            if (ok) {
                clearInterval(stop), clearInterval(watch), ask.hide();
                await neoCastle(bucket, t), await sayOk(t, "kok"), resolve()
            } else {
                tries++, run.classList.add("shake"), locked = false;
                if (tries < 2) {
                    await sayTry(t, "ktry"), await ask.set("Tap a card in a box to move it. Then try again.", t)
                } else {
                    clearInterval(stop), clearInterval(watch), ask.hide(), locked = true;
                    boxes.querySelectorAll(".box").forEach((box, i) => { box.querySelector(".pcard") && box.querySelector(".pcard").remove(); box.append(pic(order[i], { alt: labels[order[i]] })) });
                    await neoCastle(bucket, t), await ft("kshow", t), resolve()
                }
            }
        }
    });
    sn(run), run.remove(), tray.remove();
    await waitContinue(t, 556)
}
async function teddyAct(teddy, kind, t) {
    let L = teddy.userData.armL, R = teddy.userData.armR;
    if (kind === "wave" && R) R.rotation.z = -1.3;
    if (kind === "clap") { if (L) L.rotation.z = .95; if (R) R.rotation.z = -.95 }
    if (kind === "bow") teddy.rotation.x = .42;
    await lt(800, t);
    teddy.rotation.x = 0;
    if (L) L.rotation.z = 0;
    if (R) R.rotation.z = 0
}
async function buildPredict(s, t) {
    await Pn(), Cn(4.05);
    let teddy = place(makeTeddy(), 1.35, 1.15);
    let g12 = Zt.level === "G12";
    let e = It(`<div class="h1 sm" style="left:80px;top:76px;width:560px">${an("Predict the Puppet")}</div>`);
    let rule = It('<div class="goalChip pop" style="left:80px;top:124px">Teddy does what the picture card shows.</div>');
    let card = pic("i_clap", { w: 140, pos: 1, x: 64, y: 188, cap: "Clap" });
    s.append(e, rule, card), rn(e), await ft("p1", t), Ft(rule), Ye("Teddy does what the picture card shows."), await ft("p2", t), _e(), Ft(card);
    let opts = g12 ? [["t_wave", "wave", "Wave"], ["t_clap", "clap", "Clap"], ["t_bow", "bow", "Bow"]] : [["t_wave", "wave", "Wave"], ["t_clap", "clap", "Clap"]];
    let cards = opts.map((o, i) => {
        let btn = choicePic(o[0], o[2], 248 + i * 168, 468);
        btn.dataset.act = o[1];
        return btn
    });
    cards.forEach(c => s.append(c)), cards.forEach(Ft), await ft("p3", t);
    let tries = 0, guess = "";
    await new Promise((resolve, reject) => {
        let stop = setInterval(() => { if (!t.alive()) { clearInterval(stop), reject(new ls) } }, 80);
        cards.forEach(btn => {
            btn.classList.add("tapme");
            btn.onclick = async () => {
                if (!t.alive()) return;
                mt("tap"), guess = btn.dataset.act;
                if (guess === "clap" || tries >= 1) { clearInterval(stop), cards.forEach(x => x.onclick = null), resolve() }
                else { tries++, btn.classList.add("shake"), await sayTry(t, "ptry") }
            }
        })
    });
    await ft("p4", t), await teddyAct(teddy, "clap", t);
    if (guess === "clap") await sayOk(t, "pok", "You predicted it!");
    else { cards.find(x => x.dataset.act === "clap").classList.add("ok"), await ft("pshow", t) }
    if (g12) {
        card.remove(), cards.forEach(c => c.style.display = "none");
        let show = strip([{ k: "i_wave", cap: "Wave." }, { k: "i_bow", cap: "Bow." }], 64, 196);
        s.append(show), Ft(show), await ft("pg12", t);
        light(show, "i_wave"), await ft("pwave", t), await teddyAct(teddy, "wave", t);
        light(show, "i_bow"), await ft("pbow", t), await teddyAct(teddy, "bow", t)
    }
    cards.forEach(c => { sn(c), c.remove() }), await Co(s, t, { replay: false, key: "p5", y: 560 })
}
async function buildRepair(s, t) {
    await Pn(), Cn(4.05);
    let teddy = place(makeTeddy(), 1.3, 1.1);
    let e = It(`<div class="h1 sm" style="left:80px;top:76px;width:520px">${an("Test the Repair")}</div>`);
    let goal = It('<div class="goalChip pop" style="left:80px;top:124px">Teddy\'s show: wave, clap, bow.</div>');
    let row = strip([{ k: "i_wave", cap: "Wave." }, "gap", { k: "i_bow", cap: "Bow." }], 40, 196);
    s.append(e, goal, row), rn(e), await ft("x1", t), Ft(goal), Ye("Teddy's show: wave, clap, bow."), await ft("x2", t), _e(), Ft(row);
    let gapChip = It('<div class="goalChip pop" style="left:64px;top:404px">One card is missing. Fix it.</div>');
    s.append(gapChip), Ft(gapChip), await ft("x3", t);
    let cards = [["i_clap", "Clap."], ["i_wave", "Wave."], ["blow", "Blow bubbles."]].map((c, i) => choicePic(c[0], c[1], 64 + i * 168, 492));
    cards.forEach(c => s.append(c)), cards.forEach(Ft);
    let tries = 0, fixed = false;
    await new Promise((resolve, reject) => {
        let stop = setInterval(() => { if (!t.alive()) { clearInterval(stop), reject(new ls) } }, 80);
        cards.forEach(btn => {
            btn.classList.add("tapme");
            btn.onclick = async () => {
                if (fixed || !t.alive()) return;
                mt("tap");
                if (btn.dataset.k === "i_clap") {
                    fixed = true, clearInterval(stop), btn.classList.add("ok"), Ye("Clap!"), mt("chime"), await lt(500, t), _e(), resolve()
                } else {
                    tries++, btn.classList.add("shake");
                    if (tries < 2) await sayTry(t, "xtry");
                    else { fixed = true, clearInterval(stop), cards.find(x => x.dataset.k === "i_clap").classList.add("ok"), await ft("xshow", t), resolve() }
                }
            }
        })
    });
    row.querySelector(".gap").replaceWith(pic("i_clap", { cap: "Clap." }));
    cards.forEach(c => { sn(c), c.remove() }), sn(gapChip), gapChip.remove();
    let run = It(`<button class="btn mid pop" style="position:absolute;left:80px;top:470px">Run it again ${Vg}</button>`);
    s.append(run), Ft(run), await ft("x4", t), Re(run);
    await new Promise((resolve, reject) => {
        let stop = setInterval(() => { if (!t.alive()) { clearInterval(stop), reject(new ls) } }, 80);
        run.onclick = () => { if (!run.classList.contains("in")) return; clearInterval(stop), mt("tap"), we(), resolve() }
    });
    run.remove();
    light(row, "i_wave"), await teddyAct(teddy, "wave", t);
    light(row, "i_clap"), await teddyAct(teddy, "clap", t);
    light(row, "i_bow"), await teddyAct(teddy, "bow", t);
    let q = It('<div class="goalChip pop" style="left:72px;top:430px">Did the show match the goal?</div>');
    let yes = It('<button class="choice pop" style="left:72px;top:500px;width:150px;min-height:64px">Yes</button>');
    let no = It('<button class="choice pop" style="left:240px;top:500px;width:150px;min-height:64px">No</button>');
    s.append(q, yes, no), Ft(q), Ft(yes), Ft(no), await ft("x5", t);
    let noTries = 0;
    await new Promise((resolve, reject) => {
        let stop = setInterval(() => { if (!t.alive()) { clearInterval(stop), reject(new ls) } }, 80);
        yes.onclick = async () => { clearInterval(stop), mt("tap"), yes.classList.add("ok"), no.onclick = null, await sayOk(t, "xok"), resolve() };
        no.onclick = async () => {
            if (noTries >= 2) return;
            mt("tap"), no.classList.add("shake"), noTries++;
            if (noTries < 2) await sayTry(t, "xtry");
            else { yes.classList.add("glow", "ok"), no.onclick = null, await ft("xshow", t) }
        }
    });
    q.remove(), yes.remove(), no.remove();
    let off = It('<div class="goalChip pop" style="left:72px;top:430px;width:560px;font-size:20px">Off-screen: let an adult or a puppet follow it too!</div>');
    s.append(off), Ft(off), await ft("x6", t);
    off.remove(), await waitContinue(t)
}
async function buildQuiz(s, t) {
    await Pn(), Cn(4.0);
    let e = It(`<div class="h1 sm" style="left:56px;top:70px;width:640px;font-size:30px;white-space:nowrap">${an("Quiz Time: Three Picture Tasks")}</div>`);
    let stars = It('<div class="stars pop" style="left:56px;top:118px"><i></i><i></i><i></i></div>');
    s.append(e, stars), rn(e), Ft(stars), await ft("q0", t);
    let qs = [
        { key: "q1", ask: "Follow a two-card picture instruction.", a: "Wave, then bow.", b: "Bow, then wave.", ok: 0, show: "qs1", pics: [{ k: "i_wave", cap: "Wave." }, { k: "i_bow", cap: "Bow." }] },
        { key: "q2", ask: "Choose the missing step in a new routine.", a: "Brush your teeth.", b: "Pat the sand flat.", ok: 0, show: "qs2", pics: [{ k: "paste", cap: "Toothpaste." }, "gap", { k: "rinse", cap: "Rinse." }] },
        { key: "q3", ask: "Show how you know the repair worked.", a: "Run it again and watch.", b: "Just guess it is fine.", ok: 0, show: "qs3" }
    ];
    let score = 0;
    for (let i = 0; i < qs.length; i++) {
        let q = qs[i];
        let panel = It(`<div class="panelL quiz pop" style="left:48px;top:176px;width:640px;height:${q.pics ? 400 : 300}px"></div>`);
        panel.append(It(`<div class="qtxt" style="position:absolute;left:18px;right:18px;top:12px;text-align:center;font-size:24px">${i + 1}. ${q.ask}</div>`));
        if (q.pics) {
            let row = It('<div class="quizStrip"></div>');
            q.pics.forEach(it => row.append(it === "gap" ? It('<div class="gap">?</div>') : pic(it.k, { cap: it.cap, alt: it.cap })));
            panel.append(row)
        }
        let top = q.pics ? 230 : 90;
        let a = It(`<button class="choice wide" style="left:24px;top:${top}px;width:286px;min-height:120px">${q.a}</button>`);
        let b = It(`<button class="choice wide" style="left:326px;top:${top}px;width:286px;min-height:120px">${q.b}</button>`);
        panel.append(a, b), s.append(panel), Ft(panel), await ft(q.key, t);
        a.classList.add("tapme"), b.classList.add("tapme");
        let tries = 0;
        let result = await new Promise((resolve, reject) => {
            let stop = setInterval(() => { if (!t.alive()) { clearInterval(stop), reject(new ls) } }, 80);
            let pick = async (idx, btn) => {
                if (idx === q.ok) { clearInterval(stop), btn.classList.add("ok"), resolve(tries === 0) }
                else {
                    tries++, btn.classList.add("shake");
                    if (tries < 2) await sayTry(t, "qtry", "Not yet. Try again!");
                    else { clearInterval(stop), (q.ok === 0 ? a : b).classList.add("ok"), btn.classList.add("no"), await ft(q.show, t), resolve(false) }
                }
            };
            a.onclick = () => pick(0, a);
            b.onclick = () => pick(1, b)
        });
        if (result) stars.children[i].classList.add("full"), score++;
        else stars.children[i].classList.add("half");
        if (result || tries === 1) await sayOk(t, "qok");
        Zt["q" + i] = result ? 1 : 0;
        sn(panel), await lt(280, t), panel.remove()
    }
    jn.score(score, 3);
    let done = It('<div class="instr tell pop" style="left:96px;top:220px;font-size:40px;padding:20px 44px">All done!</div>');
    s.append(done), Ft(done), at.cheer(1.6);
    let y = ds(s, 110, 360);
    Ft(y), Re(y), await ft("q5", t)
}
async function buildEnd(s, t) {
    await Pn(), Cn(3.95);
    let e = It(`<div class="h1 sm" style="left:80px;top:76px;width:560px">${an("Hooray! Picture Fixer!")}</div>`);
    s.append(e), rn(e);
    let star = at.tokens.last;
    star.visible = true;
    let head = Ah().head;
    let sx = Math.max(90, head.left - 110), sy = Math.min(head.bottom - 10, Math.max(150, head.top + 40));
    star.position.copy(at.stageToWorld(sx, sy, 9)), star.scale.setScalar(.5), star.userData.spin = 1.2;
    Ye("Hooray! Picture fixer!", "ok"), at.cheer(3), await ft("e1", t), _e();
    let proj = It(`<div class="proj pop" style="left:64px;top:150px;width:600px;background:rgba(255,255,255,.96);border:4px solid #37D3E6"><h3>My Picture Algorithm</h3><p>Create a four-step pretend picnic-packing routine; remove one important step, then help a partner identify and repair the gap.</p><span class="tchip">60 min project + 30 min assessment</span><div class="thumbs"><img src="${Qn("basket")}" alt=""><img src="${Qn("apple")}" alt=""><img src="${Qn("blanket")}" alt=""></div><em class="pop" id="prt">No screen? Use the print-and-act cards.</em></div>`);
    s.append(proj), Ft(proj), await ft("e2", t), Ft(proj.querySelector("#prt")), await ft("e3", t), await lt(250, t), sn(proj), await lt(350, t), proj.remove();
    let quick = It('<div class="proj pop" style="left:64px;top:156px;width:600px;background:rgba(255,255,255,.96);border:4px solid #7C5CC4"><h3>Quick try, about 1 minute</h3><p>Say the steps for putting on shoes, but skip one. Can the adult find the gap? This is a warm-up, not the project.</p></div>');
    s.append(quick), Ft(quick), await ft("e4", t);
    let a = ds(s, 80, 470, "Finish", () => finishCourse(s));
    a.classList.add("big"), Ft(a), Re(a), Ye("Bye-bye, friend!"), at.wave(4), await ft("e5", t), _e()
}
var needVisit = ["s01", "s02", "s03", "s04", "s05", "s06", "s07", "s08", "s09", "s10", "s11"];
async function finishCourse(s) {
    let t = Kn, e = needVisit.every(i => Zt.visited[i]);
    e && (Zt.complete = !0, jn.save({ loc: 0, data: Zt }), jn.complete());
    s.querySelectorAll(".pop").forEach(i => sn(i)), await lt(400, t).catch(() => {});
    let n = It(`<div class="glass endCard pop" style="left:140px;top:170px;width:640px;height:330px"><b>${e ? "Well done, Picture Fixer!" : "Almost there!"}</b><span>${e ? "You finished Picture Instructions. You can close this lesson now." : "Some screens are not visited yet. Use Back to see them."}</span><button class="btn mid alt" id="again">${Gg} Play again</button></div>`);
    s.append(n), Ft(n), n.querySelector("#again").onclick = () => { mt("tap"), Bi(0) }, at.confetti.burst(us(-1, 4, 1)), at.cheer(2), e && ft("edone", t).then(() => { _e(), jn.finish() }).catch(() => {})
}
de("#prevBtn").onclick = () => { Rn > 0 && (mt("tap"), Bi(Rn - 1)) };
de("#replayBtn").onclick = () => { mt("tap"), Bi(Rn) };
de("#pauseBtn").onclick = () => {
    di = !di, at.paused = di, de("#pauseBtn").classList.toggle("paused", di), Ve && (di ? Ve.a.pause() : Fi || Ve.a.play().catch(() => {}))
};
de("#ccBtn").onclick = () => {
    or = !or, de("#ccBtn").setAttribute("aria-pressed", or), ui.classList.toggle("hide", !or), ui.textContent = or && Ve && ui.dataset.t || ""
};
var Eh = de("#askMenu"), hr = null;
function Tf(s) {
    clearTimeout(bo), hr && (hr.pause(), hr = null, at.setTalking(!1)), Fi && (Fi = !1, Eh.classList.add("hide"), s || _e(), Ve && !di && Ve.a.play().catch(() => {}))
}
de("#askBtn").onclick = () => {
    if (Fi) { Tf(); return }
    _e(), mt("tap"), Fi = !0, Eh.classList.remove("hide"), Ve && Ve.a.pause()
};
var bo = 0;
function xf() {
    clearTimeout(bo), at.setTalking(!1), hr = null, Fi = !1, setTimeout(() => { Fi || _e() }, 900), Ve && !di && Ve.a.play().catch(() => {})
}
Eh.querySelectorAll("button").forEach(s => s.onclick = () => {
    let t = s.dataset.h;
    if (mt("tap"), t === "close") { Tf(); return }
    let e = Hg[t];
    Eh.classList.add("hide"), hr = zn, at.setTalking(!0), Ye($e[e][1]), or && (ui.textContent = $e[e][1]), zn.onended = xf, clearTimeout(bo), Th ? bo = setTimeout(xf, (ur[e] || 3) * 1e3) : Ao(zn, e, !0).catch(() => { bo = setTimeout(xf, (ur[e] || 3) * 1e3) })
});
var Jn = jn.load();
if (Jn && Jn.data) {
    let s = Jn.data;
    s.level && (Zt.level = s.level), !s.complete && s.cp && (Zt.cp = s.cp)
}
setTimeout(() => de("#loading").classList.add("gone"), 600);
at.neo.position.set(3.1, 0, .6);
at.neo.rotation.y = -.42;
at.wave(3);
de("#gateBtn").onclick = () => {
    [Sh, zn].forEach(t => { t.muted = !0, t.src = "audio/sfx_tap.mp3" }), Og = Promise.all([Sh, zn].map(t => t.play().then(() => t.pause(), () => {}).then(() => { t.muted = !1 })));
    if (location.protocol !== "file:") try {
        cr = new (window.AudioContext || window.webkitAudioContext), cr.resume(), pb.forEach(t => fetch(`audio/sfx_${t}.mp3`).then(e => e.arrayBuffer()).then(e => cr.decodeAudioData(e)).then(e => { yf[t] = e }).catch(() => {}))
    } catch {}
    de("#gate").classList.add("gone");
    let s = Jn && Jn.data && !Jn.data.complete ? +Jn.loc : 0;
    Jn && Jn.data && Jn.data.visited && Object.assign(Zt.visited, Jn.data.visited), s > 0 && s < oa.length ? (vf = !0, Bi(s, !0)) : Bi(0, !0)
};
window.__course = { go: Bi, W: at, S: Zt, vo: Sh, bubbleNeo: Ye, L: $e, SCREENS: oa, neoRects: Ah };
})();
