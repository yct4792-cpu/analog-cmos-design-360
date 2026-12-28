#!/usr/bin/env python3
import re,json,os,html as H,hashlib,shutil
ROOT=os.path.dirname(os.path.abspath(__file__));S=ROOT+'/src/';C=ROOT+'/content/'
rd=lambda p:open(p,encoding='utf-8').read()
DATE='28 Dec 2026'
TITLE='Analog CMOS Design 360'

def brace(s,i):
    d=0
    for j in range(i,len(s)):
        if s[j]=='{':d+=1
        elif s[j]=='}':
            d-=1
            if d==0:return s[i+1:j],j+1
    raise ValueError('brace '+s)
def mk(s):
    """escape, then fractions, subscripts, superscripts"""
    s=H.escape(s.strip(),quote=False)
    while True:
        m=re.search(r'\\(f|overline)\{',s)
        if not m:break
        a,j=brace(s,m.end()-1)
        if m.group(1)=='f':
            b,k=brace(s,j)
            s=s[:m.start()]+'<span class="frac"><span>\x01'+a+'\x02</span><span>\x01'+b+'\x02</span></span>'+s[k:]
        else:s=s[:m.start()]+'<span style="text-decoration:overline">'+a+'</span>'+s[j:]
    s=s.replace('\x01','').replace('\x02','')
    for ch,tag in (('_','sub'),('^','sup')):
        while True:
            i=s.find(ch+'{')
            if i<0:break
            a,j=brace(s,i+1);s=s[:i]+f'<{tag}>{a}</{tag}>'+s[j:]
    s=re.sub(r'\^(−?-?\d+|T)',r'<sup>\1</sup>',s)
    s=re.sub(r'(?<=[A-Za-zµθΔσ])_([A-Za-z0-9]+)',r'<sub>\1</sub>',s)
    return s
def L2(en,zh):return f'<span class="en">{en}</span><span class="zh">{zh}</span>'
def bi(t):
    a=t.split(' || ')
    if len(a)==1:a=[a[0],a[0]]
    return L2(mk(a[0]),mk(a[1]))
LV={1:('Intro','入门'),2:('Engineer','工程'),3:('Advanced','进阶')}

def parse():
    chs=[]
    for f in sorted(os.listdir(C)):
        for block in re.split(r'^=== ',rd(C+f),flags=re.M)[1:]:
            lines=block.rstrip().split('\n')
            head=[x.strip() for x in lines[0].split('|')]
            cid,part=head[0].split()
            c=dict(id=cid,part=part,en=head[1],zh=head[2],rel=[],refs=[])
            out=[];mode=None;sec=False
            def close():
                nonlocal mode
                if mode=='ul':out.append('</ul>')
                elif mode=='ol':out.append('</ol>')
                elif mode=='pc':
                    out.append('<div class="pc">'+''.join(f'<div class="{k}"><h3>{L2(*t)}</h3><ul>'+''.join(f'<li>{x}</li>' for x in pc[k])+'</ul></div>' for k,t in (('pro',('Advantages','优点')),('con',('Disadvantages','缺点'))) if pc[k])+'</div>')
                elif mode=='tb':
                    cell=lambda x:L2(*[mk(y) for y in (x.split(' ^^ ')*2)[:2]]) if ' ^^ ' in x else mk(x)
                    out.append('<div class="tw"><table>'+''.join('<tr>'+''.join(f'<{"th" if i==0 else "td"}>{cell(x)}</{"th" if i==0 else "td"}>' for x in r)+'</tr>' for i,r in enumerate(tb))+'</table></div>')
                mode=None
            def open_(m):
                nonlocal mode
                if mode!=m:
                    close();mode=m
                    if m=='ul':out.append('<ul>')
                    if m=='ol':out.append('<ol class="flow">')
            pc={'pro':[],'con':[]};tb=[]
            for ln in lines[1:]:
                if not ln.strip():continue
                if ln.startswith('> '):a=ln[2:].split(' || ');c['lede_en']=mk(a[0]);c['lede_zh']=mk(a[1])
                elif ln.startswith('## '):
                    close()
                    if sec:out.append('</section>')
                    m=re.match(r'## (.*?) \[(\d)\]$',ln);t,l=m.group(1),int(m.group(2));sec=True
                    out.append(f'<section class="lvl{l}"><h2>{bi(t)}<span class="lv">{L2(*LV[l])}</span></h2>')
                elif ln.startswith('@ '):
                    close();a=ln[2:].split(' ',1);v=a[0];arg=a[1] if len(a)>1 else ''
                    if v in ('viz3d','sch'):out.append(f'<figure data-viz="{v}" data-arg="{H.escape(arg)}"></figure>')
                    else:out.append(f'<figure data-viz="{v}" data-arg="{H.escape(arg)}"></figure>')
                elif ln.startswith('rel '):
                    a=ln[4:].split(' ',1);en,zh=a[1].split(' || ');c['rel'].append([a[0],mk(en),mk(zh)])
                elif ln.startswith('ref '):c['refs']=ln[4:].split()
                elif ln.startswith('- '):open_('ul');out.append(f'<li>{bi(ln[2:])}</li>')
                elif re.match(r'\d+\. ',ln):open_('ol');out.append(f'<li>{bi(ln.split(" ",1)[1])}</li>')
                elif ln.startswith('$ '):
                    close();f_,note=ln[2:].split(' || ',1)
                    out.append(f'<div class="eq"><div class="f">{mk(f_)}</div><small>{bi(note)}</small></div>')
                elif ln.startswith('! '):close();out.append(f'<div class="note">{bi(ln[2:])}</div>')
                elif ln.startswith('* '):close();out.append(f'<div class="fact">{bi(ln[2:])}</div>')
                elif ln[:2] in ('+ ','~ '):
                    if mode!='pc':close();mode='pc';pc={'pro':[],'con':[]}
                    pc['pro' if ln[0]=='+' else 'con'].append(bi(ln[2:]))
                elif ln.startswith('| '):
                    if mode!='tb':close();mode='tb';tb=[]
                    tb.append([x.strip() for x in ln.strip()[1:-1].split(' | ')])
                elif ln.startswith('? '):
                    close();en,zh=ln[2:].split(' || ');q,a=en.split(' | ');qz,az=zh.split(' | ')
                    out.append(f'<details class="qa"><summary>{L2(mk(q),mk(qz))}</summary><p>{L2(mk(a),mk(az))}</p></details>')
                else:close();out.append(f'<p>{bi(ln)}</p>')
            close()
            if sec:out.append('</section>')
            c['html']=''.join(out);chs.append(c)
    return chs

PARTS={'start':['Start here','从这里开始','#1f5fd0'],'dev':['The transistor','晶体管','#6f42c1'],'amp':['Single-stage amplifiers','单级放大器','#087f5b'],'diff':['Differential pairs','差分对','#0b7285'],'mir':['Mirrors and references','电流镜与基准','#d9480f'],'freq':['Frequency response','频率响应','#b7791f'],'noise':['Noise and mismatch','噪声与失配','#a61e4d'],'fb':['Feedback and stability','反馈与稳定','#c92a2a'],'op':['Op amps','运算放大器','#364fc7'],'reg':['Power and monitors','电源与监控','#2b8a3e'],'sc':['Switches and filters','开关电容与滤波','#1971c2'],'conv':['Data converters','数据转换器','#7b2d8e'],'clk':['Comparators and clocks','比较器与时钟','#c2410c'],'rf':['RF and I/O','射频与接口','#0f766e'],'phys':['Layout to silicon','版图到硅片','#5c5f66'],'cap':['Capstone: full block','结业项目：整模块','#b02a37'],'ap':['Appendix','附录','#495057']}
SHORT={'start':['Start','入门'],'dev':['MOSFET','器件'],'amp':['Stages','单级'],'diff':['Diff pair','差分'],'mir':['Bias','偏置'],'freq':['Frequency','频响'],'noise':['Noise','噪声'],'fb':['Feedback','反馈'],'op':['Op amp','运放'],'reg':['Power','电源'],'sc':['SC','开关电容'],'conv':['ADC/DAC','转换器'],'clk':['Clocks','时钟'],'rf':['RF & I/O','射频接口'],'phys':['Silicon','版图硅片'],'cap':['Project','项目'],'ap':['Appendix','附录']}
SEC={'In plain words':['Intro','通俗'],'Structure':['Structure','结构'],'How it works':['How','原理']}
ORDER={'start':'what flow tradeoff path','dev':'semi mos iv second short caps smallsig gmid models modern passives','amp':'ampbasic cs csload inverter csdeg sf cg cascode foldcasc gmro','diff':'diffwhy diffpair diffsmall cmrr diffload gilbert','mir':'mirror cascmirror activeload ota5 biasref betamult startup bgr subbg biasdist','freq':'poles millereff csfreq sfcgfreq cascfreq difffreq octc','noise':'noisebasic devnoise inref noisestage noiseota ktc mismatch offset cancel linear','fb':'fbbasic fbtopo loading stability pm miller comp2','op':'opspec onestage twostage folded gainboost fdiff cmfb r2r outstage slew psrr opdesign1 opdesign2','reg':'ldo dcdc por tsense','sc':'switch sh bootstrap scamp scint sccmfb filt','conv':'convbasic dac flash sar pipeline sdm interleave','clk':'comparator latch ringosc lcvco phasenoise pll plldyn dll xtal','rf':'tia ctle lna mixer io','phys':'layout matchlayout parasitics latchup esd pvt reliab thermalx verify silicon','cap':'capspec capdevice capbias capota cappga capadc capverify','ap':'formulas problems interview videos glossary refs'}
TB='Behzad Razavi'
def book(k,t,a):return [k,t,a,'','c']
REFS=[
book('razavi','Design of Analog CMOS Integrated Circuits (2nd ed.)','B. Razavi, McGraw-Hill'),
book('gray','Analysis and Design of Analog Integrated Circuits','Gray, Hurst, Lewis, Meyer, Wiley'),
book('allen','CMOS Analog Circuit Design','Allen and Holberg, Oxford'),
book('carusone','Analog Integrated Circuit Design','Carusone, Johns, Martin, Wiley'),
book('johns','Analog Integrated Circuit Design (switched-capacitor and converter chapters)','Johns and Martin, Wiley'),
book('baker','CMOS: Circuit Design, Layout, and Simulation','R. J. Baker, Wiley-IEEE'),
book('sansen','Analog Design Essentials','W. Sansen, Springer'),
book('murmann','Systematic Design of Analog CMOS Circuits (gm/ID)','Jespers and Murmann, Cambridge, 2017'),
['silveira','A gm/ID based methodology for the design of CMOS analog circuits, JSSC 1996','Silveira, Flandre, Jespers','https://people.engr.tamu.edu/hoyos/courses/474/gm_ID_methodology_silveira_jssc_1996.pdf','s'],
book('loke','Analog/mixed-signal design in FinFET technologies (tutorials and talks)','A. L. S. Loke et al.'),
book('hastings','The Art of Analog Layout','A. Hastings, Prentice Hall'),
book('saint','IC Mask Design: Essential Layout Techniques','Saint and Saint, McGraw-Hill'),
book('gilbert','A precise four-quadrant multiplier with subnanosecond response, JSSC 1968','B. Gilbert'),
book('nauta','A CMOS transconductance-C filter technique for very high frequencies, JSSC 1992','B. Nauta'),
book('sooch','MOS cascode current mirror, US patent 4,550,284','N. Sooch'),
book('brokaw','A simple three-terminal IC bandgap reference, JSSC 1974','A. P. Brokaw'),
book('kujik','A precision reference voltage source, JSSC 1973','K. E. Kuijk'),
book('banba','A CMOS bandgap reference circuit with sub-1-V operation, JSSC 1999','Banba et al.'),
book('leung','A sub-1-V 15-ppm/°C CMOS bandgap voltage reference, JSSC 2002','Leung and Mok'),
book('miller','Dependence of the input impedance of a triode on the load in the plate circuit, 1920','J. M. Miller'),
book('lee','The Design of CMOS Radio-Frequency Integrated Circuits','T. H. Lee, Cambridge'),
book('bode','Network Analysis and Feedback Amplifier Design, 1945','H. W. Bode'),
book('black','Stabilized feedback amplifiers, 1934','H. S. Black'),
book('middlebrook','Measurement of loop gain in feedback systems, 1975','R. D. Middlebrook'),
book('tian','Striving for small-signal stability, IEEE Circuits and Devices, 2001','Tian, Visvanathan, Hantgan, Kundert'),
book('blackman','Effect of feedback on impedance, 1943','R. B. Blackman'),
book('solomon','The monolithic op amp: a tutorial study, JSSC 1974','J. E. Solomon'),
book('ahuja','An improved frequency compensation technique for CMOS operational amplifiers, JSSC 1983','B. K. Ahuja'),
book('leung2001','Analysis of multistage amplifier frequency compensation, TCAS-I 2001','Leung and Mok'),
book('enz','The design of low-noise op amps and the EKV model papers','C. Enz et al.'),
book('enztemes','Circuit techniques for reducing the effects of op-amp imperfections: autozeroing, CDS and chopper stabilization, Proc. IEEE 1996','Enz and Temes'),
book('krishnapura','Analog Integrated Circuit Design lecture course','N. Krishnapura, IIT Madras'),
book('pelgrom','Matching properties of MOS transistors, JSSC 1989','Pelgrom, Duinmaijer, Welbers'),
book('pelgrombook','Analog-to-Digital Conversion','M. Pelgrom, Springer'),
book('bult','A fast-settling CMOS op amp for SC circuits with 90-dB DC gain, JSSC 1990','Bult and Geelen'),
book('hogervorst','A compact power-efficient 3 V CMOS rail-to-rail input/output operational amplifier, JSSC 1994','Hogervorst et al.'),
book('monticelli','A quad CMOS single-supply op amp with rail-to-rail output swing, JSSC 1986','D. M. Monticelli'),
book('steyaert','Power supply rejection ratio in operational transconductance amplifiers, TCAS 1990','Steyaert and Sansen'),
['rm2','Analog IC Design with Low Dropout Regulators, 2nd ed.','G. A. Rincón-Mora, McGraw-Hill','https://rincon-mora.gatech.edu/publicat/books/ana-ldo2','s'],
['slva072','Technical Review of Low Dropout Voltage Regulator Operation and Performance (SLVA072)','Texas Instruments','https://edgeworker.ti.com/lit/pdf/slva072','s'],
book('erickson','Fundamentals of Power Electronics','Erickson and Maksimović, Springer'),
book('pertijs','Precision Temperature Sensors in CMOS Technology','Pertijs and Huijsing, Springer'),
book('abo','A 1.5-V, 10-bit, 14.3-MS/s CMOS pipeline analog-to-digital converter, JSSC 1999','Abo and Gray'),
book('schaumann','Design of Analog Filters','Schaumann and Van Valkenburg, Oxford'),
book('gregorian','Analog MOS Integrated Circuits for Signal Processing','Gregorian and Temes, Wiley'),
book('murmannadc','ADC performance survey (updated online) and mixed-signal course material','B. Murmann'),
book('vandenbosch','Current-steering DAC design and matching papers, JSSC','Van den Bosch, Steyaert, Sansen'),
book('mccreary','All-MOS charge redistribution analog-to-digital conversion techniques, JSSC 1975','McCreary and Gray'),
book('liu2010','A 10-bit 50-MS/s SAR ADC with a monotonic capacitor switching procedure, JSSC 2010','Liu, Chang, Huang, Lin'),
book('schreier','Understanding Delta-Sigma Data Converters','Pavan, Schreier, Temes, Wiley-IEEE'),
book('candy','Oversampling Delta-Sigma Data Converters (reprint volume)','Candy and Temes, IEEE Press'),
book('black1980','Time interleaved converter arrays, JSSC 1980','Black and Hodges'),
book('razavilatch','The StrongARM latch, IEEE Solid-State Circuits Magazine, 2015','B. Razavi'),
book('kobayashi','A current-controlled latch sense amplifier and a static power-saving input buffer, JSSC 1993','Kobayashi et al.'),
book('razavipll','Design of CMOS Phase-Locked Loops, 2020','B. Razavi, Cambridge'),
book('hajimiri','A general theory of phase noise in electrical oscillators, JSSC 1998','Hajimiri and Lee'),
book('leeson','A simple model of feedback oscillator noise spectrum, Proc. IEEE 1966','D. B. Leeson'),
book('gardner','Charge-pump phase-lock loops, IEEE Trans. Communications 1980','F. M. Gardner'),
book('maneatis','Low-jitter process-independent DLL and PLL based on self-biased techniques, JSSC 1996','J. G. Maneatis'),
book('vittozxtal','High-performance crystal oscillator circuits: theory and application, JSSC 1988','Vittoz, Degrauwe, Bitz'),
book('razavirf','RF Microelectronics (2nd ed.)','B. Razavi, Prentice Hall'),
book('razavitia','The transimpedance amplifier, IEEE Solid-State Circuits Magazine, 2019','B. Razavi'),
book('sackinger','Analysis and Design of Transimpedance Amplifiers for Optical Receivers','E. Säckinger, Wiley'),
book('razaviserdes','Design of Integrated Circuits for Optical Communications','B. Razavi, Wiley'),
book('dabral','Basic ESD and I/O Design','Dabral and Maloney, Wiley'),
book('weste','CMOS VLSI Design','Weste and Harris, Pearson'),
book('amerasekera','ESD in Silicon Integrated Circuits','Amerasekera and Duvvury, Wiley'),
book('jesd78','JESD78 IC latch-up test standard','JEDEC'),
book('jedec','Reliability qualification standards (JESD47 and related)','JEDEC'),
book('maricau','Analog IC Reliability in Nanometer CMOS','Maricau and Gielen, Springer'),
book('wu2013','Precision chopper instrumentation amplifier papers, JSSC','R. Wu, K. A. A. Makinwa, J. H. Huijsing'),
]
T='''threshold voltage|阈值电压|The gate-source voltage at which a channel forms.|开始形成沟道的栅源电压。|mos
overdrive|过驱动电压|V_GS minus the threshold voltage.|V_GS 减去阈值电压。|iv
saturation|饱和区|Region where current is set mainly by the gate voltage.|电流主要由栅压决定的区域。|iv
transconductance|跨导|Change in drain current per volt of gate voltage.|栅压每变 1 V 漏电流的变化。|smallsig
output resistance|输出电阻|How little current changes with drain voltage.|电流随漏压变化有多小。|smallsig
intrinsic gain|本征增益|gm times ro: the most one transistor can give.|gm 乘 ro：单管能给的最大增益。|short
body effect|体效应|Threshold rises when the source is above the body.|源极高于体极时阈值升高。|second
subthreshold|亚阈值|Operation below threshold, current exponential in gate voltage.|阈值以下，电流随栅压指数变化。|second
DIBL|漏致势垒降低|High drain voltage lowers the source barrier.|高漏压拉低源端势垒。|short
inversion coefficient|反型系数|Current relative to the weak/strong boundary.|相对弱/强反型分界的电流。|gmid
Miller effect|密勒效应|A capacitor across a gain stage appears multiplied.|跨接增益级的电容等效放大。|millereff
cascode|共源共栅|A common-gate device stacked to raise resistance.|叠放共栅管以提高电阻。|cascode
half circuit|半电路|Analysing one side of a symmetric circuit.|只分析对称电路的一半。|diffsmall
common mode|共模|The average of two signals.|两个信号的平均值。|diffwhy
CMRR|共模抑制比|Differential gain over unwanted common-mode gain.|差模增益与共模泄漏之比。|cmrr
PSRR|电源抑制比|How much supply ripple is rejected.|对电源纹波的抑制。|psrr
current mirror|电流镜|Copies a current using equal gate voltages.|用相同栅压复制电流。|mirror
bandgap|带隙基准|A reference combining rising and falling temperature terms.|正负温度系数相加的基准。|bgr
PTAT|正温度系数|Proportional to absolute temperature.|与绝对温度成正比。|bgr
CTAT|负温度系数|Falls as temperature rises.|随温度升高而下降。|bgr
mismatch|失配|Random difference between identical-drawn devices.|画得一样的器件间的随机差异。|mismatch
offset|失调|Input voltage needed to balance a circuit.|使电路平衡所需的输入电压。|offset
flicker noise|闪烁噪声|Noise that grows at low frequency (1/f).|低频增大的噪声（1/f）。|devnoise
thermal noise|热噪声|White noise from random carrier motion.|载流子热运动的白噪声。|devnoise
kT/C noise|kT/C 噪声|Total noise sampled on a capacitor.|采样到电容上的总噪声。|ktc
loop gain|环路增益|Gain once round the feedback loop.|沿反馈环一圈的增益。|fbbasic
phase margin|相位裕度|How far the phase is from −180° where gain is one.|增益为 1 处相位离 −180° 的距离。|stability
dominant pole|主极点|The lowest pole, which sets the roll-off.|最低的极点，决定增益下降。|poles
unity-gain frequency|单位增益频率|Where loop gain falls to 0 dB.|环路增益降到 0 dB 的频率。|poles
slew rate|压摆率|Fastest rate of change, current over capacitance.|最大变化速率＝电流/电容。|slew
CMFB|共模反馈|Loop that sets the average output level.|确定输出平均电平的环路。|cmfb
chopping|斩波|Modulating the signal above offset and 1/f noise.|把信号调制到失调与 1/f 之上。|cancel
charge injection|电荷注入|Channel charge pushed onto a capacitor at turn-off.|关断时沟道电荷注入电容。|switch
aliasing|混叠|High frequencies folding down after sampling.|采样后高频折叠到低频。|convbasic
quantisation noise|量化噪声|Error from rounding to discrete levels.|取整到离散电平的误差。|convbasic
ENOB|有效位数|Resolution including noise and distortion.|计入噪声失真后的分辨率。|convbasic
oversampling|过采样|Sampling far above twice the bandwidth.|远高于两倍带宽采样。|sdm
metastability|亚稳态|A latch not deciding in time.|锁存器未能按时判决。|latch
phase noise|相位噪声|Random frequency jitter seen in the spectrum.|频谱上的随机频率抖动。|phasenoise
jitter|抖动|Timing uncertainty of edges.|边沿时间不确定性。|phasenoise
charge pump|电荷泵|Switched circuit that moves packets of charge.|搬运电荷包的开关电路。|pll
latch-up|闩锁|A parasitic thyristor shorting the supply.|寄生晶闸管使电源短路。|latchup
electromigration|电迁移|Metal atoms pushed by current until voids form.|电流推动金属原子形成空洞。|reliab
Monte Carlo|蒙特卡洛|Repeated simulation with random variation.|随机扰动的反复仿真。|pvt
common centroid|共质心|Layout where two devices share one centre.|两器件重心重合的版图。|matchlayout'''
TERMS=[x.split('|') for x in T.split('\n')]

def main():
    ch=parse();byid={c['id']:c for c in ch}
    order=[i for p in PARTS for i in ORDER[p].split()]
    miss=set(order)-set(byid);extra=set(byid)-set(order)
    assert not miss and not extra and len(order)==len(ch),(miss,extra,len(order),len(ch))
    ch=[byid[i] for i in order]
    keys={r[0] for r in REFS};bad=[]
    for n,c in enumerate(ch):
        c['n']=n+1
        assert c['part'] in PARTS and c.get('lede_en'),c['id']
        for r in c['rel']:
            if r[0] not in byid:bad.append((c['id'],r[0]))
        c['rel']=[r for r in c['rel'] if r[0] in byid]
        for k in c['refs']:assert k in keys,(c['id'],k)
    if bad:print('dropped related links',bad)
    used={k for c in ch for k in c['refs']}
    bk=dict(date=DATE,parts=PARTS,refs=[r for r in REFS if r[0] in used],ch=ch)
    core=rd(S+'core.js');mat,rest=rd(S+'models.js').split('/*CORE*/')
    helpers=rd(S+'helpers.js')
    ui=rd(S+'ui.js').replace('__TERMS__',json.dumps(TERMS,ensure_ascii=False)).replace('__SHORT__',json.dumps(SHORT,ensure_ascii=False)).replace('__SEC__',json.dumps(SEC,ensure_ascii=False))
    router=rd(S+'router.js')
    a=router.index('function home(){');b=router.index('W.refs=')
    router=router[:a]+rd(S+'home.js')+router[b:]
    for x,y in (("'s360_'","'acd360_'"),("let sel='nanosheet';","let sel='mos';"),("!['rm','ap'].includes(p)","p!=='ap'"),("'Semiconductor Technology 360'","'"+TITLE+"'"),
                ("W.map=fig=>{","W.glossary=fig=>{fig.outerHTML='<div class=\"tw\"><table>'+TERMS.map(t=>`<tr><th>${L2(t[0],t[1])}</th><td>${L2(t[2],t[3])} <a href=\"#${t[4]}\">→</a></td></tr>`).join('')+'</table></div>'};\nW.map=fig=>{")):
        assert x in router,x
        router=router.replace(x,y)
    js='\n'.join(['const BOOK='+json.dumps(bk,ensure_ascii=False,separators=(',',':')).replace('</','<\\/')+';',mat,core,rest,helpers,rd(S+'viz3d.js') if 'W.viz3d' not in helpers else '',rd(S+'story.js') if False else '',rd(S+'schem.js'),rd(S+'schem2.js'),rd(S+'models2.js'),rd(S+'widgets.js'),rd(S+'story.js'),rd(S+'widgets2.js'),ui,router])
    css=rd(S+'base.css')+rd(S+'extra.css')
    body=rd(S+'body.html')
    desc='An interactive bilingual (English and Chinese) visual textbook on analog CMOS integrated circuit design, from the MOSFET through amplifiers, current mirrors, noise, feedback, op amps, data converters, PLLs and layout to a full signal-chain project, with circuit diagrams, simulators and lecture video links.'
    def page(pwa):
        head=f'''<!DOCTYPE html>
<html lang="zh-CN" data-lang="both">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<meta name="referrer" content="strict-origin-when-cross-origin">
<title>{TITLE}</title>
<meta name="claude:search" content="{desc}">
<meta name="theme-color" content="#ffffff">
<meta name="apple-mobile-web-app-capable" content="yes">
<meta name="mobile-web-app-capable" content="yes">
<meta name="apple-mobile-web-app-title" content="Analog 360">
'''
        if pwa:head+='<link rel="manifest" href="manifest.webmanifest">\n<link rel="icon" href="icon-192.png">\n<link rel="apple-touch-icon" href="apple-touch-icon.png">\n'
        tail="<script>if('serviceWorker' in navigator&&location.protocol.startsWith('http'))navigator.serviceWorker.register('sw.js').catch(()=>{});</script>\n" if pwa else ''
        return head+f'<style>{css}</style>\n</head>\n<body>\n{body}\n<script>\n{js}\n</script>\n{tail}</body>\n</html>\n'
    os.makedirs(ROOT+'/app',exist_ok=True)
    open(ROOT+'/analog-cmos-360.html','w',encoding='utf-8').write(page(False))
    app=page(True);open(ROOT+'/app/index.html','w',encoding='utf-8').write(app)
    v=hashlib.sha1(app.encode()).hexdigest()[:8]
    open(ROOT+'/app/manifest.webmanifest','w').write(json.dumps({"name":TITLE,"short_name":"Analog 360","start_url":"./","scope":"./","display":"standalone","background_color":"#ffffff","theme_color":"#ffffff","icons":[{"src":"icon-192.png","sizes":"192x192","type":"image/png"},{"src":"icon-512.png","sizes":"512x512","type":"image/png"},{"src":"icon-mask-512.png","sizes":"512x512","type":"image/png","purpose":"maskable"}]},indent=1))
    open(ROOT+'/app/sw.js','w').write('''// offline cache: serve from cache, refresh in the background
const C='acd-360-%s';
const CORE=["./","index.html","manifest.webmanifest","icon-192.png","icon-512.png"];
self.addEventListener('install',e=>{e.waitUntil(caches.open(C).then(c=>c.addAll(CORE)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k.startsWith('acd-360-')&&k!==C).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{const u=new URL(e.request.url);if(e.request.method!=='GET'||u.origin!==location.origin)return;
 e.respondWith(caches.open(C).then(c=>c.match(e.request,{ignoreSearch:true}).then(hit=>{const net=fetch(e.request).then(r=>{if(r&&r.ok)c.put(e.request,r.clone());return r}).catch(()=>hit);return hit||net})))});
'''%v)
    icons()
    nv=sum(c['html'].count('data-viz="yt"') for c in ch)
    print(len(ch),'chapters',nv,'video embeds',os.path.getsize(ROOT+'/analog-cmos-360.html'),'bytes')

def icons():
    from PIL import Image,ImageDraw,ImageFont
    def draw(n,pad):
        im=Image.new('RGB',(1024,1024),(31,95,208));d=ImageDraw.Draw(im)
        s=lambda v:int(512+(v-512)*(1-pad))
        L=lambda pts,w=42:d.line([(s(x),s(y)) for x,y in pts],fill='white',width=int(w*(1-pad)),joint='curve')
        # op-amp triangle
        L([(330,200),(330,600),(720,400),(330,200),(330,220)]);L([(180,300),(330,300)]);L([(180,500),(330,500)]);L([(720,400),(870,400)])
        L([(385,310),(455,310)],30);L([(420,275),(420,345)],30);L([(385,490),(455,490)],30)
        d.ellipse([s(850),s(370),s(910),s(430)],fill=(255,190,40))
        try:f=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',int(150*(1-pad)))
        except Exception:f=ImageFont.load_default(int(150*(1-pad)))
        d.text((512,s(800)),'ANALOG 360',font=f,fill='white',anchor='mm')
        return im.resize((n,n),Image.LANCZOS)
    draw(192,0).save(ROOT+'/app/icon-192.png');draw(512,0).save(ROOT+'/app/icon-512.png');draw(512,.22).save(ROOT+'/app/icon-mask-512.png');draw(180,0).save(ROOT+'/app/apple-touch-icon.png')
main()
