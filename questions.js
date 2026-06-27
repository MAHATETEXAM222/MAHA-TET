// ============================================================
//  MAHA TET MOCK TEST — MATHS ONLY QUESTION BANK (3 Papers)
// ============================================================
//  HOW TO EDIT:
//  ➤ Each question: { question, options (array of 4), answer (0-3 index) }
//  ➤ For diagrams, embed <svg> or <div class="diagram"> in the question string.
//  ➤ 30 questions per paper. All Mathematics.
// ============================================================

// ── SVG Helpers ──────────────────────────────────────────────

function svgTriangle(base, height, labels) {
  return `<div class="diagram-container">
    <svg viewBox="0 0 220 180" class="geo-diagram">
      <polygon points="110,15 20,165 200,165" fill="none" stroke="#ff8a50" stroke-width="2.5"/>
      <text x="110" y="10" text-anchor="middle" fill="#9498b3" font-size="13">${labels.top||'A'}</text>
      <text x="10" y="178" text-anchor="middle" fill="#9498b3" font-size="13">${labels.left||'B'}</text>
      <text x="210" y="178" text-anchor="middle" fill="#9498b3" font-size="13">${labels.right||'C'}</text>
      ${base?`<text x="110" y="180" text-anchor="middle" fill="#ff8a50" font-size="12">${base}</text>`:''}
      ${height?`<line x1="110" y1="15" x2="110" y2="165" stroke="#534bae" stroke-width="1.5" stroke-dasharray="5,5"/>
      <text x="125" y="95" fill="#534bae" font-size="12">${height}</text>`:''}
    </svg></div>`;
}

function svgCircle(radius) {
  return `<div class="diagram-container">
    <svg viewBox="0 0 200 200" class="geo-diagram">
      <circle cx="100" cy="100" r="75" fill="none" stroke="#ff8a50" stroke-width="2.5"/>
      <circle cx="100" cy="100" r="3" fill="#ff8a50"/>
      <line x1="100" y1="100" x2="175" y2="100" stroke="#534bae" stroke-width="2" stroke-dasharray="5,5"/>
      <text x="138" y="93" fill="#534bae" font-size="13">${radius}</text>
      <text x="100" y="115" text-anchor="middle" fill="#9498b3" font-size="12">O</text>
    </svg></div>`;
}

function svgRectangle(w, h) {
  return `<div class="diagram-container">
    <svg viewBox="0 0 240 160" class="geo-diagram">
      <rect x="30" y="20" width="180" height="110" fill="none" stroke="#ff8a50" stroke-width="2.5" rx="2"/>
      <text x="120" y="148" text-anchor="middle" fill="#ff8a50" font-size="13">${w}</text>
      <text x="220" y="78" text-anchor="start" fill="#534bae" font-size="13">${h}</text>
      <text x="25" y="17" fill="#9498b3" font-size="12">A</text>
      <text x="213" y="17" fill="#9498b3" font-size="12">B</text>
      <text x="213" y="145" fill="#9498b3" font-size="12">C</text>
      <text x="25" y="145" fill="#9498b3" font-size="12">D</text>
    </svg></div>`;
}

function svgBarChart(data, title) {
  const maxVal = Math.max(...data.map(d=>d.value));
  const barW=36, gap=18;
  const chartW = data.length*(barW+gap)+60, chartH=180;
  const barArea=130;
  let bars='';
  data.forEach((d,i)=>{
    const bh=(d.value/maxVal)*barArea;
    const x=50+i*(barW+gap), y=chartH-30-bh;
    bars+=`<rect x="${x}" y="${y}" width="${barW}" height="${bh}" fill="${d.color||'#ff8a50'}" rx="3" opacity="0.85"/>`;
    bars+=`<text x="${x+barW/2}" y="${y-5}" text-anchor="middle" fill="#e8e8f0" font-size="11" font-weight="600">${d.value}</text>`;
    bars+=`<text x="${x+barW/2}" y="${chartH-10}" text-anchor="middle" fill="#9498b3" font-size="10">${d.label}</text>`;
  });
  return `<div class="diagram-container">
    <svg viewBox="0 0 ${chartW} ${chartH}" class="chart-diagram">
      <text x="${chartW/2}" y="15" text-anchor="middle" fill="#9498b3" font-size="12" font-weight="600">${title}</text>
      <line x1="45" y1="25" x2="45" y2="${chartH-25}" stroke="#3a3f5c" stroke-width="1.5"/>
      <line x1="45" y1="${chartH-25}" x2="${chartW-10}" y2="${chartH-25}" stroke="#3a3f5c" stroke-width="1.5"/>
      ${bars}
    </svg></div>`;
}

function svgPieChart(slices, title) {
  let paths='', startAngle=0;
  const cx=100,cy=105,r=70;
  let legendY=20;
  slices.forEach(s=>{
    const angle=(s.value/100)*360;
    const endAngle=startAngle+angle;
    const x1=cx+r*Math.cos((startAngle-90)*Math.PI/180);
    const y1=cy+r*Math.sin((startAngle-90)*Math.PI/180);
    const x2=cx+r*Math.cos((endAngle-90)*Math.PI/180);
    const y2=cy+r*Math.sin((endAngle-90)*Math.PI/180);
    const large=angle>180?1:0;
    paths+=`<path d="M${cx},${cy} L${x1},${y1} A${r},${r} 0 ${large},1 ${x2},${y2} Z" fill="${s.color}" opacity="0.8"/>`;
    paths+=`<rect x="215" y="${legendY}" width="12" height="12" fill="${s.color}" rx="2"/>`;
    paths+=`<text x="232" y="${legendY+10}" fill="#9498b3" font-size="10">${s.label} (${s.value}%)</text>`;
    legendY+=20;
    startAngle=endAngle;
  });
  return `<div class="diagram-container">
    <svg viewBox="0 0 340 210" class="chart-diagram">
      <text x="100" y="14" text-anchor="middle" fill="#9498b3" font-size="12" font-weight="600">${title}</text>
      ${paths}
    </svg></div>`;
}

function svgLineChart(points, labels, title, yLabel) {
  const maxVal=Math.max(...points);
  const chartW=300,chartH=170;
  const padL=45,padR=15,padT=30,padB=35;
  const areaW=chartW-padL-padR, areaH=chartH-padT-padB;
  let polyline='', dots='', xLabels='';
  points.forEach((p,i)=>{
    const x=padL+(i/(points.length-1))*areaW;
    const y=padT+areaH-(p/maxVal)*areaH;
    polyline+=`${x},${y} `;
    dots+=`<circle cx="${x}" cy="${y}" r="4" fill="#ff8a50" stroke="#1a1d2e" stroke-width="2"/>`;
    dots+=`<text x="${x}" y="${y-10}" text-anchor="middle" fill="#e8e8f0" font-size="10" font-weight="600">${p}</text>`;
    xLabels+=`<text x="${x}" y="${chartH-8}" text-anchor="middle" fill="#9498b3" font-size="9">${labels[i]}</text>`;
  });
  return `<div class="diagram-container">
    <svg viewBox="0 0 ${chartW} ${chartH}" class="chart-diagram">
      <text x="${chartW/2}" y="16" text-anchor="middle" fill="#9498b3" font-size="12" font-weight="600">${title}</text>
      <line x1="${padL}" y1="${padT}" x2="${padL}" y2="${chartH-padB}" stroke="#3a3f5c" stroke-width="1.5"/>
      <line x1="${padL}" y1="${chartH-padB}" x2="${chartW-padR}" y2="${chartH-padB}" stroke="#3a3f5c" stroke-width="1.5"/>
      <polyline points="${polyline}" fill="none" stroke="#ff8a50" stroke-width="2.5" stroke-linejoin="round"/>
      ${dots} ${xLabels}
    </svg></div>`;
}

// ============================================================
//  ALL TEST PAPERS — MATHS ONLY
// ============================================================

const ALL_PAPERS = [

// ████████████████████████████████████████████████████████████
//  PAPER 1 — Basic Maths (अंकगणित)
// ████████████████████████████████████████████████████████████
{
  id:'paper1',
  title:'Paper 1 — Basic Maths',
  titleMr:'पेपर १ — मूलभूत गणित',
  description:'Arithmetic, basic geometry, fractions, LCM/HCF, percentages, and number system.',
  difficulty:'Easy',
  difficultyColor:'#00c853',
  icon:'📗',
  questions:[
    {question:"252 चे अविभाज्य गुणनखंड (Prime Factorization) काय आहे?",
     options:["2² × 3² × 7","2 × 3³ × 7","2² × 3 × 7²","2³ × 3 × 7"], answer:0},

    {question:"LCM (12, 18) किती आहे?",
     options:["6","36","72","216"], answer:1},

    {question:"HCF (24, 36) किती आहे?",
     options:["6","12","18","24"], answer:1},

    {question:"0.75 चा अपूर्णांक (fraction) रूपात काय होतो?",
     options:["1/2","3/4","2/3","4/5"], answer:1},

    {question:"√144 किती आहे?",
     options:["11","12","13","14"], answer:1},

    {question:"एका त्रिकोणाच्या तीन कोनांची बेरीज किती असते?",
     options:["90°","180°","270°","360°"], answer:1},

    {question:"जर एका वर्तुळाची त्रिज्या 7 सेमी असेल, तर त्याची परिघ (circumference) किती? (π = 22/7)"+svgCircle('7 cm'),
     options:["44 सेमी","22 सेमी","154 सेमी","88 सेमी"], answer:0},

    {question:"खालील आयताचे क्षेत्रफळ किती आहे?"+svgRectangle('15 cm','8 cm'),
     options:["120 चौ.सेमी","46 चौ.सेमी","60 चौ.सेमी","92 चौ.सेमी"], answer:0},

    {question:"खालील त्रिकोणाचे क्षेत्रफळ काय आहे?"+svgTriangle('12 cm','h = 8 cm',{top:'A',left:'B',right:'C'}),
     options:["48 चौ.सेमी","96 चौ.सेमी","36 चौ.सेमी","24 चौ.सेमी"], answer:0},

    {question:"125 चा 20% किती?",
     options:["20","25","30","15"], answer:1},

    {question:"3/5 + 1/5 = ?",
     options:["4/10","4/5","2/5","1"], answer:1},

    {question:"जर x + 5 = 12, तर x = ?",
     options:["5","6","7","8"], answer:2},

    {question:"एका चौरसाची बाजू 9 सेमी आहे. त्याचा परिमिती किती?",
     options:["18 सेमी","27 सेमी","36 सेमी","81 सेमी"], answer:2},

    {question:"56 ÷ 8 = ?",
     options:["6","7","8","9"], answer:1},

    {question:"(-3) × (-4) = ?",
     options:["-12","12","-7","7"], answer:1},

    {question:"1000 मध्ये किती शून्य (zeros) आहेत?",
     options:["2","3","4","1"], answer:1},

    {question:"एका समभुज त्रिकोणाच्या प्रत्येक कोनाचे माप किती?",
     options:["45°","60°","90°","120°"], answer:1},

    {question:"2³ = ?",
     options:["6","8","9","16"], answer:1},

    {question:"एका वर्गाचे क्षेत्रफळ 49 चौ.सेमी आहे. बाजूची लांबी किती?",
     options:["6 सेमी","7 सेमी","8 सेमी","9 सेमी"], answer:1},

    {question:"45 आणि 60 यांचा LCM किती?",
     options:["90","120","180","360"], answer:2},

    {question:"खालीलपैकी कोणती संख्या अविभाज्य (prime) आहे?",
     options:["15","21","23","27"], answer:2},

    {question:"एक वस्तू ₹200 ला विकत घेऊन ₹250 ला विकली. नफा टक्के किती?",
     options:["20%","25%","30%","50%"], answer:1},

    {question:"1/2 + 1/3 = ?",
     options:["2/5","5/6","1/6","2/6"], answer:1},

    {question:"एका आयताची लांबी 12 सेमी आणि रुंदी 5 सेमी. परिमिती किती?",
     options:["34 सेमी","60 सेमी","17 सेमी","24 सेमी"], answer:0},

    {question:"100 पर्यंतच्या सम संख्यांची बेरीज किती?",
     options:["2500","2550","5050","5000"], answer:1},

    {question:"जर 3x = 21, तर x = ?",
     options:["5","6","7","8"], answer:2},

    {question:"एका वर्तुळाचा व्यास 14 सेमी. क्षेत्रफळ किती? (π = 22/7)",
     options:["154 चौ.सेमी","308 चौ.सेमी","616 चौ.सेमी","44 चौ.सेमी"], answer:0},

    {question:"रोमन अंकात XLIV म्हणजे किती?",
     options:["44","46","54","64"], answer:0},

    {question:"5! (5 factorial) किती आहे?",
     options:["60","100","120","720"], answer:2},

    {question:"दोन समांतर रेषा तिर्यक रेषेने छेदल्यास एकांतर कोन (Alternate angles) असतात:",
     options:["समान","भिन्न","पूरक","संपूरक"], answer:0}
  ]
},

// ████████████████████████████████████████████████████████████
//  PAPER 2 — Intermediate Maths (भूमिती + बीजगणित)
// ████████████████████████████████████████████████████████████
{
  id:'paper2',
  title:'Paper 2 — Intermediate Maths',
  titleMr:'पेपर २ — मध्यम गणित',
  description:'Geometry with diagrams, algebra, mensuration, trigonometry basics, and coordinate geometry.',
  difficulty:'Medium',
  difficultyColor:'#ffc107',
  icon:'📙',
  questions:[
    {question:"समद्विभुज त्रिकोण: AB = AC = 10 सेमी, BC = 12 सेमी. क्षेत्रफळ किती?"+
      `<div class="diagram-container"><svg viewBox="0 0 220 190" class="geo-diagram">
        <polygon points="110,15 20,175 200,175" fill="none" stroke="#ff8a50" stroke-width="2.5"/>
        <text x="110" y="10" text-anchor="middle" fill="#9498b3" font-size="13">A</text>
        <text x="10" y="188" fill="#9498b3" font-size="13">B</text>
        <text x="210" y="188" fill="#9498b3" font-size="13">C</text>
        <text x="55" y="90" fill="#ff8a50" font-size="12">10</text>
        <text x="155" y="90" fill="#ff8a50" font-size="12">10</text>
        <text x="110" y="192" text-anchor="middle" fill="#534bae" font-size="12">12 cm</text>
        <line x1="110" y1="15" x2="110" y2="175" stroke="#534bae" stroke-width="1.5" stroke-dasharray="5,5"/>
        <text x="118" y="100" fill="#534bae" font-size="11">h</text>
      </svg></div>`,
     options:["48 चौ.सेमी","60 चौ.सेमी","96 चौ.सेमी","120 चौ.सेमी"], answer:0},

    {question:"अर्धवर्तुळाचे क्षेत्रफळ किती? (त्रिज्या = 14 सेमी, π = 22/7)"+
      `<div class="diagram-container"><svg viewBox="0 0 220 140" class="geo-diagram">
        <path d="M 30,120 A 80,80 0 0,1 190,120" fill="rgba(255,138,80,0.15)" stroke="#ff8a50" stroke-width="2.5"/>
        <line x1="30" y1="120" x2="190" y2="120" stroke="#ff8a50" stroke-width="2.5"/>
        <circle cx="110" cy="120" r="3" fill="#534bae"/>
        <line x1="110" y1="120" x2="190" y2="120" stroke="#534bae" stroke-width="1.5" stroke-dasharray="5,5"/>
        <text x="150" y="115" fill="#534bae" font-size="12">14 cm</text>
        <text x="110" y="135" text-anchor="middle" fill="#9498b3" font-size="11">O</text>
      </svg></div>`,
     options:["308 चौ.सेमी","154 चौ.सेमी","616 चौ.सेमी","77 चौ.सेमी"], answer:0},

    {question:"समांतरभुज चौकोन: पाया = 20 सेमी, उंची = 9 सेमी. क्षेत्रफळ?"+
      `<div class="diagram-container"><svg viewBox="0 0 260 140" class="geo-diagram">
        <polygon points="50,110 230,110 195,30 15,30" fill="none" stroke="#ff8a50" stroke-width="2.5"/>
        <text x="140" y="128" text-anchor="middle" fill="#ff8a50" font-size="12">20 cm</text>
        <line x1="50" y1="30" x2="50" y2="110" stroke="#534bae" stroke-width="1.5" stroke-dasharray="5,5"/>
        <text x="30" y="75" fill="#534bae" font-size="12">9 cm</text>
      </svg></div>`,
     options:["180 चौ.सेमी","58 चौ.सेमी","90 चौ.सेमी","360 चौ.सेमी"], answer:0},

    {question:"समचतुर्भुज (Rhombus): d₁ = 16 सेमी, d₂ = 10 सेमी. क्षेत्रफळ?"+
      `<div class="diagram-container"><svg viewBox="0 0 200 180" class="geo-diagram">
        <polygon points="100,10 190,90 100,170 10,90" fill="none" stroke="#ff8a50" stroke-width="2.5"/>
        <line x1="100" y1="10" x2="100" y2="170" stroke="#534bae" stroke-width="1.5" stroke-dasharray="5,5"/>
        <line x1="10" y1="90" x2="190" y2="90" stroke="#534bae" stroke-width="1.5" stroke-dasharray="5,5"/>
        <text x="55" y="85" fill="#ff8a50" font-size="11">d₂=10</text>
        <text x="103" y="50" fill="#ff8a50" font-size="11">d₁=16</text>
      </svg></div>`,
     options:["80 चौ.सेमी","160 चौ.सेमी","60 चौ.सेमी","26 चौ.सेमी"], answer:0},

    {question:"समभुज त्रिकोणाची बाजू 6 सेमी. क्षेत्रफळ किती? (√3 ≈ 1.73)",
     options:["15.57 चौ.सेमी","18 चौ.सेमी","9√3 चौ.सेमी","A आणि C दोन्ही"], answer:3},

    {question:"दोन समकेंद्री वर्तुळे: R = 10 सेमी, r = 6 सेमी. कंकणाकार क्षेत्रफळ? (π = 3.14)"+
      `<div class="diagram-container"><svg viewBox="0 0 200 200" class="geo-diagram">
        <circle cx="100" cy="100" r="75" fill="none" stroke="#ff8a50" stroke-width="2"/>
        <circle cx="100" cy="100" r="45" fill="none" stroke="#534bae" stroke-width="2"/>
        <circle cx="100" cy="100" r="3" fill="#9498b3"/>
        <line x1="100" y1="100" x2="175" y2="100" stroke="#ff8a50" stroke-width="1" stroke-dasharray="4,4"/>
        <text x="140" y="95" fill="#ff8a50" font-size="11">R=10</text>
        <line x1="100" y1="100" x2="100" y2="55" stroke="#534bae" stroke-width="1" stroke-dasharray="4,4"/>
        <text x="105" y="75" fill="#534bae" font-size="11">r=6</text>
      </svg></div>`,
     options:["200.96 चौ.सेमी","100.48 चौ.सेमी","314 चौ.सेमी","113.04 चौ.सेमी"], answer:0},

    {question:"घनाची (Cube) बाजू = 5 सेमी. एकूण पृष्ठफळ?",
     options:["150 चौ.सेमी","125 चौ.सेमी","250 चौ.सेमी","75 चौ.सेमी"], answer:0},

    {question:"जर tan θ = 3/4 तर sin θ = ?",
     options:["3/5","4/5","3/4","5/3"], answer:0},

    {question:"2x + 3y = 12 आणि x − y = 1 : x = ?",
     options:["3","2","4","1"], answer:0},

    {question:"AB ∥ CD, तिर्यक रेषा PQ. ∠APQ = 65° तर ∠PQD = ?"+
      `<div class="diagram-container"><svg viewBox="0 0 280 160" class="geo-diagram">
        <line x1="20" y1="40" x2="260" y2="40" stroke="#ff8a50" stroke-width="2"/>
        <line x1="20" y1="120" x2="260" y2="120" stroke="#ff8a50" stroke-width="2"/>
        <line x1="80" y1="10" x2="200" y2="150" stroke="#534bae" stroke-width="2"/>
        <text x="15" y="35" fill="#9498b3" font-size="12">A</text>
        <text x="260" y="35" fill="#9498b3" font-size="12">B</text>
        <text x="15" y="135" fill="#9498b3" font-size="12">C</text>
        <text x="260" y="135" fill="#9498b3" font-size="12">D</text>
        <text x="120" y="35" fill="#00c853" font-size="12">65°</text>
      </svg></div>`,
     options:["65°","115°","25°","90°"], answer:1},

    {question:"x² − 5x + 6 = 0 चे मूळ (roots) कोणती?",
     options:["2, 3","1, 6","-2, -3","3, -2"], answer:0},

    {question:"(a + b)² = ?",
     options:["a² + b²","a² + 2ab + b²","a² − 2ab + b²","a² + ab + b²"], answer:1},

    {question:"एका शंकूची (Cone) त्रिज्या = 7 सेमी, तिरकी उंची = 25 सेमी. वक्रपृष्ठफळ? (π = 22/7)",
     options:["550 चौ.सेमी","350 चौ.सेमी","1100 चौ.सेमी","154 चौ.सेमी"], answer:0},

    {question:"sin 30° = ?",
     options:["1/2","√3/2","1/√2","1"], answer:0},

    {question:"cos 60° = ?",
     options:["1/2","√3/2","0","1"], answer:0},

    {question:"दोन बिंदू A(2, 3) आणि B(6, 6) मधील अंतर किती?",
     options:["5","7","4","6"], answer:0},

    {question:"x² + y² = 25 हे कोणते वक्र दर्शवते?",
     options:["रेषा","वर्तुळ","परवलय","दीर्घवृत्त"], answer:1},

    {question:"एका दंडगोलाची (Cylinder) त्रिज्या = 7 सेमी, उंची = 10 सेमी. आयतन? (π = 22/7)",
     options:["1540 घन सेमी","1078 घन सेमी","2156 घन सेमी","770 घन सेमी"], answer:0},

    {question:"tan 45° = ?",
     options:["0","1","√3","1/√3"], answer:1},

    {question:"3x + 2 = 17 : x = ?",
     options:["3","4","5","6"], answer:2},

    {question:"एका समलंब चतुर्भुजाच्या (Trapezium) समांतर बाजू 8 सेमी आणि 12 सेमी, उंची 5 सेमी. क्षेत्रफळ?",
     options:["50 चौ.सेमी","100 चौ.सेमी","40 चौ.सेमी","60 चौ.सेमी"], answer:0},

    {question:"जर log₁₀ 100 = x, तर x = ?",
     options:["1","2","10","100"], answer:1},

    {question:"अंकगणित श्रेणी: 3, 7, 11, 15, ... चा 10वा पद?",
     options:["39","43","35","41"], answer:0},

    {question:"sin²θ + cos²θ = ?",
     options:["0","1","2","sin 2θ"], answer:1},

    {question:"बिंदू (3, 4) आणि (−1, 2) मधून जाणाऱ्या रेषेचा ढाल (slope) किती?",
     options:["1/2","2","−1/2","−2"], answer:0},

    {question:"एका गोलाची (Sphere) त्रिज्या = 3 सेमी. आयतन? (π = 22/7)",
     options:["113.14 घन सेमी","36π घन सेमी","904.32 घन सेमी","28.26 घन सेमी"], answer:1},

    {question:"(x − 3)(x + 5) विस्तार करा:",
     options:["x² + 2x − 15","x² − 2x − 15","x² + 2x + 15","x² − 8x − 15"], answer:0},

    {question:"90° कोनाला काय म्हणतात?",
     options:["न्यूनकोन","काटकोन","विशालकोन","ऋजुकोन"], answer:1},

    {question:"√(64 + 36) = ?",
     options:["10","14","8","12"], answer:0},

    {question:"चतुर्भुजाच्या सर्व कोनांची बेरीज किती?",
     options:["180°","270°","360°","540°"], answer:2}
  ]
},

// ████████████████████████████████████████████████████████████
//  PAPER 3 — Advanced Maths (आलेख + उच्च भूमिती)
// ████████████████████████████████████████████████████████████
{
  id:'paper3',
  title:'Paper 3 — Advanced Maths',
  titleMr:'पेपर ३ — उच्च गणित',
  description:'Data interpretation from graphs/charts, complex geometry, probability, profit-loss, and compound interest.',
  difficulty:'Hard',
  difficultyColor:'#ff1744',
  icon:'📕',
  questions:[
    {question:"खालील तक्त्यावरून, कोणत्या विभागात सर्वाधिक विक्री झाली?"+
      svgBarChart([
        {label:'Q1', value:45, color:'#534bae'},
        {label:'Q2', value:72, color:'#ff8a50'},
        {label:'Q3', value:58, color:'#00c853'},
        {label:'Q4', value:85, color:'#ffc107'}
      ], 'तिमाही विक्री (लाख ₹)'),
     options:["Q1","Q2","Q3","Q4"], answer:3},

    {question:"खालील आलेखावरून, तापमानात सर्वाधिक वाढ कोणत्या दोन महिन्यांमध्ये झाली?"+
      svgLineChart([18,22,30,38,42,40],['जाने','फेब्रु','मार्च','एप्रिल','मे','जून'],'मासिक तापमान (°C)','°C'),
     options:["जाने→फेब्रु","फेब्रु→मार्च","मार्च→एप्रिल","एप्रिल→मे"], answer:1},

    {question:"पाई चार्ट: एकूण 500 विद्यार्थी. गणित आवडणारे किती?"+
      svgPieChart([
        {label:'गणित', value:30, color:'#ff8a50'},
        {label:'विज्ञान', value:25, color:'#534bae'},
        {label:'इंग्रजी', value:20, color:'#00c853'},
        {label:'मराठी', value:15, color:'#ffc107'},
        {label:'इतर', value:10, color:'#9498b3'}
      ], 'आवडता विषय'),
     options:["100","125","150","175"], answer:2},

    {question:"O हे वर्तुळाचे केंद्र. ∠AOB = 120° तर ∠ACB = ? (C वर्तुळावर)"+
      `<div class="diagram-container"><svg viewBox="0 0 220 220" class="geo-diagram">
        <circle cx="110" cy="110" r="80" fill="none" stroke="#ff8a50" stroke-width="2.5"/>
        <circle cx="110" cy="110" r="3" fill="#534bae"/>
        <line x1="110" y1="110" x2="50" y2="60" stroke="#534bae" stroke-width="2"/>
        <line x1="110" y1="110" x2="170" y2="60" stroke="#534bae" stroke-width="2"/>
        <line x1="50" y1="60" x2="110" y2="195" stroke="#9498b3" stroke-width="1.5" stroke-dasharray="4,4"/>
        <line x1="170" y1="60" x2="110" y2="195" stroke="#9498b3" stroke-width="1.5" stroke-dasharray="4,4"/>
        <text x="110" y="105" text-anchor="middle" fill="#534bae" font-size="12">O</text>
        <text x="40" y="55" fill="#ff8a50" font-size="13">A</text>
        <text x="175" y="55" fill="#ff8a50" font-size="13">B</text>
        <text x="110" y="212" text-anchor="middle" fill="#00c853" font-size="13">C</text>
        <text x="110" y="75" text-anchor="middle" fill="#ffc107" font-size="12">120°</text>
      </svg></div>`,
     options:["60°","120°","240°","30°"], answer:0},

    {question:"₹5000 ची रक्कम 10% वार्षिक चक्रवाढ व्याजाने 2 वर्षांनी किती?",
     options:["₹6050","₹6000","₹5500","₹6100"], answer:0},

    {question:"₹800 ला वस्तू खरेदी, 25% नफा. विक्री किंमत?",
     options:["₹1000","₹1100","₹900","₹1200"], answer:0},

    {question:"दोन संख्यांचा गुणोत्तर 3:5, बेरीज 160. मोठी संख्या?",
     options:["100","60","80","96"], answer:0},

    {question:"खालील आलेखावरून, सरासरी वार्षिक उत्पन्न किती लाख?"+
      svgLineChart([12,15,10,18,20],['2019','2020','2021','2022','2023'],'वार्षिक उत्पन्न (लाख ₹)','लाख ₹'),
     options:["15 लाख","12 लाख","18 लाख","14 लाख"], answer:0},

    {question:"समरूप (Similar) त्रिकोण: x किती?"+
      `<div class="diagram-container"><svg viewBox="0 0 300 160" class="geo-diagram">
        <polygon points="20,140 100,20 180,140" fill="none" stroke="#ff8a50" stroke-width="2"/>
        <text x="50" y="75" fill="#ff8a50" font-size="12">6</text>
        <text x="145" y="75" fill="#ff8a50" font-size="12">8</text>
        <text x="100" y="155" text-anchor="middle" fill="#ff8a50" font-size="12">10</text>
        <polygon points="200,140 250,60 280,140" fill="none" stroke="#534bae" stroke-width="2"/>
        <text x="218" y="95" fill="#534bae" font-size="11">3</text>
        <text x="270" y="95" fill="#534bae" font-size="11">4</text>
        <text x="240" y="155" text-anchor="middle" fill="#534bae" font-size="12">x</text>
      </svg></div>`,
     options:["5","4","6","7"], answer:0},

    {question:"एका पत्त्याच्या कॅट (52 पत्ते) मधून एक पत्ता काढला. राजा (King) येण्याची संभाव्यता?",
     options:["1/13","1/52","4/13","1/4"], answer:0},

    {question:"बार चार्ट: इयत्ता 7 ला सर्वाधिक गुण. इयत्ता 5 आणि 7 मधील फरक किती?"+
      svgBarChart([
        {label:'इ.5', value:72, color:'#534bae'},
        {label:'इ.6', value:68, color:'#ff8a50'},
        {label:'इ.7', value:85, color:'#00c853'},
        {label:'इ.8', value:78, color:'#ffc107'}
      ], 'सरासरी गणित गुण'),
     options:["13","7","17","10"], answer:0},

    {question:"A(1,1), B(5,1), C(5,4), D(1,4) चतुर्भुजाचे क्षेत्रफळ?",
     options:["12","16","10","20"], answer:0},

    {question:"एक नाणे 3 वेळा फेकले. किमान एक 'हेड' येण्याची संभाव्यता?",
     options:["7/8","3/8","1/2","1/8"], answer:0},

    {question:"साधे व्याज: P = ₹2000, R = 5%, T = 3 वर्षे. व्याज किती?",
     options:["₹300","₹250","₹350","₹200"], answer:0},

    {question:"एका दुकानदाराने ₹600 ला वस्तू विकली. 20% तोटा झाला. खरेदी किंमत?",
     options:["₹750","₹720","₹800","₹680"], answer:0},

    {question:"पाई चार्ट: एकूण ₹36000 खर्च. घरभाडे किती?"+
      svgPieChart([
        {label:'घरभाडे', value:30, color:'#ff8a50'},
        {label:'अन्न', value:25, color:'#00c853'},
        {label:'वाहतूक', value:15, color:'#534bae'},
        {label:'शिक्षण', value:20, color:'#ffc107'},
        {label:'इतर', value:10, color:'#9498b3'}
      ], 'मासिक खर्च वाटप'),
     options:["₹10800","₹9000","₹7200","₹12000"], answer:0},

    {question:"लाइन ग्राफ: वनस्पतीची सर्वाधिक वाढ कोणत्या आठवड्यात?"+
      svgLineChart([2,5,12,18,20,21],['W1','W2','W3','W4','W5','W6'],'वनस्पती उंची (सेमी)','सेमी'),
     options:["W2→W3","W3→W4","W1→W2","W4→W5"], answer:0},

    {question:"एका रेल्वे 72 किमी/तास वेगाने 3 तास 15 मिनिटे धावली. अंतर किती?",
     options:["234 किमी","216 किमी","252 किमी","198 किमी"], answer:0},

    {question:"जर a:b = 2:3, b:c = 4:5 तर a:b:c = ?",
     options:["8:12:15","2:3:5","4:6:5","6:9:10"], answer:0},

    {question:"₹12000 ची रक्कम 2 वर्षांत ₹13230 झाली. चक्रवाढ व्याज दर किती?",
     options:["5%","10%","7.5%","12%"], answer:0},

    {question:"एका शाळेतील विद्यार्थ्यांचे वय बार चार्ट. 12 वर्षांचे विद्यार्थी सर्वाधिक. एकूण विद्यार्थी?"+
      svgBarChart([
        {label:'10 वर्षे', value:35, color:'#534bae'},
        {label:'11 वर्षे', value:42, color:'#ff8a50'},
        {label:'12 वर्षे', value:58, color:'#00c853'},
        {label:'13 वर्षे', value:45, color:'#ffc107'}
      ], 'विद्यार्थी वयोगट'),
     options:["180","170","190","160"], answer:0},

    {question:"एका नळाने टाकी 6 तासांत भरते, दुसरा 12 तासांत. दोन्ही एकत्र किती तासांत भरतील?",
     options:["4 तास","3 तास","5 तास","2 तास"], answer:0},

    {question:"3 पुरुष काम 12 दिवसांत करतात. 6 पुरुषांना किती दिवस लागतील?",
     options:["6","4","8","3"], answer:0},

    {question:"मिश्र आलेख: जानेवारी ते जून विक्री. सर्वात जास्त आणि सर्वात कमी विक्रीमधील फरक?"+
      svgLineChart([35,42,28,55,48,60],['जाने','फेब्रु','मार्च','एप्रि','मे','जून'],'विक्री (हजार ₹)','₹K'),
     options:["32 हजार","25 हजार","28 हजार","35 हजार"], answer:0},

    {question:"एका त्रिकोणाच्या बाजू 3 सेमी, 4 सेमी, 5 सेमी. हा कोणता त्रिकोण?",
     options:["काटकोन","न्यूनकोन","विशालकोन","समभुज"], answer:0},

    {question:"एक गाडी 60 किमी/तास वेगाने 2.5 तास आणि 80 किमी/तास वेगाने 1.5 तास चालली. सरासरी वेग?",
     options:["67.5 किमी/तास","70 किमी/तास","65 किमी/तास","72 किमी/तास"], answer:0},

    {question:"जर एका वस्तूवर प्रथम 20% सूट दिली आणि नंतर 10% अतिरिक्त सूट दिली. एकूण सूट किती?",
     options:["28%","30%","25%","32%"], answer:0},

    {question:"पाई चार्ट: 1200 कर्मचारी. IT विभागात किती?"+
      svgPieChart([
        {label:'IT', value:35, color:'#00c853'},
        {label:'HR', value:15, color:'#ff8a50'},
        {label:'Finance', value:25, color:'#534bae'},
        {label:'Sales', value:25, color:'#ffc107'}
      ], 'विभागनिहाय कर्मचारी'),
     options:["420","360","300","480"], answer:0},

    {question:"एका 52 पत्त्यांच्या कॅटमधून 2 पत्ते काढले. दोन्ही एक्का (Ace) असण्याची संभाव्यता?",
     options:["1/221","1/169","1/52","2/52"], answer:0}
  ]
}

]; // end ALL_PAPERS
