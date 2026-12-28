function home(){
  const vids=CH.reduce((n,c)=>n+(c.html.match(/data-viz="yt"/g)||[]).length,0);
  return{html:`<div class="opener" style="--pc:#1f5fd0"><div class="kicker">${L2('An interactive visual textbook','交互式图解教程')}</div><h1>Analog CMOS Design 360</h1><p class="lede">${L2('From one transistor to a complete analog system: theory, explanations, worked examples, simulators, lecture videos and references.','从一只晶体管到完整模拟系统：理论、讲解、例题、仿真器、课程视频与参考文献。')}</p></div>
  <div class="chips"><a class="chip" href="#what">▶ ${L2('Start here','从这里开始')}</a><a class="chip" href="#mos">${L2('The transistor','晶体管')}</a><a class="chip" href="#twostage">${L2('Design an op amp','设计运放')}</a><a class="chip" href="#capspec">${L2('Full block project','整模块项目')}</a><a class="chip" href="#videos">🎬 ${L2('Videos','视频')}</a></div>
  <figure class="viz" data-viz="channel"></figure>
  <figure class="viz" data-viz="viz3d" data-arg="flow_afe~From bare silicon to a signal chain~从裸硅片到完整信号链"></figure>
  <div class="grid">${Object.entries(PARTS).map(([pid,[en,zh,col]])=>{const l=CH.filter(c=>c.part===pid);return`<a class="tile" style="--c:${col}" href="#${l[0].id}"><h3>${L2(en,zh)}</h3><p>${l.map(c=>L2(c.en,c.zh)).join(' · ')}</p></a>`}).join('')}</div>
  <div class="note">${L2(`${CH.length} chapters and ${vids} video links · as of ${BOOK.date}. Text and figures are original; figures are not to scale. Example numbers and simulators are simplified learning models, not sign-off data.`,`共 ${CH.length} 章、${vids} 个视频链接 · 截至 ${BOOK.date}。文字与插图为原创，插图非按比例。示例数值与仿真器是简化教学模型，不能用于签核。`)}</div>`}}
