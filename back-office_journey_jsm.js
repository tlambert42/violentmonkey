// ==UserScript==
// @name         Jira Pharma Enhancer for Back-Office Journey Team
// @namespace    Violentmonkey Scripts
// @match        https://galenica.atlassian.net/*
// @grant        GM_addStyle
// @version      3.0.4
// @updateURL    https://raw.githubusercontent.com/tlambert42/violentmonkey/main/back-office_journey_jsm.js
// @downloadURL  https://raw.githubusercontent.com/tlambert42/violentmonkey/main/back-office_journey_jsm.js
// @description  Ameliorations visuelles Jira JSM, navigation SPA et panneau client
// @run-at       document-idle
// ==/UserScript==

(function () {
  'use strict';

  /* STEP 00 - Couleurs et configuration */
  const C = Object.freeze({
    blueLight: '#E9F2FE', blueMiddle: '#AECFFB', blueNormal: '#1868DB',
    blueDark: '#312880', blueLink: '#0052cc', greenLight: '#d5efe2',
    greenDark: '#076837', redLight: '#FFBBBB', redDark: '#750000',
    white: '#FFFFFF', greyDark: '#666'
  });
  const AUTO_EXPAND_CUSTOMER = true;
  const S = Object.freeze({
    top: '[data-testid="page-layout.top-nav"]',
    sidebar: '[data-testid="page-layout.sidebar"]',
    main: '[data-testid="page-layout.main"]',
    issue: '[data-vc="issue-app-container"]',
    right: '[data-testid="issue.views.issue-details.issue-layout.container-right"]',
    rightColumn: '[data-testid="issue.views.issue-details.issue-layout.right-most-column"]',
    customer: '[data-testid="issue-field-cmdb-object-lazy.ui.card.cmdb-object-card"]',
    priority: '[data-testid="issue.issue-view-layout.issue-view-priority-field.priority"]',
    impact: '[data-testid="issue.issue-view-layout.issue-view-single-select-field.customfield_10504"]',
    urgency: '[data-testid="issue.issue-view-layout.issue-view-single-select-field.customfield_10505"]',
    development: '[data-vc="development-context-panel-body"]',
    phoneAttrs: '[data-testid="servicedesk-insight-attribute-list.ui.attribute-wrapper"]'
  });
  const groups = [
    'issue-view-layout-templates-views.ui.context.visible-hidden.ui.context-group.container.sla-group',
    'issue-view-layout-templates-views.ui.context.visible-hidden.ui.context-group.container.details-group',
    'issue-view-layout-templates-views.ui.context.visible-hidden.ui.context-group.container.secondary-context-items'
  ];

  /* STEP 01 - Utilitaires et observateur DOM unique */
  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
  const css = (el, properties) => {
    if (!el) return;
    for (const [property, value] of Object.entries(properties)) {
      if (el.style.getPropertyValue(property) !== value ||
          el.style.getPropertyPriority(property) !== 'important') {
        el.style.setProperty(property, value, 'important');
      }
    }
  };
  const testIdSelector = (id) => `[data-testid="${CSS.escape(id)}"]`;
  let currentUrl = location.href;
  let scheduled = false;
  let observer;
  let phoneTimer;
  const expandedButtons = new WeakSet();

  function scheduleApply() {
    if (scheduled) return;
    scheduled = true;
    requestAnimationFrame(() => {
      scheduled = false;
      if (location.href !== currentUrl) {
        currentUrl = location.href;
        clearTimeout(phoneTimer);
      }
      custom_JSM();
    });
  }

  function onUrlChange() {
    for (const method of ['pushState', 'replaceState']) {
      const original = history[method];
      history[method] = function (...args) {
        const result = Reflect.apply(original, this, args);
        scheduleApply();
        return result;
      };
    }
    window.addEventListener('popstate', scheduleApply);
    window.addEventListener('hashchange', scheduleApply);
  }

  function custom_JSM() {
    custom_Header();
    custom_LeftBloc();
    custom_MiddleBloc();
    custom_RightBloc();
  }

  /* STEP 02 - Header */
  function custom_Header() {
    css($(S.top), {
      'background-color': C.blueMiddle,
      'border-top': `1px solid ${C.blueNormal}`,
      'border-bottom': `1px solid ${C.blueNormal}`,
      'box-shadow': `0px 1px 4px ${C.greyDark}`
    });
    const common = {
      'background-color': C.blueDark, color: C.white,
      border: `2px solid ${C.white}`, 'border-radius': '5px'
    };
    css($('[data-testid="atlassian-navigation--create-button"]'), {
      ...common, 'padding-top': '4px', 'padding-bottom': '4px'
    });
    const rovo = $('[data-testid="atlassian-navigation.ui.conversation-assistant.app-navigation-ai-mate"]');
    css(rovo, { ...common, height: '32px' });
    if (rovo) $$( 'span', rovo).forEach(span => css(span, {
      color: C.white, 'margin-top': '-2px', 'margin-bottom': '0px'
    }));
    css($('[data-test-id="ak-spotlight-target-help-spotlight"]'), { display: 'none' });
  }

  /* STEP 03 - Sidebar */
  function custom_LeftBloc() {
    const sidebar = $(S.sidebar) || $('[data-test-id="page-layout.sidebar"]');
    if (!sidebar) return;
    css(sidebar, {
      'background-color': C.blueLight,
      'border-right': `1px solid ${C.blueNormal}`, height: '100%'
    });
    // Ne masquer que le conteneur immediat du bouton, jamais son parent global.
    const feedback = $$('button', sidebar).find(b =>
      (b.textContent || '').trim().toLowerCase().includes('feedback'));
    if (feedback) {
      const block = feedback.closest('div');
      if (block && block !== sidebar) css(block, { display: 'none' });
    }
  }

  /* STEP 04 - Zone centrale */
  function custom_MiddleBloc() {
    css($(S.main), { position: 'relative', 'z-index': '1', top: '0px', height: '100%' });
    css($(S.issue), { 'padding-top': '0px', 'margin-top': '-32px' });
  }

  /* STEP 05 - Colonne de droite */
  function custom_RightBloc() {
    const right = $(S.right);
    const column = $(S.rightColumn);
    if (!right && !column) return;
    css($('[data-testid="flex-resizer.ui.handle.resizer"]'), { display: 'none' });
    css(right, {
      'background-color': C.blueLight,
      'border-left': `1px solid ${C.blueNormal}`,
      'margin-left': '12px', 'padding-left': '23px',
      position: 'relative', top: '0px', height: '100%'
    });
    css($('#jira-issue-header-actions'), { 'background-color': C.blueLight });
    for (const group of groups) {
      const block = $(testIdSelector(group));
      if (block) styleBloc(block);
    }
    for (const selector of [S.priority, S.impact, S.urgency]) {
      css($(selector), {
        'border-radius': '5px', 'background-color': C.redLight,
        padding: '12px', 'box-shadow': `0px 1px 4px ${C.redDark}`
      });
    }
    styleDevelopmentAndApps();
    css($(S.impact), { 'margin-bottom': '10px' });
    const customer = $(S.customer);
    css(customer, {
      'background-color': C.greenLight,
      'box-shadow': `0px 1px 4px ${C.greenDark}`
    });
    if (customer) {
      autoExpandCustomer(customer);
      linkPhoneNumbers(customer);
    }
  }

  // Development et applications : meme carte que More fields.
  function styleDevelopmentAndApps() {
    const cardStyle = {
      'background-color': C.white,
      'border': `1px solid ${C.blueMiddle}`,
      'border-bottom-width': '2px',
      'border-radius': '5px',
      'overflow': 'hidden'
    };
    const development = $(S.development);
    if (development) {
      // Le corps contient les liens Development et Releases.
      // Le panneau parent inclut eventuellement le titre Development.
      const panel = development.closest('[data-testid="issue-view-layout-templates-views.ui.context.visible-hidden.ui.context-group.development-context-panel"]');
      const card = panel || development;
      css(card, cardStyle);
      css(development, { 'background-color': C.white });
      const heading = $('section', card);
      if (heading) {
        css(heading, { 'background-color': C.blueMiddle });
      }
    }

    // Ne jamais appliquer une bordure au conteneur general de la colonne.
    // Sans data-testid fiable du bloc Apps, ne modifier que la carte deja
    // presente si elle est clairement delimitee par ses propres elements.
    const right = $(S.right);
    if (!right) return;
    const names = ['Automation', 'Azure DevOps', 'Checklist', 'Foxly Priorities', 'Tempo'];
    const labels = $$('button, [role="button"]', right).filter(el =>
      names.some(name => (el.textContent || '').trim().startsWith(name))
    );
    if (!labels.length) return;
    const first = labels[0];
    let candidate = first.parentElement;
    while (candidate && candidate !== right) {
      const text = candidate.textContent || '';
      const count = names.filter(name => text.includes(name)).length;
      if (count >= 5) break;
      candidate = candidate.parentElement;
    }
    if (!candidate || candidate === right) return;
    // Refuser les ancetres contenant d'autres cartes ou le pied de colonne.
    const text = candidate.textContent || '';
    if (/More fields|Steps to reproduce|Created \d|Updated \d|Configure/i.test(text) ||
        candidate.contains($(S.development)) ||
        candidate.contains($(testIdSelector(groups[2])))) return;
    css(candidate, cardStyle);

  }

  function styleBloc(block) {
    const header = $('section', block);
    if (!header) return;
    const headerContent = $('div', header);
    const content = $('section + div', block);
    css(block, {
      'background-color': C.white, 'border-radius': '5px',
      border: `1px solid ${C.blueMiddle}`, 'border-bottom-width': '2px'
    });
    css(header, { 'border-width': '0px' });
    css(headerContent, {
      'background-color': C.blueMiddle,
      border: `1px solid ${C.blueMiddle}`,
      'border-top-left-radius': '5px', 'border-top-right-radius': '5px'
    });
    css(content, { border: 'none' });
  }

  function autoExpandCustomer(customer) {
    if (!AUTO_EXPAND_CUSTOMER) return;
    // Preferer aria-expanded plutot qu'une classe Atlassian generee.
    const button = $('button[aria-expanded]', customer);
    if (!button || expandedButtons.has(button)) return;
    if (button.getAttribute('aria-expanded') === 'false') {
      expandedButtons.add(button);
      button.click();
      schedulePhoneLink();
    }
  }

  function schedulePhoneLink() {
    clearTimeout(phoneTimer);
    phoneTimer = setTimeout(() => {
      const customer = $(S.customer);
      if (customer) linkPhoneNumbers(customer);
    }, 250);
  }

  function linkPhoneNumbers(customer) {
    // Chercher l'attribut par son libelle, et non par son index dans la liste.
    for (const wrapper of $$(S.phoneAttrs, customer)) {
      for (const dt of $$('dt', wrapper)) {
        if (!/\b(t[eé]l[eé]phone|phone|mobile|telefon|handy)\b/i.test(dt.textContent || '')) continue;
        const dd = dt.nextElementSibling;
        if (!dd || dd.tagName !== 'DD' || $('a[href^="tel:"]', dd)) continue;
        const target = $('div', dd) || dd;
        if ($('a', target) || target.children.length > 0 && target !== dd && $('button, input', target)) continue;
        const text = (target.textContent || '').trim();
        const normalized = text.replace(/[\s().-]/g, '');
        if (!/^\+?\d{6,15}$/.test(normalized)) continue;
        const a = document.createElement('a');
        a.href = `tel:${normalized}`;
        a.textContent = text;
        a.style.color = C.blueLink;
        a.style.textDecoration = 'none';
        target.replaceChildren(a);
      }
    }
  }

  // Delegation: pas d'ecouteur attache plusieurs fois aux boutons remplaces par React.
  document.addEventListener('click', event => {
    if (event.target.closest(`${S.customer} button`)) schedulePhoneLink();
  }, true);

  onUrlChange();
  const start = () => {
    if (!document.body) return;
    observer = new MutationObserver(scheduleApply);
    observer.observe(document.body, { childList: true, subtree: true });
    scheduleApply();
  };
  if (document.body) start();
  else document.addEventListener('DOMContentLoaded', start, { once: true });
})();

