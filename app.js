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
 const deposit=$('type').value==='deposit';const next=state.balance+(deposit?amount:-amount);
 if(amount<=0 || next<0 || !Number.isSafeInteger(next)){ $('status').textContent='Geçersiz tutar veya yetersiz bakiye.';return;}
 const updated={balance:next,history:[{label:deposit?'Para yatırma':'Para çekme',amount,date:new Date().toISOString()},...state.history].slice(0,500)};
 try{localStorage.setItem('ec-bank-v2',JSON.stringify(updated));}catch{$('status').textContent='İşlem kaydedilemedi.';return;}
 state=updated;render();$('status').textContent='İşlem tamamlandı.';e.target.reset();
});
$('theme').onclick=()=>document.body.classList.toggle('dark');
