{
const $=i=>document.getElementById(i),e=t=>String(t??"").replace(/[&<>"']/g,c=>`&#${c.charCodeAt(0)};`);
const AD={AAPL:"Apple",NVDA:"Nvidia",JPM:"JPMorgan",XOM:"ExxonMobil",JNJ:"Johnson & Johnson",WMT:"Walmart",KO:"Coca-Cola",CAT:"Caterpillar",DIS:"Disney",NEE:"NextEra",ANT:"Anthropic"};
const ad=h=>e(AD[h]||h),bir=x=>Math.abs(x).toFixed(1).replace(".",",").replace(",0",""),isa=x=>Math.abs(x)<.05?"":x<0?"−":"+";
const para=x=>Math.round(x).toLocaleString("tr-TR")+"\u00a0$",yuz=x=>isa(x/100-100)+"%"+bir(x/100-100),deg=x=>isa(x)+"%"+bir(x);
const T=g=>new Date(g+"T12:00:00"),uzun=g=>T(g).toLocaleDateString("tr-TR",{day:"numeric",month:"long"}),kisa=g=>T(g).toLocaleDateString("tr-TR",{day:"numeric",month:"short"});
const sakla={al:k=>{try{return localStorage.getItem(k)}catch{return null}},koy:(k,v)=>{try{localStorage.setItem(k,v)}catch{}}};
const S=[["Öğrenen ekip","defterli","defter",3,""],["Sabit defter","sabit","sabit",2.5,"10 4"],["Deftersiz ekip","deftersiz","ikiz",2,"6 4"],["Al ve bekle","albekle","bekle",2.5,"3 3"]];
let G=[],bas=0,sec=0,imlecCiz=()=>{};

async function coz(kod,p){
 const b=x=>Uint8Array.from(atob(x),c=>c.charCodeAt(0)),k=await crypto.subtle.importKey("raw",await crypto.subtle.digest("SHA-256",new TextEncoder().encode(kod)),"AES-GCM",false,["decrypt"]);
 return JSON.parse(new TextDecoder().decode(await crypto.subtle.decrypt({name:"AES-GCM",iv:b(p.iv)},k,b(p.veri))))}
async function indir(){
 try{const r=await fetch("veri.json?t="+Date.now(),{cache:"no-store"});if(!r.ok)throw 0;const p=await r.json();sakla.koy("dd-veri",JSON.stringify(p));return[p,true]}
 catch{const p=sakla.al("dd-veri");return[p&&JSON.parse(p),false]}}

function satirlar(){
 const g=G[sec];$("gun").textContent=(sec===G.length-1?"Son kapanış, ":"")+uzun(g.gun);
 $("satir").innerHTML=S.map(([a,k,c,w,d])=>`<li><svg width="26" height="8"><path d="M1 4H25" stroke="var(--${c})" stroke-width="${w}" stroke-dasharray="${d}"/></svg><b>${a}</b><span class="num">${para(g[k])}</span><span class="num y">${yuz(g[k])}</span></li>`).join("")+
 `<li><svg width="26" height="14"><rect width="26" height="14" rx="2" fill="var(--maymun)"/></svg><b>Maymunlar</b><span class="num">${para(g.maymun_orta)}</span><span class="num y">${yuz(g.maymun_orta)}</span></li>`}
function ciz(){
 const s=$("grafik"),w=s.clientWidth,h=s.clientHeight,N=G.length;if(!w||N<2)return;
 const v=G.slice(bas),tum=v.flatMap(g=>[...S.map(s=>g[s[1]]),g.maymun_alt10,g.maymun_ust10]);
 const ham=(Math.max(...tum)-Math.min(...tum))/4||10,us=10**Math.floor(Math.log10(ham)),ad=[1,2,5,10].map(x=>x*us).find(x=>x>=ham);
 const lo=Math.floor(Math.min(...tum)/ad)*ad,hi=Math.ceil(Math.max(...tum)/ad)*ad||lo+ad;
 const X=i=>56+(i-bas)/(N-1-bas)*(w-70),Y=y=>14+(hi-y)/(hi-lo)*(h-44),yol=k=>v.map((g,i)=>(i?"L":"M")+X(i+bas).toFixed(1)+" "+Y(g[k]).toFixed(1)).join("");
 let o="";for(let y=lo;y<=hi+ad/9;y+=ad)o+=`<path d="M56 ${Y(y)}H${w-14}" stroke="var(--cizgi)" stroke-opacity=".6"/><text x="50" y="${Y(y)+4}" text-anchor="end">${Math.round(y).toLocaleString("tr-TR")}</text>`;
 o+=`<path d="${yol("maymun_ust10")}${v.map((g,i)=>"L"+X(i+bas)+" "+Y(g.maymun_alt10)).reverse().join("")}Z" fill="var(--maymun)"/>`;
 (N-bas>4?[bas,Math.round((bas+N-1)/2),N-1]:[bas,N-1]).forEach((i,k,a)=>o+=`<text x="${X(i)}" y="${h-10}" text-anchor="${k?k===a.length-1?"end":"middle":"start"}">${kisa(G[i].gun)}</text>`);
 for(const[,k,c,b,d]of[...S].reverse())o+=`<path d="${yol(k)}" fill="none" stroke="var(--${c})" stroke-width="${b}" stroke-dasharray="${d}" stroke-linejoin="round"/>`;
 $("sabit").innerHTML=o;
 imlecCiz=()=>{$("imlec").innerHTML=`<path d="M${X(sec)} 14V${h-30}" stroke="var(--ink)" stroke-width="1.5"/>`+S.map(([,k,c])=>`<circle cx="${X(sec)}" cy="${Y(G[sec][k])}" r="5" fill="var(--${c})" stroke="var(--bg)" stroke-width="2"/>`).join("")};
 imlecCiz()}

function baslik(P){
 const n=G.length,g=G[n-1],f=n?Math.round(g.defterli-g.sabit):0,ders=[...P.dersler,...P.silinen].some(d=>!d.kaynak);
 if(!P.kararlar.length)return["Deney daha başlamadı","İlk karar, borsanın açık olduğu ilk gün 15:00’te."];
 if(!n)return["İlk karar verildi","Sonuç, borsa kapandıktan sonraki ilk çalışmada görünür."];
 if(!ders)return["Henüz yeni ders çıkmadı",`${n}. gün. Öğrenen ekip şimdilik başlangıç dersleriyle oynuyor.`];
 if(n<60)return["Hüküm vermek için erken",`${n}. gün. İlk ciddi karar 60. işlem gününde.`];
 const iyi=f>0&&g.defterli>g.albekle&&g.defterli>g.maymun_ust10;
 return[iyi?"Öğrenmek işe yarıyor gibi":f>0?"Öğrenen ekip önde, ama bu yetmiyor":"Öğrenmek şimdilik işe yaramıyor",`${n}. gün. Tek deney kesin kanıt sayılmaz.`]}

function haberler(H){
 $("haberAlt").textContent=H?`${uzun(H.gun)} taraması. Şirketler ve rakipleri ne yaptı?`:"Şirketler ve rakipleri ne yaptı? Her gün 12:00’de taranır.";
 if(!H){$("haberler").innerHTML=`<p class="kart bos">Henüz tarama yok.</p>`;return}
 const gorus={MANTIKLI:"mantıklı",KARISIK:"kararsızım",MANTIKSIZ:"mantıksız"},son={TUTTU:`<span class="ok">Tuttu</span>`,TUTMADI:`<span class="no">Tutmadı</span>`},k=H.karne;
 const kay=u=>{try{const a=new URL(u);return/^https?:$/.test(a.protocol)?`<a href="${e(a.href)}" target="_blank" rel="noopener noreferrer">${e(a.hostname.replace(/^www\./,""))}</a>`:""}catch{return""}};
 const olay=(x,kim)=>`<p>${kim?`<b>${e(kim)}:</b> `:""}${e(x.ne)} <span class="soft">${kisa(x.tarih)}, ${kay(x.kaynak)}</span></p>`;
 const gir=x=>`<div class="gir"><b>${e(x.kim)}: ${e(x.ne)}</b><div class="oran" aria-hidden="true"><i style="flex:${x.tutma_ihtimali}"></i><i style="flex:${100-x.tutma_ihtimali}"></i></div><div class="cet"><span>Tutma ihtimali %${x.tutma_ihtimali}</span><span>${son[x.durum]||"Claude: "+(gorus[x.gorus]||"")}</span></div><p>${e(x.neden)}</p>${x.son?`<p><b>Son gelişme:</b> ${e(x.son.kanit)} <span class="soft">${kisa(x.son.gun)}, ${kay(x.son.kaynak)}</span></p>`:""}<p class="soft">Nasıl anlarız: ${e(x.olcut)} Kontrol: ${uzun(x.kontrol)} ${x.kontrol.slice(0,4)}.</p></div>`;
 $("haberler").innerHTML=`<div class="kart" style="margin:0 0 10px"><b>${k.acik} girişim izleniyor</b><p class="soft" style="margin:2px 0 0">${k.biten?`${k.biten} tanesi sonuçlandı, Claude ${k.bilinen} tanesini bildi.`:"Henüz hiçbirinin sonucu belli değil. Belli oldukça Claude’un kaçını bildiği burada yazacak."}</p></div>${H.eksik.length?`<p class="soft">Bugün taranamayan: ${H.eksik.map(ad).join(", ")}</p>`:""}`+
 H.sirket.map((s,i)=>{const n=[s.haber.length?s.haber.length+" haber":"yeni haber yok",s.rakip.length?s.rakip.length+" rakip haberi":"",s.girisim.length?s.girisim.length+" girişim":""].filter(Boolean).join(", ");
  const ic=(s.haber.length?"<h3>Haberler</h3>"+s.haber.map(x=>olay(x)).join(""):"")+(s.rakip.length?"<h3>Rakipleri ne yaptı?</h3>"+s.rakip.map(x=>olay(x,x.kim)).join(""):"")+(s.girisim.length?"<h3>Bu girişim tutar mı?</h3>"+s.girisim.map(gir).join(""):"");
  return`<details class="hb"${i?"":" open"}><summary><b><span>${ad(s.h)}</span></b><div class="isl"><span class="soft">${n}</span>${s.bes==null?"":`<span class="num">5 gün ${deg(s.bes)}</span>`}</div></summary><div class="ko">${ic||`<p class="soft">Önemli yeni gelişme bulunamadı.</p>`}</div></details>`}).join("")}

function goster(P,canli){
 G=P.gecmis;bas=0;sec=G.length-1;const n=G.length,g=G[sec],[a,b]=baslik(P);
 $("baslik").textContent=a;$("altbaslik").textContent=b;$("para").textContent=para(g?g.defterli:10000);
 const f=n?Math.round(g.defterli-g.sabit):0;
 $("alt").textContent="Öğrenen ekip 10.000 sanal dolarla başladı."+(n?f?` Sabit defterin ${Math.abs(f).toLocaleString("tr-TR")}\u00a0$ ${f>0?"önünde":"gerisinde"}.`:" Sabit defterle aynı yerde.":"");
 const u=[P.uyari,canli?"":"İnternete ulaşılamadı, son indirilen sonuçlar gösteriliyor."].filter(Boolean).join(" ");$("uyari").hidden=!u;$("uyari").textContent=u;
 $("grafikKart").hidden=!n;$("grafik").style.display=n<2?"none":"";$("sure").hidden=n<=30;
 if(n){satirlar();ciz()}
 $("paylar").innerHTML=[...Object.entries(P.hisse).sort((x,y)=>y[1]-x[1]).map(([h,y])=>[ad(h),y,""]),["Nakit",P.nakit," n"]].map(([h,y,c])=>`<div class="pay${c}"><span>${h}</span><i style="width:${Math.min(100,y)}%"></i><span class="num">%${bir(y)}</span></div>`).join("");
 const k=P.ant_kari;$("ant").textContent=n&&S.some(([,x])=>Math.abs(k[x])>=1)?"Anthropic hissesi olmasaydı: "+S.map(([a,x])=>`${a.toLocaleLowerCase("tr-TR")} ${para(g[x]-k[x])}`).join(", ")+".":"";
 $("guncel").textContent="Son güncelleme: "+new Date(P.guncel).toLocaleString("tr-TR",{day:"numeric",month:"long",hour:"2-digit",minute:"2-digit"});
 const kay=d=>d.kaynak==="kitap"?`Makaleden: ${e(d.makale)}`:d.kaynak==="yakin"?"2026 haziran-aralık eğitiminden":d.kaynak?"Yapay dönem eğitiminden":"Canlı kararlardan";
 const ders=(d,c="")=>`<div class="ders${c}"><p>${e(d.metin)}</p><div class="kay">${kay(d)}${d.neden==="yer acildi"?", yeni derse yer açmak için çıkarıldı":""}</div>${d.tuttu+d.tutmadi?`<div class="oran" aria-hidden="true">${d.tuttu?`<i style="flex:${d.tuttu}"></i>`:"<i hidden></i>"}<i style="flex:${d.tutmadi}"></i></div><div class="cet"><span>${d.tuttu} kez tuttu</span><span>${d.tutmadi} kez tutmadı</span></div>`:`<div class="cet"><span>Yeni ders, henüz sınanmadı</span></div>`}</div>`;
 $("dersler").innerHTML=[...P.dersler].sort((x,y)=>y.tuttu-y.tutmadi-x.tuttu+x.tutmadi).map(d=>ders(d)).join("")||`<p class="kart bos">Henüz ders yok. İlk dersler, ilk karardan 5 işlem günü sonra çıkabilir.</p>`;
 $("atilan").hidden=!P.silinen.length;$("eskiler").innerHTML=[...P.silinen].reverse().map(d=>ders(d," eski")).join("");
  haberler(P.haber);
  const YOK={piyasa:"piyasa araştırması",sirket:"şirket araştırması",deger:"Claude’un değerlendirmesi",soru:"GPT’nin soruları",cevap:"soruların cevabı"},SOZ=["GPT’nin taslağı","Claude’un itirazları","GPT’nin son sözü"];
  const ara=a=>{if(!a)return"";const b=[["Piyasa",a.piyasa],...Object.entries(a.sirket).map(([h,x])=>[ad(h),x])].filter(x=>x[1].length),n=b.reduce((t,x)=>t+x[1].length,0);
  const ek=a.eksik.map(k=>YOK[k]).join(", "),dg=Object.entries(a.deger).filter(([,x])=>x.lehte||x.aleyhte),kn=y=>`<span class="soft">${/^\d{4}-\d\d-\d\d$/.test(y.tarih)?kisa(y.tarih)+", ":""}${e(y.kaynak)}</span>`;
  if(!n&&!dg.length)return`<p class="soft">O gün internet araştırması yapılamadı.</p>`;
  return`<details class="ar"><summary><b>Claude karardan önce ne buldu?</b></summary>${ek?`<p class="soft">O gün eksik kalan: ${ek}.</p>`:""}${b.map(([k,x])=>`<h3>${k}</h3>${x.map(y=>`<p>${e(y.bulgu)} ${kn(y)}</p>`).join("")}`).join("")}</details>${a.soru.length?`<details class="ar"><summary><b>GPT ${a.soru.length} soru sordu</b></summary>${a.soru.map(q=>`<h3>${e(q.soru)}</h3><p>${q.cevap?`${e(q.cevap.bulgu)} ${kn(q.cevap)}`:`<span class="soft">Claude güvenilir bir cevap bulamadı.</span>`}</p>`).join("")}</details>`:""}${dg.length?`<details class="ar"><summary><b>Claude’un artıları ve eksileri</b></summary>${dg.map(([h,x])=>`<h3>${ad(h)}</h3>${x.lehte?`<p><b class="ok">Artısı:</b> ${e(x.lehte)}</p>`:""}${x.aleyhte?`<p><b class="no">Eksisi:</b> ${e(x.aleyhte)}</p>`:""}`).join("")}</details>`:""}`};
 $("gunler").innerHTML=P.kararlar.map((x,i)=>{
  const is=x.islem.map(t=>{const al=t.hedef>t.once,r=x.sonuc?.[t.h];return`<div class="isl"><span>${ad(t.h)} ${al?"alındı":"satıldı"}: %${bir(t.once)} → %${bir(t.hedef)}</span>${r==null?"":`<span class="num ${Math.abs(r)<.05?"":(r>0)===al?"ok":"no"}">${deg(r)}</span>`}</div>`}).join("")||"Hiçbir şey yapılmadı";
  return`<details${i?"":" open"}><summary><b><span>${uzun(x.gun)}</span></b>${is}<div class="soft">${x.sonuc?x.islem.length?"Sağdaki sayı: 5 gün sonraki değişim":"5 gün doldu":"5 gün dolmadı"}</div></summary><div class="ko">${ara(x.arastirma)}${x.soz.map(([k,m],i)=>`<div class="soz${k==="GPT"?" g":""}"><strong>${SOZ[i]}</strong>${e(m)}</div>`).join("")}<div class="son"><strong>GPT’nin kararı</strong>${x.islem.map(t=>`<p>${ad(t.h)}: ${e(x.sebep[t.h])}</p>`).join("")||"<p>Bugün alım satım yok, bekle.</p>"}${x.ders?`<p class="soft">Sonra ne düşündüler: ${e(x.ders)}</p>`:""}</div></div></details>`}).join("")||`<p class="kart bos">Henüz karar yok.</p>`}

const gr=$("grafik");let tutuyor=false,kilit=null,bx=0,by=0,bt=0;
const git=x=>{const k=gr.getBoundingClientRect(),N=G.length,y=Math.max(bas,Math.min(N-1,Math.round(bas+(x-k.left-56)/(k.width-70)*(N-1-bas))));if(y!==sec){sec=y;imlecCiz();satirlar()}};
gr.addEventListener("pointerdown",v=>{tutuyor=true;try{gr.setPointerCapture(v.pointerId)}catch{}git(v.clientX)});
gr.addEventListener("pointermove",v=>{if(tutuyor||v.pointerType==="mouse")git(v.clientX)});
for(const o of["pointerup","pointercancel"])gr.addEventListener(o,()=>tutuyor=false);
gr.addEventListener("contextmenu",v=>v.preventDefault());
// Basili tutunca ya da yana gidince parmak grafikte kalir; hizli dikey hareket sayfayi kaydirir.
gr.addEventListener("touchstart",v=>{kilit=null;bx=v.touches[0].clientX;by=v.touches[0].clientY;bt=v.timeStamp},{passive:true});
gr.addEventListener("touchmove",v=>{const d=v.touches[0];if(kilit===null)kilit=v.timeStamp-bt>180||Math.abs(d.clientX-bx)>=Math.abs(d.clientY-by)*.5;if(kilit&&v.cancelable)v.preventDefault()},{passive:false});
for(const[b,f]of[["b30",()=>Math.max(0,G.length-30)],["btum",()=>0]])$(b).onclick=()=>{bas=f();sec=G.length-1;$("b30").setAttribute("aria-pressed",b==="b30");$("btum").setAttribute("aria-pressed",b==="btum");ciz();satirlar()};
const nav=[...document.querySelectorAll("nav button")],ana=$("sayfalar"),az=matchMedia("(prefers-reduced-motion:reduce)").matches;
nav.forEach((b,i)=>b.onclick=()=>ana.scrollTo({left:i*ana.clientWidth,behavior:az?"auto":"smooth"}));
ana.addEventListener("scroll",()=>{const i=Math.round(ana.scrollLeft/ana.clientWidth);nav.forEach((b,k)=>k===i?b.setAttribute("aria-current","page"):b.removeAttribute("aria-current"))},{passive:true});
const ro=new ResizeObserver(ciz);ro.observe(gr);

let sonVeri="",sonCanli=null;
async function ac(kod,elle){
 const[p,canli]=await indir();
 if(!p){$("giris").hidden=false;$("hata").textContent="Sonuçlar indirilemedi. İnterneti kontrol edip tekrar dene.";return}
 let P;try{P=await coz(kod,p)}catch{$("giris").hidden=false;$("uyg").hidden=true;$("hata").textContent=elle?"Bu anahtar açmadı. Harfleri tekrar kontrol et.":"";return}
 sakla.koy("dd-kod",kod);$("giris").hidden=true;$("uyg").hidden=false;
 if(p.veri===sonVeri&&canli===sonCanli)return;sonVeri=p.veri;sonCanli=canli;goster(P,canli)}
const temiz=x=>x.toUpperCase().replace(/[^A-HJ-NP-Z2-9]/g,"");
$("form").addEventListener("submit",v=>{v.preventDefault();$("hata").textContent="";ac(temiz($("kod").value),true)});
const kayitli=sakla.al("dd-kod");kayitli?ac(kayitli):$("giris").hidden=false;
document.addEventListener("visibilitychange",()=>{const k=sakla.al("dd-kod");if(!document.hidden&&k)ac(k)});
if("serviceWorker"in navigator)navigator.serviceWorker.register("sw.js");
}
