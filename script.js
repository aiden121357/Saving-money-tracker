const $ = (selector) => document.querySelector(selector);
const setupScreen = $('#setupScreen');
const dashboard = $('#dashboard');
const today = new Date(); today.setDate(today.getDate() + 30); $('#deadline').value = today.toISOString().split('T')[0];
let quest = JSON.parse(localStorage.getItem('bananaQuest') || 'null');
let pendingAction = 'save';

document.querySelectorAll('.color-option').forEach((button) => button.addEventListener('click', () => { document.querySelectorAll('.color-option').forEach((item) => item.classList.remove('active')); button.classList.add('active'); }));
$('#setupForm').addEventListener('submit', (event) => { event.preventDefault(); quest = { goal:Number($('#goal').value), saved:0, deadline:$('#deadline').value, color:$('.color-option.active').dataset.color, entries:[] }; saveQuest(); showDashboard(); });
function saveQuest(){ localStorage.setItem('bananaQuest', JSON.stringify(quest)); }
function showDashboard(){ setupScreen.classList.add('hidden'); dashboard.classList.remove('hidden'); updateDashboard(); }
function updateDashboard(){
  const percent=Math.min(100,Math.round((quest.saved/quest.goal)*100)); $('#percent').textContent=`${percent}%`; $('#progressFill').style.width=`${percent}%`; $('#savedAmount').textContent=`$${quest.saved}`; $('#goalAmount').textContent=`$${quest.goal}`;
  const date=new Date(`${quest.deadline}T00:00:00`).toLocaleDateString(undefined,{month:'short',day:'numeric'}); $('#goalSummary').textContent=`Save $${quest.goal} by ${date}.`;
  const warning=quest.lastAction==='spend'||(quest.entries.length>0 && (Date.now()-new Date(quest.entries[0].date).getTime()>7*86400000)); $('#kongArt').style.transform=`scale(${(1+percent/190)*(warning?.86:1)})`; $('#warning').classList.toggle('hidden',!warning);
  if(warning){ $('#kongMood').textContent='Kong needs a hug'; $('#kongMessage').textContent='Save again soon or his banana stash will shrink.'; } else if(percent>=100){ $('#kongMood').textContent='Kong is a legend!'; $('#kongMessage').textContent='You reached your banana goal!'; } else if(percent>50){ $('#kongMood').textContent='Kong is getting strong!'; $('#kongMessage').textContent='Look at those muscles — keep it up.'; } else { $('#kongMood').textContent='Kong is ready!'; $('#kongMessage').textContent='Every dollar makes him stronger.'; }
  renderHistory();
}
function renderHistory(){ const list=$('#historyList'); if(!quest.entries.length){ list.innerHTML='<p class="empty-history">Your money moves will show up here.</p>'; return; } list.innerHTML=quest.entries.map((entry)=>`<div class="history-item"><div><strong>${escapeHtml(entry.name)}</strong><small>${new Date(entry.date).toLocaleDateString()}</small></div><b class="${entry.type}">${entry.type==='save'?'+':'−'}$${entry.amount}</b></div>`).join(''); }
function escapeHtml(value){ return value.replace(/[&<>'"]/g,(char)=>({'&':'&amp;','<':'&lt;','>':'&gt;',"'":'&#39;','"':'&quot;'}[char])); }
function openAmount(action){ pendingAction=action; let warning=$('#spendWarning'); if(!warning){ warning=document.createElement('div'); warning.id='spendWarning'; warning.className='spend-warning'; warning.textContent='⚠️ Spending money can make Kong lose power. Are you sure?'; $('#amountEntry').before(warning); } warning.classList.toggle('hidden',action!=='spend'); $('#amountEntry').classList.remove('hidden'); $('#entryName').focus(); }
$('#saveButton').addEventListener('click',()=>openAmount('save')); $('#spendButton').addEventListener('click',()=>{ if(window.confirm('⚠️ Spending money can make Kong lose power. Are you sure?')) openAmount('spend'); });
$('#confirmAmount').addEventListener('click',()=>{ const amount=Math.max(0,Number($('#amount').value)); const name=$('#entryName').value.trim() || (pendingAction==='save'?'Saved money':'Spent money'); if(!amount)return; if(pendingAction==='spend' && !window.confirm(`Confirm spending $${amount}? Kong may lose power.`))return; quest.saved=Math.max(0,quest.saved+(pendingAction==='save'?amount:-amount)); quest.lastAction=pendingAction; quest.entries.unshift({name,amount,type:pendingAction,date:new Date().toISOString()}); saveQuest(); updateDashboard(); $('#amountEntry').classList.add('hidden'); $('#entryName').value=''; $('#tip').textContent=pendingAction==='save'?'Nice save! Kong just powered up.':'Kong is feeling a little blue. Save again soon!'; });
$('#editQuest').addEventListener('click',()=>{ dashboard.classList.add('hidden'); setupScreen.classList.remove('hidden'); $('#goal').value=quest.goal; $('#deadline').value=quest.deadline; });
$('#resetQuest').addEventListener('click',()=>{ localStorage.removeItem('bananaQuest'); location.reload(); });
const alwaysVisibleSpendWarning=document.createElement('div'); alwaysVisibleSpendWarning.id='spendWarning'; alwaysVisibleSpendWarning.className='spend-warning'; alwaysVisibleSpendWarning.textContent='⚠️ Spending money can make Kong lose power. Are you sure?'; $('#amountEntry').before(alwaysVisibleSpendWarning);
if(quest){ quest.entries=quest.entries||[]; showDashboard(); }
