const state={availableRewards:9691068,upcomingRewards:2000000,dailyLimitRemain:9700000,dailyLimitTotal:10000000,fee:30,currentUser:null,amount:0,lastCompleted:null,transactions:[{title:"LIVE rewards income",time:"03/16/2026, 09:00:00 AM",amount:"USD9,691,068.00",rawAmount:9691068}]};
const screens=document.querySelectorAll(".screen"),transactionsList=document.getElementById("transactionsList"),usernameInput=document.getElementById("usernameInput"),amountInput=document.getElementById("amountInput"),profileCard=document.getElementById("profileCard"),profileImage=document.getElementById("profileImage"),profileFallback=document.getElementById("profileFallback"),profileDisplay=document.getElementById("profileDisplay"),profileUsername=document.getElementById("profileUsername"),profileFollowers=document.getElementById("profileFollowers"),confirmModal=document.getElementById("confirmModal");
function money(n){return Number(n).toLocaleString("en-US",{minimumFractionDigits:2,maximumFractionDigits:2})}
function shortMoney(n){return Number(n).toLocaleString("en-US",{maximumFractionDigits:0})}
function normalizeUsername(name){return String(name||"").trim().replace(/^@+/,"").toLowerCase()}
function goTo(screenId){screens.forEach(s=>s.classList.remove("active"));const target=document.getElementById(screenId);if(target)target.classList.add("active")}
function setText(id,value){const el=document.getElementById(id);if(el)el.textContent=value}

function syncCustomInputs() {
  const a = document.getElementById("customBalanceInput");
  const u = document.getElementById("customUpcomingInput");
  const r = document.getElementById("customRemainInput");
  if (a) a.value = Math.floor(state.availableRewards);
  if (u) u.value = Math.floor(state.upcomingRewards);
  if (r) r.value = Math.floor(state.dailyLimitRemain);
}

function avatarColorFromText(text){const colors=["#fe2c55","#2b87ff","#10b981","#8b5cf6","#f59e0b","#ef4444","#06b6d4"];const str=String(text||"u");let sum=0;for(let i=0;i<str.length;i++)sum+=str.charCodeAt(i);return colors[sum%colors.length]}
function showFallbackAvatar(text){const first=String(text||"U").trim().charAt(0).toUpperCase()||"U";profileImage.classList.add("hidden");profileFallback.classList.remove("hidden");profileFallback.textContent=first;profileFallback.style.background=avatarColorFromText(text)}
function showImageAvatar(src,text){if(src){profileImage.src=src;profileImage.classList.remove("hidden");profileFallback.classList.add("hidden");profileImage.onerror=()=>showFallbackAvatar(text)}else showFallbackAvatar(text)}
function renderCompleteDetails(){if(!state.lastCompleted)return;setText("detailsUser",`TikTok(@${state.lastCompleted.username})`);setText("detailsTime",state.lastCompleted.time);setText("txId",state.lastCompleted.txId);setText("detailsAmount",money(state.lastCompleted.amount));setText("detailsFee",`${money(state.fee)} USD`);setText("detailsReceive",`${money(state.lastCompleted.receive)} USD`)}
function resetTransferForm(){state.currentUser=null;state.amount=0;usernameInput.value="";amountInput.value=0;profileCard.classList.add("hidden");profileImage.src="";profileImage.classList.add("hidden");profileFallback.classList.add("hidden");profileDisplay.textContent="";profileUsername.textContent="";profileFollowers.textContent="";updateUserViews();updateAmountViews()}
function clearTransferInputsOnly(){resetTransferForm()}
function renderTransactions(){transactionsList.innerHTML="";state.transactions.forEach(tx=>{const row=document.createElement("div");row.className="tx-item";row.innerHTML=`<div><div class="tx-title">${tx.title}</div><div class="tx-time">${tx.time}</div></div><div class="tx-amount">${tx.amount}</div>`;transactionsList.appendChild(row)})}
function renderHome(){setText("miniAvailable",`USD${money(state.availableRewards)}`);setText("miniUpcoming",`● USD${money(state.upcomingRewards)}`);setText("balanceMain",shortMoney(state.availableRewards));setText("limitLabel",`$${(state.dailyLimitRemain/1e6).toFixed(1)}M/$${(state.dailyLimitTotal/1e6).toFixed(1)}M`);setText("limitPlain",`${(state.dailyLimitRemain/1e6).toFixed(1)} / ${(state.dailyLimitTotal/1e6).toFixed(1)}M`);const totalIn=state.transactions.filter(t=>Number(t.rawAmount||0)>0).reduce((sum,t)=>sum+Number(t.rawAmount||0),0),totalOut=state.transactions.filter(t=>Number(t.rawAmount||0)<0).reduce((sum,t)=>sum+Math.abs(Number(t.rawAmount||0)),0);setText("inTotal",`USD${money(totalIn)}`);setText("outTotal",`USD${money(totalOut)}`);renderTransactions()}
function updateUserViews(){const username=state.currentUser?state.currentUser.username:"sageastra";setText("sheetUser",`TikTok (@${username})`)}
function updateAmountViews(){const receive=Math.max(0,state.amount-state.fee);amountInput.value=state.amount;setText("receiveView",`USD ${money(receive)}`);setText("sheetAmount",`${money(state.amount)} USD`);setText("sheetFee",`${money(state.fee)} USD`);setText("sheetReceive",`${money(receive)} USD`)}
async function lookupUser(username){const clean=normalizeUsername(username);if(!clean){state.currentUser=null;profileCard.classList.add("hidden");updateUserViews();return}try{const res=await fetch(`/api/tiktok/${clean}`);const data=await res.json();if(!data.found){state.currentUser={username:clean,name:clean,followers:0,pfp:""};profileCard.classList.remove("hidden");showFallbackAvatar(clean);profileDisplay.textContent=clean.charAt(0).toUpperCase()+clean.slice(1);profileUsername.textContent=`@${clean}`;profileFollowers.textContent=`0 followers`;updateUserViews();return}state.currentUser={username:data.username,name:data.name,followers:Number(data.followers||0),pfp:data.pfp};profileCard.classList.remove("hidden");showImageAvatar(data.pfp||"",data.username);profileDisplay.textContent=data.name||data.username;profileUsername.textContent=`@${data.username}`;profileFollowers.textContent=`${Number(data.followers||0).toLocaleString()} followers`;updateUserViews()}catch(err){state.currentUser={username:clean,name:clean,followers:0,pfp:""};profileCard.classList.remove("hidden");showFallbackAvatar(clean);profileDisplay.textContent=clean.charAt(0).toUpperCase()+clean.slice(1);profileUsername.textContent=`@${clean}`;profileFollowers.textContent=`0 followers`;updateUserViews()}}
document.addEventListener("click",e=>{if(e.target.classList.contains("backdrop")){confirmModal.classList.add("hidden");menuModal?.classList.add("hidden")}const go=e.target.closest("[data-go]");if(go){if(go.dataset.go==="screen-home")resetTransferForm();goTo(go.dataset.go)}});
usernameInput.addEventListener("input",e=>lookupUser(e.target.value));
amountInput.addEventListener("input",e=>{state.amount=Math.max(0,Math.floor(Number(e.target.value||0)));updateAmountViews()});
document.getElementById("fillAll").addEventListener("click",()=>{if(!state.currentUser)return;state.amount=Math.min(state.availableRewards,state.dailyLimitRemain);updateAmountViews()});
document.getElementById("openConfirm").addEventListener("click",()=>{if(!state.currentUser)return alert("Enter a TikTok username first");if(state.amount<=0)return alert("Enter transfer amount");if(state.amount>state.availableRewards)return alert("Amount exceeds available rewards");if(state.amount>state.dailyLimitRemain)return alert("Amount exceeds daily limit");confirmModal.classList.remove("hidden")});
document.getElementById("closeConfirm").addEventListener("click",()=>confirmModal.classList.add("hidden"));
document.getElementById("confirmTransfer").addEventListener("click",async()=>{confirmModal.classList.add("hidden");goTo("screen-loading");await new Promise(resolve=>setTimeout(resolve,2000));const completedAmount=Number(state.amount),completedUsername=state.currentUser.username,now=new Date().toLocaleString("en-US"),txId=String(Date.now()),receive=Math.max(0,completedAmount-state.fee);state.lastCompleted={amount:completedAmount,username:completedUsername,time:now,txId,receive};state.availableRewards-=completedAmount;state.dailyLimitRemain-=completedAmount;state.transactions.unshift({title:`Transfer to @${completedUsername}`,time:now,amount:`-USD${money(completedAmount)}`,rawAmount:-completedAmount});setText("bannerTitle","Money sent successfully");setText("bannerText",`${money(completedAmount)} USD sent to @${completedUsername}`);renderHome();renderCompleteDetails();goTo("screen-complete");clearTransferInputsOnly()});

openMenuBtn?.addEventListener("click", () => {
  syncCustomInputs();
  menuModal.classList.remove("hidden");
});
document.getElementById("closeMenu")?.addEventListener("click", () => {
  menuModal.classList.add("hidden");
});
document.getElementById("saveCustomBalance")?.addEventListener("click", () => {
  const a = Number(document.getElementById("customBalanceInput").value || 0);
  const u = Number(document.getElementById("customUpcomingInput").value || 0);
  const r = Number(document.getElementById("customRemainInput").value || 0);
  state.availableRewards = Math.max(0, a);
  state.upcomingRewards = Math.max(0, u);
  state.dailyLimitRemain = Math.max(0, r);
  renderHome();
  menuModal.classList.add("hidden");
});

renderHome();updateUserViews();updateAmountViews();renderCompleteDetails();
