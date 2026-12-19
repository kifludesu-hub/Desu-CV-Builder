document.addEventListener("DOMContentLoaded", () => {
  const $ = id => document.getElementById(id);
  const STORAGE_KEY = "desu_cv_builder_pro_v4";
  const SETTINGS_KEY = "desu_cv_settings_v1";
  let photoData = "";

  const configs = {
    education:{title:"Education",list:"educationList",preview:"previewEducation",section:"previewEducationSection",fields:[["school","Institution / University",""],["degree","Degree / Program",""],["start","Start",""],["end","End",""],["details","Details","textarea"]],render:e=>entryHTML(`${e.degree} — ${e.school}`,`${e.start} ${e.end?"– "+e.end:""}`,e.details)},
    experience:{title:"Work Experience",list:"experienceList",preview:"previewExperience",section:"previewExperienceSection",fields:[["company","Company / Organization",""],["role","Job Title / Role",""],["start","Start",""],["end","End",""],["details","Responsibilities / Achievements","textarea"]],render:e=>entryHTML(`${e.role} — ${e.company}`,`${e.start} ${e.end?"– "+e.end:""}`,e.details)},
    internship:{title:"Internships",list:"internshipList",preview:"previewInternship",section:"previewInternshipSection",fields:[["company","Company / Organization",""],["role","Internship Role",""],["start","Start",""],["end","End",""],["details","What you did / learned","textarea"]],render:e=>entryHTML(`${e.role} — ${e.company}`,`${e.start} ${e.end?"– "+e.end:""}`,e.details)},
    project:{title:"Projects",list:"projectList",preview:"previewProject",section:"previewProjectSection",fields:[["name","Project Name",""],["role","Your Role",""],["link","Project Link",""],["details","Description / Technologies","textarea"]],render:e=>entryHTML(e.name,e.role||e.link,e.details)},
    certification:{title:"Certifications",list:"certificationList",preview:"previewCertification",section:"previewCertificationSection",fields:[["name","Certificate",""],["issuer","Issuer",""],["date","Date",""]],render:e=>entryHTML(e.name,`${e.issuer||""}${e.date?" • "+e.date:""}`,"")},
    training:{title:"Training",list:"trainingList",preview:"previewTraining",section:"previewTrainingSection",fields:[["name","Training / Course",""],["provider","Provider",""],["date","Date",""],["details","Details","textarea"]],render:e=>entryHTML(e.name,`${e.provider||""}${e.date?" • "+e.date:""}`,e.details)},
    language:{title:"Languages",list:"languageList",preview:"previewLanguage",section:"previewLanguageSection",fields:[["name","Language",""],["level","Level",""]],render:e=>entryHTML(e.name,e.level,"")},
    award:{title:"Awards & Achievements",list:"awardList",preview:"previewAward",section:"previewAwardSection",fields:[["name","Award / Achievement",""],["issuer","Organization",""],["date","Date",""],["details","Details","textarea"]],render:e=>entryHTML(e.name,`${e.issuer||""}${e.date?" • "+e.date:""}`,e.details)},
    volunteer:{title:"Volunteer Experience",list:"volunteerList",preview:"previewVolunteer",section:"previewVolunteerSection",fields:[["organization","Organization",""],["role","Role",""],["start","Start",""],["end","End",""],["details","Details","textarea"]],render:e=>entryHTML(`${e.role} — ${e.organization}`,`${e.start} ${e.end?"– "+e.end:""}`,e.details)},
    leadership:{title:"Leadership Experience",list:"leadershipList",preview:"previewLeadership",section:"previewLeadershipSection",fields:[["organization","Organization",""],["role","Leadership Role",""],["start","Start",""],["end","End",""],["details","Details","textarea"]],render:e=>entryHTML(`${e.role} — ${e.organization}`,`${e.start} ${e.end?"– "+e.end:""}`,e.details)},
    research:{title:"Research",list:"researchList",preview:"previewResearch",section:"previewResearchSection",fields:[["title","Research Title",""],["organization","Institution / Supervisor",""],["date","Date",""],["details","Description","textarea"]],render:e=>entryHTML(e.title,`${e.organization||""}${e.date?" • "+e.date:""}`,e.details)},
    publication:{title:"Publications",list:"publicationList",preview:"previewPublication",section:"previewPublicationSection",fields:[["title","Publication Title",""],["publisher","Journal / Publisher",""],["date","Date",""],["link","Link",""]],render:e=>entryHTML(e.title,`${e.publisher||""}${e.date?" • "+e.date:""}`,e.link)},
    conference:{title:"Conferences",list:"conferenceList",preview:"previewConference",section:"previewConferenceSection",fields:[["name","Conference",""],["role","Participation / Role",""],["date","Date",""],["details","Details","textarea"]],render:e=>entryHTML(e.name,`${e.role||""}${e.date?" • "+e.date:""}`,e.details)},
    reference:{title:"References",list:"referenceList",preview:"previewReference",section:"previewReferenceSection",fields:[["name","Name",""],["position","Position / Relationship",""],["organization","Organization",""],["contact","Contact",""]],render:e=>entryHTML(e.name,`${e.position||""}${e.organization?" • "+e.organization:""}`,e.contact)},
    custom:{title:"Custom Sections",list:"customList",preview:"previewCustom",section:"previewCustomSection",fields:[["sectionTitle","Section Title",""],["title","Item Title",""],["details","Content","textarea"]],render:e=>`<div class="cv-entry"><div class="cv-entry-title">${esc(e.title)}</div><div class="cv-desc">${esc(e.details)}</div></div>`}
  };

  function esc(v){return String(v??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#039;"}[c]))}
  function clean(v){return String(v??"").trim()}
  function entryHTML(title,meta,details){return `<div class="cv-entry"><div class="cv-entry-title">${esc(title)}</div>${clean(meta)?`<div class="cv-meta">${esc(meta)}</div>`:""}${clean(details)?`<div class="cv-desc">${esc(details)}</div>`:""}</div>`}

  Object.keys(configs).forEach(type=>{
    const c=configs[type], section=document.createElement("section");
    section.className="card";
    section.innerHTML=`<h2>${c.title}</h2><div id="${c.list}"></div><button type="button" class="add-btn" data-add="${type}">+ Add ${c.title.replace(/s$/,"")}</button>`;
    $("dynamicSections").appendChild(section);
  });

  function addEntry(type,values={},render=true){
    const c=configs[type], item=document.createElement("div");
    item.className="dynamic-card"; item.dataset.type=type;
    item.innerHTML=c.fields.map(([name,label,kind])=>kind==="textarea"
      ?`<label>${label}<textarea data-field="${name}" rows="3" placeholder="${esc(label)}"></textarea></label>`
      :`<label>${label}<input type="text" data-field="${name}" placeholder="${esc(label)}"></label>`
    ).join("")+`<div class="entry-actions"><button type="button" class="remove-entry" data-remove="${type}">Remove</button></div>`;
    $(c.list).appendChild(item);
    c.fields.forEach(([name])=>{const f=item.querySelector(`[data-field="${name}"]`);if(f)f.value=values[name]||""});
    if(render)updateCV();
  }

  function getEntries(type){
    const c=configs[type];
    return [...$(c.list).querySelectorAll(".dynamic-card")].map(card=>{
      const obj={}; c.fields.forEach(([name])=>obj[name]=clean(card.querySelector(`[data-field="${name}"]`)?.value)); return obj;
    });
  }
  function hasData(o){return Object.values(o).some(v=>clean(v))}
  function renderType(type){
    const c=configs[type], entries=getEntries(type).filter(hasData), target=$(c.preview);
    if(type==="custom"){
      const groups={}; entries.forEach(e=>{const k=clean(e.sectionTitle)||"CUSTOM";(groups[k]??=[]).push(e)});
      target.innerHTML=Object.entries(groups).map(([h,items])=>`<div class="cv-section" style="margin-top:0"><h3>${esc(h)}</h3>${items.map(c.render).join("")}</div>`).join("");
    }else target.innerHTML=entries.map(c.render).join("");
    $(c.section).classList.toggle("hidden",entries.length===0);
  }

  function updatePersonal(){
    $("previewName").textContent=clean($("fullName").value)||"YOUR NAME";
    $("previewJobTitle").textContent=clean($("jobTitle").value);
    $("previewContact").textContent=["email","phone","location","website","linkedin","github"].map(id=>clean($(id).value)).filter(Boolean).join("  •  ");
  }
  function updatePhoto(){
    const a=$("photoPreview"),b=$("cvPhoto");
    if(photoData){a.src=photoData;b.src=photoData;a.style.display="block";b.style.display="block"}
    else{a.removeAttribute("src");b.removeAttribute("src");a.style.display="none";b.style.display="none"}
  }
  function updateCV(){
    updatePersonal();
    const summary=clean($("summary").value); $("previewSummary").textContent=summary; $("previewSummarySection").classList.toggle("hidden",!summary);
    const tech=clean($("technicalSkills").value),soft=clean($("softSkills").value);
    $("previewTechnical").innerHTML=tech?`<div class="skill-line"><strong>Technical:</strong> ${esc(tech)}</div>`:"";
    $("previewSoft").innerHTML=soft?`<div class="skill-line"><strong>Soft:</strong> ${esc(soft)}</div>`:"";
    $("previewSkillsSection").classList.toggle("hidden",!tech&&!soft);
    const interests=clean($("interests").value);$("previewInterests").textContent=interests;$("previewInterestsSection").classList.toggle("hidden",!interests);
    Object.keys(configs).forEach(renderType); updatePhoto(); applyDesign(false);
  }

  const DEFAULT_SETTINGS={
    theme:"classic",font:"Roboto",fontWeight:"400",fontSize:"11",lineHeight:"1.4",letterSpacing:"0.5",
    pageSize:"a4",orientation:"portrait",margin:"15",headerAlign:"left",photoShape:"circle",
    sectionSpacing:"10",border:"black",borderStyle:"solid",borderWidth:"2",darkMode:false
  };

  function googleFontUrl(name){
    return "https://fonts.googleapis.com/css2?family="+encodeURIComponent(name.trim()).replace(/%20/g,"+")+"&display=swap";
  }
  function loadGoogleFont(name){
    const link=$("googleFontLink");
    if(!link || !name) return;
    link.href=googleFontUrl(name);
  }
  function filteredFontOptions(query){
    const q=clean(query).toLowerCase();
    [...$("fontSelect").options].forEach(o=>o.hidden=!!q&&!o.text.toLowerCase().includes(q));
  }
  function applyDesign(save=true){
    const cv=$("cv");
    const theme=$("themeSelect").value;
    const font=$("fontSelect").value||"Roboto";
    const border=$("borderSelect").value;
    const style=$("borderStyleSelect").value;
    const width=$("borderWidthSelect").value;
    cv.className=`cv theme-${theme} border-${border} border-${style} photo-${$("photoShapeSelect").value} header-${$("headerAlignSelect").value}`;
    cv.style.setProperty("--cv-font", `"${font}", Arial, Helvetica, sans-serif`);
    cv.style.setProperty("--cv-font-weight", $("fontWeightSelect").value+"");
    cv.style.setProperty("--cv-font-size", $("fontSizeSelect").value+"px");
    cv.style.setProperty("--cv-line-height", $("lineHeightSelect").value);
    cv.style.setProperty("--cv-letter-spacing", $("letterSpacingSelect").value+"px");
    cv.style.setProperty("--cv-section-spacing", $("sectionSpacingSelect").value+"px");
    cv.style.setProperty("--cv-page-margin", $("marginSelect").value+"mm");
    cv.style.setProperty("--cv-border-width", width+"px");
    cv.style.borderWidth=width+"px";
    loadGoogleFont(font);
    const page=$("pageSizeSelect").value.toUpperCase();
    const orientation=$("orientationSelect").value;
    $("pageInfo").textContent=`${page} • ${orientation[0].toUpperCase()+orientation.slice(1)} • Design settings apply to print`;
    if(save) saveSettings();
  }

  function saveSettings(){
    const settings={
      theme:$("themeSelect").value,font:$("fontSelect").value,fontWeight:$("fontWeightSelect").value,
      fontSize:$("fontSizeSelect").value,lineHeight:$("lineHeightSelect").value,letterSpacing:$("letterSpacingSelect").value,
      pageSize:$("pageSizeSelect").value,orientation:$("orientationSelect").value,margin:$("marginSelect").value,
      headerAlign:$("headerAlignSelect").value,photoShape:$("photoShapeSelect").value,sectionSpacing:$("sectionSpacingSelect").value,
      border:$("borderSelect").value,borderStyle:$("borderStyleSelect").value,borderWidth:$("borderWidthSelect").value,
      darkMode:document.body.classList.contains("dark")
    };
    try{localStorage.setItem(SETTINGS_KEY,JSON.stringify(settings))}catch(e){}
  }

  function loadSettings(){
    try{
      const s={...DEFAULT_SETTINGS,...JSON.parse(localStorage.getItem(SETTINGS_KEY)||"{}")};
      [
        "themeSelect","fontSelect","fontWeightSelect","fontSizeSelect","lineHeightSelect","letterSpacingSelect",
        "pageSizeSelect","orientationSelect","marginSelect","headerAlignSelect","photoShapeSelect",
        "sectionSpacingSelect","borderSelect","borderStyleSelect","borderWidthSelect"
      ].forEach(id=>{
        const key=id.replace("Select","");
        if($(id) && s[key]!=null) $(id).value=s[key];
      });
      document.body.classList.toggle("dark",!!s.darkMode);
      $("darkModeBtn").textContent=s.darkMode?"☀️ Light Mode":"🌙 Dark Mode";
      loadGoogleFont($("fontSelect").value);
    }catch(e){}
  }

  function collectData(){
    const personal={};["fullName","jobTitle","email","phone","location","website","linkedin","github","summary","technicalSkills","softSkills","interests"].forEach(id=>personal[id]=clean($(id).value));
    const sections={};Object.keys(configs).forEach(type=>sections[type]=getEntries(type));
    return {version:4,savedAt:new Date().toISOString(),personal,sections,photoData};
  }

  function fillData(data){
    if(!data||!data.personal)throw new Error("Invalid CV data.");
    ["fullName","jobTitle","email","phone","location","website","linkedin","github","summary","technicalSkills","softSkills","interests"].forEach(id=>$(id).value=data.personal[id]||"");
    Object.keys(configs).forEach(type=>$(configs[type].list).innerHTML="");
    Object.keys(configs).forEach(type=>(data.sections?.[type]||[]).forEach(e=>addEntry(type,e,false)));
    photoData=data.photoData||"";updateCV();
  }

  function toast(msg){const t=$("toast");t.textContent=msg;t.classList.add("show");clearTimeout(toast.timer);toast.timer=setTimeout(()=>t.classList.remove("show"),2200)}
  function saveCV(){try{localStorage.setItem(STORAGE_KEY,JSON.stringify(collectData()));saveSettings();toast("CV saved successfully.")}catch(e){alert("Could not save. Try removing the photo or use a browser with storage enabled.");console.error(e)}}
  function loadCV(){try{const raw=localStorage.getItem(STORAGE_KEY);if(!raw){alert("No saved CV was found on this browser.");return}fillData(JSON.parse(raw));toast("CV loaded successfully.")}catch(e){alert("The saved CV could not be loaded.");console.error(e)}}
  function clearCV(){if(!confirm("Clear all CV information and saved data?"))return;document.querySelectorAll("input:not([type=file]),textarea").forEach(e=>e.value="");Object.keys(configs).forEach(type=>$(configs[type].list).innerHTML="");photoData="";try{localStorage.removeItem(STORAGE_KEY)}catch(e){}updateCV();toast("CV cleared.")}
  function actuallyPrint(){updateCV();setTimeout(()=>window.print(),250)}
  function printCV(){
    updateCV();
    if(typeof window.print!=="function"){alert("Printing is not supported by this browser.");return}
    actuallyPrint();
  }

  $("saveBtn").addEventListener("click",saveCV);
  $("loadBtn").addEventListener("click",loadCV);
  $("clearBtn").addEventListener("click",clearCV);
  $("printBtn").addEventListener("click",printCV);

  $("darkModeBtn").addEventListener("click",()=>{
    document.body.classList.toggle("dark");
    $("darkModeBtn").textContent=document.body.classList.contains("dark")?"☀️ Light Mode":"🌙 Dark Mode";
    saveSettings();
  });
  $("resetDesignBtn").addEventListener("click",()=>{
    Object.entries(DEFAULT_SETTINGS).forEach(([key,val])=>{
      const el=$(key+"Select");
      if(el) el.value=val;
    });
    document.body.classList.toggle("dark",!!DEFAULT_SETTINGS.darkMode);
    $("darkModeBtn").textContent="🌙 Light Mode";
    applyDesign(true);
  });
  $("fontSearch").addEventListener("input",e=>filteredFontOptions(e.target.value));
  $("fontSearch").addEventListener("change",e=>{
    const q=clean(e.target.value);
    const exact=[...$("fontSelect").options].find(o=>o.text.toLowerCase()===q.toLowerCase());
    if(exact){$("fontSelect").value=exact.value;applyDesign(true);}
    else if(q){$("fontSelect").value=q;loadGoogleFont(q);applyDesign(true);}
  });

  [
    "themeSelect","fontSelect","fontWeightSelect","fontSizeSelect","lineHeightSelect","letterSpacingSelect",
    "pageSizeSelect","orientationSelect","marginSelect","headerAlignSelect","photoShapeSelect",
    "sectionSpacingSelect","borderSelect","borderStyleSelect","borderWidthSelect"
  ].forEach(id=>$(id).addEventListener("change",()=>{applyDesign(true);applyPrintPage()}));

  document.addEventListener("click",e=>{
    const add=e.target.closest("[data-add]");if(add){addEntry(add.dataset.add);return}
    const remove=e.target.closest("[data-remove]");if(remove){remove.closest(".dynamic-card")?.remove();updateCV()}
  });
  document.addEventListener("input",e=>{if(e.target.matches("input,textarea,select")&&!["fontSearch"].includes(e.target.id))updateCV()});

  $("photoInput").addEventListener("change",e=>{
    const file=e.target.files?.[0];if(!file)return;
    const reader=new FileReader();reader.onload=()=>{const img=new Image();img.onload=()=>{
      const max=600,scale=Math.min(1,max/Math.max(img.width,img.height)),canvas=document.createElement("canvas");
      canvas.width=Math.max(1,Math.round(img.width*scale));canvas.height=Math.max(1,Math.round(img.height*scale));canvas.getContext("2d").drawImage(img,0,0,canvas.width,canvas.height);
      photoData=canvas.toDataURL("image/jpeg",.82);updateCV()
    };img.src=reader.result};reader.readAsDataURL(file)
  });
  $("removePhotoBtn").addEventListener("click",()=>{photoData="";$("photoInput").value="";updateCV()});
  function applyPrintPage(){
    let tag=$("dynamicPrintPage");
    if(!tag){tag=document.createElement("style");tag.id="dynamicPrintPage";document.head.appendChild(tag);}
    const size={a4:"A4",letter:"Letter",legal:"Legal"}[$("pageSizeSelect").value]||"A4";
    const orientation=$("orientationSelect").value;
    tag.textContent=`@page{size:${size} ${orientation};margin:0}`;
  }
  window.addEventListener("beforeprint",()=>{
    // The exported document is always standardized to A4 portrait.
    if($("pageSizeSelect")) $("pageSizeSelect").value="a4";
    if($("orientationSelect")) $("orientationSelect").value="portrait";
    applyPrintPage();
    updateCV();
    const cv = $("cv");
    if (cv) cv.style.setProperty("--desu-print-border-color", getComputedStyle(cv).borderTopColor);
  });

  loadSettings();applyDesign(false);applyPrintPage();
  try{const saved=localStorage.getItem(STORAGE_KEY);if(saved)fillData(JSON.parse(saved));else updateCV()}catch(e){updateCV();console.warn(e)}
});


/* DESU navigation controls */
(function(){
 const $=id=>document.getElementById(id);
 const so=$('settingsOverlay'), to=$('templatesOverlay');
 const open=x=>x&&x.classList.remove('hidden'), close=x=>x&&x.classList.add('hidden');
 $('settingsBtn')?.addEventListener('click',()=>open(so));
 $('closeSettingsBtn')?.addEventListener('click',()=>close(so));
 $('templatesBtn')?.addEventListener('click',()=>open(to));
 $('closeTemplatesBtn')?.addEventListener('click',()=>close(to));
 [so,to].forEach(x=>x?.addEventListener('click',e=>{if(e.target===x)close(x)}));
 document.addEventListener('keydown',e=>{if(e.key==='Escape'){close(so);close(to)}});
 document.querySelectorAll('.template-card').forEach(card=>card.addEventListener('click',()=>{
   const sel=$('themeSelect'); if(sel){sel.value=card.dataset.template;sel.dispatchEvent(new Event('change',{bubbles:true}));}
   close(to);
 }));
})();
