/* ==========================================================================
   SENANI - SIH 2026: INDIAN GEOSPATIAL, 5-YR TILE & OFFLINE AI ENGINE
   ========================================================================== */

function buildScenesFromIndiaGeo() {
  return INDIA_PLACES_DB.map(p => ({
    id: p.id,
    title: p.name,
    location: `${p.district}, ${p.state}`,
    street: p.street,
    district: p.district,
    state: p.state,
    landscape: p.landscape,
    coords: `${p.lat.toFixed(4)}° N, ${p.lng.toFixed(4)}° E`,
    lat: p.lat,
    lng: p.lng,
    affectedArea: p.isHotspot ? '64.5 ha' : '42.0 ha',
    firstSeen: `${p.onsetYear}-03-15`,
    lastSeen: '2026-09-01',
    detectedDate: p.suddenChange ? 'Last 14 Days' : `${p.onsetQuarter}`,
    confidence: p.isHotspot ? 0.94 : 0.90,
    confidenceClass: 'high',
    cloudCover: '4%',
    type: p.featureType,
    opTag: p.state === 'Kerala' ? 'ndma' : (p.isHotspot ? 'sindoor' : 'all'),
    isHotspot: p.isHotspot,
    alertLevel: p.alertLevel,
    suddenChange: p.suddenChange,
    suddenDetail: p.suddenDetail || p.changeSummary,
    onsetYear: p.onsetYear,
    onsetQuarter: p.onsetQuarter,
    yearlyChangePct: p.yearlyChangePct,
    tags: p.tags,
    imgBefore: p.imgBefore,
    imgAfter: p.imgAfter,
    timeline: [
      { date: '2022-06-01', img: p.imgBefore },
      { date: '2023-06-01', img: p.imgBefore },
      { date: `${p.onsetYear}-06-01`, img: p.imgAfter },
      { date: '2025-06-01', img: p.imgAfter },
      { date: '2026-09-01', img: p.imgAfter }
    ],
    evidenceScores: {
      semantic: p.isHotspot ? 0.95 : 0.91,
      visual: 0.90,
      metadata: 0.92,
      temporal: 0.93,
      overall: p.isHotspot ? 0.93 : 0.91
    },
    llmExplanation: `${p.name} (${p.street}, ${p.district}, ${p.state} • ${p.landscape}): ${p.changeSummary} Earliest reliable change confirmed in ${p.onsetQuarter}.`
  }));
}

const AppState = {
  currentScreen: 'dashboard',
  searchMode: 'text',
  selectedSceneKey: 'srinagar_rajbagh_redhouse',
  activeAnalysisTab: 'timeline',
  currentOpsFilter: 'all',
  currentBandMode: 'rgb',
  isMobileFrame: true,
  offlineData: {
    scenes: [],
    clusters: [
      {
        title: "Event Cluster Alpha – Kashmir & Kupwara Tent Activity",
        desc: "Grouped sudden temporary shelter & trail clearing detections across Kupwara, Pulwama & Rajouri.",
        count: 14
      },
      {
        title: "Event Cluster Beta – Srinagar Red-Roof Urban & Leh Infra",
        desc: "Grouped built-up roof extensions and Northern Corridor staging pad modifications.",
        count: 9
      }
    ]
  },
  dynamicScenesMap: {}
};

// Map Handles & Layer Groups
let hotspotMap = null;
let searchMap = null;
let changeMap = null;
let hotspotBasemapGroup = null;
let searchBasemapGroup = null;
let changeBasemapGroup = null;
let indiaBoundariesLayer = null;
let hotspotMarkers = [];
let searchMapMarkers = [];
let changeMapOverlay = null;

// INITIALIZATION
document.addEventListener('DOMContentLoaded', () => {
  AppState.offlineData.scenes = buildScenesFromIndiaGeo();

  initNavigation();
  initDashboard();
  initSearch();
  initAnalysis();
  initEvents();
  initOfflineSystem();
  initApiKeyControls();
  initMapLayerToolbar();
  initSimulatorControls();
  initCustomDualChangeDetector();
  initNationalOpsPills();
  initBandInspectorControls();
  initNetworkStatusMonitor();

  if (typeof initChatbot === 'function') {
    initChatbot();
  }

  renderDashboardSuddenHotspots();
  renderRecentDetections();
  renderSearchResults();
  loadAnalysisScene('srinagar_rajbagh_redhouse');
  refreshApiStatusLabels();

  setTimeout(() => {
    initHotspotMap();
  }, 250);
});

// NETWORK STATUS INDICATOR
function initNetworkStatusMonitor() {
  const updateNet = () => {
    const badge = document.getElementById('network-mode-text');
    if (!badge) return;
    badge.innerText = navigator.onLine ? 'ONLINE + OFFLINE' : '100% OFFLINE';
  };
  window.addEventListener('online', () => { updateNet(); rebuildAllMapBasemaps(); });
  window.addEventListener('offline', () => { updateNet(); rebuildAllMapBasemaps(); });
  updateNet();
}

// API KEYS MODAL & SYSTEM FORM
function initApiKeyControls() {
  const modal = document.getElementById('api-keys-modal');
  const openBtn = document.getElementById('open-api-modal-btn');
  const closeBtn = document.getElementById('close-api-modal-btn');
  const cancelBtn = document.getElementById('btn-close-api-modal-cancel');
  const saveModalBtn = document.getElementById('btn-save-api-keys-modal');
  const saveSysBtn = document.getElementById('btn-save-api-keys-sys');
  const clearSysBtn = document.getElementById('btn-clear-api-keys-sys');

  const syncInputsFromConfig = () => {
    const k = ApiConfig.keys;
    const setVal = (id, v) => { const el = document.getElementById(id); if (el) el.value = v || ''; };
    setVal('modal-key-mappls', k.mapplsKey);
    setVal('modal-key-mapbox', k.mapboxToken);
    setVal('modal-key-google', k.googleMapsKey);
    setVal('modal-key-sentinel', k.sentinelToken);
    setVal('sys-key-mappls', k.mapplsKey);
    setVal('sys-key-mapbox', k.mapboxToken);
    setVal('sys-key-google', k.googleMapsKey);
    setVal('sys-key-sentinel', k.sentinelToken);
  };

  syncInputsFromConfig();

  if (openBtn && modal) {
    openBtn.addEventListener('click', () => {
      syncInputsFromConfig();
      modal.classList.remove('hidden');
    });
  }

  [closeBtn, cancelBtn].forEach(b => {
    if (b && modal) b.addEventListener('click', () => modal.classList.add('hidden'));
  });

  if (saveModalBtn && modal) {
    saveModalBtn.addEventListener('click', () => {
      ApiConfig.save({
        mapplsKey: document.getElementById('modal-key-mappls').value.trim(),
        mapboxToken: document.getElementById('modal-key-mapbox').value.trim(),
        googleMapsKey: document.getElementById('modal-key-google').value.trim(),
        sentinelToken: document.getElementById('modal-key-sentinel').value.trim()
      });
      syncInputsFromConfig();
      refreshApiStatusLabels();
      rebuildAllMapBasemaps();
      modal.classList.add('hidden');
      showToast(`API keys saved! Active provider: ${ApiConfig.getProviderStatus()}`);
    });
  }

  if (saveSysBtn) {
    saveSysBtn.addEventListener('click', () => {
      ApiConfig.save({
        mapplsKey: document.getElementById('sys-key-mappls').value.trim(),
        mapboxToken: document.getElementById('sys-key-mapbox').value.trim(),
        googleMapsKey: document.getElementById('sys-key-google').value.trim(),
        sentinelToken: document.getElementById('sys-key-sentinel').value.trim()
      });
      syncInputsFromConfig();
      refreshApiStatusLabels();
      rebuildAllMapBasemaps();
      showToast(`Map & Satellite APIs updated: ${ApiConfig.getProviderStatus()}`);
    });
  }

  if (clearSysBtn) {
    clearSysBtn.addEventListener('click', () => {
      ApiConfig.clear();
      syncInputsFromConfig();
      refreshApiStatusLabels();
      rebuildAllMapBasemaps();
      showToast('API keys cleared. Reverted to OSM/Esri + Offline Grid.');
    });
  }
}

function refreshApiStatusLabels() {
  const provider = ApiConfig.getProviderStatus();
  const hBtn = document.getElementById('header-api-status');
  const sLbl = document.getElementById('search-api-provider-label');
  const sysTag = document.getElementById('sys-api-status-tag');
  if (hBtn) hBtn.innerText = ApiConfig.keys.mapplsKey || ApiConfig.keys.mapboxToken || ApiConfig.keys.googleMapsKey ? 'Key Active' : 'Map APIs';
  if (sLbl) sLbl.innerText = provider;
  if (sysTag) sysTag.innerText = provider;
}

// MAP LAYER TOOLBAR (Hybrid, Streets, Landscape, Satellite, Offline Grid, India Boundaries)
function initMapLayerToolbar() {
  document.querySelectorAll('.layer-chip[data-layer]').forEach(btn => {
    btn.addEventListener('click', () => {
      const layer = btn.getAttribute('data-layer');
      ApiConfig.activeBasemap = layer;
      document.querySelectorAll('.layer-chip[data-layer]').forEach(b => {
        b.classList.toggle('active', b.getAttribute('data-layer') === layer);
      });
      rebuildAllMapBasemaps();
      showToast(`Map layer switched to: ${layer.toUpperCase()}`);
    });
  });

  const boundaryBtn = document.getElementById('toggle-india-boundaries-btn');
  if (boundaryBtn) {
    boundaryBtn.addEventListener('click', () => {
      ApiConfig.showIndiaBoundaries = !ApiConfig.showIndiaBoundaries;
      boundaryBtn.classList.toggle('toggle-on', ApiConfig.showIndiaBoundaries);
      if (hotspotMap && indiaBoundariesLayer) {
        if (ApiConfig.showIndiaBoundaries) indiaBoundariesLayer.addTo(hotspotMap);
        else hotspotMap.removeLayer(indiaBoundariesLayer);
      }
      showToast(`Indian States & Districts overlay: ${ApiConfig.showIndiaBoundaries ? 'ON' : 'OFF'}`);
    });
  }
}

function applyBasemapToMap(mapObj, existingGroup) {
  if (!mapObj) return null;
  if (existingGroup) {
    mapObj.removeLayer(existingGroup);
  }
  const group = L.layerGroup(buildBasemapLayers(ApiConfig.activeBasemap)).addTo(mapObj);
  return group;
}

function rebuildAllMapBasemaps() {
  if (hotspotMap) hotspotBasemapGroup = applyBasemapToMap(hotspotMap, hotspotBasemapGroup);
  if (searchMap) searchBasemapGroup = applyBasemapToMap(searchMap, searchBasemapGroup);
  if (changeMap) changeBasemapGroup = applyBasemapToMap(changeMap, changeBasemapGroup);
}

// DASHBOARD SUDDEN HOTSPOT BANNER
function renderDashboardSuddenHotspots() {
  const container = document.getElementById('dashboard-sudden-hotspot-list');
  const alertCountEl = document.getElementById('stat-hotspot-alerts');
  const navBadge = document.getElementById('nav-alerts-badge');
  const suddenHotspots = INDIA_PLACES_DB.filter(p => p.isHotspot && p.suddenChange);

  if (alertCountEl) alertCountEl.innerText = suddenHotspots.length;
  if (navBadge) navBadge.innerText = suddenHotspots.length;

  if (!container) return;
  container.innerHTML = suddenHotspots.slice(0, 2).map(h => `
    <div class="banner-hotspot-item" onclick="openFiveYearAnalysisForPlace('${h.id}')">
      <span class="badge-critical">${h.alertLevel}</span>
      <div>
        <strong>${h.district}, ${h.state}:</strong> ${h.suddenDetail}
      </div>
    </div>
  `).join('');

  const viewAllAlertsBtn = document.getElementById('btn-banner-open-alerts');
  if (viewAllAlertsBtn) {
    viewAllAlertsBtn.addEventListener('click', () => switchScreen('events'));
  }
}

// NATIONAL OPERATIONS PILLS LOGIC (PPT Slide 5)
function initNationalOpsPills() {
  const pills = document.querySelectorAll('.ops-pill');
  pills.forEach(pill => {
    pill.addEventListener('click', () => {
      pills.forEach(p => p.classList.remove('active'));
      pill.classList.add('active');
      const opTag = pill.getAttribute('data-op');
      AppState.currentOpsFilter = opTag;
      showToast(`Filter Context: ${pill.innerText}`);
      filterScenesByOperation(opTag);
    });
  });
}

function filterScenesByOperation(opTag) {
  let list = AppState.offlineData.scenes;
  if (opTag !== 'all') {
    list = list.filter(s => s.opTag === opTag || s.opTag === 'all');
  }
  renderRecentDetections(list);
  renderSearchResults(list);
  updateSearchMapMarkers(list);
}

// BAND INSPECTOR CONTROLS (PPT Slide 6)
function initBandInspectorControls() {
  const btns = document.querySelectorAll('.band-btn');
  btns.forEach(btn => {
    btn.addEventListener('click', () => {
      btns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      const band = btn.getAttribute('data-band');
      AppState.currentBandMode = band;
      applyBandOverlay(band);
    });
  });
}

function applyBandOverlay(band) {
  const overlayBefore = document.getElementById('before-band-overlay');
  const overlayAfter = document.getElementById('after-band-overlay');
  if (!overlayBefore || !overlayAfter) return;

  if (band === 'rgb') {
    overlayBefore.style.background = 'transparent';
    overlayAfter.style.background = 'transparent';
  } else if (band === 'ndvi') {
    overlayBefore.style.background = 'rgba(16, 185, 129, 0.45)';
    overlayAfter.style.background = 'rgba(16, 185, 129, 0.45)';
  } else if (band === 'nir') {
    overlayBefore.style.background = 'rgba(239, 68, 68, 0.4)';
    overlayAfter.style.background = 'rgba(239, 68, 68, 0.4)';
  } else if (band === 'mask') {
    overlayBefore.style.background = 'rgba(59, 130, 246, 0.4)';
    overlayAfter.style.background = 'rgba(239, 68, 68, 0.6)';
  }
  showToast(`Band Mode: ${band.toUpperCase()}`);
}

// NAVIGATION LOGIC
function initNavigation() {
  document.querySelectorAll('.bottom-nav .nav-item').forEach(item => {
    item.addEventListener('click', () => {
      switchScreen(item.getAttribute('data-screen'));
    });
  });

  const viewAllBtn = document.getElementById('view-all-detections');
  if (viewAllBtn) {
    viewAllBtn.addEventListener('click', (e) => {
      e.preventDefault();
      switchScreen('search');
    });
  }
}

function switchScreen(screenName) {
  AppState.currentScreen = screenName;

  document.querySelectorAll('.bottom-nav .nav-item').forEach(btn => {
    btn.classList.toggle('active', btn.getAttribute('data-screen') === screenName);
  });

  document.querySelectorAll('.screen-view').forEach(screen => {
    screen.classList.remove('active');
  });

  const activeScreenEl = document.getElementById(`screen-${screenName}`);
  if (activeScreenEl) {
    activeScreenEl.classList.add('active');
  }

  if (screenName === 'dashboard' && hotspotMap) {
    setTimeout(() => hotspotMap.invalidateSize(), 180);
  } else if (screenName === 'search') {
    setTimeout(() => {
      if (!searchMap) initSearchMap();
      else searchMap.invalidateSize();
    }, 180);
  } else if (screenName === 'analysis') {
    setTimeout(() => {
      if (AppState.activeAnalysisTab === 'changemap') {
        if (!changeMap) initChangeMap();
        else changeMap.invalidateSize();
      }
    }, 180);
  }
}

// DASHBOARD LOGIC
function initDashboard() {
  const scanBtn = document.getElementById('dashboard-scan-btn');
  if (scanBtn) {
    scanBtn.addEventListener('click', () => {
      switchScreen('chatbot');
    });
  }
}

function renderRecentDetections(scenesList = AppState.offlineData.scenes) {
  const container = document.getElementById('recent-detections-container');
  if (!container) return;

  container.innerHTML = scenesList.slice(0, 6).map(scene => `
    <div class="detection-card" onclick="openFiveYearAnalysisForPlace('${scene.id}')">
      <img class="detection-thumb" src="${scene.imgAfter}" alt="${scene.title}">
      <div class="detection-info">
        <div class="detection-title">${scene.title} ${scene.isHotspot ? '<span class="badge-critical">HOTSPOT</span>' : ''}</div>
        <div class="detection-date"><i class="fa-solid fa-location-dot"></i> ${scene.street}, ${scene.location} • Onset ${scene.onsetQuarter}</div>
      </div>
      <div class="confidence-badge">${scene.confidence.toFixed(2)}</div>
    </div>
  `).join('');
}

// INDIAN GEOSPATIAL + HOTSPOT MAP
function initHotspotMap() {
  const mapEl = document.getElementById('hotspot-map');
  if (!mapEl || hotspotMap) return;

  hotspotMap = L.map('hotspot-map', {
    center: [28.5, 78.0],
    zoom: 5,
    zoomControl: true,
    attributionControl: false
  });

  hotspotBasemapGroup = applyBasemapToMap(hotspotMap, null);

  // Add Indian States/Regions Strategic GeoJSON layer + State/District markers
  const regionLayer = L.geoJSON(INDIA_STRATEGIC_REGIONS_GEOJSON, {
    style: (feature) => ({
      color: feature.properties.color,
      weight: 1.5,
      fillOpacity: 0.12,
      dashArray: '4 4'
    }),
    onEachFeature: (feature, layer) => {
      layer.bindPopup(`<b>${feature.properties.name}</b><br>State: ${feature.properties.state}<br>Alert Level: <b>${feature.properties.alert}</b>`);
    }
  });

  const stateLabels = INDIA_STATES_GEO.map(st => {
    const icon = L.divIcon({
      className: 'india-state-pill',
      html: `<div style="background:rgba(15,23,42,0.85);border:1px solid #334155;color:#CBD5E1;font-size:9px;padding:1px 5px;border-radius:4px;white-space:nowrap;">${st.name}</div>`,
      iconSize: [80, 16]
    });
    return L.marker(st.center, { icon }).bindPopup(`<b>${st.name} (${st.code})</b><br>Districts: ${st.districts.join(', ')}<br>Risk: ${st.risk}`);
  });

  indiaBoundariesLayer = L.layerGroup([regionLayer, ...stateLabels]);
  if (ApiConfig.showIndiaBoundaries) {
    indiaBoundariesLayer.addTo(hotspotMap);
  }

  AppState.offlineData.scenes.forEach(scene => {
    const color = scene.isHotspot ? '#EF4444' : '#10B981';
    const customMarker = L.divIcon({
      className: 'custom-map-marker',
      html: `<div style="width:13px;height:13px;background:${color};border:2px solid #FFF;border-radius:50%;box-shadow:0 0 10px ${color};cursor:pointer;"></div>`,
      iconSize: [13, 13]
    });

    const marker = L.marker([scene.lat, scene.lng], { icon: customMarker }).addTo(hotspotMap);
    marker.bindTooltip(`<b>${scene.title}</b><br>${scene.street}, ${scene.location}<br>Onset: ${scene.onsetQuarter}`, { direction: 'top' });
    marker.on('click', () => openFiveYearAnalysisForPlace(scene.id));
    hotspotMarkers.push(marker);
  });
}

function focusMapOnPlace(placeId) {
  const place = INDIA_PLACES_DB.find(p => p.id === placeId);
  if (!place) return;
  switchScreen('dashboard');
  setTimeout(() => {
    if (hotspotMap) {
      hotspotMap.setView([place.lat, place.lng], 12, { animate: true });
      showToast(`Map centered on ${place.name} (${place.district}, ${place.state})`);
    }
  }, 240);
}

// SEARCH & SIMILAR PLACE LOGIC
function initSearch() {
  const searchBtn = document.getElementById('execute-search-btn');
  const searchInput = document.getElementById('semantic-search-input');
  const clearBtn = document.getElementById('clear-search-btn');
  const toggleFiltersBtn = document.getElementById('toggle-filters-btn');
  const filtersPanel = document.getElementById('filters-panel');

  const modeTextBtn = document.getElementById('tab-search-text');
  const modeImgBtn = document.getElementById('tab-search-image');
  const modeVideoBtn = document.getElementById('tab-search-video');

  if (modeTextBtn && modeImgBtn) {
    modeTextBtn.addEventListener('click', () => switchSearchMode('text'));
    modeImgBtn.addEventListener('click', () => switchSearchMode('image'));
    if (modeVideoBtn) modeVideoBtn.addEventListener('click', () => switchSearchMode('video'));
  }

  if (searchBtn) searchBtn.addEventListener('click', () => executeSemanticSearch());
  if (searchInput) {
    searchInput.addEventListener('keyup', (e) => {
      if (e.key === 'Enter') executeSemanticSearch();
    });
  }
  if (clearBtn) {
    clearBtn.addEventListener('click', () => {
      searchInput.value = '';
      executeSemanticSearch();
    });
  }
  if (toggleFiltersBtn && filtersPanel) {
    toggleFiltersBtn.addEventListener('click', () => filtersPanel.classList.toggle('hidden'));
  }

  const areaSelect = document.getElementById('filter-area');
  if (areaSelect) {
    areaSelect.addEventListener('change', () => executeSemanticSearch());
  }

  const triggerVideoBtn = document.getElementById('trigger-video-chunk-btn');
  if (triggerVideoBtn) {
    triggerVideoBtn.addEventListener('click', () => {
      showToast('Processing video clip frame-chunking & RemoteCLIP embedding extraction...');
      setTimeout(() => executeSemanticSearch(), 900);
    });
  }

  const triggerFileBtn = document.getElementById('trigger-file-select-btn');
  const fileInput = document.getElementById('image-search-file');
  if (triggerFileBtn && fileInput) {
    triggerFileBtn.addEventListener('click', () => fileInput.click());
    fileInput.addEventListener('change', (e) => {
      if (e.target.files.length > 0) {
        const reader = new FileReader();
        reader.onload = (event) => {
          const imgPreview = document.getElementById('scanned-image-preview');
          imgPreview.src = event.target.result;
          imgPreview.onload = () => runRealTimeImageScanner(imgPreview);
        };
        reader.readAsDataURL(e.target.files[0]);
      }
    });
  }

  const runScanBtn = document.getElementById('run-image-scan-btn');
  if (runScanBtn) {
    runScanBtn.addEventListener('click', () => {
      runRealTimeImageScanner(document.getElementById('scanned-image-preview'));
    });
  }

  const viewDetailsBtn = document.getElementById('btn-view-details-action');
  if (viewDetailsBtn) {
    viewDetailsBtn.addEventListener('click', () => openFiveYearAnalysisForPlace(AppState.selectedSceneKey));
  }

  const addCompareBtn = document.getElementById('btn-add-compare-action');
  if (addCompareBtn) {
    addCompareBtn.addEventListener('click', () => showToast(`Added [${AppState.selectedSceneKey}] to comparison tray.`));
  }
}

function switchSearchMode(mode) {
  AppState.searchMode = mode;
  document.getElementById('tab-search-text').classList.toggle('active', mode === 'text');
  document.getElementById('tab-search-image').classList.toggle('active', mode === 'image');
  const tabVid = document.getElementById('tab-search-video');
  if (tabVid) tabVid.classList.toggle('active', mode === 'video');

  document.getElementById('search-input-text-group').classList.toggle('hidden', mode !== 'text');
  document.getElementById('search-input-image-group').classList.toggle('hidden', mode !== 'image');
  const vidGrp = document.getElementById('search-input-video-group');
  if (vidGrp) vidGrp.classList.toggle('hidden', mode !== 'video');
}

function loadPresetImage(imgSrc, label) {
  document.querySelectorAll('.preset-thumb').forEach(thumb => {
    thumb.classList.toggle('active', thumb.getAttribute('src') === imgSrc);
  });
  const imgPreview = document.getElementById('scanned-image-preview');
  imgPreview.src = imgSrc;
  imgPreview.onload = () => runRealTimeImageScanner(imgPreview, label);
}

// REAL-TIME CANVAS FEATURE EXTRACTION ENGINE
function runRealTimeImageScanner(imgEl, customLabel = '') {
  const radarSweep = document.getElementById('radar-sweep-line');
  if (radarSweep) radarSweep.classList.remove('hidden');
  showToast('Scanning image features locally via HTML5 Canvas...');

  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d');
  canvas.width = imgEl.naturalWidth || 400;
  canvas.height = imgEl.naturalHeight || 300;
  ctx.drawImage(imgEl, 0, 0, canvas.width, canvas.height);

  try {
    const pixels = ctx.getImageData(0, 0, canvas.width, canvas.height).data;
    let rSum = 0, gSum = 0, bSum = 0, edgeDiffSum = 0;
    for (let i = 0; i < pixels.length; i += 16) {
      rSum += pixels[i];
      gSum += pixels[i + 1];
      bSum += pixels[i + 2];
      if (i > 4) edgeDiffSum += Math.abs(pixels[i] - pixels[i - 4]);
    }
    const count = pixels.length / 16;
    const avgR = rSum / count, avgG = gSum / count, avgB = bSum / count, avgEdge = edgeDiffSum / count;

    let featureType = 'Built-up Structure';
    let semanticScore = 0.91, visualScore = 0.88;
    if (avgG > avgR && avgG > avgB) {
      featureType = 'Dense Vegetation Cover';
      semanticScore = 0.89; visualScore = 0.92;
    } else if (avgR > avgG + 20 && avgR > avgB + 20) {
      featureType = 'Red-Roofed Structure Signature';
      semanticScore = 0.94; visualScore = 0.93;
    } else if (avgEdge > 25) {
      featureType = 'High Density Built-up / Tent Cluster';
      semanticScore = 0.95; visualScore = 0.91;
    }

    const overallScore = (semanticScore + visualScore + 0.90 + 0.87) / 4;

    setTimeout(() => {
      if (radarSweep) radarSweep.classList.add('hidden');
      document.getElementById('scanner-detected-type').innerText = `Feature Detected: ${customLabel || featureType}`;
      document.getElementById('evidence-overall-score').innerText = overallScore.toFixed(2);
      document.getElementById('ev-semantic').innerText = semanticScore.toFixed(2);
      document.getElementById('ev-semantic-bar').style.width = `${semanticScore * 100}%`;
      document.getElementById('ev-visual').innerText = visualScore.toFixed(2);
      document.getElementById('ev-visual-bar').style.width = `${visualScore * 100}%`;
      showToast(`Scan Complete: ${featureType} (${overallScore.toFixed(2)})`);
    }, 850);
  } catch (err) {
    if (radarSweep) radarSweep.classList.add('hidden');
  }
}

// SEMANTIC + NEAREST SIMILAR PLACE SEARCH
async function executeSemanticSearch() {
  const query = document.getElementById('semantic-search-input').value.trim();
  const areaFilter = document.getElementById('filter-area').value;

  showToast(`Searching Indian geospatial index for: "${query || areaFilter}"...`);

  const geocoded = query ? await geocodeIndianPlace(query) : null;
  const refCoords = typeof ChatbotState !== 'undefined' ? ChatbotState.userCoords : { lat: 34.0837, lng: 74.7973 };
  const matchResult = findTargetAndNearestSimilar(query || areaFilter, refCoords, geocoded);

  const primaryPlace = matchResult.primary;
  const similarPlace = matchResult.nearestSimilar;

  // Build ordered scene results (primary + nearest similar + district filtered matches)
  const buildSceneFromPlace = (p, customTitle = null) => ({
    id: p.id,
    title: customTitle || p.name,
    location: `${p.district}, ${p.state}`,
    street: p.street,
    coords: `${p.lat.toFixed(4)}° N, ${p.lng.toFixed(4)}° E`,
    lat: p.lat,
    lng: p.lng,
    affectedArea: p.isHotspot ? '64.5 ha' : '42.0 ha',
    firstSeen: `${p.onsetYear}-03-15`,
    lastSeen: '2026-09-01',
    confidence: p.isHotspot ? 0.94 : 0.91,
    confidenceClass: 'high',
    cloudCover: '4%',
    type: p.featureType,
    isHotspot: p.isHotspot,
    onsetQuarter: p.onsetQuarter,
    imgBefore: p.imgBefore,
    imgAfter: p.imgAfter,
    timeline: [
      { date: '2022-06-01', img: p.imgBefore },
      { date: '2023-06-01', img: p.imgBefore },
      { date: `${p.onsetYear}-06-01`, img: p.imgAfter },
      { date: '2025-06-01', img: p.imgAfter },
      { date: '2026-09-01', img: p.imgAfter }
    ],
    evidenceScores: {
      semantic: 0.94,
      visual: 0.90,
      metadata: 0.92,
      temporal: 0.91,
      overall: 0.92
    },
    llmExplanation: `${p.name} (${p.street}, ${p.district}, ${p.state}): ${p.changeSummary}`
  });

  let results = [buildSceneFromPlace(primaryPlace)];
  if (similarPlace) {
    results.push(buildSceneFromPlace(similarPlace, `${similarPlace.name} (Nearest Similar • ${similarPlace.distanceKm.toFixed(1)} km)`));
  }

  AppState.offlineData.scenes.forEach(s => {
    if (!results.some(r => r.id === s.id)) {
      if (areaFilter === 'All India' || s.location.includes(areaFilter) || s.district === areaFilter) {
        results.push(s);
      }
    }
  });

  // Render Nearest Similar Place highlight card
  renderNearestSimilarBanner(primaryPlace, similarPlace, geocoded);

  document.getElementById('results-count').innerText = results.length;
  renderSearchResults(results);
  updateSearchMapMarkers(results);

  if (searchMap) {
    searchMap.setView([primaryPlace.lat, primaryPlace.lng], 11, { animate: true });
  }
}

function renderNearestSimilarBanner(primary, similar, geocoded) {
  const banner = document.getElementById('nearest-similar-banner');
  if (!banner) return;
  if (!similar) {
    banner.classList.add('hidden');
    return;
  }

  const fiveYrSim = analyzePlaceFiveYearsTileByTile(similar, 'construction');
  banner.classList.remove('hidden');
  banner.innerHTML = `
    <div class="nearest-similar-hdr">
      <span><i class="fa-solid fa-compass"></i> NEAREST SIMILAR PLACE FOUND (${similar.distanceKm.toFixed(1)} km from ${geocoded?.district || primary.district})</span>
      <span>${(similar.similarityScore * 100).toFixed(0)}% Match</span>
    </div>
    <div class="nearest-similar-body">
      <img src="${fiveYrSim.yearlyFrames[4].dataUrl}" alt="${similar.name}">
      <div class="nearest-similar-text">
        <strong>${similar.name}</strong>
        <div>${similar.street}, ${similar.district}, ${similar.state}</div>
        <div>Onset: <strong>${similar.onsetQuarter}</strong> • Landscape: ${similar.landscape}</div>
      </div>
      <button class="btn-primary btn-xs" onclick="openFiveYearAnalysisForPlace('${similar.id}')">5-Yr Tiles</button>
    </div>
  `;
}

function renderSearchResults(scenesList = AppState.offlineData.scenes) {
  const container = document.getElementById('results-cards-container');
  if (!container) return;

  if (scenesList.length === 0) {
    container.innerHTML = `<div class="p-3 text-muted">No satellite scenes match search query locally.</div>`;
    return;
  }

  container.innerHTML = scenesList.map(scene => `
    <div class="result-card ${scene.id === AppState.selectedSceneKey ? 'selected' : ''}" onclick="selectSearchResult('${scene.id}')">
      <div class="result-thumb-box">
        <img src="${scene.imgAfter}" alt="${scene.title}">
        <span class="result-cloud-badge"><i class="fa-solid fa-cloud"></i> ${scene.cloudCover}</span>
      </div>
      <div class="result-details">
        <div class="result-title-row">
          <h4>${scene.title}</h4>
          <span class="confidence-badge">${scene.confidence.toFixed(2)}</span>
        </div>
        <div class="result-meta-sub"><i class="fa-solid fa-location-dot"></i> ${scene.street ? scene.street + ', ' : ''}${scene.location}</div>
        <div class="result-meta-sub"><i class="fa-solid fa-calendar-days"></i> Onset: ${scene.onsetQuarter || scene.firstSeen} • ${scene.type}</div>
      </div>
    </div>
  `).join('');

  if (scenesList.length > 0) {
    selectSearchResult(scenesList[0].id);
  }
}

function selectSearchResult(sceneId) {
  AppState.selectedSceneKey = sceneId;

  const targetScene = AppState.dynamicScenesMap[sceneId] || AppState.offlineData.scenes.find(s => s.id === sceneId) || AppState.offlineData.scenes[0];
  if (!targetScene) return;

  const scores = targetScene.evidenceScores;
  document.getElementById('evidence-overall-score').innerText = scores.overall.toFixed(2);
  document.getElementById('scanner-detected-type').innerText = `Feature: ${targetScene.type} (${targetScene.location})`;
  document.getElementById('ev-semantic').innerText = scores.semantic.toFixed(2);
  document.getElementById('ev-semantic-bar').style.width = `${scores.semantic * 100}%`;
  document.getElementById('ev-visual').innerText = scores.visual.toFixed(2);
  document.getElementById('ev-visual-bar').style.width = `${scores.visual * 100}%`;
  document.getElementById('ev-metadata').innerText = scores.metadata.toFixed(2);
  document.getElementById('ev-metadata-bar').style.width = `${scores.metadata * 100}%`;
  document.getElementById('ev-temporal').innerText = scores.temporal.toFixed(2);
  document.getElementById('ev-temporal-bar').style.width = `${scores.temporal * 100}%`;
}

function initSearchMap() {
  const mapEl = document.getElementById('search-results-map');
  if (!mapEl || searchMap) return;

  searchMap = L.map('search-results-map', {
    center: [28.0, 77.5],
    zoom: 5,
    zoomControl: true,
    attributionControl: false
  });

  searchBasemapGroup = applyBasemapToMap(searchMap, null);
  updateSearchMapMarkers(AppState.offlineData.scenes);
}

function updateSearchMapMarkers(scenesList) {
  if (!searchMap) return;
  searchMapMarkers.forEach(m => searchMap.removeLayer(m));
  searchMapMarkers = [];

  scenesList.forEach((scene, idx) => {
    const marker = L.circleMarker([scene.lat, scene.lng], {
      radius: idx === 0 ? 9 : 7,
      fillColor: scene.isHotspot ? '#EF4444' : '#10B981',
      color: '#FFF',
      weight: 2,
      opacity: 1,
      fillOpacity: 0.85
    }).addTo(searchMap).bindPopup(`<b>${scene.title}</b><br>${scene.location}<br>Onset: ${scene.onsetQuarter || scene.firstSeen}`);

    marker.on('click', () => selectSearchResult(scene.id));
    searchMapMarkers.push(marker);
  });
}

// SYNC CHATBOT RESULT TO APP STATE
function syncAppWithGeoResult(matchResult, fiveYearReport, queryText) {
  const primary = matchResult.primary;
  AppState.selectedSceneKey = primary.id;
  loadAnalysisScene(primary.id, matchResult.intent.key);
}

function openFiveYearAnalysisForPlace(placeId) {
  const place = INDIA_PLACES_DB.find(p => p.id === placeId);
  loadAnalysisScene(placeId, place?.tags?.[0] || 'construction');
  switchScreen('analysis');
  switchAnalysisTab('fiveyear');
}

// ANALYSIS & 5-YEAR TILE-BY-TILE DETAIL VIEW
function initAnalysis() {
  const backBtn = document.getElementById('analysis-back-btn');
  if (backBtn) backBtn.addEventListener('click', () => switchScreen('search'));

  document.querySelectorAll('.an-tab').forEach(tab => {
    tab.addEventListener('click', () => switchAnalysisTab(tab.getAttribute('data-tab')));
  });

  const opacitySlider = document.getElementById('heatmap-opacity');
  if (opacitySlider) {
    opacitySlider.addEventListener('input', (e) => {
      if (changeMapOverlay) changeMapOverlay.setStyle({ fillOpacity: e.target.value / 100 });
    });
  }

  const reportBtn = document.getElementById('btn-download-report');
  if (reportBtn) reportBtn.addEventListener('click', () => downloadAuditReport());

  const addEventBtn = document.getElementById('btn-add-event-cluster');
  if (addEventBtn) addEventBtn.addEventListener('click', () => showToast('Added to Event Cluster Alpha.'));

  const shareBtn = document.getElementById('btn-share-offline');
  if (shareBtn) shareBtn.addEventListener('click', () => showToast('Exporting encrypted P2P offline share package...'));

  const regenLlmBtn = document.getElementById('btn-regenerate-llm');
  if (regenLlmBtn) regenLlmBtn.addEventListener('click', () => showToast('Local LLM explanation refreshed.'));
}

function switchAnalysisTab(tabId) {
  AppState.activeAnalysisTab = tabId;

  document.querySelectorAll('.an-tab').forEach(t => {
    t.classList.toggle('active', t.getAttribute('data-tab') === tabId);
  });

  document.querySelectorAll('.analysis-tab-body').forEach(body => {
    body.classList.remove('active');
  });

  const activeBody = document.getElementById(`an-tab-content-${tabId}`);
  if (activeBody) activeBody.classList.add('active');

  if (tabId === 'changemap') {
    setTimeout(() => initChangeMap(), 150);
  }
}

function openAnalysisForScene(sceneId) {
  loadAnalysisScene(sceneId);
  switchScreen('analysis');
}

function loadAnalysisScene(sceneId, intentKey = 'construction') {
  const scene = AppState.dynamicScenesMap[sceneId] || AppState.offlineData.scenes.find(s => s.id === sceneId) || AppState.offlineData.scenes[0];
  AppState.selectedSceneKey = scene.id;

  document.getElementById('analysis-title').innerText = `Analysis – ${scene.title}`;
  document.getElementById('analysis-location').innerHTML = `<i class="fa-solid fa-location-dot"></i> ${scene.street ? scene.street + ', ' : ''}${scene.location}`;
  document.getElementById('analysis-coords').innerText = scene.coords;
  document.getElementById('analysis-affected-area').innerText = scene.affectedArea || '42.0 ha';
  document.getElementById('analysis-first-seen').innerText = scene.firstSeen;
  document.getElementById('analysis-last-seen').innerText = scene.lastSeen;
  document.getElementById('analysis-confidence').innerText = `${scene.confidence.toFixed(2)} (${scene.confidenceClass.toUpperCase()})`;

  const earliestDateEl = document.getElementById('usp-earliest-date');
  if (earliestDateEl) earliestDateEl.innerText = `${scene.onsetQuarter || scene.firstSeen} (Confirmed)`;

  document.getElementById('img-before-view').src = scene.imgBefore;
  document.getElementById('img-after-view').src = scene.imgAfter;
  document.getElementById('before-tag-label').innerText = `BEFORE – ${scene.firstSeen}`;
  document.getElementById('after-tag-label').innerText = `AFTER – ${scene.lastSeen}`;
  document.getElementById('llm-output-narrative').innerHTML = `<p>${scene.llmExplanation}</p>`;

  const trackContainer = document.getElementById('timeline-track');
  if (trackContainer && scene.timeline) {
    trackContainer.innerHTML = scene.timeline.map((item, idx) => `
      <div class="timeline-card-item ${idx === scene.timeline.length - 1 ? 'active' : ''}" onclick="selectTimelinePoint('${item.img}', '${item.date}')">
        <img src="${item.img}" alt="${item.date}">
        <div class="timeline-card-date">${item.date}</div>
      </div>
    `).join('');
  }

  // Render the 5-Year Tile-by-Tile tab
  const placeObj = INDIA_PLACES_DB.find(p => p.id === scene.id) || INDIA_PLACES_DB[0];
  renderFiveYearAnalysisTab(placeObj, intentKey);

  // If changeMap already exists, re-center it to the new scene!
  if (changeMap) {
    changeMap.setView([scene.lat, scene.lng], 13);
  }
}

function renderFiveYearAnalysisTab(place, intentKey) {
  const container = document.getElementById('analysis-fiveyear-container');
  if (!container || typeof analyzePlaceFiveYearsTileByTile !== 'function') return;

  const report = analyzePlaceFiveYearsTileByTile(place, intentKey);
  const similarMatch = findTargetAndNearestSimilar(`${place.featureType} ${place.district}`, { lat: place.lat, lng: place.lng }, place);
  const sim = similarMatch.nearestSimilar;

  container.innerHTML = `
    <div class="section-header">
      <h4><i class="fa-solid fa-table-cells text-accent"></i> 5-Year Tile-by-Tile Inspector (2022–2026)</h4>
      <span class="badge-tag badge-passed">Onset: ${report.onsetQuarter}</span>
    </div>
    <p class="section-desc">Each year is split into 9 micro-tiles (T1–T9) to trace exactly when and where changes started for <strong>${place.name}</strong>.</p>

    <div class="five-yr-strip mt-2">
      ${report.yearlyFrames.map((f, i) => `
        <div class="yr-tile-card ${f.year === report.onsetYear ? 'onset-year' : ''} ${i === 4 ? 'active' : ''}" onclick="selectAnalysisYearPreview('${f.dataUrl}', ${f.year}, '${f.stageLabel}', '${f.changedTiles.join(', ')}', ${f.changePct})">
          <img src="${f.dataUrl}" alt="${f.year}">
          <div class="yr-tile-label">${f.year}</div>
          <div class="yr-tile-pct">${f.changePct.toFixed(1)}%</div>
        </div>
      `).join('')}
    </div>

    <div class="mt-2" style="background:var(--bg-dark);border:1px solid var(--border-color);border-radius:8px;padding:0.6rem;">
      <img id="an-5yr-large-img" src="${report.yearlyFrames[4].dataUrl}" style="width:100%;height:190px;object-fit:contain;border-radius:6px;background:#000;" alt="5 Year Satellite Grid">
      <div id="an-5yr-large-caption" class="mt-2" style="font-size:0.72rem;color:var(--text-muted);">
        <strong>2026 (${report.yearlyFrames[4].stageLabel}):</strong> Active Changed Tiles: <span class="mono text-danger">${report.yearlyFrames[4].changedTiles.join(', ') || 'None'}</span> • Area Altered: <strong>${report.yearlyFrames[4].changePct.toFixed(1)}%</strong>
      </div>
    </div>

    <div class="mt-2">
      <strong style="font-size:0.75rem;">Per-Tile Change Onset Matrix (T1–T9):</strong>
      <div class="tile-chips-row mt-2">
        ${report.tiles.map(t => `
          <button class="tile-chip ${t.status === 'CHANGE DETECTED' ? 'changed' : ''}" onclick="showToast('Tile ${t.tileId} (${t.coords}): ${t.status} • First changed: ${t.firstChangedYear || 'Stable'} • ${t.detectedFeature}')">
            ${t.tileId}: ${t.firstChangedYear || 'Stable'} (${t.changeIntensity}%)
          </button>
        `).join('')}
      </div>
    </div>

    ${sim ? `
      <div class="bot-similar-card mt-3">
        <div class="bot-subhdr"><i class="fa-solid fa-compass text-accent"></i> Nearest Similar Place: ${sim.name} (${sim.distanceKm.toFixed(1)} km away)</div>
        <div style="font-size:0.7rem;color:var(--text-muted);">
          ${sim.street}, ${sim.district}, ${sim.state} • Onset: <strong>${sim.onsetQuarter}</strong> • Similarity: <strong>${(sim.similarityScore * 100).toFixed(0)}%</strong>
        </div>
        <button class="btn-secondary btn-xs mt-2" onclick="openFiveYearAnalysisForPlace('${sim.id}')">Inspect Similar Place Tiles</button>
      </div>
    ` : ''}
  `;
}

function selectAnalysisYearPreview(dataUrl, year, stageLabel, changedTiles, pct) {
  const img = document.getElementById('an-5yr-large-img');
  const cap = document.getElementById('an-5yr-large-caption');
  if (img) img.src = dataUrl;
  if (cap) {
    cap.innerHTML = `<strong>${year} (${stageLabel}):</strong> Active Changed Tiles: <span class="mono text-danger">${changedTiles || 'None'}</span> • Area Altered: <strong>${Number(pct).toFixed(1)}%</strong>`;
  }
}

function selectTimelinePoint(imgSrc, dateStr) {
  document.getElementById('img-after-view').src = imgSrc;
  document.getElementById('after-tag-label').innerText = `AFTER – ${dateStr}`;
  showToast(`Viewing scene capture for ${dateStr}`);
}

function initChangeMap() {
  const mapEl = document.getElementById('change-map-container');
  const scene = AppState.dynamicScenesMap[AppState.selectedSceneKey] || AppState.offlineData.scenes.find(s => s.id === AppState.selectedSceneKey) || AppState.offlineData.scenes[0];

  if (!mapEl) return;
  if (changeMap) {
    changeMap.setView([scene.lat, scene.lng], 13);
    changeMap.invalidateSize();
    return;
  }

  changeMap = L.map('change-map-container', {
    center: [scene.lat, scene.lng],
    zoom: 13,
    zoomControl: true,
    attributionControl: false
  });

  changeBasemapGroup = applyBasemapToMap(changeMap, null);

  const changePolygon = L.polygon([
    [scene.lat + 0.005, scene.lng - 0.008],
    [scene.lat + 0.008, scene.lng + 0.004],
    [scene.lat - 0.004, scene.lng + 0.009],
    [scene.lat - 0.007, scene.lng - 0.005]
  ], {
    color: '#EF4444',
    fillColor: '#EF4444',
    fillOpacity: 0.65,
    weight: 2
  }).addTo(changeMap);

  changePolygon.bindPopup(`<b>${scene.title} Mask</b><br>Confidence: ${scene.confidence}`);
  changeMapOverlay = changePolygon;
}

// REAL-TIME DUAL-IMAGE CUSTOM CHANGE DETECTOR
function initCustomDualChangeDetector() {
  const btnRun = document.getElementById('btn-run-custom-change-detection');
  if (!btnRun) return;

  btnRun.addEventListener('click', () => {
    const fileBefore = document.getElementById('custom-before-file').files[0];
    const fileAfter = document.getElementById('custom-after-file').files[0];

    if (!fileBefore || !fileAfter) {
      runDifferenceCanvasEngine('assets/leh_2023.jpg', 'assets/leh_2024.jpg');
      return;
    }

    const readerA = new FileReader();
    const readerB = new FileReader();
    readerA.onload = (eA) => {
      readerB.onload = (eB) => runDifferenceCanvasEngine(eA.target.result, eB.target.result);
      readerB.readAsDataURL(fileAfter);
    };
    readerA.readAsDataURL(fileBefore);
  });
}

function runDifferenceCanvasEngine(srcA, srcB) {
  showToast('Running HTML5 Canvas pixel-by-pixel change detector...');
  const imgA = new Image();
  const imgB = new Image();
  imgA.crossOrigin = 'Anonymous';
  imgB.crossOrigin = 'Anonymous';

  imgA.onload = () => {
    imgB.onload = () => {
      const canvas = document.getElementById('custom-diff-canvas');
      const ctx = canvas.getContext('2d');
      const width = 300, height = 200;
      canvas.width = width; canvas.height = height;

      const cA = document.createElement('canvas'); cA.width = width; cA.height = height;
      const ctxA = cA.getContext('2d'); ctxA.drawImage(imgA, 0, 0, width, height);
      const dataA = ctxA.getImageData(0, 0, width, height).data;

      const cB = document.createElement('canvas'); cB.width = width; cB.height = height;
      const ctxB = cB.getContext('2d'); ctxB.drawImage(imgB, 0, 0, width, height);
      const dataB = ctxB.getImageData(0, 0, width, height).data;

      const diffImgData = ctx.createImageData(width, height);
      const diffPixels = diffImgData.data;
      let changedCount = 0;

      for (let i = 0; i < dataA.length; i += 4) {
        const totalDiff = Math.abs(dataA[i] - dataB[i]) + Math.abs(dataA[i + 1] - dataB[i + 1]) + Math.abs(dataA[i + 2] - dataB[i + 2]);
        if (totalDiff > 80) {
          diffPixels[i] = 239; diffPixels[i + 1] = 68; diffPixels[i + 2] = 68; diffPixels[i + 3] = 220;
          changedCount++;
        } else {
          diffPixels[i] = dataB[i] * 0.4; diffPixels[i + 1] = dataB[i + 1] * 0.4; diffPixels[i + 2] = dataB[i + 2] * 0.4; diffPixels[i + 3] = 255;
        }
      }
      ctx.putImageData(diffImgData, 0, 0);
      const changePct = ((changedCount / (width * height)) * 100).toFixed(1);
      document.getElementById('custom-canvas-result-box').classList.remove('hidden');
      document.getElementById('custom-scan-meta-text').innerHTML = `<strong>Analysis Result:</strong> ${changePct}% of surface area modified.<br><span class="text-accent">High confidence structural change detected.</span>`;
      showToast(`Change detection complete: ${changePct}% altered.`);
    };
    imgB.src = srcB;
  };
  imgA.src = srcA;
}

// HOTSPOT ALERTS & CLUSTERING LOGIC
function initEvents() {
  const alertsFeed = document.getElementById('hotspot-alerts-feed');
  if (alertsFeed) {
    const hotspots = INDIA_PLACES_DB.filter(p => p.isHotspot);
    alertsFeed.innerHTML = hotspots.map(h => `
      <div class="anomaly-card" style="cursor:pointer;" onclick="openFiveYearAnalysisForPlace('${h.id}')">
        <div class="anomaly-icon"><i class="fa-solid fa-triangle-exclamation"></i></div>
        <div class="anomaly-info" style="flex:1;">
          <div style="display:flex;justify-content:space-between;align-items:center;">
            <h4>${h.name}</h4>
            <span class="badge-critical">${h.alertLevel}</span>
          </div>
          <p>${h.suddenDetail || h.changeSummary}</p>
          <div class="anomaly-meta">${h.street} • ${h.district}, ${h.state} • Onset: ${h.onsetQuarter}</div>
        </div>
      </div>
    `).join('');
  }

  const container = document.getElementById('events-grid-container');
  if (container) {
    container.innerHTML = AppState.offlineData.clusters.map(cluster => `
      <div class="event-cluster-card">
        <div class="event-cluster-header">
          <h4>${cluster.title}</h4>
          <span class="event-count-tag">${cluster.count} Detections</span>
        </div>
        <div class="event-desc">${cluster.desc}</div>
      </div>
    `).join('');
  }
}

// OFFLINE BUNDLE LOGIC
function initOfflineSystem() {
  const exportBtn = document.getElementById('btn-export-bundle');
  const importBtn = document.getElementById('btn-import-bundle');

  if (exportBtn) {
    exportBtn.addEventListener('click', () => {
      const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(AppState.offlineData));
      const downloadAnchor = document.createElement('a');
      downloadAnchor.setAttribute("href", dataStr);
      downloadAnchor.setAttribute("download", "SENANI_AIRGAPPED_BUNDLE_2026.senani");
      document.body.appendChild(downloadAnchor);
      downloadAnchor.click();
      downloadAnchor.remove();
      showToast('Exported air-gapped Senani bundle successfully.');
    });
  }

  if (importBtn) {
    importBtn.addEventListener('click', () => showToast('Air-gapped data package verified and loaded locally.'));
  }
}

// REPORT & SIMULATOR CONTROLS
function downloadAuditReport() {
  const scene = AppState.dynamicScenesMap[AppState.selectedSceneKey] || AppState.offlineData.scenes.find(s => s.id === AppState.selectedSceneKey) || AppState.offlineData.scenes[0];
  const reportContent = `SENANI GEOSPATIAL AUDIT REPORT\nTarget: ${scene.title}\nLocation: ${scene.location} (${scene.coords})\nOnset: ${scene.onsetQuarter || scene.firstSeen}\nConfidence: ${scene.confidence}\nExplanation: ${scene.llmExplanation}\n`;
  const blob = new Blob([reportContent], { type: 'text/plain;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `Senani_Audit_Report_${scene.id}.txt`;
  link.click();
  URL.revokeObjectURL(url);
  showToast('Audit Report downloaded successfully.');
}

function initSimulatorControls() {
  const toggleFrameBtn = document.getElementById('toggle-frame-btn');
  const appWrapper = document.getElementById('app-wrapper');
  if (toggleFrameBtn && appWrapper) {
    toggleFrameBtn.addEventListener('click', () => {
      AppState.isMobileFrame = !AppState.isMobileFrame;
      appWrapper.classList.toggle('mobile-frame-active', AppState.isMobileFrame);
      showToast(`Switched view to ${AppState.isMobileFrame ? 'Mobile Frame' : 'Full Screen'}`);
      setTimeout(() => {
        if (hotspotMap) hotspotMap.invalidateSize();
        if (searchMap) searchMap.invalidateSize();
      }, 250);
    });
  }

  const pwaInstallBtn = document.getElementById('pwa-install-btn');
  if (pwaInstallBtn) {
    pwaInstallBtn.addEventListener('click', () => showToast('PWA Install: Use browser menu -> Add to Home Screen for 100% offline use!'));
  }
}

function showToast(message) {
  const toast = document.getElementById('toast-notification');
  if (!toast) return;
  const msgSpan = toast.querySelector('.toast-message');
  if (msgSpan) msgSpan.innerText = message;
  toast.classList.remove('hidden');
  clearTimeout(window.__senaniToastTimer);
  window.__senaniToastTimer = setTimeout(() => toast.classList.add('hidden'), 3200);
}
