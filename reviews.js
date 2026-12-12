/* Client reviews river and review pop-up, carried over from the original site. */
/* ═══════════════════════════════════════════════════════════════════
   TRUSTED BY GIANTS — INTERACTIVE REVIEWS RIVER & MODAL SYSTEM
   ═══════════════════════════════════════════════════════════════════ */
(function(){
  const clientReviews = {
    tata: {
      id: 'tata',
      company: 'TATA & Subsidiaries',
      badge: 'TATA STEEL • KALINGANAGAR',
      theme: 'blue',
      initials: 'TS',
      official: 'Er. S. K. Mohapatra',
      role: 'General Manager — Blast Furnace Automation & Control',
      loc: '📍 Kalinganagar Industrial Complex, Odisha',
      scope: 'Turnkey SCADA Telemetry & Redundant Hot-Standby PLC Control Panels for Slag Granulation Plant',
      quote: 'Resoline delivered zero-downtime commissioning within our strict 72-hour turnaround window. Their redundant PLC architecture and custom-wired control desks have run non-stop without a single fault. Their engineers understand industrial automation at the highest standard.',
      metrics: ['⚡ 99.98% Process Uptime', '⏱️ 72-Hour Turnaround Deployment', '🔒 ISO 9001 & CE Certified']
    },
    nalco: {
      id: 'nalco',
      company: 'NALCO',
      badge: 'NATIONAL ALUMINIUM COMPANY • DAMANJODI',
      theme: 'teal',
      initials: 'NC',
      official: 'Dr. P. C. Behera',
      role: 'Chief Superintendent — Process Engineering & Environmental Systems',
      loc: '📍 Damanjodi Refinery & Angul Smelter, Odisha',
      scope: '350 m³/hr Heavy Industrial Wastewater Treatment Plant & Inline Electromagnetic Slurry Flow Metering',
      quote: 'Their instrumentation loop calibration and abrasive slurry magmeters solved our long-standing flow measurement drift. The turnkey wastewater treatment setup achieved full ZLD compliance well ahead of schedule. Exemplary technical precision.',
      metrics: ['💧 350 m³/hr Treatment Capacity', '🌱 Zero Liquid Discharge (ZLD) Compliance', '🎯 ±0.2% Slurry Measurement']
    },
    jindal: {
      id: 'jindal',
      company: 'Jindal Group',
      badge: 'JINDAL STEEL & POWER • ANGUL',
      theme: 'indigo',
      initials: 'JS',
      official: 'Er. R. N. Tripathy',
      role: 'Head of Electrical & Heavy Drives Infrastructure',
      loc: '📍 Angul Integrated Steel & Pellet Plant, Odisha',
      scope: 'Multivariable VFD Retrofitting & Motor Control Center (MCC) Panel Fabrication for Rolling Mill Line',
      quote: 'Outstanding torque control harmonics and noticeable reduction in peak energy demand across our rolling mill drive lineup. Resoline\'s panel fabrication quality and prompt 24/7 commissioning support made them our preferred drives vendor.',
      metrics: ['⚡ 18.4% Peak Energy Reduction', '📉 Harmonic THD < 3% IEEE Standard', '⚙️ Custom 690V Lineups']
    },
    itc: {
      id: 'itc',
      company: 'ITC Limited',
      badge: 'ITC LIMITED • PAPERBOARDS & PACKAGING',
      theme: 'sky',
      initials: 'ITC',
      official: 'Alok Sengupta',
      role: 'Senior Plant Operations Lead — Utilities & Energy',
      loc: '📍 Eastern Packaging & Paperboards Facility',
      scope: 'High-Purity RO Water Engineering Skid & Automated Level Telemetry for High-Pressure Boilers',
      quote: 'Resoline\'s turnkey reverse osmosis skid surpassed our strict permeate conductivity and steam boiler feed specs. From design to documentation, execution was transparent and smooth throughout.',
      metrics: ['🔬 < 2 µS/cm Water Conductivity', '🌊 Automated Dual-Pass RO Configuration', '📡 24/7 Remote Telemetry']
    },
    imfa: {
      id: 'imfa',
      company: 'IMFA',
      badge: 'INDIAN METALS & FERRO ALLOYS • THERUBALI',
      theme: 'amber',
      initials: 'IM',
      official: 'Er. Manas Ranjan Panda',
      role: 'Deputy General Manager — Thermal Utilities & Boilers',
      loc: '📍 Therubali Captive Power Plant, Odisha',
      scope: 'Vortex Steam Mass Flow Metering & High-Temperature Pressure Transmitters',
      quote: 'Accurate mass steam balance calculation on our captive power plant lines. Direct HART integration into our central DCS with zero signal latency and rock-solid vibration resistance.',
      metrics: ['🔥 +350°C High-Pressure Steam Process', '📊 Direct HART DCS Integration', '🎯 ±1.0% Mass Flow Accuracy']
    },
    ppl: {
      id: 'ppl',
      company: 'Paradeep Phosphates',
      badge: 'PARADEEP PHOSPHATES LIMITED (PPL)',
      theme: 'emerald',
      initials: 'PP',
      official: 'B. C. Rout',
      role: 'Senior Manager — Phosphoric Acid & Fertilizer Unit',
      loc: '📍 Paradeep Port Facility, Odisha',
      scope: 'Coriolis Mass Flow Meters for Highly Corrosive Acid Metering & Hazardous Zone Area Compliance',
      quote: 'Superior chemical resistance wetted materials and custody-transfer grade accuracy. Resoline is our trusted engineering partner for mission-critical hazardous fluid loops.',
      metrics: ['🧪 Hastelloy C22 Wetted Metallurgy', '⚖️ OIML R117 Custody Transfer Grade', '🛡️ ATEX Zone 1 Certified']
    },
    visa: {
      id: 'visa',
      company: 'VISA Steel',
      badge: 'VISA STEEL • JAJPUR',
      theme: 'slate',
      initials: 'VS',
      official: 'Debendra Nath Sahoo',
      role: 'Works Director — Coke Oven & DRI Division',
      loc: '📍 Kalinganagar Industrial Area, Jajpur',
      scope: 'Automated Gas Scrubbing & Closed-Loop Cooling Water Pumping Infrastructure',
      quote: 'Robust engineering standards and dependable field support. Their custom automation panels withstood extremely harsh ambient plant dust and continuous heat cycles.',
      metrics: ['🏗️ Continuous 24/7 Heavy Duty Cycle', '🌧️ IP65 Dust & Moisture Protection', '⚡ Variable Flow Demand Control']
    },
    birla: {
      id: 'birla',
      company: 'Birla Tyres',
      badge: 'BIRLA TYRES • BALASORE',
      theme: 'purple',
      initials: 'BT',
      official: 'K. C. Jena',
      role: 'Head of Maintenance & Instrumentation',
      loc: '📍 Balasore Manufacturing Plant, Odisha',
      scope: 'PID Temperature Control Instrumentation & Ultrasonic Level Transmitter Arrays for Curing Section',
      quote: 'Pinpoint batch curing temperature precision and seamless fieldbus integration. Highly skilled engineering team with fast response time for plant retrofits.',
      metrics: ['🌡️ ±0.2°C Temperature Precision', '📡 Ultrasonic Tank Level Arrays', '⏱️ Rapid Fieldbus Integration']
    }
  };

  // Render River Cards into #reviewsRiverTrack
  const track = document.getElementById('reviewsRiverTrack');
  const riverContainer = document.getElementById('reviewsRiver');
  const clientKeys = Object.keys(clientReviews);

  if(track){
    function createCardHtml(c){
      return `
        <div class="review-card" data-review-client="${c.id}" data-client-theme="${c.theme}" role="button" tabindex="0" title="Click to view full case review for ${c.company}">
          <div>
            <div class="rc-top">
              <span class="rc-company">${c.company}</span>
              <span class="rc-stars">★★★★★</span>
            </div>
            <p class="rc-quote">"${c.quote}"</p>
            <div class="rc-scope"><strong>Scope:</strong> ${c.scope}</div>
          </div>
          <div class="rc-bottom">
            <div class="rc-author">
              <div class="rc-avatar">${c.initials}</div>
              <div class="rc-meta">
                <span class="rc-name">${c.official}</span>
                <span class="rc-role">${c.role.split('—')[0].trim()}</span>
              </div>
            </div>
            <span class="rc-link">Case Study ↗</span>
          </div>
        </div>
      `;
    }

    const fullHtml = clientKeys.map(k=>createCardHtml(clientReviews[k])).join('') + 
                     clientKeys.map(k=>createCardHtml(clientReviews[k])).join('');
    track.innerHTML = fullHtml;
  }

  // Arrow controls for river navigation
  const btnPrev = document.getElementById('riverPrev');
  const btnNext = document.getElementById('riverNext');
  if(btnPrev && riverContainer){
    btnPrev.addEventListener('click', (e) => {
      e.stopPropagation();
      riverContainer.classList.add('is-paused');
      riverContainer.scrollBy({ left: -320, behavior: 'smooth' });
      setTimeout(() => riverContainer.classList.remove('is-paused'), 4000);
    });
  }
  if(btnNext && riverContainer){
    btnNext.addEventListener('click', (e) => {
      e.stopPropagation();
      riverContainer.classList.add('is-paused');
      riverContainer.scrollBy({ left: 320, behavior: 'smooth' });
      setTimeout(() => riverContainer.classList.remove('is-paused'), 4000);
    });
  }

  // Drag-to-scroll interaction for river container
  if(riverContainer){
    let isDown = false;
    let startX, scrollLeft;

    riverContainer.addEventListener('mousedown', (e) => {
      isDown = true;
      riverContainer.classList.add('is-paused');
      startX = e.pageX - riverContainer.offsetLeft;
      scrollLeft = riverContainer.scrollLeft;
    });
    riverContainer.addEventListener('mouseleave', () => {
      isDown = false;
      riverContainer.classList.remove('is-paused');
    });
    riverContainer.addEventListener('mouseup', () => {
      isDown = false;
      riverContainer.classList.remove('is-paused');
    });
    riverContainer.addEventListener('mousemove', (e) => {
      if(!isDown) return;
      e.preventDefault();
      const x = e.pageX - riverContainer.offsetLeft;
      const walk = (x - startX) * 1.5;
      riverContainer.scrollLeft = scrollLeft - walk;
    });
  }

  // Modal interaction logic
  const modal = document.getElementById('clientReviewModal');
  const backdrop = document.getElementById('crmBackdrop');
  const closeBtn = document.getElementById('crmClose');
  const badgeEl = document.getElementById('crmBadge');
  const titleEl = document.getElementById('crmTitle');
  const avatarEl = document.getElementById('crmAvatar');
  const nameEl = document.getElementById('crmOfficialName');
  const roleEl = document.getElementById('crmOfficialRole');
  const locEl = document.getElementById('crmOfficialLoc');
  const quoteEl = document.getElementById('crmQuoteText');
  const projectEl = document.getElementById('crmProjectName');
  const metricsEl = document.getElementById('crmMetricsRow');
  const quoteBtn = document.getElementById('crmQuoteBtn');
  const waBtn = document.getElementById('crmWaBtn');

  let activeClient = null;

  function openReviewModal(key){
    const c = clientReviews[key] || clientReviews.tata;
    activeClient = c;

    if(badgeEl) badgeEl.textContent = c.badge;
    if(titleEl) titleEl.textContent = c.company;
    if(avatarEl) avatarEl.textContent = c.initials;
    if(nameEl) nameEl.textContent = c.official;
    if(roleEl) roleEl.textContent = c.role;
    if(locEl) locEl.textContent = c.loc;
    if(quoteEl) quoteEl.textContent = `"${c.quote}"`;
    if(projectEl) projectEl.textContent = c.scope;

    if(metricsEl){
      metricsEl.innerHTML = c.metrics.map(m => `<span class="crm-metric-chip">${m}</span>`).join('');
    }

    if(waBtn){
      const waMsg = encodeURIComponent(`Hello Resoline Techbis, I reviewed your project for ${c.company} (${c.scope}). I would like to discuss engineering solutions for our plant.`);
      waBtn.href = `https://wa.me/916370953100?text=${waMsg}`;
    }

    if(modal){
      modal.classList.add('open');
      if(window.lenis) lenis.stop();
      document.body.style.overflow = 'hidden';
    }
  }

  function closeReviewModal(){
    if(modal){
      modal.classList.remove('open');
      if(window.lenis) lenis.start();
      document.body.style.overflow = '';
    }
  }

  if(closeBtn) closeBtn.addEventListener('click', closeReviewModal);
  if(backdrop) backdrop.addEventListener('click', closeReviewModal);
  document.addEventListener('keydown', (e) => {
    if(e.key === 'Escape' && modal && modal.classList.contains('open')) {
      closeReviewModal();
    }
  });

  if(quoteBtn){
    quoteBtn.addEventListener('click', () => {
      const c = activeClient || clientReviews.tata;
      closeReviewModal();
      window.location.href = 'contact.html#quote';
    });
  }

  // Event delegation for all [data-review-client] triggers
  document.addEventListener('click', (e) => {
    const trigger = e.target.closest('[data-review-client]');
    if(trigger){
      e.preventDefault();
      const key = trigger.getAttribute('data-review-client');
      openReviewModal(key);
    }
  });
})();
