const fs=require('node:fs'),assert=require('node:assert/strict');
const html=fs.readFileSync(require('node:path').join(__dirname,'../Beta.html'),'utf8');
const names=["rc95ToggleMenu","rc5Nav","rc144LiveUpdate","rc146Status","uiEsc"];
const code=names.map(n=>{const i=html.indexOf('function '+n+'(');assert.ok(i>=0,n);return html.slice(i).split(/\n(?=function |const |let |\/\/)/)[0].trim()}).join('\n');
new Function('assert',code+'\n'+"let rc5Tabs=['Inicio','Plantilla'],rc5Tab='Inicio',rc72Selected=3,rc82Selection=1,rc95MenuOpen=false,renders=0,scrolls=0,mobile=true;\nconst nav={},btn={setAttribute(k,v){this[k]=v}},content={scrollIntoView(){scrolls++}},document={getElementById:id=>({rc95nav:nav,rc95menu:btn,content})[id]},matchMedia=()=>({matches:mobile}),render=()=>renders++;\nrc95ToggleMenu();assert.equal(nav.hidden,false);assert.equal(btn['aria-expanded'],'true');rc95ToggleMenu();assert.equal(nav.hidden,true);assert.equal(btn['aria-expanded'],'false');\nrc5Nav('bad');assert.equal(renders,0);rc5Nav('Plantilla');assert.equal(rc5Tab,'Plantilla');assert.equal(rc72Selected,-1);assert.equal(rc82Selection,null);assert.equal(scrolls,1);mobile=false;rc5Nav('Inicio');assert.equal(scrolls,1);\nlet draws=0,score={},status={},events={dataset:{}},root={dataset:{},querySelector:k=>({'.live-score strong':score,'.rc146-status':status,'.rc144-events':events})[k]},app={querySelector:()=>root};const rc113Condition=()=>80,rc114Summary=()=>'',draw=()=>draws++;\nconst m={club:'A',pair:['A','B'],xi:[1,2],used:[],subs:0,half:false,min:0,g:[0,0],shots:[0,0],events:[]};\nrc144LiveUpdate(m,'EN',true,draw);assert.equal(draws,1);for(let i=1;i<45;i++){m.min=i;rc144LiveUpdate(m,'EN',true,draw);}assert.equal(draws,1);m.events.push('<script>');m.g[0]=1;rc144LiveUpdate(m,'EN',true,draw);assert.equal(score.textContent,'1 – 0');assert.ok(status.textContent.includes('En directo'));assert.ok(events.innerHTML.includes('&lt;script&gt;'));m.half=true;m.min=45;rc144LiveUpdate(m,'EN',false,draw);assert.equal(draws,2);m.half=false;m.min=90;rc144LiveUpdate(m,'EN',false,draw);assert.equal(draws,3);\n")(assert);
console.log('PASS: navigation and live display updates');

const badgeCode=["rc147BadgeSources","rc147BadgeError"].map(n=>{const i=html.indexOf('function '+n+'(');assert.ok(i>=0,n);return html.slice(i).split(/\n(?=function |const |let |\/\/)/)[0].trim()}).join('\n');
new Function('assert',badgeCode+ '\n'+`
const rc145VerifiedBadges={Alavés:'https://example.test/alaves.png'};
const rc56Id=n=>({Deportivo:90,Alavés:96,'Liverpool F.C.':364})[n]||null;
assert.deepEqual(rc147BadgeSources('Unknown'),[]);
assert.equal(rc147BadgeSources('Deportivo')[0],'https://a.espncdn.com/i/teamlogos/soccer/500/90.png');
assert.equal(rc147BadgeSources('Alavés').length,3);
assert.equal(rc147BadgeSources('Liverpool F.C.').length,3);
let removed=0;const img={dataset:{},parentElement:{dataset:{club:'Deportivo'}},nextElementSibling:{style:{}},remove(){removed++}};
rc147BadgeError(img);assert.equal(img.src,'https://a.espncdn.com/i/teamlogos/soccer/200/90.png');assert.equal(removed,0);
rc147BadgeError(img);assert.equal(removed,1);assert.equal(img.parentElement.dataset.failed,1);assert.equal(img.nextElementSibling.style.visibility,'visible');
`)(assert);
console.log('PASS: badge source priority and bounded fallback');
