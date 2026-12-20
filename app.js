import {parseAmount,nextBalance,loanPayment} from './bank-core.mjs';
const dynamicTranslations={"Geçerli bir tutar girin.":"Enter a valid amount.","Geçerli demo alıcı kodu girin.":"Enter a valid demo recipient code.","Günlük işlem limiti aşıldı.":"Daily transaction limit exceeded.","Geçersiz tutar veya yetersiz bakiye.":"Invalid amount or insufficient funds.","İşlem kaydedilemedi.":"Transaction could not be saved.","İşlem tamamlandı.":"Transaction completed.","İşlem tamamlandı: ":"Transaction completed: ","Geçersiz kredi bilgileri.":"Invalid loan details.","Aylık: ":"Monthly: "," · Toplam: ":" · Total: "," (vergi ve masraflar hariç)":" (excluding taxes and fees)","Henüz işlem yok.":"No transactions yet.","Kart donduruldu":"Card frozen","Kart aktif":"Card active","Kart yeniden açıldı":"Card reactivated","Kart durumu kaydedilemedi.":"Card status could not be saved.","Tüm demo işlemleri silinsin mi?":"Delete all demo transactions?","Demo verileri sıfırlandı.":"Demo data reset.","Sıfırlama tamamlanamadı.":"Reset failed.","Virman tamamlandı: ":"Internal transfer completed: ","Virman tamamlandı.":"Internal transfer completed.","Virman gerçekleştirilemedi: bakiye, limit veya kayıt hatası.":"Internal transfer failed: balance, limit or storage error."};
let language='tr';
const tr=s=>language==='en'?(dynamicTranslations[s]||s):s;
const $ = id => document.getElementById(id);
const locale=()=>language==='en'?'en-GB':'tr-TR';
const displayLabel=s=>language==='en'?({'Para yatırma':'Deposit','Para çekme':'Withdrawal','Virman çıkışı':'Internal transfer out'}[s]||s):s;
const money = n => new Intl.NumberFormat(locale(),{style:'currency',currency:'TRY'}).format(n/100);
const initial = () => ({balance:10000000,history:[]});
const validState=s=>s&&Number.isSafeInteger(s.balance)&&s.balance>=0&&Array.isArray(s.history)&&s.history.every(t=>t&&typeof t.label==='string'&&Number.isSafeInteger(t.amount)&&t.amount>0&&typeof t.date==='string'&&Number.isFinite(Date.parse(t.date)));
let account='checking';
const key=()=>account==='checking'?'ec-bank-v2':'ec-bank-savings-v2';
let state=initial();
try { const saved=JSON.parse(localStorage.getItem(key())); if(validState(saved)) state=saved; } catch {}
function render(){
 renderAnalytics();
 renderCategories();
 renderBudget();
 renderMonthly();
 const balances={checking:10000000,savings:0};
 for(const name of Object.keys(balances)){if(name===account){balances[name]=state.balance;continue;}try{const saved=JSON.parse(localStorage.getItem(name==='checking'?'ec-bank-v2':'ec-bank-savings-v2'));if(validState(saved))balances[name]=saved.balance;}catch{}}
 $('checking-total').textContent=money(balances.checking);$('savings-total').textContent=money(balances.savings);$('combined-total').textContent=money(balances.checking+balances.savings);
 const income=state.history.filter(t=>t.label==='Para yatırma').reduce((a,t)=>a+t.amount,0);const expense=state.history.filter(t=>t.label!=='Para yatırma').reduce((a,t)=>a+t.amount,0);$('income').textContent=money(income);$('expense').textContent=money(expense);$('income-bar').value=income/(income+expense||1);$('expense-bar').value=expense/(income+expense||1);
 $('balance').textContent=money(state.balance);
 $('history').replaceChildren(...state.history.filter(t=>displayLabel(t.label).toLocaleLowerCase(locale()).includes($('filter').value.toLocaleLowerCase(locale()))).slice(0,30).map(t=>{const row=document.createElement('li');const b=document.createElement('button');b.type='button';b.className='history-detail';b.textContent=displayLabel(t.label)+' · '+money(t.amount)+' · '+new Date(t.date).toLocaleString(locale());b.onclick=()=>showReceipt(t);row.append(b);return row;}));
}
$('login').addEventListener('submit',e=>{e.preventDefault();$('welcome').hidden=true;$('dashboard').hidden=false;render();});
$('logout').onclick=()=>{$('dashboard').hidden=true;$('welcome').hidden=false;};
let transferApproved=false;
const review=$('transfer-review');
$('review-cancel').onclick=()=>review.close();
$('review-confirm').onclick=()=>{review.close();transferApproved=true;try{$('transaction').requestSubmit();}finally{transferApproved=false;}};
for(const button of document.querySelectorAll('[data-kind]'))button.onclick=()=>{$('type').value=button.dataset.kind;$('type').dispatchEvent(new Event('change'));$('status').textContent='';$('amount').focus();};
$('transaction').addEventListener('submit',e=>{
 e.preventDefault();
 const amount=parseAmount($('amount').value);const kind=$('type').value;const deposit=kind==='deposit';

 if(amount===null){$('status').textContent=tr("Geçerli bir tutar girin.");return;}
 if(kind==='transfer'&&!/^[A-Za-z0-9-]{4,30}$/.test($('recipient').value.trim())){$('status').textContent=tr("Geçerli demo alıcı kodu girin.");return;}
 if((kind==='transfer'||kind==='internal')&&!transferApproved){$('review-details').textContent=money(amount)+' · '+(kind==='transfer'?$('recipient').value.trim():account==='checking'?(language==='en'?'Savings':'Birikim'):(language==='en'?'Checking':'Vadesiz'));review.showModal();return;}
 if(kind==='internal'){internalTransfer(amount);return;}
 const today=new Date().toDateString();let other=[];try{const saved=JSON.parse(localStorage.getItem(account==='checking'?'ec-bank-savings-v2':'ec-bank-v2'));if(validState(saved))other=saved.history;}catch{}
 const spent=[...state.history,...other].filter(t=>t.label!=='Para yatırma'&&new Date(t.date).toDateString()===today).reduce((a,t)=>a+t.amount,0);
 let next;try{next=nextBalance(state.balance,amount,kind,spent);}catch(e){$('status').textContent=e.message==='Daily limit'?tr("Günlük işlem limiti aşıldı."):tr("Geçersiz tutar veya yetersiz bakiye.");return;}
 const updated={balance:next,history:[{label:deposit?'Para yatırma':kind==='transfer'?'Transfer: '+$('recipient').value.trim():'Para çekme',amount,date:new Date().toISOString()},...state.history]};
 try{localStorage.setItem(key(),JSON.stringify(updated));}catch{$('status').textContent=tr("İşlem kaydedilemedi.");return;}
 state=updated;notify(tr("İşlem tamamlandı: ")+money(amount));render();$('status').textContent=tr("İşlem tamamlandı.");e.target.reset();$('recipient-field').hidden=true;
});
$('theme').onclick=()=>document.body.classList.toggle('dark');

$('type').onchange=()=>{$('recipient-field').hidden=$('type').value!=='transfer';};
$('loan').onsubmit=e=>{e.preventDefault();const p=Number($('principal').value),n=Number($('months').value),r=Number($('rate').value)/100;if(!Number.isFinite(p)||p<=0||p>1000000||!Number.isInteger(n)||n<1||n>60||!Number.isFinite(r)||r<0||r>0.2){$('quote').textContent=tr("Geçersiz kredi bilgileri.");return;}const payment=loanPayment(p,n,r);$('quote').textContent=tr("Aylık: ")+money(Math.round(payment*100))+tr(" · Toplam: ")+money(Math.round(payment*n*100))+tr(" (vergi ve masraflar hariç)");};
let selectedReceipt=null;
function showReceipt(t){selectedReceipt=t;$('receipt-kind').textContent=displayLabel(t.label);$('receipt-amount').textContent=money(t.amount);$('receipt-date').textContent=new Date(t.date).toLocaleString(locale());$('receipt-dialog').showModal();}
$('receipt').onclick=()=>{if(!state.history.length){$('status').textContent=tr("Henüz işlem yok.");return;}showReceipt(state.history[0]);};
$('receipt-close').onclick=()=>$('receipt-dialog').close();
$('receipt-download').onclick=()=>{if(!selectedReceipt)return;const t=selectedReceipt;const url=URL.createObjectURL(new Blob([(language==='en'?'E&C DEMO — Not a real bank receipt':'E&C DEMO — Gerçek banka dekontu değildir')+'\n'+displayLabel(t.label)+'\n'+money(t.amount)+'\n'+t.date],{type:'text/plain;charset=utf-8'}));const a=document.createElement('a');a.href=url;a.download='ec-demo-receipt.txt';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);};

$('filter').oninput=render;
let frozen=false;try{frozen=localStorage.getItem('ec-card-frozen')==='true';}catch{}
let cardSuffix='0000';try{const v=localStorage.getItem('ec-card-suffix');if(/^\d{4}$/.test(v||''))cardSuffix=v;}catch{}
function renderCard(){$('card-status').textContent=frozen?tr("Kart donduruldu"):tr("Kart aktif");$('virtual-card').classList.toggle('is-frozen',frozen);$('freeze').setAttribute('aria-pressed',String(frozen));$('card-number').textContent='•••• •••• •••• '+cardSuffix;}
$('renew-card').onclick=()=>{if(!confirm(language==='en'?'Replace the visual demo card code?':'Görsel demo kart kodu yenilensin mi?'))return;try{const n=(Number(cardSuffix)+1+crypto.getRandomValues(new Uint32Array(1))[0]%9999)%10000;const next=String(n).padStart(4,'0');localStorage.setItem('ec-card-suffix',next);cardSuffix=next;renderCard();notify(language==='en'?'Demo card renewed':'Demo kart yenilendi');}catch{$('card-status').textContent=tr("Kart durumu kaydedilemedi.");}};
$('freeze').onclick=()=>{try{localStorage.setItem('ec-card-frozen',String(!frozen));frozen=!frozen;renderCard();notify(frozen?tr("Kart donduruldu"):tr("Kart yeniden açıldı"));}catch{$('card-status').textContent=tr("Kart durumu kaydedilemedi.");}};
renderCard();
$('csv').onclick=()=>{const cell=v=>{let s=String(v);if(/^[=+@\-\t\r]/.test(s))s="'"+s;return '"'+s.replace(/"/g,'""')+'"';};const csv=[language==='en'?'Date,Transaction,Amount TRY':'Tarih,Islem,Tutar TRY',...state.history.map(t=>[cell(t.date),cell(displayLabel(t.label)), (t.amount/100).toFixed(2)].join(','))].join('\r\n');const url=URL.createObjectURL(new Blob(['\uFEFF'+csv],{type:'text/csv;charset=utf-8'}));const a=document.createElement('a');a.href=url;a.download='ec-demo-ekstre.csv';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);};

$('reset').onclick=()=>{if(!confirm(tr("Tüm demo işlemleri silinsin mi?")))return;try{localStorage.setItem('ec-bank-v2',JSON.stringify(initial()));localStorage.setItem('ec-bank-savings-v2',JSON.stringify({balance:0,history:[]}));localStorage.removeItem('ec-card-frozen');localStorage.removeItem('ec-card-suffix');localStorage.removeItem('ec-budget-checking');localStorage.removeItem('ec-budget-savings');$('budget-status').textContent='';$('budget-amount').value='';cardSuffix='0000';state=account==='checking'?initial():{balance:0,history:[]};frozen=false;$('filter').value='';$('status').textContent='';$('quote').textContent='';render();renderCard();$('notice').textContent=tr("Demo verileri sıfırlandı.");}catch{$('notice').textContent=tr("Sıfırlama tamamlanamadı.");}};

$('account').onchange=()=>{$('budget-status').textContent='';$('budget-amount').value='';account=$('account').value;state=account==='checking'?initial():{balance:0,history:[]};try{const saved=JSON.parse(localStorage.getItem(key()));if(validState(saved))state=saved;}catch{}$('filter').value='';$('status').textContent='';render();};
try{document.body.classList.toggle('dark',localStorage.getItem('ec-theme')==='dark');}catch{}
$('theme').onclick=()=>{const dark=document.body.classList.toggle('dark');try{localStorage.setItem('ec-theme',dark?'dark':'light');}catch{}};

function notify(message){const li=document.createElement('li');li.textContent=new Date().toLocaleTimeString(locale())+' · '+message;const list=$('notifications-list');list.prepend(li);while(list.children.length>10)list.lastElementChild.remove();}
function renderMonthly(){const now=new Date();const months=Array.from({length:6},(_,i)=>{const d=new Date(now.getFullYear(),now.getMonth()-5+i,1);const entries=state.history.filter(t=>{const x=new Date(t.date);return x.getFullYear()===d.getFullYear()&&x.getMonth()===d.getMonth();});return {date:d,income:entries.filter(t=>t.label==='Para yatırma'&&!t.internal).reduce((s,t)=>s+t.amount,0),expense:entries.filter(t=>t.label==='Para çekme'||t.label.startsWith('Transfer: ')).reduce((s,t)=>s+t.amount,0)};});const max=Math.max(1,...months.flatMap(m=>[m.income,m.expense]));$('monthly-report').replaceChildren(...months.map(m=>{const row=document.createElement('div');row.className='monthly-row';const title=document.createElement('strong');title.textContent=m.date.toLocaleDateString(locale(),{month:'short',year:'numeric'});row.append(title);for(const [kind,value] of [['income',m.income],['expense',m.expense]]){const label=document.createElement('span');label.textContent=(kind==='income'?(language==='en'?'Income':'Gelir'):(language==='en'?'Expense':'Gider'))+': '+money(value);const bar=document.createElement('progress');bar.className=kind;bar.max=max;bar.value=value;bar.setAttribute('aria-label',label.textContent);row.append(label,bar);}return row;}));}
function budgetKey(){return 'ec-budget-'+account;}
function renderBudget(){let target=0;try{const n=Number(localStorage.getItem(budgetKey()));if(Number.isSafeInteger(n)&&n>0)target=n;}catch{}const now=new Date();const spent=state.history.filter(t=>{const d=new Date(t.date);return d.getFullYear()===now.getFullYear()&&d.getMonth()===now.getMonth()&&(t.label==='Para çekme'||t.label.startsWith('Transfer: '));}).reduce((sum,t)=>sum+t.amount,0);$('budget-progress').value=target?Math.min(1,spent/target):0;$('budget-summary').textContent=(language==='en'?'This month: ':'Bu ay: ')+money(spent)+(target?' / '+money(target)+' · '+(language==='en'?'Remaining: ':'Kalan: ')+money(target-spent):(language==='en'?' · No budget set':' · Hedef belirlenmedi'));}
$('budget-form').onsubmit=e=>{e.preventDefault();const amount=parseAmount($('budget-amount').value);if(amount===null||amount<=0){$('budget-status').textContent=tr("Geçerli bir tutar girin.");return;}try{localStorage.setItem(budgetKey(),String(amount));$('budget-status').textContent=language==='en'?'Budget saved.':'Bütçe kaydedildi.';renderBudget();}catch{$('budget-status').textContent=tr("İşlem kaydedilemedi.");}};
function renderCategories(){const groups=[{tr:'Nakit çekim',en:'Cash withdrawals',match:t=>t.label==='Para çekme'},{tr:'Dış transfer',en:'External transfers',match:t=>t.label.startsWith('Transfer: ')}];const values=groups.map(g=>({...g,total:state.history.filter(g.match).reduce((sum,t)=>sum+t.amount,0)}));const total=values.reduce((sum,g)=>sum+g.total,0);$('spending-categories').replaceChildren(...values.map(g=>{const row=document.createElement('div');row.className='category-row';const label=document.createElement('span');label.textContent=language==='en'?g.en:g.tr;const value=document.createElement('strong');value.textContent=money(g.total);const bar=document.createElement('progress');bar.max=1;bar.value=total?g.total/total:0;bar.setAttribute('aria-label',label.textContent);row.append(label,value,bar);return row;}));}
function renderAnalytics(){const days=Array.from({length:7},(_,i)=>{const d=new Date();d.setDate(d.getDate()-6+i);return {date:d,amount:state.history.filter(t=>new Date(t.date).toDateString()===d.toDateString()).reduce((a,t)=>a+t.amount,0)};});const max=Math.max(1,...days.map(d=>d.amount));$('chart').replaceChildren(...days.map(d=>{const item=document.createElement('div');item.className='chart-item';const bar=document.createElement('div');bar.className='chart-bar';bar.style.height=Math.max(2,d.amount/max*100)+'%';bar.title=money(d.amount);const track=document.createElement('div');track.className='chart-track';track.append(bar);const label=document.createElement('small');label.textContent=d.date.toLocaleDateString(locale(),{weekday:'short'});item.append(track,label);return item;}));$('chart').setAttribute('aria-label',days.map(d=>d.date.toLocaleDateString(locale())+': '+money(d.amount)).join('; '));}

const translations={"Son 6 ay · Gelir ve gider":"Last 6 months · Income and expenses","Seçili hesap · Virman hariç":"Selected account · Excluding internal transfers","Aylık bütçe":"Monthly budget","Aylık harcama hedefi (TL)":"Monthly spending target (TRY)","Hedefi kaydet":"Save target","Harcama kategorileri":"Spending categories","Seçili hesabın tüm kayıtları · Virman hariç":"All selected account records · Excluding internal transfers","Demo kartı yenile":"Renew demo card","Kart numarası yalnızca görsel demo kodudur; ödeme yapılamaz.":"The card number is a visual demo code only; payments are not possible.","İşlem dekontu":"Transaction receipt","İşlem":"Transaction","Tutar":"Amount","Tarih":"Date","Gerçek banka dekontu değildir.":"Not a real bank receipt.","Kapat":"Close","TXT indir":"Download TXT","＋ Para yatır":"＋ Deposit","− Para çek":"− Withdraw","↗ Para gönder":"↗ Send money","↔ Virman":"↔ Internal transfer","Transfer onayı":"Review transfer","Bu işlem yalnızca demo bakiyesini değiştirir.":"This transaction changes demo balances only.","Vazgeç":"Cancel","Onayla":"Confirm","SEÇİLİ HESAP BAKİYESİ":"SELECTED ACCOUNT BALANCE","Vadesiz":"Checking","Birikim":"Savings","Toplam":"Total","Virman":"Internal transfer","Virman (hesaplar arası)":"Internal transfer","Tema":"Theme","DEMO BANKACILIK":"DEMO BANKING","Bankacılığın dijital hali.":"Banking, made digital.","ATM simülasyonuna hoş geldiniz. Gerçek hesap veya şifre kullanmayın.":"Welcome to the ATM simulator. Do not use real accounts or passwords.","Demo hesabına giriş":"Enter demo account","Hesap":"Account","İşlemler":"Transactions","Ekstre":"Statement","Kredi":"Loans","Kartlar":"Cards","Analiz":"Analytics","Hesap seçimi · DEMO":"Select account · DEMO","Vadesiz TL hesabı":"Checking account (TRY)","Birikim hesabı":"Savings account","Çıkış":"Sign out","Hızlı işlemler":"Quick transactions","İşlem türü":"Transaction type","Para yatır":"Deposit","Para çek":"Withdraw","Demo transfer":"Demo transfer","Demo alıcı kodu":"Demo recipient code","Tutar (TL)":"Amount (TRY)","İşlemi tamamla":"Submit transaction","İşlem geçmişi":"Transaction history","İşlem ara":"Search transactions","CSV ekstresi":"CSV statement","Son işlem dekontu":"Latest receipt","Kredi hesaplayıcı":"Loan calculator","Kredi tutarı (TL)":"Principal (TRY)","Vade (ay)":"Term (months)","Aylık faiz (%)":"Monthly interest (%)","Hesapla":"Calculate","Sanal kart":"Virtual card","Kartı dondur / aç":"Freeze / unfreeze card","Finansal özet":"Financial summary","Kaydedilen işlemler üzerinden":"Based on recorded transactions","Son 7 gün · toplam işlem hacmi":"Last 7 days · transaction volume","Bildirim merkezi":"Notifications","Demo ayarları":"Demo settings","Demo verilerini sıfırla":"Reset demo data","Tüm hesaplar için ortak günlük para çekme ve transfer limiti: 25.000 TL.":"Shared daily withdrawal and transfer limit: TRY 25,000.","E&C Digital Banking · Eğitim amaçlı simülasyon · Gerçek para kullanılmaz.":"E&C Digital Banking · Educational simulation · No real money."};
const translatedNodes=[];const walker=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT);while(walker.nextNode()){const node=walker.currentNode;const original=node.nodeValue.trim();if(Object.hasOwn(translations,original))translatedNodes.push({node,original});}
try{language=localStorage.getItem('ec-language')==='en'?'en':'tr';}catch{}
function applyLanguage(){document.documentElement.lang=language;$('language').textContent=language==='tr'?'EN':'TR';for(const {node,original} of translatedNodes)node.nodeValue=language==='en'?translations[original]:original;}
$('language').onclick=()=>{language=language==='tr'?'en':'tr';try{localStorage.setItem('ec-language',language);}catch{}applyLanguage();renderCard();render();};applyLanguage();renderCard();

function internalTransfer(amount){
 const otherKey=account==='checking'?'ec-bank-savings-v2':'ec-bank-v2';
 try{
 const oldSource=localStorage.getItem(key()),oldTarget=localStorage.getItem(otherKey);
 const target=oldTarget?JSON.parse(oldTarget):(account==='checking'?{balance:0,history:[]}:initial());
 if(!validState(target))throw Error('Invalid target');
 const today=new Date().toDateString();
 const spent=[...state.history,...target.history].filter(t=>t.label!=='Para yatırma'&&new Date(t.date).toDateString()===today).reduce((a,t)=>a+t.amount,0);
 const next=nextBalance(state.balance,amount,'transfer',spent);
 const incoming=nextBalance(target.balance,amount,'deposit');
 const date=new Date().toISOString();
 const source={balance:next,history:[{label:'Virman çıkışı',amount,date},...state.history]};
 const destination={balance:incoming,history:[{label:'Para yatırma',amount,date,internal:true},...target.history]};
 localStorage.setItem(otherKey,JSON.stringify(destination));
 try{localStorage.setItem(key(),JSON.stringify(source));}catch(e){if(oldTarget===null)localStorage.removeItem(otherKey);else localStorage.setItem(otherKey,oldTarget);throw e;}
 state=source;render();notify(tr("Virman tamamlandı: ")+money(amount));$('status').textContent=tr("Virman tamamlandı.");$('transaction').reset();$('recipient-field').hidden=true;
 }catch(e){$('status').textContent=tr("Virman gerçekleştirilemedi: bakiye, limit veya kayıt hatası.");}
}
