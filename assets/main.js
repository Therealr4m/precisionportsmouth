/* Shared navigation and native email enquiry flow. No external dependencies. */
'use strict';

const menuToggle = document.querySelector('.menu-toggle');
const navigation = document.querySelector('#site-nav');

if (menuToggle && navigation) {
  const dropdowns = [...navigation.querySelectorAll('.nav-dropdown')];
  const desktopHover = window.matchMedia(
    '(min-width: 901px) and (hover: hover) and (pointer: fine)'
  );

  function closeDropdowns(except = null) {
    dropdowns.forEach(dropdown => {
      if (dropdown !== except) dropdown.open = false;
    });
  }

  function closeMenu() {
    closeDropdowns();
    navigation.classList.remove('is-open');
    menuToggle.setAttribute('aria-expanded', 'false');
    menuToggle.setAttribute('aria-label', 'Open menu');
  }

  // Native <details> supports touch, click and keyboard without extra scripting.
  // Enhance it with desktop hover and keep only one dropdown open at a time.
  dropdowns.forEach(dropdown => {
    dropdown.addEventListener('toggle', () => {
      if (dropdown.open) closeDropdowns(dropdown);
    });

    dropdown.addEventListener('pointerenter', event => {
      if (desktopHover.matches && event.pointerType === 'mouse') {
        closeDropdowns(dropdown);
        dropdown.open = true;
      }
    });

    dropdown.addEventListener('pointerleave', event => {
      if (desktopHover.matches && event.pointerType === 'mouse'
          && !dropdown.contains(document.activeElement)) {
        dropdown.open = false;
      }
    });

    dropdown.addEventListener('focusout', event => {
      if (desktopHover.matches && !dropdown.contains(event.relatedTarget)
          && !dropdown.matches(':hover')) {
        dropdown.open = false;
      }
    });
  });

  menuToggle.addEventListener('click', () => {
    const open = navigation.classList.toggle('is-open');
    menuToggle.setAttribute('aria-expanded', String(open));
    menuToggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    if (!open) closeDropdowns();
  });

  navigation.querySelectorAll('a').forEach(link => {
    link.addEventListener('click', closeMenu);
  });

  document.addEventListener('keydown', event => {
    if (event.key !== 'Escape') return;

    const openDropdown = dropdowns.find(dropdown => dropdown.open);
    if (openDropdown) {
      openDropdown.open = false;
      openDropdown.querySelector('summary').focus();
      return;
    }

    if (navigation.classList.contains('is-open')) {
      closeMenu();
      menuToggle.focus();
    }
  });

  document.addEventListener('click', event => {
    if (!navigation.contains(event.target) && !menuToggle.contains(event.target)) {
      closeMenu();
    }
  });
}

const year = document.querySelector('#year');
if (year) year.textContent = new Date().getFullYear();

const quoteForm = document.querySelector('#quote-form');

if (quoteForm) {
  const service = quoteForm.elements.service;
  const area = quoteForm.elements.area;
  const params = new URLSearchParams(window.location.search);

  // Pre-select the service a visitor chose on a service card.
  const chosenService = params.get('service');
  if ([...service.options].some(option => option.value === chosenService)) {
    service.value = chosenService;
  }
  if (['Portsmouth', 'Gosport'].includes(params.get('area'))) {
    area.value = params.get('area');
  }

  quoteForm.addEventListener('submit', event => {
    event.preventDefault();
    if (!quoteForm.reportValidity()) return;

    const data = new FormData(quoteForm);
    const selectedService = service.value
      ? service.options[service.selectedIndex].text
      : 'Not specified';
    const body = [
      'Hello Precision Portsmouth,',
      '',
      'I would like a free quote for the following concrete project:',
      '',
      'Name: ' + data.get('name').trim(),
      'Email: ' + data.get('email').trim(),
      'Phone: ' + (data.get('phone').trim() || 'Not provided'),
      'Location / postcode: ' + data.get('area').trim(),
      'Service: ' + selectedService,
      '',
      'Project details:',
      data.get('message').trim(),
      '',
      'Thank you.'
    ].join('\n');

    // This opens an email draft; it does not claim an email has been sent.
    const mailto = 'mailto:Enquiries.pillar@gmail.com?subject='
      + encodeURIComponent('Free shed foundation / concrete quote enquiry')
      + '&body=' + encodeURIComponent(body);
    const status = document.querySelector('#form-status');
    status.hidden = false;
    status.textContent = 'Your enquiry draft has been prepared. Please send it from your email app, or email Enquiries.pillar@gmail.com directly if the app does not open.';
    window.location.href = mailto;
  });
}
