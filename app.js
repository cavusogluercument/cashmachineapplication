const $ = id => document.getElementById(id);
const money = n => new Intl.NumberFormat('tr-TR',{style:'currency',currency:'TRY'}).format(n/100);
const initial = () => ({balance:10000000,history:[]});
let state=initial();
try { const saved=JSON.parse(localStorage.getItem('ec-bank-v2')); if(saved && Number.isSafeInteger(saved.balance) && saved.balance>=0 && Array.isArray(saved.history)) state=saved; } catch {}
function render(){
 $('balance').textContent=money(state.balance);
 $('history').replaceChildren(...state.history.slice(0,30).map(t=>{const row=document.createElement('li');row.textContent=t.label+' · '+money(t.amount)+' · '+new Date(t.date).toLocaleString('tr-TR');return row;}));
}
$('login').addEventListener('submit',e=>{e.preventDefault();$('welcome').hidden=true;$('dashboard').hidden=false;render();});
$('logout').onclick=()=>{$('dashboard').hidden=true;$('welcome').hidden=false;};
$('transaction').addEventListener('submit',e=>{
 e.preventDefault();
 const raw=$('amount').value.trim().replace(',','.');
 if(!/^\d{1,9}(\.\d{1,2})?$/.test(raw)){ $('status').textContent='Geçerli bir tutar girin.';return;}
 const [whole,fraction='']=raw.split('.');const amount=Number(whole)*100+Number(fraction.padEnd(2,'0'));
 const kind=$('type').value; const deposit=kind==='deposit'; if(kind==='transfer' && !/^[A-Za-z0-9-]{4,30}$/.test($('recipient').value.trim())){ $('status').textContent='Geçerli demo alıcı kodu girin.';return;}const next=state.balance+(deposit?amount:-amount);
 if(amount<=0 || next<0 || !Number.isSafeInteger(next)){ $('status').textContent='Geçersiz tutar veya yetersiz bakiye.';return;}
 const updated={balance:next,history:[{label:deposit?'Para yatırma':kind==='transfer'?'Transfer: '+$('recipient').value.trim():'Para çekme',amount,date:new Date().toISOString()},...state.history].slice(0,500)};
 try{localStorage.setItem('ec-bank-v2',JSON.stringify(updated));}catch{$('status').textContent='İşlem kaydedilemedi.';return;}
 state=updated;render();$('status').textContent='İşlem tamamlandı.';e.target.reset();
});
$('theme').onclick=()=>document.body.classList.toggle('dark');

$('type').onchange=()=>{$('recipient-field').hidden=$('type').value!=='transfer';};
$('loan').onsubmit=e=>{e.preventDefault();const p=Number($('principal').value),n=Number($('months').value),r=Number($('rate').value)/100;if(!Number.isFinite(p)||p<=0||p>1000000||!Number.isInteger(n)||n<1||n>60||!Number.isFinite(r)||r<0||r>0.2){$('quote').textContent='Geçersiz kredi bilgileri.';return;}const payment=r===0?p/n:p*r/(1-Math.pow(1+r,-n));$('quote').textContent='Aylık: '+money(Math.round(payment*100))+' · Toplam: '+money(Math.round(payment*n*100))+' (vergi ve masraflar hariç)';};
$('receipt').onclick=()=>{if(!state.history.length){$('status').textContent='Henüz işlem yok.';return;}const t=state.history[0];const url=URL.createObjectURL(new Blob(['E&C DEMO — Gerçek banka dekontu değildir\n'+t.label+'\n'+money(t.amount)+'\n'+t.date],{type:'text/plain;charset=utf-8'}));const a=document.createElement('a');a.href=url;a.download='demo-dekont.txt';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);};
