// ==UserScript==
// @name         Jira Pharma Enhancer for Back-Office Journey Team
// @namespace    Violentmonkey Scripts
// @match        https://galenica.atlassian.net/*
// @grant        GM_addStyle
// @version      3.10.1
// @updateURL    https://raw.githubusercontent.com/tlambert42/violentmonkey/main/back-office_journey_jsm.js
// @downloadURL  https://raw.githubusercontent.com/tlambert42/violentmonkey/main/back-office_journey_jsm.js
// @description  Ameliorations visuelles Jira JSM (style Apple, couleurs Back-Office Journey), navigation SPA et panneau client
// @run-at       document-idle
// ==/UserScript==
(function () {
  'use strict';
  /* STEP 00 - Configuration */
  const AUTO_EXPAND_CUSTOMER = true;
  const DEFAULT_SPACE = 'Back-Office Journey'; // espace preselectionne a la creation ('' pour desactiver)
  const DEFAULT_TEAM = 'Back-office Journey'; // team preselectionnee a la creation ('' pour desactiver)
  const APPLE_FONT = true; // police systeme facon Apple (SF Pro sur Mac, Segoe UI Variable sur Windows)
  const S = Object.freeze({
    // :is() regroupe Jira et Confluence (grid-topNav, #side-navigation) tout en restant combinable (ex. `${S.top} svg`)
    top:':is([data-testid="page-layout.top-nav"],[data-testid="grid-topNav"])',
    sidebar:':is([data-testid="page-layout.sidebar"],[data-test-id="page-layout.sidebar"])',
    confSidebar:'nav#side-navigation',
    // Menus deroulants ouverts depuis le header (changement d'application, Create, suggestions de recherche...) : rendus DANS le header
    topPopup:':is([data-ds--level],[role="dialog"],[role="menu"],[data-testid="search-dialog"])',
    main:'[data-testid="page-layout.main"]', issue:'[data-vc="issue-app-container"]',
    layout:'[data-testid="issue.views.issue-details.issue-layout.issue-layout"]',
    left:'[data-testid="issue.views.issue-details.issue-layout.container-left"]',
    right:'[data-testid="issue.views.issue-details.issue-layout.container-right"]',
    customer:'[data-testid="issue-field-cmdb-object-lazy.ui.card.cmdb-object-card"]',
    development:'[data-vc="development-context-panel-body"]',
    developmentPanel:'[data-testid="issue-view-layout-templates-views.ui.context.visible-hidden.ui.context-group.development-context-panel"]',
    priority:'[data-testid="issue.issue-view-layout.issue-view-priority-field.priority"]',
    impact:'[data-testid="issue.issue-view-layout.issue-view-single-select-field.customfield_10504"]',
    urgency:'[data-testid="issue.issue-view-layout.issue-view-single-select-field.customfield_10505"]',
    phoneAttrs:'[data-testid="servicedesk-insight-attribute-list.ui.attribute-wrapper"]',
    create:':is([data-testid="atlassian-navigation--create-button"],[data-testid="app-navigation-create"] button)',
    search:':is([data-testid="page-layout.top-nav"],[data-testid="grid-topNav"]) [data-testid="search-input-container"]',
    rovo:'[data-testid$="app-navigation-ai-mate"]',
    helpSpotlight:'[data-test-id="ak-spotlight-target-help-spotlight"]',
    resizer:'[data-testid="flex-resizer.ui.handle.resizer"]',
    createModal:'[data-testid="issue-create.ui.modal.modal-wrapper.modal"]',
    spaceInput:'input[id^="project-"]', summary:'#summary-field',
    teamInput:'#react-select-team-input',
    teamLabel:'label[for="customfield_10001-field"]',
    connectField:'[data-testid="issue.views.issue-base.context.ecosystem.connect.field-wrapper"]',
    // Blocs masques de la colonne de droite
    devBlock:'[data-testid="issue-view-layout-templates-views.ui.context.visible-hidden.ui.context-group.container.development-context-panel"]',
    azureBlock:'[data-testid^="issue-view-layout-templates-views.ui.context.visible-hidden.ui.ecosystem-context-group.container."][data-testid$="/azure-devops-issue-context"]',
    agentsBtn:'div:has(> [data-testid="ai-agents-button.button"])',
    recentNav:'[data-testid="page-layout.sidebar"] [data-testid$="recent-section"]'
  });
  const groups = [
    'issue-view-layout-templates-views.ui.context.visible-hidden.ui.context-group.container.sla-group',
    'issue-view-layout-templates-views.ui.context.visible-hidden.ui.context-group.container.details-group',
    'issue-view-layout-templates-views.ui.context.visible-hidden.ui.context-group.container.secondary-context-items'
  ];
  const APP_NAMES = ['Automation','Azure DevOps','Checklist','Foxly Priorities','Tempo'];
  const HIDDEN_FIELDS = ['Exalate']; // champs d'apps masques dans la colonne de droite (titre exact)

  /* STEP 01 - Feuille de style (charte Back-Office Journey + langage visuel Apple)
     Le style passe par une feuille CSS unique : il s'applique instantanement aux
     elements rendus par Jira, sans reecrire les styles inline a chaque mutation. */
  const fieldAlerts = [S.priority,S.impact,S.urgency].join(',');
  const STYLE = `
  html:root{
    --boj-violet:#6A2FE8; --boj-indigo:#4F26CD; --boj-blue:#3B7BF5; --boj-cyan:#22C8EA;
    --boj-grad:linear-gradient(110deg,#7B3FF2 0%,#4F6AF0 52%,#22C8EA 100%);
    --boj-tint:rgba(106,47,232,.08); --boj-tint-strong:rgba(106,47,232,.14);
    --boj-header:linear-gradient(100deg,#6A2FE8 0%,#7B3FF2 18%,#4F6AF0 55%,#22C8EA 100%);
    --boj-bg:#E4DDF7; --boj-card:#FFFFFF; --boj-card-line:rgba(79,38,205,.14);
    --boj-sep:rgba(79,38,205,.18); --boj-label:#1D1D1F; --boj-secondary:#6E6E73;
    --boj-shadow:0 1px 3px rgba(31,18,84,.10),0 8px 24px rgba(31,18,84,.10);
    --boj-red:#FF3B30; --boj-red-bg:#FFF3F2; --boj-red-line:rgba(255,59,48,.24);
    --boj-green:#248A3D; --boj-green-bg:#EFFAF2; --boj-green-line:rgba(52,199,89,.32);
    --boj-radius:14px; --boj-radius-sm:10px; --boj-pill:980px;
    --boj-font:-apple-system,BlinkMacSystemFont,"SF Pro Text","SF Pro Display","Inter","Segoe UI Variable Text","Segoe UI",system-ui,sans-serif;
  }
  html[data-color-mode="dark"]:root{
    --boj-violet:#A07BFF; --boj-tint:rgba(160,123,255,.14); --boj-tint-strong:rgba(160,123,255,.22);
    --boj-header:linear-gradient(110deg,#2E1A7A 0%,#3D1F96 45%,#1F3F8F 100%);
    --boj-bg:#1C1C1E; --boj-card:#2C2C2E; --boj-card-line:rgba(160,123,255,.22);
    --boj-sep:rgba(84,84,88,.55); --boj-label:#F5F5F7; --boj-secondary:#98989D;
    --boj-shadow:0 1px 2px rgba(0,0,0,.3),0 6px 20px rgba(0,0,0,.25);
    --boj-red:#FF453A; --boj-red-bg:rgba(255,69,58,.14); --boj-red-line:rgba(255,69,58,.35);
    --boj-green:#30D158; --boj-green-bg:rgba(48,209,88,.12); --boj-green-line:rgba(48,209,88,.35);
  }
  ${APPLE_FONT?`html:root{--ds-font-family-body:var(--boj-font)!important;--ds-font-family-heading:var(--boj-font)!important}
  body{font-family:var(--boj-font)!important;-webkit-font-smoothing:antialiased;-moz-osx-font-smoothing:grayscale}`:''}

  /* Header : degrade de l'equipe, icones et textes en blanc (via les tokens Atlassian) */
  ${S.top}{
    background:var(--boj-header)!important;border:none!important;
    box-shadow:0 1px 0 rgba(0,0,0,.08),0 4px 16px rgba(47,22,140,.25)!important;
    color:#fff!important;
    --ds-icon:#fff;--ds-icon-subtle:rgba(255,255,255,.92);--ds-text:#fff;--ds-text-subtle:rgba(255,255,255,.92);
    --ds-text-subtlest:rgba(255,255,255,.75);--ds-link:#fff;
    --ds-background-neutral-subtle-hovered:rgba(255,255,255,.16);--ds-background-neutral-subtle-pressed:rgba(255,255,255,.24);
    --ds-background-input:rgba(255,255,255,.16);--ds-background-input-hovered:rgba(255,255,255,.22);
    --ds-background-input-pressed:rgba(255,255,255,.95);--ds-border-input:rgba(255,255,255,.35);
  }
  /* Lisibilite des icones blanches sur la partie bleu clair du degrade */
  ${S.top} svg{filter:drop-shadow(0 1px 1.5px rgba(20,10,60,.35))}
  ${S.create} svg,${S.search}:focus-within svg{filter:none}
  ${S.search}{
    background:rgba(255,255,255,.16)!important;border:1px solid rgba(255,255,255,.35)!important;
    border-radius:var(--boj-pill)!important;box-shadow:none!important;transition:background .15s ease!important;
  }
  ${S.search}:hover{background:rgba(255,255,255,.24)!important}
  ${S.search} input{color:#fff!important}
  ${S.search} input::placeholder{color:rgba(255,255,255,.85)!important}
  ${S.search}:focus-within{background:#fff!important;--ds-icon:#505258;--ds-icon-subtle:#505258;--ds-text:#1D1D1F;--ds-text-subtlest:#6E6E73}
  ${S.search}:focus-within input{color:#1D1D1F!important}
  ${S.search}:focus-within input::placeholder{color:#6E6E73!important}
  ${S.create}{
    background:#fff!important;color:var(--boj-indigo)!important;border:none!important;
    display:inline-flex!important;align-items:center!important;justify-content:center!important;
    height:32px!important;padding:0 16px!important;line-height:1!important;box-sizing:border-box!important;
    border-radius:var(--boj-pill)!important;font-weight:600!important;
    box-shadow:0 2px 8px rgba(20,8,70,.25)!important;transition:filter .15s ease,transform .15s ease!important;
  }
  ${S.create} *{color:var(--boj-indigo)!important;--ds-icon:var(--boj-indigo);line-height:1!important;align-self:center!important;margin-top:0!important;margin-bottom:0!important}
  ${S.create}:hover{filter:brightness(.96)!important}
  ${S.create}:active{transform:scale(.97)!important}
  ${S.rovo}{
    background:rgba(255,255,255,.16)!important;border:1px solid rgba(255,255,255,.35)!important;
    border-radius:var(--boj-pill)!important;height:32px!important;box-sizing:border-box!important;overflow:hidden!important;
  }
  ${S.rovo} button,${S.rovo} [role="button"],${S.rovo} div,${S.rovo} span{background-color:transparent!important;box-shadow:none!important}
  ${S.rovo} button{height:100%!important;border:none!important;border-radius:inherit!important}
  ${S.rovo} span{color:#fff!important;font-weight:600!important;margin-top:0!important;margin-bottom:0!important}
  ${S.helpSpotlight},[data-boj="hidden"],${S.resizer},${S.devBlock},${S.azureBlock},${S.agentsBtn},${S.recentNav}{display:none!important}

  /* Menus ouverts depuis le header (changement d'application, Create...) : ils sont rendus dans le header
     et heritaient du texte blanc, illisible sur leur fond blanc. On leur rend les couleurs d'origine,
     memorisees sur la racine (une variable CSS est calculee la ou elle est declaree). */
  html:root{
    --boj-r-text:var(--ds-text);--boj-r-text-subtle:var(--ds-text-subtle);--boj-r-text-subtlest:var(--ds-text-subtlest);
    --boj-r-icon:var(--ds-icon);--boj-r-icon-subtle:var(--ds-icon-subtle);--boj-r-link:var(--ds-link);
    --boj-r-hovered:var(--ds-background-neutral-subtle-hovered);--boj-r-pressed:var(--ds-background-neutral-subtle-pressed);
    --boj-r-input:var(--ds-background-input);--boj-r-input-hovered:var(--ds-background-input-hovered);
    --boj-r-input-pressed:var(--ds-background-input-pressed);--boj-r-border-input:var(--ds-border-input);
  }
  ${S.top} ${S.topPopup}{
    color:var(--boj-r-text)!important;
    --ds-text:var(--boj-r-text);--ds-text-subtle:var(--boj-r-text-subtle);--ds-text-subtlest:var(--boj-r-text-subtlest);
    --ds-icon:var(--boj-r-icon);--ds-icon-subtle:var(--boj-r-icon-subtle);--ds-link:var(--boj-r-link);
    --ds-background-neutral-subtle-hovered:var(--boj-r-hovered);--ds-background-neutral-subtle-pressed:var(--boj-r-pressed);
    --ds-background-input:var(--boj-r-input);--ds-background-input-hovered:var(--boj-r-input-hovered);
    --ds-background-input-pressed:var(--boj-r-input-pressed);--ds-border-input:var(--boj-r-border-input);
  }
  ${S.top} ${S.topPopup} svg{filter:none}

  /* Sidebar (Jira et Confluence) */
  ${S.sidebar},${S.confSidebar}{
    background-color:var(--boj-bg)!important;border-right:1px solid var(--boj-sep)!important;height:100%!important;
  }
  ${S.sidebar} [aria-current="page"]{
    background-color:var(--boj-tint-strong)!important;color:var(--boj-violet)!important;border-radius:8px!important;
  }
  /* Confluence : les blocs internes de la sidebar reprennent le fond lavande, l'element actif passe en violet */
  ${S.confSidebar}{
    --ds-surface:var(--boj-bg);--ds-background-selected:var(--boj-tint-strong);--ds-background-selected-hovered:var(--boj-tint-strong);
    --ds-text-selected:var(--boj-violet);--ds-icon-selected:var(--boj-violet);--ds-border-selected:var(--boj-violet);
  }

  /* Zone centrale */
  /* Sauf sur les pages d'administration legacy (ex. issuelayout) : main n'y contient qu'un conteneur vide,
     le contenu est dans #page ; avec z-index:1, main passerait devant et bloquerait les clics. */
  ${S.main}:not(:has(> [data-vc="page-container-v2-main-wrapper"]:empty)){position:relative!important;z-index:1!important;top:0!important;height:100%!important}
  ${S.issue}{padding-top:0!important;margin-top:-32px!important}
  /* Fiche : une seule barre de defilement pour les deux colonnes (au lieu d'une par colonne) */
  ${S.layout}{overflow-y:auto!important;overflow-x:hidden!important}
  ${S.layout} > div:has(${S.left}),${S.layout} > div:has(${S.left}) > div{height:auto!important;min-height:100%}
  ${S.left},${S.right}{overflow:visible!important;height:auto!important;max-height:none!important}

  /* Colonne de droite : fond groupe facon iOS + cartes */
  ${S.right}{
    background-color:var(--boj-bg)!important;border-left:1px solid var(--boj-sep)!important;
    margin-left:12px!important;padding-left:20px!important;position:relative!important;top:0!important;
  }
  #jira-issue-header-actions{background-color:var(--boj-bg)!important}
  [data-boj="card"],${S.developmentPanel}{
    background-color:var(--boj-card)!important;border:1px solid var(--boj-card-line)!important;border-radius:var(--boj-radius)!important;
    box-shadow:var(--boj-shadow)!important;overflow:hidden!important;
  }
  [data-boj="card-head"]{border-width:0!important}
  [data-boj="card-head-inner"]{
    background:linear-gradient(180deg,var(--boj-tint),transparent)!important;border:none!important;
    border-bottom:1px solid var(--boj-sep)!important;border-radius:var(--boj-radius) var(--boj-radius) 0 0!important;
  }
  [data-boj="card-body"]{border:none!important}
  ${S.development}{background-color:var(--boj-card)!important}

  /* Champs critiques : Priority / Impact / Urgency */
  ${fieldAlerts}{
    background-color:var(--boj-red-bg)!important;border:1px solid var(--boj-red-line)!important;
    border-radius:var(--boj-radius-sm)!important;padding:10px 12px!important;margin-bottom:8px!important;box-shadow:none!important;
  }

  /* Carte client */
  ${S.customer}{
    background-color:var(--boj-green-bg)!important;border:1px solid var(--boj-green-line)!important;
    border-radius:var(--boj-radius)!important;box-shadow:none!important;overflow:hidden!important;
  }
  a.boj-tel{
    display:inline-block;padding:2px 10px;border-radius:var(--boj-pill);background:var(--boj-tint);
    color:var(--boj-violet)!important;font-weight:600;text-decoration:none!important;transition:background .15s ease;
  }
  a.boj-tel:hover{background:var(--boj-tint-strong)}
  `;
  if (typeof GM_addStyle === 'function') GM_addStyle(STYLE);
  else { const s=document.createElement('style'); s.textContent=STYLE; (document.head||document.documentElement).appendChild(s); }

  /* STEP 02 - Utilitaires et observateur DOM unique */
  const $ = (selector,root=document) => root.querySelector(selector);
  const $$ = (selector,root=document) => [...root.querySelectorAll(selector)];
  // Marqueur data-boj : React ne touche pas a cet attribut, la feuille CSS fait le reste.
  const tag = (el,value) => { if (el && el.dataset.boj!==value) el.dataset.boj=value; };
  const testIdSelector = id => `[data-testid="${CSS.escape(id)}"]`;
  let currentUrl=location.href,scheduled=false,phoneTimer;
  const expandedButtons=new WeakSet();
  function scheduleApply(){
    if(scheduled)return;
    scheduled=true;
    requestAnimationFrame(()=>{
      scheduled=false;
      if(location.href!==currentUrl){currentUrl=location.href;clearTimeout(phoneTimer);}
      custom_JSM();
    });
  }
  function onUrlChange(){
    for(const method of ['pushState','replaceState']){
      const original=history[method];
      history[method]=function(...args){const result=Reflect.apply(original,this,args);scheduleApply();return result;};
    }
    window.addEventListener('popstate',scheduleApply);
    window.addEventListener('hashchange',scheduleApply);
  }
  function custom_JSM(){custom_LeftBloc();custom_RightBloc();defaultCreateFields();}

  /* Creation : espace et team par defaut */
  const createDone=new WeakSet(),createSeen=new WeakMap();
  const sleep=ms=>new Promise(r=>setTimeout(r,ms));
  const escapeRe=s=>s.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');
  // Saisit le texte dans une liste react-select puis clique l'option voulue.
  // Une saisie faite pendant le chargement de la liste par defaut est ignoree, d'ou l'attente et les reessais.
  async function pickOption(input,text,wanted,optionSelector){
    input.focus();
    let option;
    for(let attempt=0;attempt<3&&!option;attempt++){
      await sleep(attempt?800:1500);
      if(!document.contains(input))return false;
      if(document.activeElement!==input)input.focus();
      input.select();document.execCommand('delete');
      document.execCommand('insertText',false,text);
      for(let i=0;i<16&&!option;i++){await sleep(250);option=$$(optionSelector).find(o=>wanted.test((o.textContent||'').trim()));}
    }
    if(option){option.click();return true;}
    input.select();document.execCommand('delete');
    return false;
  }
  async function defaultCreateFields(){
    if(!DEFAULT_SPACE&&!DEFAULT_TEAM)return;
    const modal=$(S.createModal);
    if(!modal||createDone.has(modal))return;
    const space=$(S.spaceInput,modal);
    if(!space)return;
    // Uniquement dans les 8 s suivant l'ouverture : ce que l'utilisateur change ensuite n'est jamais ecrase.
    if(!createSeen.has(modal))createSeen.set(modal,Date.now());
    if(Date.now()-createSeen.get(modal)>8000){createDone.add(modal);return;}
    createDone.add(modal);
    // 1. Espace. Jira recharge ensuite les champs du formulaire (la team est videe) : d'abord l'espace, puis la team.
    if(DEFAULT_SPACE){
      const spaceLabel=$(`label[for="${CSS.escape(space.id)}"]`,modal);
      const current=spaceLabel&&spaceLabel.parentElement?spaceLabel.parentElement.innerText:'';
      if(!new RegExp(escapeRe(DEFAULT_SPACE),'i').test(current)&&
         await pickOption(space,DEFAULT_SPACE,new RegExp('^'+escapeRe(DEFAULT_SPACE)+'\\s*\\(','i'),'[id^="react-select-"][id*="-option-"]'))await sleep(1500);
    }
    // 2. Team, seulement si ce champ existe dans l'espace et qu'il est vide
    if(DEFAULT_TEAM){
      let team=null;
      for(let i=0;i<24&&document.contains(modal)&&!team;i++){
        const label=$(S.teamLabel,modal),wrap=label&&label.parentElement;
        team=wrap&&$('[class*="placeholder"]',wrap)?$(S.teamInput,wrap):null;
        if(!team)await sleep(250);
      }
      if(team)await pickOption(team,DEFAULT_TEAM,new RegExp('^'+escapeRe(DEFAULT_TEAM)+'\\s*Team','i'),'[id^="react-select-team-option-"]');
    }
    await sleep(100);
    const summary=document.contains(modal)&&$(S.summary,modal);
    if(summary)summary.focus();
  }
  /* STEP 03 - Sidebar : masque le bloc Feedback */
  function custom_LeftBloc(){
    const sidebar=$(S.sidebar);
    if(!sidebar||$('[data-boj="hidden"]',sidebar))return;
    const feedback=$$('button',sidebar).find(b=>(b.textContent||'').trim().toLowerCase().includes('feedback'));
    if(feedback){const block=feedback.closest('div');if(block&&block!==sidebar)tag(block,'hidden');}
  }

  /* STEP 04 - Colonne de droite */
  // Champs d'apps (ex. Exalate) : conteneur generique sans identifiant propre, reconnu par son titre
  function hideFields(right){
    for(const field of $$(S.connectField,right)){
      const title=$('[data-component-selector="jira-issue-field-heading-field-heading-title"]',field);
      if(title&&HIDDEN_FIELDS.includes(title.textContent.trim()))tag(field,'hidden');
    }
  }
  function custom_RightBloc(){
    const right=$(S.right);
    if(!right)return;
    hideFields(right);
    for(const group of groups){const block=$(testIdSelector(group));if(block)tagCard(block);}
    const panel=$(S.developmentPanel);
    if(panel){const head=$('section',panel);if(head)tag(head,'card-head-inner');}
    tagApps(right);
    const customer=$(S.customer);
    if(customer){autoExpandCustomer(customer);linkPhoneNumbers(customer);}
  }
  function tagCard(block){
    const header=$('section',block);if(!header)return;
    tag(block,'card');tag(header,'card-head');
    tag($('div',header),'card-head-inner');
    tag($('section + div',block),'card-body');
  }
  function tagApps(right){
    if($('[data-boj="card"][data-boj-apps]',right))return;
    const labels=$$('button, [role="button"]',right).filter(el=>APP_NAMES.some(name=>(el.textContent||'').trim().startsWith(name)));
    if(!labels.length)return;
    let candidate=labels[0].parentElement;
    while(candidate&&candidate!==right){
      const text=candidate.textContent||'';
      if(APP_NAMES.filter(name=>text.includes(name)).length>=5)break;
      candidate=candidate.parentElement;
    }
    if(!candidate||candidate===right)return;
    // Ne pas decorer le parent de toutes les cartes ni le pied de colonne.
    const text=candidate.textContent||'',development=$(S.development),secondary=$(testIdSelector(groups[2]));
    if(/More fields|Steps to reproduce|Created \d|Updated \d|Configure/i.test(text)||
       (development&&candidate.contains(development))||(secondary&&candidate.contains(secondary)))return;
    tag(candidate,'card');candidate.dataset.bojApps='';
  }

  /* STEP 05 - Panneau client : depliage auto + telephones cliquables */
  function autoExpandCustomer(customer){
    if(!AUTO_EXPAND_CUSTOMER)return;
    const button=$('button[aria-expanded]',customer);
    if(!button||expandedButtons.has(button))return;
    if(button.getAttribute('aria-expanded')==='false'){
      expandedButtons.add(button);button.click();schedulePhoneLink();
    }
  }
  function schedulePhoneLink(){clearTimeout(phoneTimer);phoneTimer=setTimeout(()=>{const customer=$(S.customer);if(customer)linkPhoneNumbers(customer);},250);}
  function linkPhoneNumbers(customer){
    for(const wrapper of $$(S.phoneAttrs,customer))for(const dt of $$('dt',wrapper)){
      if(!/\b(t[eé]l[eé]phone|phone|mobile|telefon|handy)\b/i.test(dt.textContent||''))continue;
      const dd=dt.nextElementSibling;
      if(!dd||dd.tagName!=='DD'||$('a[href^="tel:"]',dd))continue;
      const target=$('div',dd)||dd;
      if($('a',target)||(target.children.length>0&&target!==dd&&$('button, input',target)))continue;
      const text=(target.textContent||'').trim(),normalized=text.replace(/[\s().-]/g,'');
      if(!/^\+?\d{6,15}$/.test(normalized))continue;
      const a=document.createElement('a');a.href=`tel:${normalized}`;a.textContent=text;a.className='boj-tel';target.replaceChildren(a);
    }
  }
  document.addEventListener('click',event=>{
    if(event.target instanceof Element&&event.target.closest(`${S.customer} button`))schedulePhoneLink();
  },true);
  onUrlChange();
  const start=()=>{if(!document.body)return;const observer=new MutationObserver(scheduleApply);observer.observe(document.body,{childList:true,subtree:true});scheduleApply();};
  if(document.body)start();else document.addEventListener('DOMContentLoaded',start,{once:true});
})();
