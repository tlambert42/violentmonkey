// ==UserScript==
// @name         Jira Pharma Enhancer DARK - Back-Office Journey
// @namespace    Violentmonkey Scripts
// @match        https://galenica.atlassian.net/*
// @grant        GM_addStyle
// @version      2.7.0
// @updateURL    https://raw.githubusercontent.com/tlambert42/violentmonkey/main/back-office_journey_dark_jsm.js
// @downloadURL  https://raw.githubusercontent.com/tlambert42/violentmonkey/main/back-office_journey_dark_jsm.js
// @description  Theme sombre "METAL" Back-Office Journey pour Jira Cloud/JSM : noir profond, argent brosse, lueurs violet / bleu electrique
// @run-at       document-idle
// ==/UserScript==
(function () {
  'use strict';
  /* STEP 00 - Configuration */
  const AUTO_EXPAND_CUSTOMER = true;
  const DEFAULT_SPACE = 'Back-Office Journey'; // espace preselectionne a la creation ('' pour desactiver)
  const DEFAULT_TEAM = 'Back-office Journey'; // team preselectionnee a la creation ('' pour desactiver)
  const APPLE_FONT = true; // police systeme facon Apple (SF Pro sur Mac, Segoe UI Variable sur Windows)
  // Palette METAL, contrastes texte >= WCAG AA sur les fonds utilises.
  const C = Object.freeze({
    page:'#0E0D13', panel:'#15141C', card:'#1D1C26', cardTop:'#25242F', raised:'#2A2935',
    line:'rgba(205,210,222,.16)', lineStrong:'rgba(205,210,222,.28)',
    text:'#ECEDF2', muted:'#A9ADBA', silver:'#C9CDD6',
    violet:'#A66BFF', violetDeep:'#6A2FE8', blue:'#3FA9FF', link:'#7CC4FF',
    ember:'#FF5A3C', green:'#34D17A'
  });
  const S = Object.freeze({
    // :is() regroupe Jira et Confluence (grid-topNav, #side-navigation) tout en restant combinable (ex. `${S.top} svg`)
    top:':is([data-testid="page-layout.top-nav"],[data-testid="grid-topNav"])',
    sidebar:':is([data-testid="page-layout.sidebar"],nav#side-navigation)',
    main:'[data-testid="page-layout.main"]', issue:'[data-vc="issue-app-container"]',
    layout:'[data-testid="issue.views.issue-details.issue-layout.issue-layout"]',
    left:'[data-testid="issue.views.issue-details.issue-layout.container-left"]',
    right:'[data-testid="issue.views.issue-details.issue-layout.container-right"]',
    rightColumn:'[data-testid="issue.views.issue-details.issue-layout.right-most-column"]',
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
    status:'button[data-testid="issue-field-status.ui.status-view.status-button.status-button"]',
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

  /* STEP 01 - Feuille de style unique
     Les tokens Atlassian sont redefinis sur toute la page, pour que menus, modales,
     champs et textes secondaires suivent le theme. */
  const tokens = `
    --ds-surface:${C.page};--ds-surface-overlay:${C.raised};--ds-surface-raised:${C.card};
    --ds-surface-sunken:${C.page};--ds-surface-hovered:${C.raised};--ds-surface-pressed:${C.raised};
    --ds-background-neutral:rgba(205,210,222,.10);--ds-background-neutral-subtle:transparent;
    --ds-background-neutral-subtle-hovered:rgba(205,210,222,.10);--ds-background-neutral-subtle-pressed:rgba(205,210,222,.16);
    --ds-background-neutral-hovered:rgba(205,210,222,.16);--ds-background-input:${C.card};--ds-background-input-hovered:${C.raised};
    --ds-background-input-pressed:${C.card};--ds-background-input-focused:${C.card};
    --ds-background-selected:rgba(166,107,255,.18);--ds-background-brand-subtle:rgba(166,107,255,.18);
    --ds-text:${C.text};--ds-text-subtle:${C.muted};--ds-text-subtlest:${C.muted};--ds-text-disabled:#6E7280;
    --ds-text-inverse:${C.page};--ds-link:${C.link};--ds-link-pressed:${C.blue};
    --ds-icon:${C.silver};--ds-icon-subtle:${C.muted};
    --ds-border:${C.line};--ds-border-input:${C.lineStrong};--ds-border-subtle:${C.line};
    --ds-background-default:${C.page};--project-elevation-surface:${C.page};color-scheme:dark;
    --ds-background-information:rgba(63,169,255,.18);--ds-background-information-hovered:rgba(63,169,255,.26);
    --ds-background-success:rgba(52,209,122,.18);--ds-background-success-hovered:rgba(52,209,122,.26);
    --ds-background-warning:rgba(255,184,0,.18);--ds-background-danger:rgba(255,90,60,.18);
    --ds-background-discovery:rgba(166,107,255,.20);
    --ds-background-accent-gray-subtlest:rgba(205,210,222,.12);--ds-background-accent-gray-subtler:rgba(205,210,222,.16);
    --ds-background-accent-gray-subtle:rgba(205,210,222,.22);
    --ds-background-accent-blue-subtlest:rgba(63,169,255,.14);--ds-background-accent-blue-subtler:rgba(63,169,255,.22);
    --ds-background-accent-purple-subtlest:rgba(166,107,255,.14);--ds-background-accent-purple-subtler:rgba(166,107,255,.22);
    --ds-text-information:#7CC4FF;--ds-text-success:#5BE39A;--ds-text-warning:#FFC94D;--ds-text-danger:#FF8A70;--ds-text-discovery:#C29BFF;`;
  const fieldAlerts = [S.priority,S.impact,S.urgency].join(',');
  const metalCard = `background:linear-gradient(180deg,${C.cardTop} 0%,${C.card} 64px)!important;border:1px solid ${C.line}!important;
    border-radius:14px!important;box-shadow:inset 0 1px 0 rgba(255,255,255,.07),0 10px 28px rgba(0,0,0,.55)!important;overflow:hidden!important;color:${C.text}!important;`;
  const STYLE = `
  ${APPLE_FONT?`html:root{--ds-font-family-body:-apple-system,BlinkMacSystemFont,"SF Pro Text","Inter","Segoe UI Variable Text","Segoe UI",system-ui,sans-serif!important;
    --ds-font-family-heading:-apple-system,BlinkMacSystemFont,"SF Pro Display","Inter","Segoe UI Variable Display","Segoe UI",system-ui,sans-serif!important}
  body{-webkit-font-smoothing:antialiased;-moz-osx-font-smoothing:grayscale}`:''}
  /* Tokens appliques a toute la page : modales (Create), menus deroulants et popups suivent le theme */
  html:root{${tokens.replace(/;/g,'!important;')}}
  html,body,#jira-frontend,[data-vc="page-container-v2-main-wrapper"]{background-color:${C.page}!important}

  /* Modales (creation d'US, etc.) */
  [role="dialog"],[data-testid="issue-create.ui.modal.modal-wrapper.modal"]{
    background:${C.raised}!important;color:${C.text}!important;border:1px solid ${C.lineStrong}!important;
    box-shadow:0 0 0 1px rgba(166,107,255,.18),0 24px 60px rgba(0,0,0,.7)!important;
  }
  [role="dialog"] label,[role="dialog"] h1,[role="dialog"] h2,[role="dialog"] p{color:${C.text}!important}
  [role="dialog"] input,[role="dialog"] textarea{color:${C.text}!important}
  [role="dialog"] [contenteditable="true"]{color:${C.text}!important;background:${C.card}!important}

  /* Applications Forge (ex. Test Coverage) : iframe d'un autre domaine, le CSS n'y entre pas.
     Inversion des couleurs pour l'assombrir en conservant les teintes. */
  [data-testid="issue-view-ecosystem.forge.issue-panel"] iframe{filter:invert(.9) hue-rotate(180deg)!important;border-radius:10px}

  /* Panneaux des descriptions (Info, Warning, Error...) : fonds pastel codes en dur par Jira, assombris par type */
  .ak-editor-panel[data-panel-type]{color:${C.text}!important}
  .ak-editor-panel[data-panel-type="info"]{background-color:rgba(63,169,255,.16)!important}
  .ak-editor-panel[data-panel-type="note"]{background-color:rgba(166,107,255,.18)!important}
  .ak-editor-panel[data-panel-type="success"],.ak-editor-panel[data-panel-type="tip"]{background-color:rgba(52,209,122,.15)!important}
  .ak-editor-panel[data-panel-type="warning"]{background-color:rgba(255,184,0,.16)!important}
  .ak-editor-panel[data-panel-type="error"]{background-color:rgba(255,90,60,.16)!important}

  /* Pastilles de statut (menu de transition...) : fond pastel conserve, texte fonce.
     Suffixe = categorie Jira : .2 A faire (fond neutre, texte clair conserve), .4 En cours, .3 Termine. */
  html [data-testid^="issue.fields.status.common.ui.status-lozenge"]:not([data-testid$=".2"]) span{color:#14131A!important}

  /* Header : metal noir, halo violet a gauche / bleu a droite, filet lumineux */
  ${S.top}{
    background:
      linear-gradient(90deg,transparent,${C.violet} 20%,${C.violetDeep} 45%,${C.blue} 80%,transparent) bottom/100% 2px no-repeat,
      radial-gradient(60% 260% at 0% 0%,rgba(166,107,255,.30),transparent 70%),
      radial-gradient(60% 260% at 100% 0%,rgba(63,169,255,.26),transparent 70%),
      linear-gradient(180deg,#1A1922,#0E0D13)!important;
    border:none!important;
    box-shadow:0 2px 14px rgba(166,107,255,.22),0 6px 22px rgba(0,0,0,.6)!important;
  }
  ${S.search}{
    background:rgba(205,210,222,.07)!important;border:1px solid ${C.lineStrong}!important;
    border-radius:980px!important;box-shadow:inset 0 1px 0 rgba(255,255,255,.05)!important;
  }
  ${S.search}:focus-within{border-color:${C.violet}!important;box-shadow:0 0 0 3px rgba(166,107,255,.25)!important}
  ${S.search} input{color:${C.text}!important}
  ${S.search} input::placeholder{color:${C.muted}!important}
  ${S.create}{
    background:linear-gradient(100deg,#6A2FE8 0%,#7B3FF2 18%,#4F6AF0 55%,#22C8EA 100%)!important;color:#fff!important;
    border:1px solid rgba(255,255,255,.22)!important;border-radius:980px!important;
    display:inline-flex!important;align-items:center!important;justify-content:center!important;
    height:32px!important;padding:0 16px!important;line-height:1!important;box-sizing:border-box!important;font-weight:700!important;
    box-shadow:inset 0 1px 0 rgba(255,255,255,.25),0 0 14px rgba(166,107,255,.45),0 2px 6px rgba(0,0,0,.6)!important;
    transition:box-shadow .2s ease,transform .15s ease!important;
  }
  ${S.create} *{color:#fff!important;--ds-icon:#fff;line-height:1!important;align-self:center!important;margin-top:0!important;margin-bottom:0!important}
  ${S.create}:hover{box-shadow:inset 0 1px 0 rgba(255,255,255,.25),0 0 20px rgba(63,169,255,.6),0 2px 6px rgba(0,0,0,.6)!important}
  ${S.create}:active{transform:scale(.97)!important}
  ${S.rovo}{
    background:rgba(205,210,222,.06)!important;border:1px solid ${C.lineStrong}!important;
    border-radius:980px!important;height:32px!important;box-sizing:border-box!important;overflow:hidden!important;
  }
  ${S.rovo} button,${S.rovo} [role="button"],${S.rovo} div,${S.rovo} span{background-color:transparent!important;box-shadow:none!important}
  ${S.rovo} button{height:100%!important;border:none!important;border-radius:inherit!important}
  ${S.rovo} span{color:${C.silver}!important;font-weight:600!important;margin-top:0!important;margin-bottom:0!important}
  ${S.helpSpotlight},[data-boj="hidden"],${S.resizer},${S.devBlock},${S.azureBlock},${S.agentsBtn},${S.recentNav}{display:none!important}

  /* Sidebar et colonne de droite : acier sombre, nettement distinct du centre */
  ${S.sidebar}{background:${C.panel}!important;border-right:1px solid ${C.line}!important;color:${C.text}!important;height:100%!important}
  ${S.sidebar} a,${S.sidebar} button,${S.sidebar} span{color:${C.text}!important}
  ${S.sidebar} [aria-current="page"]{
    background:linear-gradient(90deg,rgba(166,107,255,.28),rgba(63,169,255,.10))!important;
    box-shadow:inset 2px 0 0 ${C.violet}!important;border-radius:8px!important;
  }
  ${S.sidebar} [aria-current="page"] *{color:#fff!important}

  /* Zone centrale */
  ${S.main},${S.issue},${S.issue} > div{background-color:${C.page}!important;color:${C.text}!important}
  /* Sauf sur les pages d'administration legacy (ex. issuelayout) : main n'y contient qu'un conteneur vide,
     le contenu est dans #page ; avec z-index:1, main passerait devant et bloquerait les clics. */
  ${S.main}:not(:has(> [data-vc="page-container-v2-main-wrapper"]:empty)){position:relative!important;z-index:1!important;top:0!important;height:100%!important}
  ${S.issue}{padding-top:0!important;margin-top:-32px!important}
  /* Fiche : une seule barre de defilement pour les deux colonnes (au lieu d'une par colonne) */
  ${S.layout}{overflow-y:auto!important;overflow-x:hidden!important}
  ${S.layout} > div:has(${S.left}),${S.layout} > div:has(${S.left}) > div{height:auto!important;min-height:100%}
  ${S.left},${S.right}{overflow:visible!important;height:auto!important;max-height:none!important}
  ${S.issue} [data-testid="issue.views.issue-details.issue-layout.container-left"],
  ${S.issue} [data-testid="issue.views.issue-details.issue-layout.container-middle"],
  ${S.issue} [data-testid="issue.views.issue-details.issue-layout.container-center"]{background-color:${C.page}!important;color:${C.text}!important}
  ${S.issue} h1,${S.issue} h2,${S.issue} h3,${S.issue} h4,${S.issue} h5,${S.issue} p,
  ${S.issue} dt,${S.issue} dd,${S.issue} label,
  ${S.issue} [data-testid="issue.views.issue-base.foundation.summary.heading"]{color:${C.text}!important}
  ${S.issue} [data-testid="issue.views.issue-base.foundation.summary.heading"]{
    background:linear-gradient(180deg,#FFFFFF 0%,${C.silver} 100%);-webkit-background-clip:text;background-clip:text;-webkit-text-fill-color:transparent;
  }
  ${S.issue} a:not([role="button"]){color:${C.link}!important}
  ${S.issue} input,${S.issue} textarea,${S.issue} select,
  ${S.right} input,${S.right} textarea,${S.right} select{background-color:${C.card}!important;color:${C.text}!important;border-color:${C.lineStrong}!important}
  ${S.issue} input::placeholder,${S.issue} textarea::placeholder,${S.right} input::placeholder{color:${C.muted}!important;opacity:1}
  ${S.issue} [contenteditable="true"]{color:${C.text}!important}
  ${S.issue} [data-testid="issue-field-heading-styled-field-heading.components"]{color:${C.muted}!important}

  /* Colonne de droite et cartes en metal brosse */
  ${S.right},${S.rightColumn}{background-color:${C.panel}!important;color:${C.text}!important}
  ${S.right}{border-left:1px solid ${C.line}!important;margin-left:12px!important;padding-left:20px!important;position:relative!important;top:0!important}
  ${S.right} button,${S.right} label,${S.right} span{color:${C.text}!important}
  ${S.right} a{color:${C.link}!important}
  /* Le bouton de statut garde sa couleur pastel Jira (code de categorie) : texte fonce pour rester lisible */
  ${S.right} ${S.status},${S.right} ${S.status} span,${S.right} ${S.status} *{color:#14131A!important;--ds-icon:#14131A}
  #jira-issue-header-actions{background-color:${C.panel}!important;color:${C.text}!important}
  [data-boj="card"],${S.developmentPanel}{${metalCard}}
  [data-boj="card-head"]{border-width:0!important}
  [data-boj="card-head-inner"]{
    background:linear-gradient(90deg,rgba(166,107,255,.20),rgba(63,169,255,.08) 70%,transparent)!important;border:none!important;
    border-bottom:1px solid ${C.line}!important;border-radius:14px 14px 0 0!important;
  }
  [data-boj="card-body"]{background:transparent!important;border:none!important}
  ${S.development}{background-color:transparent!important;color:${C.text}!important}

  /* Champs critiques : braise rouge */
  ${fieldAlerts}{
    background:linear-gradient(180deg,rgba(255,90,60,.16),rgba(255,90,60,.08))!important;color:${C.text}!important;
    border:1px solid rgba(255,90,60,.45)!important;border-radius:10px!important;padding:10px 12px!important;margin-bottom:8px!important;
    box-shadow:0 0 12px rgba(255,90,60,.15)!important;
  }
  /* Carte client */
  ${S.customer}{
    background:rgba(52,209,122,.09)!important;color:${C.text}!important;border:1px solid rgba(52,209,122,.38)!important;
    border-radius:14px!important;box-shadow:none!important;overflow:hidden!important;
  }
  a.boj-tel{
    display:inline-block;padding:2px 10px;border-radius:980px;background:rgba(124,196,255,.12);
    border:1px solid rgba(124,196,255,.35);color:${C.link}!important;font-weight:600;text-decoration:none!important;
  }
  a.boj-tel:hover{background:rgba(124,196,255,.22)}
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
      custom_LeftBloc();custom_RightBloc();defaultCreateFields();
    });
  }

  /* STEP 06 - Creation : espace et team par defaut */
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
  for(const method of ['pushState','replaceState']){
    const original=history[method];
    history[method]=function(...args){const result=Reflect.apply(original,this,args);scheduleApply();return result;};
  }
  window.addEventListener('popstate',scheduleApply);
  window.addEventListener('hashchange',scheduleApply);
  const start=()=>{if(!document.body)return;new MutationObserver(scheduleApply).observe(document.body,{childList:true,subtree:true});scheduleApply();};
  if(document.body)start();else document.addEventListener('DOMContentLoaded',start,{once:true});
})();
