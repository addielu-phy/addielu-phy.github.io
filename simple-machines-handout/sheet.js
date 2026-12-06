"use strict";

(() => {
  const teacher=new URLSearchParams(location.search).get("view")==="teacher";
  const at=(id)=>document.getElementById(id);
  const el=(tag,cls,html)=>{
    const e=document.createElement(tag);
    if(cls)e.className=cls;
    if(html)e.innerHTML=html;
    return e;
  };
  const wrap=(tag,text)=>"<"+tag+">"+text+"</"+tag+">";
  const escape=(s)=>s.replace(/[&<>"']/g,(v)=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[v]));
  const upright=new Set(["sin","cos","kgw","gw","cm","rad","rpm","kg","m","s","g","J","N","in","out","load","water","pull","up"]);
  const subUnits={ "²":"2", "³":"3" };

  function mathParts(s) {
    const token=/√\(([^()]+)\)|\{([^{}]+)\}\/\{([^{}]+)\}|([0-9]+(?:\.[0-9]+)?)|([A-Za-zΑ-ω∥]+)(?:_([A-Za-z0-9Α-ω∥]+))?|(\s+)|([²³])|(.)/gu;
    const out=[];
    for(const m of s.matchAll(token)){
      const [,root,top,bottom,n,name,sub,space,power,op]=m;
      if(root){out.push(wrap("msqrt",wrap("mrow",mathParts(root))));continue;}
      if(top){out.push(wrap("mfrac",wrap("mrow",mathParts(top))+wrap("mrow",mathParts(bottom))));continue;}
      if(space){
        if(out.length&&(/[A-Za-zΑ-ω0-9²³]/u.test(s[m.index-1]??"")&&/[A-Za-zΑ-ω0-9²³]/u.test(s[m.index+space.length]??"")))
          out.push('<mspace width="0.16em"/>');
        continue;
      }
      if(n){out.push(wrap("mn",n));continue;}
      if(name){
        const unit=upright.has(name)&&(!(name==="m"||name==="g"||name==="s"||name==="N")||/\d\s+$|\//u.test(s.slice(0,m.index))||/^[²³/]/u.test(s.slice(m.index+name.length))&&s.includes("/"));
        const names=name==="ΔU"?["Δ","U"]:name.length>1&&!unit&&name!=="OA"&&name!=="OB"?[...name]:[name];
        const letter=names.map((v)=>unit?'<mi mathvariant="normal">'+escape(v)+'</mi>':wrap("mi",escape(v))).join("");
        if(sub){out.push(wrap("msub",(names.length>1?wrap("mrow",letter):letter)+(/^[0-9]+$/.test(sub)?wrap("mn",sub):'<mi mathvariant="normal">'+escape(sub)+'</mi>')));}
        else out.push(...(names.length>1?names.map((v)=>wrap("mi",escape(v))):[letter]));
        continue;
      }
      if(power&&out.length){out.push(wrap("msup",out.pop()+wrap("mn",subUnits[power])));continue;}
      out.push(wrap("mo",escape(op??power)));
    }
    return out.join("");
  }
  function math(text,block=false) {
    return '<math'+(block?' display="block"':'')+'>'+mathParts(text)+'</math>';
  }
  const render=(s)=>s.split(/\[\[([\s\S]*?)\]\]/g).map((v,i)=>i%2?math(v):escape(v)).join("");

  let active=null;
  const canvasDraws=new WeakMap();
  const viewport=new IntersectionObserver((entries)=>{
    for(const entry of entries){
      if(entry.isIntersecting)canvasDraws.get(entry.target)?.();
      else if(active?.canvas===entry.target)active.stop();
    }
  },{rootMargin:"160px"});
  const reduced=matchMedia("(prefers-reduced-motion: reduce)");

  function diagram(spec,{show=true,parameters=true,final=false}={}){
    const model=Lab.models[spec.kind], base={...model.defaults,...spec.p};
    let config=Lab.sanitize({...base}), t=final?1:0, frame=0, playing=false, last=0;
    const f=el("figure");
    const canvas=el("canvas","sim-stage");
    canvas.width=1040; canvas.height=500;
    canvas.setAttribute("role","img");
    canvas.setAttribute("aria-label",spec.observe||"機械互動示意圖，搭配進度控制與圖說閱讀");
    canvas.textContent=spec.observe||"機械互動示意圖";
    const controls=el("div","controls"), play=el("button",null,"播放"), reset=el("button",null,"重設");
    play.type=reset.type="button";
    const scrub=el("label","scrub","進度");
    const range=el("input");range.type="range";range.min="0";range.max="1000";range.step="5";range.value=Math.round(t*1000);
    range.setAttribute("aria-label","模擬進度");
    scrub.append(range);controls.append(play,reset,scrub);
    const sliderUi=[];
    const metadata=(item)=>item.unit||(item.key==="distance"||["input","load"].includes(item.key)&&spec.kind==="lever"?config.length:["weight","effort","device","fr"].includes(item.key)?config.unit:"")||"";
    const box=el("fieldset");
    box.append(el("legend","sr-only","模擬參數"));
    const visibleSliders=model.sliders.filter((s)=>
      (!spec.controls||spec.controls.includes(s.key))&&
      (s.key!=="fluid"||config.density)&&
      (s.key!=="angle"||["fixed","angled"].includes(config.mode))&&
      (s.key!=="device"||config.mode!=="angled")&&
      (s.key!=="down"||!config.rope));
    for(const item of parameters?visibleSliders:[]){
      const label=el("label",null,escape(item.label));
      const input=el("input"), value=el("output");
      input.type="range";input.min=String(Math.min(item.min,base[item.key])); input.max=String(Math.max(item.max,base[item.key]));
      input.step=String(item.step);input.value=String(base[item.key]);input.setAttribute("aria-label",item.label);
      input.addEventListener("input",()=>{
        stop();
        const previousLength=config.length;
        config[item.key]=Number(input.value);
        if(item.key==="length"&&spec.kind==="ramp")config.achieved=(config.achieved??previousLength)*config.length/previousLength;
        if(config.mode==="angled"&&item.key==="angle")config.leftAngle=config.angle;
        Lab.sanitize(config,item.key);sync();draw();
      });
      sliderUi.push([item,input,value]);label.append(input,value);box.append(label);
    }
    if(sliderUi.length)controls.append(box);
    const readout=el("div","readout");
    const caption=el("figcaption",null,spec.observe?render(spec.observe):"拖曳進度或播放，觀察輸入端與負載的變化。");
    f.append(canvas,controls,readout,caption);
    const self={canvas,stop};

    function sync(){
      for(const [item,input,value] of sliderUi){
        input.value=String(config[item.key]);
        value.textContent=Lab.num(config[item.key])+(metadata(item)?" "+metadata(item):"");
      }
    }
    function draw(){
      const values=Lab.render(canvas,spec.kind,config,t,show);
      readout.hidden=!show||!values.length;
      if(!readout.hidden){
        readout.replaceChildren(...values.map(([label,value,unit])=>el("span",null,
          escape(label)+" "+(unit?math(value+" "+unit):escape(value)))));
      }
    }
    function stop(){
      if(frame)cancelAnimationFrame(frame);
      playing=false;frame=0;last=0;play.textContent="播放";
      if(active===self)active=null;
    }
    function tick(now){
      if(last)t=Math.min(1,t+(now-last)/(reduced.matches?9500:5600));
      last=now;
      range.value=String(Math.round(t*1000));draw();
      if(t>=1)stop();
      else if(playing)frame=requestAnimationFrame(tick);
    }
    play.addEventListener("click",()=>{
      if(playing){stop();return;}
      active?.stop();active=self;
      if(t>=1){t=0;range.value="0";draw();}
      playing=true;play.textContent="暫停";frame=requestAnimationFrame(tick);
    });
    reset.addEventListener("click",()=>{
      stop();config=Lab.sanitize({...base});t=0;range.value="0";sync();draw();
    });
    range.addEventListener("input",()=>{stop();t=Number(range.value)/1000;draw();});
    sync();canvasDraws.set(canvas,draw);viewport.observe(canvas);
    if(final)draw();
    return f;
  }

  function figures(specs,opts){
    const container=el("div",specs.length>1?"figure-grid":"single-figure");
    for(const spec of specs)container.append(diagram(spec,opts));
    return container;
  }
  function question(q){
    const article=el("article","question"+(q.example?" example":""));
    article.id=q.id;
    article.append(el(q.example?"h3":"h4",null,escape(q.title)+(q.page?'<span class="origin">'+escape(q.page)+'</span>':"")),el("p",null,render(q.stem)));
    if(q.parts?.length){
      const list=el("ol","subparts");
      for(const part of q.parts)list.append(el("li",null,render(part)));
      article.append(list);
    }
    if(q.options?.length){
      const list=el("ol","options");list.type="A";
      for(const option of q.options)list.append(el("li",null,render(option)));
      article.append(list);
    }
    if(q.figures?.length)article.append(figures(q.figures,{show:false,parameters:q.example===true}));
    if(!teacher){article.append(el("span","answer-line"));return article;}
    const button=el("button","solution-toggle","顯示詳解與模擬");
    button.type="button";
    const ans=el("div","solution");
    ans.id=q.id+"-solution";ans.hidden=true;
    button.setAttribute("aria-controls",ans.id);button.setAttribute("aria-expanded","false");
    let populated=false;
    function build(){
      if(populated)return;
      ans.append(el("h4",null,"答案"),el("p",null,render(q.answer)));
      const ol=el("ol");
      for(const step of q.steps)ol.append(el("li",null,render(step)));
      ans.append(ol);
      if(q.note)ans.append(el("p","source-note",render(q.note)));
      if(q.figures?.length)ans.append(figures(q.figures,{show:true,final:true}));
      populated=true;
    }
    button.addEventListener("click",()=>{
      if(ans.hidden)build();
      else if(active&&ans.contains(active.canvas))active.stop();
      ans.hidden=!ans.hidden;button.setAttribute("aria-expanded",String(!ans.hidden));
      button.textContent=ans.hidden?"顯示詳解與模擬":"收合詳解與模擬";
    });
    article.append(button,ans);
    return article;
  }

  function addExample(dest,i) {
    dest.append(question(Material.examples[i]));
    const group=el("div","subgroup");
    group.append(el("h3",null,"類題與變式"));
    if(Material.original[i])group.append(question(Material.original[i]));
    for(const problem of Material.practice[i])group.append(question(problem));
    dest.append(group);
  }
  function addLesson(dest,s,level) {
    const wrapper=el(level===2?"section":"div",level===2?"lesson":"topic");
    wrapper.id=s.id;
    wrapper.append(el("h"+level,null,escape(s.title)));
    for(const para of s.intro??[])wrapper.append(el("p",null,render(para)));
    if(s.formulas?.length)wrapper.append(el("div","formulas",s.formulas.map((v)=>math(v,true)).join("")));
    if(s.figures?.length)wrapper.append(figures(s.figures,{show:true}));
    if(Number.isInteger(s.example))addExample(wrapper,s.example);
    for(const topic of s.topics??[])addLesson(wrapper,topic,3);
    for(const index of s.examples??[])addExample(wrapper,index);
    dest.append(wrapper);
  }

  at(teacher?"teacher-link":"student-link").setAttribute("aria-current","page");
  at("edition-note").textContent=teacher?
    "教師版｜每題先呈現題目，點「顯示詳解與模擬」查看答案與推導。圖中力箭頭長度為示意。":
    "學生版｜拖曳進度或按播放，先觀察，再在空白處寫下推導。圖中力箭頭長度為示意。";
  at("print").addEventListener("click",()=>{
    for(const canvas of document.querySelectorAll("canvas"))if(!canvas.closest("[hidden]"))canvasDraws.get(canvas)?.();
    print();
  });
  for(const link of [at("teacher-link"),at("student-link")])link.addEventListener("click",()=>{
    link.href=(link.id==="teacher-link"?"?view=teacher":"./")+location.hash;
  });

  const dest=at("handout");
  for(const item of Material.sections)addLesson(dest,item,2);
  const review=el("section","lesson");
  review.id="review";review.append(el("h2",null,"四、章末練習"));
  for(const problem of Material.review)review.append(question(problem));
  dest.append(review);
  for(const [title,id] of [["功與能量","work"],["槓桿","lever"],["輪軸","wheel"],["滑輪","pulley"],["齒輪","gear"],["斜面","ramp"],["螺旋","screw"],["章末 24 題","review"]]){
    const link=el("a",null,title);link.href="#"+id;at("contents").append(link);
  }
  if(location.hash)document.getElementById(location.hash.slice(1))?.scrollIntoView();
})();
