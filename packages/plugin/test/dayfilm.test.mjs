// The time-lapse in the renderer (cal-day-night-v1): one city clock drives the sky, the lots, the shots and the damage.
import { test } from "node:test";
import assert from "node:assert/strict";
import { CITY_JS } from "./city.build.mjs";

const cut = (a, b) => { const i = CITY_JS.indexOf(a), j = CITY_JS.indexOf(b, i); assert.ok(i >= 0 && j > i, a); return CITY_JS.slice(i, j); };
function film(reduce = false) {
  const src = cut("var DYK=", "function dyRole(key)") + cut("function gState(g)", "function gWin()") + cut("function dyMid(g)", "function dyTall(");
  return new Function("NOW", `var window={},WORLD={},GROW=1,GV='now',BON=false,sky='day',GCUR=null,dirty=false,cam={x:5,y:6,z:1},LODN=1,TW=64,TH=32,hits=[],draws=0,skies=0,reduce=${reduce},vw=900,vh=600,GHEAT=1,
    GDATA={night:null,battles:[],members:{'@a':{k:2,l:'4420',l0:'4410',k0:2,g:[],w:{c:9},ag:{n:3}},'@b':{k:2,l:'4400',l0:'4400',k0:2,g:[],w:{c:0}}}},GM={'@a':{K:9,b:{x:0,y:0}},'@b':{K:9,b:{x:4,y:0}}};
    function iso(i,j){return {x:(i-j)*TW/2,y:(i+j)*TH/2}}function applySky(){skies++}function draw(){draws++}function matchMedia(){return {matches:false}}function bWall(){return NOW.t}function hash(){return 1}
    ${src};gRefresh();return {cam:cam,iso:iso,GM2:GM,F:window.CALDERA_FILM,GM:GM,now:dyNow,dmg:dyDmg,at:dyShotAt,B:dyBattles,GD:GDATA,draws:function(){return draws},set:function(v){GV=v}}`);
}
const T0 = Date.parse("2026-12-30T16:00:00Z"), H = 36e5;

test("film, build day: the lots change at their real minutes, other cities stand still, agent marks and today's totals stay out, and stop gives the live map back", () => {
  const W = film()({ t: T0 + 13 * H }), g = W.GM["@a"], codes = () => g.cs.codes.join("");
  assert.equal(codes(), "4420"); assert.equal(W.now(), T0 + 13 * H);
  assert.equal(W.F.start({ k: "build", from: T0, to: T0 + 12 * H, m: { "@a": { k: 2, l: "4400", g: [[T0 + 2 * H, 2, 1], [T0 + 5 * H, 2, 2]], c: [[T0 + H, 4], [T0 + 5 * H, 5]] } } }), true);
  assert.equal(W.now(), T0, "the city's clock is the film's"); assert.equal(codes(), "4400"); assert.equal(g.v.w.c, 0); assert.equal(g.v.ag, null);
  W.F.at(T0 + 2 * H + 1); assert.equal(codes(), "4410"); assert.equal(g.v.w.c, 4); W.F.at(T0 + 6 * H); assert.equal(codes(), "4420"); assert.equal(g.v.w.c, 9);
  assert.equal(W.GM["@b"].cs.codes.join(""), "4400"); assert.equal(W.GM["@b"].v.w.c, 0, "no event: no steam");
  assert.equal(W.B(), null, "no battle in a build day");
  W.F.stop(); assert.equal(codes(), "4420"); assert.equal(g.v.ag.n, 3); assert.equal(W.now(), T0 + 13 * H); assert.equal(W.F.on(), false);
});

test("film, battle night: a hit shows after its shot landed, the cranes take it down from 06:00, zero at 08:00; live damage is zero at 08:00 too", () => {
  const clock = { t: T0 }, W = film()(clock), at = T0 - 12 * H, v = () => W.GM["@b"].v;
  W.F.start({ k: "battle", from: at, to: T0, m: {}, night: { n: "x", at, dawn: at + 10 * H, whole: T0 }, battles: [{ a: "@a", d: "@b", ha: 1, hd: 0, shots: [[7200, 1]] }], dmg: { "@b": [[1, .8, 7200]] } });
  W.F.at(at + 2 * H); assert.equal(W.dmg(v(), 1), 0, "in the air"); W.F.at(at + 3 * H); assert.equal(W.dmg(v(), 1), .8); assert.ok(W.B().live && W.B().night);
  W.F.at(at + 11 * H); assert.ok(Math.abs(W.dmg(v(), 1) - .4) < 1e-9, "half done at 07:00"); W.F.at(T0); assert.equal(W.dmg(v(), 1), 0); W.F.stop();
  W.GD.night = { n: "x", at, whole: T0 }; clock.t = T0 - 1; assert.equal(W.dmg({ dmg: [[1, .8]] }, 1), .8); clock.t = T0; assert.equal(W.dmg({ dmg: [[1, .8]] }, 1), 0);
});

test("film: only on the Now view; reduced motion draws one still for each step", () => {
  const W = film()({ t: T0 }); W.set("week"); assert.equal(W.F.start({ k: "build", from: T0, to: T0 + 1, m: {} }), false); assert.equal(W.F.can(), false);
  const R = film(true)({ t: T0 }); R.F.start({ k: "build", from: T0, to: T0 + 12 * H, m: {} }); const n = R.draws(); R.F.at(T0 + 6 * H); assert.equal(R.draws(), n + 1);
});

test("film camera: it frames the cities that act, comes back to the visitor's place, and stays when nobody acts or the visitor moved the map", () => {
  const W = film()({ t: T0 }), C = W.cam, seen = k => { const g = W.GM2[k], q = W.iso(g.b.x, g.b.y), x = q.x * C.z + C.x, y = q.y * C.z + C.y; return x > 0 && x < 900 && y > 0 && y < 600; };
  const night = { n: "x", at: T0 - 12 * H, dawn: T0 - 2 * H, whole: T0 }, f = { k: "battle", from: night.at, to: T0, m: {}, night, battles: [{ a: "@a", d: "@b", ha: 1, hd: 0, shots: [[0, 1]] }] };
  W.F.start({ k: "build", from: T0, to: T0 + H, m: {} }); assert.deepEqual({ ...C }, { x: 5, y: 6, z: 1 }, "nobody acts"); W.F.stop();
  W.GM2["@b"].b = { x: 20, y: 0 }; W.F.start(f); assert.ok(seen("@a") && seen("@b"), JSON.stringify(C)); W.F.stop(); assert.deepEqual({ ...C }, { x: 5, y: 6, z: 1 });
  W.GM2["@b"].b = { x: 400, y: 0 }; W.F.start(f); assert.ok(C.z >= .45 && (seen("@a") || seen("@b")), "too far apart: the busiest city, near enough to see"); C.x += 50; const at = { ...C }; W.F.stop(); assert.deepEqual({ ...C }, at, "the visitor moved the map");
});
