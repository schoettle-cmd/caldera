/** The finished layers and the camera (cal-product-render-speed-v1, cal-product-load-speed-v1). One string that runs inside the
 *  city renderer's closure (city.ts): it moves and scales the stored picture while the camera moves, and says when to draw it
 *  again. Rule for a flight: the stored picture is drawn once, for a view that holds every view of the flight, so the map
 *  fills the screen in each frame. Tests: test/citycam.test.mjs. */
export const CITYCAM_JS = String.raw`
var LC=null,LCP={x:0,y:0,z:0},LCMV=0,LLATE=false;   // LC: the camera of the finished layers; LLATE: far lands wait for the next redraw
function layerMark(t0){var t=performance.now();LC={x:cam.x,y:cam.y,z:cam.z,d:dpr,t:t,ms:t-t0};LLATE=false}
// A slow change of colour or light (the sky of the opening film, the city lights): on the world map it waits for the next redraw, at a pace this device can hold (layerHold).
function softDraw(){if(typeof WORLD!=='undefined'&&WORLD&&!reduce&&!under&&LC)LLATE=true;else dirty=true}
function layerMoved(){return !!LC&&(LC.x!==cam.x||LC.y!==cam.y||LC.z!==cam.z)}
/** the map itself in world px: outside it there is only sky, so a picture need not hold more */
function mapBox(){return {l:corner(-.5,H+.5)[0],r:corner(W+.5,-.5)[0],t:corner(-.5,-.5)[1]-maxH,b:corner(W+.5,H+.5)[1]+22}}
/** the share (0-1) of the map visible at camera C that a picture made at camera P covers */
function viewCover(P,C,w,h,m){var z=C.z,k=z/P.z,a=Math.max(0,m.l*z+C.x),b=Math.min(w,m.r*z+C.x),t=Math.max(0,m.t*z+C.y),u=Math.min(h,m.b*z+C.y);
  if(b<=a||u<=t)return 1;var x=C.x-P.x*k,y=C.y-P.y*k;return Math.max(0,Math.min(b,x+w*k)-Math.max(a,x))*Math.max(0,Math.min(u,y+h*k)-Math.max(t,y))/((b-a)*(u-t))}
/** the closest camera whose view holds the views of all the cameras in L (the last one wins a tie). A flight moves x, y and z
 *  together in a straight line, so each view edge moves one way only: a view that holds both ends holds every step between. */
function viewHull(L,w,h,m){var l=Infinity,r=-Infinity,t=Infinity,b=-Infinity,best=null;
  L.forEach(function(c){l=Math.min(l,-c.x/c.z);r=Math.max(r,(w-c.x)/c.z);t=Math.min(t,-c.y/c.z);b=Math.max(b,(h-c.y)/c.z)});
  var l1=Math.max(l,m.l),r1=Math.min(r,m.r),t1=Math.max(t,m.t),b1=Math.min(b,m.b);if(r1>l1&&b1>t1){l=l1;r=r1;t=t1;b=b1}
  L.forEach(function(c){var e=.5/c.z;if(-c.x/c.z<=l+e&&(w-c.x)/c.z>=r-e&&-c.y/c.z<=t+e&&(h-c.y)/c.z>=b-e&&(!best||c.z>=best.z))best=c});
  if(best)return {x:best.x,y:best.y,z:best.z};var z=Math.min(w/(r-l),h/(b-t));return {x:w/2-(l+r)/2*z,y:h/2-(t+b)/2*z,z:z}}
function layerCover(){return viewCover(LC,cam,vw,vh,mapBox())}
function putAt(L,q){var k=cam.z/q.z;cx.setTransform(k,0,0,k,dpr*(cam.x-q.x*k),dpr*(cam.y-q.y*k));cx.drawImage(L,0,0)}
function layerPut(L){var F=flyOn();if(F&&F.c&&F.a>0){var i=[L1,L2,L3,L4].indexOf(L),q=F.c,k=cam.z/q.z;
    // the sharp picture of the start stays on top and fades; the wide one fills the view around it
    cx.save();if(F.a>=1){cx.setTransform(dpr,0,0,dpr,0,0);cx.beginPath();cx.rect(0,0,vw,vh);cx.rect(cam.x-q.x*k+1,cam.y-q.y*k+1,Math.max(0,vw*k-2),Math.max(0,vh*k-2));cx.clip('evenodd')}putAt(L,LC);cx.restore();
    cx.save();cx.globalAlpha=F.a;putAt(FLYS[i],q);cx.restore();cx.setTransform(1,0,0,1,0,0);return}
  if(!layerMoved()){cx.setTransform(1,0,0,1,0,0);cx.drawImage(L,0,0);return}putAt(L,LC);cx.setTransform(1,0,0,1,0,0)}
/** the camera rests: it did not move for a moment (as long as this device needs to draw) */
function camRests(now){if(LCP.x!==cam.x||LCP.y!==cam.y||LCP.z!==cam.z){LCP={x:cam.x,y:cam.y,z:cam.z};LCMV=now}return now-LCMV>(LC?Math.max(110,Math.min(400,LC.ms*1.5)):110)}
/** draws the layers now, for camera C (none = where the camera is) */
function layerDraw(C){var x=cam.x,y=cam.y,z=cam.z;if(C){cam.x=C.x;cam.y=C.y;cam.z=C.z}if(FLYP)FLYP.c=null;   // something changed during a flight: the picture of the start is old
  try{var rd0=performance.now();if(sky==='grid'){tronGround();tronObjects()}else{drawGround();groundIntro(c1);var rd1=performance.now();drawObjects();if(window.CALDERA_LAST)CALDERA_LAST.groundMs=+(rd1-rd0).toFixed(1)}dirty=false;layerMark(rd0);if(window.CALDERA_PERF&&CALDERA_PERF.push)CALDERA_PERF.push(performance.now()-rd0)}   // redraw timings for the perf check (off unless a page sets the array)
  finally{cam.x=x;cam.y=y;cam.z=z}}
/** the camera to draw the layers for: during a flight the view that holds the rest of it, during a replay's camera move its
 *  next moments (6 px spare for the shake of a hit); null = where the camera is */
function layerAim(now){if(!WORLD||reduce||under)return null;var m=mapBox(),C={x:cam.x,y:cam.y,z:cam.z},F=flyOn();if(F)return viewHull([C,F.to],vw,vh,m);
  if(camRests(now))return null;var A=typeof bAhead==='function'?bAhead(Math.max(500,Math.min(2500,(LC?LC.ms:0)*6))):null;if(!A||!A.length)return null;
  var L=[C,{x:C.x+6,y:C.y+6,z:C.z},{x:C.x-6,y:C.y-6,z:C.z}],h=null;for(var i=0;i<A.length;i++){L.push(A[i]);var n=viewHull(L,vw,vh,m);if(n.z<cam.z*.5&&h)break;h=n}return h}
/** true = the finished layers stay for this frame; false = draw them again now */
function layerHold(now){if(!WORLD||!LC||LC.d!==dpr)return !WORLD;if(flyOn())return true;
  var rest=camRests(now),mv=layerMoved(),age=now-LC.t;if(LLATE&&!mv&&age>Math.max(700,LC.ms*8))return false;if(!mv)return true;if(rest)return false;
  var auto=typeof bAuto==='function'&&bAuto(),cov=layerCover();if(auto&&cov<.995)return false;   // the replay camera pulled back past the picture: draw the next one now
  var k=cam.z/LC.z,big=(k>1.15||k<.87)&&age>Math.max(900,LC.ms*10)||(k>1.7||k<.6||cov<.8)&&age>Math.max(160,LC.ms*4);if(!big)return true;
  if(auto){var h=layerAim(now);return !!h&&h.z/LC.z<1.15}return false}   // a new picture that is not sharper is no help
// ---- flights. Before the first step of a flight on the world map, the layers are drawn for the view that holds the whole flight.
var FLYG=0,FLYP=null,FLYS=null;function flyStop(){FLYG++}   // a replay taking the camera cancels any flight in progress
function flyOn(){if(FLYP&&FLYP.g!==FLYG)flyEnd();return FLYP}
function flyEnd(){FLYP=null;if(FLYS)FLYS.forEach(function(c){c.width=c.height=1})}   // gives the memory back
function flyPrep(C,g){flyEnd();if(!WORLD||reduce||under||BUILDING||!LC||LC.d!==dpr||L1.width!==cv.width||L1.height!==cv.height)return;
  var A={x:cam.x,y:cam.y,z:cam.z},m=mapBox(),lo=1;for(var i=0;i<=12;i++){var k=i/12;lo=Math.min(lo,viewCover(LC,{x:A.x+(C.x-A.x)*k,y:A.y+(C.y-A.y)*k,z:A.z+(C.z-A.z)*k},vw,vh,m))}
  if(lo>=(C.z<A.z?.995:.8))return;   // the picture in hand is enough
  if(dirty)layerDraw();if(!FLYS)FLYS=[0,1,2,3].map(function(){return document.createElement('canvas')});
  [L1,L2,L3,L4].forEach(function(L,i){var c=FLYS[i];c.width=L.width;c.height=L.height;c.getContext('2d').drawImage(L,0,0)});
  var q={x:LC.x,y:LC.y,z:LC.z},h=viewHull([A,C],vw,vh,m);layerDraw(h);FLYP={g:g,to:C,c:q,a:1}}
function flyTo(x1,y1,z1,ms,done){var z0=cam.z,x0=cam.x,y0=cam.y,g=++FLYG;flyPrep({x:x1,y:y1,z:z1},g);var t0=performance.now();(function anim(){if(g!==FLYG)return;var f=Math.min(1,(performance.now()-t0)/ms),k=f<.5?2*f*f:1-Math.pow(-2*f+2,2)/2;
  cam.z=z0+(z1-z0)*k;cam.x=x0+(x1-x0)*k;cam.y=y0+(y1-y0)*k;if(f>=1)cam.x=x1,cam.y=y1,cam.z=z1;if(FLYP)FLYP.a=k<.5?1:Math.max(0,2-2*k);if(f>=1)flyEnd();camDraw();if(f<1)requestAnimationFrame(anim);else if(done)done()})()}
`;
