(() => {
  'use strict'
  const ink='#243745', blue='#0868ad', red='#b33b32', green='#128069', gold='#edb03c', grey='#859aa8', sky='#c5e2f3'
  const pi=Math.PI, tau=2*pi
  const clamp=(t,lo=0,hi=1)=>Math.max(lo,Math.min(hi,t))
  const lerp=(a,b,t)=>a+(b-a)*t
  const phase=(t,a,b)=>clamp((t-a)/(b-a))
  const c=t=>Math.cos(t), s=t=>Math.sin(t)
  function pen(g) {
    function path(pts,color=ink,width=2,fill=null) {
      g.beginPath(); pts.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y))
      if(fill){g.closePath();g.fillStyle=fill;g.fill()}
      if(width){g.strokeStyle=color;g.lineWidth=width;g.stroke()}
    }
    function dot(x,y,r,color=blue,stroke=null) {
      g.beginPath();g.arc(x,y,r,0,tau);g.fillStyle=color;g.fill()
      if(stroke){g.strokeStyle=stroke;g.lineWidth=1.2;g.stroke()}
    }
    function box(x,y,w,h,color=gold) {
      g.fillStyle=color;g.fillRect(x,y,w,h);g.strokeStyle=ink;g.lineWidth=1.2;g.strokeRect(x,y,w,h)
    }
    function text(str,x,y,color=ink,size=14) {
      g.fillStyle=color;g.textAlign='center';g.textBaseline='middle'
      g.font='600 '+size+'px system-ui, sans-serif';g.fillText(str,x,y)
    }
    function dash(x0,y0,x1,y1,color=grey) {
      g.save();g.setLineDash([4,3]);path([[x0,y0],[x1,y1]],color,1);g.restore()
    }
    function arrow(x,y,dx,dy,color=blue,label='') {
      if(Math.hypot(dx,dy)<3)return
      const a=Math.atan2(dy,dx), X=x+dx,Y=y+dy
      path([[x,y],[X,Y]],color,2.2)
      path([[X,Y],[X-8*c(a-.47),Y-8*s(a-.47)],[X-8*c(a+.47),Y-8*s(a+.47)]],color,0,color)
      if(label)text(label,x+.57*dx-10*s(a),y+.57*dy-10*c(a),color,12)
    }
    function at(x,y,a,callback) {
      g.save();g.translate(x,y);g.rotate(a);callback();g.restore()
    }
    function wheel(x,y,r,a,teeth=0,color=sky) {
      if(teeth) {
        const points=Array.from({length:4*teeth},(_,i)=>{
          const theta=a+i*tau/(4*teeth), R=r+(i%4>1?2.7:0)
          return [x+R*c(theta),y+R*s(theta)]
        })
        path(points,ink,1,color)
      } else dot(x,y,r,color,ink)
      for(let i=0;i<4;i++){const b=a+i*pi/2;path([[x,y],[x+(r-3)*c(b),y+(r-3)*s(b)]],blue,1.3)}
      dot(x,y,2.3,ink)
    }
    return {g,path,dot,box,text,dash,arrow,at,wheel}
  }
  const scenes={}
  scenes.slider=(p,t,v)=>{
    if(v==='pair'){
      scenes.slider(p,(t*2)%1,t<.5?'positive':'component');return
    }
    if(v==='perpendicular') {
      p.path([[26,110],[274,110]],grey)
      const a=19+14*s(pi*t)
      p.box(68,89,22,20);p.arrow(67,97,a,0,blue,'F');p.arrow(81,108,-a,0,red,'f')
      p.box(209,89,22,20);p.arrow(221,88,0,-a,green,'F')
      p.text('位移皆為 0',150,132,green);return
    }
    const accelerating=['positive','opposed'].includes(v), back=v==='return'&&t>.5
    const q=v==='return'?1-Math.abs(2*t-1):accelerating?t*t:t, x=lerp(47,246,q)
    p.path([[22,105],[278,105]],grey);p.box(x-15,84,30,20)
    p.dash(47,106,47,127);p.dash(246,106,246,127);p.arrow(back?246:47,124,back?-199:199,0,green,'s')
    if(v==='component') {
      p.arrow(x,81,40,-31,blue,'F');p.arrow(x,81,40,0,green,'F∥');p.dash(x+40,81,x+40,50);return
    }
    p.arrow(x,77,back?-34:37,0,blue,v==='opposed'?'F₁':'F')
    if(['steady','return','opposed'].includes(v))p.arrow(x,77,back?34:v==='opposed'?-23:-37,0,red,v==='opposed'?'F₂':'f')
  }
  scenes.workSigns=(p,t)=>{
    const vectors=[[24,0],[-24,0],[0,-35]]
    ;['正功','負功','零功'].forEach((label,i)=>{
      const x=i*100, q=[t*t,2*t-t*t,t][i], X=x+25+51*q
      p.text(label,x+50,22,ink,17);p.path([[x+5,104],[x+95,104]],grey)
      p.box(X-9,85,18,18);p.arrow(X,77,...vectors[i],blue,'F');p.arrow(x+24,125,54,0,green,'s')
    })
  }
  function slope(p,x,y,w,h) {
    p.path([[x,y],[x+w,y-h],[x+w,y],[x,y]],grey,1.2,'#e4ecf1')
    const a=Math.atan2(-h,w)
    return {
      point: q=>[x+q*w,y-q*h],
      object(q,fill=gold){const X=x+q*w,Y=y-q*h;p.at(X,Y, a+ (w<0?pi:0),()=>p.box(-11,-16,22,15,fill));return [X,Y]},
      a
    }
  }
  scenes.ramp=(p,t,v)=>{
    if(v==='rough') {
      const R=slope(p,169,106,-128,70), end=.60
      p.path([[169,106],[284,106]],grey,2)
      if(t<end)R.object(1-(t/end)**2)
      else {const q=phase(t,end,1),x=169+91*(2*q-q*q);p.box(x-10,91,20,15);if(q<.99)p.arrow(x,84,-28,0,red,'f')}
      return
    }
    const R=slope(p,29,115,231,71), [x,y]=R.object(v==='forces'?.48:lerp(.12,.88,t))
    const a=R.a
    if(v==='forces') {
      const scale=26+10*s(pi*t), x0=x-3,y0=y-12
      p.arrow(x0,y0,0,scale,ink,'W')
      p.arrow(x0,y0,scale*s(a)*c(a),scale*s(a)*s(a),red,'W∥')
      p.arrow(x0,y0,-scale*s(a)*c(a),scale*c(a)*c(a),red,'W⊥')
      return
    }
    p.arrow(x,y-12,31*c(a),31*s(a),blue,'F')
    if(v==='friction')p.arrow(x,y-12,-22*c(a),-22*s(a),red,'f')
    p.dash(x,y,x,115,green)
  }
  scenes.ramps=(p,t,v)=>{
    const count=Number(v.slice(-1)), down=v.startsWith('down'), vertical=v.startsWith('lift')
    const slot=272/count
    p.dash(14,48,286,48,green);p.text('同一垂直高度',150,20,green,15)
    for(let i=0;i<count;i++){
      const x=12+i*slot, w=slot*(.49+.16*i), h=64
      if(vertical&&i===0){p.dash(x+31,48,x+31,112);p.box(x+20,94-60*t,22,17);p.arrow(x+48,97,0,-50,blue)}
      else {
        const R=slope(p,x+8,112,w,h)
        const q=down?1-clamp(t*(1.28-.13*i))**2:lerp(.08,.97,t)
        R.object(q)
      }
      p.text('甲乙丙'[i],x+slot*.43,134,ink,13)
    }
  }
  scenes.fall=(p,t,v)=>{
    p.path([[85,129],[215,129]],grey)
    if(v==='equal'){
      for(let i=0;i<4;i++)p.dot(105+i*30,24+97*t*t,4+i,[blue,red,green,gold][i])
      return
    }
    if(v==='spiral'){
      const track=Array.from({length:81},(_,i)=>[150+38*s(i*tau/20),22+1.28*i])
      p.path(track,grey,2);const [x,y]=track[Math.min(79,Math.floor(80*t*t))];p.dot(x,y-3,6,blue);return
    }
    const split=.43, v0=150*split, d=t-split
    const displacement=t<split?75*t*t:75*split*split+v0*d-(v0-10)*d*d/(2*(1-split))
    const y=39+2.35*displacement, opening=phase(t,.28,.47), span=7+33*opening
    p.g.beginPath();p.g.ellipse(150,y-12,span,10,0,pi,tau);p.g.fillStyle=red;p.g.fill()
    p.path([[150-span,y-12],[150,y+8],[150+span,y-12]],grey,1.25)
    p.box(145,y+7,10,10);p.arrow(164,y+8,0,t<split?20:-27,t<split?red:blue)
    p.text(t<split?'下墜':'減速',151,124,green)
  }
  scenes.orbit=(p,t,v)=>{
    const a=t*tau-pi/2, x=150+44*c(a), y=72+44*s(a)
    p.dot(150,72,44,'#f2f8fb',grey)
    if(v==='satellite')p.dot(150,72,17,'#7dbeb4',ink);else p.dot(150,72,3,grey)
    if(v==='tangent')p.at(x,y,a+pi/2,()=>p.box(-8,-5,16,10,sky))
    else {p.dot(x,y,6,blue);if(v==='string')p.dash(150,72,x,y)}
    p.arrow(x,y,-24*s(a),24*c(a),green,v==='tangent'?'F':'v')
    if(v!=='tangent')p.arrow(x,y,-27*c(a),-27*s(a),red,'F')
  }
  scenes.lift=(p,t,v)=>{
    const y=lerp(111,29,t)
    p.path([[99,128],[201,128]],grey)
    if(v==='flag'){
      p.path([[142,128],[142,19]],ink,3);p.path([[144,y],[181,y+5],[144,y+17]],red,1,red);p.arrow(131,y+17,0,-26,blue)
    }else{
      p.dash(126,21,126,127);p.box(137,y-8,26,16);p.arrow(171,y-2,0,-24,blue,'F');p.arrow(169,y+8,0,22,red,'W')
    }
    p.text('高度 ↑',204,77,green,13)
  }
  function coil(p,x,y,L,vertical) {
    const pts=Array.from({length:25},(_,i)=>{
      const a=i===0||i===24?0:i%2?5:-5
      return vertical?[x+a,y+L*i/24]:[x+L*i/24,y+a]
    });p.path(pts,ink,2)
  }
  scenes.spring=(p,t,v)=>{
    if(v==='stretch'||v==='scale'){
      const L=v==='stretch'?65+89*t:100, x=v==='stretch'?52:100
      p.path([[x,55],[x,95]],grey,3);coil(p,x,75,L,false);p.box(x+L,64,17,22)
      p.arrow(x+L+19,75,25,0,blue,'F')
      if(v==='scale'){
        p.arrow(x-5,75,-35,0,blue,'T')
        p.g.globalAlpha=.35+.65*s(pi*t)
        p.path([[x,83],[x+L,83]],green,3);p.text('讀值等於張力',150,117,green);p.g.globalAlpha=1
      }
      return
    }
    if(v==='pair'){
      const q=phase(t,.06,.76), Y=62+10*q, upper=19+7*q, lower=24+14*q
      p.path([[107,15],[187,15]],grey,3);coil(p,162,15,upper,true)
      p.wheel(147,Y,15,0);p.path([[132,15],...rope(p,147,Y,15,false),[162,15+upper]],ink,1.5)
      coil(p,147,Y+16,lower,true);p.box(137,Y+16+lower,20,13)
      p.arrow(178,34,0,16,red,'T');p.arrow(168,Y+13,0,32,blue,'2T')
      return
    }
    const L=56+25*c(2*t*tau)
    p.path([[124,21],[176,21]],grey,3);p.dash(99,92,201,92);coil(p,150,21,L,true);p.box(138,L+21,24,17,'#efadbc')
  }
  scenes.pendulum=(p,t,v)=>{
    const impact=v==='impact', strike=v==='strike', moving=impact||strike
    const angle=impact?.85*s(phase(t,.28,1)*pi/2):strike?-.85*c(phase(t,0,.52)*pi/2):-.85*c(t*tau)
    const x=150+75*s(angle), y=23+75*c(angle)
    p.path([[115,22],[185,22]],grey,3);p.dash(150,24,150,104);p.path([[150,23],[x,y]],ink);p.dot(x,y,7,blue,ink)
    if(moving){
      p.path([[58,114],[243,114]],grey)
      if(impact&&t<.29)p.dot(74+71*phase(t,0,.29),99,6,gold,ink)
      if(strike)p.box(158+50*phase(t,.52,1),94,15,19)
      return
    }
    const u=(1-c(angle))/(1-c(.85)), k=1-u
    p.text('位能',96,118,red,11);p.text('動能',96,132,blue,11)
    p.path([[113,118],[113+75*u,118]],red,5);p.path([[113,132],[113+75*k,132]],blue,5)
  }
  scenes.coupled=(p,t,v)=>{
    const flat=v==='flat', axle=v==='axle', H=flat?0:52, R=slope(p,34,113,166,H)
    const q=lerp(.14,.78,t), [x,y]=R.object(q)
    p.wheel(210,100-H,axle?15:9,t*6)
    if(axle)p.wheel(210,100-H,6,t*6,0,'#91c0da')
    const Y=lerp(91,123,t)
    p.path([[x+8,y-14],[207,90-H],[219,98-H],[220,Y]],ink,1.45)
    if(v==='bends')p.dash(127,114,127,83)
    if(axle)p.arrow(231,87,0,35,blue,'F');else p.box(213,Y,14,13,sky)
  }
  scenes.dive=(p,t)=>{
    const bend=t<.27?14*s(pi*t/.27):0, q=phase(t,.27,1), x=160+55*q, y=51+bend-142*q+204*q*q
    p.box(69,81,32,49,'#e1ebef');p.path([[82,60],[120,60+bend/4],[160,60+bend]],blue,4)
    p.path([[106,129],[241,129]],blue,2);p.dot(x,y-10,5,ink);p.path([[x,y-5],[x,y+9],[x+6,y+13]],ink,2.7)
  }
  scenes.escalators=(p,t)=>{
    p.path([[28,115],[49,115],[119,53],[181,53],[252,115],[274,115]],grey,4)
    p.dot(lerp(49,119,t),lerp(104,42,t),8,blue);p.dot(lerp(181,252,t),lerp(42,104,t),8,gold)
    p.text('位能增加',68,26,blue);p.text('位能減少',223,26,red)
  }
  scenes.valley=(p,t)=>{
    const track=q=>q<.5?37+68*s(pi*q):105-37*s(pi*(q-.5))
    const pts=Array.from({length:61},(_,i)=>[29+i*4.02,track(i/60)])
    p.path([...pts,[270,127],[29,127]],grey,1.5,'#e2ecf2')
    const x=29+241*t,y=track(t);p.dot(x,y-6,6,blue,ink)
    p.text('A',28,21);p.text('B',150,121);p.text('C',269,53)
  }
  scenes.jump=(p,t)=>{
    const arc=q=>4*q*(1-q)
    p.path([[48,115],[253,115]],grey,2)
    p.dot(109,108-72*arc(t),7,blue);p.dot(198,110-72*.1/2.5*arc(clamp(t*5)),4,gold)
    p.text('袋鼠',109,132);p.text('跳蚤',198,132)
  }
  function beam(p,x,y,left,right,a) {
    const at=q=>[x+q*c(a),y+q*s(a)]
    p.path([[x-12,y+24],[x,y],[x+12,y+24]],grey,1.2,'#b7c4cd')
    p.path([at(-left),at(right)],ink,4);p.dot(x,y,3.5,blue)
    return at
  }
  function load(p,x,y,color=gold){
    p.path([[x,y],[x,y+12]],ink,1.3);p.box(x-8,y+12,16,12,color)
  }
  scenes.rest=(p,t,v)=>{
    const strength=18+10*s(pi*t)
    if(v==='board'){
      beam(p,150,76,82,82,0);p.box(73,60,16,15);p.box(211,60,16,15)
      p.arrow(80,82,0,strength,red);p.arrow(220,82,0,strength,red);p.arrow(154,69,0,-2*strength,blue)
      p.text('合力與合力矩皆為 0',150,135,green,13);return
    }
    p.dot(143,36,10,'#f4c49c',ink);p.path([[143,46],[143,80],[131,119],[143,80],[157,119]],ink,3)
    p.path([[143,55],[163,65],[163,77]],ink,3);p.box(152,78,22,20)
    p.arrow(180,84,0,-strength,blue,'F');p.arrow(180,89,0,strength,red,'W');p.text('位移 = 0',150,133,green,15)
  }
  scenes.lever=(p,t,v)=>{
    if(v==='carry'){
      const x=lerp(63,236,t)
      p.path([[47,75],[254,75]],ink,4);p.box(x-9,56,18,18)
      p.arrow(55,81,0,-10-36*(1-t),blue,'');p.arrow(245,81,0,-10-36*t,blue,'');p.arrow(x,81,0,33,red,'W')
      return
    }
    if(v==='sum'){
      for(let i=0;i<2;i++){
        const selected=i===(t<.5?0:1), x=133+142*i
        const at=beam(p,x,76,112,12,selected?(i===0?.15:-.12):0)
        const [l,L]=at(-102),[m,M]=at(-51)
        p.arrow(l,L+ (i===0?23:-23),0,i===0?-23:23,i===0?blue:red)
        p.arrow(m,M+21,0,-21,blue)
        p.text(i===0?'同向相加':'反向相減',x-50,121,selected?green:ink,13)
      }
      return
    }
    if(v==='three'){
      const at=beam(p,208,75,165,58,0), cue=.35+.65*s(pi*t)
      p.g.globalAlpha=cue
      for(const [d,strength,label] of [[-149,17,'Fₐ'],[-50,19,'Fᵦ'],[50,37,'F꜀']]){
        const [x,y]=at(d);p.arrow(x,y-strength-3,0,strength,red,label)
      }
      p.g.globalAlpha=1;p.text('合力矩 = 0',157,128,green)
      return
    }
    const stable=['balance','spring'].includes(v)
    const a=stable?0:v==='ant'?.19*phase(t,.63,1):lerp(.13,-.17,t)
    const at=beam(p,137,75,92,117,a), [rx,ry]=at(105)
    if(v==='ant'){
      const [x,y]=at(lerp(3,98,t)),[px,py]=at(-63)
      p.dot(px,py-8,7,gold,ink);p.dot(x,y-6,5,ink);p.arrow(x,y-4,0,22,red);p.dash(137,101,x,101,green);return
    }
    const [lx,ly]=at(-49)
    if(v==='nail'){p.path([[lx,ly-10],[lx,ly+25]],ink,2);p.path([[lx-8,ly-10],[lx+8,ly-10]],grey,3)}
    else if(v==='crow')p.dot(lx-7,ly-11,14,gold,ink)
    else load(p,lx,ly)
    const pushDown=['nail','crow'].includes(v)
    p.arrow(rx,ry+(pushDown?-22:6),0,pushDown?37:-34,blue,'F')
    p.arrow(lx-13,ly+13,0,23,red,'W')
    if(stable){p.dash(lx,76,lx,47);p.dash(rx,76,rx,47);p.path([[lx,47],[rx,47]],green,1);p.text('合力矩 = 0',150,126,green)}
    if(v==='spring'){p.wheel(255,37,9,0);coil(p,254,45,27,true)}
    if(v==='balance'||v==='spring'){
      p.g.globalAlpha=.25+.75*s(pi*t);p.dot(lx,ly,5,red);p.dot(rx,ry,5,blue);p.g.globalAlpha=1
    }
  }
  scenes.torque=(p,t,v)=>{
    if(v==='arms'||v==='compare'){
      const ds=v==='arms'?[.85,.63,0,.13]:[.72,.56,.5], ws=v==='arms'?[1,1,1,1]:[1,.8,1.3]
      const span=290/ds.length, current=Math.min(ds.length-1,Math.floor(ds.length*t))
      ds.forEach((d,i)=>{
        const x=7+span*i,y=77, selected=i===current
        const at=beam(p,x+13,y,8,span-20,selected?.20*d:0)
        const [X,Y]=at(d*(span-22));p.arrow(X,Y-35*ws[i],0,35*ws[i],selected?blue:grey,'F')
        p.dash(x+13,111,X,111,selected?red:grey)
      });p.text('力矩 = 力 × 力臂',150,132,green,14);return
    }
    const at=beam(p,76,96,35,159,0),[x,y]=at(138)
    const theta=v==='distance'?pi/2:lerp(pi/6,pi/2,t), u=[c(theta),-s(theta)]
    const m=(76-x)*u[0]+(96-y)*u[1], foot=[x+m*u[0],y+m*u[1]]
    p.arrow(x,y,41*u[0],41*u[1],blue,'F')
    const reveal=v==='distance'?phase(t,.15,.69):1
    p.dash(x-137*u[0],y-137*u[1],x+52*u[0],y+52*u[1])
    p.path([[76,96],[lerp(76,foot[0],reveal),lerp(96,foot[1],reveal)]],red,2.3)
    if(reveal>.65)p.text('支點至作用線的垂距',153,128,red,14)
  }
  scenes.levers=(p,t)=>{
    const settings=[
      ['省力',15,9,74,18,67,-1],
      ['省時',80,67,9,-62,-23,-1],
      ['改方向',48,40,41,31,-30,1],
    ]
    settings.forEach(([label,x,left,right,weight,effort,dir],i)=>p.at(i*98,0,0,()=>{
      const at=beam(p,x,75,left,right,dir*.21*(t-.5))
      const [a,b]=at(weight), [X,Y]=at(effort)
      p.box(a-5,b+7,10,12);p.arrow(X,Y-6,0,-dir*22,blue)
      p.text(label,48,127,green,14)
    }))
  }
  scenes.tool=(p,t,v)=>{
    const q=s(pi*t)
    if(v==='pliers'||v==='clip'){
      const x=130,y=78,a=lerp(.30,.045,q)
      for(const dir of [-1,1])p.at(x,y,dir*a,()=>{
        p.path([[-56,0],[105,0]],ink,6);p.path([[24,0],[105,0]],gold,7)
      })
      p.dot(x,y,4,blue);p.arrow(220,27,0,26,red);p.arrow(220,124,0,-26,red);p.text('支點',130,130,green);return
    }
    if(v==='cart'){
      p.at(67,108,-.22*q,()=>{p.path([[8,-11],[146,-11],[181,-24]],ink,4);p.box(27,-44,61,32)})
      p.wheel(67,108,14,0);p.arrow(225,88,0,-38,blue,'F');p.text('抗力點在中間',143,19,green);return
    }
    if(v==='cap'){
      p.box(106,79,40,58,'#aed28a')
      p.at(129,78,-.45*q,()=>{p.path([[-20,0],[77,0]],ink,5);p.box(-21,-8,25,8)})
      p.dot(129,78,4,red);p.arrow(204,76,0,-32,blue,'F');return
    }
    const a=-.19-.38*q, x=77+143*c(a),y=115+143*s(a)
    p.path([[77,115],[x,y]],ink,4);p.dot(77,115,5,blue);p.path([[x,y],[x,y+32]],grey);p.dot(x,y+36,5,gold);p.arrow(122,95,0,-29,blue,'F');p.text('施力點在中間',149,22,green)
  }
  function axle(p,x,t,inner=false){
    const y=45,r=28,a=11,theta=5*t, effort=inner?a:r, resistance=inner?r:a
    p.wheel(x,y,r,theta);p.wheel(x,y,a,theta,0,'#8fc4e2')
    const d=28*t, Y=116-d*resistance/r, E=79+d*effort/r
    p.path([[x-resistance,y],[x-resistance,Y]],ink,1.4);p.box(x-resistance-7,Y,14,12)
    p.path([[x+effort,y],[x+effort,E]],ink,1.4);p.arrow(x+effort+9,E-18,0,20,blue,'F')
  }
  scenes.axle=(p,t,v)=>{
    if(v==='compare'){axle(p,82,t);axle(p,215,t,true);p.text('輪上施力',81,137,green);p.text('軸上施力',214,137,green)}
    else {axle(p,150,t,v==='inner');p.text(v==='inner'?'施力在軸':'施力在輪',151,138,green,13)}
  }
  function sheave(p,x,y,r,a) {
    p.wheel(x,y,r,a)
  }
  function rope(p,x,y,r,top){
    const pts=Array.from({length:13},(_,i)=>[x-r*c(pi*i/12),y+(top?-1:1)*r*s(pi*i/12)])
    return pts
  }
  function pulley(p,x,t,v){
    p.at(x,0,0,()=>{
      const R=12,lift=22*t,Y=91-lift, a=t*4
      p.path([[-36,13],[36,13]],grey,3)
      if(v==='fixed'||v==='angle'){
        const E=76+lift,V=90-lift, endX=v==='angle'?30:R
        sheave(p,0,38,R,a);p.path([[0,13],[0,25]],grey)
        p.path([[-R,V],...rope(p,0,38,R,true),[endX,E]],ink,1.7);p.box(-R-7,V,14,12);p.arrow(endX+9,E-14,v==='angle'?8:0,24,blue,'F')
      }else if(v==='moving'||v==='movingAngle'){
        const angled=v==='movingAngle'
        const E=72-2*lift
        sheave(p,0,Y,R,-a)
        p.path([[angled?-31:-R,13],...rope(p,0,Y,R,false),[angled?34:R,E]],ink,1.7)
        load(p,0,Y+R-7);p.arrow(angled?31:R+9,E+8,angled?11:0,-18,blue,'F')
      }else if(v==='combo'){
        const E=60+2*lift
        sheave(p,-7,Y,R,-a);sheave(p,17,35,R,a)
        p.path([[-19,13],...rope(p,-7,Y,R,false),...rope(p,17,35,R,true),[29,E]],ink,1.7)
        load(p,-7,Y+R-7);p.arrow(36,E-9,0,18,blue,'F')
      }else{
        const h=14*t, lower=86-h
        for(const xx of [-18,18]){sheave(p,xx,37,9,a);sheave(p,xx,lower,9,-a)}
        p.path([[-27,13],...rope(p,-18,lower,9,false),...rope(p,0,37,9,true),...rope(p,18,lower,9,false),[27,39],[35,39],[35,58+4*h]],ink,1.6)
        p.path([[-19,lower+4],[19,lower+4]],ink,2);load(p,0,lower+4)
      }
      const name=v==='block'?'多段支撐':v==='moving'||v==='combo'?'2 段支撐':v==='movingAngle'?'斜向支撐':'定滑輪'
      p.text(name,0,137,green,12)
    })
  }
  scenes.pulley=(p,t,v)=>pulley(p,150,t,v)
  scenes.pulleys=(p,t,v)=>{
    const types=v==='four'?['fixed','angle','movingAngle','moving']:v==='two'?['fixed','moving']:['fixed','moving','combo']
    types.forEach((type,i)=>pulley(p,300*(i+.5)/types.length,t,type))
  }
  scenes.gears=(p,t)=>{
    const theta=t*tau
    p.wheel(42,66,16,theta,10);p.wheel(84,66,22,-theta*10/14,14, '#d7dfe6')
    p.wheel(183,66,16,theta,10);p.wheel(244,66,22,theta*10/14,14,'#d7dfe6')
    p.path([[183,47],[244,41]],ink,1.5);p.path([[183,85],[244,91]],ink,1.5)
    p.text('嚙合：反向',65,119,green,14);p.text('鏈條：同向',217,119,green,14)
  }
  scenes.screw=(p,t,v)=>{
    if(v==='jack'){
      const turns=2*t,Y=92-25*t
      p.box(121,108,57,20,'#afbfca');p.box(142,Y,15,109-Y,sky)
      p.wheel(149,Y,14,-turns*tau);p.path([[149,Y],[149+53*c(turns*tau),Y+9*s(turns*tau)]],ink,4)
      p.arrow(178,91,0,-30,blue);p.text(turns.toFixed(1)+' 圈',149,23,green);return
    }
    const points=Array.from({length:121},(_,i)=>[150+34*c(i*tau/36),123-i*.79])
    p.box(118,24,64,100,'#e5edf0');p.path(points,grey,2)
    const i=Math.min(120,Math.floor(120*t));p.path(points.slice(0,i+1),blue,3);p.dot(...points[i],4,blue)
    p.text('每圈上升一個螺距',150,139,green,13)
  }
  scenes.balance=(p,t,v)=>{
    if(v==='slopes'){
      const L=slope(p,34,121,111,71),R=slope(p,274,121,-129,71)
      const [x,y]=L.object(.57),[X,Y]=R.object(.57)
      p.wheel(145,40,10,0);p.path([[x+8,y-12],[139,31],[152,31],[X-9,Y-10]],ink,1.6)
      const a=23+9*s(pi*t)
      p.arrow(x-6,y-8,-.85*a,.53*a,red);p.arrow(X+6,Y-8,.88*a,.48*a,red);p.text('兩側下滑分力相等',150,135,green,13);return
    }
    const stage=Math.min(2,Math.floor(t*3)), mobile=v==='mobile'
    const a=mobile?0:stage===1?-.18:0
    p.path([[150,13],[150,43]],grey,2)
    const at=beam(p,150,43,86,86,a)
    const colors=['#de7864','#e4e7eb','#758897','#eab34c']
    ;[-70,-27,27,70].forEach((d,i)=>{
      const [x,y]=at(d)
      if(mobile&&i%2===0){
        p.path([[x,y],[x,y+21]],ink,1.4)
        const ends=beam(p,x,y+21,17,17,0)
        for(const d of [-14,14])load(p,...ends(d),colors[i])
      }else if(stage||mobile)load(p,x,y,colors[stage===2?3-i:i])
    })
    if(mobile){p.g.globalAlpha=.30+.70*s(pi*t);p.dot(150,43,6,red);p.g.globalAlpha=1}
    p.text(mobile?'分層觀察力矩平衡':['空衣架','力矩不平衡','交換位置後達平衡'][stage],150,133,green)
  }
  scenes.step=(p,t)=>{
    const a=lerp(-.91,0,t), x=167+34*s(a),y=102-34*c(a)
    p.path([[39,115],[167,115],[167,102],[264,102]],grey,3)
    p.wheel(x,y,34,-a,0,'#f6d895');p.dot(167,102,3.4,red);p.arrow(x,y,54,0,blue,'F');p.arrow(x,y,0,29,red,'W')
  }
  scenes.spin=(p,t,v)=>{
    if(v==='runner'){
      const x=lerp(59,243,t), swing=13*s(3*tau*t)
      p.path([[35,114],[272,114]],grey)
      p.dot(x+3,57,8,gold,ink);p.path([[x+3,66],[x-5,87],[x+swing,110],[x-5,87],[x-14-swing,110]],ink,3)
      p.path([[x,70],[x+14-swing,80],[x+22-swing,72]],ink,3);p.arrow(x,38,27,0,blue,'v');return
    }
    if(v==='bowling'){
      const x=lerp(61,239,t),a=(x-61)/22
      p.path([[38,112],[270,112]],grey);p.wheel(x,89,22,a,0,'#27343d')
      p.dot(x+13*c(a),89+13*s(a),2.8,'#f8fbfc');return
    }
    if(v==='faucet'){
      p.path([[125,55],[125,98],[186,98],[186,111]],grey,13)
      p.wheel(125,47,20,t*tau);p.path([[186,112],[186,137]],blue,1+7*t);return
    }
    const a=t*tau
    p.dot(150,72,42,'#bfe1d6',ink)
    p.g.beginPath();p.g.ellipse(150,72,3+34*Math.abs(c(a)),41,-.19,0,tau);p.g.lineWidth=2;p.g.strokeStyle=green;p.g.stroke()
    p.path([[133,22],[166,123]],ink,2);p.text('固定轉軸',151,136,green)
  }
  scenes.machine=(p,t)=>{
    p.box(112,40,75,69,'#dfe9ef');p.text('機械',149,74,ink,19)
    const y=114-24*t,x=196+89*t
    p.path([[113,87],[78,87],[78,y]],ink,2);p.box(64,y,28,14)
    p.path([[187,64],[x,64]],ink,2);p.arrow(x-23,54,25,0,blue,'F');p.arrow(55,117,0,-26,red,'W')
  }
  scenes.systems=(p,t)=>{
    slope(p,7,113,62,42).object(t)
    pulley(p,110,t,'moving')
    beam(p,185,80,29,31,.26*(t-.5))
    p.wheel(258,76,22,t*6);p.wheel(258,76,8,t*6,0,'#8dbedb')
    ;['斜面','滑輪','槓桿','輪軸'].forEach((label,i)=>p.text(label,38+i*73,23,green,13))
  }
  scenes.buoyancy=(p,t)=>{
    p.box(150,83,56,48,'#d3eef7');p.wheel(158,35,11,0);p.wheel(129,70,9,0)
    p.path([[120,22],...rope(p,129,70,9,false),...rope(p,158,35,11,true),[169,102]],ink,1.6)
    load(p,129,75);p.box(160,101,18,17)
    const opacity=.35+.65*s(pi*t)
    p.g.globalAlpha=opacity;p.arrow(183,112,0,-27,blue,'浮力');p.arrow(168,108,0,23,red,'W');p.g.globalAlpha=1
  }
  scenes.monkey=(p,t)=>{
    const y=107-44*t*t
    p.path([[116,13],[185,13]],grey,3);p.wheel(151,35,14,t*2)
    p.path([[137,129],...rope(p,151,35,14,true),[165,y+9]],ink,1.7)
    p.box(165,y-7,18,26,sky);p.dot(122,y-6,5,gold,ink)
    p.path([[123,y],[122,y+11],[129,y+19],[137,y+10],[123,y+4],[137,y-3]],ink,2.5)
    p.arrow(108,y+3,0,-23,blue);p.arrow(194,y+3,0,-23,blue)
  }

  function overlay(g,w,h,model,v,t){
    const p=pen(g)
    if(model==='table'){
      const n=v==='energy2'?4:v==='lever'?4:v==='power'?4:5
      const col=v==='energy2'||v==='lever', step=Math.min(n-1,Math.floor(n*t))
      const x=col?w*step/n:0,y=col?0:h*step/n,W=col?w/n:w,H=col?h:h/n
      g.fillStyle='rgba(255,205,35,.26)';g.fillRect(x,y,W,H)
      g.lineWidth=Math.max(1,Math.min(w,h)*.018);g.strokeStyle=blue;g.strokeRect(x+1,y+1,W-2,H-2)
      return
    }
    const radius=Math.max(2,Math.min(w,h)*.047)
    const point=(x,y)=>p.dot(x*w,y*h,radius,'#fff7b2',blue)
    if(v==='panels'){
      const lines=[[62/916,190/916,171/190,44/190],[291/916,419/916,117/190,43/190],[530/916,610/916,93/190,171/190],[757/916,882/916,94/190,94/190]]
      for(const [a,b,y0,y1] of lines)point(lerp(a,b,t),lerp(y0,y1,t))
    }else if(v==='area'){
      const start=70/314, end=263/314, split=146/314, baseline=164/239
      const x=lerp(start,end,t), low=103/239, high=41/239
      g.fillStyle='rgba(255,190,47,.32)'
      g.fillRect(start*w,low*h,Math.max(0,Math.min(x,split)-start)*w,(baseline-low)*h)
      if(x>split)g.fillRect(split*w,high*h,(x-split)*w,(baseline-high)*h)
      point(x,x<split?low:high)
    }else{
      const curve=[[59,210],[86,207],[110,197],[139,180],[161,159],[184,134],[204,104],[224,72],[242,31]]
      const i=Math.min(curve.length-2,Math.floor(t*(curve.length-1))), q=t*(curve.length-1)-i
      point(lerp(curve[i][0],curve[i+1][0],q)/294,lerp(curve[i][1],curve[i+1][1],q)/297)
    }
  }

  const portrait = new Set(['fall','lift','orbit','pendulum','rest','step','spin','pulley','screw','monkey','buoyancy','spring','axle'])
  window.HandoutMotion={
    models:new Set([...Object.keys(scenes),'table','graph']),
    draw(g,w,h,model,variant,t){
      g.clearRect(0,0,w,h)
      if(model==='table'||model==='graph'){overlay(g,w,h,model,variant,t);return}
      g.fillStyle='#fff';g.fillRect(0,0,w,h)
      const narrow=w/h<1.25&&portrait.has(model)&&!['compare','equal','bowling','runner','stretch','scale','board'].includes(variant)
      const z=Math.min(w/(narrow?162:300),h/145)
      g.save();g.translate((w-300*z)/2,(h-145*z)/2);g.scale(z,z)
      scenes[model](pen(g),t,variant)
      g.restore()
    }
  }
})()
