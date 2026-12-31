import { test } from "node:test";
import assert from "node:assert/strict";
import { CITY_JS, CITYCAM_JS } from "./city.build.mjs";

/** the camera code of the renderer on a fake map (iso tiles, 40 x 40), a fake clock and a full redraw that costs `cost` ms */
function rig({ vw = 390, vh = 844, cost = 120, world = true, reduce = false, building = false } = {}) {
  const pre = `var CLOCK=ENV,performance={now:function(){return CLOCK.t}},window={},document={createElement:function(){return mk()}},RAF=[];
    function requestAnimationFrame(f){RAF.push(f)}function mk(){return {width:${vw * 2},height:${vh * 2},getContext:function(){return {drawImage:function(){}}}}}
    var dpr=2,vw=${vw},vh=${vh},W=40,H=40,maxH=90,cam={x:0,y:0,z:1},WORLD=${world ? "{}" : "null"},reduce=${reduce},under=false,BUILDING=${building},sky='day',dirty=false,cv=mk(),L1=mk(),L2=mk(),L3=mk(),L4=mk(),c1={},PUTS=[];
    var cx={save:function(){},restore:function(){},beginPath:function(){},rect:function(){},clip:function(){},setTransform:function(){this.m=[].slice.call(arguments)},drawImage:function(L){PUTS.push([L,this.m])}};
    function corner(i,j){return [(i-j)*32,(i+j)*16]}function drawGround(){}function groundIntro(){}function drawObjects(){CLOCK.t+=${cost};CLOCK.draws++}function camDraw(){}var AHEAD=null;function bAuto(){return !!AHEAD}function bAhead(ms){return AHEAD?AHEAD(ms):null}`;
  const ENV = { t: 1000, draws: 0 };
  const R = new Function("ENV", pre + CITYCAM_JS + `;return {cam:cam,flyTo:flyTo,flyStop:flyStop,hull:viewHull,cover:viewCover,box:mapBox,setDirty:function(){dirty=true},ahead:function(f){AHEAD=f},lc:function(){return LC},prep:function(){return FLYP},snaps:function(){return FLYS},
    // one picture on the screen, as frame() makes it; the share of the visible map that the stored picture covers
    frame:function(){var T=performance.now();if(!dirty&&!layerHold(T))dirty=true;if(dirty)layerDraw(layerAim(T));PUTS.length=0;[L1,L2,L3,L4].forEach(function(L){layerPut(L)});return layerCover()},
    puts:function(){return PUTS.length},step:function(){var q=RAF;RAF=[];q.forEach(function(f){f()});return q.length}}`)(ENV);
  return Object.assign(R, { ENV });
}
const at = (vw, vh, wx, wy, z) => ({ x: vw / 2 - wx * z, y: vh / 2 - wy * z, z });
const set = (R, c) => { R.cam.x = c.x; R.cam.y = c.y; R.cam.z = c.z; };
/** flies from a to b and gives the cover of every frame and the full redraws of the flight and just after it */
function fly(R, a, b, ms, each) { set(R, a); R.setDirty(); R.frame(); const d0 = R.ENV.draws, cov = []; let done = false; R.flyTo(b.x, b.y, b.z, ms, () => { done = true });
  for (let i = 0; i < 400 && !done; i++) { cov.push(R.frame()); if (each) each(i, R); R.ENV.t += 33; R.step(); }
  const last = R.frame(), flight = R.ENV.draws - d0; for (let i = 0; i < 40; i++) { R.ENV.t += 33; R.frame(); }
  return { min: Math.min(last, ...cov), frames: cov.length, flight, after: R.ENV.draws - d0 - flight, done }; }

test("the renderer uses this camera code for every flight", () => {
  assert.ok(CITY_JS.includes(CITYCAM_JS)); assert.equal(CITY_JS.split("function flyTo(").length, 2);
  assert.match(CITY_JS, /if\(dirty\)layerDraw\(layerAim\(T\)\)/); assert.match(CITY_JS, /function worldFocus\(b\)[\s\S]{0,400}flyTo\(/);
});

test("a fly-out fills the view in every frame with one full redraw, phone and desktop, fast and slow device", () => {
  for (const [vw, vh] of [[390, 844], [1440, 900]]) for (const cost of [20, 120, 700]) for (const ms of [350, 500, 900]) {
    const R = rig({ vw, vh, cost }), a = at(vw, vh, 300, 700, 1.6), b = at(vw, vh, 0, 640, .3);
    assert.ok(R.cover(a, b, vw, vh, R.box()) < .2, "the picture of the start alone would be a small rectangle at the end");
    const f = fly(R, a, b, ms); assert.ok(f.done); assert.ok(f.min > .995, `cover ${f.min} at ${vw}, draw ${cost} ms`);
    assert.equal(f.flight, 1, "one full redraw"); assert.equal(f.after, 0, "it lands sharp: no redraw after the stop");
    assert.deepEqual({ x: R.lc().x, y: R.lc().y, z: R.lc().z }, b); assert.equal(R.prep(), null); assert.ok(R.snaps().every((c) => c.width === 1), "the copies are freed");
  }
});

test("a flight across the map covers the view too, and is drawn sharp after it stops", () => {
  const R = rig(), f = fly(R, at(390, 844, -700, 640, 1.2), at(390, 844, 700, 640, 1.2), 500);
  assert.ok(f.min > .995, `cover ${f.min}`); assert.equal(f.flight + f.after, 2, "one before it starts, one when it stops"); assert.equal(R.lc().z, 1.2);
});

test("a fly-in keeps the picture it has: no redraw before it starts", () => {
  const R = rig(); set(R, at(390, 844, 0, 640, .3)); R.setDirty(); R.frame(); const d = R.ENV.draws, b = at(390, 844, 200, 600, .75);
  R.flyTo(b.x, b.y, b.z, 450); assert.equal(R.ENV.draws, d); assert.equal(R.prep(), null);
});

test("something changes during a fly-out: the new picture is drawn for the rest of the flight", () => {
  const R = rig({ cost: 60 }), f = fly(R, at(390, 844, 300, 700, 1.6), at(390, 844, 0, 640, .3), 900, (i, r) => { if (i === 5) r.setDirty(); });
  assert.ok(f.min > .995, `cover ${f.min}`); assert.equal(f.flight, 2);
});

test("a stopped flight gives the camera back; reduced motion, the build film and a small city do not prepare a picture", () => {
  const R = rig(); set(R, at(390, 844, 300, 700, 1.6)); R.setDirty(); R.frame(); R.flyTo(0, 0, .3, 500); assert.ok(R.prep()); R.frame(); assert.equal(R.puts(), 8, "the wide picture and the sharp copy"); R.flyStop(); R.frame(); assert.equal(R.prep(), null); assert.equal(R.puts(), 4);
  for (const o of [{ reduce: true }, { building: true }, { world: false }]) { const Q = rig(o); set(Q, at(390, 844, 300, 700, 1.6)); Q.setDirty(); Q.frame(); const d = Q.ENV.draws; Q.flyTo(0, 0, .3, 500); assert.equal(Q.ENV.draws, d, JSON.stringify(o)); }
});

test("the hull view holds every view given, and is one of them when that one holds the rest", () => {
  const R = rig(), m = R.box(), big = { l: -1e6, r: 1e6, t: -1e6, b: 1e6 }, a = at(390, 844, -300, 500, 1.4), b = at(390, 844, 250, 800, .9), h = R.hull([a, b], 390, 844, big);
  for (let i = 0; i <= 50; i++) { const k = i / 50, c = { x: a.x + (b.x - a.x) * k, y: a.y + (b.y - a.y) * k, z: a.z + (b.z - a.z) * k }; assert.ok(R.cover(h, c, 390, 844, big) > .9999); }
  const wide = at(390, 844, 0, 640, .3); assert.deepEqual(R.hull([a, wide], 390, 844, m), wide);
});

test("the replay camera: when it pulls back the view stays full, with few redraws, and it is sharp when it rests", () => {
  for (const cost of [20, 150, 500]) {
    const R = rig({ cost }), A = at(390, 844, 300, 700, 1.6), B = at(390, 844, -100, 620, .4), t0 = 3000, path = (t) => { const u = Math.max(0, Math.min(1, (t - t0) / 1500)), k = u * u * (3 - 2 * u); return { x: A.x + (B.x - A.x) * k, y: A.y + (B.y - A.y) * k, z: A.z + (B.z - A.z) * k } };
    R.ahead((ms) => Array.from({ length: 9 }, (_, i) => path(R.ENV.t + ms * i / 8))); set(R, A); R.setDirty(); R.frame(); R.ENV.t = 2900; const d = R.ENV.draws; let min = 1, n = 0;
    for (; R.ENV.t < 6500; R.ENV.t += 33, n++) { set(R, path(R.ENV.t)); min = Math.min(min, R.frame()); }
    assert.ok(min > .994, `cover ${min}, draw ${cost} ms`); assert.ok(R.ENV.draws - d <= 6, `${R.ENV.draws - d} redraws in ${n} frames`); assert.ok(Math.abs(R.lc().z - B.z) < 1e-9);
    const e = R.ENV.draws; for (let i = 0; i < 60; i++) { R.ENV.t += 33; R.frame(); } assert.equal(R.ENV.draws, e, "at rest nothing is drawn again");
  }
});

test("the label font comes after the first picture: the stored picture gets the new letters one time; other fonts do nothing", () => {
  const line = /if\(document\.fonts&&document\.fonts\.addEventListener\)[^\n]+/.exec(CITY_JS)[0], run = fonts => { let f = null, n = 0;
    new Function("document", "softDraw", "UDIRTY", line)({ fonts: fonts && { addEventListener: (k, g) => { assert.equal(k, "loadingdone"); f = g; } } }, () => n++, false); return { f, n: () => n }; };
  const a = run(true); a.f({ fontfaces: [{ family: "Source Serif 4" }] }); a.f({}); assert.equal(a.n(), 0);
  a.f({ fontfaces: [{ family: '"IBM Plex Sans"' }, { family: "IBM Plex Sans" }] }); assert.equal(a.n(), 1);
  assert.equal(run(false).f, null, "a page with no font list");
});

test("a full redraw looks up only the tiles in view and the plots with signs, in the same order as before", () => {
  const cut = (a, b) => { const i = CITY_JS.indexOf(a), e = CITY_JS.indexOf(b, i); assert.ok(i >= 0 && e > i, a); return CITY_JS.slice(i, e); };
  const walk = cut("FOREMAN={};for(var sum=0;", "// off screen: nothing to draw"), place = cut("function placeDistrict(", "// ---- storefront signs");
  const old = "for(var sum=0;sum<=W+H;sum++)for(var i=0;i<=W;i++){var j=sum-i;if(j<0||j>H)continue;var t=tiles[i+','+j],p=iso(i,j);if((p.x<vv[0]||p.x>vv[1]||p.y<vv[2]||p.y>vv[3])&&!(t.t==='b'&&SFA.get(t.r)))continue;";
  // the table keeps its own name: the engine is one scope, and a second global with this name would empty it
  assert.equal(CITY_JS.match(/\bSIGNPLOT\s*=(?!=)/g).length, 1);
  const run = new Function("W", "H", "vv", `var TW=64,TH=32,blocks=[],store={},SIGNPLOT={},FOREMAN,SFA=new Map(),looks=0,tiles=store;function iso(i,j){return {x:(i-j)*TW/2,y:(i+j)*TH/2}}
    ${place}
    for(var n=0;n<6;n++){var ds=[];for(var q=0;q<7;q++)ds.push({name:n+'-'+q});SFA.set(ds[3],[1]);placeDistrict({repos:ds},2+(n%3)*5,2+(n>2?6:0),3,2)}
    for(var b=0;b<=H;b++)for(var a=0;a<=W;a++)if(!store[a+','+b])store[a+','+b]={t:'g'};
    tiles=new Proxy(store,{get:function(o,k){looks++;return o[k]}});
    var A=[],B=[];(function(){${old}A.push(i+','+j+store[i+','+j].t)}})();var was=looks;looks=0;(function(){${walk}
    B.push(i+','+j+store[i+','+j].t)}})();return {A:A,B:B,was:was,now:looks,signs:Object.keys(SIGNPLOT).length}`);
  for (const [W, H] of [[22, 16], [16, 22]]) for (const vv of [[-100, 150, 200, 330], [-9e3, 9e3, -9e3, 9e3], [5e3, 6e3, 0, 10]]) {
    const r = run(W, H, vv); assert.equal(r.signs, 6); assert.deepEqual(r.B, r.A); assert.equal(r.was, (W + 1) * (H + 1)); assert.equal(r.now, r.B.length, "one look-up for each tile that is drawn");
  }
});

test("Overview keeps the picture on screen: the canvas size is set only when it changed", () => {
  const fit = CITY_JS.match(/function fit\(keep\)\{[\s\S]*?FITZ=cam\.z;[^\n]*\}/)[0], click = CITY_JS.match(/getElementById\('t-reset'\)\.onclick=(function\(\)\{.*?\});/)[1];
  const E = { w: 390.5, h: 600, sets: 0, cw: 0, ch: 0 };   // a real canvas keeps whole pixels and is cleared by each set
  const cv = { get width() { return E.cw; }, set width(v) { E.cw = Math.floor(v); E.sets++; }, get height() { return E.ch; }, set height(v) { E.ch = Math.floor(v); E.sets++; } };
  const R = new Function("E", "cv", `var COBT,dpr,vw,vh,WFOCUS=1,W=40,H=40,TW=64,TH=32,maxH=90,DROP=0,DSPAN=0,D={world:1},MINI=false,under=false,cam={},FITZ,dirty=false,UDIRTY=false,window={devicePixelRatio:3},st={getBoundingClientRect:function(){return {width:E.w,height:E.h}}};
    function iso(i,j){return {x:(i-j)*32,y:(i+j)*16}}function show(){}${fit};return {fit:fit,overview:${click},cam:cam,dirty:function(){var d=dirty;dirty=false;return d}}`)(E, cv);
  R.fit(); assert.equal(E.sets, 2); const home = { ...R.cam }; R.dirty();
  R.cam.x += 50; R.cam.z = 1.5; R.overview(); assert.equal(E.sets, 2, "same size: not set, not cleared"); assert.deepEqual({ ...R.cam }, home); assert.ok(R.dirty(), "and drawn again");
  E.w = 844; R.overview(); assert.equal(E.sets, 4, "a new size is set"); assert.equal(E.cw, 2532);
  R.fit(); assert.equal(E.sets, 6, "without keep it always clears: a lost canvas comes back");
  assert.equal(CITY_JS.split("fit(true)").length, 2, "only Overview keeps the picture");
});
