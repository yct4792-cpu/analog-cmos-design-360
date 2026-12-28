/* video cards, simulators and animations for the analog book */
const ytUrl=id=>id.startsWith('pl:')?'https://www.youtube.com/playlist?list='+id.slice(3):'https://www.youtube.com/watch?v='+id;
const ytEmbed=id=>'https://www.youtube-nocookie.com/embed/'+(id.startsWith('pl:')?'videoseries?list='+id.slice(3)+'&':id+'?')+'rel=0';
let ytBlocked=false;
const ytNote=()=>`<div class="note">${L2('This viewer does not allow embedded players. Use “Open on YouTube” below; the downloaded or installed copy of the book can play inside the page.','当前查看器不允许内嵌播放器。请点下方“在 YouTube 打开”；下载版或安装版可以在页内播放。')}</div>`;
document.addEventListener('securitypolicyviolation',e=>{if(!/youtube/.test(e.blockedURI||''))return;ytBlocked=true;document.querySelectorAll('.ytbox iframe').forEach(f=>{f.parentElement.innerHTML=ytNote()})});
W.yt=(fig,arg)=>{const[id,title,who]=arg.split('~');
  fig.innerHTML=`<figcaption>🎬 ${esc(title)}</figcaption><div class="ytbox"><button class="ytplay" aria-label="Play ${esc(title)}"><span>▶</span>${L2('Play here','页内播放')}</button></div><div class="ytmeta"><span class="mutxt">${esc(who||'YouTube')}</span><a href="${ytUrl(id)}" target="_blank" rel="noopener noreferrer">${L2('Open on YouTube','在 YouTube 打开')} ↗</a></div>`;
  fig.querySelector('.ytplay').onclick=()=>{const b=fig.querySelector('.ytbox');if(ytBlocked){b.innerHTML=ytNote();return}b.innerHTML=`<iframe src="${ytEmbed(id)}&autoplay=1" title="${esc(title)}" allow="accelerometer; autoplay; encrypted-media; gyroscope; picture-in-picture; fullscreen" allowfullscreen referrerpolicy="strict-origin-when-cross-origin"></iframe>`}};
W.ytlist=fig=>{let h='';for(const c of CH){if(c.id==='videos')continue;const d=document.createElement('div');d.innerHTML=c.html;const v=[...d.querySelectorAll('figure[data-viz="yt"]')].map(f=>f.dataset.arg.split('~'));if(!v.length)continue;
  h+=`<h3><a href="#${c.id}">${c.n}. ${L2(c.en,c.zh)}</a></h3><ul class="ytl">${v.map(([id,t,w])=>`<li><a href="${ytUrl(id)}" target="_blank" rel="noopener noreferrer">${esc(t)}</a> <span class="mutxt">${esc(w||'')}</span></li>`).join('')}</ul>`}
  fig.outerHTML=`<div class="ytall">${h}</div>`};

const TAU=Math.PI*2;
const line=(c,x1,y1,x2,y2,col,w,dash)=>{c.strokeStyle=col;c.lineWidth=w||2;c.setLineDash(dash||[]);c.beginPath();c.moveTo(x1,y1);c.lineTo(x2,y2);c.stroke();c.setLineDash([])};
const curve=(c,pts,col,w)=>{c.strokeStyle=col;c.lineWidth=w||2;c.beginPath();pts.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.stroke()};
const INK=()=>getComputedStyle(document.documentElement).getPropertyValue('--ink').trim()||'#14181f';
const noplot=plot=>{plot.innerHTML=''};
const fs=(a,b,n=160)=>logf(a,b,n);
const lg=x=>20*Math.log10(x);

/* ---- story animations ---- */
W.channel=fig=>stage(fig,{title:['Watch the channel form','看沟道如何形成'],h:w=>Math.min(300,Math.max(230,w*.55)),
  modes:[['Off','关断'],['Linear','线性区'],['Saturation','饱和区']],mode:2,
  draw:(c,W,H,t,m)=>{const x0=W*.1,x1=W*.9,top=H*.42,bot=H-18,sw=(x1-x0)*.22;
    rect(c,x0,top,x1-x0,bot-top,'#c9d3e4',8);rect(c,x0+8,top,sw,46,'#3f7fd6',6);rect(c,x1-8-sw,top,sw,46,'#3f7fd6',6);
    const gx=x0+8+sw,gw=x1-8-sw-gx;rect(c,gx,top-12,gw,11,'#ffd34d');rect(c,gx,top-44,gw,31,'#d8704a',4);
    text(c,'G',gx+gw/2,top-52,'#d8704a',14);text(c,'S',x0+8+sw/2,top+30,'#fff',15);text(c,'D',x1-8-sw/2,top+30,'#fff',15);text(c,TX('p-type body','p 型体区'),W/2,bot-12,'#4a5362');
    if(m>0){c.fillStyle='rgba(29,111,242,.45)';c.beginPath();c.moveTo(gx,top);c.lineTo(gx+(m===2?gw*.86:gw),top);if(m===1)c.lineTo(gx+gw,top+7);c.lineTo(gx,top+14);c.closePath();c.fill();
      const n=14;for(let i=0;i<n;i++){const p=(t*(m===2?.45:.3)+i/n)%1,x=gx-14+p*(gw+28),th=m===2?14*(1-Math.min(1,p/.86)):14-7*p;dot(c,x,top+Math.max(2,th*.5),3.2,'#1d6ff2')}}
    else for(let i=0;i<6;i++)dot(c,x0+20+i*sw/7,top+14+Math.sin(t*3+i)*4,3.2,'#cfe0ff');
    for(let i=0;i<10;i++)dot(c,gx+10+i*(gw-20)/9,top+64+Math.sin(t*2+i*1.7)*5,2.6,'#e0399b');
    if(m>0)for(let i=0;i<7;i++)text(c,'+',gx+14+i*(gw-28)/6,top-24,'#fff',15);
    return m===0?['V_GS below V_TH: no channel, source and drain stay isolated.','V_GS 低于 V_TH：没有沟道，源漏隔离。']:m===1?['Small V_DS: a channel from end to end, behaving like a resistor.','V_DS 小：沟道贯通两端，相当于电阻。']:['V_DS above the overdrive: the channel pinches off near the drain and the current stays flat.','V_DS 超过过驱动：沟道在漏端附近夹断，电流基本不变。']}});
W.ringosc=fig=>stage(fig,{title:['A three-stage ring chasing its own edge','三级环形振荡器追逐自己的边沿'],h:w=>Math.min(300,Math.max(250,w*.55)),
  draw:(c,W,H,t)=>{const col=['#257de0','#f47230','#00b894'],v=(i,tt)=>.5+.5*Math.tanh(2.6*Math.sin(tt*2.6-i*TAU/3));
    const ys=46,xs=[W*.2,W*.46,W*.72];
    for(let i=0;i<3;i++){const x=xs[i];c.fillStyle='#eef2f8';c.strokeStyle='#4a5362';c.lineWidth=2;c.beginPath();c.moveTo(x-22,ys-22);c.lineTo(x+18,ys);c.lineTo(x-22,ys+22);c.closePath();c.fill();c.stroke();c.beginPath();c.arc(x+23,ys,5,0,TAU);c.fill();c.stroke();
      const nx=i<2?xs[i+1]-22:W*.86;line(c,x+28,ys,nx,ys,col[i],3);dot(c,x+40,ys,4+5*v(i,t),col[i])}
    line(c,W*.86,ys,W*.86,ys+44,col[2]);line(c,W*.86,ys+44,W*.08,ys+44,col[2]);line(c,W*.08,ys+44,W*.08,ys,col[2]);line(c,W*.08,ys,xs[0]-22,ys,col[2]);
    for(let i=0;i<3;i++){const base=130+i*((H-140)/3),amp=(H-140)/3-10,pts=[];for(let k=0;k<=120;k++){const x=20+k*(W-40)/120;pts.push([x,base+amp-amp*v(i,t-(120-k)*.04)])}curve(c,pts,col[i]);text(c,'V'+(i+1),14,base+amp/2,col[i],12,'left')}
    return['Each inverter flips the one after it; six delays make one period.','每个反相器翻转下一个；六个延迟构成一个周期。']}});
W.sar=fig=>stage(fig,{title:['SAR binary search, bit by bit','SAR 逐位二分查找'],h:w=>Math.min(300,Math.max(240,w*.5)),still:5,
  draw:(c,W,H,t)=>{const vin=[.69,.23,.86,.41][Math.floor(t/7)%4],k=Math.min(6,Math.floor((t%7)/1)+1),x0=44,x1=W-14,y0=18,y1=H-46,Y=v=>y1-v*(y1-y0);
    line(c,x0,y1,x1,y1,'#8a93a3',1);line(c,x0,y0,x0,y1,'#8a93a3',1);line(c,x0,Y(vin),x1,Y(vin),'#d6006c',2,[6,4]);text(c,'VIN = '+vin.toFixed(2),x1,Y(vin)-5,'#d6006c',12,'right');
    let code=0;const sw=(x1-x0)/6;let bits='';
    for(let i=0;i<k;i++){const trial=code+1/2**(i+1),keep=vin>=trial;line(c,x0+i*sw,Y(trial),x0+(i+1)*sw,Y(trial),'#257de0',3);text(c,keep?'✓ 1':'✗ 0',x0+(i+.5)*sw,y1+17,keep?'#087f5b':'#c92a2a');if(keep)code=trial;bits+=keep?'1':'0'}
    for(let i=0;i<6;i++)text(c,TX('bit ','位 ')+(5-i),x0+(i+.5)*sw,y1+34,'#7a8394',11);
    text(c,'FS',x0-8,y0+8,'#7a8394',11,'right');text(c,'0',x0-8,y1,'#7a8394',11,'right');
    return['Code so far: '+bits+' = '+Math.round(code*64)+' of 64','当前码：'+bits+' = '+Math.round(code*64)+' / 64']}});
W.sampling=fig=>stage(fig,{title:['Track and hold','跟踪与保持'],h:w=>Math.min(280,Math.max(220,w*.48)),
  modes:[['Slow sampling','慢采样'],['Fast sampling','快采样'],['Aliasing','混叠']],
  draw:(c,W,H,t,m)=>{const fsig=m===2?1.75:.5,fclk=m===1?5:2,mid=H/2,amp=H*.36,sig=x=>Math.sin(TAU*fsig*x),X=k=>16+k/4*(W-32),span=4,sh=t*.35;
    const a=[],b=[];for(let i=0;i<=300;i++){const u=i/300*span,tt=u+sh;a.push([X(u),mid-amp*sig(tt)]);const n=Math.floor(tt*fclk),ph=tt*fclk-n;const hv=ph<.5?sig(tt):sig((n+.5)/fclk);b.push([X(u),mid-amp*hv])}
    curve(c,a,'#9aa3b2',1.5);curve(c,b,'#257de0',2.4);
    for(let n=Math.ceil(sh*fclk-.5);(n+.5)/fclk<sh+span;n++){const tt=(n+.5)/fclk;dot(c,X(tt-sh),mid-amp*sig(tt),4,'#d6006c')}
    if(m===2){const al=[];for(let i=0;i<=200;i++){const u=i/200*span,tt=u+sh;al.push([X(u),mid-amp*Math.sin(TAU*(fsig-fclk)*tt)])}curve(c,al,'#f47230',1.8)}
    return m===2?['Input above half the sample rate: the dots also fit the slow orange wave. That is aliasing.','输入高于采样率一半：这些采样点同样符合橙色慢波，这就是混叠。']:['Blue follows the input while tracking and freezes while holding.','蓝线在跟踪时跟随输入、保持时冻结。']}});
W.chop=fig=>stage(fig,{title:['Chopping: move the signal away from the error','斩波：把信号搬离误差'],h:w=>Math.min(300,Math.max(250,w*.55)),
  draw:(c,W,H,t)=>{const names=[TX('1 input','1 输入'),TX('2 chopped','2 调制后'),TX('3 amplified + offset','3 放大＋失调'),TX('4 demodulated','4 解调后')],rh=(H-10)/4,sq=u=>Math.sin(TAU*u*3)>=0?1:-1,s=u=>.55+.2*Math.sin(TAU*u*.6);
    const f=[u=>s(u),u=>s(u)*sq(u),u=>s(u)*sq(u)+.45,u=>s(u)+.45*sq(u)];const col=['#257de0','#6a4ce2','#f47230','#00b894'];
    for(let r=0;r<4;r++){const base=8+rh*r+rh/2,pts=[];for(let i=0;i<=300;i++){const u=i/300*2+t*.25;pts.push([96+i/300*(W-108),base-f[r](u)*rh*.34])}line(c,96,base,W-12,base,'#d5dbe6',1);curve(c,pts,col[r]);text(c,names[r],6,base+4,'#4a5362',11,'left')}
    return['The offset ends up at the chopping frequency, where a low-pass filter removes it.','失调最终落在斩波频率处，可用低通滤掉。']}});
W.classab=fig=>stage(fig,{title:['Which transistor conducts?','哪个管子在导通？'],h:w=>Math.min(280,Math.max(230,w*.5)),
  modes:[['Class A','A 类'],['Class B','B 类'],['Class AB','AB 类']],mode:2,
  draw:(c,W,H,t,m)=>{const mid=H/2,amp=H*.34,q=[1.05,0,.18][m],ip=s=>m===0?(s+q)/2+.02:m===1?Math.max(0,s):(s+Math.sqrt(s*s+4*q*q))/2,sig=u=>Math.sin(TAU*u*.7);
    const a=[],b=[],o=[];for(let i=0;i<=240;i++){const u=i/240*2+t*.3,x=16+i/240*(W-32),s=sig(u),p=ip(s),n=ip(-s),dead=m===1&&Math.abs(s)<.14;a.push([x,mid-p*amp]);b.push([x,mid+n*amp]);o.push([x,mid-(dead?0:m===1?s-Math.sign(s)*.14:s)*amp])}
    line(c,16,mid,W-16,mid,'#d5dbe6',1);curve(c,a,'#f47230',2);curve(c,b,'#6a4ce2',2);curve(c,o,'#087f5b',2.6);
    text(c,TX('pull-up current','上拉电流'),20,14,'#f47230',12,'left');text(c,TX('pull-down current','下拉电流'),20,H-6,'#6a4ce2',12,'left');text(c,TX('output','输出'),W-18,14,'#087f5b',12,'right');
    return[['Both conduct all the time: clean but wasteful.','两管全程导通：干净但费电。'],['Each conducts half the time: efficient, with a dead spot at zero.','各导通半周：效率高但零点有死区。'],['A small idle current joins the two halves smoothly.','小静态电流让两半平滑衔接。']][m]}});
W.octagon=fig=>{const n=[['Gain','增益'],['Speed','速度'],['Noise','噪声'],['Linearity','线性'],['Power','功耗'],['Supply','电源'],['Swing','摆幅'],['Impedance','阻抗']];
  const why=[['More gain usually means cascodes (less swing) or more stages (harder stability).','增益高通常要级联（摆幅小）或多级（难稳定）。'],['Speed costs current, and short channels cost gain.','速度费电流，短沟道损增益。'],['Low noise needs current and capacitance, so power and area.','低噪声需要电流与电容，即功耗与面积。'],['Linearity needs overdrive or feedback, costing headroom or gain.','线性需要过驱动或反馈，消耗余度或增益。'],['Less power means less speed and more noise.','省电意味着更慢、噪声更大。'],['A low supply removes cascodes and shrinks swing.','低电源放不下级联、摆幅缩小。'],['Large swing forces devices toward triode.','大摆幅把管子推向线性区。'],['High input and low output impedance need extra stages or current.','高输入、低输出阻抗需要额外级或电流。']];let s=0;
  const draw=()=>{const R=112,cx=200,cy=150,P=i=>[cx+R*Math.cos(i*TAU/8-Math.PI/2),cy+R*Math.sin(i*TAU/8-Math.PI/2)];
    let g='';for(let i=0;i<8;i++)for(let j=i+1;j<8;j++){const on=i===s||j===s,[a,b]=P(i),[d,e]=P(j);g+=`<line x1="${a}" y1="${b}" x2="${d}" y2="${e}" stroke="${on?'#1f5fd0':'var(--line)'}" stroke-width="${on?2:1}"/>`}
    n.forEach((v,i)=>{const[x,y]=P(i);g+=`<g data-i="${i}" style="cursor:pointer"><circle cx="${x}" cy="${y}" r="32" fill="${i===s?'#1f5fd0':'var(--card)'}" stroke="#1f5fd0" stroke-width="2"/><text x="${x}" y="${y+4}" text-anchor="middle" font-size="12" font-weight="700" style="fill:${i===s?'#fff':'var(--ink)'}">${TX(...v)}</text></g>`});
    fig.innerHTML=`<figcaption>${L2('The trade-off octagon: tap a corner','权衡八边形：点任意一角')}</figcaption><div class="stage sch"><svg viewBox="0 0 400 300" style="width:100%;max-width:480px;margin:0 auto">${g}</svg></div><div class="info"><strong>${L2(...n[s])}</strong>${L2(...why[s])}</div>`};
  fig.addEventListener('click',e=>{const g=e.target.closest('[data-i]');if(g){s=+g.dataset.i;draw()}});draw();return draw};
W.fbfour=fig=>{let m=0;const M=[['Voltage–voltage','电压串联','sense V, return V','取电压、返电压','↑','↓'],['Current–voltage','电流串联','sense I, return V','取电流、返电压','↑','↑'],['Voltage–current','电压并联','sense V, return I','取电压、返电流','↓','↓'],['Current–current','电流并联','sense I, return I','取电流、返电流','↓','↑']];
  const draw=()=>{const sv=m===0||m===2,rv=m<2;const box=(x,y,w,h,l)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="9" fill="var(--soft)" stroke="var(--ink)" stroke-width="1.6"/><text x="${x+w/2}" y="${y+h/2+5}" text-anchor="middle" font-size="14" font-weight="700">${l}</text>`;
    const w=d=>`<path d="${d}" fill="none" stroke="var(--ink)" stroke-width="1.8"/>`,dot=(x,y)=>`<circle cx="${x}" cy="${y}" r="3.6" fill="var(--ink)"/>`,gnd=(x,y)=>w(`M${x-10} ${y}H${x+10}M${x-6} ${y+5}H${x+6}M${x-2} ${y+10}H${x+2}`);
    let g=box(140,30,120,50,TX('Amplifier A','放大器 A'))+box(140,135,120,46,TX('Feedback β','反馈 β'))+`<circle cx="30" cy="45" r="4" fill="var(--card)" stroke="var(--ink)"/><text x="30" y="34" font-size="13" text-anchor="middle">${TX('in','输入')}</text>`+box(350,65,40,55,'RL')+w('M260 45H370V65')+`<text x="300" y="36" font-size="13" text-anchor="middle">${TX('out','输出')}</text>`;
    g+=rv?w('M34 45H140M140 65H90V158H140')+`<text x="82" y="112" font-size="13" text-anchor="end">${TX('in series','串联')}</text>`:w('M34 45H140M100 45V158H140')+dot(100,45)+`<text x="92" y="112" font-size="13" text-anchor="end">${TX('in parallel','并联')}</text>`;
    g+=sv?w('M370 120V150M260 158H320V45')+dot(320,45)+gnd(370,150)+`<text x="312" y="112" font-size="13" text-anchor="end">${TX('tap voltage','取电压')}</text>`:w('M370 120V158H260M200 181V190')+gnd(200,190)+`<text x="362" y="145" font-size="13" text-anchor="end">${TX('load current','负载电流')}</text>`;
    fig.innerHTML=`<figcaption>${L2('The four connections','四种接法')}</figcaption><div class="ctrls tabs">${M.map((v,i)=>`<button data-m="${i}" class="${i===m?'on':''}">${L2(v[0],v[1])}</button>`).join('')}</div><div class="stage sch"><svg viewBox="0 0 420 208" style="width:100%;max-width:520px;margin:0 auto">${g}</svg></div><div class="stats"><div><b>${L2(M[m][2],M[m][3])}</b>${L2('connection','接法')}</div><div><b>${M[m][4]}</b>${L2('input resistance','输入电阻')}</div><div><b>${M[m][5]}</b>${L2('output resistance','输出电阻')}</div></div>`};
  fig.addEventListener('click',e=>{const b=e.target.closest('[data-m]');if(b){m=+b.dataset.m;draw()}});draw();return draw};

/* ---- calculators ---- */
W.cslab=fig=>widget(fig,['Common-source transfer curve','共源级传输特性'],[['rd','RD (kΩ)','RD（kΩ）',1,30,.5,8],['k','µCox·W/L (mA/V²)','µCox·W/L（mA/V²）',1,20,.5,6],['vg','Bias VIN (V)','偏置 VIN（V）',.3,1.2,.01,.62]],(v,plot,st)=>{
 const VDD=1.8,Vt=.45,k=v.k*1e-3,R=v.rd*1e3,out=x=>{const ov=x-Vt;if(ov<=0)return VDD;const vs=VDD-R*k/2*ov*ov;if(vs>=ov)return vs;const a=k*R/2,b=-(k*R*ov+1),c=VDD;return(-b-Math.sqrt(b*b-4*a*c))/(2*a)};
 const vo=out(v.vg),g=(out(v.vg+.001)-out(v.vg-.001))/.002,region=v.vg<=Vt?TX('cut-off','截止'):vo>=v.vg-Vt?TX('saturation','饱和'):TX('triode','线性区');
 st.innerHTML=stats([[vo.toFixed(2)+' V','Output DC level','输出直流电平'],[g.toFixed(1),'Small-signal gain','小信号增益'],[region,'Region','工作区'],[(Math.max(0,(VDD-vo)/R)*1e6).toFixed(0)+' µA','Current','电流']]);
 lineChart(plot,{xlabel:['VIN (V)','VIN (V)'],ylabel:['VOUT (V)','VOUT (V)'],y0:0,series:[{name:['VOUT','VOUT'],pts:range(0,1.6,160).map(x=>[x,out(x)])},{name:['Bias point','偏置点'],dash:1,color:'#c62f2f',pts:[[v.vg,0],[v.vg,VDD]]}]})},'',['Square-law model, VDD 1.8 V, Vth 0.45 V. Gain is the slope; it is largest just inside saturation.','平方律模型，VDD 1.8 V，Vth 0.45 V。增益即斜率，在刚进饱和处最大。']);
W.degen=fig=>widget(fig,['Degeneration straightens the curve','源极反馈把曲线拉直'],[['rs','RS (Ω)','RS（Ω）',0,4000,100,1000],['k','µCox·W/L (mA/V²)','µCox·W/L（mA/V²）',1,30,1,10]],(v,plot,st)=>{
 const Vt=.45,k=v.k*1e-3,R=v.rs,I=x=>{const ov=x-Vt;if(ov<=0)return 0;if(!R)return k/2*ov*ov;const s=(-1+Math.sqrt(1+2*k*R*ov))/(k*R);return k/2*s*s};
 const gm=x=>(I(x+.001)-I(x-.001))/.002;
 st.innerHTML=stats([[(gm(1)*1e3).toFixed(2)+' mS','Gm at VIN = 1 V','VIN=1 V 时 Gm'],[(gm(1.2)/gm(.8)).toFixed(2)+'×','Gm change from 0.8 to 1.2 V','0.8→1.2 V 的 Gm 变化'],[R?(1000/R).toFixed(2)+' mS':'∞','Limit 1/RS','极限 1/RS']]);
 lineChart(plot,{xlabel:['VIN (V)','VIN (V)'],ylabel:['Gm (mS)','Gm (mS)'],y0:0,series:[{name:['With RS','带 RS'],pts:range(.4,1.4,100).map(x=>[x,gm(x)*1e3])},{name:['No RS','无 RS'],dash:1,color:CAT[1],pts:range(.4,1.4,100).map(x=>[x,k*Math.max(0,x-Vt)*1e3])}]})});
W.noisewave=fig=>widget(fig,['What white noise looks like','白噪声长什么样'],[['d','Noise density (nV/√Hz)','噪声密度（nV/√Hz）',1,100,1,10],['bw','Bandwidth (10^x Hz)','带宽（10^x Hz）',3,9,.1,6]],(v,plot,st,f)=>{
 const bw=10**v.bw,rms=v.d*1e-9*Math.sqrt(1.5708*bw),r=rng(77);out(f,'bw',si(bw)+'Hz');let y=0;const a=.35,pts=[];for(let i=0;i<400;i++){const z=Math.sqrt(-2*Math.log(r()+1e-9))*Math.cos(TAU*r());y+=a*(z-y);pts.push([i,y/Math.sqrt(a/(2-a))*rms*1e6])}
 st.innerHTML=stats([[si(rms)+'V','rms noise (single pole)','有效值噪声（单极点）'],[si(rms*6.6)+'V','Peak-to-peak (≈6.6σ)','峰峰值'],[si(1.5708*bw)+'Hz','Noise bandwidth','噪声带宽']]);
 lineChart(plot,{xlabel:['Sample','采样点'],ylabel:['µV','µV'],y0:-rms*4e6,y1:rms*4e6,series:[{name:['Noise','噪声'],pts}]})},'',['Ten times more bandwidth gives √10 times more noise.','带宽扩大 10 倍，噪声增大 √10 倍。']);
W.diffnoise=fig=>widget(fig,['Common interference cancels','共模干扰相互抵消'],[['n','Interference (mV)','干扰幅度（mV）',0,100,1,50],['m','Mismatch between the paths (%)','两路失配（%）',0,20,.5,2]],(v,plot,st)=>{
 const s=x=>20*Math.sin(TAU*x),n=x=>v.n*(Math.sin(TAU*x*7.3)*.7+Math.sin(TAU*x*13.1)*.3),p=x=>s(x)/2+n(x),q=x=>-s(x)/2+n(x)*(1-v.m/100),d=x=>p(x)-q(x),xs=range(0,2,300);
 st.innerHTML=stats([[(v.n*v.m/100).toFixed(2)+' mV','Interference left in the difference','差分中残留干扰'],[v.m?(lg(100/v.m)).toFixed(0)+' dB':'∞','Rejection','抑制量']]);
 plot.innerHTML='<div></div><div></div>';
 lineChart(plot.children[0],{xlabel:['Time','时间'],ylabel:['Each wire (mV)','单线 (mV)'],series:[{name:['V+','V+'],pts:xs.map(x=>[x,p(x)])},{name:['V−','V−'],color:CAT[1],pts:xs.map(x=>[x,q(x)])}]});
 lineChart(plot.children[1],{xlabel:['Time','时间'],ylabel:['Difference (mV)','差值 (mV)'],series:[{name:['V+ − V−','V+ − V−'],color:CAT[2],pts:xs.map(x=>[x,d(x)])}]})});
W.distort=fig=>widget(fig,['Distortion and its spectrum','失真及其频谱'],[['a','Input amplitude','输入幅度',.05,1,.01,.6],['a2','Second-order term α2','二阶项 α2',0,.4,.01,.1],['a3','Third-order term α3','三阶项 α3',-.4,0,.01,-.15],['fb','Loop gain (feedback)','环路增益（反馈）',0,50,1,0]],(v,plot,st)=>{
 const d=1+v.fb,h2=Math.abs(v.a2*v.a/2/d),h3=Math.abs(v.a3*v.a*v.a/4/d),thd=Math.hypot(h2,h3);
 st.innerHTML=stats([[(h2*100).toFixed(2)+' %','HD2','二次谐波'],[(h3*100).toFixed(2)+' %','HD3','三次谐波'],[thd?lg(thd).toFixed(0)+' dB':'−∞','THD','总谐波失真'],[(3*h3*100).toFixed(2)+' %','IM3 (two tones of this size)','IM3（同幅双音）']]);
 const xs=range(0,2,200),y=x=>{const s=v.a*Math.sin(TAU*x);return s+(v.a2*(s*s-v.a*v.a/2)+v.a3*s*s*s)/d};
 plot.innerHTML='<div></div><div></div>';
 lineChart(plot.children[0],{xlabel:['Time','时间'],ylabel:['Output','输出'],series:[{name:['Output','输出'],pts:xs.map(x=>[x,y(x)])},{name:['Ideal','理想'],dash:1,color:CAT[1],pts:xs.map(x=>[x,v.a*Math.sin(TAU*x)])}]});
 bars(plot.children[1],[[TX('Fundamental','基波'),100],[TX('2nd harmonic','二次'),Math.max(.001,h2/1*100),CAT[1]],[TX('3rd harmonic','三次'),Math.max(.001,h3*100),CAT[2]]],'%',true)});
W.polezero=fig=>widget(fig,['Bode plot builder','波特图搭建器'],[['a','DC gain (dB)','直流增益（dB）',0,80,1,60],['p1','Pole 1 (10^x Hz)','极点 1（10^x Hz）',1,9,.1,3],['p2','Pole 2 (10^x Hz)','极点 2（10^x Hz）',3,10,.1,7.3],['z','Zero (10^x Hz)','零点（10^x Hz）',3,10,.1,10],['rhp','Zero in right half plane (0 or 1)','零点在右半平面（0/1）',0,1,1,0]],(v,plot,st,f)=>{
 const p1=10**v.p1,p2=10**v.p2,z=10**v.z;out(f,'p1',si(p1)+'Hz');out(f,'p2',si(p2)+'Hz');out(f,'z',si(z)+'Hz');
 const mag=x=>v.a+lg(Math.hypot(1,x/z))-lg(Math.hypot(1,x/p1))-lg(Math.hypot(1,x/p2)),ph=x=>((v.rhp?-1:1)*Math.atan(x/z)-Math.atan(x/p1)-Math.atan(x/p2))*180/Math.PI;
 let fu=null;for(const x of fs(1,1e11,900))if(mag(x)<=0){fu=x;break}
 st.innerHTML=stats([[fu?si(fu)+'Hz':'–','Unity-gain frequency','单位增益频率'],[fu?(180+ph(fu)).toFixed(0)+'°':'–','Phase margin in unity feedback','单位反馈相位裕度']]);
 plot.innerHTML='<div></div><div></div>';
 lineChart(plot.children[0],{xlog:true,xlabel:['Frequency (Hz)','频率 (Hz)'],ylabel:['Gain (dB)','增益 (dB)'],y0:-40,series:[{name:['Gain','增益'],pts:fs(1,1e11).map(x=>[x,Math.max(-40,mag(x))])}]});
 lineChart(plot.children[1],{xlog:true,xlabel:['Frequency (Hz)','频率 (Hz)'],ylabel:['Phase (°)','相位 (°)'],series:[{name:['Phase','相位'],color:CAT[1],pts:fs(1,1e11).map(x=>[x,ph(x)])},{name:['−180°','−180°'],dash:1,color:'#c62f2f',pts:[[1,-180],[1e11,-180]]}]})});
W.ktclab=fig=>widget(fig,['kT/C noise and resolution','kT/C 噪声与分辨率'],[['c','Capacitance (10^x pF)','电容（10^x pF）',-3,2,.1,0],['vfs','Full-scale range (V peak to peak)','满量程（V 峰峰）',.4,2.4,.1,1.2],['t','Temperature (°C)','温度（°C）',-40,125,5,27]],(v,plot,st,f)=>{
 const C=10**v.c*1e-12,kT=1.38e-23*(v.t+273),vn=Math.sqrt(kT/C),snr=lg(v.vfs/2/Math.SQRT2/vn);out(f,'c',si(C)+'F');
 st.innerHTML=stats([[si(vn)+'V','rms noise','噪声有效值'],[snr.toFixed(1)+' dB','SNR, full-scale sine','满幅正弦信噪比'],[((snr-1.76)/6.02).toFixed(1),'Equivalent bits','等效位数']]);
 lineChart(plot,{xlog:true,ylog:true,xlabel:['Capacitance (pF)','电容 (pF)'],ylabel:['rms noise (µV)','噪声 (µV)'],series:[{name:['√(kT/C)','√(kT/C)'],pts:fs(.001,100).map(x=>[x,Math.sqrt(kT/(x*1e-12))*1e6])},{name:['Chosen','当前'],dash:1,color:'#8a93a3',pts:[[10**v.c,1],[10**v.c,3000]]}]})},'',['Single-ended, one sampling operation.','单端、单次采样。']);
W.opamplab=fig=>widget(fig,['Two-stage op amp designer','两级运放设计器'],[['i1','Tail current (µA)','尾电流（µA）',10,400,5,80],['i2','Second-stage current (µA)','第二级电流（µA）',20,2000,10,250],['cc','Cc (pF)','Cc（pF）',.2,10,.1,2],['cl','Load CL (pF)','负载 CL（pF）',.5,30,.5,5],['gmid','Input gm/ID (1/V)','输入 gm/ID（1/V）',8,24,1,16],['rz','Nulling resistor (Ω)','调零电阻（Ω）',0,3000,10,290],['ro','g_m·r_o per device','单管 g_m·r_o',20,200,5,120]],(v,plot,st)=>{
 const gm1=v.gmid*v.i1/2*1e-6,gm2=14*v.i2*1e-6,cc=v.cc*1e-12,cl=v.cl*1e-12,gbw=gm1/(TAU*cc),p2=gm2/(TAU*cl)*(cc/(cc+.1*cl)),gain=(v.ro/2)**2,p1=gbw/gain,d=1/gm2-v.rz,z=Math.abs(d)<1?1e15:1/(TAU*cc*d),p3=8*p2;
 const sr=Math.min(v.i1/v.cc,v.i2/(v.cl+v.cc));
 const mag=x=>lg(gain)+lg(Math.hypot(1,x/z))-lg(Math.hypot(1,x/p1))-lg(Math.hypot(1,x/p2))-lg(Math.hypot(1,x/p3)),ph=x=>(-Math.atan(x/z)-Math.atan(x/p1)-Math.atan(x/p2)-Math.atan(x/p3))*180/Math.PI;
 let fu=null;for(const x of fs(10,1e11,1200))if(mag(x)<=0){fu=x;break}const pm=fu?180+ph(fu):0;
 st.innerHTML=stats([[lg(gain).toFixed(0)+' dB','DC gain','直流增益'],[si(gbw)+'Hz','GBW = gm1/2πCc','增益带宽积'],[pm.toFixed(0)+'°','Phase margin','相位裕度'],[sr.toFixed(0)+' V/µs','Slew rate','压摆率'],[((v.i1+v.i2)*1.8/1000).toFixed(2)+' mW','Power at 1.8 V','1.8 V 功耗'],[TX(...(pm>=55?['good','良好']:pm>=40?['ringing','有振铃']:['unstable risk','稳定性差'])),'Verdict','结论']]);
 plot.innerHTML='<div></div><div></div>';
 lineChart(plot.children[0],{xlog:true,xlabel:['Frequency (Hz)','频率 (Hz)'],ylabel:['Gain (dB)','增益 (dB)'],y0:-40,series:[{name:['Gain','增益'],pts:fs(10,1e10).map(x=>[x,Math.max(-40,mag(x))])}]});
 lineChart(plot.children[1],{xlog:true,xlabel:['Frequency (Hz)','频率 (Hz)'],ylabel:['Phase (°)','相位 (°)'],series:[{name:['Phase','相位'],color:CAT[1],pts:fs(10,1e10).map(x=>[x,ph(x)])},{name:['−180°','−180°'],dash:1,color:'#c62f2f',pts:[[10,-180],[1e10,-180]]}]})},'',['Hand-analysis model with three poles and one zero. Compare with your simulator.','三极点一零点的手算模型，请与仿真对照。']);
W.slewlab=fig=>widget(fig,['Slewing then settling','先压摆、后建立'],[['st','Step size (V)','阶跃幅度（V）',.01,1,.01,.6],['sr','Slew rate (V/µs)','压摆率（V/µs）',1,200,1,40],['bw','Closed-loop bandwidth (MHz)','闭环带宽（MHz）',1,200,1,50]],(v,plot,st)=>{
 const tau=1/(TAU*v.bw*1e6),sr=v.sr*1e6,knee=sr*tau,ts=v.st>knee?(v.st-knee)/sr:0,y=t=>v.st<=knee?v.st*(1-Math.exp(-t/tau)):t<ts?sr*t:v.st-knee*Math.exp(-(t-ts)/tau),total=ts+tau*Math.log(Math.max(1,Math.min(v.st,knee)/(v.st*.001)));
 st.innerHTML=stats([[si(ts)+'s','Time spent slewing','压摆时间'],[si(total)+'s','Settled to 0.1 %','建立到 0.1 %'],[si(sr/(TAU*v.st/2))+'Hz','Full-power bandwidth at this swing','该摆幅满功率带宽']]);
 const T=Math.max(total*1.3,tau*8);lineChart(plot,{xlabel:['Time (ns)','时间 (ns)'],ylabel:['Output (V)','输出 (V)'],y0:0,series:[{name:['Real','实际'],pts:range(0,T,200).map(t=>[t*1e9,y(t)])},{name:['Linear only','纯线性'],dash:1,color:CAT[1],pts:range(0,T,200).map(t=>[t*1e9,v.st*(1-Math.exp(-t/tau))])}]})});
W.bucklab=fig=>widget(fig,['Buck converter waveforms','Buck 变换器波形'],[['vin','VIN (V)','VIN（V）',2,12,.1,3.3],['vo','VOUT (V)','VOUT（V）',.6,5,.1,1.2],['l','Inductor (µH)','电感（µH）',.1,10,.1,1],['c','Capacitor (µF)','电容（µF）',1,100,1,10],['f','Switching frequency (MHz)','开关频率（MHz）',.2,6,.1,2],['i','Load (A)','负载（A）',0,3,.05,1]],(v,plot,st)=>{
 const D=Math.min(.95,v.vo/v.vin),T=1e-6/v.f,dI=(v.vin-v.vin*D)*D*T/(v.l*1e-6),dV=dI*T/(8*v.c*1e-6);
 st.innerHTML=stats([[(D*100).toFixed(0)+' %','Duty cycle','占空比'],[dI.toFixed(2)+' A','Inductor ripple (pp)','电感纹波'],[(dV*1000).toFixed(1)+' mV','Output ripple (ideal C)','输出纹波'],[TX(...(v.i>=dI/2?['continuous','连续导通']:['discontinuous','断续'])),'Conduction mode','导通模式']]);
 lineChart(plot,{xlabel:['Time (µs)','时间 (µs)'],ylabel:['Inductor current (A)','电感电流 (A)'],series:[{name:['iL','iL'],pts:range(0,3,300).map(k=>{const u=k%1;return[k*T*1e6,v.i-dI/2+(u<D?dI*u/D:dI*(1-(u-D)/(1-D)))]})},{name:['Load','负载'],dash:1,color:CAT[1],pts:[[0,v.i],[3*T*1e6,v.i]]}]})},'',['Ideal switches, continuous conduction shown.','理想开关，按连续导通绘制。']);
W.latchlab=fig=>widget(fig,['Latch regeneration','锁存器再生'],[['v0','Initial difference (10^x V)','初始差值（10^x V）',-7,-1,.1,-3],['gm','Latch gm (mS)','锁存器 gm（mS）',.2,5,.1,1],['c','Node capacitance (fF)','节点电容（fF）',1,50,1,10],['ta','Time allowed (ps)','可用时间（ps）',20,500,5,150]],(v,plot,st,f)=>{
 const v0=10**v.v0,tau=v.c*1e-15/(v.gm*1e-3),t=tau*Math.log(1/v0);out(f,'v0',si(v0)+'V');
 st.innerHTML=stats([[(tau*1e12).toFixed(1)+' ps','Time constant τ = C/gm','时间常数'],[(t*1e12).toFixed(0)+' ps','Time to reach 1 V','达到 1 V 时间'],[TX(...(t*1e12<=v.ta?['decides in time','按时判决']:['metastable','亚稳态'])),'Verdict','结论']]);
 const T=Math.max(v.ta,t*1e12*1.15);lineChart(plot,{ylog:true,xlabel:['Time (ps)','时间 (ps)'],ylabel:['Difference (V)','差值 (V)'],series:[{name:['V(t)','V(t)'],pts:range(0,T,150).map(x=>[x,Math.min(1.8,v0*Math.exp(x*1e-12/tau))])},{name:['1 V','1 V'],dash:1,color:'#c62f2f',pts:[[0,1],[T,1]]}]})});
W.quantlab=fig=>widget(fig,['Quantisation','量化'],[['n','Resolution (bits)','分辨率（位）',1,10,1,3],['fr','Signal cycles shown','显示周期数',1,3,1,1]],(v,plot,st)=>{
 const L=2**v.n,q=x=>(Math.min(L-1,Math.floor(x*L))+.5)/L,s=x=>.5+.4999*Math.sin(TAU*x*v.fr),xs=range(0,1,400);
 st.innerHTML=stats([[L+'','Levels','电平数'],[(1000/L).toFixed(2)+' mV','LSB at 1 V full scale','1 V 满量程 LSB'],[(6.02*v.n+1.76).toFixed(1)+' dB','Ideal SQNR','理想量化信噪比']]);
 plot.innerHTML='<div></div><div></div>';
 lineChart(plot.children[0],{xlabel:['Time','时间'],ylabel:['Value','数值'],series:[{name:['Analog','模拟'],pts:xs.map(x=>[x,s(x)])},{name:['Digital','数字'],color:CAT[1],pts:xs.map(x=>[x,q(s(x))])}]});
 lineChart(plot.children[1],{xlabel:['Time','时间'],ylabel:['Error (LSB)','误差 (LSB)'],y0:-1,y1:1,series:[{name:['Error','误差'],color:CAT[2],pts:xs.map(x=>[x,(q(s(x))-s(x))*L])}]})});
W.sdm=fig=>widget(fig,['Sigma-delta: the bit stream carries the signal','ΣΔ：比特流携带信号'],[['dc','Input level (−1 to 1)','输入电平（−1～1）',-.9,.9,.05,.4],['osr','Oversampling ratio (2^x)','过采样率（2^x）',3,9,1,6],['l','Loop order','环路阶数',1,3,1,1]],(v,plot,st,f)=>{
 const osr=2**v.osr;out(f,'osr',osr);const sq=6.02+1.76+10*Math.log10((2*v.l+1)*osr**(2*v.l+1)/Math.PI**(2*v.l));
 let i=0,y=1,sum=0,n=0;const bits=[],avg=[];for(let k=0;k<200;k++){i+=v.dc-y;y=i>=0?1:-1;sum+=y;n++;bits.push([k,y],[k+.999,y]);avg.push([k,sum/n])}
 st.innerHTML=stats([[sq.toFixed(0)+' dB','Ideal peak SQNR (1 bit)','理想峰值信噪比'],[((sq-1.76)/6.02).toFixed(1),'Equivalent bits','等效位数'],[(sum/n).toFixed(3),'Average of 200 output bits','200 位平均值']]);
 plot.innerHTML='<div></div><div></div>';
 lineChart(plot.children[0],{xlabel:['Clock','时钟'],ylabel:['Output bit','输出位'],y0:-1.4,y1:1.4,series:[{name:['Bit stream (1st order)','比特流（一阶）'],pts:bits.slice(0,160)}]});
 lineChart(plot.children[1],{xlabel:['Clock','时钟'],ylabel:['Running average','滑动平均'],y0:-1,y1:1,series:[{name:['Average','平均'],pts:avg},{name:['Input','输入'],dash:1,color:CAT[1],pts:[[0,v.dc],[199,v.dc]]}]})},'',['The formula assumes a stable loop; real high-order one-bit loops lose some of it.','公式假设环路稳定；实际高阶单比特环路会有损失。']);
W.pnlab=fig=>widget(fig,['Leeson phase-noise model','Leeson 相噪模型'],[['f0','Carrier (GHz)','载频（GHz）',.5,10,.1,2.4],['q','Tank Q','谐振腔 Q',2,30,1,10],['p','Signal power (mW)','信号功率（mW）',.1,10,.1,1],['fc','Flicker corner (kHz)','闪烁转折（kHz）',10,2000,10,200],['nf','Noise factor F','噪声因子 F',1,10,.5,3]],(v,plot,st)=>{
 const f0=v.f0*1e9,L=d=>10*Math.log10(2*v.nf*1.38e-23*300/(v.p*1e-3)*(1+(f0/(2*v.q*d))**2)*(1+v.fc*1e3/d));
 const fom=L(1e6)-lg(f0/1e6)+10*Math.log10(v.p*2);
 st.innerHTML=stats([[L(1e5).toFixed(0)+' dBc/Hz','at 100 kHz','100 kHz 处'],[L(1e6).toFixed(0)+' dBc/Hz','at 1 MHz','1 MHz 处'],[fom.toFixed(0)+' dB','FoM (assuming DC power = 2×P)','优值（直流功耗按 2P）']]);
 lineChart(plot,{xlog:true,xlabel:['Offset (Hz)','频偏 (Hz)'],ylabel:['dBc/Hz','dBc/Hz'],series:[{name:['L(Δf)','L(Δf)'],pts:fs(1e3,1e8).map(x=>[x,L(x)])}]})},'',['Ideal model; real oscillators are usually several dB worse.','理想模型，实际通常差几 dB。']);
W.plllock=fig=>widget(fig,['PLL locking to a new frequency','PLL 锁定到新频率'],[['bw','Loop bandwidth (kHz)','环路带宽（kHz）',20,2000,20,200],['z','Damping ζ','阻尼 ζ',.1,2,.05,.7],['step','Frequency step (MHz)','频率跳变（MHz）',1,200,1,50]],(v,plot,st)=>{
 const z=v.z,q2=1+2*z*z,wn=TAU*v.bw*1e3/Math.sqrt(q2+Math.sqrt(q2*q2+1)),dt=1/wn/60;let x=0,ie=0,pts=[],lock=0;const tmax=14/wn/Math.min(1,z);
 for(let t=0,k=0;t<tmax;t+=dt,k++){const e=1-x;ie+=e*dt;const dx=2*z*wn*e+wn*wn*ie-0;x+=dx*dt;if(Math.abs(1-x)>.001)lock=t;if(k%4===0)pts.push([t*1e6,x*v.step])}
 st.innerHTML=stats([[si(lock)+'s','Settled within 0.1 %','0.1 % 内锁定'],[si(wn/TAU)+'Hz','Natural frequency','自然频率'],[Math.max(0,(Math.max(...pts.map(p=>p[1]))/v.step-1)*100).toFixed(0)+' %','Overshoot','过冲']]);
 lineChart(plot,{xlabel:['Time (µs)','时间 (µs)'],ylabel:['Frequency change (MHz)','频率变化 (MHz)'],y0:0,series:[{name:['Output','输出'],pts},{name:['Target','目标'],dash:1,color:CAT[1],pts:[[0,v.step],[tmax*1e6,v.step]]}]})},'',['Second-order phase model, without cycle slipping.','二阶相位模型，未计周跳。']);
W.tialab=fig=>widget(fig,['Transimpedance amplifier response','跨阻放大器响应'],[['rf','RF (kΩ)','RF（kΩ）',.2,100,.2,5],['cin','Input capacitance (fF)','输入电容（fF）',20,2000,10,200],['a','Core amplifier gain','核心放大器增益',2,100,1,10],['fa','Core amplifier pole (GHz)','核心放大器极点（GHz）',.5,50,.5,10],['cf','Feedback capacitor (fF)','反馈电容（fF）',0,200,1,0]],(v,plot,st)=>{
 const R=v.rf*1e3,C=v.cin*1e-15,A=v.a,wa=TAU*v.fa*1e9,Cf=v.cf*1e-15;
 const Z=x=>{const s=[0,TAU*x],Av=cd([A,0],[1,s[1]/wa]),yf=[1/R,s[1]*Cf],yin=[0,s[1]*C];const num=cm([-1,0],Av),den=cm(yf,[1+Av[0],Av[1]]);return cabs(cd(num,[den[0]+yin[0],den[1]+yin[1]]))};
 const z0=Z(1e3),xs=fs(1e6,1e11,240);let bw=null,pk=0;for(const x of xs){const r=Z(x)/z0;pk=Math.max(pk,r);if(bw===null&&r<.7071)bw=x}
 st.innerHTML=stats([[si(z0)+'Ω','Transimpedance at low frequency','低频跨阻'],[bw?si(bw)+'Hz':'>100G','−3 dB bandwidth','−3 dB 带宽'],[lg(pk).toFixed(1)+' dB','Peaking','尖峰'],[(Math.sqrt(4*1.38e-23*300/R)*1e12).toFixed(1)+' pA/√Hz','RF noise current','RF 噪声电流']]);
 lineChart(plot,{xlog:true,xlabel:['Frequency (Hz)','频率 (Hz)'],ylabel:['dBΩ','dBΩ'],series:[{name:['|ZT|','|ZT|'],pts:xs.map(x=>[x,lg(Z(x))])}]})},'',['Add feedback capacitance to tame the peaking.','加反馈电容可压低尖峰。']);
W.filterlab=fig=>widget(fig,['Second-order filter','二阶滤波器'],[['f0','Corner f0 (10^x Hz)','转折 f0（10^x Hz）',2,7,.1,3.3],['q','Quality factor Q','品质因数 Q',.5,10,.1,.7],['typ','Type: 0 low-pass, 1 band-pass, 2 high-pass','类型：0 低通 1 带通 2 高通',0,2,1,0]],(v,plot,st,f)=>{
 const f0=10**v.f0;out(f,'f0',si(f0)+'Hz');const H=x=>{const u=x/f0,den=Math.hypot(1-u*u,u/v.q);return(v.typ===0?1:v.typ===1?u/v.q:u*u)/den};
 st.innerHTML=stats([[TX(['low-pass','band-pass','high-pass'][v.typ],['低通','带通','高通'][v.typ]),'Type','类型'],[lg(H(f0)).toFixed(1)+' dB','Gain at f0','f0 处增益'],[lg(H(v.typ===2?f0/9:f0*9)).toFixed(0)+' dB','Gain nine times into the stop band','阻带 9 倍处']]);
 lineChart(plot,{xlog:true,xlabel:['Frequency (Hz)','频率 (Hz)'],ylabel:['Gain (dB)','增益 (dB)'],series:[{name:['|H|','|H|'],pts:fs(f0/100,f0*100).map(x=>[x,Math.max(-80,lg(H(x)))])}]})});
W.cornerlab=fig=>widget(fig,['Monte Carlo and yield','蒙特卡洛与良率'],[['mu','Mean offset from target (mV)','均值偏移（mV）',-5,5,.1,0],['sg','Standard deviation (mV)','标准差（mV）',.2,4,.1,1],['lim','Spec limit ± (mV)','规格限 ±（mV）',1,10,.5,3]],(v,plot,st)=>{
 const r=rng(2026),N=4000,bins=Array(41).fill(0);let ok=0;for(let i=0;i<N;i++){const x=v.mu+v.sg*Math.sqrt(-2*Math.log(r()+1e-9))*Math.cos(TAU*r());if(Math.abs(x)<=v.lim)ok++;const k=Math.round((x+12)/24*40);if(k>=0&&k<41)bins[k]++}
 const cpk=Math.min(v.lim-v.mu,v.lim+v.mu)/(3*v.sg);
 st.innerHTML=stats([[(ok/N*100).toFixed(2)+' %','Yield (4000 samples)','良率（4000 样本）'],[cpk.toFixed(2),'Cpk','过程能力'],[(Math.min(v.lim-v.mu,v.lim+v.mu)/v.sg).toFixed(1)+' σ','Distance to the nearer limit','到近侧限值']]);
 lineChart(plot,{xlabel:['Value (mV)','数值 (mV)'],ylabel:['Count','数量'],y0:0,series:[{name:['Samples','样本'],pts:bins.map((c,i)=>[-12+i*.6,c])},{name:['Limit','限值'],dash:1,color:'#c62f2f',pts:[[-v.lim,0],[-v.lim,Math.max(...bins)]]},{name:['Limit','限值'],dash:1,color:'#c62f2f',pts:[[v.lim,0],[v.lim,Math.max(...bins)]]}]})});
