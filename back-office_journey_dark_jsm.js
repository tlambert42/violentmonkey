// ==UserScript==
// @name         Jira Pharma Enhancer Dark for Back-Office Journey Team
// @namespace    Violentmonkey Scripts
// @match        https://galenica.atlassian.net/*
// @grant        GM_addStyle
// @version      1.0.0
// @updateURL    https://raw.githubusercontent.com/tlambert42/violentmonkey/main/back-office_journey_dark_jsm.js
// @downloadURL  https://raw.githubusercontent.com/tlambert42/violentmonkey/main/back-office_journey_dark_jsm.js
// @description  Ameliorations visuelles Jira JSM, navigation SPA et panneau client
// @run-at       document-idle
// ==/UserScript==
(function () {
  'use strict';
  // Variante alternative : desactiver la version claire dans Violentmonkey.
  /* STEP 00 - Couleurs et configuration */
  const C = Object.freeze({blueLight:'#1C2535',blueMiddle:'#354760',blueNormal:'#628DE1',blueDark:'#354A85',blueLink:'#A9C7FF',greenLight:'#193A31',greenDark:'#65CDA6',redLight:'#4A2732',redDark:'#F0A0AE',white:'#222C3C',greyDark:'#111827',text:'#E7EDF8',muted:'#B5C3D8'});
  const AUTO_EXPAND_CUSTOMER = true;
  const S = Object.freeze({
    top:'[data-testid="page-layout.top-nav"]', sidebar:'[data-testid="page-layout.sidebar"]',
    main:'[data-testid="page-layout.main"]', issue:'[data-vc="issue-app-container"]',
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
  /* STEP 01 - Utilitaires et observateur DOM unique */
  const $ = (selector,root=document) => root.querySelector(selector);
  const $$ = (selector,root=document) => [...root.querySelectorAll(selector)];
  const css = (el,properties) => {
    if (!el) return;
    for (const [property,value] of Object.entries(properties)) {
      if (el.style.getPropertyValue(property)!==value || el.style.getPropertyPriority(property)!=='important')
        el.style.setProperty(property,value,'important');
    }
  };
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
  function custom_JSM(){custom_Header();custom_LeftBloc();custom_MiddleBloc();custom_RightBloc();}
  /* STEP 02 - Header */
  function custom_Header(){
    css($(S.top),{color:C.text,'background-color':C.blueMiddle,'border-top':`1px solid ${C.blueNormal}`,'border-bottom':`1px solid ${C.blueNormal}`,'box-shadow':`0px 1px 4px ${C.greyDark}`});
    const common={'background-color':C.blueDark,color:C.text,border:`2px solid ${C.text}`,'border-radius':'5px'};
    css($('[data-testid="atlassian-navigation--create-button"]'),{...common,'padding-top':'4px','padding-bottom':'4px'});
    const rovo=$('[data-testid="atlassian-navigation.ui.conversation-assistant.app-navigation-ai-mate"]');
    css(rovo,{...common,height:'32px','box-sizing':'border-box',padding:'0px',overflow:'hidden'});
    if(rovo){
      $$('button, [role="button"], div, span',rovo).forEach(el=>css(el,{'background-color':'transparent','box-shadow':'none'}));
      $$('button',rovo).forEach(button=>css(button,{height:'100%','box-sizing':'border-box',border:'none','border-radius':'inherit'}));
      $$('span',rovo).forEach(span=>css(span,{color:C.text,'margin-top':'0px','margin-bottom':'0px'}));
    }
    css($('[data-test-id="ak-spotlight-target-help-spotlight"]'),{display:'none'});
  }
  /* STEP 03 - Sidebar */
  function custom_LeftBloc(){
    const sidebar=$(S.sidebar)||$('[data-test-id="page-layout.sidebar"]');
    if(!sidebar)return;
    css(sidebar,{color:C.text,'background-color':C.blueLight,'border-right':`1px solid ${C.blueNormal}`,height:'100%'});
    const feedback=$$('button',sidebar).find(b=>(b.textContent||'').trim().toLowerCase().includes('feedback'));
    if(feedback){const block=feedback.closest('div');if(block&&block!==sidebar)css(block,{display:'none'});}
  }
  /* STEP 04 - Zone centrale */
  function custom_MiddleBloc(){
    css($(S.main),{'background-color':C.blueLight,color:C.text,position:'relative','z-index':'1',top:'0px',height:'100%'});
    css($(S.issue),{'background-color':C.blueLight,color:C.text,'padding-top':'0px','margin-top':'-32px'});
  }
  /* STEP 05 - Colonne de droite */
  function custom_RightBloc(){
    const right=$(S.right),column=$(S.rightColumn);
    if(!right&&!column)return;
    css($('[data-testid="flex-resizer.ui.handle.resizer"]'),{display:'none'});
    css(right,{color:C.text,'background-color':C.blueLight,'border-left':`1px solid ${C.blueNormal}`,'margin-left':'12px','padding-left':'23px',position:'relative',top:'0px',height:'100%'});
    css($('#jira-issue-header-actions'),{'background-color':C.blueLight,color:C.text});
    for(const group of groups){const block=$(testIdSelector(group));if(block)styleBloc(block);}
    for(const selector of [S.priority,S.impact,S.urgency])css($(selector),{'border-radius':'5px','background-color':C.redLight,padding:'12px','box-shadow':`0px 1px 4px ${C.redDark}`});
    styleDevelopmentAndApps();
    styleDarkText();
    css($(S.impact),{'margin-bottom':'10px'});
    const customer=$(S.customer);
    css(customer,{color:C.text,'background-color':C.greenLight,'box-shadow':`0px 1px 4px ${C.greenDark}`});
    if(customer){autoExpandCustomer(customer);linkPhoneNumbers(customer);}
  }
  function styleDevelopmentAndApps(){
    const cardStyle={'background-color':C.white,border:`1px solid ${C.blueMiddle}`,'border-bottom-width':'2px','border-radius':'5px',overflow:'hidden'};
    const development=$(S.development);
    if(development){
      const panel=development.closest('[data-testid="issue-view-layout-templates-views.ui.context.visible-hidden.ui.context-group.development-context-panel"]');
      const card=panel||development;
      css(card,{...cardStyle,color:C.text});
      css(development,{'background-color':C.white,color:C.text});
      const heading=$('section',card);
      if(heading)css(heading,{'background-color':C.blueMiddle,color:C.text});
    }
    // Ne pas decorer le parent de toutes les cartes ni le pied de colonne.
    const right=$(S.right);
    if(!right)return;
    const names=['Automation','Azure DevOps','Checklist','Foxly Priorities','Tempo'];
    const labels=$$('button, [role="button"]',right).filter(el=>names.some(name=>(el.textContent||'').trim().startsWith(name)));
    if(!labels.length)return;
    let candidate=labels[0].parentElement;
    while(candidate&&candidate!==right){
      const text=candidate.textContent||'';
      if(names.filter(name=>text.includes(name)).length>=5)break;
      candidate=candidate.parentElement;
    }
    if(!candidate||candidate===right)return;
    const text=candidate.textContent||'';
    if(/More fields|Steps to reproduce|Created \d|Updated \d|Configure/i.test(text)||
       (development&&candidate.contains(development))||
       ( $(testIdSelector(groups[2]))&&candidate.contains($(testIdSelector(groups[2]))) ))return;
    css(candidate,{...cardStyle,color:C.text});
  }
  // Texte et liens des cartes : limiter les surcharges aux zones personnalisees.
  function styleDarkText(){
    const right=$(S.right);
    if(!right)return;
    const areas=[...groups.map(id=>$(testIdSelector(id))),$(S.development),$(S.customer)].filter(Boolean);
    for(const area of areas){
      css(area,{color:C.text});
      $$('input, textarea, select',area).forEach(el=>css(el,{'background-color':C.blueLight,color:C.text,'border-color':C.blueMiddle}));
      $$('a[href]',area).forEach(el=>css(el,{color:C.blueLink}));
    }
  }
  function styleBloc(block){
    const header=$('section',block);if(!header)return;
    const headerContent=$('div',header),content=$('section + div',block);
    css(block,{color:C.text,'background-color':C.white,'border-radius':'5px',border:`1px solid ${C.blueMiddle}`,'border-bottom-width':'2px'});
    css(header,{'border-width':'0px'});
    css(headerContent,{color:C.text,'background-color':C.blueMiddle,border:`1px solid ${C.blueMiddle}`,'border-top-left-radius':'5px','border-top-right-radius':'5px'});
    css(content,{border:'none'});
  }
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
      const a=document.createElement('a');a.href=`tel:${normalized}`;a.textContent=text;a.style.color=C.blueLink;a.style.textDecoration='none';target.replaceChildren(a);
    }
  }
  document.addEventListener('click',event=>{
    if(event.target instanceof Element&&event.target.closest(`${S.customer} button`))schedulePhoneLink();
  },true);
  onUrlChange();
  const start=()=>{if(!document.body)return;const observer=new MutationObserver(scheduleApply);observer.observe(document.body,{childList:true,subtree:true});scheduleApply();};
  if(document.body)start();else document.addEventListener('DOMContentLoaded',start,{once:true});
})();
