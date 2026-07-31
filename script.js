/* ==========================================================================
   RESCUENET AI - MASTER INTERACTIVE LOGIC & ENGINE
   Theme: AI for Disaster Management & Emergency Response
   Architecture: Pure HTML + CSS + JavaScript
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {
  // Initialize Lucide Icons
  if (window.lucide) {
    lucide.createIcons();
  }

  // --------------------------------------------------------------------------
  // 1. SYSTEM STATE & CONSTANTS
  // --------------------------------------------------------------------------
  const APP_STATE = {
    theme: localStorage.getItem('rescuenet_theme') || 'dark',
    activeFilter: 'all',
    dashboardSearchQuery: '',
    mapInstance: null,
    gaiaChatHistory: [],
    isGaiaThinking: false,
    usgsData: []
  };

  // Set initial theme attribute
  document.documentElement.setAttribute('data-theme', APP_STATE.theme);

  // --------------------------------------------------------------------------
  // 2. LOADING SCREEN SEQUENCE
  // --------------------------------------------------------------------------
  const loadingScreen = document.getElementById('loading-screen');
  const loadingBarFill = document.getElementById('loading-bar-fill');
  const loadingStatusText = document.getElementById('loading-status-text');
  const loadingPercentage = document.getElementById('loading-percentage');

  const loadingSteps = [
    { text: "Connecting to Global Satellite Telemetry...", progress: 25 },
    { text: "Ingesting USGS Seismic Stream...", progress: 55 },
    { text: "Initializing Gaia AI Neural Models...", progress: 85 },
    { text: "Grid Operational. System Ready.", progress: 100 }
  ];

  let currentStep = 0;
  const loadingInterval = setInterval(() => {
    if (currentStep < loadingSteps.length) {
      const step = loadingSteps[currentStep];
      loadingBarFill.style.width = `${step.progress}%`;
      loadingStatusText.textContent = step.text;
      loadingPercentage.textContent = `${step.progress}%`;
      currentStep++;
    } else {
      clearInterval(loadingInterval);
      setTimeout(() => {
        loadingScreen.classList.add('fade-out');
      }, 400);
    }
  }, 350);

  // --------------------------------------------------------------------------
  // 3. CUSTOM CURSOR LOGIC
  // --------------------------------------------------------------------------
  const cursorDot = document.getElementById('cursor-dot');
  const cursorRing = document.getElementById('cursor-ring');

  if (cursorDot && cursorRing && window.innerWidth > 1024) {
    let mouseX = 0, mouseY = 0;
    let ringX = 0, ringY = 0;

    window.addEventListener('mousemove', (e) => {
      mouseX = e.clientX;
      mouseY = e.clientY;
      cursorDot.style.left = `${mouseX}px`;
      cursorDot.style.top = `${mouseY}px`;
    });

    function renderCursorRing() {
      ringX += (mouseX - ringX) * 0.2;
      ringY += (mouseY - ringY) * 0.2;
      cursorRing.style.left = `${ringX}px`;
      cursorRing.style.top = `${ringY}px`;
      requestAnimationFrame(renderCursorRing);
    }
    renderCursorRing();

    // Hover expansions for interactive elements
    const interactiveElements = document.querySelectorAll('a, button, input, select, textarea, .glass-card, .dash-card');
    interactiveElements.forEach(el => {
      el.addEventListener('mouseenter', () => cursorRing.classList.add('expand'));
      el.addEventListener('mouseleave', () => cursorRing.classList.remove('expand'));
    });
  }

  // --------------------------------------------------------------------------
  // 4. SCROLL PROGRESS BAR & BACK TO TOP
  // --------------------------------------------------------------------------
  const scrollProgressBar = document.getElementById('scroll-progress');
  const backToTopBtn = document.getElementById('back-to-top');

  window.addEventListener('scroll', () => {
    const totalHeight = document.documentElement.scrollHeight - window.innerHeight;
    const progress = (window.scrollY / totalHeight) * 100;
    if (scrollProgressBar) scrollProgressBar.style.width = `${progress}%`;

    if (backToTopBtn) {
      if (window.scrollY > 400) {
        backToTopBtn.style.opacity = '1';
        backToTopBtn.style.pointerEvents = 'auto';
      } else {
        backToTopBtn.style.opacity = '0';
        backToTopBtn.style.pointerEvents = 'none';
      }
    }
  });

  if (backToTopBtn) {
    backToTopBtn.addEventListener('click', () => {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }

  // --------------------------------------------------------------------------
  // 4B. MOBILE NAVIGATION DRAWER
  // --------------------------------------------------------------------------
  const mobileMenuToggleBtn = document.getElementById('mobile-menu-toggle');
  const mobileDrawer = document.getElementById('mobile-drawer');

  if (mobileMenuToggleBtn && mobileDrawer) {
    const menuIcon = mobileMenuToggleBtn.querySelector('.menu-icon');
    const closeIcon = mobileMenuToggleBtn.querySelector('.close-icon');

    function openMobileMenu() {
      mobileDrawer.classList.remove('hidden');
      if (menuIcon) menuIcon.classList.add('hidden');
      if (closeIcon) closeIcon.classList.remove('hidden');
      document.body.style.overflow = 'hidden';
    }

    function closeMobileMenu() {
      mobileDrawer.classList.add('hidden');
      if (menuIcon) menuIcon.classList.remove('hidden');
      if (closeIcon) closeIcon.classList.add('hidden');
      document.body.style.overflow = '';
    }

    // Ensure initial state: drawer is closed, hamburger menu icon is shown
    closeMobileMenu();

    mobileMenuToggleBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      if (mobileDrawer.classList.contains('hidden')) {
        openMobileMenu();
      } else {
        closeMobileMenu();
      }
    });

    // Close when clicking any mobile link
    const mobileLinks = mobileDrawer.querySelectorAll('.mobile-link');
    mobileLinks.forEach(link => {
      link.addEventListener('click', () => {
        closeMobileMenu();
      });
    });

    // Close when clicking outside drawer
    document.addEventListener('click', (e) => {
      if (!mobileDrawer.classList.contains('hidden') &&
          !mobileDrawer.contains(e.target) &&
          !mobileMenuToggleBtn.contains(e.target)) {
        closeMobileMenu();
      }
    });

    // Close when pressing Escape
    window.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && !mobileDrawer.classList.contains('hidden')) {
        closeMobileMenu();
      }
    });
  }

  // --------------------------------------------------------------------------
  // 5. THEME TOGGLE (LIGHT / DARK)
  // --------------------------------------------------------------------------
  const themeToggleBtn = document.getElementById('theme-toggle');
  if (themeToggleBtn) {
    themeToggleBtn.addEventListener('click', () => {
      APP_STATE.theme = APP_STATE.theme === 'dark' ? 'light' : 'dark';
      document.documentElement.setAttribute('data-theme', APP_STATE.theme);
      localStorage.setItem('rescuenet_theme', APP_STATE.theme);
      showToast(`Switched to ${APP_STATE.theme.toUpperCase()} theme`, 'info');
    });
  }

  // --------------------------------------------------------------------------
  // 6. HERO RADAR CANVAS ANIMATION
  // --------------------------------------------------------------------------
  const radarCanvas = document.getElementById('hero-radar-canvas');
  if (radarCanvas) {
    const ctx = radarCanvas.getContext('2d');
    let angle = 0;

    // Simulated radar ping points
    const pings = [
      { r: 0.45, a: 0.8, level: 'crit', label: 'Wildfire Front' },
      { r: 0.7, a: 2.4, level: 'warn', label: 'Flash Flood' },
      { r: 0.3, a: 4.1, level: 'info', label: 'UAV Swarm 4' },
      { r: 0.85, a: 5.5, level: 'warn', label: 'Seismic Anomaly' }
    ];

    function drawRadar() {
      const w = radarCanvas.width;
      const h = radarCanvas.height;
      const cX = w / 2;
      const cY = h / 2;
      const maxR = Math.min(cX, cY) - 15;

      ctx.clearRect(0, 0, w, h);

      // Draw Grid Concentric Rings
      ctx.strokeStyle = 'rgba(0, 242, 254, 0.15)';
      ctx.lineWidth = 1;
      for (let i = 1; i <= 4; i++) {
        ctx.beginPath();
        ctx.arc(cX, cY, (maxR / 4) * i, 0, Math.PI * 2);
        ctx.stroke();
      }

      // Draw Crosshair Axes
      ctx.beginPath();
      ctx.moveTo(cX - maxR, cY); ctx.lineTo(cX + maxR, cY);
      ctx.moveTo(cX, cY - maxR); ctx.lineTo(cX, cY + maxR);
      ctx.stroke();

      // Draw Radar Sweep Line with Gradient Fill
      angle += 0.02;
      if (angle > Math.PI * 2) angle = 0;

      ctx.save();
      ctx.translate(cX, cY);
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.arc(0, 0, maxR, angle - 0.3, angle);
      ctx.closePath();

      const sweepGrad = ctx.createRadialGradient(0, 0, 0, 0, 0, maxR);
      sweepGrad.addColorStop(0, 'rgba(0, 242, 254, 0.4)');
      sweepGrad.addColorStop(1, 'rgba(0, 242, 254, 0.02)');
      ctx.fillStyle = sweepGrad;
      ctx.fill();

      // Sweep Line
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(Math.cos(angle) * maxR, Math.sin(angle) * maxR);
      ctx.strokeStyle = '#00f2fe';
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.restore();

      // Draw Ping Dots
      pings.forEach(p => {
        const px = cX + Math.cos(p.a) * (maxR * p.r);
        const py = cY + Math.sin(p.a) * (maxR * p.r);

        ctx.beginPath();
        ctx.arc(px, py, 4, 0, Math.PI * 2);
        if (p.level === 'crit') ctx.fillStyle = '#ef4444';
        else if (p.level === 'warn') ctx.fillStyle = '#f59e0b';
        else ctx.fillStyle = '#10b981';
        ctx.fill();

        // Pulsing Ring around pings
        ctx.beginPath();
        ctx.arc(px, py, 8 + Math.sin(Date.now() / 200) * 3, 0, Math.PI * 2);
        ctx.strokeStyle = ctx.fillStyle;
        ctx.lineWidth = 1;
        ctx.stroke();
      });

      requestAnimationFrame(drawRadar);
    }
    drawRadar();

    const radarRescanBtn = document.getElementById('radar-toggle-scan');
    if (radarRescanBtn) {
      radarRescanBtn.addEventListener('click', () => {
        showToast('Satellite Radar rescanning sector coordinates...', 'info');
      });
    }
  }

  // --------------------------------------------------------------------------
  // 7. EMERGENCY SOS MODAL & GLOBAL SEARCH MODAL
  // --------------------------------------------------------------------------
  const sosModal = document.getElementById('sos-modal');
  const sosTriggers = [document.getElementById('sos-trigger'), document.getElementById('hero-sos-btn')];
  const sosCloseBtn = document.getElementById('sos-modal-close');
  const sosCancelBtn = document.getElementById('sos-cancel');
  const sosForm = document.getElementById('sos-form');

  sosTriggers.forEach(btn => {
    if (btn) {
      btn.addEventListener('click', () => {
        sosModal.classList.add('active');
        sosModal.setAttribute('aria-hidden', 'false');
      });
    }
  });

  function closeSosModal() {
    sosModal.classList.remove('active');
    sosModal.setAttribute('aria-hidden', 'true');
  }

  if (sosCloseBtn) sosCloseBtn.addEventListener('click', closeSosModal);
  if (sosCancelBtn) sosCancelBtn.addEventListener('click', closeSosModal);

  if (sosForm) {
    sosForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const location = document.getElementById('sos-location').value;
      closeSosModal();
      showToast(`CRITICAL SOS SIGNAL TRANSMITTED to ${location}! RescueNet UAVs dispatched.`, 'danger');
      sosForm.reset();
    });
  }

  // GPS Detect Button
  const sosGeoBtn = document.getElementById('sos-geo-btn');
  if (sosGeoBtn) {
    sosGeoBtn.addEventListener('click', () => {
      if (navigator.geolocation) {
        sosGeoBtn.textContent = 'Detecting...';
        navigator.geolocation.getCurrentPosition(
          (pos) => {
            const lat = pos.coords.latitude.toFixed(4);
            const lng = pos.coords.longitude.toFixed(4);
            document.getElementById('sos-location').value = `${lat} N, ${lng} W (GPS Detected)`;
            sosGeoBtn.innerHTML = '<i data-lucide="check"></i> Found';
            if (window.lucide) lucide.createIcons();
          },
          () => {
            showToast('GPS permission denied or unavailable. Please enter coordinates manually.', 'warning');
            sosGeoBtn.innerHTML = '<i data-lucide="crosshair"></i> GPS';
          }
        );
      }
    });
  }

  // Global Search Modal (Ctrl + K)
  const searchModal = document.getElementById('search-modal');
  const searchTriggerBtn = document.getElementById('search-trigger');
  const searchCloseBtn = document.getElementById('search-modal-close');
  const searchInput = document.getElementById('global-search-input');
  const searchResultsContainer = document.getElementById('search-results-container');

  function openSearchModal() {
    if (!searchModal) return;
    searchModal.classList.add('active');
    searchModal.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
    if (searchInput) {
      setTimeout(() => searchInput.focus(), 100);
    }
  }

  function closeSearchModal() {
    if (!searchModal) return;
    searchModal.classList.remove('active');
    searchModal.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
  }

  window.closeSearchModal = closeSearchModal;

  if (searchTriggerBtn) searchTriggerBtn.addEventListener('click', openSearchModal);
  if (searchCloseBtn) searchCloseBtn.addEventListener('click', closeSearchModal);

  window.addEventListener('keydown', (e) => {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
      e.preventDefault();
      if (searchModal && searchModal.classList.contains('active')) {
        closeSearchModal();
      } else {
        openSearchModal();
      }
    }
    if (e.key === 'Escape' && searchModal && searchModal.classList.contains('active')) {
      closeSearchModal();
    }
  });

  if (searchModal) {
    searchModal.addEventListener('click', (e) => {
      if (e.target === searchModal) closeSearchModal();
    });
  }

  // Search indexing data
  const SEARCH_DATABASE = [
    { title: 'Northern Forest Wildfire', category: 'Crisis Hotspot', link: '#dashboard', desc: 'Category 4 Active Wildfire Front in Sierra Zone.' },
    { title: 'Coastal Storm Surge', category: 'Crisis Hotspot', link: '#dashboard', desc: 'Category 3 Hurricane Evacuation Order.' },
    { title: 'Seismic Tremor Grid', category: 'Live Radar', link: '#live-data', desc: 'USGS Real-Time Earthquake telemetry feed.' },
    { title: 'Gaia AI Emergency Assistant', category: 'AI Assistant', link: '#gaia-ai', desc: 'Autonomous environmental & disaster mitigation assistant.' },
    { title: 'Autonomous UAV Swarms', category: 'Technology', link: '#features', desc: 'Self-routing search and rescue drones.' },
    { title: 'Off-Grid Mesh Communications', category: 'System Architecture', link: '#faq', desc: 'Bluetooth & LoRa zero-latency mesh networking.' }
  ];

  if (searchInput) {
    searchInput.addEventListener('input', (e) => {
      const query = e.target.value.toLowerCase().trim();
      if (!query) {
        searchResultsContainer.innerHTML = `
          <div class="search-placeholder">
            <p>Type to search across RescueNet AI systems...</p>
          </div>
        `;
        return;
      }

      const results = SEARCH_DATABASE.filter(item => 
        item.title.toLowerCase().includes(query) || 
        item.desc.toLowerCase().includes(query) ||
        item.category.toLowerCase().includes(query)
      );

      if (results.length === 0) {
        searchResultsContainer.innerHTML = `<div class="search-placeholder"><p>No system records matching "${query}"</p></div>`;
      } else {
        searchResultsContainer.innerHTML = results.map(item => `
          <div class="search-result-item" onclick="closeSearchModal(); window.location.href='${item.link}';">
            <div>
              <strong>${item.title}</strong>
              <div style="font-size:0.8rem; color:var(--text-muted);">${item.desc}</div>
            </div>
            <span class="chip">${item.category}</span>
          </div>
        `).join('');
      }
    });
  }

  // Quick chips in search
  document.querySelectorAll('.chip[data-search-term]').forEach(chip => {
    chip.addEventListener('click', () => {
      const term = chip.getAttribute('data-search-term');
      if (searchInput) {
        searchInput.value = term;
        searchInput.dispatchEvent(new Event('input'));
      }
    });
  });

  // --------------------------------------------------------------------------
  // 8. CRISIS COMMAND DASHBOARD & RESOURCE SIMULATOR
  // --------------------------------------------------------------------------
  const CRISIS_HOTSPOTS = [
    {
      id: 1,
      type: 'wildfire',
      typeLabel: 'Wildfire Front',
      title: 'Sierra National Forest Firestorm',
      location: 'California, USA • Sector 4-B',
      severity: 'critical',
      severityLabel: 'Level 4 Critical',
      metrics: { riskIndex: '94.8 / 100', windSpeed: '38 mph NW', uavDeployed: '8 UAVs' }
    },
    {
      id: 2,
      type: 'flood',
      typeLabel: 'Coastal Flood Surge',
      title: 'East Coast Inundation Zone',
      location: 'Florida Coastline • Sector 2-C',
      severity: 'high',
      severityLabel: 'Level 3 High',
      metrics: { riskIndex: '78.2 / 100', surgeDepth: '4.2 Meters', uavDeployed: '5 UAVs' }
    },
    {
      id: 3,
      type: 'earthquake',
      typeLabel: 'Seismic Collapse Risk',
      title: 'Honshu Faultline Aftershock Array',
      location: 'Japan Trench • Sector 7-A',
      severity: 'critical',
      severityLabel: 'M6.4 Earthquake',
      metrics: { riskIndex: '91.0 / 100', depth: '18.4 km', uavDeployed: '12 UAVs' }
    },
    {
      id: 4,
      type: 'storm',
      typeLabel: 'Super Typhoon',
      title: 'Category 4 Typhoon Barrier',
      location: 'Luzon Strait • Sector 1-D',
      severity: 'high',
      severityLabel: 'Level 3 High',
      metrics: { riskIndex: '82.5 / 100', windGusts: '145 mph', uavDeployed: '6 UAVs' }
    }
  ];

  const dashGridContainer = document.getElementById('dash-grid-container');
  const dashSearchInput = document.getElementById('dash-search-input');
  const dashFilterTabs = document.getElementById('dash-filter-tabs');

  function renderDashboardCards() {
    if (!dashGridContainer) return;

    let filtered = CRISIS_HOTSPOTS.filter(item => {
      const matchesFilter = APP_STATE.activeFilter === 'all' || item.type === APP_STATE.activeFilter;
      const matchesSearch = item.title.toLowerCase().includes(APP_STATE.dashboardSearchQuery) ||
                            item.location.toLowerCase().includes(APP_STATE.dashboardSearchQuery) ||
                            item.typeLabel.toLowerCase().includes(APP_STATE.dashboardSearchQuery);
      return matchesFilter && matchesSearch;
    });

    if (filtered.length === 0) {
      dashGridContainer.innerHTML = `
        <div class="glass-card text-center" style="grid-column: 1 / -1; padding: 48px;">
          <h3>No crisis records found matching criteria</h3>
          <p style="color: var(--text-muted); margin-top:8px;">Try clearing filters or search query.</p>
        </div>
      `;
      return;
    }

    dashGridContainer.innerHTML = filtered.map(item => `
      <div class="dash-card glass-card hover-lift">
        <div class="dash-card-header">
          <span class="crisis-type-badge ${item.type}">
            <i data-lucide="${item.type === 'wildfire' ? 'flame' : item.type === 'earthquake' ? 'activity' : item.type === 'flood' ? 'waves' : 'wind'}"></i>
            ${item.typeLabel}
          </span>
          <span class="threat-level-indicator ${item.severity}">${item.severityLabel}</span>
        </div>

        <h3>${item.title}</h3>
        <div class="dash-card-location">
          <i data-lucide="map-pin" style="width:14px;"></i> ${item.location}
        </div>

        <div class="dash-card-metrics">
          <div class="metric-box">
            <label>AI RISK INDEX</label>
            <span class="danger-color">${item.metrics.riskIndex}</span>
          </div>
          <div class="metric-box">
            <label>ACTIVE ASSETS</label>
            <span class="accent-color">${item.metrics.uavDeployed}</span>
          </div>
        </div>

        <div class="dash-card-actions">
          <button class="btn btn-primary btn-sm btn-block" onclick="triggerDispatchAction('${item.title}')">
            <i data-lucide="send"></i> Dispatch UAVs
          </button>
        </div>
      </div>
    `).join('');

    if (window.lucide) lucide.createIcons();
  }

  renderDashboardCards();

  if (dashFilterTabs) {
    dashFilterTabs.addEventListener('click', (e) => {
      if (e.target.classList.contains('dash-tab')) {
        dashFilterTabs.querySelectorAll('.dash-tab').forEach(t => t.classList.remove('active'));
        e.target.classList.add('active');
        APP_STATE.activeFilter = e.target.getAttribute('data-filter');
        renderDashboardCards();
      }
    });
  }

  if (dashSearchInput) {
    dashSearchInput.addEventListener('input', (e) => {
      APP_STATE.dashboardSearchQuery = e.target.value.toLowerCase().trim();
      renderDashboardCards();
    });
  }

  window.triggerDispatchAction = function(title) {
    showToast(`Autonomous UAV Armada dispatched to ${title}!`, 'success');
  };

  // Resource Simulator Execution
  const simExecuteBtn = document.getElementById('sim-execute-btn');
  const simLogBox = document.getElementById('sim-log-box');
  const simDeployStatus = document.getElementById('sim-deploy-status');

  if (simExecuteBtn && simLogBox) {
    simExecuteBtn.addEventListener('click', () => {
      const targetZone = document.getElementById('sim-target-zone').selectedOptions[0].text;
      const assetPackage = document.getElementById('sim-asset-type').selectedOptions[0].text;

      const timeStr = new Date().toLocaleTimeString();

      simDeployStatus.innerHTML = '<span class="chip-dot active"></span> Deploying Assets...';

      const entry1 = document.createElement('div');
      entry1.className = 'log-entry action';
      entry1.innerHTML = `<span class="log-time">[${timeStr}]</span> Transmitting dispatch protocol to ${targetZone}...`;
      simLogBox.prepend(entry1);

      setTimeout(() => {
        const entry2 = document.createElement('div');
        entry2.className = 'log-entry success';
        entry2.innerHTML = `<span class="log-time">[${new Date().toLocaleTimeString()}]</span> SUCCESS: ${assetPackage} launched and synchronized with RescueNet Mesh.`;
        simLogBox.prepend(entry2);
        simDeployStatus.innerHTML = '<span class="chip-dot idle"></span> Sector Secured';
        showToast(`Simulator Dispatch Complete for ${targetZone}!`, 'success');
      }, 1200);
    });
  }

  // --------------------------------------------------------------------------
  // 9. LIVE USGS EARTHQUAKE LEAFLET MAP
  // --------------------------------------------------------------------------
  const mapContainer = document.getElementById('leaflet-map');
  const mapUpdatedTime = document.getElementById('map-updated-time');

  if (mapContainer && window.L) {
    APP_STATE.mapInstance = L.map('leaflet-map').setView([20, 0], 2);

    // Dark Map Tiles from CartoDB
    L.tileLayer('https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png', {
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors &copy; <a href="https://carto.com/attributions">CARTO</a>',
      subdomains: 'abcd',
      maxZoom: 19
    }).addTo(APP_STATE.mapInstance);

    // Fetch USGS Earthquake GeoJSON Feed
    async function loadUSGSData() {
      if (mapUpdatedTime) mapUpdatedTime.textContent = 'Fetching USGS feed...';

      try {
        const res = await fetch('https://earthquake.usgs.gov/earthquakes/feed/v1.0/summary/all_day.geojson');
        const data = await res.json();
        APP_STATE.usgsData = data.features || [];

        plotEarthquakes(APP_STATE.usgsData);
        if (mapUpdatedTime) mapUpdatedTime.textContent = `Updated: ${new Date().toLocaleTimeString()}`;
      } catch (err) {
        console.warn('USGS Feed fetch failed, using fallback seismic dataset.', err);
        // Fallback seismic dataset
        const fallbackFeatures = [
          { properties: { mag: 6.2, place: "Off the coast of Honshu, Japan", time: Date.now() }, geometry: { coordinates: [142.3, 38.2, 24] } },
          { properties: { mag: 5.4, place: "Southern California Fault, USA", time: Date.now() - 3600000 }, geometry: { coordinates: [-117.2, 34.1, 12] } },
          { properties: { mag: 4.8, place: "Central Chile Seismic Zone", time: Date.now() - 7200000 }, geometry: { coordinates: [-70.6, -33.4, 30] } },
          { properties: { mag: 6.8, place: "Mindanao, Philippines", time: Date.now() - 10800000 }, geometry: { coordinates: [125.1, 7.1, 18] } }
        ];
        plotEarthquakes(fallbackFeatures);
        if (mapUpdatedTime) mapUpdatedTime.textContent = 'Live Feed Offline (Fallback Data)';
      }
    }

    function plotEarthquakes(features) {
      features.slice(0, 50).forEach(quake => {
        const coords = quake.geometry.coordinates;
        const lat = coords[1];
        const lng = coords[0];
        const depth = coords[2];
        const mag = quake.properties.mag || 3.0;
        const place = quake.properties.place || 'Unknown Region';

        let color = '#38bdf8';
        if (mag >= 6.5) color = '#ef4444';
        else if (mag >= 5.5) color = '#f97316';
        else if (mag >= 4.0) color = '#f59e0b';

        const circle = L.circleMarker([lat, lng], {
          radius: Math.max(mag * 2.5, 5),
          fillColor: color,
          color: '#fff',
          weight: 1,
          opacity: 0.9,
          fillOpacity: 0.7
        }).addTo(APP_STATE.mapInstance);

        const popupContent = `
          <div style="font-family:'Plus Jakarta Sans',sans-serif; padding:4px;">
            <strong style="color:${color}; font-size:1.1rem;">Magnitude ${mag} Earthquake</strong>
            <div style="margin:6px 0; font-size:0.85rem; color:#cbd5e1;">📍 ${place}</div>
            <div style="font-size:0.8rem; color:#94a3b8;">Depth: ${depth} km</div>
            <div style="margin-top:8px; font-size:0.75rem; color:#00f2fe; font-weight:700;">
              RESCUENET AI Advisory: ${mag >= 6.0 ? 'CRITICAL - UAV Recon Recommended' : 'MONITORING NORMAL'}
            </div>
          </div>
        `;
        circle.bindPopup(popupContent);
      });
    }

    loadUSGSData();

    const refreshMapBtn = document.getElementById('refresh-map-btn');
    if (refreshMapBtn) {
      refreshMapBtn.addEventListener('click', () => {
        loadUSGSData();
        showToast('Refreshing live seismic telemetry feed...', 'info');
      });
    }
  }

  // --------------------------------------------------------------------------
  // 10. GAIA AI CHATBOT ENGINE
  // --------------------------------------------------------------------------
  const chatMessagesContainer = document.getElementById('chat-messages');
  const chatForm = document.getElementById('chat-form');
  const chatInput = document.getElementById('chat-input');
  const chatClearBtn = document.getElementById('chat-clear-btn');
  const gaiaStatusIndicator = document.getElementById('gaia-status-indicator');

  // Offline Knowledge Base for Fallback
  const OFFLINE_KNOWLEDGE_BASE = {
    hurricane: `### 🌀 Category 4 & 5 Hurricane Preparedness Protocol

1. **Immediate Structural Evacuation**: Move to designated reinforced shelter zones. Stay clear of windows and exterior walls.
2. **Emergency Power & Water**: Store 1 gallon of potable water per person per day for at least 7 days.
3. **RescueNet Mesh Radio**: Keep your mobile device connected to local Bluetooth/LoRa RescueNet mesh nodes.
4. **Flood Elevation**: Seek upper-floor sanctuary if storm surge exceeds local sea wall levels.`,

    drone: `### 🚁 Autonomous UAV Search & Rescue Tactics

RescueNet AI deploys self-routing UAV armadas equipped with:
- **Thermal Forward-Looking Infrared (FLIR)** sensors capable of detecting human body heat through dense canopy or flood debris.
- **Acoustic Rescue Microphones** designed to isolate human distress cries over roaring wind or raging waters.
- **Drop-Kits**: Defibrillators, tourniquets, satellite beacons, and emergency drinking water.`,

    wildfire: `### 🔥 Wildfire Containment Strategies

1. **Defensible Space Creation**: Clear all combustible brush and vegetation within a 100-foot radius of structural assets.
2. **Thermal Air-Corridors**: AI drones calculate real-time wind gust shift vectors to direct fire crews away from blowup danger zones.
3. **Evacuation Corridors**: Follow RescueNet AI dynamic green traffic routing to avoid smoke asphyxiation traps.`,

    mesh: `### 📡 Off-Grid Mesh Communications Explained

When traditional cell towers collapse, RescueNet AI switches to peer-to-peer mesh routing:
- Uses **Bluetooth Low Energy (BLE)** and **LoRa 915MHz** long-range radio frequencies.
- Every citizen's phone acts as a relay node, hopping distress messages across miles until reaching an emergency command hub.
- Zero internet or cell coverage required.`
  };

  function appendChatMessage(sender, text, isMarkdown = false) {
    if (!chatMessagesContainer) return;

    const msgDiv = document.createElement('div');
    msgDiv.className = `chat-message ${sender}-message`;

    const avatarHtml = sender === 'bot' 
      ? '<div class="msg-avatar"><i data-lucide="sparkles"></i></div>'
      : '<div class="msg-avatar"><i data-lucide="user"></i></div>';

    const renderedText = isMarkdown && window.marked 
      ? marked.parse(text) 
      : text.replace(/\n/g, '<br/>');

    msgDiv.innerHTML = `
      ${avatarHtml}
      <div class="msg-bubble">
        <div class="msg-author">${sender === 'bot' ? 'Gaia AI' : 'You'} <span class="msg-time">${new Date().toLocaleTimeString()}</span></div>
        <div class="msg-text">${renderedText}</div>
        ${sender === 'bot' ? `
          <div class="msg-actions">
            <button class="msg-action-btn" onclick="copyMsgText(this)"><i data-lucide="copy"></i> Copy</button>
            <button class="msg-action-btn" onclick="likeMsg(this)"><i data-lucide="thumbs-up"></i> Helpful</button>
          </div>
        ` : ''}
      </div>
    `;

    chatMessagesContainer.appendChild(msgDiv);
    chatMessagesContainer.scrollTop = chatMessagesContainer.scrollHeight;
    if (window.lucide) lucide.createIcons();
  }

  function showTypingIndicator() {
    const typingDiv = document.createElement('div');
    typingDiv.id = 'typing-indicator-msg';
    typingDiv.className = 'chat-message bot-message';
    typingDiv.innerHTML = `
      <div class="msg-avatar"><i data-lucide="sparkles"></i></div>
      <div class="msg-bubble">
        <div class="msg-author">Gaia AI <span class="msg-time">Analyzing...</span></div>
        <div class="typing-dots">
          <span class="typing-dot"></span>
          <span class="typing-dot"></span>
          <span class="typing-dot"></span>
        </div>
      </div>
    `;
    chatMessagesContainer.appendChild(typingDiv);
    chatMessagesContainer.scrollTop = chatMessagesContainer.scrollHeight;
  }

  function removeTypingIndicator() {
    const indicator = document.getElementById('typing-indicator-msg');
    if (indicator) indicator.remove();
  }

  async function handleUserChatMessage(userPrompt) {
    if (!userPrompt || APP_STATE.isGaiaThinking) return;

    APP_STATE.isGaiaThinking = true;
    appendChatMessage('user', userPrompt);
    if (chatInput) chatInput.value = '';

    showTypingIndicator();

    try {
      // POST /api/chat backend call
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: userPrompt })
      });

      removeTypingIndicator();

      if (response.ok) {
        const data = await response.json();
        const botReply = data.reply || "Gaia AI processing completed.";
        appendChatMessage('bot', botReply, true);
        if (gaiaStatusIndicator) {
          gaiaStatusIndicator.innerHTML = '<i data-lucide="shield-check" class="inline-icon"></i> Online • Connected to Gaia AI Core';
        }
      } else {
        throw new Error('Backend server unreachable or API key missing.');
      }
    } catch (err) {
      removeTypingIndicator();
      console.warn('Gaia AI Backend offline/unreachable, falling back to local environmental knowledge base.', err);

      if (gaiaStatusIndicator) {
        gaiaStatusIndicator.innerHTML = '<i data-lucide="wifi-off" class="inline-icon"></i> Offline Mode • Using Gaia Local Knowledge Base';
      }

      // Generate intelligent offline response
      let fallbackReply = `### ⚡ Gaia AI (Offline Environmental Knowledge Base)

I am currently operating using my offline emergency response knowledge base. Here is the relevant advisory for your inquiry:

`;

      const promptLower = userPrompt.toLowerCase();
      if (promptLower.includes('hurricane') || promptLower.includes('storm')) {
        fallbackReply += OFFLINE_KNOWLEDGE_BASE.hurricane;
      } else if (promptLower.includes('drone') || promptLower.includes('uav') || promptLower.includes('search')) {
        fallbackReply += OFFLINE_KNOWLEDGE_BASE.drone;
      } else if (promptLower.includes('wildfire') || promptLower.includes('fire')) {
        fallbackReply += OFFLINE_KNOWLEDGE_BASE.wildfire;
      } else if (promptLower.includes('mesh') || promptLower.includes('offline') || promptLower.includes('network')) {
        fallbackReply += OFFLINE_KNOWLEDGE_BASE.mesh;
      } else {
        fallbackReply += `
**Emergency Preparedness Action Steps**:
- **Stay Informed**: Tune into local civil defense emergency channels.
- **Evacuation Protocol**: Keep emergency go-bags prepared with 72-hour food/water/medical supplies.
- **Connectivity**: Connect your mobile device to RescueNet peer-to-peer radio mesh.`;
      }

      appendChatMessage('bot', fallbackReply, true);
    } finally {
      APP_STATE.isGaiaThinking = false;
    }
  }

  if (chatForm) {
    chatForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const prompt = chatInput.value.trim();
      handleUserChatMessage(prompt);
    });

    if (chatInput) {
      chatInput.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' && !e.shiftKey) {
          e.preventDefault();
          chatForm.dispatchEvent(new Event('submit'));
        }
      });
    }
  }

  // Suggested Prompts
  document.querySelectorAll('.prompt-chip').forEach(chip => {
    chip.addEventListener('click', () => {
      const promptText = chip.getAttribute('data-prompt');
      handleUserChatMessage(promptText);
    });
  });

  if (chatClearBtn) {
    chatClearBtn.addEventListener('click', () => {
      chatMessagesContainer.innerHTML = '';
      appendChatMessage('bot', 'Chat history cleared. How can Gaia AI assist you with disaster management?');
    });
  }

  window.copyMsgText = function(btn) {
    const text = btn.closest('.msg-bubble').querySelector('.msg-text').innerText;
    navigator.clipboard.writeText(text);
    showToast('Copied Gaia AI response to clipboard!', 'info');
  };

  window.likeMsg = function(btn) {
    btn.innerHTML = '<i data-lucide="check"></i> Thanks!';
    if (window.lucide) lucide.createIcons();
  };

  // --------------------------------------------------------------------------
  // 11. DATA ANALYTICS CHARTS (CHART.JS)
  // --------------------------------------------------------------------------
  if (window.Chart) {
    Chart.defaults.color = '#94a3b8';
    Chart.defaults.font.family = 'Plus Jakarta Sans';

    // Chart 1: Response Time Comparison
    const ctx1 = document.getElementById('response-time-chart');
    if (ctx1) {
      new Chart(ctx1, {
        type: 'bar',
        data: {
          labels: ['Initial Detection', 'Agency Dispatch', 'UAV On-Scene', 'Medical Triage', 'Total Response'],
          datasets: [
            {
              label: 'RescueNet AI Autonomous (Mins)',
              data: [0.2, 0.8, 4.2, 2.1, 7.3],
              backgroundColor: '#00f2fe',
              borderRadius: 6
            },
            {
              label: 'Traditional Manual Dispatch (Mins)',
              data: [12.0, 15.5, 28.4, 22.0, 77.9],
              backgroundColor: 'rgba(255, 255, 255, 0.1)',
              borderRadius: 6
            }
          ]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          plugins: { legend: { position: 'bottom' } },
          scales: {
            y: { grid: { color: 'rgba(255, 255, 255, 0.05)' } },
            x: { grid: { display: false } }
          }
        }
      });
    }

    // Chart 2: Hazard Mitigation Trend
    const ctx2 = document.getElementById('mitigation-chart');
    if (ctx2) {
      new Chart(ctx2, {
        type: 'line',
        data: {
          labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'],
          datasets: [
            {
              label: 'Wildfire Escalate Prevention %',
              data: [88, 91, 94, 92, 96, 98],
              borderColor: '#ef4444',
              tension: 0.3,
              fill: false
            },
            {
              label: 'Flood Evacuation Accuracy %',
              data: [82, 85, 89, 93, 95, 97],
              borderColor: '#00f2fe',
              tension: 0.3,
              fill: false
            }
          ]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          plugins: { legend: { position: 'bottom' } },
          scales: {
            y: { grid: { color: 'rgba(255, 255, 255, 0.05)' } },
            x: { grid: { display: false } }
          }
        }
      });
    }

    // Chart 3: Operational Efficiency Matrix
    const ctx3 = document.getElementById('efficiency-chart');
    if (ctx3) {
      new Chart(ctx3, {
        type: 'radar',
        data: {
          labels: ['Air Reconnaissance', 'Medical Logistics', 'Ground Routing', 'Radio Mesh Relay', 'Coastal Defense', 'Thermal Scans'],
          datasets: [{
            label: 'Efficiency Utilization Index',
            data: [98, 92, 88, 95, 90, 96],
            backgroundColor: 'rgba(0, 242, 254, 0.2)',
            borderColor: '#00f2fe',
            pointBackgroundColor: '#00f2fe'
          }]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          plugins: { legend: { display: false } },
          scales: {
            r: {
              angleLines: { color: 'rgba(255,255,255,0.1)' },
              grid: { color: 'rgba(255,255,255,0.1)' },
              pointLabels: { color: '#f8fafc' },
              ticks: { display: false }
            }
          }
        }
      });
    }
  }

  // --------------------------------------------------------------------------
  // 12. ANIMATED STATISTICS COUNTERS
  // --------------------------------------------------------------------------
  const statNumbers = document.querySelectorAll('.stat-number');
  const observerOptions = { threshold: 0.5 };

  const statsObserver = new IntersectionObserver((entries, observer) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const el = entry.target;
        const target = parseFloat(el.getAttribute('data-target'));
        const prefix = el.getAttribute('data-prefix') || '';
        const suffix = el.getAttribute('data-suffix') || '';

        let count = 0;
        const speed = target / 40;

        const updateCount = () => {
          count += speed;
          if (count < target) {
            el.textContent = `${prefix}${count > 100 ? Math.floor(count).toLocaleString() : count.toFixed(1)}${suffix}`;
            setTimeout(updateCount, 25);
          } else {
            el.textContent = `${prefix}${target > 100 ? target.toLocaleString() : target}${suffix}`;
          }
        };

        updateCount();
        observer.unobserve(el);
      }
    });
  }, observerOptions);

  statNumbers.forEach(num => statsObserver.observe(num));

  // --------------------------------------------------------------------------
  // 13. FAQ ACCORDION LOGIC
  // --------------------------------------------------------------------------
  const faqItems = document.querySelectorAll('.faq-item');
  faqItems.forEach(item => {
    const questionBtn = item.querySelector('.faq-question');
    questionBtn.addEventListener('click', () => {
      const isActive = item.classList.contains('active');

      faqItems.forEach(i => {
        i.classList.remove('active');
        i.querySelector('.faq-question').setAttribute('aria-expanded', 'false');
      });

      if (!isActive) {
        item.classList.add('active');
        questionBtn.setAttribute('aria-expanded', 'true');
      }
    });
  });

  // --------------------------------------------------------------------------
  // 14. CONTACT / INCIDENT REPORT FORM VALIDATION
  // --------------------------------------------------------------------------
  const contactForm = document.getElementById('contact-form');
  const contactGeoBtn = document.getElementById('contact-geo-btn');

  if (contactGeoBtn) {
    contactGeoBtn.addEventListener('click', () => {
      if (navigator.geolocation) {
        contactGeoBtn.textContent = 'Detecting...';
        navigator.geolocation.getCurrentPosition(
          (pos) => {
            const lat = pos.coords.latitude.toFixed(4);
            const lng = pos.coords.longitude.toFixed(4);
            document.getElementById('contact-location').value = `${lat} N, ${lng} W`;
            contactGeoBtn.innerHTML = '<i data-lucide="check"></i> Auto GPS';
            if (window.lucide) lucide.createIcons();
          },
          () => {
            showToast('GPS permission denied.', 'warning');
            contactGeoBtn.innerHTML = '<i data-lucide="crosshair"></i> Auto GPS';
          }
        );
      }
    });
  }

  if (contactForm) {
    contactForm.addEventListener('submit', (e) => {
      e.preventDefault();

      let isValid = true;
      const name = document.getElementById('contact-name');
      const email = document.getElementById('contact-email');
      const category = document.getElementById('contact-category');
      const message = document.getElementById('contact-message');

      document.querySelectorAll('.field-error').forEach(el => el.textContent = '');

      if (!name.value.trim()) {
        document.getElementById('err-name').textContent = 'Full Name / Officer ID is required.';
        isValid = false;
      }

      if (!email.value.trim() || !email.value.includes('@')) {
        document.getElementById('err-email').textContent = 'Valid email is required.';
        isValid = false;
      }

      if (!category.value) {
        document.getElementById('err-category').textContent = 'Please select a category.';
        isValid = false;
      }

      if (!message.value.trim()) {
        document.getElementById('err-message').textContent = 'Incident details are required.';
        isValid = false;
      }

      if (isValid) {
        showToast('Incident Report Transmitted to RescueNet AI Dispatch Command.', 'success');
        contactForm.reset();
      }
    });
  }

  // --------------------------------------------------------------------------
  // 15. TOAST NOTIFICATION SYSTEM
  // --------------------------------------------------------------------------
  function showToast(msg, type = 'info') {
    const toastContainer = document.getElementById('toast-container');
    if (!toastContainer) return;

    const toast = document.createElement('div');
    toast.className = `toast toast-${type}`;

    let iconName = 'info';
    if (type === 'success') iconName = 'check-circle';
    if (type === 'danger') iconName = 'alert-triangle';
    if (type === 'warning') iconName = 'alert-circle';

    toast.innerHTML = `
      <i data-lucide="${iconName}"></i>
      <span>${msg}</span>
    `;

    toastContainer.appendChild(toast);
    if (window.lucide) lucide.createIcons();

    setTimeout(() => {
      toast.style.opacity = '0';
      toast.style.transform = 'translateX(100%)';
      toast.style.transition = 'all 0.3s ease';
      setTimeout(() => toast.remove(), 300);
    }, 4000);
  }

  window.showToast = showToast;
});
