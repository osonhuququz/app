let mode="",items=[],answers={},lastMode="",difficulty=1,customTestSetCache={};
function start(m,d=1){
 closeCustomTestsetMenu();
 const id=String(m).startsWith("custom_")?String(m).slice(7):"";
 const custom=customTestSetCache[id];
 if(!custom||!Array.isArray(custom.questions)||!custom.questions.length)return;
 mode=m;lastMode=m;difficulty=d;answers={};
 items=custom.questions.map(q=>({...q,topic:q.topic||custom.title,subject:"Huquq",weight:2}));
 document.getElementById("home").classList.add("hidden");document.getElementById("homeHero").classList.add("hidden");document.getElementById("profilePage").classList.add("hidden");document.getElementById("result").classList.add("hidden");document.getElementById("exam").classList.remove("hidden");document.getElementById("examtitle").textContent=custom.title;document.getElementById("examtag").textContent=items.length+" savol";document.getElementById("finish").textContent="Natijani ko‘rish";render();
}
function escapeTestHtml(value){return String(value??"").replace(/[&<>"']/g,char=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[char]))}
function formatQuestion(text){return escapeTestHtml(text).replace(/&lt;br\s*\/?\s*&gt;/gi,"<br>").replace(/(?:\s|<br\s*\/?\s*>|;\s*)((?:I|II|III|IV|V|VI|VII|VIII|IX|X)[.)]\s)/g,"<br>$1").replace(/(?:\s|<br\s*\/?\s*>|;\s*)(\d+[).]\s)/g,"<br>$1").replace(/(?:\s|<br\s*\/?\s*>|;\s*)([a-z][).]\s)/g,"<br>$1")}
function render(){const root=document.getElementById("questions");root.replaceChildren();items.forEach((q,i)=>{const d=document.createElement("div");d.className="question";d.innerHTML='<h3>'+(i+1)+'. '+formatQuestion(q.q)+'</h3><div class="answers">'+q.a.map((a,j)=>'<label class="answer"><input type="radio" name="q'+i+'" value="'+j+'" '+(answers[i]===j?'checked':'')+'><span>'+String.fromCharCode(65+j)+') '+escapeTestHtml(a)+'</span></label>').join("")+'</div>';d.querySelectorAll("input").forEach(x=>x.addEventListener("change",()=>{answers[i]=Number(x.value);updateProgress()}));root.appendChild(d)});updateProgress()}
function updateProgress(){const n=Object.keys(answers).length;document.getElementById("bar").style.width=(n/items.length*100)+"%";document.getElementById("counter").textContent=n+" / "+items.length+" ta javob belgilandi"}
function finish(){let correct=0;items.forEach((q,i)=>{if(answers[i]===q.c)correct++});const pct=Math.round(correct/items.length*100);const score=correct*2;document.getElementById("exam").classList.add("hidden");document.getElementById("result").classList.remove("hidden");window.scrollTo({top:0,behavior:"instant"});document.getElementById("percent").textContent=pct+"%";document.getElementById("score").textContent=score+" / "+(items.length*2);document.getElementById("correct").textContent=correct+"/"+items.length;let rev=document.getElementById("review");rev.replaceChildren();items.forEach((q,i)=>{if(answers[i]!==q.c){let el=document.createElement("div");el.className="review-item";el.innerHTML='<b class="bad">'+(i+1)+'. '+formatQuestion(q.q)+'</b><div class="small">Sizning javobingiz: '+(answers[i]===undefined?"Belgilanmagan":escapeTestHtml(q.a[answers[i]]))+'</div><div class="small good">To‘g‘ri javob: '+escapeTestHtml(q.a[q.c])+'</div><div class="small muted">Mavzu: '+escapeTestHtml(q.topic)+'</div>';rev.appendChild(el)}});if(!rev.children.length){const p=document.createElement("p");p.className="good";p.textContent="Barcha savollarga to‘g‘ri javob berdingiz!";rev.appendChild(p)}}
function goHome(){showHomePage();openTestsets()}
function restart(){start(lastMode,difficulty)}
function syncThemeSwitch(){const s=document.getElementById("darkModeSwitch");if(s)s.setAttribute("aria-checked",document.body.dataset.theme==="dark"?"true":"false")}
function applyTheme(theme){document.body.dataset.theme=theme;localStorage.setItem("oh_theme",theme);syncThemeSwitch()}
function toggleTheme(){applyTheme(document.body.dataset.theme==="dark"?"light":"dark")}
function openSettings(){document.getElementById("settingsBackdrop").classList.remove("hidden");syncThemeSwitch();syncPremiumSettingEntry();if(currentAuthUser&&!isAdminUser())void refreshSupportUserCount()}
function syncPremiumSettingEntry(){const entry=document.getElementById("premiumSettingEntry");if(!entry)return;const guest=!(currentAuthUser&&currentProfile),pending=!!window.premiumRequestPending;entry.disabled=guest||pending;entry.classList.toggle("premium-guest-locked",guest);entry.classList.toggle("premium-request-pending",pending);entry.setAttribute("aria-disabled",guest||pending?"true":"false");const status=document.getElementById("premiumSettingStatus");if(status)status.textContent=pending?"Kutilmoqda...":"";entry.title=guest?"Premium bo‘limi uchun avval hisobga kiring":pending?"Administrator xulosasi kutilmoqda":"Premium"}


let supportConversationId=null,supportAdminMode=false,supportImageFile=null,supportPollTimer=null,supportPreviewUrl=null,supportPendingBubble=null,supportMessageLoadBusy=false,supportSending=false,supportLastRenderedSignature="",supportSignedImageUrls=new Map();
const supportHeadsetSvg='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 13v-2a9 9 0 0 1 18 0v2"/><path d="M3 13h3v6H5a2 2 0 0 1-2-2zM21 13h-3v6h1a2 2 0 0 1 2-2z"/></svg>';
function syncSupportAdminButton(){const b=document.getElementById("supportAdminBell");if(b)b.classList.toggle("visible",isAdminUser());if(isAdminUser())void refreshSupportAdminCount()}
function openSupportChat(){if(!currentAuthUser||!currentProfile){closeSettings();openProfileEntry();return}supportAdminMode=false;supportConversationId=null;supportImageFile=null;document.getElementById("supportBackdrop").classList.remove("hidden");document.getElementById("supportUserList").classList.add("hidden");document.getElementById("supportMessages").classList.remove("hidden");document.getElementById("supportBackBtn").classList.remove("visible");document.getElementById("supportHeadTitle").textContent="Yordam xizmati";document.getElementById("supportHeadSub").textContent="";document.getElementById("supportHeadAvatar").innerHTML=supportHeadsetSvg;document.querySelector(".support-window").classList.remove("admin-list-mode");document.getElementById("supportMessageInput").value="";supportClearImagePreview();closeSettings();startSupportPolling();void ensureSupportConversation()}
async function ensureSupportConversation(){try{await ensureSupabaseSession();const {data,error}=await supabaseClient.from("support_conversations").upsert({user_id:currentAuthUser.id},{onConflict:"user_id"}).select("id").single();if(error)throw error;supportConversationId=data.id;await loadSupportMessages();if(!isAdminUser())await markSupportUserMessagesRead()}catch(e){console.error("Support:",e);supportRenderError("Suhbatni ochib bo‘lmadi. Qayta urinib ko‘ring.")}}
function supportRenderError(message){const root=document.getElementById("supportMessages");let note=root.querySelector(".support-error");if(!note){note=document.createElement("div");note.className="support-empty support-error";root.appendChild(note)}note.textContent=message;root.classList.remove("hidden")}
function supportClearImagePreview(){if(supportPreviewUrl){URL.revokeObjectURL(supportPreviewUrl);supportPreviewUrl=null}const p=document.getElementById("supportImagePreview");p.classList.remove("visible");p.textContent=""}
function supportImageChanged(input){const f=input.files&&input.files[0];if(!f){supportImageFile=null;supportClearImagePreview();return}if(!["image/jpeg","image/png","image/webp","image/gif"].includes(f.type)){supportImageFile=null;supportClearImagePreview();supportRenderError("JPEG, PNG, WebP yoki GIF formatidagi rasm yuboring.");input.value="";return}if(f.size>2097152){supportImageFile=null;supportClearImagePreview();supportRenderError("Rasm hajmi 2 MB dan oshmasin.");input.value="";return}supportImageFile=f;supportClearImagePreview();supportPreviewUrl=URL.createObjectURL(f);const p=document.getElementById("supportImagePreview");const img=document.createElement("img");img.src=supportPreviewUrl;img.alt="Yuboriladigan rasm";const label=document.createElement("span");label.textContent=f.name;label.style.cssText="font-size:12px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;max-width:65%";const remove=document.createElement("button");remove.type="button";remove.textContent="×";remove.setAttribute("aria-label","Rasmni olib tashlash");remove.onclick=()=>{document.getElementById("supportImageInput").value="";supportImageFile=null;supportClearImagePreview()};p.append(img,label,remove);p.classList.add("visible")}
function supportInputKeydown(e){if(e.key==="Enter"&&!e.shiftKey){e.preventDefault();void sendSupportMessage()}}
function supportBuildBubble(message,mine){const bubble=document.createElement("div");bubble.className="support-bubble"+(mine?" mine":"");if(message.attachment_path&&message.localFile){const img=document.createElement("img");img.src=message.localPreviewUrl||"";img.alt="Yuboriladigan rasm";bubble.appendChild(img)}if(message.body){const t=document.createElement("div");t.textContent=message.body;bubble.appendChild(t)}if(message.pending){bubble.classList.add("pending");const state=document.createElement("div");state.className="support-pending-state";const spinner=document.createElement("span");spinner.className="support-spinner";const label=document.createElement("span");label.textContent="Yuborilmoqda";state.append(spinner,label);bubble.appendChild(state)}return bubble}
async function sendSupportMessage(){const input=document.getElementById("supportMessageInput"),body=input.value.trim(),file=supportImageFile;if(!body&&!file)return;if(!currentAuthUser||!supportConversationId||!supabaseClient||supportSending)return;if(file&&(!["image/jpeg","image/png","image/webp","image/gif"].includes(file.type)||file.size>2097152)){supportRenderError("JPEG, PNG, WebP yoki GIF formatidagi rasm 2 MB dan oshmasin.");return}supportSending=true;const btn=document.getElementById("supportSendBtn");btn.disabled=true;const localPreviewUrl=file?URL.createObjectURL(file):null;const pending=supportBuildBubble({body,attachment_path:file?"local":null,localFile:file,localPreviewUrl,pending:true},true);document.getElementById("supportMessages").appendChild(pending);document.getElementById("supportMessages").scrollTop=document.getElementById("supportMessages").scrollHeight;const sendBody=body,sendFile=file;input.value="";document.getElementById("supportImageInput").value="";supportImageFile=null;supportClearImagePreview();try{let path=null;if(sendFile){const ext=(sendFile.name.split(".").pop()||"jpg").toLowerCase().replace(/[^a-z0-9]/g,"").slice(0,6)||"jpg";path=currentAuthUser.id+"/"+supportConversationId+"/"+crypto.randomUUID()+"."+ext;const {error}=await supabaseClient.storage.from("support-attachments").upload(path,sendFile,{contentType:sendFile.type,upsert:false});if(error)throw error}const {error}=await supabaseClient.from("support_messages").insert({conversation_id:supportConversationId,sender_id:currentAuthUser.id,body:sendBody,attachment_path:path,attachment_type:sendFile?.type||null});if(error){if(path)await supabaseClient.storage.from("support-attachments").remove([path]);throw error}pending.remove();if(localPreviewUrl)URL.revokeObjectURL(localPreviewUrl);supportLastRenderedSignature="";supportSending=false;await supabaseClient.from("support_conversations").update({last_message_at:new Date().toISOString()}).eq("id",supportConversationId);await loadSupportMessages(true);if(isAdminUser())await refreshSupportAdminCount();else await refreshSupportUserCount()}catch(e){console.error("Support xabar:",e);pending.remove();input.value=sendBody;if(sendFile){supportImageFile=sendFile;const dt=new DataTransfer();dt.items.add(sendFile);const imageInput=document.getElementById("supportImageInput");imageInput.files=dt.files;supportImageChanged(imageInput)}const errorNote=document.createElement("div");errorNote.className="support-empty";errorNote.textContent="Xabar yuborilmadi. Matn va rasm saqlandi, qayta yuborishingiz mumkin.";document.getElementById("supportMessages").appendChild(errorNote);document.getElementById("supportMessages").scrollTop=document.getElementById("supportMessages").scrollHeight}finally{if(localPreviewUrl)URL.revokeObjectURL(localPreviewUrl);supportSending=false;btn.disabled=false}}
function openSupportImageViewer(src){const viewer=document.getElementById("supportImageViewer"),photo=document.getElementById("supportImageViewerPhoto");if(!viewer||!photo||!src)return;photo.src=src;viewer.classList.remove("hidden")}function closeSupportImageViewer(){const viewer=document.getElementById("supportImageViewer"),photo=document.getElementById("supportImageViewerPhoto");if(viewer)viewer.classList.add("hidden");if(photo)photo.removeAttribute("src")}
async function openSupportAttachment(path){if(!path||!supabaseClient)return;const {data,error}=await supabaseClient.storage.from("support-attachments").createSignedUrl(path,300);if(error||!data?.signedUrl){supportRenderError("Rasmni ochib bo‘lmadi. Qayta urinib ko‘ring.");return}openSupportImageViewer(data.signedUrl)}
async function loadSupportMessages(force=false){if(!supportConversationId||!supabaseClient||supportMessageLoadBusy||supportSending)return;supportMessageLoadBusy=true;try{const root=document.getElementById("supportMessages");const {data,error}=await supabaseClient.from("support_messages").select("id,conversation_id,sender_id,body,attachment_path,attachment_type,created_at,read_at").eq("conversation_id",supportConversationId).order("created_at",{ascending:true});if(error){supportRenderError("Xabarlar yuklanmadi.");return}if(!isAdminUser())await markSupportUserMessagesRead();const signature=(data||[]).map(m=>m.id+":"+m.read_at+":"+m.attachment_path).join("|");if(!force&&signature===supportLastRenderedSignature)return;supportLastRenderedSignature=signature;root.textContent="";if(!data?.length){const empty=document.createElement("div");empty.className="support-empty";empty.textContent="Savolingiz yoki taklifingizni yozishingiz mumkin.";root.appendChild(empty)}for(const m of data){const bubble=supportBuildBubble(m,m.sender_id===currentAuthUser.id);if(m.attachment_path){const cached=supportSignedImageUrls.get(m.attachment_path);let signedUrl=cached&&cached.expiresAt>Date.now()+60000?cached.url:null;if(!signedUrl){const {data:link,error:le}=await supabaseClient.storage.from("support-attachments").createSignedUrl(m.attachment_path,3600);if(!le&&link?.signedUrl){signedUrl=link.signedUrl;supportSignedImageUrls.set(m.attachment_path,{url:signedUrl,expiresAt:Date.now()+3500000})}}if(signedUrl){const img=document.createElement("img");img.src=signedUrl;img.alt="Yuborilgan rasm";img.loading="eager";img.decoding="async";img.addEventListener("click",()=>void openSupportAttachment(m.attachment_path));bubble.insertBefore(img,bubble.firstChild)}}root.appendChild(bubble)}root.scrollTop=root.scrollHeight;if(supportAdminMode)await markSupportConversationRead()}finally{supportMessageLoadBusy=false}}
async function openSupportAdminInbox(){if(!isAdminUser()||!supabaseClient)return;supportAdminMode=true;supportConversationId=null;document.getElementById("supportBackdrop").classList.remove("hidden");document.getElementById("supportMessages").classList.add("hidden");document.getElementById("supportUserList").classList.remove("hidden");document.getElementById("supportBackBtn").classList.remove("visible");document.getElementById("supportHeadTitle").textContent="Yordam xabarlari";document.getElementById("supportHeadSub").textContent="";document.getElementById("supportHeadAvatar").innerHTML=supportHeadsetSvg;document.querySelector(".support-window").classList.add("admin-list-mode");startSupportPolling();await loadSupportAdminList()}
async function loadSupportAdminList(){const root=document.getElementById("supportUserList");const {data,error}=await supabaseClient.from("support_conversations").select("id,user_id,last_message_at").order("last_message_at",{ascending:false});if(error){root.textContent="Ro‘yxat yuklanmadi.";return}if(!data?.length){root.textContent="Hozircha murojaatlar yo‘q.";void refreshSupportAdminCount();return}const ids=data.map(x=>x.user_id);const [{data:profiles},{data:latestMessages}]=await Promise.all([supabaseClient.from("profiles").select("id,username,avatar_url").in("id",ids),supabaseClient.from("support_messages").select("conversation_id,body,attachment_path,read_at,sender_id,created_at").in("conversation_id",data.map(x=>x.id)).order("created_at",{ascending:false})]);const map=new Map((profiles||[]).map(p=>[p.id,p]));const latest=new Map();for(const m of latestMessages||[])if(!latest.has(m.conversation_id))latest.set(m.conversation_id,m);const unreadByConversation=new Map();for(const m of latestMessages||[])if(m.sender_id!==currentAuthUser.id&&!m.read_at)unreadByConversation.set(m.conversation_id,(unreadByConversation.get(m.conversation_id)||0)+1);root.textContent="";for(const c of data){const p=map.get(c.user_id)||{username:"foydalanuvchi"};const row=document.createElement("button");row.type="button";row.className="support-user-row";const avatar=document.createElement("span");avatar.className="support-avatar";if(p.avatar_url){const img=document.createElement("img");img.src=p.avatar_url;img.alt="";avatar.appendChild(img)}else avatar.textContent=(p.username||"U").charAt(0).toUpperCase();const copy=document.createElement("span");copy.className="support-user-copy";const name=document.createElement("strong");name.textContent="@"+(p.username||"foydalanuvchi");copy.append(name);const unread=unreadByConversation.get(c.id)||0;let unreadBadge=null;if(unread){unreadBadge=document.createElement("span");unreadBadge.className="support-row-unread";unreadBadge.textContent=unread>99?"99+":String(unread)}row.append(avatar,copy);if(unreadBadge)row.append(unreadBadge);row.addEventListener("click",()=>openSupportAdminConversation(c,p));root.appendChild(row)}await refreshSupportAdminCount()}
async function openSupportAdminConversation(c,p){supportConversationId=c.id;document.getElementById("supportUserList").classList.add("hidden");document.getElementById("supportMessages").classList.remove("hidden");document.querySelector(".support-window").classList.remove("admin-list-mode");document.getElementById("supportBackBtn").classList.add("visible");document.getElementById("supportHeadTitle").textContent="@"+(p.username||"foydalanuvchi");document.getElementById("supportHeadSub").textContent="";const avatar=document.getElementById("supportHeadAvatar");avatar.replaceChildren();if(p.avatar_url){const img=document.createElement("img");img.src=p.avatar_url;img.alt="";avatar.appendChild(img)}else avatar.innerHTML=supportHeadsetSvg;await loadSupportMessages();await refreshSupportAdminCount()}
async function markSupportConversationRead(){if(!isAdminUser()||!supportConversationId||!supabaseClient)return;const {error}=await supabaseClient.from("support_messages").update({read_at:new Date().toISOString()}).eq("conversation_id",supportConversationId).neq("sender_id",currentAuthUser.id).is("read_at",null);if(error)console.error("Support read status:",error);await refreshSupportAdminCount()}
async function refreshSupportUserCount(){const badge=document.getElementById("supportUserUnreadCount");if(!badge||!currentAuthUser||isAdminUser()||!supabaseClient)return;try{const {data:conversation,error:conversationError}=await supabaseClient.from("support_conversations").select("id").eq("user_id",currentAuthUser.id).maybeSingle();if(conversationError)throw conversationError;if(!conversation){badge.classList.add("hidden");return}const {count,error}=await supabaseClient.from("support_messages").select("id",{count:"exact",head:true}).eq("conversation_id",conversation.id).neq("sender_id",currentAuthUser.id).is("read_at",null);if(error)throw error;badge.textContent=count>99?"99+":String(count||0);badge.classList.toggle("hidden",!count)}catch(error){console.warn("Yordam xabarlari soni:",error)}}
async function markSupportUserMessagesRead(){if(!currentAuthUser||isAdminUser()||!supportConversationId||!supabaseClient)return;const {error}=await supabaseClient.from("support_messages").update({read_at:new Date().toISOString()}).eq("conversation_id",supportConversationId).neq("sender_id",currentAuthUser.id).is("read_at",null);if(error)console.error("Foydalanuvchi xabarini o‘qildi:",error);await refreshSupportUserCount()}
function supportBackToList(){if(!supportAdminMode)return;supportConversationId=null;supportLastRenderedSignature="";document.getElementById("supportBackBtn").classList.remove("visible");document.getElementById("supportMessages").classList.add("hidden");document.getElementById("supportUserList").classList.remove("hidden");document.querySelector(".support-window").classList.add("admin-list-mode");document.getElementById("supportHeadTitle").textContent="Yordam xabarlari";document.getElementById("supportHeadSub").textContent="";document.getElementById("supportHeadAvatar").innerHTML=supportHeadsetSvg;void loadSupportAdminList()}
async function refreshSupportAdminCount(){const dot=document.getElementById("supportAdminCount");if(!dot||!isAdminUser()||!supabaseClient)return;const {count,error}=await supabaseClient.from("support_messages").select("id",{count:"exact",head:true}).neq("sender_id",currentAuthUser.id).is("read_at",null);if(!error){dot.textContent=count>99?"99+":String(count);dot.classList.toggle("hidden",!count)}}
function startSupportPolling(){if(supportPollTimer)clearInterval(supportPollTimer);supportPollTimer=setInterval(()=>{if(document.getElementById("supportBackdrop").classList.contains("hidden"))return;if(supportAdminMode&&!supportConversationId)void loadSupportAdminList();else if(supportConversationId)void loadSupportMessages();if(supportAdminMode)void refreshSupportAdminCount()},8000)}
function closeSupportChat(){document.getElementById("supportBackdrop").classList.add("hidden");supportImageFile=null;supportLastRenderedSignature="";supportClearImagePreview();if(supportPollTimer){clearInterval(supportPollTimer);supportPollTimer=null}}
function supportBackdropClose(e){if(e.target.id==="supportBackdrop")closeSupportChat()}
function isAdminUser(){return !!(currentAuthUser&&currentAuthUser.app_metadata?.role==="admin")}
let openingTestsets=false;
async function openTestsets(){
 const backdrop=document.getElementById("testsetsBackdrop");
 if(openingTestsets||!backdrop.classList.contains("hidden"))return;
 openingTestsets=true;backdrop.classList.remove("hidden");
 document.getElementById("adminCreateTestsetBtn").classList.add("hidden");
 document.getElementById("testsetListView").classList.remove("hidden");
 document.getElementById("adminTestsetMetaStep").classList.add("hidden");
 document.getElementById("adminTestsetQuestionsStep").classList.add("hidden");
 try{
  await ensureSupabaseSession();
  document.getElementById("adminCreateTestsetBtn").classList.toggle("hidden",!isAdminUser());
  await refreshPremiumAccess();
  await loadCustomTestCollections();
  applyPremiumAccessToTestRows();
  Object.values(customTestSetCache).forEach(set=>{if(!set.is_premium||currentUserHasPremium||isAdminUser())void prefetchCustomTestQuestions(set)});
 }catch(error){console.error("Test to‘plamlarini ochish:",error);const empty=document.getElementById("testsetEmptyMessage");if(empty){empty.textContent="Test to‘plamlari yuklanmadi. Internet aloqasini tekshirib qayta urinib ko‘ring.";empty.classList.remove("hidden")}}
 finally{openingTestsets=false}
}
async function refreshPremiumAccess(){
 currentUserHasPremium=false;
 if(!supabaseClient||!currentAuthUser)return false;
 const {data,error}=await supabaseClient.from("subscriptions").select("plan,status,expires_at").eq("user_id",currentAuthUser.id).maybeSingle();
 if(error){console.error("Premium holati:",error);return false}
 currentUserHasPremium=!!(data&&data.plan==="premium"&&data.status==="active"&&(!data.expires_at||new Date(data.expires_at).getTime()>Date.now()));
 return currentUserHasPremium;
}
let currentUserHasPremium=false;
let customTestQuestionsPromises={};
function prefetchCustomTestQuestions(set){
 if(!supabaseClient||!set?.id)return Promise.resolve(null);
 const cached=customTestSetCache[set.id];if(cached&&Array.isArray(cached.questions)&&cached.questions.length)return Promise.resolve(cached.questions);
 if(customTestQuestionsPromises[set.id])return customTestQuestionsPromises[set.id];
 const task=supabaseClient.rpc("get_test_collection_questions",{p_collection_id:set.id}).abortSignal(AbortSignal.timeout(15000)).then(({data,error})=>{
  if(error)throw error;
  if(!Array.isArray(data)||!data.length)throw new Error("To‘plamda test savollari yo‘q.");
  customTestSetCache[set.id]={...set,questions:data};return data;
 }).catch(error=>{delete customTestQuestionsPromises[set.id];console.warn("Testlarni oldindan yuklash:",set.title,error);return null});
 customTestQuestionsPromises[set.id]=task;return task;
}
function applyPremiumAccessToTestRows(){
 document.querySelectorAll("#testsetList .custom-testset-row").forEach(row=>{
  const button=row.querySelector(".custom-testset-item");if(!button)return;
  const set=customTestSetCache[button.dataset.collectionId];if(!set)return;
  const locked=!!set.is_premium&&!currentUserHasPremium&&!isAdminUser();
  button.classList.toggle("premium-locked",locked);button.disabled=locked;
  const lock=button.querySelector(".premium-lock-icon");
  if(locked&&!lock){const icon=document.createElement("span");icon.className="premium-lock-icon";icon.setAttribute("aria-hidden","true");icon.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><rect x="4.5" y="10" width="15" height="11" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3"/><path d="M12 14v3"/></svg>';button.appendChild(icon)}
  if(!locked)lock?.remove();
 });
}
function renderCustomTestCollections(data){
 const list=document.getElementById("testsetList");if(!list)return;
 const empty=document.getElementById("testsetEmptyMessage");
 list.querySelectorAll(".custom-testset-row").forEach(el=>el.remove());
 (data||[]).forEach(set=>{
  const row=document.createElement("div");row.className="custom-testset-row";
  const button=document.createElement("button");button.type="button";button.className="testset-item custom-testset-item";
  if(set.is_premium){button.classList.add("premium-testset-item");if(!currentUserHasPremium&&!isAdminUser())button.classList.add("premium-locked")}
  button.dataset.collectionId=set.id;customTestSetCache[set.id]={...(customTestSetCache[set.id]||{}),...set};
  const title=document.createElement("strong");title.textContent=set.title;
  const date=document.createElement("span");date.textContent=new Date(set.test_date+"T00:00:00").toLocaleDateString("uz-UZ",{year:"numeric",month:"long",day:"numeric"});
  button.append(title,date);
  if(set.is_premium&&!currentUserHasPremium&&!isAdminUser()){
   const lock=document.createElement("span");lock.className="premium-lock-icon";lock.setAttribute("aria-hidden","true");lock.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><rect x="4.5" y="10" width="15" height="11" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3"/><path d="M12 14v3"/></svg>';button.appendChild(lock);
   button.disabled=true;button.setAttribute("aria-label",set.title+" — faqat Premium uchun");
  }else button.addEventListener("click",()=>chooseCustomTestset(set.id));
  row.appendChild(button);
  if(isAdminUser()){const menuButton=document.createElement("button");menuButton.type="button";menuButton.className="custom-testset-menu-trigger";menuButton.textContent="☰";menuButton.setAttribute("aria-label","To‘plam sozlamalari");menuButton.title="Sozlamalar";menuButton.addEventListener("click",event=>{event.stopPropagation();openCustomTestsetMenu(set.id,set.title,menuButton)});row.appendChild(menuButton)}
  list.appendChild(row);
 });
 if(empty){empty.textContent="Hozircha test to‘plamlari yo‘q";empty.classList.toggle("hidden",(data||[]).length>0)}
}
async function loadCustomTestCollections(){
 if(!supabaseClient)return;
 const list=document.getElementById("testsetList");if(!list)return;
 const empty=document.getElementById("testsetEmptyMessage");
 if(empty){empty.textContent="Yuklanmoqda...";empty.classList.remove("hidden")}
 const {data,error}=await supabaseClient.from("test_collections").select("id,title,test_date,is_premium,sort_order,created_at").order("sort_order",{ascending:true}).order("created_at",{ascending:true});
 if(error){console.error("Test to‘plamlari:",error);if(empty){empty.textContent="To‘plamlarni yuklashda xatolik. Internet aloqasini tekshirib qayta urinib ko‘ring.";empty.classList.remove("hidden")}return}
 const rows=data||[];
 renderCustomTestCollections(rows);
 rows.forEach(set=>{if(!set.is_premium||currentUserHasPremium||isAdminUser())void prefetchCustomTestQuestions(set)});
}
let activeCustomTestset={id:null,title:""};
function ensureCustomTestsetMenu(){
 let menu=document.getElementById("customTestsetMenu");if(menu)return menu;
 menu=document.createElement("div");menu.id="customTestsetMenu";menu.className="custom-testset-menu hidden";menu.innerHTML='<button type="button" class="custom-testset-move" onclick="moveActiveCustomTestCollection(-1)">↑ Yuqoriga</button><button type="button" class="custom-testset-move" onclick="moveActiveCustomTestCollection(1)">↓ Pastga</button><button type="button" onclick="editCustomTestCollection()">Tahrirlash</button><button type="button" class="delete-action" onclick="deleteActiveCustomTestCollection()">O‘chirish</button>';document.body.appendChild(menu);
 if(!menu.dataset.dismissBound){menu.dataset.dismissBound="1";document.addEventListener("pointerdown",event=>{const current=document.getElementById("customTestsetMenu");if(!current||current.classList.contains("hidden"))return;if(current.contains(event.target)||event.target.closest(".custom-testset-menu-trigger"))return;closeCustomTestsetMenu()});document.addEventListener("keydown",event=>{if(event.key==="Escape")closeCustomTestsetMenu()});window.addEventListener("scroll",closeCustomTestsetMenu,true)}
 return menu;
}
function openCustomTestsetMenu(id,title,trigger){
 if(!isAdminUser())return;
 activeCustomTestset={id,title};const menu=ensureCustomTestsetMenu();menu.querySelectorAll("button").forEach(button=>button.disabled=false);menu.classList.remove("hidden");const rect=trigger.getBoundingClientRect(),width=menu.offsetWidth||160,height=menu.offsetHeight||170,left=Math.max(10,Math.min(window.innerWidth-width-10,rect.right-width));const top=rect.bottom+height+8<=window.innerHeight?rect.bottom+5:Math.max(10,rect.top-height-5);menu.style.left=left+"px";menu.style.top=top+"px";
 const rows=[...document.querySelectorAll("#testsetList > .custom-testset-row")],index=rows.findIndex(row=>row.querySelector(".custom-testset-menu-trigger")===trigger);const moveButtons=menu.querySelectorAll(".custom-testset-move");moveButtons[0].disabled=index<=0;moveButtons[1].disabled=index<0||index>=rows.length-1;
}
function closeCustomTestsetMenu(){const menu=document.getElementById("customTestsetMenu");if(menu)menu.classList.add("hidden");activeCustomTestset={id:null,title:""}}
let customTestsetMoveBusy=false;
async function moveActiveCustomTestCollection(direction){
 const item={...activeCustomTestset};if(!isAdminUser()||customTestsetMoveBusy)return;
 const menu=document.getElementById("customTestsetMenu"),moveButtons=menu?[...menu.querySelectorAll(".custom-testset-move")]:[];
 if(!item.id||!supabaseClient)return;
 customTestsetMoveBusy=true;moveButtons.forEach(b=>b.disabled=true);
 try{
  const {data,error}=await supabaseClient.from("test_collections").select("id,sort_order,created_at").order("sort_order",{ascending:true,nullsFirst:false}).order("created_at",{ascending:true});
  if(error)throw error;
  const ordered=[...(data||[])],index=ordered.findIndex(x=>x.id===item.id),next=index+direction;
  if(index<0||next<0||next>=ordered.length)return;
  [ordered[index],ordered[next]]=[ordered[next],ordered[index]];
  const results=await Promise.all(ordered.map((entry,position)=>supabaseClient.from("test_collections").update({sort_order:position+1}).eq("id",entry.id)));
  const failed=results.find(x=>x.error);if(failed)throw failed.error;
  closeCustomTestsetMenu();await loadCustomTestCollections();
 }catch(error){console.error("To‘plam tartibini saqlash:",error);alert("To‘plam tartibini o‘zgartirib bo‘lmadi. Qayta urinib ko‘ring.");moveButtons.forEach(b=>b.disabled=false)}
 finally{customTestsetMoveBusy=false}
}
async function deleteActiveCustomTestCollection(){const item={...activeCustomTestset};closeCustomTestsetMenu();if(item.id)await deleteCustomTestCollection(item.id,item.title)}
async function editCustomTestCollection(){
 const item=activeCustomTestset;closeCustomTestsetMenu();if(!isAdminUser())return;
 if(!item.id)return;
 const [metaResult,questionsResult]=await Promise.all([
  supabaseClient.from("test_collections").select("id,title,test_date,is_premium,sort_order").eq("id",item.id).single(),
  supabaseClient.rpc("get_test_collection_questions",{p_collection_id:item.id})
 ]);
 const {data,error}=metaResult;const {data:questions,error:questionsError}=questionsResult;
 if(error||!data){await showSiteAlert("Xatolik","To‘plam ma’lumotlari yuklanmadi.");return}
 if(questionsError){await showSiteAlert("Xatolik",questionsError.message||"Test savollari yuklanmadi.");return}data.questions=questions;
 await openAdminTestsetMeta(false);document.getElementById("adminTestsetTitle").value=data.title;document.getElementById("adminTestsetDate").value=data.test_date;document.getElementById("adminTestsetDateButton").textContent=formatAdminDate(data.test_date);document.getElementById("adminTestsetPremium").checked=!!data.is_premium;
 adminTestsetDraft={id:data.id,title:data.title,date:data.test_date,is_premium:!!data.is_premium,sort_order:data.sort_order,editing:true};
 document.getElementById("adminTestsetMetaStep").classList.add("hidden");document.getElementById("adminTestsetQuestionsStep").classList.remove("hidden");document.getElementById("adminQuestionStepTitle").textContent=data.title;
 const root=document.getElementById("adminQuestionEditors");root.replaceChildren();
 for(let i=0;i<30;i++){createAdminQuestionCard(i,root);const q=(data.questions||[])[i];if(q){const card=root.lastElementChild;card.querySelector(".admin-question-text").value=q.q||"";card.querySelectorAll(".admin-option").forEach((input,j)=>input.value=(q.a||[])[j]||"");const correct=Number(q.c)||0;card.querySelector(".admin-correct-answer").value=String(correct);card.querySelectorAll(".admin-correct-choice").forEach((btn,j)=>btn.classList.toggle("selected",j===correct))}}
 document.getElementById("adminTestsetMessage").textContent="";showAdminQuestion(0);updateAdminQuestionCount();
}
let siteConfirmResolver=null;
function showSiteConfirm(title,message,acceptText="Tasdiqlash"){
 return new Promise(resolve=>{
  const backdrop=document.getElementById("siteConfirmBackdrop");
  document.getElementById("siteConfirmTitle").textContent=title;
  document.getElementById("siteConfirmMessage").textContent=message;
  document.getElementById("siteConfirmAccept").textContent=acceptText;
  siteConfirmResolver=resolve;backdrop.classList.remove("hidden");
 });
}
function showSiteAlert(title,message){return showSiteConfirm(title,message,"Tushunarli").then(()=>true)}
function resolveSiteConfirm(value){
 document.getElementById("siteConfirmBackdrop").classList.add("hidden");
 const resolve=siteConfirmResolver;siteConfirmResolver=null;if(resolve)resolve(!!value);
}
async function deleteCustomTestCollection(id,title,confirmed=false){
 if(!isAdminUser())return;
 if(!confirmed&&!await showSiteConfirm("Test to‘plamini o‘chirish","«"+title+"» to‘plamini butunlay o‘chirishni tasdiqlaysizmi?","O‘chirish"))return;
 const {error}=await supabaseClient.from("test_collections").delete().eq("id",id);
 if(error){console.error("To‘plamni o‘chirish:",error);await showSiteAlert("Xatolik","To‘plamni o‘chirib bo‘lmadi.");return}
 delete customTestSetCache[id];delete customTestQuestionsPromises[id];await loadCustomTestCollections();
}
function showTestsetList(){document.getElementById("testsetListView").classList.remove("hidden");document.getElementById("adminTestsetMetaStep").classList.add("hidden");document.getElementById("adminTestsetQuestionsStep").classList.add("hidden")}
let adminDateWheelParts={day:1,month:1,year:new Date().getFullYear()};
const adminMonthNames=["Yanvar","Fevral","Mart","Aprel","May","Iyun","Iyul","Avgust","Sentabr","Oktabr","Noyabr","Dekabr"];
function formatAdminDate(value){if(!value)return "Sanani tanlang";const [y,m,d]=value.split("-").map(Number);return d+" "+adminMonthNames[m-1]+" "+y}
function buildAdminWheelColumn(id,values,selected){
 const col=document.getElementById(id);col.replaceChildren();
 const pad=document.createElement("div");pad.style.height="64px";col.appendChild(pad);
 values.forEach(v=>{const btn=document.createElement("button");btn.type="button";btn.textContent=id==="adminDateMonth"?adminMonthNames[Number(v)-1]:String(v).padStart(id==="adminDateDay"?2:0,"0");if(Number(v)===selected)btn.classList.add("selected");btn.addEventListener("click",()=>{const idx=values.indexOf(v);col.scrollTo({top:idx*38,behavior:"smooth"});});col.appendChild(btn)});
 const end=document.createElement("div");end.style.height="64px";col.appendChild(end);
 col.onscroll=()=>{const idx=Math.max(0,Math.min(values.length-1,Math.round(col.scrollTop/38)));col.querySelectorAll("button").forEach((b,i)=>b.classList.toggle("selected",i===idx));const v=values[idx];if(id==="adminDateDay")adminDateWheelParts.day=Number(v);if(id==="adminDateMonth"){adminDateWheelParts.month=Number(v);refreshAdminWheelDays()}if(id==="adminDateYear"){adminDateWheelParts.year=Number(v);refreshAdminWheelDays()}};
 col.scrollTop=values.indexOf(selected)*38;
}
function refreshAdminWheelDays(){const max=new Date(adminDateWheelParts.year,adminDateWheelParts.month,0).getDate();if(adminDateWheelParts.day>max)adminDateWheelParts.day=max;const col=document.getElementById("adminDateDay");const old=col.scrollTop;buildAdminWheelColumn("adminDateDay",Array.from({length:max},(_,i)=>i+1),adminDateWheelParts.day)}
function setupAdminDateWheel(value){const [y,m,d]=value.split("-").map(Number);adminDateWheelParts={day:d,month:m,year:y};buildAdminWheelColumn("adminDateMonth",adminMonthNames.map((_,i)=>i+1),m);buildAdminWheelColumn("adminDateYear",Array.from({length:21},(_,i)=>new Date().getFullYear()-10+i),y);refreshAdminWheelDays()}
function toggleAdminDateWheel(force){const box=document.getElementById("adminDateWheel");const open=typeof force==="boolean"?force:box.classList.contains("hidden");box.classList.toggle("hidden",!open);if(open)setupAdminDateWheel(document.getElementById("adminTestsetDate").value)}
function applyAdminDateWheel(){const p=adminDateWheelParts;const date=p.year+"-"+String(p.month).padStart(2,"0")+"-"+String(p.day).padStart(2,"0");document.getElementById("adminTestsetDate").value=date;document.getElementById("adminTestsetDateButton").textContent=formatAdminDate(date);toggleAdminDateWheel(false);scheduleAdminDraftSave()}
async function openAdminTestsetMeta(restoreDraft=true){
 if(!isAdminUser())return;
 document.getElementById("testsetListView").classList.add("hidden");document.getElementById("adminTestsetMetaStep").classList.remove("hidden");document.getElementById("adminTestsetQuestionsStep").classList.add("hidden");
 document.getElementById("adminTestsetTitle").value="";document.getElementById("adminTestsetPremium").checked=false;adminTestsetDraft=null;
 const today=new Date(),date=today.getFullYear()+"-"+String(today.getMonth()+1).padStart(2,"0")+"-"+String(today.getDate()).padStart(2,"0");
 document.getElementById("adminTestsetDate").value=date;document.getElementById("adminTestsetDateButton").textContent=formatAdminDate(date);toggleAdminDateWheel(false);
 if(restoreDraft&&currentAuthUser){
  const localKey="oh_admin_testset_draft_"+currentAuthUser.id;let localDraft=null;
  try{localDraft=JSON.parse(localStorage.getItem(localKey)||"null")}catch(cacheError){console.warn("Qoralama keshi:",cacheError)}
  if(localDraft&&localDraft.title){adminTestsetDraft=localDraft;document.getElementById("adminTestsetTitle").value=localDraft.title||"";document.getElementById("adminTestsetDate").value=localDraft.date||date;document.getElementById("adminTestsetDateButton").textContent=formatAdminDate(localDraft.date||date);document.getElementById("adminTestsetPremium").checked=!!localDraft.is_premium}
  if(supabaseClient){
   const {data,error}=await supabaseClient.from("admin_testset_drafts").select("draft").eq("user_id",currentAuthUser.id).maybeSingle();
   if(error)console.error("Qoralama yuklanmadi:",error);
   else if(data&&data.draft&&data.draft.title){adminTestsetDraft=data.draft;try{localStorage.setItem(localKey,JSON.stringify(data.draft))}catch(cacheError){}document.getElementById("adminTestsetTitle").value=data.draft.title||"";document.getElementById("adminTestsetDate").value=data.draft.date||date;document.getElementById("adminTestsetDateButton").textContent=formatAdminDate(data.draft.date||date);document.getElementById("adminTestsetPremium").checked=!!data.draft.is_premium}
   else if(localDraft&&localDraft.title)void persistAdminTestsetDraft();
  }
 }
}
let adminDraftSaveTimer=null,adminDraftPersistPromise=Promise.resolve();
function getAdminCorrectChoice(card){
 const choices=[...card.querySelectorAll(".admin-correct-choice")],selected=choices.findIndex(btn=>btn.classList.contains("selected"));
 return selected>=0?selected:Number(card.querySelector(".admin-correct-answer").value)||0;
}
function collectAdminTestsetDraft(){
 const cards=[...document.querySelectorAll("#adminQuestionEditors .admin-question-card")];
 return {...(adminTestsetDraft||{}),title:document.getElementById("adminTestsetTitle").value.trim(),date:document.getElementById("adminTestsetDate").value,is_premium:document.getElementById("adminTestsetPremium").checked,questions:cards.length?cards.map(card=>({q:card.querySelector(".admin-question-text").value,a:[...card.querySelectorAll(".admin-option")].map(x=>x.value),c:getAdminCorrectChoice(card)})):(adminTestsetDraft?.questions||[])};
}
async function persistAdminTestsetDraft(){
 if(!isAdminUser()||!currentAuthUser||!supabaseClient)return;
 const draft=collectAdminTestsetDraft();
 if(!draft.title&&!draft.questions.some(q=>q.q||q.a.some(Boolean))){localStorage.removeItem("oh_admin_testset_draft_"+currentAuthUser.id);const {error}=await supabaseClient.from("admin_testset_drafts").delete().eq("user_id",currentAuthUser.id);if(error)console.error("Bo‘sh qoralama tozalanmadi:",error);adminTestsetDraft=null;return}
 adminTestsetDraft=draft;
 try{localStorage.setItem("oh_admin_testset_draft_"+currentAuthUser.id,JSON.stringify(draft))}catch(cacheError){console.warn("Qoralama brauzerga saqlanmadi:",cacheError)}
 const {error}=await supabaseClient.from("admin_testset_drafts").upsert({user_id:currentAuthUser.id,draft,updated_at:new Date().toISOString()},{onConflict:"user_id"});
 if(error)console.error("Qoralama saqlanmadi:",error);
}
function scheduleAdminDraftSave(){
 if(adminDraftSaveTimer)clearTimeout(adminDraftSaveTimer);
 adminDraftSaveTimer=setTimeout(()=>{adminDraftSaveTimer=null;adminDraftPersistPromise=persistAdminTestsetDraft().catch(error=>console.error("Qoralama saqlanmadi:",error))},350);
}
async function clearAdminTestsetDraft(){
 if(adminDraftSaveTimer){clearTimeout(adminDraftSaveTimer);adminDraftSaveTimer=null}
 await adminDraftPersistPromise;
 if(!currentAuthUser)return;
 localStorage.removeItem("oh_admin_testset_draft_"+currentAuthUser.id);
 if(!supabaseClient)return;
 const {error}=await supabaseClient.from("admin_testset_drafts").delete().eq("user_id",currentAuthUser.id);
 if(error)console.error("Qoralama tozalanmadi:",error);
}
async function deleteAllAdminTestCollections(){
 if(!isAdminUser()||!supabaseClient||!currentAuthUser)return;
 if(!await showSiteConfirm("Qoralamani tozalash","Faqat qoralamaga saqlangan barcha yozuvlar va test savollari o‘chiriladi. Avval saqlangan test to‘plamlaringiz o‘zgarishsiz qoladi.","Qoralamani tozalash"))return;
 const button=document.querySelector(".admin-delete-all");if(button){button.disabled=true;button.textContent="Tozalanmoqda..."}
 if(adminDraftSaveTimer){clearTimeout(adminDraftSaveTimer);adminDraftSaveTimer=null}
 await adminDraftPersistPromise;
 const {error}=await supabaseClient.from("admin_testset_drafts").delete().eq("user_id",currentAuthUser.id);
 if(error){console.error("Qoralamani tozalash:",error);await showSiteAlert("Xatolik","Qoralamadagi yozuvlarni o‘chirib bo‘lmadi. Qayta urinib ko‘ring.");if(button){button.disabled=false;button.textContent="Barchasini o‘chirish"}return}
 adminTestsetDraft=null;localStorage.removeItem("oh_admin_testset_draft_"+currentAuthUser.id);
 const title=document.getElementById("adminTestsetTitle");if(title)title.value="";
 const premium=document.getElementById("adminTestsetPremium");if(premium)premium.checked=false;
 const today=new Date(),date=today.getFullYear()+"-"+String(today.getMonth()+1).padStart(2,"0")+"-"+String(today.getDate()).padStart(2,"0");
 const dateInput=document.getElementById("adminTestsetDate");if(dateInput)dateInput.value=date;
 const dateButton=document.getElementById("adminTestsetDateButton");if(dateButton)dateButton.textContent=formatAdminDate(date);
 const root=document.getElementById("adminQuestionEditors");if(root)root.replaceChildren();
 const message=document.getElementById("adminTestsetMessage");if(message)message.textContent="";
 if(button){button.disabled=false;button.textContent="Barchasini o‘chirish"}
}
let adminTestsetDraft=null,adminQuestionIndex=0;
async function continueAdminTestset(){
 if(!isAdminUser())return;
 const rawTitle=document.getElementById("adminTestsetTitle").value,title=rawTitle.trim(),date=document.getElementById("adminTestsetDate").value;
 if(!title||!date){document.getElementById("adminTestsetMessage").textContent="Bo‘lim nomi va test sanasini kiriting.";return}
 if(rawTitle.length>25){document.getElementById("adminTestsetMessage").textContent="To‘plam nomi 25 ta belgidan oshmasligi kerak (bo‘sh joylar ham hisoblanadi).";return}
 const existing=adminTestsetDraft||{};
 const editingQuestions=!document.getElementById("adminTestsetQuestionsStep").classList.contains("hidden");
 const currentCards=editingQuestions?[...document.querySelectorAll("#adminQuestionEditors .admin-question-card")]:[];
 const savedQuestions=currentCards.length?currentCards.map(card=>({q:card.querySelector(".admin-question-text").value,a:[...card.querySelectorAll(".admin-option")].map(x=>x.value),c:getAdminCorrectChoice(card)})):(existing.questions||null);
 adminTestsetDraft={...existing,title,date,is_premium:document.getElementById("adminTestsetPremium").checked,questions:savedQuestions||[]};
 await persistAdminTestsetDraft();adminQuestionIndex=0;document.getElementById("adminQuestionStepTitle").textContent=title;
 document.getElementById("adminTestsetMetaStep").classList.add("hidden");document.getElementById("adminTestsetQuestionsStep").classList.remove("hidden");
 const root=document.getElementById("adminQuestionEditors");root.replaceChildren();
 for(let i=0;i<30;i++){createAdminQuestionCard(i,root);const q=savedQuestions&&savedQuestions[i];if(q){const card=root.lastElementChild;card.querySelector(".admin-question-text").value=q.q||"";card.querySelectorAll(".admin-option").forEach((input,j)=>input.value=q.a[j]||"");card.querySelector(".admin-correct-answer").value=String(q.c);card.querySelectorAll(".admin-correct-choice").forEach((btn,j)=>btn.classList.toggle("selected",j===q.c))}}
 document.getElementById("adminTestsetMessage").textContent="";showAdminQuestion(0);updateAdminQuestionCount();
}
function createAdminQuestionCard(index,root){
 const card=document.createElement("div");card.className="admin-question-card";card.dataset.index=index;
 const head=document.createElement("div");head.className="admin-question-card-head";const label=document.createElement("strong");label.textContent=(index+1)+". Test savoli";head.appendChild(label);
 const question=document.createElement("textarea");question.className="admin-question-text";question.placeholder="Savol matnini kiriting";question.addEventListener("input",()=>{updateAdminQuestionCount();scheduleAdminDraftSave()});card.append(head,question);
 const options=document.createElement("div");options.className="admin-options-grid";
 ["A","B","C","D"].forEach(letter=>{const input=document.createElement("input");input.className="admin-option";input.placeholder=letter+" javob";input.setAttribute("aria-label",letter+" javob");input.addEventListener("input",()=>{updateAdminQuestionCount();scheduleAdminDraftSave()});options.appendChild(input)});card.appendChild(options);
 const wrap=document.createElement("div");wrap.className="admin-correct";const caption=document.createElement("strong");caption.textContent="To‘g‘ri javob";wrap.appendChild(caption);const select=document.createElement("select");select.className="admin-correct-answer";select.hidden=true;["A","B","C","D"].forEach((letter,i)=>{const option=document.createElement("option");option.value=String(i);option.textContent=letter;select.appendChild(option)});const choices=document.createElement("div");choices.className="admin-correct-choices";["A","B","C","D"].forEach((letter,i)=>{const choice=document.createElement("button");choice.type="button";choice.className="admin-correct-choice"+(i===0?" selected":"");choice.textContent=letter;choice.addEventListener("click",()=>{select.value=String(i);choices.querySelectorAll("button").forEach((b,j)=>b.classList.toggle("selected",i===j));updateAdminQuestionCount();scheduleAdminDraftSave()});choices.appendChild(choice)});wrap.append(select,choices);card.appendChild(wrap);root.appendChild(card);
}
function showAdminQuestion(index){if(index<0||index>=30)return;adminQuestionIndex=index;document.querySelectorAll("#adminQuestionEditors .admin-question-card").forEach((card,i)=>card.classList.toggle("active",i===index));document.getElementById("adminPreviousQuestion").disabled=index===0;document.getElementById("adminNextQuestion").disabled=index===29;document.getElementById("adminQuestionPosition").textContent=(index+1)+" / 30";document.getElementById("adminQuestionCount").textContent=countFilledAdminQuestions()+" / 30 ta test to‘ldirildi"}
function countFilledAdminQuestions(){return [...document.querySelectorAll("#adminQuestionEditors .admin-question-card")].filter(card=>card.querySelector(".admin-question-text").value.trim()).length}
function updateAdminQuestionCount(){const cards=[...document.querySelectorAll("#adminQuestionEditors .admin-question-card")];let filled=0;cards.forEach(card=>{const q=card.querySelector(".admin-question-text").value.trim(),opts=[...card.querySelectorAll(".admin-option")].map(x=>x.value.trim());if(q&&opts.every(Boolean))filled++});document.getElementById("adminQuestionCount").textContent=filled+" / 30 ta test to‘ldirildi"}
function backToAdminTestsetMeta(){adminTestsetDraft={...(adminTestsetDraft||{}),title:document.getElementById("adminTestsetTitle").value.trim(),date:document.getElementById("adminTestsetDate").value,is_premium:document.getElementById("adminTestsetPremium").checked,questions:[...document.querySelectorAll("#adminQuestionEditors .admin-question-card")].map(card=>({q:card.querySelector(".admin-question-text").value,a:[...card.querySelectorAll(".admin-option")].map(x=>x.value),c:Number(card.querySelector(".admin-correct-answer").value)}))};persistAdminTestsetDraft();document.getElementById("adminTestsetQuestionsStep").classList.add("hidden");document.getElementById("adminTestsetMetaStep").classList.remove("hidden")}
async function saveAdminTestset(){
 if(!isAdminUser()||!adminTestsetDraft){document.getElementById("adminTestsetMessage").textContent="Admin hisobi tekshirilmadi. Sahifani yangilab qayta kiring.";return;}
 const editedTitle=document.getElementById("adminTestsetTitle").value.trim(),editedDate=document.getElementById("adminTestsetDate").value;
 if(!editedTitle||editedTitle.length>25||!editedDate){document.getElementById("adminTestsetMessage").textContent="To‘plam nomi 25 ta belgigacha bo‘lishi va sana tanlanishi kerak.";return}
 adminTestsetDraft.title=editedTitle;adminTestsetDraft.date=editedDate;
 const cards=[...document.querySelectorAll("#adminQuestionEditors .admin-question-card")],questions=[];
 for(let i=0;i<cards.length;i++){const q=cards[i].querySelector(".admin-question-text").value.trim(),a=[...cards[i].querySelectorAll(".admin-option")].map(x=>x.value.trim());if(!q&&!a.some(Boolean))continue;if(!q||a.some(x=>!x)){showAdminQuestion(i);document.getElementById("adminTestsetMessage").textContent=(i+1)+"-test savoli va barcha 4 ta javobni to‘ldiring.";return}const c=getAdminCorrectChoice(cards[i]);questions.push({q,a,c,topic:adminTestsetDraft.title,d:1})}
 if(!questions.length){document.getElementById("adminTestsetMessage").textContent="Kamida bitta test kiriting.";return}
 const button=document.querySelector("#adminTestsetQuestionsStep .admin-testset-primary");button.disabled=true;button.textContent="Saqlanmoqda...";
 if(adminDraftSaveTimer){clearTimeout(adminDraftSaveTimer);adminDraftSaveTimer=null}
 await adminDraftPersistPromise;
 let sortOrder=adminTestsetDraft.sort_order;
 if(!adminTestsetDraft.id)sortOrder=2147483647;
 const payload={title:adminTestsetDraft.title,test_date:adminTestsetDraft.date,questions,is_premium:!!adminTestsetDraft.is_premium,sort_order:sortOrder};let result;try{if(!supabaseClient||!currentAuthUser)throw new Error("Serverga ulanish yoki admin sessiyasi topilmadi.");const query=adminTestsetDraft.id?supabaseClient.from("test_collections").update(payload).eq("id",adminTestsetDraft.id):supabaseClient.from("test_collections").insert({...payload,created_by:currentAuthUser.id});result=await query.select("id").single().abortSignal(AbortSignal.timeout(15000))}catch(saveError){console.error("To‘plamni saqlash:",saveError);button.disabled=false;button.textContent="To‘plamni saqlash";document.getElementById("adminTestsetMessage").textContent="Saqlash amalga oshmadi: "+(saveError.message||"server javobi kelmadi");return}const {error}=result;
 button.disabled=false;button.textContent="To‘plamni saqlash";
 if(error){console.error("To‘plamni saqlash:",error);document.getElementById("adminTestsetMessage").textContent="Saqlash xatosi: "+(error.message||error.code||"noma’lum xatolik");return}
 if(adminTestsetDraft.id){delete customTestSetCache[adminTestsetDraft.id];delete customTestQuestionsPromises[adminTestsetDraft.id]}
 adminTestsetDraft=null;await clearAdminTestsetDraft();showTestsetList();await loadCustomTestCollections();
}
async function chooseCustomTestset(id){
 if(!supabaseClient)return;
 const cached=customTestSetCache[id];if(cached&&Array.isArray(cached.questions)&&cached.questions.length){if(cached.is_premium&&!isAdminUser()&&!currentUserHasPremium)return;closeTestsets();start("custom_"+id,1);return}
 try{
  const questions=await prefetchCustomTestQuestions(customTestSetCache[id]||{id});
  const loaded=customTestSetCache[id];
  if(!questions||!loaded){await showSiteAlert("Yuklashda xatolik","Test savollari yuklanmadi. Internet aloqasini tekshirib qayta urinib ko‘ring.");return}
  if(loaded.is_premium&&!isAdminUser()&&!currentUserHasPremium)return;
  closeTestsets();start("custom_"+id,1);
 }catch(loadError){console.error("Testlarni ochish:",loadError);await showSiteAlert("Yuklashda xatolik",loadError.message||"Testlar yuklanmadi.")}
}
function closeTestsets(){document.getElementById("testsetsBackdrop").classList.add("hidden")}

let selectedPremiumMonths=1,premiumReceiptFile=null;
function premiumAmount(){return selectedPremiumMonths===3?29000:14900}
function selectPremiumPlan(months){selectedPremiumMonths=months;document.querySelectorAll(".premium-plan[data-months]").forEach(b=>b.classList.toggle("selected",Number(b.dataset.months)===months))}
function premiumReceiptChanged(input){const chosen=input.files&&input.files[0]||null;const label=document.getElementById("premiumReceiptName");if(!chosen){premiumReceiptFile=null;label.textContent="Hozircha fayl yoki rasm tanlanmagan";return}if(!["image/jpeg","image/png","image/webp"].includes(chosen.type)&&!(/\.(?:jpe?g|png|webp)$/i.test(chosen.name))){premiumReceiptFile=null;input.value="";const other=document.getElementById(input.id==="premiumReceiptFile"?"premiumReceiptImage":"premiumReceiptFile");if(other)other.value="";label.textContent="JPEG, PNG yoki WebP formatidagi rasm tanlang.";return}if(chosen.size>2*1024*1024){premiumReceiptFile=null;input.value="";const other=document.getElementById(input.id==="premiumReceiptFile"?"premiumReceiptImage":"premiumReceiptFile");if(other)other.value="";label.textContent="Fayl hajmi 2 MB dan oshmasin.";return}premiumReceiptFile=chosen;const other=document.getElementById(input.id==="premiumReceiptFile"?"premiumReceiptImage":"premiumReceiptFile");if(other)other.value="";label.textContent=chosen.name+" · "+(chosen.size/1024).toFixed(0)+" KB"}
function copyPremiumCard(number){if(navigator.clipboard?.writeText){navigator.clipboard.writeText(number).then(()=>premiumPayMessage("Karta raqami nusxalandi."),()=>premiumPayMessage("Nusxalash imkoni bo‘lmadi."))}else premiumPayMessage("Karta raqami: "+number)}
function premiumPayMessage(message,error=false){const el=document.getElementById("premiumPayMessage");if(el){el.textContent=message;el.style.color=error?"var(--red)":"var(--muted)"}}
function openPremiumOffer(){if(!currentAuthUser||!currentProfile)return;selectedPremiumMonths=1;selectPremiumPlan(1);premiumReceiptFile=null;document.getElementById("premiumReceiptFile").value="";document.getElementById("premiumReceiptImage").value="";document.getElementById("premiumReceiptName").textContent="Hozircha fayl yoki rasm tanlanmagan";document.getElementById("premiumUserMessage").value="";premiumPayMessage("");const submit=document.getElementById("premiumSubmitBtn");submit.disabled=false;submit.textContent="Chekni yuborish";document.getElementById("premiumOfferModal").classList.remove("hidden");void refreshPremiumProfile()}
function closePremiumOffer(){document.getElementById("premiumOfferModal").classList.add("hidden")}
async function detectPremiumReceiptFormat(file){
 const bytes=new Uint8Array(await file.slice(0,12).arrayBuffer());
 const isPng=bytes.length>=8&&bytes[0]===0x89&&bytes[1]===0x50&&bytes[2]===0x4e&&bytes[3]===0x47&&bytes[4]===0x0d&&bytes[5]===0x0a&&bytes[6]===0x1a&&bytes[7]===0x0a;
 const isJpeg=bytes.length>=3&&bytes[0]===0xff&&bytes[1]===0xd8&&bytes[2]===0xff;
 const isWebp=bytes.length>=12&&String.fromCharCode(...bytes.slice(0,4))==="RIFF"&&String.fromCharCode(...bytes.slice(8,12))==="WEBP";
 if(isPng)return {type:"image/png",extension:"png"};
 if(isJpeg)return {type:"image/jpeg",extension:"jpg"};
 if(isWebp)return {type:"image/webp",extension:"webp"};
 throw new Error("Fayl haqiqiy JPEG, PNG yoki WebP rasm emas. Rasmni qayta tanlang.");
}
async function preparePremiumReceiptUpload(file){
 const format=await detectPremiumReceiptFormat(file);
 const base=(file.name.replace(/\.[^.]+$/,"")||"premium-chek").replace(/[^a-zA-Z0-9_-]/g,"_").slice(0,60);
 if(file.size<=900*1024)return new File([file],base+"."+format.extension,{type:format.type,lastModified:file.lastModified||Date.now()});
 premiumPayMessage("Rasm yuborishga tayyorlanmoqda...");
 let bitmap=null,image=null,objectUrl=null;
 try{
  let width=0,height=0,source=null;
  if("createImageBitmap" in window){
   try{bitmap=await createImageBitmap(file);source=bitmap;width=bitmap.width;height=bitmap.height}catch(bitmapError){console.warn("createImageBitmap ishlamadi, Image fallback sinab ko‘riladi:",bitmapError)}
  }
  if(!source){
   objectUrl=URL.createObjectURL(file);
   image=new Image();
   await new Promise((resolve,reject)=>{image.onload=resolve;image.onerror=()=>reject(new Error("Rasm brauzerda ochilmadi. Uni JPG yoki PNG formatida qayta saqlab tanlang."));image.src=objectUrl});
   source=image;width=image.naturalWidth;height=image.naturalHeight;
  }
  if(!width||!height)throw new Error("Rasm o‘lchamini aniqlab bo‘lmadi. Boshqa rasm tanlang.");
  const maxSide=1600,scale=Math.min(1,maxSide/Math.max(width,height));
  const canvas=document.createElement("canvas");
  canvas.width=Math.max(1,Math.round(width*scale));
  canvas.height=Math.max(1,Math.round(height*scale));
  const context=canvas.getContext("2d");
  if(!context)throw new Error("Rasmni qayta ishlash imkoni bo‘lmadi.");
  context.fillStyle="#fff";context.fillRect(0,0,canvas.width,canvas.height);
  context.drawImage(source,0,0,canvas.width,canvas.height);
  if(bitmap){bitmap.close();bitmap=null}
  if(objectUrl){URL.revokeObjectURL(objectUrl);objectUrl=null}
  image=null;
  let best=null;
  for(const quality of [.9,.86,.82,.78]){
   const blob=await new Promise(resolve=>canvas.toBlob(resolve,"image/jpeg",quality));
   if(!blob)continue;
   if(!best||blob.size<best.size)best=blob;
   if(blob.size<=900*1024)break;
  }
  if(!best)throw new Error("Rasmni siqib bo‘lmadi. Boshqa rasm tanlab ko‘ring.");
  const prepared=new File([best],base+".jpg",{type:"image/jpeg",lastModified:Date.now()});
  if(prepared.size>2*1024*1024)throw new Error("Rasmni 2 MB dan kichik hajmga tushirib bo‘lmadi. Kichikroq rasm tanlang.");
  return prepared;
 }finally{if(bitmap)bitmap.close();if(objectUrl)URL.revokeObjectURL(objectUrl)}
}
async function submitPremiumRequest(){
 if(!currentAuthUser||!currentProfile||!supabaseClient)return;
 if(window.premiumRequestPending||currentUserHasPremium){premiumPayMessage("Arizangiz ko‘rib chiqilmoqda yoki Premium obunangiz faol.",true);return}
 if(!premiumReceiptFile){premiumPayMessage("Avval to‘lov chekini tanlang.",true);return}
 if(premiumReceiptFile.size>2097152){premiumPayMessage("Fayl hajmi 2 MB dan oshmasin.",true);return}
 const premiumMessage=document.getElementById("premiumUserMessage").value;if(premiumMessage.length>100){premiumPayMessage("Qo‘shimcha xabar 100 ta belgidan oshmasin.",true);return}
 const button=document.getElementById("premiumSubmitBtn");button.disabled=true;button.textContent="Yuborilmoqda...";
 let uploadedPath=null;
 try{
  const uploadFile=await preparePremiumReceiptUpload(premiumReceiptFile);
  const ext=(uploadFile.name.split(".").pop()||"jpg").replace(/[^a-zA-Z0-9]/g,"").slice(0,10)||"jpg";
  const path=currentAuthUser.id+"/"+crypto.randomUUID()+"."+ext;
  let up=null,uploadError=null;
  for(let attempt=1;attempt<=2;attempt++){
   try{up=await supabaseClient.storage.from("premium-receipts").upload(path,uploadFile,{upsert:false,contentType:uploadFile.type||"image/jpeg",cacheControl:"3600"});uploadError=up.error||null;if(!uploadError){uploadedPath=path;break}}
   catch(err){uploadError=err}
   if(attempt===1){premiumPayMessage("Yuborish amalga oshmadi, qayta urinilmoqda...");await new Promise(resolve=>setTimeout(resolve,900))}
  }
  if(uploadError)throw new Error("Chek faylini omborga yuklab bo‘lmadi: "+(uploadError.message||uploadError.error||"Aloqa uzildi. Internetni tekshirib qayta urinib ko‘ring."));
  const {error}=await supabaseClient.from("premium_requests").insert({user_id:currentAuthUser.id,username:currentProfile.username,duration_months:selectedPremiumMonths,amount_uzs:premiumAmount(),receipt_path:uploadedPath,user_message:premiumMessage.trim()});
  if(error){await supabaseClient.storage.from("premium-receipts").remove([uploadedPath]);uploadedPath=null;throw new Error("Chek yuklandi, lekin ariza saqlanmadi: "+error.message)}
  premiumPayMessage("Chek yuborildi. Administrator tekshiruvini kuting.");button.textContent="Yuborildi";await refreshPremiumBell();await refreshPremiumProfile();
 }catch(error){console.error("Premium to‘lov:",error);premiumPayMessage(error.message||"Chek yuborilmadi. Qayta urinib ko‘ring.",true);button.disabled=false;button.textContent="Chekni yuborish"}
}
async function refreshPremiumBell(){
 const bell=document.getElementById("premiumBellCount");if(!bell||!supabaseClient||!currentAuthUser){bell?.classList.add("hidden");return}
 try{
  let count=0;
  if(isAdminUser()){const r=await supabaseClient.from("premium_requests").select("id",{count:"exact",head:true}).eq("status","pending");if(r.error)throw r.error;count=r.count||0}
  else{const r=await supabaseClient.from("premium_notifications").select("id",{count:"exact",head:true}).is("read_at",null);if(r.error)throw r.error;count=r.count||0}
  bell.textContent=count>99?"99+":String(count);bell.classList.toggle("hidden",count===0);
 }catch(error){console.warn("Bildirishnoma:",error)}
}
async function openPremiumNotifications(){
 if(!currentAuthUser||!supabaseClient)return;
 const root=document.getElementById("premiumNoticeList"),title=document.getElementById("premiumNoticeTitle");root.textContent="Yuklanmoqda...";
 title.textContent=isAdminUser()?"Premium to‘lov arizalari":"Bildirishnomalar";
 document.getElementById("premiumNoticeModal").classList.remove("hidden");
 try{
  if(isAdminUser()){
   const {data,error}=await supabaseClient.from("premium_requests").select("*").eq("status","pending").order("created_at",{ascending:true});if(error)throw error;root.textContent="";
   if(!data?.length){root.textContent="Yangi to‘lov arizalari yo‘q.";return}
   for(const item of data){
    const card=document.createElement("article");card.className="premium-notice-item";card.dataset.requestId=item.id;card.dataset.requestDays=String((item.duration_months||1)*30);card.dataset.username=item.username;
    const head=document.createElement("strong");head.textContent="@"+item.username+" · "+item.duration_months+" oy · "+Number(item.amount_uzs).toLocaleString("uz-UZ")+" so‘m";
    const msg=document.createElement("p");msg.textContent=item.user_message||"Izoh qoldirilmagan";
    const receipt=document.createElement("a");receipt.href="#";receipt.textContent="To‘lov chekini ochish";receipt.addEventListener("click",async ev=>{ev.preventDefault();const tab=window.open("about:blank","_blank");const signed=await supabaseClient.storage.from("premium-receipts").createSignedUrl(item.receipt_path,300);if(signed.error){if(tab)tab.close();alert("Chekni ochib bo‘lmadi");return}if(tab)tab.location.href=signed.data.signedUrl;else window.location.href=signed.data.signedUrl});
    const input=document.createElement("textarea");input.className="premium-review-input";input.placeholder="Rad etish sababi yoki tasdiqlash xabari";input.rows=2;
    const actions=document.createElement("div");actions.className="premium-review-actions";
    const approve=document.createElement("button");approve.className="premium-approve";approve.textContent="Tasdiqlash";approve.onclick=()=>reviewPremiumRequest(item.id,true,input.value,card);
    const reject=document.createElement("button");reject.className="premium-reject";reject.textContent="Rad etish";reject.onclick=()=>reviewPremiumRequest(item.id,false,input.value,card);
    card.append(head,msg,receipt,input,actions);actions.append(approve,reject);root.append(card);
   }
  }else{
   const {data,error}=await supabaseClient.from("premium_notifications").select("*").order("created_at",{ascending:false}).limit(40);if(error)throw error;root.textContent="";
   if(!data?.length){root.textContent="Hozircha bildirishnomalar yo‘q.";return}
   const ids=data.filter(x=>!x.read_at).map(x=>x.id);
   data.forEach(item=>{const card=document.createElement("article");card.className="premium-notice-item";const h=document.createElement("strong");h.textContent=item.title;const p=document.createElement("p");p.textContent=item.body;const d=document.createElement("small");d.textContent=new Date(item.created_at).toLocaleString("uz-UZ");card.append(h,p,d);root.append(card)});
   if(ids.length)await supabaseClient.from("premium_notifications").update({read_at:new Date().toISOString()}).in("id",ids);
   await refreshPremiumBell();
  }
 }catch(error){console.error("Bildirishnomalar:",error);root.textContent="Bildirishnomalarni yuklashda xatolik yuz berdi."}
}
function closePremiumNotifications(){document.getElementById("premiumNoticeModal").classList.add("hidden")}
let pendingPremiumApproval=null;
let restorePremiumNoticeAfterDuration=false;
function closePremiumDurationModal(restoreNotice=true){document.getElementById("premiumDurationModal").classList.add("hidden");pendingPremiumApproval=null;if(restoreNotice&&restorePremiumNoticeAfterDuration){document.getElementById("premiumNoticeModal").classList.remove("hidden")}restorePremiumNoticeAfterDuration=false}
async function reviewPremiumRequest(id,approve,message,card){
 if(approve){
  pendingPremiumApproval={id,message:(message||"").trim(),card};
  document.getElementById("premiumDurationUser").textContent="Ariza egasi: @"+(card.dataset.username||"").replace(/^@/,"")+". Muddatni kunlarda belgilang.";
  document.getElementById("premiumDurationDays").value=String(Number(card.dataset.requestDays)||30);
  restorePremiumNoticeAfterDuration=!document.getElementById("premiumNoticeModal").classList.contains("hidden");
  document.getElementById("premiumNoticeModal").classList.add("hidden");
  document.getElementById("premiumDurationModal").classList.remove("hidden");return;
 }
 if(!message.trim()){await showSiteAlert("Sabab kiritilmagan","Rad etish uchun avval sabab yozing.");return}
 await performPremiumReview(id,false,message,card,null);
}
async function submitPremiumApproval(){
 if(!pendingPremiumApproval)return;
 const input=document.getElementById("premiumDurationDays"),days=Number(input.value);
 if(!Number.isInteger(days)||days<1||days>3650){input.focus();alert("Muddat 1 kundan 3650 kungacha butun son bo‘lishi kerak.");return}
 const p=pendingPremiumApproval;await performPremiumReview(p.id,true,p.message,p.card,days);
}
async function performPremiumReview(id,approve,message,card,durationDays){
 const buttons=card.querySelectorAll("button");buttons.forEach(b=>b.disabled=true);
 try{
  const {data,error}=await supabaseClient.rpc("review_premium_request",{p_request_id:id,p_approve:approve,p_message:(message||"").trim(),p_duration_days:durationDays});
  if(error)throw error;if(!data?.success)throw new Error("Amal bajarilmadi");
  if(approve)closePremiumDurationModal(false);
  card.remove();if(!document.getElementById("premiumNoticeList").children.length)document.getElementById("premiumNoticeList").textContent="Barcha arizalar ko‘rib chiqildi.";
  await refreshPremiumBell();
 }catch(error){alert(error.message||"Arizani ko‘rib chiqib bo‘lmadi.");buttons.forEach(b=>b.disabled=false)}
}
async function refreshPremiumProfile(){
 if(!currentAuthUser||!supabaseClient)return;
 const [sub,req]=await Promise.all([supabaseClient.from("subscriptions").select("plan,status,started_at,expires_at,duration_months,duration_days,amount_uzs,purchased_at").eq("user_id",currentAuthUser.id).maybeSingle(),supabaseClient.from("premium_requests").select("id").eq("user_id",currentAuthUser.id).eq("status","pending").limit(1)]);
 if(sub.error||req.error){console.warn("Premium profil:",sub.error||req.error);return}
 const data=sub.data,active=!!(data&&data.plan==="premium"&&data.status==="active"&&(!data.expires_at||new Date(data.expires_at).getTime()>Date.now()));
 window.premiumRequestPending=!active&&!!req.data?.length;currentUserHasPremium=active;syncPremiumSettingEntry();

 const pendingBox=document.getElementById("premiumPendingState"),purchasedBox=document.getElementById("premiumPurchasedState"),purchaseForm=document.getElementById("premiumPurchaseForm");
 if(pendingBox)pendingBox.classList.toggle("hidden",!window.premiumRequestPending);if(purchasedBox)purchasedBox.classList.toggle("hidden",!active);if(purchaseForm)purchaseForm.classList.toggle("hidden",active||window.premiumRequestPending);
 if(active){document.getElementById("premiumPurchasedDuration").textContent="Obuna muddati: "+(data.duration_days||Math.max(1,Math.round((new Date(data.expires_at)-new Date(data.started_at||data.purchased_at))/86400000)))+" kun";document.getElementById("premiumPurchasedDates").innerHTML="Boshlangan: "+new Date(data.started_at||data.purchased_at).toLocaleDateString("uz-UZ")+"<br>Tugaydi: "+new Date(data.expires_at).toLocaleDateString("uz-UZ")}
}



function testsetsBackdropClose(e){if(e.target.id==="testsetsBackdrop")closeTestsets()}
function closeSettings(){document.getElementById("settingsBackdrop").classList.add("hidden")}
function backdropClose(e){if(e.target.id==="settingsBackdrop")closeSettings()}
document.addEventListener("keydown",e=>{if(e.key==="Escape"){closeProfileAuthPopup();closeProfilePopup();closeSettings();closeTestsets()}});

let homeBackTapAt=0,allowBrowserBackExit=false,appNavigationApplying=false,appNavigationObserver=null,appNavigationLastKey="";
const APP_NAV_LAYERS=["supportImageViewer","supportBackdrop","profileSignOutConfirm","profileAuthPopup","profilePopup","premiumDurationModal","premiumNoticeModal","premiumOfferModal","siteConfirmBackdrop","settingsBackdrop","testsetsBackdrop"];
const APP_NAV_CLOSE={supportImageViewer:closeSupportImageViewer,supportBackdrop:closeSupportChat,profileSignOutConfirm:closeSignOutConfirm,profileAuthPopup:closeProfileAuthPopup,profilePopup:closeProfilePopup,premiumOfferModal:closePremiumOffer,settingsBackdrop:closeSettings,testsetsBackdrop:closeTestsets};
function appNavVisible(id){const el=document.getElementById(id);return !!el&&!el.classList.contains("hidden")}
function appNavSnapshot(){
 const page=appNavVisible("result")?"result":appNavVisible("exam")?"exam":appNavVisible("profilePage")?"profile":"home";
 const layers=APP_NAV_LAYERS.filter(appNavVisible);
 let testsetStep="list";
 if(appNavVisible("adminTestsetQuestionsStep"))testsetStep="questions";else if(appNavVisible("adminTestsetMetaStep"))testsetStep="meta";
 return {page,layers,testsetStep:layers.includes("testsetsBackdrop")?testsetStep:"list",supportList:layers.includes("supportBackdrop")&&appNavVisible("supportUserList"),supportAdmin:layers.includes("supportBackdrop")&&!!supportAdminMode};
}
function appNavKey(snapshot){return JSON.stringify(snapshot)}
function appNavDepth(snapshot){return (snapshot.page==="result"?2:snapshot.page==="home"?0:1)+snapshot.layers.length+(snapshot.testsetStep!=="list"?1:0)+(snapshot.supportList?1:0)}
function appNavRecord(){
 if(appNavigationApplying)return;
 const next=appNavSnapshot(),key=appNavKey(next);
 if(key===appNavigationLastKey)return;
 const previous=history.state?.ohNavSnapshot||null;
 const oldLayers=previous?.layers||[],newLayers=next.layers;
 const sharedLayer=oldLayers.some(id=>newLayers.includes(id));
 const opensLayer=newLayers.length>oldLayers.length||(!oldLayers.length&&newLayers.length>0);
 const goesDeeper=previous&&appNavDepth(next)>appNavDepth(previous);
 const replacesLayer=oldLayers.length>0&&newLayers.length>0&&!sharedLayer;
 const shouldPush=!previous||((opensLayer||goesDeeper)&&!replacesLayer);
 const state={ohNavSnapshot:next,ohNavEntry:true};
 try{if(shouldPush)history.pushState(state,"",location.href);else history.replaceState(state,"",location.href)}catch(_){}
 appNavigationLastKey=key;
}
function appNavRestore(snapshot){
 if(!snapshot)return;
 appNavigationApplying=true;
 try{
  const target=new Set(snapshot.layers||[]);
  for(const id of APP_NAV_LAYERS){
   const el=document.getElementById(id);if(!el)continue;
   if(appNavVisible(id)&&!target.has(id)){const close=APP_NAV_CLOSE[id];if(close)close();else el.classList.add("hidden")}
   else if(target.has(id)&&!appNavVisible(id))el.classList.remove("hidden");
  }
  const home=document.getElementById("home"),hero=document.getElementById("homeHero"),profile=document.getElementById("profilePage"),exam=document.getElementById("exam"),result=document.getElementById("result");
  if(snapshot.page==="exam"){home.classList.add("hidden");hero.classList.add("hidden");profile.classList.add("hidden");result.classList.add("hidden");exam.classList.remove("hidden")}
  else if(snapshot.page==="result"){home.classList.add("hidden");hero.classList.add("hidden");profile.classList.add("hidden");exam.classList.add("hidden");result.classList.remove("hidden")}
  else if(snapshot.page==="profile"){home.classList.add("hidden");hero.classList.add("hidden");exam.classList.add("hidden");result.classList.add("hidden");profile.classList.remove("hidden")}
  else{profile.classList.add("hidden");exam.classList.add("hidden");result.classList.add("hidden");home.classList.remove("hidden");hero.classList.remove("hidden")}
  const list=document.getElementById("testsetListView"),meta=document.getElementById("adminTestsetMetaStep"),questions=document.getElementById("adminTestsetQuestionsStep");
  if(list&&meta&&questions){list.classList.toggle("hidden",snapshot.testsetStep!=="list");meta.classList.toggle("hidden",snapshot.testsetStep!=="meta");questions.classList.toggle("hidden",snapshot.testsetStep!=="questions")}
  if(target.has("supportBackdrop")){
   const users=document.getElementById("supportUserList"),messages=document.getElementById("supportMessages");
   if(users&&messages){users.classList.toggle("hidden",!snapshot.supportList);messages.classList.toggle("hidden",!!snapshot.supportList)}
   if(!supportPollTimer)startSupportPolling();
  }
  document.body.style.overflow="";
  window.scrollTo({top:0,behavior:"instant"});
 }finally{
  appNavigationLastKey=appNavKey(appNavSnapshot());
  appNavigationApplying=false;
 }
}
function handleAppBack(){
 const visible=id=>appNavVisible(id);
 for(const id of APP_NAV_LAYERS){if(visible(id)){const close=APP_NAV_CLOSE[id];if(close)close();else document.getElementById(id).classList.add("hidden");return}}
 if(visible("adminTestsetQuestionsStep")){document.getElementById("adminTestsetQuestionsStep").classList.add("hidden");document.getElementById("adminTestsetMetaStep").classList.remove("hidden");return}
 if(visible("adminTestsetMetaStep")){showTestsetList();return}
 if(visible("supportUserList")&&supportAdminMode){supportBackToList();return}
 if(visible("result")){document.getElementById("result").classList.add("hidden");document.getElementById("exam").classList.remove("hidden");return}
 if(visible("exam")){showHomePage();return}
 if(visible("profilePage")){showHomePage();return}
 const now=Date.now();
 if(now-homeBackTapAt<=2200){allowBrowserBackExit=true;try{history.back()}catch(_){}return}
 homeBackTapAt=now;
 const toast=document.getElementById("profileWelcomeToast");
 if(toast){toast.textContent="Saytdan chiqish uchun yana bir marta ortga bosing.";toast.classList.add("show");clearTimeout(window.profileWelcomeTimer);window.profileWelcomeTimer=setTimeout(()=>toast.classList.remove("show"),2200)}
}
(function installMobileBackNavigation(){
 try{
  const initial=appNavSnapshot();history.replaceState({ohNavBase:true,ohNavSnapshot:initial},"",location.href);history.pushState({ohNavGuard:true,ohNavSnapshot:initial},"",location.href);appNavigationLastKey=appNavKey(initial);
 }catch(_){}
 window.addEventListener("popstate",event=>{
  if(allowBrowserBackExit)return;
  const state=event.state,current=appNavSnapshot();
  if(state?.ohNavSnapshot){
   const wasAtHome=current.page==="home"&&current.layers.length===0;
   appNavRestore(state.ohNavSnapshot);
   const target=state.ohNavSnapshot,nowAtHome=target.page==="home"&&(!target.layers||target.layers.length===0);
   if(wasAtHome&&nowAtHome)handleAppBack();
  }else handleAppBack();
  if(!allowBrowserBackExit){
   try{const snapshot=appNavSnapshot();history.pushState({ohNavGuard:true,ohNavSnapshot:snapshot},"",location.href);appNavigationLastKey=appNavKey(snapshot)}catch(_){}
  }
 });
 const observe=()=>{
  if(appNavigationApplying)return;
  if(!appNavigationObserver){appNavigationObserver=new MutationObserver(()=>{if(!appNavigationApplying)appNavRecord()});appNavigationObserver.observe(document.body,{subtree:true,attributes:true,attributeFilter:["class"]})}
  appNavRecord();
 };
 if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",observe,{once:true});else observe();
 window.addEventListener("pageshow",()=>{allowBrowserBackExit=false});
})();

applyTheme(localStorage.getItem("oh_theme")||"light");
(function clearRetiredTestCaches(){
 try{
  localStorage.removeItem("oh_custom_test_collections_v1");
  if(localStorage.getItem("oh_cleanup_retired_drafts_v1")!=="1"){
   for(let i=localStorage.length-1;i>=0;i--){const key=localStorage.key(i);if(key&&key.startsWith("oh_admin_testset_draft_"))localStorage.removeItem(key)}
   localStorage.setItem("oh_cleanup_retired_drafts_v1","1");
  }
 }catch(error){console.warn("Eski test keshi tozalanmadi:",error)}
 if("caches" in window)caches.keys().then(keys=>Promise.all(keys.filter(key=>key.startsWith("oson-huquq-shell-")).map(key=>caches.delete(key)))).catch(error=>console.warn("Eski sayt keshi tozalanmadi:",error));
 if("serviceWorker" in navigator)navigator.serviceWorker.getRegistrations().then(registrations=>{const appScope=new URL("./",location.href).pathname;return Promise.all(registrations.filter(registration=>new URL(registration.scope).pathname===appScope).map(registration=>registration.unregister()))}).catch(error=>console.warn("Eski service worker o‘chirilmadi:",error));
})();

const SUPABASE_URL="https://qryebwpnemklqsnawhzt.supabase.co";
const SUPABASE_PUBLISHABLE_KEY="sb_publishable_pyZkumqhcmcbBLbX-0bcGw_CXMVSEQv";
let supabaseClient=null;
let currentAuthUser=null;
let currentProfile=null;
let profileAuthMode="login";
let pendingProfileWelcome="";

let profileInitPromise=null,authSessionPromise=null,authSessionReady=false;
function ensureSupabaseSession(){
 if(authSessionReady&&supabaseClient)return Promise.resolve();
 if(authSessionPromise)return authSessionPromise;
 authSessionPromise=(async()=>{
  const sdk=supabaseClient?null:await import("https://esm.sh/@supabase/supabase-js@2");
  if(!supabaseClient)supabaseClient=sdk.createClient(SUPABASE_URL,SUPABASE_PUBLISHABLE_KEY);
  const {data,error}=await supabaseClient.auth.getSession();if(error)throw error;
  if(data.session)currentAuthUser=data.session.user;else{currentAuthUser=null;currentProfile=null}
  authSessionReady=true;syncPremiumSettingEntry();syncSupportAdminButton();if(currentAuthUser){void refreshPremiumBell();if(isAdminUser())void refreshSupportAdminCount()}
 })().catch(error=>{console.error("Sessiya:",error);authSessionPromise=null;throw error});
 return authSessionPromise;
}
function initProfileApp(){
 if(profileInitPromise)return profileInitPromise;
 profileInitPromise=(async()=>{
  try{await ensureSupabaseSession();if(currentAuthUser&&!currentProfile)await loadOwnProfile()}
  catch(error){console.error("Profil tizimi:",error);profileInitPromise=null}
 })();
 return profileInitPromise;
}
function showHomePage(){
  document.getElementById("profilePage").classList.add("hidden");
  document.getElementById("home").classList.remove("hidden");
  document.getElementById("homeHero").classList.remove("hidden");
  document.getElementById("exam").classList.add("hidden");
  document.getElementById("result").classList.add("hidden");
  window.scrollTo({top:0,behavior:"instant"});
}
function openProfileEntry(){
  closeSettings();
  if(currentAuthUser&&currentProfile){
    document.getElementById("profilePopupUsername").textContent="@"+currentProfile.username;
    document.getElementById("profilePopup").classList.remove("hidden");
    return;
  }
  setProfileAuthMode("login");
  openProfileAuthPopup();
}
function openProfileAuthPopup(){
  const box=document.getElementById("profileAuthBox");
  document.getElementById("profileAuthPopupBody").appendChild(box);
  document.getElementById("profileAuthPopup").classList.remove("hidden");
}
function closeProfileAuthPopup(){
  const box=document.getElementById("profileAuthBox");
  document.getElementById("profileAuthHome").appendChild(box);
  document.getElementById("profileAuthPopup").classList.add("hidden");
}
function showProfileWelcome(message){const toast=document.getElementById("profileWelcomeToast");if(!toast)return;toast.textContent=message;toast.classList.add("show");clearTimeout(window.profileWelcomeTimer);window.profileWelcomeTimer=setTimeout(()=>toast.classList.remove("show"),5000)}
function closeProfilePopup(){document.getElementById("profilePopup").classList.add("hidden")}
function setProfileAuthMode(mode){
  profileAuthMode=mode==="signup"?"signup":"login";
  document.getElementById("profileLoginTab").classList.toggle("active",profileAuthMode==="login");
  document.getElementById("profileSignupTab").classList.toggle("active",profileAuthMode==="signup");
  document.getElementById("profileAuthSubmit").textContent=profileAuthMode==="login"?"Kirish":"Hisob yaratish";
  const passwordInput=document.getElementById("profileAuthPassword");
  passwordInput.autocomplete=profileAuthMode==="login"?"current-password":"new-password";
  passwordInput.minLength=profileAuthMode==="signup"?10:6;
  const confirmField=document.getElementById("profileConfirmField");
  const confirmInput=document.getElementById("profileAuthPasswordConfirm");
  confirmInput.minLength=10;
  confirmField.classList.toggle("hidden",profileAuthMode!=="signup");
  confirmInput.required=profileAuthMode==="signup";
  if(profileAuthMode!=="signup")confirmInput.value="";
  document.getElementById("profileAuthMessage").textContent="";
}
function profileMessage(id,message,type=""){
  const el=document.getElementById(id);if(!el)return;
  el.textContent=message;el.className="profile-message"+(type?" "+type:"");
}
async function usernameAuthRequest(payload){
  const headers={"Content-Type":"application/json","apikey":SUPABASE_PUBLISHABLE_KEY};
  if(payload.action==="change_username"){
    const {data,error}=await supabaseClient.auth.getSession();
    if(error)throw error;
    const token=data.session?.access_token;
    if(!token)throw new Error("Username almashtirish uchun hisobga qayta kiring.");
    headers.Authorization="Bearer "+token;
  }
  const response=await fetch(SUPABASE_URL+"/functions/v1/username-auth",{
    method:"POST",
    headers,
    body:JSON.stringify(payload)
  });
  const result=await response.json().catch(()=>({error:"Serverdan javob olinmadi."}));
  if(!response.ok)throw new Error(result.error||"Amal bajarilmadi.");
  return result;
}
async function handleProfileAuth(event){
  event.preventDefault();
  const username=document.getElementById("profileAuthUsername").value.trim();
  const password=document.getElementById("profileAuthPassword").value;
  const confirmPassword=document.getElementById("profileAuthPasswordConfirm").value;
  if(!/^[A-Za-z0-9]{3,24}$/.test(username)){profileMessage("profileAuthMessage","Username 3–24 ta lotin harfi yoki raqamidan iborat bo‘lsin.","error");return}
  if(password.length<(profileAuthMode==="signup"?10:6)){profileMessage("profileAuthMessage",profileAuthMode==="signup"?"Yangi parol kamida 10 ta belgidan iborat bo‘lishi kerak.":"Parol kamida 6 ta belgidan iborat bo‘lishi kerak.","error");return}
  if(profileAuthMode==="signup"&&password!==confirmPassword){profileMessage("profileAuthMessage","Parollar bir xil emas.","error");return}
  const submit=document.getElementById("profileAuthSubmit");submit.disabled=true;submit.textContent="Tekshirilmoqda...";
  try{
    if(!supabaseClient){const sdk=await import("https://esm.sh/@supabase/supabase-js@2");supabaseClient=sdk.createClient(SUPABASE_URL,SUPABASE_PUBLISHABLE_KEY)}
    const result=await usernameAuthRequest({action:profileAuthMode,username,password});
    const {error}=await supabaseClient.auth.setSession({access_token:result.session.access_token,refresh_token:result.session.refresh_token});
    if(error)throw error;
    currentAuthUser=result.user;document.getElementById("profileAuthPassword").value="";document.getElementById("profileAuthPasswordConfirm").value="";
    pendingProfileWelcome=profileAuthMode==="signup"?"Xush kelibsiz! Hisobingiz yaratildi.":"Xush kelibsiz!";
    closeProfileAuthPopup();closeProfilePopup();showHomePage();
    await loadOwnProfile();syncPremiumSettingEntry();syncSupportAdminButton();
  }catch(error){pendingProfileWelcome="";profileMessage("profileAuthMessage",error.message||"Xatolik yuz berdi.","error")}
  finally{submit.disabled=false;submit.textContent=profileAuthMode==="login"?"Kirish":"Hisob yaratish"}
}
async function loadOwnProfile(){
  if(!supabaseClient||!currentAuthUser)return;
  const {data,error}=await supabaseClient.from("profiles").select("*").eq("id",currentAuthUser.id).single();
  if(error||!data){profileMessage("profileAuthMessage","Profil ma’lumotlari yuklanmadi.","error");return}
  currentProfile=data;
  if(data.username.toLowerCase()==="admin"&&currentAuthUser.app_metadata?.role!=="admin"){const refreshed=await supabaseClient.auth.refreshSession();if(refreshed.data?.session)currentAuthUser=refreshed.data.session.user;}
  document.getElementById("profileAuthBox").classList.add("hidden");
  const settingsUsername=document.getElementById("profileSettingUsername");if(settingsUsername)settingsUsername.textContent="Profil";
  const popupUsername=document.getElementById("profilePopupUsername");if(popupUsername)popupUsername.textContent="@"+data.username;
  await refreshPremiumProfile();
  if(pendingProfileWelcome){closeProfileAuthPopup();closeProfilePopup();showHomePage();showProfileWelcome(pendingProfileWelcome);pendingProfileWelcome=""}else if(!document.getElementById("profileAuthPopup").classList.contains("hidden")){closeProfileAuthPopup();showHomePage()}else if(!document.getElementById("profilePage").classList.contains("hidden")&&!document.getElementById("profileWelcomeToast").classList.contains("show")){showHomePage();openProfileEntry()}

}
function openSignOutConfirm(){document.getElementById("profileSignOutConfirm").classList.remove("hidden")}
function closeSignOutConfirm(){document.getElementById("profileSignOutConfirm").classList.add("hidden")}
async function confirmProfileSignOut(){
 closeSignOutConfirm();await profileSignOut();
}
async function profileSignOut(){
  if(adminDraftSaveTimer){clearTimeout(adminDraftSaveTimer);adminDraftSaveTimer=null}
  await adminDraftPersistPromise;
  if(supabaseClient){const result=await supabaseClient.auth.signOut();if(result.error){console.error("Hisobdan chiqish:",result.error);profileMessage("profileAuthMessage","Hisobdan chiqishda xatolik yuz berdi. Qayta urinib ko‘ring.","error");return}}
  closeCustomTestsetMenu();closeTestsets();supportSignedImageUrls.clear();currentAuthUser=null;currentProfile=null;currentUserHasPremium=false;adminTestsetDraft=null;syncPremiumSettingEntry();syncSupportAdminButton();
  document.getElementById("profileAuthBox").classList.remove("hidden");
  const settingsUsername=document.getElementById("profileSettingUsername");if(settingsUsername)settingsUsername.textContent="Kirish";
  closeProfilePopup();closeProfileAuthPopup();
  showHomePage();
  showProfileWelcome("Yana qaytib keling!");
  window.setTimeout(()=>window.location.reload(),900);
}
window.addEventListener("load",()=>{initProfileApp();window.setInterval(()=>{if(document.visibilityState!=="visible"||!currentAuthUser)return;void refreshPremiumBell();void refreshPremiumProfile();if(isAdminUser())void refreshSupportAdminCount();else void refreshSupportUserCount()},30000)});
