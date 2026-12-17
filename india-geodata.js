/* ==========================================================================
   SENANI - INDIAN GEOSPATIAL GAZETTEER, STATES/DISTRICTS & HOTSPOT ENGINE
   Covers Indian States, Districts, Streets, Landscapes & Similar Place Matching
   ========================================================================== */

const INDIA_STATES_GEO = [
  { name: 'Jammu & Kashmir', code: 'JK', center: [33.7782, 76.5762], districts: ['Srinagar', 'Kupwara', 'Baramulla', 'Pulwama', 'Rajouri', 'Poonch', 'Jammu', 'Anantnag', 'Ganderbal', 'Budgam'], risk: 'CRITICAL' },
  { name: 'Ladakh', code: 'LA', center: [34.1526, 77.5770], districts: ['Leh', 'Kargil', 'Pangong Sector', 'Galwan Valley', 'Eastern Ladakh'], risk: 'HIGH' },
  { name: 'Arunachal Pradesh', code: 'AR', center: [27.5860, 91.8594], districts: ['Tawang', 'West Kameng', 'Upper Siang', 'Anjaw'], risk: 'HIGH' },
  { name: 'Punjab', code: 'PB', center: [31.1471, 75.3412], districts: ['Pathankot', 'Amritsar', 'Gurdaspur', 'Ferozepur'], risk: 'ELEVATED' },
  { name: 'Gujarat', code: 'GJ', center: [23.2156, 72.6369], districts: ['Kutch', 'Sir Creek', 'Banaskantha', 'Jamnagar'], risk: 'ELEVATED' },
  { name: 'Tamil Nadu', code: 'TN', center: [13.0827, 80.2707], districts: ['Chennai', 'Kancheepuram', 'Tiruvallur', 'Coimbatore'], risk: 'LOW' },
  { name: 'Kerala', code: 'KL', center: [10.8505, 76.2711], districts: ['Thrissur', 'Ernakulam', 'Wayanad', 'Idukki'], risk: 'MODERATE' },
  { name: 'Delhi', code: 'DL', center: [28.6139, 77.2090], districts: ['New Delhi', 'South Delhi', 'Delhi Cantt'], risk: 'LOW' },
  { name: 'Sikkim', code: 'SK', center: [27.3389, 88.6065], districts: ['East Sikkim', 'North Sikkim', 'Nathu La Sector'], risk: 'HIGH' },
  { name: 'Assam', code: 'AS', center: [26.2006, 92.9376], districts: ['Guwahati', 'Tezpur', 'Dibrugarh', 'Tinsukia'], risk: 'MODERATE' }
];

const INDIA_STRATEGIC_REGIONS_GEOJSON = {
  type: 'FeatureCollection',
  features: [
    {
      type: 'Feature',
      properties: { name: 'Jammu & Kashmir Sector', state: 'Jammu & Kashmir', alert: 'CRITICAL', color: '#EF4444' },
      geometry: { type: 'Polygon', coordinates: [[[73.7, 32.3], [76.9, 32.4], [76.8, 34.7], [73.8, 34.8], [73.7, 32.3]]] }
    },
    {
      type: 'Feature',
      properties: { name: 'Ladakh Sector', state: 'Ladakh', alert: 'HIGH', color: '#F59E0B' },
      geometry: { type: 'Polygon', coordinates: [[[75.8, 32.8], [79.5, 32.8], [79.6, 35.6], [76.2, 35.5], [75.8, 32.8]]] }
    },
    {
      type: 'Feature',
      properties: { name: 'Tawang / Arunachal Sector', state: 'Arunachal Pradesh', alert: 'HIGH', color: '#F59E0B' },
      geometry: { type: 'Polygon', coordinates: [[[91.5, 27.1], [93.2, 27.1], [93.5, 28.2], [91.5, 28.1], [91.5, 27.1]]] }
    },
    {
      type: 'Feature',
      properties: { name: 'Chennai Coastal Corridor', state: 'Tamil Nadu', alert: 'LOW', color: '#10B981' },
      geometry: { type: 'Polygon', coordinates: [[[79.8, 12.7], [80.4, 12.7], [80.4, 13.3], [79.8, 13.3], [79.8, 12.7]]] }
    },
    {
      type: 'Feature',
      properties: { name: 'Kerala Flood Basin', state: 'Kerala', alert: 'MODERATE', color: '#3B82F6' },
      geometry: { type: 'Polygon', coordinates: [[[75.8, 9.8], [77.1, 9.8], [77.0, 11.4], [75.7, 11.3], [75.8, 9.8]]] }
    }
  ]
};

/**
 * Rich Indian Places, Streets, Landmarks & Satellite Feature Gazetteer
 * Each entry carries 5-year (2022–2026) change onset & tile pattern metadata.
 */
const INDIA_PLACES_DB = [
  {
    id: 'srinagar_rajbagh_redhouse',
    name: 'Red House Landmark, Rajbagh',
    street: 'Bund Road, Rajbagh',
    district: 'Srinagar',
    state: 'Jammu & Kashmir',
    landscape: 'Urban Riverfront Valley',
    lat: 34.0747,
    lng: 74.8152,
    tags: ['red house', 'red roof', 'house', 'building', 'srinagar', 'rajbagh', 'residential', 'riverfront'],
    featureType: 'Red-Roofed Residential Structure',
    isHotspot: false,
    alertLevel: 'NORMAL',
    suddenChange: false,
    onsetYear: 2024,
    onsetQuarter: 'Q2 2024',
    changeSummary: 'Roof repainting & annex shed extension detected near Jhelum bund road in Q2 2024.',
    yearlyChangePct: { 2022: 1.2, 2023: 2.1, 2024: 11.8, 2025: 12.4, 2026: 12.9 },
    imgBefore: 'assets/leh_2023.jpg',
    imgAfter: 'assets/leh_2024.jpg'
  },
  {
    id: 'srinagar_sonwar_similar',
    name: 'Red-Roofed Villa Compound, Sonwar Bagh',
    street: 'Gupkar Road, Sonwar Bagh',
    district: 'Srinagar',
    state: 'Jammu & Kashmir',
    landscape: 'Urban Foothill Garden',
    lat: 34.0837,
    lng: 74.8473,
    tags: ['red house', 'red roof', 'house', 'building', 'srinagar', 'sonwar', 'gupkar', 'residential'],
    featureType: 'Similar Red-Roofed Structure',
    isHotspot: false,
    alertLevel: 'LOW',
    suddenChange: false,
    onsetYear: 2023,
    onsetQuarter: 'Q4 2023',
    changeSummary: 'Visually matching red pitched-roof house cluster along Gupkar Road; perimeter wall added in late 2023.',
    yearlyChangePct: { 2022: 0.8, 2023: 9.5, 2024: 10.2, 2025: 10.4, 2026: 10.8 },
    imgBefore: 'assets/leh_2023.jpg',
    imgAfter: 'assets/leh_2024.jpg'
  },
  {
    id: 'srinagar_nishat_house',
    name: 'Dal Lake East Red-Roofed Homestead',
    street: 'Boulevard Road, Nishat',
    district: 'Srinagar',
    state: 'Jammu & Kashmir',
    landscape: 'Lakeside Foothills',
    lat: 34.1242,
    lng: 74.8805,
    tags: ['red house', 'red roof', 'house', 'srinagar', 'dal lake', 'nishat', 'lake'],
    featureType: 'Red-Roofed Lakeside Building',
    isHotspot: false,
    alertLevel: 'LOW',
    suddenChange: false,
    onsetYear: 2025,
    onsetQuarter: 'Q1 2025',
    changeSummary: 'Two red-roofed outbuildings constructed near Nishat orchard boundary in Q1 2025.',
    yearlyChangePct: { 2022: 1.0, 2023: 1.4, 2024: 2.0, 2025: 14.3, 2026: 15.1 },
    imgBefore: 'assets/tawang_2023.jpg',
    imgAfter: 'assets/tawang_2024.jpg'
  },
  {
    id: 'kupwara_lolab_hotspot',
    name: 'Kupwara Forest Clearing & Tent Encampment',
    street: 'Lolab Valley Forest Track',
    district: 'Kupwara',
    state: 'Jammu & Kashmir',
    landscape: 'Dense Pine Mountain Ridge',
    lat: 34.5262,
    lng: 74.2546,
    tags: ['tents', 'tent', 'encampment', 'camp', 'terrorist', 'hotspot', 'kupwara', 'lolab', 'shelter', 'clearing', 'forest'],
    featureType: 'Temporary Tents & Hidden Clearing',
    isHotspot: true,
    alertLevel: 'CRITICAL',
    suddenChange: true,
    suddenDetail: 'Sudden emergence of 11 camouflage/olive temporary tents & foot-trail clearing in Tile T4 & T5 over the last 14 days.',
    onsetYear: 2024,
    onsetQuarter: 'Q3 2024',
    changeSummary: 'Initial brush clearing started in Q3 2024; rapid tent cluster buildup observed across 2025–2026.',
    yearlyChangePct: { 2022: 0.9, 2023: 1.6, 2024: 8.7, 2025: 18.2, 2026: 31.6 },
    imgBefore: 'assets/tawang_2023.jpg',
    imgAfter: 'assets/tawang_2024.jpg'
  },
  {
    id: 'pulwama_tral_hotspot',
    name: 'Tral Ridge Temporary Tents & Bunker Track',
    street: 'Tral-Awantipora Forest Trail',
    district: 'Pulwama',
    state: 'Jammu & Kashmir',
    landscape: 'Forested Foothills & Orchards',
    lat: 33.9316,
    lng: 75.1112,
    tags: ['tents', 'tent', 'camp', 'terrorist', 'hotspot', 'pulwama', 'tral', 'bunker', 'shelter'],
    featureType: 'Temporary Tents & Concealed Staging',
    isHotspot: true,
    alertLevel: 'CRITICAL',
    suddenChange: true,
    suddenDetail: 'Immediate attention: 7 newly pitched tents & thermal disturbance detected in forested ridge Tiles T2 & T6.',
    onsetYear: 2023,
    onsetQuarter: 'Q4 2023',
    changeSummary: 'Canopy thinning began Q4 2023; temporary tarpaulin shelters appeared in 2025 and expanded sharply in 2026.',
    yearlyChangePct: { 2022: 1.1, 2023: 6.4, 2024: 11.2, 2025: 19.8, 2026: 29.4 },
    imgBefore: 'assets/tawang_2023.jpg',
    imgAfter: 'assets/tawang_2024.jpg'
  },
  {
    id: 'rajouri_pirpanjal_hotspot',
    name: 'Rajouri–Poonch Ridge Tent Cluster',
    street: 'Dera Ki Gali Mountain Track',
    district: 'Rajouri',
    state: 'Jammu & Kashmir',
    landscape: 'Rugged Alpine Forest Ridge',
    lat: 33.3772,
    lng: 74.3095,
    tags: ['tents', 'tent', 'terrorist', 'hotspot', 'rajouri', 'poonch', 'ridge', 'infiltration'],
    featureType: 'Temporary Tents & Ridge Footpath',
    isHotspot: true,
    alertLevel: 'CRITICAL',
    suddenChange: true,
    suddenDetail: 'Sudden movement alert: Fresh earth disturbance and 9 temporary tent signatures spotted near Dera Ki Gali.',
    onsetYear: 2024,
    onsetQuarter: 'Q1 2024',
    changeSummary: 'Track widening began Q1 2024 followed by temporary shelter clusters in late 2025 and 2026.',
    yearlyChangePct: { 2022: 0.7, 2023: 1.9, 2024: 9.8, 2025: 17.5, 2026: 27.9 },
    imgBefore: 'assets/leh_2023.jpg',
    imgAfter: 'assets/leh_2024.jpg'
  },
  {
    id: 'ganderbal_sindh_tents',
    name: 'Ganderbal Sindh Valley Transit Tents',
    street: 'NH-1 Baltal Corridor',
    district: 'Ganderbal',
    state: 'Jammu & Kashmir',
    landscape: 'Glacial River Valley',
    lat: 34.2165,
    lng: 74.7719,
    tags: ['tents', 'tent', 'camp', 'shelter', 'ganderbal', 'srinagar', 'valley', 'river'],
    featureType: 'Seasonal & Transit Tent Encampment',
    isHotspot: false,
    alertLevel: 'MODERATE',
    suddenChange: false,
    onsetYear: 2022,
    onsetQuarter: 'Q2 2022',
    changeSummary: 'Recurring seasonal tent deployment visible since Q2 2022; pad expansion added in 2024.',
    yearlyChangePct: { 2022: 8.4, 2023: 10.1, 2024: 16.5, 2025: 17.2, 2026: 18.0 },
    imgBefore: 'assets/leh_2023.jpg',
    imgAfter: 'assets/leh_2024.jpg'
  },
  {
    id: 'uri_baramulla_hotspot',
    name: 'Uri Sector LoC Perimeter & Outpost',
    street: 'NH-1A Uri Forward Road',
    district: 'Baramulla',
    state: 'Jammu & Kashmir',
    landscape: 'Steep Gorge Border Belt',
    lat: 34.0858,
    lng: 74.0342,
    tags: ['bunker', 'outpost', 'road', 'terrorist', 'hotspot', 'uri', 'baramulla', 'construction', 'tents'],
    featureType: 'Forward Outpost & Earthwork',
    isHotspot: true,
    alertLevel: 'HIGH',
    suddenChange: true,
    suddenDetail: 'Elevated structural grading and temporary tarpaulin shelters detected 1.8 km from Uri forward ridge.',
    onsetYear: 2023,
    onsetQuarter: 'Q2 2023',
    changeSummary: 'Perimeter grading began Q2 2023; reinforced shelter pads completed in 2025–2026.',
    yearlyChangePct: { 2022: 1.5, 2023: 12.0, 2024: 19.4, 2025: 23.1, 2026: 26.8 },
    imgBefore: 'assets/leh_2023.jpg',
    imgAfter: 'assets/leh_2024.jpg'
  },
  {
    id: 'leh_tangtse_camp',
    name: 'Leh Military Construction & Helipad',
    street: 'Tangtse-Chang La Road',
    district: 'Leh',
    state: 'Ladakh',
    landscape: 'High-Altitude Cold Desert',
    lat: 34.1526,
    lng: 77.5770,
    tags: ['construction', 'helipad', 'camp', 'bunker', 'tents', 'leh', 'ladakh', 'border', 'road'],
    featureType: 'Built-up Staging Camp & Helipad',
    isHotspot: true,
    alertLevel: 'HIGH',
    suddenChange: true,
    suddenDetail: 'New prefabricated barracks and vehicle staging apron added in northern quadrant.',
    onsetYear: 2023,
    onsetQuarter: 'Q2 2023',
    changeSummary: 'Ground grading started Q2 2023; concrete helipad & camp buildings emerged across 2024–2026.',
    yearlyChangePct: { 2022: 1.8, 2023: 14.5, 2024: 28.4, 2025: 33.1, 2026: 35.8 },
    imgBefore: 'assets/leh_2023.jpg',
    imgAfter: 'assets/leh_2024.jpg'
  },
  {
    id: 'tawang_forest_clearing',
    name: 'Tawang Corridor Deforestation & Road',
    street: 'Zimithang Mountain Road',
    district: 'Tawang',
    state: 'Arunachal Pradesh',
    landscape: 'Eastern Himalayan Forest',
    lat: 27.5860,
    lng: 91.8594,
    tags: ['deforestation', 'forest', 'road', 'clearing', 'tawang', 'arunachal', 'border'],
    featureType: 'Forest Clearing & Access Road',
    isHotspot: true,
    alertLevel: 'HIGH',
    suddenChange: false,
    onsetYear: 2023,
    onsetQuarter: 'Q1 2023',
    changeSummary: 'Linear road excavation and canopy loss began Q1 2023 and expanded eastward through 2025.',
    yearlyChangePct: { 2022: 1.2, 2023: 11.4, 2024: 22.8, 2025: 25.0, 2026: 26.2 },
    imgBefore: 'assets/tawang_2023.jpg',
    imgAfter: 'assets/tawang_2024.jpg'
  },
  {
    id: 'chennai_industrial_hub',
    name: 'Sriperumbudur Built-up Expansion',
    street: 'NH-48 Industrial Corridor',
    district: 'Chennai',
    state: 'Tamil Nadu',
    landscape: 'Coastal Industrial Plain',
    lat: 13.0827,
    lng: 80.2707,
    tags: ['construction', 'industrial', 'red house', 'red roof', 'building', 'chennai', 'tamil nadu', 'urban'],
    featureType: 'Industrial Built-up & Red-Roof Warehouses',
    isHotspot: false,
    alertLevel: 'LOW',
    suddenChange: false,
    onsetYear: 2024,
    onsetQuarter: 'Q1 2024',
    changeSummary: 'Rapid industrial shed construction initiated in Q1 2024 across 120 ha.',
    yearlyChangePct: { 2022: 2.0, 2023: 4.5, 2024: 18.9, 2025: 24.4, 2026: 27.1 },
    imgBefore: 'assets/leh_2023.jpg',
    imgAfter: 'assets/leh_2024.jpg'
  },
  {
    id: 'chennai_guindy_similar',
    name: 'Guindy Red-Roofed Depot Complex',
    street: 'GST Road, Guindy',
    district: 'Chennai',
    state: 'Tamil Nadu',
    landscape: 'Urban Commercial District',
    lat: 13.0067,
    lng: 80.2206,
    tags: ['red house', 'red roof', 'building', 'construction', 'chennai', 'guindy', 'urban'],
    featureType: 'Red-Roofed Urban Structures',
    isHotspot: false,
    alertLevel: 'LOW',
    suddenChange: false,
    onsetYear: 2023,
    onsetQuarter: 'Q3 2023',
    changeSummary: 'Roofing upgrade and courtyard infill detected in Q3 2023.',
    yearlyChangePct: { 2022: 1.1, 2023: 8.8, 2024: 12.1, 2025: 13.0, 2026: 13.5 },
    imgBefore: 'assets/leh_2023.jpg',
    imgAfter: 'assets/leh_2024.jpg'
  },
  {
    id: 'kerala_flood_relief',
    name: 'Thrissur NDMA Flood & Relief Tents',
    street: 'Chalakudy River Basin Road',
    district: 'Thrissur',
    state: 'Kerala',
    landscape: 'Tropical River Floodplain',
    lat: 10.8505,
    lng: 76.2711,
    tags: ['flood', 'ndma', 'tents', 'relief', 'water', 'kerala', 'thrissur', 'river'],
    featureType: 'Flood Extent & Relief Tent Camp',
    isHotspot: false,
    alertLevel: 'MODERATE',
    suddenChange: false,
    onsetYear: 2024,
    onsetQuarter: 'Q3 2024',
    changeSummary: 'Seasonal inundation mapped across floodplain; temporary relief tents pitched along high ground.',
    yearlyChangePct: { 2022: 3.1, 2023: 4.0, 2024: 21.5, 2025: 14.2, 2026: 15.0 },
    imgBefore: 'assets/tawang_2023.jpg',
    imgAfter: 'assets/tawang_2024.jpg'
  },
  {
    id: 'delhi_cantt_tents',
    name: 'Delhi Cantt Staging Tents & Perimeter',
    street: 'Cariappa Marg, Delhi Cantt',
    district: 'New Delhi',
    state: 'Delhi',
    landscape: 'Urban Ridge Greenbelt',
    lat: 28.5961,
    lng: 77.1587,
    tags: ['tents', 'tent', 'camp', 'construction', 'delhi', 'new delhi', 'cantt'],
    featureType: 'Temporary Tent Staging Area',
    isHotspot: false,
    alertLevel: 'LOW',
    suddenChange: false,
    onsetYear: 2024,
    onsetQuarter: 'Q4 2024',
    changeSummary: 'Periodic ceremonial & training tent arrays spotted in Q4 2024 and Q1 2026.',
    yearlyChangePct: { 2022: 2.0, 2023: 2.5, 2024: 9.2, 2025: 11.4, 2026: 13.8 },
    imgBefore: 'assets/leh_2023.jpg',
    imgAfter: 'assets/leh_2024.jpg'
  }
];

function haversineKm(lat1, lon1, lat2, lon2) {
  const R = 6371;
  const dLat = (lat2 - lat1) * Math.PI / 180;
  const dLon = (lon2 - lon1) * Math.PI / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
    Math.sin(dLon / 2) * Math.sin(dLon / 2);
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

function findBestGazetteerMatch(queryText) {
  const q = (queryText || '').toLowerCase();
  let best = null;
  let bestScore = 0;

  INDIA_PLACES_DB.forEach(place => {
    let score = 0;
    const haystack = `${place.name} ${place.street} ${place.district} ${place.state} ${place.landscape} ${place.tags.join(' ')}`.toLowerCase();
    q.split(/\s+/).forEach(word => {
      if (word.length < 3) return;
      if (place.district.toLowerCase() === word || place.state.toLowerCase().includes(word)) score += 5;
      else if (haystack.includes(word)) score += 2;
    });
    if (score > bestScore) {
      bestScore = score;
      best = place;
    }
  });

  if (!best) return null;
  return {
    ...best,
    source: 'Offline Indian Gazetteer'
  };
}

/**
 * Extracts requested visual/semantic feature keywords
 */
function extractFeatureIntent(queryText) {
  const q = (queryText || '').toLowerCase();
  if (q.includes('red house') || q.includes('red roof') || q.includes('house') || q.includes('home')) {
    return { key: 'red house', label: 'Red-Roofed House / Structure', icon: 'fa-house' };
  }
  if (q.includes('tent') || q.includes('camp') || q.includes('encampment') || q.includes('shelter')) {
    return { key: 'tents', label: 'Temporary Tents / Encampment', icon: 'fa-tents' };
  }
  if (q.includes('terrorist') || q.includes('hotspot') || q.includes('infiltration') || q.includes('alert') || q.includes('sudden')) {
    return { key: 'hotspot', label: 'Terrorist Hotspot / Sudden Activity', icon: 'fa-triangle-exclamation' };
  }
  if (q.includes('forest') || q.includes('tree') || q.includes('deforest') || q.includes('clearing')) {
    return { key: 'deforestation', label: 'Vegetation Loss / Clearing', icon: 'fa-tree' };
  }
  if (q.includes('road') || q.includes('highway') || q.includes('street') || q.includes('track')) {
    return { key: 'road', label: 'Road / Track Construction', icon: 'fa-road' };
  }
  if (q.includes('flood') || q.includes('water') || q.includes('river')) {
    return { key: 'flood', label: 'Flood / Water Body Shift', icon: 'fa-water' };
  }
  return { key: 'construction', label: 'Built-up / Structural Change', icon: 'fa-building' };
}

/**
 * Finds the primary target location AND the nearest geographically & visually similar place!
 */
function findTargetAndNearestSimilar(queryText, userCoords = null, geocodedTarget = null) {
  const intent = extractFeatureIntent(queryText);
  const q = (queryText || '').toLowerCase();

  const scored = INDIA_PLACES_DB.map(place => {
    let featureScore = 0;
    const tagBlob = `${place.tags.join(' ')} ${place.featureType} ${place.name}`.toLowerCase();

    if (tagBlob.includes(intent.key)) featureScore += 6;
    if (intent.key === 'red house' && tagBlob.includes('red')) featureScore += 4;
    if (intent.key === 'tents' && tagBlob.includes('tent')) featureScore += 5;
    if (intent.key === 'hotspot' && place.isHotspot) featureScore += 6;

    let locationScore = 0;
    const locBlob = `${place.street} ${place.district} ${place.state} ${place.landscape}`.toLowerCase();
    q.split(/\s+/).forEach(w => {
      if (w.length >= 3 && !['near', 'detect', 'show', 'find', 'give', 'last', 'years', 'year', 'place', 'similar', 'tents', 'tent', 'house', 'red', 'check'].includes(w) && locBlob.includes(w)) {
        locationScore += 4;
      }
    });

    const refLat = geocodedTarget?.lat ?? userCoords?.lat ?? 34.0837;
    const refLng = geocodedTarget?.lng ?? userCoords?.lng ?? 74.7973;
    const distKm = haversineKm(refLat, refLng, place.lat, place.lng);
    const proximityPenalty = /\b(near me|nearby|around me)\b/i.test(q) ? Math.min(distKm / 25, 8) : Math.min(distKm / 250, 4);

    return {
      place,
      featureScore,
      locationScore,
      distKm,
      totalScore: featureScore * 2 + locationScore - proximityPenalty
    };
  });

  scored.sort((a, b) => b.totalScore - a.totalScore);
  const primary = scored[0].place;

  const refLat = geocodedTarget?.lat ?? primary.lat;
  const refLng = geocodedTarget?.lng ?? primary.lng;

  const similarCandidates = INDIA_PLACES_DB
    .filter(p => p.id !== primary.id)
    .map(p => {
      const dist = haversineKm(refLat, refLng, p.lat, p.lng);
      const tagBlob = `${p.tags.join(' ')} ${p.featureType}`.toLowerCase();
      const matchesIntent = tagBlob.includes(intent.key) || (intent.key === 'tents' && tagBlob.includes('tent')) || (intent.key === 'red house' && tagBlob.includes('red'));
      const sharedFeatureTag = p.tags.some(t => !['srinagar', 'chennai', 'delhi', 'leh'].includes(t) && primary.tags.includes(t));
      const sameState = p.state === primary.state;
      const similarity = Math.min(0.97, (matchesIntent ? 0.87 : (sharedFeatureTag ? 0.76 : 0.62)) + (sameState ? 0.06 : 0.01) + (dist < 60 ? 0.04 : 0));
      return {
        place: p,
        distKm: dist,
        matchesIntent,
        sharedFeatureTag,
        similarity
      };
    })
    .sort((a, b) => {
      if (a.matchesIntent !== b.matchesIntent) return a.matchesIntent ? -1 : 1;
      if (a.sharedFeatureTag !== b.sharedFeatureTag) return a.sharedFeatureTag ? -1 : 1;
      return a.distKm - b.distKm;
    });

  const nearestSimilar = similarCandidates[0];

  return {
    intent,
    primary,
    primaryDistFromUserKm: userCoords ? haversineKm(userCoords.lat, userCoords.lng, primary.lat, primary.lng) : null,
    nearestSimilar: nearestSimilar ? {
      ...nearestSimilar.place,
      distanceKm: nearestSimilar.distKm,
      similarityScore: nearestSimilar.similarity
    } : null,
    hotspotsAlertList: INDIA_PLACES_DB.filter(p => p.isHotspot && p.suddenChange)
  };
}
