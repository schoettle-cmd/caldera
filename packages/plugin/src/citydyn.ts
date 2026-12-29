/**
 * The world map's day (cal-product-world-dynamic-v1; design: caldera-studio/design/world-dynamic, Part A routines).
 * Runs inside CITY_JS (included in GROWTH_DRAW_JS) and only on the world page's Now view (dyOn()): member city pages,
 * the Day / Week / Month replays and the Battle view keep their own drawing.
 *   - Lots as buildings of level 1 to 5 (tiers, window bands, roof trim in the city's hue, roof kits) at three zoom levels.
 *   - Floors built this Pacific day (l > l0) rise once on load, lighter, inside a scaffold with a crane.
 *   - A gold lot outline for what grew since this viewer's last visit (window.CALDERA_SEEN, set by the world page).
 *   - Block edges by state (you, attacker, defender), corner lamps in the city's hue.
 *   - Moving marks, each from a real count: steam from today's commits, cars from people on the member's sites now,
 *     window changes from the week's work at night, the agent hexagon from agent moves today, battle arcs from last night.
 * Every mark needs its field > 0. Reduced motion: one still frame (full height, fixed puffs and cars, no shots).
 */
export const DYN_JS = String.raw`
// ---------------------------------------------------------------- the world's day (cal-product-world-dynamic-v1)
var DYK={TW:16,TH:8,FL:4.8,FLOORS:[0,1,3,5,8,11],TIERS:[null,[[.17,1]],[[.14,3]],[[.12,3],[.22,2]],[[.10,3],[.18,5]],[[.10,3],[.18,5],[.29,3]]],LV:[0,0,0,1,2,3,4,5],LAT:37.77,LON:-122.42};
var DYRISE=null,DYANY=false,DYP=null,DYPK=-1,DYCOARSE=false,DYSLOW=false,DYFX=[0,0];
try{DYCOARSE=matchMedia('(pointer: coarse)').matches}catch(err){}
function dyOn(){return !!(typeof WORLD!=='undefined'&&WORLD&&GROW&&GV==='now'&&!BON&&sky!=='grid')}
function dyPhone(){return DYCOARSE||vw<760}
function dyH(a,b,c,d){var n=(Math.imul(a|0,374761393)+Math.imul(b|0,668265263)+Math.imul(c|0,2147483647)+Math.imul(d|0,1274126177))|0;n=Math.imul(n^(n>>>13),1274126177);return ((n^(n>>>16))>>>0)/4294967296}
function dyMix(a,b,t){var A=parseInt(a.slice(1),16),B=parseInt(b.slice(1),16),u=1-t;return 'rgb('+Math.round((A>>16)*u+(B>>16)*t)+','+Math.round(((A>>8)&255)*u+((B>>8)&255)*t)+','+Math.round((A&255)*u+(B&255)*t)+')'}
function dyShade(rgb,f){var m=rgb.match(/\d+/g);return 'rgb('+Math.min(255,Math.round(m[0]*f))+','+Math.min(255,Math.round(m[1]*f))+','+Math.min(255,Math.round(m[2]*f))+')'}
// the Pacific wall clock, and the sun over the Pacific coast: every viewer of the world sees the same sky
var DYPT=null;
function dyPT(ms){try{if(!DYPT)DYPT=new Intl.DateTimeFormat('en-US',{timeZone:'America/Los_Angeles',hourCycle:'h23',hour:'numeric',minute:'numeric',second:'numeric'});var o={};DYPT.formatToParts(new Date(ms)).forEach(function(p){o[p.type]=p.value});return (+o.hour%24)+(+o.minute)/60+(+o.second)/3600}catch(err){var d=new Date(ms);return d.getHours()+d.getMinutes()/60}}
function dySun(ms){var d=new Date(ms),doy=(Date.UTC(d.getUTCFullYear(),d.getUTCMonth(),d.getUTCDate())-Date.UTC(d.getUTCFullYear(),0,0))/864e5,utc=d.getUTCHours()+d.getUTCMinutes()/60+d.getUTCSeconds()/3600,R=Math.PI/180;
  var decl=-23.44*Math.cos(2*Math.PI*(doy+10)/365)*R,H=(15*(utc+DYK.LON/15-12))*R;return Math.asin(Math.sin(DYK.LAT*R)*Math.sin(decl)+Math.cos(DYK.LAT*R)*Math.cos(decl)*Math.cos(H))/R}
function dyDay(ms){var t=Math.max(0,Math.min(1,(dySun(ms)+6)/12));return t*t*(3-2*t)}
// every colour for one sky state; rebuilt when day moves 0.02 or more
function dyPal(){var day=dyDay(dyNow()),k=Math.round(day*50);if(DYP&&k===DYPK)return DYP;DYPK=k;day=k/50;var m=function(n,d){return dyMix(n,d,day)};
  var P2={day:day,night:1-day,plotLine:m('#1E2835','#40535F'),fresh:m('#3A4350','#8793A3'),post:m('#3A4553','#6F7C8A'),lane:m('#2B323D','#5A6572'),treeHi:m('#17403A','#31806A'),winOff:m('#0D1219','#2B3947'),winOn:'#FFD68A',winCool:'#A9E4FF',body:[]};
  [['#19202C','#6B7C8F'],['#1D202B','#7B8092'],['#16242A','#5C8086']].forEach(function(t){var c=m(t[0],t[1]);P2.body.push({top:dyShade(c,1.22),left:dyShade(c,.72),right:c})});
  return DYP=P2}
function dyX(x,y){return (x-y)*DYK.TW}
function dyY(x,y,z){return (x+y)*DYK.TH-(z||0)}
function dyBox(c,x0,y0,x1,y1,z0,z1,cT,cL,cR){var wx=dyX(x0,y1),sx=dyX(x1,y1),ex=dyX(x1,y0),nx=dyX(x0,y0),wy=dyY(x0,y1),sy=dyY(x1,y1),ey=dyY(x1,y0),ny=dyY(x0,y0);
  c.fillStyle=cL;c.beginPath();c.moveTo(wx,wy-z1);c.lineTo(sx,sy-z1);c.lineTo(sx,sy-z0);c.lineTo(wx,wy-z0);c.fill();
  c.fillStyle=cR;c.beginPath();c.moveTo(sx,sy-z1);c.lineTo(ex,ey-z1);c.lineTo(ex,ey-z0);c.lineTo(sx,sy-z0);c.fill();
  c.fillStyle=cT;c.beginPath();c.moveTo(nx,ny-z1);c.lineTo(ex,ey-z1);c.lineTo(sx,sy-z1);c.lineTo(wx,wy-z1);c.fill()}
function dyWin(c,x0,y0,x1,y1,face,zLo,zHi,s0,s1){var ax=face?dyX(x1,y1):dyX(x0,y1),ay=face?dyY(x1,y1):dyY(x0,y1),bx=face?dyX(x1,y0):dyX(x1,y1),by=face?dyY(x1,y0):dyY(x1,y1);
  var px=ax+(bx-ax)*s0,py=ay+(by-ay)*s0,qx=ax+(bx-ax)*s1,qy=ay+(by-ay)*s1;c.moveTo(px,py-zHi);c.lineTo(qx,qy-zHi);c.lineTo(qx,qy-zLo);c.lineTo(px,py-zLo);c.closePath()}
function dyTiers(b,floorsNow){var T=DYK.TIERS[b.lvl],out=[],z=0,left=floorsNow,j=((b.seed&3)-1.5)*.012;
  for(var i=0;T&&i<T.length&&left>.01;i++){var f=Math.min(T[i][1],left),ins=T[i][0]+j;left-=f;out.push([b.x+ins,b.y+ins,b.x+1-ins,b.y+1-ins,z,z+f*DYK.FL,f]);z+=f*DYK.FL}return out}
// one building; b: {x, y, lvl, lvl0, gold, seed, hue, lit, dmg}; lvl0 = level at the start of the Pacific day
function dyBuilding(c,b,P2,lod,px,rise){var F=DYK.FLOORS,f0=F[b.lvl0],f1=F[b.lvl],grew=b.lvl>b.lvl0,i,t,f,cc,face;
  if(b.gold){c.strokeStyle='rgba(255,200,61,.9)';c.lineWidth=1.5*px;c.beginPath();c.moveTo(dyX(b.x+.03,b.y+.03),dyY(b.x+.03,b.y+.03));c.lineTo(dyX(b.x+.97,b.y+.03),dyY(b.x+.97,b.y+.03));c.lineTo(dyX(b.x+.97,b.y+.97),dyY(b.x+.97,b.y+.97));c.lineTo(dyX(b.x+.03,b.y+.97),dyY(b.x+.03,b.y+.97));c.closePath();c.stroke()}
  if(!b.lvl)return;
  var floorsNow=grew?f0+(f1-f0)*rise:f1,tiers=dyTiers(b,floorsNow),tone=P2.body[b.seed%3];
  for(i=0;i<tiers.length;i++){t=tiers[i];var fr=grew&&t[5]>f0*DYK.FL+.5;dyBox(c,t[0],t[1],t[2],t[3],t[4],t[5],fr?dyShade(P2.fresh,1.15):tone.top,fr?dyShade(P2.fresh,.7):tone.left,fr?dyShade(P2.fresh,.9):tone.right)}
  var top=tiers[tiers.length-1];if(!top)return;
  if(lod===0){if(P2.night>.4&&dyH(b.seed,1,2,3)<b.lit){c.fillStyle=P2.winOn;c.fillRect(dyX(b.x+.5,b.y+.7)-px,dyY(b.x+.5,b.y+.7,top[5]*.6),2*px,2*px)}}
  else{var cols=lod===2?3:1,pass,any;
    for(pass=0;pass<2;pass++){if(pass&&P2.night<.25)break;c.beginPath();any=false;
      for(i=0;i<tiers.length;i++){t=tiers[i];for(f=0;f<Math.floor(t[6]+.01);f++)for(face=0;face<2;face++)for(cc=0;cc<cols;cc++){
        var on=P2.night>=.25&&dyH(b.seed,i*16+f,face*4+cc,7)<b.lit*(lod===2?.9:.6);if(on!==!!pass)continue;
        var a=lod===2?(cc+.2)/3:.1,e2=lod===2?(cc+.8)/3:.9;dyWin(c,t[0],t[1],t[2],t[3],face,t[4]+f*DYK.FL+1.3,t[4]+f*DYK.FL+(lod===2?3.7:2.9),a,e2);any=true}}
      if(any){c.fillStyle=pass?((b.seed>>2)%5===0?P2.winCool:P2.winOn):P2.winOff;c.globalAlpha=pass?.35+.65*P2.night:1;c.fill();c.globalAlpha=1}}
    c.strokeStyle=b.hue;c.globalAlpha=.22+.63*P2.night;c.lineWidth=px;c.beginPath();c.moveTo(dyX(top[0],top[3]),dyY(top[0],top[3],top[5]));c.lineTo(dyX(top[2],top[3]),dyY(top[2],top[3],top[5]));c.lineTo(dyX(top[2],top[1]),dyY(top[2],top[1],top[5]));c.stroke();c.globalAlpha=1}
  if(lod===2&&rise>=1&&!grew)dyRoof(c,b,top,P2,px);
  if(b.dmg>0){c.fillStyle='rgba(0,0,0,'+(.25+.4*b.dmg)+')';c.beginPath();c.moveTo(dyX(top[0],top[1]),dyY(top[0],top[1],top[5]));c.lineTo(dyX(top[2],top[1]),dyY(top[2],top[1],top[5]));c.lineTo(dyX(top[2],top[3]),dyY(top[2],top[3],top[5]));c.lineTo(dyX(top[0],top[3]),dyY(top[0],top[3],top[5]));c.fill();
    if(lod){var sx=dyX(top[2],top[3]),sy=dyY(top[2],top[3],top[5]);c.strokeStyle='rgba(255,106,61,.8)';c.lineWidth=px;c.beginPath();c.moveTo(sx+1.5,sy-.5);c.lineTo(sx+2.5,sy+2);c.lineTo(sx+1.7,sy+3.5);c.lineTo(sx+3,sy+5.5);c.stroke()}}
  if(grew)dyScaffold(c,b,f0*DYK.FL,f1*DYK.FL+2,lod,px)}
function dyRoof(c,b,top,P2,px){var cx0=(top[0]+top[2])/2,cy0=(top[1]+top[3])/2,z=top[5],k=(b.seed>>4)&3,w=top[2]-top[0];
  if(b.lvl===5){c.strokeStyle=P2.post;c.lineWidth=px;c.beginPath();c.moveTo(dyX(cx0,cy0),dyY(cx0,cy0,z));c.lineTo(dyX(cx0,cy0),dyY(cx0,cy0,z+12));c.stroke();c.fillStyle='#FF4D5E';c.fillRect(dyX(cx0,cy0)-px,dyY(cx0,cy0,z+13),2*px,2*px);return}
  if(b.lvl<2){c.fillStyle=b.hue;c.globalAlpha=.7;c.beginPath();dyWin(c,top[0],top[1],top[2],top[3],1,z-2.2,z-1,.1,.9);c.fill();c.globalAlpha=1;c.fillStyle=P2.winOff;c.beginPath();dyWin(c,top[0],top[1],top[2],top[3],1,0,3.2,.4,.6);c.fill();return}
  var t=P2.body[(b.seed+1)%3];
  if(k===0){dyBox(c,cx0-w*.3,cy0-w*.1,cx0-w*.08,cy0+w*.12,z,z+2,t.top,t.left,t.right);dyBox(c,cx0+w*.05,cy0-w*.1,cx0+w*.27,cy0+w*.12,z,z+2,t.top,t.left,t.right)}
  else if(k===1)dyBox(c,cx0-w*.14,cy0-w*.14,cx0+w*.14,cy0+w*.14,z,z+4,t.top,t.left,t.right);
  else if(k===2){c.strokeStyle=P2.lane;c.lineWidth=px;c.beginPath();c.ellipse(dyX(cx0,cy0),dyY(cx0,cy0,z),w*6.5,w*3.25,0,0,6.2832);c.stroke()}
  else{c.fillStyle=P2.treeHi;c.beginPath();c.moveTo(dyX(cx0-w*.25,cy0),dyY(cx0-w*.25,cy0,z));c.lineTo(dyX(cx0,cy0-w*.25),dyY(cx0,cy0-w*.25,z));c.lineTo(dyX(cx0+w*.25,cy0),dyY(cx0+w*.25,cy0,z));c.lineTo(dyX(cx0,cy0+w*.25),dyY(cx0,cy0+w*.25,z));c.fill()}}
// scaffold around floors built today, from zA to zB, and a crane from the mid view in
function dyScaffold(c,b,zA,zB,lod,px){var i0=.05,x0=b.x+i0,y0=b.y+i0,x1=b.x+1-i0,y1=b.y+1-i0,z,wx=dyX(x0,y1),wy=dyY(x0,y1),sx=dyX(x1,y1),sy=dyY(x1,y1),ex=dyX(x1,y0),ey=dyY(x1,y0);
  c.strokeStyle='#FFC83D';c.lineWidth=(lod?1:1.4)*px;c.globalAlpha=.9;c.beginPath();
  c.moveTo(wx,wy-zA);c.lineTo(wx,wy-zB);c.moveTo(sx,sy-zA);c.lineTo(sx,sy-zB);c.moveTo(ex,ey-zA);c.lineTo(ex,ey-zB);
  for(z=zA;z<=zB+.1;z+=(lod?DYK.FL:Math.max(1,zB-zA))){c.moveTo(wx,wy-z);c.lineTo(sx,sy-z);c.lineTo(ex,ey-z)}
  if(lod===2)for(z=zA;z<zB-1;z+=DYK.FL*2){c.moveTo(wx,wy-z);c.lineTo(sx,sy-Math.min(zB,z+DYK.FL));c.moveTo(sx,sy-z);c.lineTo(ex,ey-Math.min(zB,z+DYK.FL))}
  if(lod){var cx0=b.x+.5,cy0=b.y+.5,mx=dyX(cx0,cy0),my=dyY(cx0,cy0,zB);c.moveTo(mx,my);c.lineTo(mx,my-11);c.moveTo(dyX(cx0-.3,cy0),dyY(cx0-.3,cy0,zB+9));c.lineTo(dyX(cx0+.7,cy0),dyY(cx0+.7,cy0,zB+9));
    c.moveTo(dyX(cx0+.55,cy0),dyY(cx0+.55,cy0,zB+9));c.lineTo(dyX(cx0+.55,cy0),dyY(cx0+.55,cy0,zB+4))}
  c.stroke();c.globalAlpha=1}
function dyRiseOf(seed,key,li){if(reduce)return 1;if(DYF){var gt=0;((DYF.m[key]||{}).g||[]).forEach(function(e2){if(e2[1]===li&&e2[0]<=DYF.t)gt=e2[0]});return gt?Math.min(1,(DYF.t-gt)/DYFR):1}if(DYRISE==null)return 1;var t=(performance.now()-DYRISE-dyH(seed,5,5,5)*900)/1100;t=Math.max(0,Math.min(1,t));return 1-Math.pow(1-t,3)}
function dyDirty(){if(DYF)return DYF.rise;return !reduce&&DYANY&&DYRISE!=null&&dyOn()&&performance.now()-DYRISE<2200}
function dyCode(s,li){return +(String(s||'')[li]||0)}
/** the damage on a lot now: in the battle film each hit counts from its landing and the cranes take it down from 06:00 to 08:00 PT;
 *  live, the hub sends what is left, and at 08:00 PT everything stands */
function dyDmg(v,li){var d=v&&v.dmg;if(!d)return 0;var n=DYF?DYF.night:GDATA&&GDATA.night,now=dyNow(),f=1;if(n&&n.whole){if(now>=n.whole)return 0;if(DYF&&n.dawn&&now>n.dawn)f=(n.whole-now)/(n.whole-n.dawn)}
  for(var i=0;i<d.length;i++)if(d[i][0]===li)return DYF&&d[i][2]!=null&&(now-n.at)/1000<dyShotAt([d[i][2]])+DYFLY?0:(+d[i][1]||0)*f;return 0}
function dySeen(key){var S=window.CALDERA_SEEN;return S&&S.l&&typeof S.l[key]==='string'?S.l[key]:null}
// one lot on the Now view; called by growObject in the renderer's depth order
function dyLot(c,g,key,li,cd,p,col){var v=g.v||{},L=DYK.LV,c0=dyCode(v.l0,li),lvl=L[cd]||0,lvl0,seed=hash(key)+li*7,sn=DYF?null:dySeen(key),P2=dyPal();
  if(c0>cd)c0=cd;lvl0=L[c0]||0;var grew=cd>c0,gold=!grew&&sn!=null&&dyCode(sn,li)<cd,lod=LODN,px=1/(2*Math.max(cam.z,.05));
  if(grew&&!DYF){DYANY=true;if(DYRISE==null)DYRISE=performance.now()}
  if(cd>=1&&cd<=2){var vv=gVar(key,li),k2='gl|'+cd+'|'+col+'|0|'+(seed%3);hiDraw(c,k2,92,70,46,40,p.x,p.y,function(cc){lotHi(cc,0,0,{variant:vv,col:col,seed:seed%3,litp:0,dim:false,stage:cd,crew:false,turbine:false})})}
  var b={x:-.5,y:-.5,lvl:lvl,lvl0:lvl0,gold:gold,seed:seed,hue:col,lit:Math.max(0,Math.min(1,+v.wk||0)),dmg:dyDmg(v,li)},rise=grew&&lvl>lvl0?dyRiseOf(seed,key,li):1;
  c.save();c.translate(p.x,p.y);c.scale(2,2);dyBuilding(c,b,P2,lod,px,rise);
  if(grew&&lvl===lvl0)dyScaffold(c,{x:-.5,y:-.5},DYK.FLOORS[lvl]*DYK.FL,DYK.FLOORS[lvl]*DYK.FL+DYK.FL,lod,px);   // a lot that moved on today without new floors (zoned, graded): a low scaffold and the crane
  c.restore();
  var top=p.y-DYK.FLOORS[lvl]*DYK.FL*2,rep=g.n&&g.n.rep;if(rep)hits.push({block:rep,x0:p.x-TW*.4,x1:p.x+TW*.4,y0:Math.min(top,p.y-10)-6,y1:p.y+TH*.45})}
// the latest night's battles: shown from 20:00 PT that night until the next battle starts, full through the night, fading to 40%
// by the next evening. p = seconds after 20:00 PT; live = shots of the newest wave are in the air (cal-day-night-v1)
function dyBattles(){var d=DYF||GDATA||{},n=d.night,bs=d.battles;if(!n||!n.at||!bs||!bs.length)return null;var now=dyNow(),age=now-n.at,whole=n.whole||n.at+12*36e5;
  if(age<0||now>=whole+12*36e5)return null;   // the next battle is on
  var p=age/1000,live=bs.some(function(b){return (b.shots||[]).some(function(x){var q=p-dyShotAt(x);return q<4&&q>-90||DYF})});return {list:bs,live:live,night:now<whole,p:p,alpha:now<whole?1:1-.6*Math.max(0,Math.min(1,(now-whole)/(12*36e5)))}}
/** the hub's time (a wrong device clock is corrected by the battle data, citybattle.ts bWall) */
function dyNow(){return DYF?DYF.t:typeof bWall==='function'?bWall():Date.now()}
// ---------------------------------------------------------------- the time-lapse (cal-day-night-v1): one half of the day at film speed.
// DYF.t is the city's clock (epoch ms) and every picture is drawn from it: the sky, the lots as they were at that minute (the
// hub's build log), the pairs' shots at their launch times. Only cities with real events in the half change; the rest stand still.
var DYF=null,DYFR=108e4,DYFLY=1300,DYFS='';
/** a shot's second in the film: a wave leaves over some minutes of film time, so single shots can be seen */
function dyShotAt(x){var w=Math.floor(x[0]/7200)*7200;return DYF?w+Math.min(3000,(x[0]-w)*60):x[0]+15}   // live: 15 s after the wave time, like the Battle view, so the page has the shots before they fly
function dyFilmV(key,v){if(!v)return v;var f=DYF.m[key],o={};for(var k in v)o[k]=v[k];var side=f?f.k:v.k,lots=f?f.l:v.l,c=0;((f&&f.c)||[]).forEach(function(x){if(x[0]<=DYF.t)c+=x[1]});
  o.k0=side;o.l0=lots;o.g=f&&f.g||[];o.w={c:c};o.ag=null;o.dmg=DYF.dmg&&DYF.dmg[key]||null;return o}
function dyFilmAt(t){if(!DYF)return;DYF.t=t;var s='',rise=false,p=DYF.night?(t-DYF.night.at)/1000:0;
  for(var k in DYF.m){var f=DYF.m[k],n=0,c=0;(f.g||[]).forEach(function(e2){if(e2[0]<=t){n++;if(t-e2[0]<DYFR)rise=true}});(f.c||[]).forEach(function(x){if(x[0]<=t)c++});s+=n+'.'+c+','}
  if(DYF.dmg)for(var h in DYF.dmg)DYF.dmg[h].forEach(function(d){if(p>=dyShotAt([d[2]])+DYFLY)s+='x'});
  if(DYF.night&&t>DYF.night.dawn)s+='|'+Math.floor((t-DYF.night.dawn)/9e5);
  DYF.rise=rise;var k0=DYPK;if(typeof applySky==='function')applySky();dyPal();if(s!==DYFS){DYFS=s;gRefresh();dirty=true}if(DYPK!==k0||reduce)dirty=true;if(reduce)draw()}
/** where the film's camera stands: all cities that act in it (the fighters, or the cities with work), or, when that is too far
 *  away to see anything, the busiest one with the cities it fights and its neighbours. null: nobody acts, the camera stays */
function dyFilmCam(f){var by={},fr={},L=[],k,add=function(k2,w){if(w>0&&GM[k2]&&GM[k2].b)by[k2]=(by[k2]||0)+w};
  if(f.k==='battle')(f.battles||[]).forEach(function(b){var n=(b.shots||[]).length;if(!GM[b.a]||!GM[b.d])return;add(b.a,n);add(b.d,n);(fr[b.a]=fr[b.a]||{})[b.d]=1;(fr[b.d]=fr[b.d]||{})[b.a]=1});
  else for(k in f.m||{})add(k,((f.m[k].g||[]).length)*3+(f.m[k].c||[]).length);
  for(k in by){var q=dyMid(GM[k]);L.push({k:k,w:by[k],x:q.x,y:q.y})}if(!L.length)return null;
  L.sort(function(a,b){return b.w-a.w||(a.k<b.k?-1:1)});
  function fit(l){var x0=1e9,x1=-1e9,y0=1e9,y1=-1e9;l.forEach(function(p){x0=Math.min(x0,p.x);x1=Math.max(x1,p.x);y0=Math.min(y0,p.y);y1=Math.max(y1,p.y)});
    var z=Math.min(1.05,vw*.94/(x1-x0+340),vh*.62/(y1-y0+260));return {z:z,x:vw/2-(x0+x1)/2*z,y:vh*.47-((y0+y1)/2-30)*z}}
  var min=f.k==='battle'?(vw<600?.15:.24):vw<600?.3:.4,r=fit(L);if(r.z>=min)return r;
  var top=L[0],mine=fr[top.k]||{},d=function(p){return (mine[p.k]?0:1e6)+Math.hypot(p.x-top.x,(p.y-top.y)*1.6)},on=[top];r=fit(on);
  L.slice(1).sort(function(a,b){return d(a)-d(b)}).forEach(function(p){var t=fit(on.concat([p]));if(t.z>=min){on.push(p);r=t}});return r}
function dyCamTo(c){if(typeof flyStop==='function')flyStop();cam.x=c.x;cam.y=c.y;cam.z=c.z;dirty=true}
window.CALDERA_FILM={
  /** f: {k:'build'|'battle',from,to,m:{'@h':{k,l,g,c}},night,battles,dmg}; false when this view cannot play it (Battle, Day, Week, Month, the neon grid) */
  start:function(f){if(!dyOn())return false;var home={x:cam.x,y:cam.y,z:cam.z};
    if(typeof buildBar!=='undefined'&&buildBar){home=BHOME||home;BHELD=BTOUR}if(typeof BUILDING!=='undefined'&&BUILDING&&typeof INTRO!=='undefined'&&!INTRO)buildDone();
    DYF={home:home,k:f.k,t:f.from,m:f.m||{},night:f.night||null,battles:f.battles||[],dmg:f.dmg||null,rise:false};DYFS='';gRefresh();var fc=dyFilmCam(f);if(fc){dyCamTo(fc);DYF.cam=fc}dyFilmAt(f.from);draw();return true},
  at:function(t){dyFilmAt(+t);return !!DYF},
  stop:function(){if(!DYF)return;var h=DYF.home,fc=DYF.cam,held=typeof BHELD!=='undefined'?BHELD:null;DYF=null;DYFS='';gRefresh();applySky();dyPal();
    if(fc&&Math.abs(cam.x-fc.x)<1&&Math.abs(cam.y-fc.y)<1&&cam.z===fc.z)dyCamTo(h);draw();   // back to where the visitor was, unless they moved the map
    if(held){BHELD=null;BTIMERS.push(setTimeout(function(){buildLands(held)},1200))}},
  on:function(){return !!DYF},can:function(){return dyOn()},slow:function(){return DYSLOW}}
function dyRole(key){var B=dyBattles();if(!B)return null;for(var i=0;i<B.list.length;i++){if(B.list[i].a===key)return 'a';if(B.list[i].d===key)return 'd'}return null}
// a member's block edge in its state colour and four corner lamps in the city's hue (ground layer)
function dyPlot(c,key,g,pts,col){var me=typeof worldMe==='function'&&worldMe()===key,r=me?null:dyRole(key),edge=me?'#8B6CF6':r==='a'?'#FF6A3D':r==='d'?'#58B4FF':null,P2=dyPal();
  c.save();c.beginPath();c.moveTo(pts[0][0],pts[0][1]);for(var i=1;i<4;i++)c.lineTo(pts[i][0],pts[i][1]);c.closePath();c.strokeStyle=edge||P2.plotLine;c.lineWidth=edge?3:1.6;c.globalAlpha=edge?.95:.85;c.stroke();c.globalAlpha=1;
  if(LODN>0){c.strokeStyle=P2.post;c.lineWidth=1.6;c.beginPath();for(i=0;i<4;i++){c.moveTo(pts[i][0],pts[i][1]);c.lineTo(pts[i][0],pts[i][1]-10)}c.stroke();c.fillStyle=edge||col;
    for(i=0;i<4;i++){if(P2.night>.3){c.globalAlpha=.18*P2.night;c.beginPath();c.arc(pts[i][0],pts[i][1]-11,6.4,0,6.2832);c.fill()}c.globalAlpha=.5+.5*P2.night;c.fillRect(pts[i][0]-1.8,pts[i][1]-13.2,3.6,3.6)}c.globalAlpha=1}
  c.restore()}
// where a member's things are, in world coordinates
function dyMid(g){var s=g.cs||gState(g);return iso(g.b.x+s.side/2-.5,g.b.y+s.side/2-.5)}
function dyTall(g,n){var s=g.cs||gState(g),out=[];for(var li=0;li<s.side*s.side;li++){var cd=s.codes[li]||0,lv=DYK.LV[cd]||0;if(lv>0)out.push([li,lv])}
  out.sort(function(a,b){return b[1]-a[1]||a[0]-b[0]});return out.slice(0,n)}
function dyTop(g,li,lv){var ab=gXY(li),q=iso(g.b.x+ab[0],g.b.y+ab[1]);return {x:q.x,y:q.y-DYK.FLOORS[lv]*DYK.FL*2,base:q.y}}
function dyHex(c,X,Y,r){c.beginPath();for(var i=0;i<6;i++){var a=Math.PI/6+i*Math.PI/3,x=X+Math.cos(a)*r,y=Y+Math.sin(a)*r;i?c.lineTo(x,y):c.moveTo(x,y)}c.closePath()}
function dyArcPt(A,D,u){var mx=(A.x+D.x)/2,my=(A.y+D.y)/2-Math.max(52,Math.hypot(D.x-A.x,D.y-A.y)*.3),v=1-u;return {x:v*v*A.x+2*v*u*mx+u*u*D.x,y:v*v*A.y+2*v*u*my+u*u*D.y}}
// the moving layer (Now view): drawn each tick over the objects, in world coordinates
function dyOver(){if(!dyOn())return;var c=cx,tn=performance.now(),t0=tn,P2=dyPal(),k=1/Math.max(cam.z,.05),vv=hView(200),ph=dyPhone(),half=DYSLOW?.5:1,
    capCar=Math.round((ph?60:120)*half),capPuff=Math.round((ph?80:160)*half),capWin=Math.round((ph?24:48)*half),nCar=0,nPuff=0,nWin=0,still=reduce,ts=tn/1000;
  c.setTransform(dpr*cam.z,0,0,dpr*cam.z,dpr*cam.x,dpr*cam.y);c.save();
  function seen(x,y,m){return x>vv[0]-m&&x<vv[1]+m&&y>vv[2]-m&&y<vv[3]+m}
  for(var key in GM){var g=GM[key];if(!g.b||!g.v)continue;var v=g.v,mid=dyMid(g);if(!seen(mid.x,mid.y,260))continue;var s=g.cs||gState(g),col=gLang(g);
    // steam over the tallest buildings: 1 to 3 stacks from today's commits; dark smoke over lots still damaged
    var wc=v.w&&v.w.c||0,ns=wc<=0?0:wc<=5?1:wc<=20?2:3,stacks=dyTall(g,ns).map(function(x){return [x[0],x[1],0]});
    (v.dmg||[]).forEach(function(d){var lv=DYK.LV[s.codes[d[0]]||0]||0;if(lv&&dyDmg(v,d[0])>.4)stacks.push([d[0],lv,1])});
    for(var si=0;si<stacks.length;si++){var st=stacks[si],tp=dyTop(g,st[0],st[1]),life=st[2]?3.6:3,every=st[2]?1.1:.75,np=Math.ceil(life/every),ph0=dyH(hash(key),st[0],si,4)*every;
      for(var pi=0;pi<(still?3:np)&&nPuff<capPuff;pi++){var a=still?(pi+1)/4:((ts+ph0+pi*every)%life)/life;nPuff++;var r=(2.8+a*7.2),zz=4+a*48;
        c.globalAlpha=(st[2]?.55:.42)*(1-a)*(a<.12?a/.12:1);c.fillStyle=st[2]?'#2A2C33':'#C9D3DE';c.beginPath();c.arc(tp.x+Math.sin(a*3+si)*4*a,tp.y-zz,r,0,6.2832);c.fill();
        if(st[2]&&a<.3){c.globalAlpha=.8*(1-a/.3);c.fillStyle='#FF6A3D';c.fillRect(tp.x-1,tp.y-2,2,2)}}}
    c.globalAlpha=1;
    // cars on the block's ring road: people on this member's sites now
    var gl=!DYF&&typeof GL!=='undefined'?(GL[key]||0):0,nc=gl<=0?0:Math.min(5,1+Math.round(gl*4));
    if(nc&&nCar<capCar){var S=s.side,A=iso(g.b.x-.5-.35,g.b.y-.5-.35),B=iso(g.b.x+S-.5+.35,g.b.y-.5-.35),C=iso(g.b.x+S-.5+.35,g.b.y+S-.5+.35),Dd=iso(g.b.x-.5-.35,g.b.y+S-.5+.35),ring=[A,B,C,Dd];
      for(var ci=0;ci<nc&&nCar<capCar;ci++){nCar++;var u=(dyH(hash(key),ci,9,1)+(still?0:ts*.035*(ci%2?1:-1)))%1;if(u<0)u+=1;var seg=Math.floor(u*4),f2=u*4-seg,P0=ring[seg],P1=ring[(seg+1)%4],x=P0.x+(P1.x-P0.x)*f2,y=P0.y+(P1.y-P0.y)*f2;
        c.fillStyle=dyH(hash(key),ci,3,3)<.5?'#D9DEE6':col;c.fillRect(x-3,y-2.5,6,3.2);if(P2.night>.5){c.fillStyle='rgba(255,236,170,.9)';c.fillRect(x-1,y-2,2,1.6)}}}
    // windows that change at night: a few at a time in cities that worked this week
    var wk=+v.wk||0;if(wk>0&&P2.night>.5&&!still&&LODN>0&&nWin<capWin){var tall=dyTall(g,6),slot=Math.floor(ts/1.5);
      for(var wi=0;wi<2&&tall.length&&nWin<capWin;wi++){var h1=dyH(hash(key),slot,wi,11);if(h1>wk*.9)continue;var pick=tall[Math.floor(dyH(hash(key),slot,wi,12)*tall.length)],lv2=pick[1],ab=gXY(pick[0]),q=iso(g.b.x+ab[0],g.b.y+ab[1]),bb={x:-.5,y:-.5,lvl:lv2,seed:hash(key)+pick[0]*7},T=dyTiers(bb,DYK.FLOORS[lv2]),tr=T[Math.floor(dyH(slot,wi,1,2)*T.length)];
        if(!tr)continue;var fl=Math.floor(dyH(slot,wi,2,3)*Math.max(1,Math.floor(tr[6]))),fc=dyH(slot,wi,3,4)<.5?0:1,on=dyH(slot,wi,4,5)<.5;nWin++;
        c.save();c.translate(q.x,q.y);c.scale(2,2);c.beginPath();dyWin(c,tr[0],tr[1],tr[2],tr[3],fc,tr[4]+fl*DYK.FL+1.3,tr[4]+fl*DYK.FL+2.9,.1,.9);c.fillStyle=on?P2.winOn:P2.winOff;c.globalAlpha=on?.85:1;c.fill();c.restore()}}
    // the agent hexagon: agent moves today, with their count
    var ag=v.ag&&+v.ag.n||0;if(ag>0){var tl=dyTall(g,1),hy=(tl.length?dyTop(g,tl[0][0],tl[0][1]).y:mid.y)-26*Math.max(1,k*.6),bob=still?0:Math.sin(tn/600+hash(key))*2*k,r2=7*k;
      c.strokeStyle='rgba(61,242,255,.45)';c.lineWidth=k;c.setLineDash([2*k,3*k]);c.beginPath();c.moveTo(mid.x,hy+r2+bob);c.lineTo(mid.x,hy+r2+14*k);c.stroke();c.setLineDash([]);
      dyHex(c,mid.x,hy+bob,r2);c.fillStyle='#0D1419';c.fill();c.strokeStyle='#3DF2FF';c.lineWidth=1.5*k;c.stroke();c.fillStyle='#3DF2FF';c.beginPath();c.arc(mid.x,hy+bob,r2*.3,0,6.2832);c.fill();
      c.font='600 '+(10*k)+'px IBM Plex Mono,ui-monospace,monospace';c.textAlign='left';c.textBaseline='middle';var lab=String(ag),tw=c.measureText(lab).width;c.fillStyle='rgba(13,20,25,.9)';c.fillRect(mid.x+r2+2*k,hy+bob-7*k,tw+6*k,14*k);c.fillStyle='#3DF2FF';c.fillText(lab,mid.x+r2+5*k,hy+bob+.5*k)}}
  // battle arcs between the two cities, the front, shots in flight during the live window, hit rings
  var Bt=dyBattles();if(Bt){Bt.list.forEach(function(bt){var ga=GM[bt.a],gd=GM[bt.d];if(!ga||!gd||!ga.b||!gd.b)return;var A=dyMid(ga),D=dyMid(gd);A={x:A.x,y:A.y-30};D={x:D.x,y:D.y-30};
      if(!seen(A.x,A.y,400)&&!seen(D.x,D.y,400))return;var shots=bt.shots||[],ha=bt.ha||0,hd=bt.hd||0;
      if(Bt.live){var nA=0,nD=0,lA=0,lD=0;shots.forEach(function(x){var in2=dyShotAt(x)+(DYF?DYFLY:0)<=Bt.p;if(x[1]>0){nA++;if(in2)lA++}else{nD++;if(in2)lD++}});ha=nA?Math.round(ha*lA/nA):0;hd=nD?Math.round(hd*lD/nD):0}
      var f=.5+.3*(ha-hd)/Math.max(ha+hd,3),drift=still?0:Bt.live?ts:ts/4,n=20,i,pp;
      c.globalAlpha=Bt.alpha;c.lineWidth=2*k;c.setLineDash([7*k,5*k]);
      c.strokeStyle='#FF6A3D';c.lineDashOffset=-drift*9*k;c.beginPath();for(i=0;i<=n;i++){pp=dyArcPt(A,D,f*i/n);i?c.lineTo(pp.x,pp.y):c.moveTo(pp.x,pp.y)}c.stroke();
      c.strokeStyle='#58B4FF';c.lineDashOffset=drift*9*k;c.beginPath();for(i=0;i<=n;i++){pp=dyArcPt(A,D,1-(1-f)*i/n);i?c.lineTo(pp.x,pp.y):c.moveTo(pp.x,pp.y)}c.stroke();c.setLineDash([]);
      if(Bt.live&&!still){var fl=DYF?DYFLY:1.3,ring=DYF?900:.6,cap=ph?12:24,nf=0;shots.forEach(function(x){var age=Bt.p-dyShotAt(x);if(age<0||age>fl+ring||nf>=cap)return;nf++;
          if(age<=fl){var u=age/fl,q=dyArcPt(A,D,x[1]>0?u:1-u);c.fillStyle=x[1]>0?'#FFB199':'#B5DBFF';c.beginPath();c.arc(q.x,q.y,2.4*k,0,6.2832);c.fill()}
          else{var e=(age-fl)/ring,at=x[1]>0?D:A;c.strokeStyle='rgba(255,255,255,'+(1-e)+')';c.lineWidth=1.5*k;c.beginPath();c.ellipse(at.x,at.y+30,(4+e*14)*k,(2+e*7)*k,0,0,6.2832);c.stroke()}})}
      pp=dyArcPt(A,D,f);c.fillStyle='#F2F2F5';c.beginPath();c.moveTo(pp.x,pp.y-6*k);c.lineTo(pp.x+4.5*k,pp.y);c.lineTo(pp.x,pp.y+6*k);c.lineTo(pp.x-4.5*k,pp.y);c.fill();
      if(LODN>0){var sc=ha+' - '+hd;c.font='500 '+(11*k)+'px IBM Plex Mono,ui-monospace,monospace';var w=c.measureText(sc).width+10*k;c.fillStyle='rgba(16,16,19,.88)';c.fillRect(pp.x-w/2,pp.y-25*k,w,16*k);c.fillStyle='#F2F2F5';c.textAlign='center';c.textBaseline='middle';c.fillText(sc,pp.x,pp.y-16.5*k)}
      c.globalAlpha=1})}
  c.restore();var dt=performance.now()-t0;DYFX[0]+=dt;DYFX[1]++;if(DYFX[1]>=60){if(DYFX[0]/DYFX[1]>9)DYSLOW=true;DYFX=[0,0]}}
// rows for the city card on the Now view: counts and kinds only
function dyCard(key){if(!dyOn())return '';var g=GM[key];if(!g||!g.v)return '';var v=g.v,w=v.w||{},ag=v.ag,rows=[],pl=function(n,a,b){return n===1?a:b};
  if(w.c)rows.push(['Commits today',w.c]);if(w.z)rows.push(['Lots that broke ground',w.z]);if(w.up)rows.push(['Buildings that grew',w.up]);
  if(ag&&ag.n){var t=ag.t||{},sm=['build','defend','attack','orders'].filter(function(x){return t[x]}).map(function(x){return t[x]+' '+x}).join(', ');rows.push(['Agent moves today',ag.n+(sm?'<small class="dy-sm">'+e(sm)+'</small>':'')])}
  var B=dyBattles();if(B)B.list.forEach(function(bt){if(bt.a!==key&&bt.d!==key)return;var me=bt.a===key,vs=me?bt.d:bt.a;
    rows.push(['Battle '+(B.night?'tonight':'last night')+' with '+e(vs),B.live&&!DYF?'live':(me?bt.ha:bt.hd)+' hits landed, '+(me?bt.hd:bt.ha)+' hits taken'])});
  if(typeof GL!=='undefined'&&GL[key]>0)rows.push(['People on their sites now','yes']);
  if(!rows.length)return '<div class="c-grow"><div class="row"><span>No public activity today.</span></div></div>';
  return '<div class="c-grow">'+rows.map(function(r){return '<div class="row"><span>'+r[0]+'</span><b>'+r[1]+'</b></div>'}).join('')+'</div>'}
`;
