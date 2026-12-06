"use strict";

const Lab = (() => {
  const ink = "#203840", teal = "#176477", orange = "#a43e20", green = "#46663b";
  const pale = "#d9ece9", warm = "#f5dbc3", muted = "#526c71";
  const pi = Math.PI;
  const num = (x) => Number(x.toFixed(2)).toString();
  const control = (key, label, min, max, step, unit = "") => ({key, label, min, max, step, unit});
  const force = control("weight", "負載", 10, 600, 1);
  const models = {
    lever: {
      defaults: {input: 20, load: 4, effort: 10, distance: 4, layout: "first", unit: "kgw", length: "cm", direction: "up"},
      sliders: [control("input","施力臂",1,100,1),control("load","抗力臂",1,100,1),control("effort","施力大小",1,150,1)],
      calc: (p,t) => ({loadForce:p.effort*p.input/p.load, move:p.distance*t*p.load/p.input})
    },
    blackbox: {
      defaults: {weight:100, effort:20, distance:50, unit:"kgw", length:"cm"},
      sliders: [force,control("effort","施力",1,100,1)],
      calc: (p,t) => ({pull:p.distance*t*p.weight/p.effort, rise:p.distance*t})
    },
    wheel: {
      defaults: {radius:20, axle:5, weight:40, distance:20, length:"cm", unit:"kgw", input:"wheel", g:10, density:0, fluid:0},
      sliders: [control("radius","輪半徑",6,60,1,"cm"),control("axle","軸半徑",1,30,1,"cm"),force,control("fluid","液體密度",0,2,.1,"g/cm³")],
      calc(p,t) {
        const input = p.input==="axle"?p.axle:p.radius, output = p.input==="axle"?p.radius:p.axle;
        const weight = p.density ? p.weight*(1-p.fluid/p.density) : p.weight;
        const height = p.distance*t;
        return {effort:weight*output/input, pull:height*input/output, height, angle:height*(p.length==="m"?100:1)/output,
          work:weight*height*(p.length==="cm"?.01:1)*(p.unit==="kgw"?p.g:1)};
      }
    },
    pulley: {
      defaults: {n:2, mode:"moving", weight:36, device:0, distance:2, angle:0, unit:"kgw", length:"m"},
      sliders:[force,control("device","滑輪重量",0,100,1),control("distance","負載升高",.1,10,.1),control("angle","施力繩偏離鉛直",0,60,1,"°")],
      calc(p,t) {
        const fixed=p.mode==="fixed", angled=p.mode==="angled";
        const parts = angled?Math.cos(p.angle*pi/180)+Math.cos((p.leftAngle??p.angle)*pi/180):p.n;
        const tension=(p.weight+(fixed?0:p.device))/parts;
        const support=fixed?Math.hypot(tension*Math.sin(p.angle*pi/180),p.device+tension*(1+Math.cos(p.angle*pi/180))):tension;
        return {tension,support,rise:p.distance*t,pull:parts*p.distance*t,parts};
      }
    },
    gear: {
      defaults:{driver:36, follower:18, rate:20, mode:"mesh"},
      sliders:[control("driver","主動輪齒數",12,52,1),control("follower","從動輪齒數",12,52,1),control("rate","主動輪轉速",5,60,1,"rpm")],
      calc:(p,t)=>({speed:p.driver*p.rate/p.follower, sign:p.mode==="mesh"?-1:1, turns:p.rate*t/20})
    },
    ramp: {
      defaults:{weight:400, length:10, height:2, fr:20, unit:"N", achieved:10, g:10, down:0},
      sliders:[control("length","斜面長",2,30,.1,"m"),control("height","斜面高",.1,15,.1,"m"),force,control("fr","動摩擦力",0,200,1),control("down","沿坡向下",0,1,1)],
      calc(p,t) {
        const slope=p.height/p.length, gravity=p.weight*slope, normal=p.weight*Math.sqrt(1-slope*slope);
        const distance=(p.achieved??p.length)*t, gain=(p.down?-1:1)*gravity*distance, loss=p.fr*distance;
        return {gravity,normal,distance,gain,loss,effort:p.down?p.fr-gravity:gravity+p.fr,work:gain+loss};
      }
    },
    screw: {
      defaults:{weight:1884, handle:1, pitch:.5, turns:12, unit:"kgw", g:10, tangent:90, mode:"jack", handed:1},
      sliders:[control("handle","柄長",.1,2,.05,"m"),control("pitch","螺距",.1,3,.1,"cm"),control("weight","負載",100,3000,1),control("turns","總圈數",1,24,1,"圈"),control("tangent","施力與柄夾角",15,90,1,"°")],
      calc(p,t) {
        const rounds=p.turns*t, rise=rounds*p.pitch;
        return {rounds,rise,effort:p.weight*p.pitch*.01/(2*pi*p.handle*Math.sin(p.tangent*pi/180)),work:p.weight*rise*.01*(p.unit==="kgw"?p.g:1)};
      }
    },
    springLever: {defaults:{weight:100, load:40, length:100, k:10, unit:"kgw"}, sliders:[force,control("load","負載距支點",1,99,1,"cm"),control("k","彈簧常數",1,30,1,"kgw/cm")],
      calc:(p,t)=>({tension:p.weight*p.load/p.length/2*t, extension:p.weight*p.load/p.length/2/p.k*t})},
    wheelRamp:{defaults:{radius:20,axle:5,weight:160,length:8,height:3,unit:"N"},sliders:[force,control("radius","輪半徑",6,60,1,"cm"),control("axle","軸半徑",1,30,1,"cm"),control("height","斜面高",.5,7.5,.1,"m")],
      calc:(p,t)=>({effort:p.weight*p.height/p.length*p.axle/p.radius, pull:p.length*p.radius/p.axle*t, rise:p.height*t})},
    springs:{defaults:{weight:300, ka:50, kb:50, unit:"gw"},sliders:[force,control("ka","甲彈簧常數",10,100,1,"gw/cm"),control("kb","乙彈簧常數",10,100,1,"gw/cm")],
      calc:(p,t)=>({a:p.weight/2*t,b:p.weight*t,xa:p.weight/2/p.ka*t,xb:p.weight/p.kb*t})},
    scale:{defaults:{weight:10},sliders:[control("weight","每側砝碼",1,25,1,"kgw")],calc:(p,t)=>({tension:p.weight*t})},
    buoy:{defaults:{densityA:3,densityB:4,liquid:1,volumeB:20},sliders:[control("densityA","甲密度",1,8,.1,"g/cm³"),control("densityB","乙密度",2,8,.1,"g/cm³"),control("liquid","液體密度",.5,1.9,.1,"g/cm³")],
      calc:(p,t)=>({tension:(p.densityB-p.liquid)*p.volumeB,ratio:2*(p.densityB-p.liquid)/p.densityA, fraction:t})},
    mirror:{defaults:{mass:20, acceleration:1,direction:1},sliders:[control("acceleration","加速度大小",0,4,.1,"m/s²"),control("direction","減張力／增張力",-1,1,1)],
      calc:(p,t)=>({move:.5*p.direction*p.acceleration*(2*t)**2,tension:p.mass*(10+p.direction*p.acceleration)})},
    doubleRamp:{defaults:{a:60,b:40,weight:720, height:30,mode:"weight",target:480},sliders:[control("a","左坡長",30,130,1,"cm"),control("b","右坡長",30,130,1,"cm")],
      calc:(p)=>({right:p.weight*p.b/p.a, length:p.a*p.target/p.weight, leftT:p.weight*p.height/p.a, rightT:p.target*p.height/p.b})},
    tool:{defaults:{mode:"pliers"},sliders:[],calc:()=>({})}
  };

  function line(c, points, color=ink, width=3, dash=[]) {
    c.save(); c.beginPath(); c.lineWidth=width; c.strokeStyle=color; c.lineCap="round"; c.lineJoin="round"; c.setLineDash(dash);
    points.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y)); c.stroke(); c.restore();
  }
  function shape(c, points, color, border=ink) {
    c.beginPath(); points.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y)); c.closePath(); c.fillStyle=color; c.fill();
    if(border){c.strokeStyle=border;c.lineWidth=2;c.stroke();}
  }
  function circle(c,x,y,r,fill,stroke=ink) {
    c.beginPath();c.arc(x,y,r,0,2*pi);c.fillStyle=fill;c.fill();
    if(stroke){c.strokeStyle=stroke;c.lineWidth=2;c.stroke();}
  }
  function label(c,x,y,str,color=ink) {
    c.fillStyle=color;c.font='600 16px "Noto Sans TC","Microsoft JhengHei",sans-serif';c.textAlign="center";c.fillText(str,x,y);
  }
  function box(c,x,y,w,h,fill=warm,text="") {
    shape(c,[[x-w/2,y],[x+w/2,y],[x+w/2,y+h],[x-w/2,y+h]],fill);
    if(text)label(c,x,y+h/2+5,text);
  }
  function arrow(c,x,y,dx,dy,color=orange,word="") {
    if(Math.hypot(dx,dy)<1)return;
    const a=Math.atan2(dy,dx), ex=x+dx,ey=y+dy;
    line(c,[[x,y],[ex,ey]],color,3);
    shape(c,[[ex,ey],[ex-10*Math.cos(a-.45),ey-10*Math.sin(a-.45)],[ex-10*Math.cos(a+.45),ey-10*Math.sin(a+.45)]],color,null);
    if(word) label(c,ex+Math.sign(dx)*15,ey+(dy>=0?18:-8),word,color);
  }
  function pivot(c,x,y) {
    shape(c,[[x,y],[x-13,y+23],[x+13,y+23]],teal);
    line(c,[[x-23,y+24],[x+23,y+24]],muted,2);
  }
  function turn(c,x,y,r,a,fill=pale) {
    circle(c,x,y,r,fill); for(let i=0;i<4;i++){const q=a+i*pi/2;line(c,[[x,y],[x+r*.83*Math.cos(q),y+r*.83*Math.sin(q)]],teal,2);}
    circle(c,x,y,4,teal,null);
  }
  function spring(c,x,y,h) {
    const pts=[[x,y],[x,y+5]];
    for(let i=1;i<11;i++)pts.push([x+(i%2?7:-7),y+5+i*(h-10)/12]);
    line(c,[...pts,[x,y+h-4],[x,y+h]],orange,2);
  }
  function arc(c,x,y,r,a,b,color=ink) {
    c.beginPath();c.arc(x,y,r,a,b);c.lineWidth=3;c.strokeStyle=color;c.stroke();
  }
  function panel(c,title,sub="") {
    label(c,260,25,title,teal);
    if(sub)label(c,260,239,sub,muted);
  }
  function rampGeometry(x,y,dx,dy,f) {
    return [x+dx*f,y-dy*f,Math.atan2(-dy,dx)];
  }
  function cart(c,x,y,a,text="") {
    c.save();c.translate(x,y);c.rotate(a);box(c,0,-27,46,21,warm,text);circle(c,-13,-5,4,ink,null);circle(c,13,-5,4,ink,null);c.restore();
  }
  function lever(c,p,t,v,answers) {
    const same=p.layout!=="first", up=p.direction!=="down";
    const origin=same?95:254, max=Math.max(p.input,p.load), scale=(same?285:163)/max;
    const xI=p.input*scale, xL=p.load*scale*(same?1:-1), y=120;
    const a=(up?-1:1)*Math.asin(Math.min(.99,p.distance*t/p.input));
    const at=(x)=>[origin+x*Math.cos(a),y+x*Math.sin(a)];
    const i=at(xI), l=at(xL), left=at(Math.min(xI,xL,0)-19), right=at(Math.max(xI,xL,0)+19);
    const piston=p.layout==="first"&&up;
    panel(c,piston?"槓桿與活塞":p.layout==="second"?"第二類槓桿":p.layout==="third"?"第三類槓桿":"第一類槓桿",answers?"橘：輸入力　藍：負載端運動":"觀察支點兩側的移動方向");
    line(c,[[origin+xL,120],[origin+xI,120]],muted,2,[4,5]);pivot(c,origin,y);
    line(c,[left,right],ink,9);circle(c,origin,y,5,teal,null);
    if(piston){box(c,l[0],186,44,26,pale);line(c,[l,[l[0],191]],muted,5);}
    else if(!same&&!up){line(c,[l,[l[0],l[1]+13]],muted,2);box(c,l[0],l[1]+13,32,25,warm);}
    circle(c,...i,5,orange,null);circle(c,...l,5,teal,null);
    arrow(c,i[0],i[1],0,up?-37:37,orange,"F");
    arrow(c,l[0]+10,l[1],0,same?(up?-31:31):(up?31:-31),teal,piston?"B":"負載");
    label(c,origin,161,"支點 O");
    if(piston)label(c,i[0]-14,186,"A");
  }
  function blackbox(c,p,t,v) {
    panel(c,"輸入位移與輸出位移","相同的功，可以用不同的力與距離完成");
    box(c,245,63,122,72,pale,"機械 M");
    const y=177-39*t,x=336+78*t;
    line(c,[[245,135],[245,y]],ink,2);box(c,245,y,45,30,warm);
    line(c,[[307,104],[x,104]],ink,2);arrow(c,x,104,45,0,orange,"F");arrow(c,198,y+18,0,-30,teal);
  }
  function wheel(c,p,t,v,answers) {
    const cx=230, y=101, r=62, inner=r*p.axle/p.radius, onWheel=p.input==="wheel";
    const a=v.angle;
    panel(c,onWheel?"輪上施力，軸上輸出":"軸上施力，輪上輸出","輪與軸一起轉過同一個角度");
    turn(c,cx,y,r,a);turn(c,cx,y,Math.max(5,inner),a,warm);
    const rx=cx+(onWheel?r:inner), lx=cx-(onWheel?inner:r);
    const displacement=(p.density?19:39)*t, pull=displacement*(onWheel?1:p.axle/p.radius), rise=displacement*(onWheel?p.axle/p.radius:1);
    const baseY=p.density?194:186;
    if(p.density&&p.fluid){box(c,lx,164,66,63,"#d0edee");line(c,[[lx-35,164],[lx+35,164]],teal,2);label(c,405,188,"液體");}
    line(c,[[lx,y],[lx,baseY-rise]],ink,2);
    box(c,lx,baseY-rise,29,24,warm,p.density?"物":"W");
    line(c,[[rx,y],[rx,159+pull]],ink,2);arrow(c,rx,155+pull,0,31,orange,"F");
    line(c,[[cx,101],[cx+r*.82,68]],teal,1,[4,4]);
    label(c,342,75,"輪 R");label(c,350,104,"軸 r");
    if(p.mode==="side"){box(c,415,111,31,46,pale);box(c,415,126,90,16,warm);label(c,415,199,"側視同軸");}
  }
  function pulley(c,p,t,v,answers) {
    const f=p.mode==="fixed", m=p.mode==="moving", angled=p.mode==="angled", multiple=p.n===4;
    const title=f?"定滑輪":m?"單動滑輪":angled?"傾斜繩段的動滑輪":multiple?"四段承重滑輪組":"一動一定滑輪組";
    panel(c,title,answers?"橘：自由端施力　藍：同繩張力或負載位移":"觀察哪些繩段會跟著負載改變長度");
    line(c,[[111,47],[409,47]],muted,6);
    const y=145-24*t, radius=18, fy=78, left=206, angle=p.angle*pi/180;
    if(f){
      turn(c,260,fy,radius,t*1.9);line(c,[[260,47],[260,fy]],muted,3);
      const tx=260+radius*Math.cos(angle),ty=fy-radius*Math.sin(angle);
      const farX=tx+Math.sin(angle)*(76+26*t),farY=ty+Math.cos(angle)*(76+26*t);
      line(c,[[242,fy],[242,174-t*26]],ink,2);box(c,242,174-t*26,37,29,warm,"W");arc(c,260,fy,radius,pi,2*pi-angle);
      line(c,[[tx,ty],[farX,farY]],ink,2);arrow(c,farX,farY,20*Math.sin(angle),25*Math.cos(angle),orange,"F");
      if(answers){const dx=-Math.sin(angle)*22,dy=-(1+Math.cos(angle))*14;arrow(c,260,58,dx,dy,teal);label(c,287,44,"P",teal);}
      return;
    }
    const moveY=y+14, freeUp=m||angled;
    if(angled){
      const b=(p.leftAngle??p.angle)*pi/180, startY=47;
      const lx=left-radius*Math.cos(b),ly=moveY+radius*Math.sin(b);
      const rx=left+radius*Math.cos(angle),ry=moveY+radius*Math.sin(angle);
      line(c,[[lx-Math.tan(b)*(ly-startY),startY],[lx,ly]],ink,2);
      const free=67+23*t,fx=rx+Math.sin(angle)*free,fy=ry-Math.cos(angle)*free;
      line(c,[[rx,ry],[fx,fy]],ink,2);
      arrow(c,fx,fy,Math.sin(angle)*24,-Math.cos(angle)*24,orange,"F");
      turn(c,left,moveY,radius,-t*1.9);arc(c,left,moveY,radius,angle,pi-b);
    } else if(multiple){
      const x=[166,202,238,274,310];
      for(let k=0;k<2;k++){line(c,[[x[k*2],k?fy:47],[x[k*2],moveY]],ink,2);
      turn(c,(x[k*2]+x[k*2+1])/2,moveY,radius,-t*(1+2*k));arc(c,(x[k*2]+x[k*2+1])/2,moveY,radius,0,pi);
      line(c,[[x[k*2+1],moveY],[x[k*2+1],fy]],ink,2);
      turn(c,(x[k*2+1]+x[k*2+2])/2,fy,radius,t*3);arc(c,(x[k*2+1]+x[k*2+2])/2,fy,radius,pi,2*pi);}
      line(c,[[x[4],fy],[x[4],112+96*t]],ink,2);arrow(c,x[4],112+96*t,0,19,orange,"F");
      line(c,[[184,moveY],[256,moveY]],teal,3);
    } else {
      turn(c,left,moveY,radius,t*(p.anchor==="right"?1.4:-1.4));arc(c,left,moveY,radius,0,pi);
      const initialX=freeUp?(p.anchor==="right"?left-radius:left+radius):left+radius;
      const anchorX=initialX===left+radius?left-radius:left+radius;
      line(c,[[anchorX,47],[anchorX,moveY]],ink,2);circle(c,anchorX,47,4,teal,null);
      if(freeUp){
        line(c,[[initialX,moveY],[initialX,124-48*t]],ink,2);
        arrow(c,initialX,124-48*t,0,-22,orange,"F");
      }else{
        const fixedX=initialX+radius;
        turn(c,fixedX,fy,radius,t*2.1);arc(c,fixedX,fy,radius,pi,2*pi);
        line(c,[[fixedX,47],[fixedX,fy-3]],muted,3);
        line(c,[[initialX,moveY],[initialX,fy]],ink,2);
        line(c,[[fixedX+radius,fy],[fixedX+radius,130+48*t]],ink,2);
        arrow(c,fixedX+radius,130+48*t,0,23,orange,"F");
      }
    }
    const wx=multiple?220:left;
    line(c,[[wx,moveY],[wx,moveY+26]],muted,3);box(c,wx,moveY+26,40,28,warm,"W");
    if(answers)arrow(c,wx-47,moveY+43,0,-31,teal);
  }
  function gearPath(c,x,y,r,teeth,a,fill) {
    const points=[];
    for(let i=0;i<teeth*4;i++){
      const ang=a+i*2*pi/(teeth*4), d=(i%4===1||i%4===2)?r+4:r-4;
      points.push([x+d*Math.cos(ang),y+d*Math.sin(ang)]);
    }
    shape(c,points,fill);turn(c,x,y,r*.7,a,fill);
  }
  function gear(c,p,t,v) {
    const scale=138/(p.driver+p.follower),r1=p.driver*scale,r2=p.follower*scale;
    const x1=p.mode==="mesh"?167:149,x2=p.mode==="mesh"?x1+r1+r2:374,y=128;
    const a=v.turns*2*pi;
    panel(c,p.mode==="mesh"?"齒輪直接嚙合":"開放式鏈條傳動");
    if(p.mode!=="mesh"){
      const q=Math.asin((r1-r2)/(x2-x1)), top=-pi/2+q, bottom=pi/2-q;
      const tx=(x,r,a)=>[x+r*Math.cos(a),y+r*Math.sin(a)];
      const loopLength=(x2-x1)*Math.cos(q);
      arc(c,x1,y,r1,bottom,top+2*pi,ink);arc(c,x2,y,r2,top,bottom,ink);
      for(const angle of [top,bottom]){
        const a1=tx(x1,r1,angle),a2=tx(x2,r2,angle);
        line(c,[a1,a2],ink,4);
        for(let i=0;i<10;i++){const phase=(i+(100+(angle===top?1:-1)*r1*a/loopLength*10)%1)/10;
          circle(c,a1[0]+(a2[0]-a1[0])*phase,a1[1]+(a2[1]-a1[1])*phase,2,warm,null);
        }
      }
    }
    gearPath(c,x1,y,r1,p.driver,a,pale);
    gearPath(c,x2,y,r2,p.follower,a*p.driver/p.follower*v.sign+(p.mode==="mesh"?pi-pi/p.follower:0),warm);
    arrow(c,x1,y-14,23,0,teal);
    arrow(c,x2,y-14,23*v.sign,0,orange);
    label(c,115,238,"主動："+p.driver+" 齒",teal);label(c,395,238,"從動："+p.follower+" 齒",orange);
  }
  function ramp(c,p,t,v,answers) {
    const ratio=p.height/p.length, len=Math.min(340,150/ratio), dx=len*Math.sqrt(1-ratio*ratio),dy=len*ratio;
    const x=92+(340-dx)*.45,y=211, frac=(p.achieved??p.length)/p.length;
    const [px,py,a]=rampGeometry(x,y,dx,dy,.06+.86*frac*(p.down?1-t:t));
    panel(c,p.down?"粗糙斜面：沿坡下行":"斜面等速運輸");
    shape(c,[[x,y],[x+dx,y],[x+dx,y-dy]],pale);
    line(c,[[x+dx+12,y],[x+dx+12,y-dy]],muted,1,[4,4]);
    label(c,x+dx+32,y-dy/2+5,"h");label(c,x+dx/2,236,"斜長 "+num(p.length)+" m");
    cart(c,px,py,a);
    if(p.rope){turn(c,x+dx,y-dy-11,9,t*3);line(c,[[px,py-13],[x+dx-4,y-dy-19],[x+dx+8,y-dy-15],[x+dx+8,y-dy+32+t*23]],ink,2);}
    if(answers) {
      const bx=px+Math.sin(a)*17,by=py-Math.cos(a)*17,ux=Math.cos(a),uy=Math.sin(a);
      arrow(c,bx,by,0,48,ink,"W");arrow(c,bx,by,Math.sin(a)*37,-Math.cos(a)*37,green,"N");
      arrow(c,bx,by,ux*47*Math.sign(v.effort)*(p.down?-1:1),uy*47*Math.sign(v.effort)*(p.down?-1:1),orange,"F");
      if(p.fr)arrow(c,bx,by,ux*30*(p.down?1:-1),uy*30*(p.down?1:-1),teal,"摩擦");
      if(p.components)arrow(c,bx,by,-ux*43,-uy*43,muted,"下滑分力");
    }
  }
  function screw(c,p,t,v,answers) {
    const y=150-Math.min(57,v.rise*4.2), x=164, a=-v.rounds*2*pi*p.handed;
    panel(c,p.mode==="thread"?"螺紋與展開的斜面":"螺旋起重機","比較每一圈的手柄路程與垂直螺距");
    box(c,x,204,128,15,pale);
    box(c,x,y,28,204-y,pale);
    const pitch=Math.min(22,9+p.pitch*4);
    for(let i=0;i<Math.ceil((202-y)/pitch);i++){
      const sy=y+((i*pitch+(v.rounds*pitch)%pitch)%(202-y));
      if(sy>=y+4&&sy<199)line(c,[[x-22,sy],[x+22,sy-5]],teal,4);
    }
    box(c,x,y-30,91,26,warm,"W");arrow(c,x-62,y-7,0,-29,teal);
    if(p.mode==="thread"){
      const dr=14+p.pitch*9;
      shape(c,[[289,182],[473,182],[473,182-dr]],warm);
      const k=v.rounds%1;circle(c,289+184*k,182-dr*k,6,orange);
      label(c,380,207,"螺紋展開");label(c,464,149,"螺距");
    }else{
      const cx=375,cy=115,r=25+p.handle*36;
      circle(c,cx,cy,r,"#f8fcfa",muted);circle(c,cx,cy,5,teal,null);
      const hx=cx+r*Math.cos(a),hy=cy+r*Math.sin(a);
      line(c,[[cx,cy],[hx,hy]],ink,7);
      const aa=a-p.handed*p.tangent*pi/180;
      arrow(c,hx,hy,28*Math.cos(aa),28*Math.sin(aa),orange,"F");
      label(c,cx,206,"手柄俯視");
    }
  }

  function springLever(c,p,t,v) {
    const x=85,y=181,end=252, lx=x+(end-x)*p.load/p.length;
    panel(c,"槓桿、滑輪與彈簧","播放表示由未受力逐步加載到平衡");
    line(c,[[218,47],[432,47]],muted,6);pivot(c,x,y);line(c,[[x,y],[end,y]],ink,7);
    box(c,lx,156,34,25,warm,"A");turn(c,end,130,17,0);turn(c,end+34,73,17,0);
    line(c,[[end-17,47],[end-17,130]],ink,2);arc(c,end,130,17,0,pi);
    line(c,[[end+17,130],[end+17,73]],ink,2);arc(c,end+34,73,17,pi,2*pi);
    line(c,[[end+51,73],[end+51,106]],ink,2);
    const h=29+Math.min(55,v.extension*8);
    spring(c,end+51,106,h);arrow(c,end+51,106+h,0,25,orange,"F");
    line(c,[[end,148],[end,y]],ink,3);
  }
  function wheelRamp(c,p,t,v) {
    const x=143,y=212,a=Math.asin(p.height/p.length),len=Math.min(292,136/Math.sin(a)),dx=len*Math.cos(a),dy=len*Math.sin(a);
    panel(c,"輪軸與斜面串接");
    shape(c,[[x,y-dy],[x+dx,y],[x,y]],pale);turn(c,x,54,32,t*3);turn(c,x,54,32*p.axle/p.radius,t*3,warm);
    turn(c,x,y-dy-8,8,t*3);
    const px=x+dx*(.88-.74*t), py=y-dy*(.12+.74*t);
    line(c,[[111,54],[111,103+55*t]],ink,2);arrow(c,111,103+55*t,0,27,orange,"F");
    line(c,[[x+32*p.axle/p.radius,54],[x+8,y-dy-8],[px,py-11]],ink,2);cart(c,px,py,a);
    label(c,x+dx*.53,236,"斜面長 L");label(c,x-24,y-17,"H");
  }
  function springs(c,p,t,v) {
    const hA=29+Math.min(35,v.xa*4), hB=27+Math.min(45,v.xb*4), y=111;
    panel(c,"串接動滑輪與兩個彈簧","播放表示由未受力逐步加載到平衡");
    line(c,[[135,44],[378,44]],muted,6);
    line(c,[[230,44],[230,y]],ink,2);spring(c,270,44,hA);
    line(c,[[270,44+hA],[270,y]],ink,2);
    turn(c,250,y,20,0);arc(c,250,y,20,0,pi);
    line(c,[[250,y+8],[250,139]],ink,2);spring(c,250,139,hB);
    box(c,250,139+hB,48,21,warm,"W");
    label(c,302,66,"甲");label(c,293,157,"乙");
  }
  function scale(c,p,t,v) {
    panel(c,"兩端同時往外拉的彈簧秤","播放表示逐步加載，秤身維持在原處");
    const y=94,l=114,r=406,w=40+Math.min(36,v.tension*2.2);
    turn(c,l,y,14,0);turn(c,r,y,14,0);
    line(c,[[l-14,177],[l-14,y]],ink,2);arc(c,l,y,14,pi,pi*1.5);
    line(c,[[l,y-14],[260-w/2,y-14]],ink,2);
    arc(c,r,y,14,pi*1.5,2*pi);line(c,[[260+w/2,y-14],[r,y-14]],ink,2);line(c,[[r+14,y],[r+14,177]],ink,2);
    box(c,260,y-29,w,29,pale);
    c.save();c.translate(244,y-14);c.rotate(-pi/2);spring(c,0,0,27+Math.min(12,v.tension));c.restore();
    box(c,l-14,177,45,28,warm,"W");box(c,r+14,177,45,28,warm,"W");
    arrow(c,208,105,-33,0,teal,"T");arrow(c,312,105,33,0,teal,"T");
  }
  function buoy(c,p,t,v) {
    panel(c,"動滑輪與浸水物體","分步顯示：乙的重力、浮力、繩張力");
    line(c,[[132,45],[378,45]],muted,6);
    const x=224, fx=264, y=115, fy=72, z=284;
    turn(c,x,y,20,0);turn(c,fx,fy,20,0);
    line(c,[[x-20,45],[x-20,y]],ink,2);arc(c,x,y,20,0,pi);
    line(c,[[x+20,y],[x+20,fy]],ink,2);arc(c,fx,fy,20,pi,2*pi);
    line(c,[[z,fy],[z,157]],ink,2);
    line(c,[[x,y],[x,y+36]],ink,2);box(c,x,y+36,40,29,warm,"甲");
    shape(c,[[260,146],[369,146],[369,216],[260,216]],"#cce9ed",null);
    line(c,[[260,139],[260,216],[369,216],[369,139]],teal,2);
    box(c,z,157,34,31,warm,"乙");
    if(t>.22)arrow(c,z-2,185,0,22,ink,"W");
    if(t>.47)arrow(c,z+26,167,0,-27,green,"浮力");
    if(t>.73)arrow(c,z-26,162,0,-37,teal,"T");
  }
  function mirror(c,p,t,v) {
    const y=153-v.move*5.4;
    panel(c,"猴子與鏡子","虛線標出同一水平高度");
    line(c,[[260,45],[260,66]],muted,5);turn(c,260,79,29,t*1.3);
    arc(c,260,79,29,pi,2*pi);
    line(c,[[231,79],[231,222]],ink,2);line(c,[[289,79],[289,y-13]],ink,2);
    line(c,[[137,y+8],[380,y+8]],muted,1,[4,5]);
    circle(c,208,y-10,11,warm);box(c,208,y+1,25,27,warm);
    line(c,[[210,y+9],[231,y-8],[229,y+7]],ink,3);
    arc(c,189,y+16,10,.2,pi,teal);
    shape(c,[[283,y-13],[314,y-3],[314,y+30],[283,y+20]],pale);
    if(p.direction&&p.acceleration) {arrow(c,172,y,0,-29*p.direction,teal);arrow(c,339,y,0,-29*p.direction,teal);}
  }
  function doubleRamp(c,p,t,v,answers) {
    const h=Math.min(p.height,p.a*.82,p.b*.82), scale=330/(Math.sqrt(p.a*p.a-h*h)+Math.sqrt(p.b*p.b-h*h));
    const dy=h*scale, dx1=Math.sqrt(p.a*p.a-h*h)*scale,dx2=330-dx1, y=209, x=95+dx1;
    const leftForce=p.weight*h/p.a,rightForce=p.target*h/p.b;
    const sign=Math.abs(leftForce-rightForce)<.001?0:Math.sign(leftForce-rightForce);
    const near=.53+(answers?sign*t*.28:0);
    panel(c,"雙斜面與定滑輪",answers?(sign?"比較兩側沿斜面的分力":"兩側沿斜面的分力相同，維持平衡"):"比較兩側的坡長與負載");
    shape(c,[[95,y],[x,y-dy],[425,y]],pale);line(c,[[x,y],[x,y-dy]],muted,1,[5,4]);
    const L=rampGeometry(95,y,dx1,dy,1-near),R=rampGeometry(425,y,-dx2,dy,near);
    turn(c,x,y-dy-10,9,sign*t*2);
    line(c,[[L[0],L[1]-16],[x-7,y-dy-15],[x+7,y-dy-15],[R[0],R[1]-16]],ink,2);
    cart(c,...L,"A");cart(c,R[0],R[1],R[2]+pi,"B");
    if(answers){
      const max=Math.max(leftForce,rightForce), aLen=47*leftForce/max*t, bLen=47*rightForce/max*t;
      arrow(c,L[0],L[1]-9,-aLen*Math.cos(L[2]),-aLen*Math.sin(L[2]),orange);
      arrow(c,R[0],R[1]-9,-bLen*Math.cos(R[2]),-bLen*Math.sin(R[2]),orange);
    }
    label(c,95+dx1*.48,236,num(p.a)+" cm");
    label(c,x+dx2*.54,236,p.mode==="length"&&!answers?"x cm":num(p.b)+" cm");
  }
  function tool(c,p,t) {
    const modes={pliers:"鉗子",barrow:"獨輪手推車",rod:"釣魚竿",opener:"開瓶器",upper:"指甲刀的上壓柄",clipper:"指甲刀的兩段槓桿"};
    panel(c,modes[p.mode]);
    if(p.mode==="pliers"){
      const y=125;
      for(const k of [-1,1]){
        line(c,[[124,y+k*(19-13*t)],[186,y+k*(24-18*t)],[235,y],[400,y-k*(42-27*t)]],ink,9);
        arrow(c,385,y-k*(64-26*t),0,20*k,orange);
      }
      circle(c,235,y,8,teal); label(c,235,183,"支點");label(c,121,169,"夾口");
    } else if(p.mode==="barrow"||p.mode==="rod"){
      const barrow=p.mode==="barrow", ox=109,oy=163, angle=-.1-.24*t;
      c.save();c.translate(ox,oy);c.rotate(angle);
      line(c,[[0,0],[barrow?308:286,0]],ink,7);
      if(barrow){shape(c,[[101,-6],[91,-52],[200,-52],[181,-6]],warm);}
      else {line(c,[[286,0],[286,49]],ink,2);box(c,286,49,18,15,warm);}
      c.restore();
      if(barrow)turn(c,ox,180,18,0);else pivot(c,ox,oy);
      const f=barrow?270:95, l=barrow?150:286;
      arrow(c,ox+f*Math.cos(angle),oy+f*Math.sin(angle),0,-38,orange,"F");
      arrow(c,ox+l*Math.cos(angle),oy+l*Math.sin(angle)+(barrow?-35:45),0,32,teal,"W");
    } else if(p.mode==="opener"){
      box(c,207,137,103,81,"#c5e1d5");box(c,207,126,110,13,warm);
      const x=152,y=124;
      c.save();c.translate(x,y);c.rotate(-t*.25);
      line(c,[[0,0],[41,-18],[207,0],[194,22],[100,10],[99,19],[83,19]],ink,7);
      circle(c,0,0,5,teal,null);circle(c,83,19,5,teal,null);circle(c,205,0,5,orange,null);
      label(c,-11,4,"A");label(c,84,42,"B");label(c,225,18,"C");
      arrow(c,207,0,22,-35,orange,"甲");arrow(c,207,0,-16,35,muted,"乙");c.restore();
    } else {
      const hinge=121,jaw=388,pin=335, bend=18*t;
      line(c,[[hinge,170],[jaw,170],[jaw,158]],ink,7);
      line(c,[[hinge,170],[hinge+23,152],[jaw-32,133+bend],[jaw,132+bend],[jaw,145+bend]],teal,7);
      line(c,[[pin,172],[pin,96]],muted,6);
      pivot(c,pin,96);
      line(c,[[pin,96],[pin-39,111+bend],[153,64+bend*2]],ink,8);
      circle(c,pin-39,111+bend,4,teal,null);
      arrow(c,161,44+bend*2,0,23,orange);
      label(c,pin-40,94+bend,"甲");label(c,pin,83,"乙");label(c,hinge,197,"丙");label(c,pin,198,"丁");
    }
  }

  const drawings={lever,blackbox,wheel,pulley,gear,ramp,screw,springLever,wheelRamp,springs,scale,buoy,mirror,doubleRamp,tool};
  const metrics={
    lever:(p,v)=>[["抗力",v.loadForce,p.unit],["負載端位移",v.move,p.length]],
    blackbox:(p,v)=>[["繩端移動",v.pull,p.length],["負載上升",v.rise,p.length]],
    wheel:(p,v)=>[["施力",v.effort,p.unit],["繩端下拉",v.pull,p.length],["負載上升",v.height,p.length],["施力作功",v.work,"J"]],
    pulley:(p,v)=>[["繩張力",v.tension,p.unit],["繩端移動",v.pull,p.length],["負載升高",v.rise,p.length],["支撐力大小（定輪支點或動輪固定繩端）",v.support,p.unit]],
    gear:(p,v)=>[["從動輪轉速",v.speed,"rpm"],["從動方向",v.sign===1?"同向":"反向",""]],
    ramp:(p,v)=>[["沿預定運動方向施力",v.effort,p.unit],["作功",v.work*(p.unit==="kgw"?p.g:1),"J"],["位能變化",v.gain*(p.unit==="kgw"?p.g:1),"J"],["摩擦轉為熱",v.loss*(p.unit==="kgw"?p.g:1),"J"]],
    screw:(p,v)=>[["轉過圈數",v.rounds,"圈"],["升高",v.rise,"cm"],["施力",v.effort,p.unit],["每圈作功",p.weight*p.pitch*.01*(p.unit==="kgw"?p.g:1),"J"],["累計作功",v.work,"J"]],
    springLever:(p,v)=>[["彈簧張力",v.tension,"kgw"],["伸長",v.extension,"cm"]],
    wheelRamp:(p,v)=>[["施力",v.effort,"N"],["下拉",v.pull,"m"],["上升",v.rise,"m"]],
    springs:(p,v)=>[["甲受力",v.a,"gw"],["乙受力",v.b,"gw"],["甲伸長",v.xa,"cm"],["乙伸長",v.xb,"cm"]],
    scale:(p,v)=>[["秤讀數",v.tension,"kgw"]],
    buoy:(p,v)=>[["繩張力",v.tension,"gw"],["甲體積／乙體積",v.ratio,""]],
    mirror:(p,v)=>[["共同垂直位移（向上為正）",v.move,"m"],["繩張力",v.tension,"N"]],
    doubleRamp:(p,v)=>[["左沿坡分力",v.leftT,p.unit??"gw"],["右沿坡分力",v.rightT,p.unit??"gw"],[p.mode==="length"?"平衡所需右坡長":"平衡所需右側重量",p.mode==="length"?v.length:v.right,p.mode==="length"?"cm":p.unit??"gw"]],
    tool:()=>[]
  };

  function sanitize(p,key) {
    if(typeof p.radius==="number"&&p.axle>=p.radius) {
      if(key==="axle")p.axle=p.radius-1;
      else p.axle=Math.min(p.axle,p.radius-1);
    }
    if(typeof p.height==="number"&&p.length&&p.height>=p.length)p.height=Math.max(.1,p.length-.1);
    if(p.layout==="second"&&p.input<=p.load)p.load=Math.max(1,p.input-1);
    if(p.layout==="third"&&p.load<=p.input)p.input=Math.max(1,p.load-1);
    if(p.layout&&p.distance>=p.input)p.distance=.99*p.input;
    if(typeof p.a==="number"&&typeof p.b==="number"&&p.height)p.height=Math.min(p.height,Math.min(p.a,p.b)*.82);
    return p;
  }

  function render(canvas,name,p,t,answers) {
    const ctx=canvas.getContext("2d");
    ctx.setTransform(canvas.width/520,0,0,canvas.height/250,0,0);ctx.clearRect(0,0,520,250);
    for(let x=20;x<520;x+=20)for(let y=40;y<232;y+=20){ctx.fillStyle="#c7dcd7";ctx.fillRect(x,y,1,1);}
    const values=models[name].calc(p,t);
    drawings[name](ctx,p,t,values,answers);
    return metrics[name](p,values).map(([label,value,unit])=>[label,typeof value==="number"?num(value):value,unit]);
  }
  return {models,render,sanitize,num};
})();
