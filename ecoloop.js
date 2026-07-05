/* ==========================================================================
   EcoLoop App Core Logic - State Management, AI Simulation, and Routing
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {
  // ------------------------------------------------------------------------
  // 1. Data Store / Seed Data
  // ------------------------------------------------------------------------
  const DEFAULT_DEVICES = [
    {
      id: 'dev-1',
      name: 'Apple iPhone 11 Pro 64GB',
      category: 'smartphones',
      brand: 'Apple',
      model: 'iPhone 11 Pro 64GB',
      purchaseYear: '2021',
      physicalCondition: 'damaged',
      functionalCondition: 'partial',
      recommendation: 'RECYCLE',
      value: 0,
      carbonOffset: 78,
      checklistProgress: 40,
      checklistItems: [
        { text: 'Attempt backup of photos/contacts', checked: true },
        { text: 'Wipe storage / Factory Reset', checked: true },
        { text: 'Remove SIM and SD cards', checked: false },
        { text: 'Drop off at certified recycler bin', checked: false }
      ]
    },
    {
      id: 'dev-2',
      name: 'Apple iPad Pro 11" (2020)',
      category: 'tablets',
      brand: 'Apple',
      model: 'iPad Pro 11" 128GB',
      purchaseYear: '2021',
      physicalCondition: 'minor',
      functionalCondition: 'functional',
      recommendation: 'DONATE',
      value: 0,
      carbonOffset: 110,
      checklistProgress: 0,
      checklistItems: [
        { text: 'Back up important photos and files', checked: false },
        { text: 'Sign out of iCloud / Apple ID profiles', checked: false },
        { text: 'Perform factory data reset', checked: false },
        { text: 'Clean the screen and exterior casing', checked: false },
        { text: 'Package with charger and power block', checked: false }
      ]
    },
    {
      id: 'dev-3',
      name: 'Dell XPS 13 9310 Laptop',
      category: 'laptops',
      brand: 'Dell',
      model: 'XPS 13 9310 Core i7',
      purchaseYear: '2023',
      physicalCondition: 'flawless',
      functionalCondition: 'functional',
      recommendation: 'RESELL',
      value: 540.00,
      carbonOffset: 180,
      checklistProgress: 100,
      checklistItems: [
        { text: 'Secure drive backup completed', checked: true },
        { text: 'Log out of Microsoft Windows Accounts', checked: true },
        { text: 'Run secure data erasure utility', checked: true },
        { text: 'Pack securely in padded cardboard sleeve', checked: true },
        { text: 'Generate resell buyer receipt', checked: true }
      ]
    }
  ];

  const PARTNERS = [
    {
      id: 'part-1',
      name: 'GreenTech Materials Recycling',
      type: 'recycler',
      rating: '4.9 ★',
      distance: '0.8 miles away',
      address: '220 Green Way, Metro City',
      badgeClass: 'badge-success',
      verified: true,
      mapPos: { top: '38%', left: '33%' }
    },
    {
      id: 'part-2',
      name: 'E-Cycle Solutions Inc.',
      type: 'recycler',
      rating: '4.7 ★',
      distance: '2.5 miles away',
      address: '90 Industrial Pkwy, East District',
      badgeClass: 'badge-success',
      verified: true,
      mapPos: { top: '22%', left: '42%' }
    },
    {
      id: 'part-3',
      name: 'BuyBack Direct (Central Hub)',
      type: 'buyer',
      rating: '4.6 ★',
      distance: '1.2 miles away',
      address: '450 Commerce Blvd, Downtown',
      badgeClass: 'badge-info',
      verified: true,
      mapPos: { top: '30%', left: '68%' }
    },
    {
      id: 'part-4',
      name: 'QuickFix Tech Repair',
      type: 'repair',
      rating: '4.5 ★',
      distance: '2.1 miles away',
      address: '12 Main St, West Side',
      badgeClass: 'badge-warning',
      verified: true,
      mapPos: { top: '72%', left: '46%' }
    },
    {
      id: 'part-5',
      name: 'Salvation Army Donation Depot',
      type: 'donation',
      rating: '4.8 ★',
      distance: '3.5 miles away',
      address: '88 Faith Ave, Metro City',
      badgeClass: 'badge-purple',
      verified: true,
      mapPos: { top: '15%', left: '82%' }
    }
  ];

  const CHECKLIST_TEMPLATES = {
    RESELL: [
      'Perform full backup to cloud/external drive',
      'Sign out of Apple ID / Google / Microsoft accounts',
      'Disable Find My Device & screen passwords',
      'Execute secure disk wipe and factory reset',
      'Wipe down device exterior and clean ports',
      'Arrange shipping label or local buyer meet-up'
    ],
    DONATE: [
      'Back up files, photos, and login credentials',
      'Unlink device from all accounts and cloud services',
      'Perform hard factory reset',
      'Clean physical exterior & sanitize chassis',
      'Package device alongside primary cables/chargers'
    ],
    REPAIR: [
      'Securely back up all personal user directories',
      'Remove screen lock codes (or share with technicians)',
      'Log out of banking, financial, and shopping apps',
      'Charge battery to at least 50% health',
      'Place device in a protective carry case'
    ],
    RECYCLE: [
      'Perform full local data backup (if responsive)',
      'Run factory erase command or physical memory wipe',
      'De-authenticate device license bindings',
      'Remove external storage cards and SIM carriers',
      'Deliver device to verified green drop-off point'
    ]
  };

  // ------------------------------------------------------------------------
  // 2. Global State Variables & Firebase Initialization
  // ------------------------------------------------------------------------
  // Web app's Firebase configuration config
  const firebaseConfig = {
    apiKey: "AIzaSyAuMs-5iee5Riqre3BpetN1DEd4_RP1gM4",
    authDomain: "ecoloop-5b58b.firebaseapp.com",
    projectId: "ecoloop-5b58b",
    storageBucket: "ecoloop-5b58b.firebasestorage.app",
    messagingSenderId: "826074919310",
    appId: "1:826074919310:web:05a09f58e3edcd971a74df",
    measurementId: "G-FZNKLDGVFM"
  };

  let db = null;
  let auth = null;
  let isFirebaseEnabled = false;

  if (typeof firebase !== 'undefined') {
    try {
      firebase.initializeApp(firebaseConfig);
      db = firebase.firestore();
      auth = firebase.auth();
      isFirebaseEnabled = true;
      console.log("Firebase SDK successfully loaded & initialized.");
    } catch (e) {
      console.warn("Firebase failed to initialize. Falling back to local storage.", e);
    }
  }

  let devices = JSON.parse(localStorage.getItem('ecoloop_devices')) || DEFAULT_DEVICES;
  let userPoints = parseInt(localStorage.getItem('ecoloop_points')) || 4850;
  let activeIntakeCategory = null;
  let activeActionDeviceId = devices.length > 0 ? devices[0].id : null;

  // Save State Helper
  function saveState() {
    localStorage.setItem('ecoloop_devices', JSON.stringify(devices));
    localStorage.setItem('ecoloop_points', userPoints.toString());

    if (isFirebaseEnabled && auth.currentUser) {
      db.collection('users').doc(auth.currentUser.uid).set({
        points: userPoints
      }, { merge: true }).catch(e => console.error("Error saving user points:", e));
    }
  }

  // ------------------------------------------------------------------------
  // 3. Routing & Nav Controller
  // ------------------------------------------------------------------------
  const navItems = document.querySelectorAll('.nav-item');
  const views = document.querySelectorAll('.app-view');

  function switchView(viewId) {
    // Clear search query on view switch
    const searchInput = document.querySelector('.search-box input');
    if (searchInput) {
      searchInput.value = '';
    }

    // Deactivate current view
    views.forEach(view => {
      view.classList.remove('active');
    });
    navItems.forEach(item => {
      item.classList.remove('active');
    });

    // Activate selected view
    const targetView = document.getElementById(`view-${viewId}`);
    if (targetView) {
      targetView.classList.add('active');
    }

    const targetNav = document.querySelector(`.nav-item[data-view="${viewId}"]`);
    if (targetNav) {
      targetNav.classList.add('active');
    }

    // Refresh view-specific content
    if (viewId === 'dashboard') {
      renderDashboard();
    } else if (viewId === 'action-center') {
      renderActionCenter();
    } else if (viewId === 'impact') {
      renderImpactHub();
    }
  }

  // Navigation Event Listeners
  navItems.forEach(item => {
    item.addEventListener('click', (e) => {
      e.preventDefault();
      const viewId = item.getAttribute('data-view');
      switchView(viewId);
      window.location.hash = viewId;
    });
  });

  // Handle Initial Hash
  if (window.location.hash) {
    const initialView = window.location.hash.substring(1);
    if (document.getElementById(`view-${initialView}`)) {
      switchView(initialView);
    } else {
      switchView('dashboard');
    }
  } else {
    switchView('dashboard');
  }

  // Trigger from Dashboard button
  document.querySelectorAll('.btn-assess-trigger').forEach(btn => {
    btn.addEventListener('click', () => {
      switchView('intake');
      window.location.hash = 'intake';
      resetWizard();
    });
  });

  // ------------------------------------------------------------------------
  // 4. Dashboard Renderer
  // ------------------------------------------------------------------------
  function renderDashboard(searchQuery = '') {
    // 1. Calculate Statistics
    const processedCount = devices.filter(d => d.checklistProgress === 100).length;
    const totalCount = devices.length;
    const divertedRate = totalCount > 0 ? Math.round((processedCount / totalCount) * 100) : 0;
    
    const retrievedValue = devices.reduce((sum, d) => sum + d.value, 0);
    const carbonOffset = devices.reduce((sum, d) => sum + d.carbonOffset, 0);

    // Update Telemetry Metrics DOM
    document.getElementById('stat-diverted-rate').textContent = `${divertedRate}%`;
    document.getElementById('stat-retrieved-value').textContent = `$${retrievedValue.toFixed(2)}`;
    document.getElementById('stat-carbon-offset').textContent = `${carbonOffset} kg CO₂e`;
    
    // Update Header Points (Sync with State)
    document.getElementById('header-points-val').textContent = userPoints.toLocaleString();

    // 2. Render Devices Table
    const tbody = document.getElementById('inventory-tbody');
    tbody.innerHTML = '';

    if (devices.length === 0) {
      tbody.innerHTML = `
        <tr>
          <td colspan="6" style="text-align: center; padding: 30px; color: var(--text-secondary);">
            No electronic devices found. Click 'Assess New Device' to evaluate your first piece of e-waste.
          </td>
        </tr>
      `;
      return;
    }

    const filteredDevices = searchQuery
      ? devices.filter(d => 
          (d.name || '').toLowerCase().includes(searchQuery) || 
          (d.brand || '').toLowerCase().includes(searchQuery) || 
          (d.model || '').toLowerCase().includes(searchQuery)
        )
      : devices;

    if (filteredDevices.length === 0) {
      tbody.innerHTML = `
        <tr>
          <td colspan="6" style="text-align: center; padding: 30px; color: var(--text-secondary);">
            No matching electronic devices found.
          </td>
        </tr>
      `;
      return;
    }

    filteredDevices.forEach(device => {
      const tr = document.createElement('tr');
      
      // Recommendation badge styling
      let recBadge = '';
      if (device.recommendation === 'RESELL') recBadge = `<span class="badge badge-info">Resell</span>`;
      else if (device.recommendation === 'RECYCLE') recBadge = `<span class="badge badge-success">Recycle</span>`;
      else if (device.recommendation === 'REPAIR') recBadge = `<span class="badge badge-warning">Repair</span>`;
      else if (device.recommendation === 'DONATE') recBadge = `<span class="badge badge-purple">Donate</span>`;

      // Value & carbon text
      const valText = device.value > 0 ? `$${device.value.toFixed(0)}` : '—';
      const carbonText = `${device.carbonOffset} kg`;

      // Progress bar styling
      const progVal = device.checklistProgress;
      let progColor = 'var(--color-blue)';
      if (progVal === 100) progColor = 'var(--color-green)';
      else if (progVal < 30) progColor = 'var(--color-red)';

      tr.innerHTML = `
        <td>
          <div class="device-name-col">
            <strong>${device.name}</strong>
            <span class="device-sub">${device.brand} • Year: ${device.purchaseYear}</span>
          </div>
        </td>
        <td><span style="text-transform: capitalize;">${device.category}</span></td>
        <td>
          <div style="font-weight: 700; color: var(--text-primary);">${valText}</div>
          <div style="font-size: 11px; color: var(--color-green);">${carbonText} offset</div>
        </td>
        <td>${recBadge}</td>
        <td>
          <div class="progress-cell-container">
            <div class="progress-bar-bg">
              <div class="progress-bar-fill" style="width: ${progVal}%; background: ${progColor};"></div>
            </div>
            <span class="progress-label">${progVal}%</span>
          </div>
        </td>
        <td>
          <button class="btn btn-secondary btn-action-view" data-id="${device.id}" style="padding: 6px 12px; font-size: 12px;">
            Action Plan
          </button>
        </td>
      `;

      // Event listener for action plan button
      tr.querySelector('.btn-action-view').addEventListener('click', () => {
        activeActionDeviceId = device.id;
        switchView('action-center');
        window.location.hash = 'action-center';
      });

      tbody.appendChild(tr);
    });

    // 3. Dynamic SVG Chart Gauges (Update based on real data calculations)
    // Formula sets offset: max value is 314.16. Let's calculate proportional offsets.
    const totalDivertedKg = carbonOffset;
    const targetKg = 500; // Mock goal
    const ratio = Math.min(totalDivertedKg / targetKg, 1);
    
    // Animate the gauges on Dashboard load
    const gaugeCopper = document.getElementById('gauge-copper');
    const gaugeLithium = document.getElementById('gauge-lithium');
    const gaugeGold = document.getElementById('gauge-gold');

    if (gaugeCopper) {
      const val = 314.16 - (314.16 * ratio * 0.85); // Simulated copper save
      gaugeCopper.style.strokeDashoffset = val;
    }
    if (gaugeLithium) {
      const val = 219.91 - (219.91 * ratio * 0.72); // Simulated lithium save
      gaugeLithium.style.strokeDashoffset = val;
    }
    if (gaugeGold) {
      const val = 138.23 - (138.23 * ratio * 0.90); // Simulated gold save
      gaugeGold.style.strokeDashoffset = val;
    }
  }

  // ------------------------------------------------------------------------
  // 5. Intake Wizard Controller & Decision Logic
  // ------------------------------------------------------------------------
  const categoryCards = document.querySelectorAll('.category-option-card');
  const btnNext = document.querySelectorAll('.btn-next');
  const btnPrev = document.querySelectorAll('.btn-prev');
  const wizardProgressSteps = document.querySelectorAll('.progress-step');
  const wizardPanels = document.querySelectorAll('.wizard-panel');

  let currentStep = 1;

  function resetWizard() {
    currentStep = 1;
    activeIntakeCategory = null;
    categoryCards.forEach(c => c.classList.remove('selected'));
    document.getElementById('input-brand').value = '';
    document.getElementById('input-model').value = '';
    document.getElementById('input-purchase-year').value = '2023';
    document.querySelector('input[name="physical-cond"][value="flawless"]').checked = true;
    document.querySelector('input[name="functional-cond"][value="functional"]').checked = true;
    updateWizardUI();
  }

  function updateWizardUI() {
    // 1. Activate progress indicator steps
    wizardProgressSteps.forEach(step => {
      const stepNum = parseInt(step.getAttribute('data-step'));
      step.classList.remove('active', 'completed');
      if (stepNum === currentStep) {
        step.classList.add('active');
      } else if (stepNum < currentStep) {
        step.classList.add('completed');
      }
    });

    // 2. Display correct panel
    wizardPanels.forEach(panel => {
      panel.classList.remove('active');
    });
    document.getElementById(`step-panel-${currentStep}`).classList.add('active');

    // 3. Disable/Enable category Next button
    const step1NextBtn = document.querySelector('#step-panel-1 .btn-next');
    if (step1NextBtn) {
      step1NextBtn.disabled = !activeIntakeCategory;
    }
  }

  // Step 1: Category Card click triggers
  categoryCards.forEach(card => {
    card.addEventListener('click', () => {
      categoryCards.forEach(c => c.classList.remove('selected'));
      card.classList.add('selected');
      activeIntakeCategory = card.getAttribute('data-category');
      updateWizardUI();
    });
  });

  // Wizard Navigation Action Handlers
  btnNext.forEach(btn => {
    btn.addEventListener('click', () => {
      if (currentStep < 4) {
        currentStep++;
        updateWizardUI();
      }
    });
  });

  btnPrev.forEach(btn => {
    btn.addEventListener('click', () => {
      if (currentStep > 1) {
        currentStep--;
        updateWizardUI();
      }
    });
  });

  // Step 3 Submit triggers Simulated AI Loading State
  const btnSubmitIntake = document.querySelector('.btn-submit-intake');
  if (btnSubmitIntake) {
    btnSubmitIntake.addEventListener('click', () => {
      currentStep = 4;
      updateWizardUI();
      runAISimulation();
    });
  }

  // Heuristic Circular Decision Logic
  function evaluateDeviceLifecycle(brand, model, purchaseYear, physicalCond, functionalCond) {
    const year = parseInt(purchaseYear);
    const age = 2026 - year; // Current demo context is 2026

    // Carbon offset mapping defaults (Estimations per category)
    let baseCarbon = 75;
    if (activeIntakeCategory === 'laptops') baseCarbon = 180;
    else if (activeIntakeCategory === 'tablets') baseCarbon = 110;
    else if (activeIntakeCategory === 'accessories') baseCarbon = 20;

    // Resell Valuation matrix (Hackathon mock valuation)
    let maxBuyback = 0;
    if (activeIntakeCategory === 'smartphones') maxBuyback = 450;
    else if (activeIntakeCategory === 'laptops') maxBuyback = 800;
    else if (activeIntakeCategory === 'tablets') maxBuyback = 500;
    else if (activeIntakeCategory === 'accessories') maxBuyback = 40;

    // Calculations based on conditions
    let recommendation = 'RECYCLE';
    let value = 0;

    if (functionalCond === 'dead') {
      recommendation = 'RECYCLE';
      value = 0;
    } else if (functionalCond === 'partial') {
      if (physicalCond === 'damaged') {
        recommendation = 'RECYCLE';
        value = 0;
      } else {
        recommendation = 'REPAIR';
        value = 0; // Repair costs offset resale payout
      }
    } else {
      // Fully functional
      if (physicalCond === 'damaged') {
        recommendation = 'REPAIR'; // repair screen / casing to salvage
        value = 0;
      } else {
        // flawless or minor wear
        if (age <= 3) {
          recommendation = 'RESELL';
          // Valuation calculations
          let depreciation = age * 0.15; // 15% drop per year
          if (physicalCond === 'minor') depreciation += 0.20; // Extra 20% drop for scratches
          value = Math.max(maxBuyback * (1 - depreciation), maxBuyback * 0.1);
        } else {
          recommendation = 'DONATE';
          value = 0;
        }
      }
    }

    // Set standard title name
    const deviceName = `${brand} ${model}`;

    // Get checklist templates
    const chkItems = CHECKLIST_TEMPLATES[recommendation].map(item => ({
      text: item,
      checked: false
    }));

    return {
      id: 'dev-' + Date.now(),
      name: deviceName,
      category: activeIntakeCategory,
      brand: brand,
      model: model,
      purchaseYear: purchaseYear,
      physicalCondition: physicalCond,
      functionalCondition: functionalCond,
      recommendation: recommendation,
      value: Math.round(value),
      carbonOffset: baseCarbon,
      checklistProgress: 0,
      checklistItems: chkItems
    };
  }

  // Simulated AI Terminal Log sequence
  function runAISimulation() {
    const terminal = document.getElementById('terminal-logs-box');
    const brand = document.getElementById('input-brand').value || 'Generic';
    const model = document.getElementById('input-model').value || 'Electronics Device';
    const year = document.getElementById('input-purchase-year').value;
    const physical = document.querySelector('input[name="physical-cond"]:checked').value;
    const functional = document.querySelector('input[name="functional-cond"]:checked').value;

    // Reset logs container
    terminal.innerHTML = '';

    const logStatements = [
      `> Connecting to EcoLoop Sustainability Engine... DONE`,
      `> Querying device configuration: ${brand} ${model} (Year: ${year})`,
      `> Performing computer-vision check simulation: Physical status = ${physical}`,
      `> Injecting battery & motherboard health registers: Operability = ${functional}`,
      `> Running multi-layer linear classification algorithm...`,
      `> Evaluating metal composition... Copper, Gold, Lithium registered.`,
      `> Correlating secondary marketplace pricing for similar hardware...`,
      `> Matching optimal eco-friendly circular loop pathway...`,
      `> COMPLETED: Recommendation generated. Saving results...`
    ];

    let currentLogIndex = 0;

    function addLogLine() {
      if (currentLogIndex < logStatements.length) {
        const p = document.createElement('p');
        p.className = 'log-line';
        p.textContent = logStatements[currentLogIndex];
        terminal.appendChild(p);
        terminal.scrollTop = terminal.scrollHeight; // Auto scroll logs
        currentLogIndex++;
        
        // Varying speed for realistic typewriter terminal effect
        setTimeout(addLogLine, 350 + Math.random() * 200);
      } else {
        // Finished simulation, calculate results & update state
        const evaluatedDevice = evaluateDeviceLifecycle(brand, model, year, physical, functional);
        
        // Award assessment points!
        userPoints += 250; 

        if (isFirebaseEnabled && auth.currentUser) {
          // Write directly to Firestore (real-time listener updates state)
          const newDocRef = db.collection('devices').doc();
          activeActionDeviceId = newDocRef.id;

          newDocRef.set({
            name: evaluatedDevice.name,
            category: evaluatedDevice.category,
            brand: evaluatedDevice.brand,
            model: evaluatedDevice.model,
            purchaseYear: evaluatedDevice.purchaseYear,
            physicalCondition: evaluatedDevice.physicalCondition,
            functionalCondition: evaluatedDevice.functionalCondition,
            recommendation: evaluatedDevice.recommendation,
            value: evaluatedDevice.value,
            carbonOffset: evaluatedDevice.carbonOffset,
            checklistProgress: evaluatedDevice.checklistProgress,
            checklistItems: evaluatedDevice.checklistItems,
            ownerId: auth.currentUser.uid,
            createdAt: firebase.firestore.Timestamp.now()
          }).then(() => {
            saveState(); // Saves points
            showToast(`Assessment Complete! +250 points awarded.`, '🌱');
            
            setTimeout(() => {
              switchView('action-center');
              window.location.hash = 'action-center';
              resetWizard();
            }, 1000);
          }).catch(err => {
            console.error("Firestore save error, falling back locally:", err);
            // Local fallback if write fails
            devices.unshift(evaluatedDevice);
            activeActionDeviceId = evaluatedDevice.id;
            saveState();
            showToast(`Assessment Complete! +250 points awarded.`, '🌱');
            setTimeout(() => {
              switchView('action-center');
              window.location.hash = 'action-center';
              resetWizard();
            }, 1000);
          });
        } else {
          // Standard local storage fallback
          devices.unshift(evaluatedDevice);
          activeActionDeviceId = evaluatedDevice.id;
          saveState();

          showToast(`Assessment Complete! +250 points awarded.`, '🌱');

          setTimeout(() => {
            switchView('action-center');
            window.location.hash = 'action-center';
            resetWizard();
          }, 1000);
        }
      }
    }

    // Trigger typewriter sequences
    setTimeout(addLogLine, 400);
  }

  // ------------------------------------------------------------------------
  // 6. Action Center Renderer
  // ------------------------------------------------------------------------
  const selectDeviceDropdown = document.getElementById('action-device-select');
  const actionEmptyState = document.getElementById('action-empty-state');
  const actionGrid = document.getElementById('action-grid');

  function renderActionCenter(searchQuery = '') {
    // 1. Check if device array is empty
    if (devices.length === 0) {
      actionEmptyState.classList.remove('hidden');
      actionGrid.classList.add('hidden');
      document.getElementById('action-device-selector-container').classList.add('hidden');
      return;
    }

    actionEmptyState.classList.add('hidden');
    actionGrid.classList.remove('hidden');
    document.getElementById('action-device-selector-container').classList.remove('hidden');

    // 2. Populate Dropdown Select
    selectDeviceDropdown.innerHTML = '';
    devices.forEach(device => {
      const option = document.createElement('option');
      option.value = device.id;
      option.textContent = device.name;
      if (device.id === activeActionDeviceId) {
        option.selected = true;
      }
      selectDeviceDropdown.appendChild(option);
    });

    // 3. Gather Active Device Configuration
    const activeDevice = devices.find(d => d.id === activeActionDeviceId) || devices[0];
    activeActionDeviceId = activeDevice.id;

    // 4. Update Header Details
    document.getElementById('action-device-title').textContent = activeDevice.name;
    
    const recBadge = document.getElementById('action-rec-badge');
    recBadge.textContent = `${activeDevice.recommendation} PLAN`;
    recBadge.className = 'badge badge-large'; // reset
    if (activeDevice.recommendation === 'RESELL') recBadge.classList.add('badge-info');
    else if (activeDevice.recommendation === 'RECYCLE') recBadge.classList.add('badge-success');
    else if (activeDevice.recommendation === 'REPAIR') recBadge.classList.add('badge-warning');
    else if (activeDevice.recommendation === 'DONATE') recBadge.classList.add('badge-purple');

    // Metrics Values
    const payValue = activeDevice.value > 0 ? `$${activeDevice.value.toFixed(2)}` : 'Donate Cash';
    document.getElementById('action-metric-val').textContent = payValue;
    document.getElementById('action-metric-carbon').textContent = `${activeDevice.carbonOffset} kg CO₂e`;

    // 5. Render Checklist
    const chkListContainer = document.getElementById('action-checklist-list');
    chkListContainer.innerHTML = '';

    // Progress Bar Calcs
    const checkedCount = activeDevice.checklistItems.filter(item => item.checked).length;
    const totalChecks = activeDevice.checklistItems.length;
    const checklistPercentage = totalChecks > 0 ? Math.round((checkedCount / totalChecks) * 100) : 0;
    
    document.getElementById('chk-progress-num').textContent = `${checklistPercentage}%`;
    document.getElementById('chk-bar-fill').style.width = `${checklistPercentage}%`;

    // Render list elements
    activeDevice.checklistItems.forEach((item, index) => {
      const div = document.createElement('div');
      div.className = `checklist-item ${item.checked ? 'checked' : ''}`;
      div.innerHTML = `
        <input type="checkbox" id="chk-item-${index}" ${item.checked ? 'checked' : ''}>
        <div class="chk-details">
          <span class="chk-title">${item.text}</span>
          <span class="chk-desc">Task validation code: E-${index+1}00</span>
        </div>
      `;

      // Checkbox event listeners
      const checkbox = div.querySelector('input[type="checkbox"]');
      
      // Allow clicking entire row to toggle
      div.addEventListener('click', (e) => {
        if (e.target !== checkbox) {
          checkbox.checked = !checkbox.checked;
          checkbox.dispatchEvent(new Event('change'));
        }
      });

      checkbox.addEventListener('change', () => {
        item.checked = checkbox.checked;
        
        // Re-calculate local device progress values
        const newCheckedCount = activeDevice.checklistItems.filter(i => i.checked).length;
        const newProgress = Math.round((newCheckedCount / totalChecks) * 100);
        
        // Trigger completion rewards points on 100% resolution!
        const previouslyCompleted = activeDevice.checklistProgress === 100;
        activeDevice.checklistProgress = newProgress;

        if (newProgress === 100 && !previouslyCompleted) {
          userPoints += 500; // Complete circular cycle reward!
          showToast(`Circular loop resolved! +500 points awarded.`, '🎉');
        }

        if (isFirebaseEnabled && auth.currentUser) {
          db.collection('devices').doc(activeDevice.id).update({
            checklistItems: activeDevice.checklistItems,
            checklistProgress: newProgress
          }).then(() => {
            saveState(); // Saves points
          }).catch(err => {
            console.error("Error updating checklist in Firestore:", err);
            saveState();
            renderActionCenter();
          });
        } else {
          saveState();
          renderActionCenter(); // re-draw local fallback
        }
      });

      chkListContainer.appendChild(div);
    });

    // 6. Filter Verified Service Partners & markers based on action recommendation category
    const filteredPartners = PARTNERS.filter(partner => {
      const matchesCategory = (
        (activeDevice.recommendation === 'RESELL' && (partner.type === 'buyer' || partner.type === 'recycler')) ||
        (activeDevice.recommendation === 'RECYCLE' && partner.type === 'recycler') ||
        (activeDevice.recommendation === 'REPAIR' && partner.type === 'repair') ||
        (activeDevice.recommendation === 'DONATE' && (partner.type === 'donation' || partner.type === 'recycler'))
      );
      if (!matchesCategory) return false;

      if (searchQuery) {
        return (
          (partner.name || '').toLowerCase().includes(searchQuery) ||
          (partner.address || '').toLowerCase().includes(searchQuery) ||
          (partner.type || '').toLowerCase().includes(searchQuery)
        );
      }
      return true;
    });

    // Render list
    const partnerListContainer = document.getElementById('action-partner-list');
    partnerListContainer.innerHTML = '';
    
    filteredPartners.forEach(p => {
      const div = document.createElement('div');
      div.className = 'partner-card';
      div.innerHTML = `
        <div class="partner-info">
          <div class="partner-name-row">
            <span class="partner-name">${p.name}</span>
            <span class="badge ${p.badgeClass}">${p.type}</span>
          </div>
          <span class="partner-distance">${p.distance} • ${p.rating}</span>
          <span class="partner-meta">${p.address}</span>
        </div>
        <button class="btn btn-secondary btn-contact-partner" style="padding: 6px 12px; font-size: 12px;">Contact</button>
      `;
      
      div.querySelector('.btn-contact-partner').addEventListener('click', () => {
        showToast(`Simulating connection with ${p.name}...`, '📞');
      });

      partnerListContainer.appendChild(div);
    });

    // Draw Map Markers
    const markerOverlay = document.getElementById('large-map-markers');
    markerOverlay.innerHTML = '';
    
    filteredPartners.forEach(p => {
      const marker = document.createElement('div');
      marker.className = 'map-marker';
      marker.style.top = p.mapPos.top;
      marker.style.left = p.mapPos.left;
      
      let markerIcon = '🟢';
      if (p.type === 'buyer') markerIcon = '🟡';
      else if (p.type === 'repair') markerIcon = '🟣';
      else if (p.type === 'donation') markerIcon = '🟣';
      
      marker.textContent = markerIcon;
      marker.title = p.name;
      
      // Marker Click triggers informational message
      marker.addEventListener('click', () => {
        showToast(`Selected Partner: ${p.name}`, '📍');
      });

      markerOverlay.appendChild(marker);
    });
  }

  // Dropdown select change handler
  selectDeviceDropdown.addEventListener('change', (e) => {
    activeActionDeviceId = e.target.value;
    renderActionCenter();
  });

  // ------------------------------------------------------------------------
  // 7. Eco-Impact Hub Controller
  // ------------------------------------------------------------------------
  function renderImpactHub() {
    const totalCarbon = devices.reduce((sum, d) => sum + d.carbonOffset, 0);

    // Calculate Equivalency Formulas
    // 1 kg CO2 offset is roughly = 2.47 miles driven by average gasoline car
    const carMiles = Math.round(totalCarbon * 2.47);
    // 1 kg CO2 offset is roughly = 0.046 trees seedlings grown for 10 years
    const treesGrown = (totalCarbon * 0.0456).toFixed(1);
    // 1 kg CO2 offset is roughly = 0.12 days home energy usage
    const homeEnergyDays = (totalCarbon * 0.1215).toFixed(1);

    document.getElementById('comp-miles').textContent = `${carMiles.toLocaleString()} miles`;
    document.getElementById('comp-trees').textContent = `${treesGrown} trees`;
    document.getElementById('comp-homes').textContent = `${homeEnergyDays} days`;

    // Sync Points Value
    document.getElementById('impact-points-val').textContent = userPoints.toLocaleString();
    document.getElementById('leaderboard-user-pts').textContent = `${userPoints.toLocaleString()} pts`;
  }

  // Claim Vouchers click handler
  const btnClaims = document.querySelectorAll('.btn-claim');
  btnClaims.forEach(btn => {
    btn.addEventListener('click', () => {
      const cost = parseInt(btn.getAttribute('data-cost'));
      const reward = btn.getAttribute('data-reward');

      if (userPoints >= cost) {
        userPoints -= cost;
        saveState();
        renderImpactHub();
        
        // Sync points headers
        document.getElementById('header-points-val').textContent = userPoints.toLocaleString();
        
        showToast(`Claimed Successfully: ${reward}! Coupon code: E-LOOP-VAL`, '🎟️');
      } else {
        showToast(`Insufficient Eco-Points! You need ${cost - userPoints} more points to claim.`, '❌');
      }
    });
  });

  // ------------------------------------------------------------------------
  // 8. Global Toast / Theme Toggle
  // ------------------------------------------------------------------------
  function showToast(message, icon = '✅') {
    const toast = document.getElementById('toast-notification');
    const toastText = document.getElementById('toast-text');
    const toastIcon = toast.querySelector('.toast-icon');

    toastText.textContent = message;
    if (toastIcon) {
      toastIcon.textContent = icon;
    }

    toast.classList.remove('hidden');

    // Autohide after 3.5 seconds
    setTimeout(() => {
      toast.classList.add('hidden');
    }, 3500);
  }

  // Theme Toggler Simulation
  const themeToggleBtn = document.querySelector('.theme-toggle');
  if (themeToggleBtn) {
    themeToggleBtn.addEventListener('click', () => {
      document.body.classList.toggle('light-theme');
      
      const isLight = document.body.classList.contains('light-theme');
      themeToggleBtn.title = isLight ? 'Switch to Dark Mode' : 'Switch to Light Mode';
      
      showToast(
        isLight ? 'Switched to Light theme styling (Hackathon Demo)' : 'Switched to Premium Dark theme styling', 
        isLight ? '☀️' : '🌙'
      );
    });
  }

  // ------------------------------------------------------------------------
  // Search Input Handler
  // ------------------------------------------------------------------------
  const searchInput = document.querySelector('.search-box input');
  const searchIcon = document.querySelector('.search-box svg');

  function executeSearch(query) {
    if (!query) {
      const activeNav = document.querySelector('.nav-item.active');
      const activeView = activeNav ? activeNav.getAttribute('data-view') : 'dashboard';
      if (activeView === 'dashboard') renderDashboard();
      else if (activeView === 'action-center') renderActionCenter();
      return;
    }

    // 1. Check if query matches any device
    const matchedDevice = devices.find(d => 
      (d.name || '').toLowerCase().includes(query) ||
      (d.brand || '').toLowerCase().includes(query) ||
      (d.model || '').toLowerCase().includes(query)
    );

    // 2. Check if query matches any partner
    const matchedPartner = PARTNERS.find(p => 
      (p.name || '').toLowerCase().includes(query) ||
      (p.type || '').toLowerCase().includes(query) ||
      (p.address || '').toLowerCase().includes(query)
    );

    if (matchedDevice) {
      switchView('dashboard');
      // Restore query input text (switchView clears it)
      const input = document.querySelector('.search-box input');
      if (input) input.value = query;
      renderDashboard(query);
      activeActionDeviceId = matchedDevice.id; // Sync active action device
      return;
    }

    if (matchedPartner) {
      switchView('action-center');
      // Restore query input text (switchView clears it)
      const input = document.querySelector('.search-box input');
      if (input) input.value = query;
      renderActionCenter(query);
      return;
    }

    // Fallback: search in current view
    const activeNav = document.querySelector('.nav-item.active');
    const activeView = activeNav ? activeNav.getAttribute('data-view') : 'dashboard';
    if (activeView === 'dashboard') {
      renderDashboard(query);
    } else if (activeView === 'action-center') {
      renderActionCenter(query);
    }
  }

  if (searchInput) {
    // 1. Live search as you type
    searchInput.addEventListener('input', (e) => {
      const query = e.target.value.toLowerCase().trim();
      executeSearch(query);
    });

    // 2. Search when pressing 'Enter'
    searchInput.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') {
        e.preventDefault();
        const query = e.target.value.toLowerCase().trim();
        executeSearch(query);
        showToast(`Searching for "${query}"...`, '🔍');
      }
    });
  }

  if (searchIcon && searchInput) {
    // 3. Search when clicking the magnifying glass icon
    searchIcon.addEventListener('click', () => {
      const query = searchInput.value.toLowerCase().trim();
      executeSearch(query);
      showToast(`Searching for "${query}"...`, '🔍');
    });
  }

  // ------------------------------------------------------------------------
  // 9. Initial Load & Firebase Authentication Sync
  // ------------------------------------------------------------------------
  function initializeAppData() {
    if (isFirebaseEnabled) {
      // 1. Sign in anonymously
      auth.signInAnonymously()
        .then((userCredential) => {
          const user = userCredential.user;
          console.log("Logged in anonymously as:", user.uid);
          
          // 2. Load User Points from Firestore or default
          db.collection('users').doc(user.uid).get().then(doc => {
            if (doc.exists) {
              userPoints = doc.data().points || 4850;
            } else {
              db.collection('users').doc(user.uid).set({ points: userPoints });
            }
            document.getElementById('header-points-val').textContent = userPoints.toLocaleString();
            document.getElementById('leaderboard-user-pts').textContent = `${userPoints.toLocaleString()} pts`;
          });

          // 3. Real-time Sync of Devices collection
          db.collection('devices')
            .where('ownerId', '==', user.uid)
            .orderBy('createdAt', 'desc')
            .onSnapshot((snapshot) => {
              let firestoreDevices = [];
              snapshot.forEach((doc) => {
                firestoreDevices.push({ id: doc.id, ...doc.data() });
              });

              if (firestoreDevices.length > 0) {
                devices = firestoreDevices;
              } else {
                // If cloud is empty, seed defaults
                DEFAULT_DEVICES.forEach((dev) => {
                  db.collection('devices').doc(dev.id).set({
                    name: dev.name,
                    category: dev.category,
                    brand: dev.brand,
                    model: dev.model,
                    purchaseYear: dev.purchaseYear,
                    physicalCondition: dev.physicalCondition,
                    functionalCondition: dev.functionalCondition,
                    recommendation: dev.recommendation,
                    value: dev.value,
                    carbonOffset: dev.carbonOffset,
                    checklistProgress: dev.checklistProgress,
                    checklistItems: dev.checklistItems,
                    ownerId: user.uid,
                    createdAt: firebase.firestore.Timestamp.now()
                  });
                });
                devices = DEFAULT_DEVICES;
              }

              // Set active action device if not already set
              if (!activeActionDeviceId && devices.length > 0) {
                activeActionDeviceId = devices[0].id;
              }

              renderDashboard();
              renderActionCenter();
              renderImpactHub();
            }, (error) => {
              console.error("Firestore sync failed, using localStorage fallback.", error);
              loadLocalFallback();
            });
        })
        .catch((error) => {
          console.error("Firebase auth failed, running locally.", error);
          loadLocalFallback();
        });
    } else {
      loadLocalFallback();
    }
  }

  function loadLocalFallback() {
    renderDashboard();
    renderActionCenter();
    renderImpactHub();
  }

  initializeAppData();
});
