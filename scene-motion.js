/* The deck owns navigation. These scenes only draw the current page at a supplied time. */
function buildSceneMotion(slides, drawIce) {
  const ns = 'http://www.w3.org/2000/svg';
  const at = (number) => slides[number - 1];
  const svg = (number) => at(number).querySelector('svg');
  const clip = (value) => Math.max(0, Math.min(1, value));
  const progress = (time, start, end) => clip((time - start) / (end - start));
  const smooth = (p) => p * p * (3 - 2 * p);
  const out = (p) => 1 - (1 - p) ** 3;
  const interval = (time, start, end) => smooth(progress(time, start, end));
  const mix = (a, b, p) => a + (b - a) * p;
  const range = (time, start, end, a, b) => mix(a, b, interval(time, start, end));
  const xy = (x, y) => 'translate(' + x.toFixed(2) + ' ' + y.toFixed(2) + ')';
  const set = (node, attributes) => {
    for (const [key, value] of Object.entries(attributes)) node.setAttribute(key, value);
    return node;
  };
  const make = (parent, name, attributes = {}, content = '') => {
    const node = set(document.createElementNS(ns, name), attributes);
    if (content) node.textContent = content;
    parent.append(node);
    return node;
  };
  const div = (parent, className) => {
    const node = document.createElement('div');
    node.className = className;
    node.setAttribute('aria-hidden', 'true');
    parent.append(node);
    return node;
  };
  const picture = (parent, name) => {
    const image = new Image();
    image.src = 'assets/' + name + '.png';
    image.alt = '';
    parent.append(image);
  };
  const overlay = (number) => make(at(number), 'svg', {
    class:'motion-overlay', viewBox:'0 0 1600 900', 'aria-hidden':'true',
  });
  const wrap = (nodes) => {
    const group = document.createElementNS(ns, 'g');
    nodes[0].before(group);
    group.append(...nodes);
    return group;
  };
  const move = (node, x, y, scale = 1, opacity = 1, rotation = 0) =>
    set(node, {transform:xy(x,y) + ' rotate(' + rotation + ') scale(' + scale + ')', opacity});
  const htmlMove = (node, x, y, scale = 1, opacity = 1, rotation = 0) => {
    node.style.transform = 'translate(' + x + 'px,' + y + 'px) rotate(' + rotation + 'deg) scale(' + scale + ')';
    node.style.opacity = opacity;
  };
  const alpha = (node, value) => { node.style.opacity = value; };
  const fly = (node, x, y, start, end, control, time, scale = 1, opacity = 1) => {
    const p = interval(time, start, end);
    const q = 1 - p;
    move(node, mix(x[0], x[1], p), q*q*y[0] + 2*q*p*control + p*p*y[1], scale, opacity);
  };
  /* A readable document glyph for spatial data movement, independent of brand marks. */
  function paper(parent, color = '#315fd5', title = '', narrow = false) {
    const width = title && !narrow ? 126 : 44;
    const g = make(parent, 'g', {'aria-hidden':'true'});
    make(g,'rect',{x:-width/2,y:-22,width,height:44,rx:8,fill:'#f7fbff',stroke:color,'stroke-width':2});
    const x = -width/2 + 9;
    make(g,'path',{d:'M'+x+' -12h17l7 7v17h-24z M'+(x+16)+' -12v8h8 M'+(x+5)+' 1h13 M'+(x+5)+' 6h10',fill:'none',stroke:color,'stroke-width':1.6,'stroke-linecap':'round','stroke-linejoin':'round'});
    if(title) make(g,'text',{x:x+30,y:7,fill:color,'font-size':19,'font-weight':700},title);
    return g;
  }
  function badge(parent, word, color) {
    const g = make(parent,'g',{'aria-hidden':'true'});
    make(g,'rect',{x:-65,y:-18,width:130,height:36,rx:18,fill:'#f7fbff',stroke:color,'stroke-width':2});
    make(g,'text',{x:0,y:7,fill:color,'font-size':21,'font-weight':680,'text-anchor':'middle'},word);
    return g;
  }
  const scenes = {};
  const duration = {2:3800, 8:3600, 9:2300, 12:1500, 13:3720, 14:2470, 17:3400};
  const loops = new Set([2,6,8,15,17]);

  {
    const slide = at(2);
    const sharedCover = div(slide,'motion-shared-cover');
    sharedCover.append(...[...at(1).children].map(node => node.cloneNode(true)));
    const originalCover = slide.querySelector('.ice-cover');
    const heading = slide.querySelector('.ice-intro');
    const narrative = [...slide.querySelectorAll('.scene-top,.ice-process,.ice-bottom')];
    const positions = [...slide.querySelectorAll('.ice-labels .il')];
    const cards = [['article','pm-handbook-cover'],['vault','personal-os-graph']].map(([role, name]) => {
      const card = div(slide,'motion-evidence '+role);
      picture(card,name);
      return card;
    });
    const chat = slide.querySelector('.ice-agent');
    chat.classList.add('with-handoff');
    const handoff = div(chat,'motion-evidence handoff');
    picture(handoff,'chatgpt-request');
    scenes[2] = (time, previous, final) => {
      const fromCover = previous === 1;
      const retreat = out(progress(time,0,1920));
      const reveal = interval(time,180,3180);
      const origin = fromCover ? [0,0,1] : [1025,90,.28];
      htmlMove(sharedCover,mix(origin[0],1072,retreat),mix(origin[1],144,retreat),
        mix(origin[2],310/1600,retreat),1,-retreat);
      alpha(originalCover,0);
      alpha(heading,fromCover ? interval(time,360,630) : 1);
      narrative.forEach(el=>alpha(el,fromCover ? interval(time,475,770) : 1));
      drawIce(2,final ? 0 : time,{
        water:mix(598,350,reveal), iceOffset:range(time,180,3100,-7,0),
        x:mix(1280,990,reveal),distance:mix(585,1060,reveal),
        angle:mix(.08,.70,reveal),tilt:mix(.09,0,reveal),
      });
      positions.forEach((label,index) => {
        const step = interval(time,780 + index*155,1990 + index*190);
        label.style.translate = (1-step)*90 + 'px ' + (1-step)*155 + 'px';
        alpha(label,step);
      });
      cards.forEach((card,index) => {
        const step = interval(time,1440 + index*230,3000 + index*390);
        htmlMove(card,(1-step)*70,(1-step)*180,mix(.55,1,step),step*.94,4*(1-step));
      });
      alpha(handoff,interval(time,840,1710));
    };
  }

  {
    const view = svg(6);
    const nodes = [...view.children];
    const arcs = [nodes[5],nodes[6]];
    const arcLengths = arcs.map(path => path.getTotalLength());
    [nodes[7],nodes[8]].forEach(node => node.remove());
    const file = nodes[15];
    const status = nodes[19];
    const toolHalo = nodes[2];
    const signals = make(view,'g',{'aria-hidden':'true'});
    const request = badge(signals,'执行请求','#315fd5');
    const result = badge(signals,'执行结果','#287899');
    const work = paper(signals,'#315fd5');
    const scan = make(signals,'path',{stroke:'#42a2e8','stroke-width':3,'stroke-linecap':'round'});
    const activeState = make(signals,'text',{x:602,y:292,'text-anchor':'middle',fill:'#315fd5','font-size':23,'font-weight':650});
    const along = (token,index,p,visible) => {
      const point = arcs[index].getPointAtLength(arcLengths[index]*p);
      move(token,point.x,point.y,1,visible);
    };
    scenes[6] = (time, previous, final) => {
      const t = final ? 4900 : time%5350;
      const sending = !final && t<1220;
      const reading = !final && t>=1220 && t<2230;
      const writing = !final && t>=2230 && t<3220;
      const feedback = !final && t>=3220 && t<4630;
      const complete = t>=3000;
      along(request,0,progress(t,110,1150),sending ? Math.min(progress(t,0,120),1-progress(t,1070,1220)) : 0);
      along(result,1,progress(t,3220,4470),feedback ? 1-progress(t,4450,4630) : 0);
      const transfer = reading ? interval(t,1220,1990) : interval(t,2230,2840);
      move(work,mix(reading?1130:1040,reading?1040:1130,transfer),275,.84,reading||writing ? 1 : 0);
      const scanY = range(t,1420,2230,247,319);
      set(scan,{d:'M1140 '+scanY+' h213',opacity:reading ? .85 : 0});
      status.textContent = complete ? '状态 · 已评审' : '状态 · 待评审';
      set(status,{fill:complete?'#0a7156':'#64748b'});
      set(file,{stroke:complete?'#79c8b5':writing?'#719fff':'#d5deed',fill:complete?'#f1fbf8':'#fff'});
      set(toolHalo,{fill:reading||writing?'#e0ecff':'#f0f3f7'});
      activeState.textContent = reading?'读取文件':writing?'修改状态':feedback?'结果返回':'';
    };
  }

  {
    const view = svg(8);
    const nodes = [...view.children];
    const stations = Array.from({length:5},(_,i) => {
      const offset = 2+i*4;
      nodes[offset+3].remove();
      return {group:wrap(nodes.slice(offset,offset+2)), connection:nodes[offset+2]};
    });
    const platform = wrap(nodes.slice(22,51));
    const pads = make(view,'g',{'aria-hidden':'true'});
    const docs = ['市场信息','需求文档','原型 / PRD','评审决策','验收记录'];
    const pods = docs.map((title,index) => {
      const x=129+index*283;
      return {x, plate:make(pads,'path',{d:'M-79 0h147l15 13H-64Z',fill:'#e2ecff',stroke:'#8fabdd','stroke-width':1.4}), doc:paper(pads,'#315fd5',title)};
    });
    scenes[8] = (time, previous, final) => {
      const merged = interval(time,750,2240);
      const base = interval(time,990,2330);
      stations.forEach(({group,connection},i) => {
        const step = interval(time,570+i*90,1790+i*95);
        const x = 129+i*283;
        const dx = ((i%2 ? -1 : 1)*(36-i*4))*(1-step);
        const dy = [32,-42,17,-32,42][i]*(1-step);
        set(group,{transform:xy(dx+x,dy+210)+' rotate(' + (1-step)*[-7,5,-5,7,-5][i] + ') scale('+mix(.84,1,step)+') '+xy(-x,-210)});
        set(connection,{opacity:interval(time,1370+i*85,2450+i*60)});
      });
      set(platform,{transform:xy(720,456+(1-base)*43)+' scale('+mix(.28,1,base)+' '+mix(.44,1,base)+') '+xy(-720,-456),opacity:base});
      pods.forEach(({x,plate,doc},i) => {
        move(plate,x+(1-merged)*[26,-18,30,-24,-27][i],350+(1-merged)*[10,-24,12,-18,14][i],mix(.82,1.1,merged),1-merged);
        const t = time < 3500 ? time-1790-i*184 : (time-3500+5300-i*700)%5300;
        const p = interval(t,0,1050);
        const visible = !final && t>0 && t<1050 ? Math.min(progress(t,0,120),1-progress(t,865,1050)) : 0;
        move(doc,x+(720-x)*p*.095,351+71*p,mix(.92,.66,p),visible);
      });
    };
  }

  function platformFaces(parent) {
    return [
      make(parent,'path',{fill:'#82a5db'}),
      make(parent,'path',{fill:'#315fd5'}),
      make(parent,'path',{fill:'#214589'}),
    ];
  }
  const paths = ['M10 398H1320L1428 445H118Z','M118 445H1428V514H118Z','M10 398L118 445V514L10 467Z'];
  {
    const layer=overlay(9);
    const platform=make(layer,'g');
    platformFaces(platform).forEach((face,i) => set(face,{d:paths[i]}));
    const split=at(9).querySelector('.split');
    scenes[9] = (time, previous) => {
      const camera=interval(time,50,1780);
      const fromWorkflow=previous===8;
      const scale=mix(fromWorkflow ? .89 : .96,1,camera);
      htmlMove(split,fromWorkflow?(1-camera)*27:0,fromWorkflow?(1-camera)*31:0,scale,1);
      const p=interval(time,0,2210);
      const ghost=fromWorkflow ? 1-progress(time,420,2060) : 0;
      move(platform,mix(80,-148,p),mix(228,-260,p),mix(1,1.68,p),ghost*.95);
    };
  }

  const islandSvg = svg(12);
  const islandNodes = [...islandSvg.children].filter(node => node.localName === 'g');
  const islandX = [280,800,1320];
  const islandY = [400,420,390];
  const islandSnapshots = islandNodes.map(node => node.cloneNode(true));
  {
    const islands = islandNodes.map(node => wrap([node]));
    const notes = make(islandSvg,'g');
    const docs = islandX.map(() => paper(notes,'#487fb7','知识'));
    scenes[12] = (time) => {
      const ship = interval(time,0,1420);
      islands.forEach((group,i) => {
        const x = islandX[i];
        const shift = (i-1)*94*(1-ship);
        const rise = [62,-38,78][i]*(1-ship);
        move(group,shift,rise,1,1);
        move(docs[i],x+shift+105,islandY[i]+rise+112,.70,interval(time,480,1080));
      });
    };
  }

  {
    const view = svg(13);
    const nodes = [...view.children];
    const base = wrap(nodes.slice(2,6));
    const originalModules = [nodes[13],nodes[21],nodes[29]];
    const modules = originalModules.map(node => wrap([node]));
    const light = [nodes.slice(7,13),nodes.slice(15,21),nodes.slice(23,29)];
    const crossed = make(view,'g',{'aria-hidden':'true'});
    const islands = islandSnapshots.map(node => {
      const shell = make(crossed,'g');
      shell.append(node);
      node.querySelectorAll('.island-bob').forEach(child => child.classList.remove('island-bob'));
      return shell;
    });
    const files = islandX.map(() => paper(crossed,'#315fd5','知识'));
    const sparks = [433,753,1073].map(x => make(crossed,'ellipse',{cx:x,cy:524,rx:58,ry:12,fill:'#92caff'}));
    scenes[13] = (time,previous) => {
      const fromIslands = previous===12;
      const floor = interval(time,420,1810);
      set(base,{transform:xy(800,600+88*(1-floor))+' scale('+mix(.68,1,floor)+' '+mix(.54,1,floor)+') '+xy(-800,-600),opacity:mix(.18,1,floor)});
      for (const i of [0,1,2]) {
        const retreat = interval(time,220,1650);
        const islandOpacity = fromIslands ? 1-retreat : 0;
        const x = islandX[i];
        set(islands[i],{opacity:islandOpacity,transform:xy(x+(i-1)*76*retreat,islandY[i]+148*retreat)+' scale('+mix(1,.59,retreat)+') '+xy(-x,-islandY[i])});
        const take = interval(time,190+i*70,1530+i*108);
        const fileOpacity = fromIslands ? (time<330 ? 1 : 1-progress(time,1450+i*90,1750+i*95)) : 0;
        fly(files[i],[x+105,[433,753,1073][i]],[islandY[i]+112,523],
          190+i*70,1580+i*108,329-i*15,time,mix(.70,.56,take),fileOpacity);
        const swap = interval(time,1250+i*120,2720+i*100);
        const dock = interval(time,2470+i*110,3440+i*70);
        const arrival = interval(time,1020+i*80,1470+i*80);
        const alt = fromIslands ? [365,0,-365][i] : [178,0,-172][i];
        const hop = Math.sin(Math.PI*swap)*[100,133,28][i];
        const vertical = (1-dock)*[127,115,131][i] - hop;
        move(modules[i],alt*(1-swap),vertical,mix(.78,1,arrival),mix(.14,1,arrival));
        light[i].forEach(node=>set(node,{opacity:interval(time,2830+i*110,3450+i*80)}));
        const s = progress(time,2950+i*105,3550+i*110);
        set(sparks[i],{opacity:0.72*Math.sin(Math.PI*s),rx:30+s*63,ry:5+s*12});
      }
    };
  }

  const mixPoints = (from,to,p) => from.map(([x,y],i)=>mix(x,to[i][0],p)+','+mix(y,to[i][1],p)).join(' ');
  {
    const layer = overlay(14);
    const halves = [false,true].map(right => {
      const g = make(layer,'g');
      const top = make(g,'polygon',{fill:'#82a5cf'});
      const front = make(g,'polygon',{fill:'#315b90'});
      const x=right ? 950 : 160;
      const startTop = right ? [[699,477],[1195,477],[1392,600],[896,600]] : [[203,477],[699,477],[896,600],[400,600]];
      const startFront = right ? [[896,600],[1392,600],[1392,716],[896,716]] : [[400,600],[896,600],[896,716],[400,716]];
      return {g,top,front,startTop,startFront,endTop:[[x,535],[x+500,535],[x+500,586],[x,586]],endFront:[[x,586],[x+500,586],[x+500,704],[x,704]]};
    });
    const view = at(14).querySelector('.v3-visual');
    scenes[14] = (time,previous) => {
      const camera = interval(time,70,2060);
      htmlMove(view,0,24*(1-camera),mix(.92,1,camera),1);
      const p = interval(time,140,2240);
      halves.forEach(({g,top,front,startTop,startFront,endTop,endFront})=>{
        set(top,{points:mixPoints(startTop,endTop,p)});
        set(front,{points:mixPoints(startFront,endFront,p)});
        set(g,{opacity:previous===13 ? .39*(1-progress(time,340,2200)) : 0});
      });
    };
  }

  {
    const view=svg(15);
    const nodes=[...view.children];
    const sources=['思考','聊天','文档','录音','收藏','读书'];
    const colors=['#315fd5','#168154','#42659a','#7452b9','#966627','#447e9d'];
    const lakeRing = nodes[44];
    const bits=make(view,'g',{'aria-hidden':'true'});
    const tokens=sources.map((name,i)=>{
      const river=nodes[1+i*7];
      const native=river.getAttribute('d');
      const side=i<3 ? 1 : -1;
      const extended=make(bits,'path',{d:native+' Q'+(720-55*side)+' 368 720 388',fill:'none',stroke:'none'});
      nodes[3+i*7].remove();
      return {shape:paper(bits,colors[i],name),path:extended,length:extended.getTotalLength()};
    });
    const stack=make(bits,'g');
    const layers=Array.from({length:3},()=>paper(stack,'#315fd5'));
    const stamp=make(stack,'circle',{cx:0,cy:0,r:17,fill:'#238463',stroke:'#f4fff8','stroke-width':2});
    const check=make(stack,'path',{d:'m-7 0 5 5 9-10',stroke:'#fff','stroke-width':3,fill:'none','stroke-linecap':'round','stroke-linejoin':'round'});
    scenes[15] = (time, previous, final) => {
      const cycle=final?5950:time%6750;
      tokens.forEach(({shape,path,length},i)=>{
        const t=cycle-[130,800,1460,460,1120,1790][i];
        const p=interval(t,0,2180);
        const pt=path.getPointAtLength(length*p);
        const opacity=t>0&&t<2200 ? Math.min(progress(t,0,130),1-progress(t,1800,2200)) : 0;
        move(shape,pt.x,pt.y,mix(.78,.50,progress(t,1500,2100)),opacity);
      });
      const stackAge=interval(cycle,2120,4060);
      const closing=interval(cycle,3900,5060);
      move(stack,720,388,mix(.78,1,closing),interval(cycle,1950,2510)*(1-progress(cycle,5770,6530)));
      layers.forEach((tile,i)=>{
        move(tile,(i-1)*range(cycle,3620,5230,76,6),11*(i-1)*stackAge,1,.97,range(cycle,3650,5200,(i-1)*15,0));
      });
      [stamp,check].forEach(n=>set(n,{opacity:interval(cycle,4420,5070)}));
      set(lakeRing,{rx:195+12*closing,ry:163+8*closing});
    };
  }

  {
    const slide=at(17);
    const results=['ppt-current','meeting-record-excerpt','prototype-page-redacted'].map(name=>{
      const card=div(slide,'motion-result');
      picture(card,name);
      return card;
    });
    const from=[[1200,222],[1350,360],[1090,195]];
    const to=[[928,565],[1112,659],[1032,726]];
    scenes[17] = (time, previous, final) => {
      const p=interval(time,100,3080);
      drawIce(17,final ? 0 : time,{water:mix(410,350,p),x:mix(1090,990,p),
        distance:mix(913,1060,p),angle:mix(.49,.70,p),tilt:mix(.06,0,p),current:.25*(1-p)});
      results.forEach((card,i)=>{
        const t=interval(time,230+i*270,2520+i*210);
        const q=1-t;
        htmlMove(card,mix(from[i][0],to[i][0],t),q*q*from[i][1]+2*q*t*(from[i][1]-154)+t*t*to[i][1],
          mix(.88,.50,t),(1-range(time,1680+i*125,3090+i*100,0,.68))*interval(time,70+i*130,290+i*200),mix(-12+9*i,3*(i-1),t));
      });
    };
  }

  const ordinary = new Map();
  for (const number of [1,3,4,5,7,10,11,16]) {
    const slide=at(number);
    const elements=[...slide.children].filter(node=>node.matches('.eyebrow, h1, .v3-head, .v3-visual, .cover, .body'));
    ordinary.set(number,{elements,stroke:div(slide,'motion-streak')});
  }
  return {
    needsFrames(number,time,direction) {
      return loops.has(number) || time < (duration[number] ?? (direction ? 420 : 0));
    },
    render(number,time,previous,direction) {
      const final=!Number.isFinite(time);
      if (scenes[number]) {
        scenes[number](final?10000:time,previous,final);
        return;
      }
      const entry=ordinary.get(number);
      if (!entry) return;
      const push=direction*(1-out(progress(time,0,420)));
      entry.elements.forEach(node=>{node.style.translate=34*push+'px 0px';});
      htmlMove(entry.stroke,82*push,0,1,Math.sin(Math.PI*progress(time,0,420))*.54);
    }
  };
}
