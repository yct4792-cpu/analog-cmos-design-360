/* extra 3D models: FinFET, nanosheet, latch-up cross-section, sensor front end */
{
const B=box;
{const b=[B('sub','si',0,18,0,14,0,2),B('sti','ox',0,18,0,14,2,3.6)];
 for(let i=0;i<3;i++){const y=3+i*3.4;b.push(B('fin','pw',2,16,y,y+1.2,2,7),B('src','np',2,6.5,y,y+1.2,3.6,7),B('drn','np',11.5,16,y,y+1.2,3.6,7))}
 b.push(B('gate','poly',7.2,10.8,1.4,12.6,3.6,8.4,1),B('cs','m1',3,5.2,2.4,11.8,7,8,2),B('cd','m1',12.8,15,2.4,11.8,7,8,2),B('cg','via',8,10,6,8,8.4,9.6,2));
 MODELS.finfet={boxes:b,gap:1.1,yaw:-.62,h:.66,parts:{sub:['Substrate','衬底','Silicon the fins are etched from.','鳍由它刻蚀而成。'],sti:['Isolation oxide','隔离氧化层','Fills between fins; the fin height above it is the active width.','填充鳍间；露出的鳍高即有效宽度。'],fin:['Fin (channel)','鳍（沟道）','The gate touches three sides. Width comes only in whole fins.','栅从三面包住；宽度只能按整根鳍取。'],src:['Source','源极','Raised or epitaxial region.','外延抬高区。'],drn:['Drain','漏极','Same on the other side.','另一侧同理。'],gate:['Metal gate','金属栅','Wraps over every fin, with the dielectric beneath.','跨过每根鳍，下有高 k 介质。'],cs:['Source contact','源接触','A strap joining the fins.','把各鳍连起来。'],cd:['Drain contact','漏接触','Its resistance matters a lot.','其电阻影响很大。'],cg:['Gate contact','栅接触','Gate resistance affects noise and speed.','栅电阻影响噪声与速度。']}}}
{const b=[B('sub','si',0,18,0,12,0,2),B('sti','ox',0,18,0,12,2,3)];
 for(let i=0;i<3;i++){const z=4+i*2;b.push(B('sheet','pw',6,12,3,9,z,z+.8))}
 b.push(B('src','np',2,6,3,9,3,9,0),B('drn','np',12,16,3,9,3,9,0),B('gate','poly',7,11,1.5,3,3,10,1),B('gate','poly',7,11,9,10.5,3,10,1));
 for(const z of[3,4.8,6.8,8.8])b.push(B('gate','poly',7,11,3,9,z,z+(z===3?1:1.2),1));
 b.push(B('cs','m1',3,5,4,8,9,10.4,2),B('cd','m1',13,15,4,8,9,10.4,2),B('cg','via',8,10,5,7,10,11.4,2));
 MODELS.gaa={boxes:b,gap:1,yaw:-.62,h:.66,parts:{sub:['Substrate','衬底','Base silicon.','基底硅。'],sti:['Isolation oxide','隔离氧化层','Separates devices.','器件间隔离。'],sheet:['Nanosheets (channel)','纳米片（沟道）','Stacked ribbons; the gate surrounds each one.','叠放的薄片，栅把每片完全包住。'],src:['Source','源极','Connects the ends of all sheets.','连接各片一端。'],drn:['Drain','漏极','Connects the other ends.','连接另一端。'],gate:['Gate all around','环栅','Fills the space between and around the sheets.','填满片间与四周。'],cs:['Source contact','源接触','To the first metal.','接第一层金属。'],cd:['Drain contact','漏接触','To the first metal.','接第一层金属。'],cg:['Gate contact','栅接触','Drive of the gate.','栅驱动。']}}}
{const b=[B('psub','pw',0,24,0,8,0,6),B('nwell','nwell',11,23,0,8,2,6),
 B('pt','pp',1,3,1,7,5,6.4,1),B('nsrc','np',5,7,1,7,5,6.4,1),B('ndrn','np',8.4,10.4,1,7,5,6.4,1),B('psrc','pp',13,15,1,7,5,6.4,1),B('pdrn','pp',16.6,18.6,1,7,5,6.4,1),B('nt','np',20.6,22.4,1,7,5,6.4,1),
 B('gn','poly',7,8.4,1,7,6.4,7.4,2),B('gp','poly',15,16.6,1,7,6.4,7.4,2),
 B('vss','m1',1,7,3,5,8.2,9,3),B('vdd','m2',13,22.4,3,5,8.2,9,3),B('out','tm',8.4,18.6,5.4,6.6,9.4,10.2,4)];
 MODELS.latchcross={boxes:b,gap:.9,yaw:-.25,pitch:.35,h:.6,parts:{psub:['p substrate','p 衬底','Base of the parasitic lateral NPN and its resistance.','寄生横向 NPN 的基区及其电阻。'],nwell:['n-well','n 阱','Base of the parasitic vertical PNP.','寄生纵向 PNP 的基区。'],nsrc:['NMOS source','NMOS 源','Emitter of the NPN.','NPN 的发射极。'],ndrn:['NMOS drain','NMOS 漏','Output node; injection from here can trigger latch-up.','输出节点，由此注入可触发闩锁。'],psrc:['PMOS source','PMOS 源','Emitter of the PNP.','PNP 的发射极。'],pdrn:['PMOS drain','PMOS 漏','Output node.','输出节点。'],pt:['Substrate tap','衬底接触','Close taps lower the resistance and prevent turn-on.','靠近放置可降低电阻、防止导通。'],nt:['Well tap','阱接触','Same for the well.','阱同理。'],gn:['NMOS gate','NMOS 栅','Normal transistor.','正常晶体管。'],gp:['PMOS gate','PMOS 栅','Normal transistor.','正常晶体管。'],vss:['Ground metal','地线','Ties source and substrate.','连接源与衬底。'],vdd:['Supply metal','电源线','Ties source and well.','连接源与阱。'],out:['Output metal','输出线','Joins the two drains: an inverter.','连接两个漏极，构成反相器。']}}}
MODELS.flow_afe={yaw:-.55,h:.66,parts:{die:['Silicon','硅片','',''],bgr:['Reference and bias','基准与偏置','',''],chp:['Chopper','斩波器','',''],amp:['Amplifier','放大器','',''],fil:['Filter','滤波器','',''],adc:['SAR ADC','SAR ADC','',''],dig:['Digital calibration','数字校准','',''],pad:['Pads and ESD','焊盘与静电防护','','']},steps:[
 ['Start: bare silicon','起点：裸硅片','A sensor gives millivolts. We need an accurate number.','传感器只给毫伏级信号，而我们要准确的数字。',[B('die','die',0,26,0,18,0,1.2)]],
 ['1. Pads and protection','1. 焊盘与保护','Every pin needs an ESD path before anything else.','任何引脚先要有静电泄放路径。',[B('pad','pad',.4,2.4,3,5,1.2,2.2),B('pad','pad',.4,2.4,13,15,1.2,2.2),B('pad','pad',23.6,25.6,8,10,1.2,2.2)]],
 ['2. Reference and bias','2. 基准与偏置','Bandgap and master current: every later block depends on them.','带隙和主电流：后面所有模块都依赖它们。',[B('bgr','bgr',3.5,8.5,12,16,1.2,3)]],
 ['3. Chopper switches','3. 斩波开关','Move the signal away from offset and 1/f noise.','把信号搬离失调与 1/f 噪声。',[B('chp','res',3.5,5.5,4,10,1.2,2.2)]],
 ['4. Amplifier','4. 放大器','Low-noise gain of 80, set by ratios.','低噪声、由比值确定的 80 倍增益。',[B('amp','ea',6.5,12.5,3,10,1.2,3.4)]],
 ['5. Filter','5. 滤波器','Removes ripple and limits the band before sampling.','去纹波并在采样前限带。',[B('fil','cap',13.5,17.5,3,10,1.2,2.8)]],
 ['6. SAR ADC','6. SAR ADC','A capacitor array and one comparator give 12 bits.','电容阵列加一个比较器给出 12 位。',[B('adc','pass',18.5,23,3,13,1.2,3.2)]],
 ['7. Digital calibration','7. 数字校准','Offset and gain errors are removed in logic.','在逻辑中消除失调与增益误差。',[B('dig','prot',10,17,12,16,1.2,2.4)]]]};
}
