// ==UserScript==
// @name         Jira Pharma Enhancer DARK - Back-Office Journey
// @namespace    Violentmonkey Scripts
// @match        https://galenica.atlassian.net/*
// @grant        GM_addStyle
// @version      1.0.1
// @updateURL    https://raw.githubusercontent.com/tlambert42/violentmonkey/main/back-office_journey_dark_jsm.js
// @downloadURL  https://raw.githubusercontent.com/tlambert42/violentmonkey/main/back-office_journey_dark_jsm.js
// @description  Theme sombre lisible Jira Cloud/JSM, corrige pour la mise en page INC-52628
// @run-at       document-idle
// ==/UserScript==
(function () {
  'use strict';
  // Palette WCAG-friendly. Le theme ne modifie pas les donnees Jira.
  const C = Object.freeze({
    page:'#111827', panel:'#1F2937', card:'#263449', header:'#344763',
    border:'#536A8A', text:'#F3F6FC', muted:'#CBD5E1', link:'#93C5FD',
    accent:'#4469B1', red:'#512C39', green:'#173F38', white:'#FFFFFF'
  });
  const S = Object.freeze({
    top:'[data-testid="page-layout.top-nav"]',
    sidebar:'[data-testid="page-layout.sidebar"]',
    main:'[data-testid="page-layout.main"]',
    issue:'[data-vc="issue-app-container"]',
    right:'[data-testid="issue.views.issue-details.issue-layout.container-right"]',
    rightColumn:'[data-testid="issue.views.issue-details.issue-layout.right-most-column"]',
    customer:'[data-testid="issue-field-cmdb-object-lazy.ui.card.cmdb-object-card"]',
    development:'[data-vc="development-context-panel-body"]',
    priority:'[data-testid="issue.issue-view-layout.issue-view-priority-field.priority"]',
    impact:'[data-testid="issue.issue-view-layout.issue-view-single-select-field.customfield_10504"]',
    urgency:'[data-testid="issue.issue-view-layout.issue-view-single-select-field.customfield_10505"]',
    phoneAttrs:'[data-testid="servicedesk-insight-attribute-list.ui.attribute-wrapper"]'
  });
  const groups = [
    'issue-view-layout-templates-views.ui.context.visible-hidden.ui.context-group.container.sla-group',
    'issue-view-layout-templates-views.ui.context.visible-hidden.ui.context-group.container.details-group',
    'issue-view-layout-templates-views.ui.context.visible-hidden.ui.context-group.container.secondary-context-items'
  ];
  const $ = (s,root=document)=>root.querySelector(s);
  const $$ = (s,root=document)=>[...root.querySelectorAll(s)];
  const tid = id=>`[data-testid="${CSS.escape(id)}"]`;
  const css=(el,props)=>{
    if(!el)return;
    for(const [k,v] of Object.entries(props)){
      if(el.style.getPropertyValue(k)!==v || el.style.getPropertyPriority(k)!=='important')
        el.style.setProperty(k,v,'important');
    }
  };
  // Les tokens Atlassian permettent aux composants dynamiques de conserver
  // des couleurs coherentes, y compris les champs, menus et textes secondaires.
  // Ils sont scopes aux zones Jira personnalisees, pas a tout le navigateur.
  const tokens=`
    --ds-surface:${C.page};--ds-surface-overlay:${C.card};
    --ds-surface-raised:${C.card};--ds-surface-sunken:${C.page};
    --ds-surface-input:${C.card};--ds-surface-hovered:${C.header};
    --ds-surface-pressed:${C.header};--ds-background-neutral:${C.panel};
    --ds-background-neutral-subtle:${C.panel};
    --ds-background-input:${C.card};--ds-background-selected:${C.header};
    --ds-background-brand-subtle:${C.header};
    --ds-text:${C.text};--ds-text-subtle:${C.muted};
    --ds-text-subtlest:${C.muted};--ds-text-disabled:${C.muted};
    --ds-text-inverse:${C.page};--ds-link:${C.link};
    --ds-icon:${C.muted};--ds-icon-subtle:${C.muted};
    --ds-border:${C.border};--ds-border-input:${C.border};
    --ds-border-subtle:${C.border};--ds-background-default:${C.page};
    color-scheme:dark;
  `;
  // Styles scopes : pas de "div { background:... }" qui detruirait le layout.
  const stylesheet=`
    ${S.top}, ${S.sidebar}, ${S.main}, ${S.issue}, ${S.right}, ${S.rightColumn} {${tokens}}
    ${S.main}, ${S.issue}, ${S.issue} > div {background-color:${C.page} !important;color:${C.text} !important;}
    ${S.issue} [data-testid="issue.views.issue-details.issue-layout.container-left"],
    ${S.issue} [data-testid="issue.views.issue-details.issue-layout.container-middle"],
    ${S.issue} [data-testid="issue.views.issue-details.issue-layout.container-center"] {
      background-color:${C.page} !important;color:${C.text} !important;
    }
    ${S.issue} h1, ${S.issue} h2, ${S.issue} h3,
    ${S.issue} h4, ${S.issue} h5, ${S.issue} p,
    ${S.issue} dt, ${S.issue} dd, ${S.issue} label,
    ${S.issue} [data-testid="issue.views.issue-base.foundation.summary.heading"] {
      color:${C.text} !important;
    }
    ${S.issue} a:not([role="button"]) {color:${C.link} !important;}
    ${S.issue} input, ${S.issue} textarea, ${S.issue} select,
    ${S.right} input, ${S.right} textarea, ${S.right} select {
      background-color:${C.card} !important;color:${C.text} !important;
      border-color:${C.border} !important;
    }
    ${S.issue} input::placeholder, ${S.issue} textarea::placeholder,
    ${S.right} input::placeholder {color:${C.muted} !important;opacity:1;}
    ${S.issue} [contenteditable="true"] {color:${C.text} !important;}
    ${S.sidebar} a, ${S.sidebar} button, ${S.sidebar} span,
    ${S.right} button, ${S.right} label, ${S.right} span {
      color:${C.text} !important;
    }
    ${S.sidebar} a:hover, ${S.right} a {color:${C.link} !important;}
    ${S.issue} [data-testid="issue-field-heading-styled-field-heading.components"] {color:${C.muted} !important;}
    ${S.top} [data-testid="atlassian-navigation--create-button"],
    ${S.top} [data-testid="atlassian-navigation.ui.conversation-assistant.app-navigation-ai-mate"] {
      color:${C.white} !important;
    }
  `;
  if(typeof GM_addStyle==='function') GM_addStyle(stylesheet);
  else {const style=document.createElement('style');style.textContent=stylesheet;document.head.appendChild(style);}
  let scheduled=false,phoneTimer;
  const expanded=new WeakSet();
  function schedule(){
    if(scheduled)return;
    scheduled=true;
    requestAnimationFrame(()=>{scheduled=false;apply();});
  }
  function apply(){
    css($(S.top),{'background-color':C.header,'border-bottom':`1px solid ${C.border}`});
    css($(S.sidebar),{'background-color':C.panel,'border-right':`1px solid ${C.border}`,color:C.text});
    css($(S.main),{'background-color':C.page,color:C.text,position:'relative',top:'0px'});
    css($(S.issue),{'background-color':C.page,color:C.text,'padding-top':'0px','margin-top':'-32px'});
    css($(S.right),{'background-color':C.panel,color:C.text,'border-left':`1px solid ${C.border}`,'margin-left':'12px','padding-left':'23px'});
    css($(S.rightColumn),{'background-color':C.panel,color:C.text});
    css($('#jira-issue-header-actions'),{'background-color':C.panel,color:C.text});
    css($('[data-testid="flex-resizer.ui.handle.resizer"]'),{display:'none'});
    const create=$('[data-testid="atlassian-navigation--create-button"]');
    css(create,{'background-color':C.accent,color:C.white,border:`2px solid ${C.white}`,'border-radius':'5px'});
    const rovo=$('[data-testid="atlassian-navigation.ui.conversation-assistant.app-navigation-ai-mate"]');
    css(rovo,{'background-color':C.accent,color:C.white,border:`2px solid ${C.white}`,'border-radius':'5px',height:'32px','box-sizing':'border-box',padding:'0px',overflow:'hidden'});
    if(rovo){
      $$('button, [role="button"], div, span',rovo).forEach(el=>css(el,{'background-color':'transparent','box-shadow':'none'}));
      $$('button',rovo).forEach(el=>css(el,{height:'100%','box-sizing':'border-box',border:'none'}));
      $$('span',rovo).forEach(el=>css(el,{color:C.white}));
    }
    css($('[data-test-id="ak-spotlight-target-help-spotlight"]'),{display:'none'});
    const sidebar=$(S.sidebar);
    if(sidebar){const feedback=$$('button',sidebar).find(el=>(el.textContent||'').toLowerCase().includes('feedback'));
      if(feedback){const block=feedback.closest('div');if(block&&block!==sidebar)css(block,{display:'none'});}}
    for(const group of groups){const block=$(tid(group));if(block)styleCard(block);}
    const development=$(S.development);
    if(development){
      const panel=development.closest('[data-testid="issue-view-layout-templates-views.ui.context.visible-hidden.ui.context-group.development-context-panel"]');
      css(panel||development,{'background-color':C.card,color:C.text,border:`1px solid ${C.border}`,'border-radius':'5px'});
      css(development,{'background-color':C.card,color:C.text});
    }
    // Les applications conservent leur conteneur natif : ne pas encadrer la colonne entiere.
    for(const selector of [S.priority,S.impact,S.urgency])css($(selector),{'background-color':C.red,color:C.text,'border-radius':'5px',padding:'12px'});
    css($(S.impact),{'margin-bottom':'10px'});
    const customer=$(S.customer);
    css(customer,{'background-color':C.green,color:C.text,'border-radius':'5px'});
    if(customer){autoExpand(customer);linkPhones(customer);}
  }
  function styleCard(block){
    css(block,{'background-color':C.card,color:C.text,border:`1px solid ${C.border}`,'border-bottom-width':'2px','border-radius':'5px',overflow:'hidden'});
    const heading=$('section',block),inner=heading&&$('div',heading);
    css(heading,{'border-width':'0px'});
    css(inner,{'background-color':C.header,color:C.text,'border-top-left-radius':'5px','border-top-right-radius':'5px'});
    css($('section + div',block),{'background-color':C.card,color:C.text,border:'none'});
  }
  function autoExpand(customer){
    const button=$('button[aria-expanded]',customer);
    if(button&&!expanded.has(button)&&button.getAttribute('aria-expanded')==='false'){
      expanded.add(button);button.click();schedulePhone();
    }
  }
  function schedulePhone(){clearTimeout(phoneTimer);phoneTimer=setTimeout(()=>{const customer=$(S.customer);if(customer)linkPhones(customer);},250);}
  function linkPhones(customer){
    for(const wrapper of $$(S.phoneAttrs,customer))for(const dt of $$('dt',wrapper)){
      if(!/\b(t[eé]l[eé]phone|phone|mobile|telefon|handy)\b/i.test(dt.textContent||''))continue;
      const dd=dt.nextElementSibling;
      if(!dd||dd.tagName!=='DD'||$('a[href^="tel:"]',dd))continue;
      const target=$('div',dd)||dd;
      if($('a',target)||$('button, input',target))continue;
      const text=(target.textContent||'').trim(),normalized=text.replace(/[\s().-]/g,'');
      if(!/^\+?\d{6,15}$/.test(normalized))continue;
      const a=document.createElement('a');a.href=`tel:${normalized}`;a.textContent=text;
      a.style.color=C.link;a.style.textDecoration='none';target.replaceChildren(a);
    }
  }
  document.addEventListener('click',event=>{
    if(event.target instanceof Element&&event.target.closest(`${S.customer} button`))schedulePhone();
  },true);
  for(const method of ['pushState','replaceState']){
    const original=history[method];
    history[method]=function(...args){const result=Reflect.apply(original,this,args);schedule();return result;};
  }
  window.addEventListener('popstate',schedule);
  window.addEventListener('hashchange',schedule);
  function start(){if(!document.body)return;new MutationObserver(schedule).observe(document.body,{childList:true,subtree:true});schedule();}
  if(document.body)start();else document.addEventListener('DOMContentLoaded',start,{once:true});
})();
