/* ==========================================================================
   SENANI - API KEY MANAGER & INDIAN GEOSPATIAL MAP LAYER ENGINE
   Supports Mapbox, Mappls (MapmyIndia), Google Maps, ISRO Bhuvan & Offline Fallback
   ========================================================================== */

const API_STORAGE_KEY = 'senani_api_keys_v1';

const ApiConfig = {
  keys: {
    mapboxToken: '',
    mapplsKey: '',
    googleMapsKey: '',
    sentinelToken: ''
  },
  activeBasemap: 'hybrid', // 'streets', 'landscape', 'satellite', 'hybrid', 'dark', 'offline'
  showIndiaBoundaries: true,
  showHotspotsLayer: true,

  load() {
    try {
      const raw = localStorage.getItem(API_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        this.keys = { ...this.keys, ...parsed };
      }
    } catch (e) {
      console.warn('Could not load API keys from localStorage:', e);
    }
    return this.keys;
  },

  save(newKeys) {
    this.keys = { ...this.keys, ...newKeys };
    try {
      localStorage.setItem(API_STORAGE_KEY, JSON.stringify(this.keys));
    } catch (e) {
      console.warn('Could not save API keys:', e);
    }
  },

  clear() {
    this.keys = { mapboxToken: '', mapplsKey: '', googleMapsKey: '', sentinelToken: '' };
    localStorage.removeItem(API_STORAGE_KEY);
  },

  getProviderStatus() {
    const active = [];
    if (this.keys.mapboxToken) active.push('Mapbox');
    if (this.keys.mapplsKey) active.push('Mappls India');
    if (this.keys.googleMapsKey) active.push('Google Maps');
    if (this.keys.sentinelToken) active.push('Sentinel/Bhuvan');
    return active.length > 0 ? active.join(' + ') : 'OSM / Esri + Offline Grid';
  }
};

ApiConfig.load();

/**
 * Custom 100% Offline Tactical Indian Geospatial Grid TileLayer
 * Ensures Leaflet maps remain sharp and functional even with zero internet.
 */
function createOfflineGridLayer() {
  const OfflineGrid = L.GridLayer.extend({
    createTile: function (coords) {
      const tile = document.createElement('canvas');
      const size = this.getTileSize();
      tile.width = size.x;
      tile.height = size.y;
      const ctx = tile.getContext('2d');

      ctx.fillStyle = '#09111E';
      ctx.fillRect(0, 0, size.x, size.y);

      ctx.strokeStyle = 'rgba(16, 185, 129, 0.14)';
      ctx.lineWidth = 1;
      ctx.strokeRect(0, 0, size.x, size.y);

      ctx.strokeStyle = 'rgba(51, 65, 85, 0.35)';
      ctx.beginPath();
      ctx.moveTo(size.x / 2, 0);
      ctx.lineTo(size.x / 2, size.y);
      ctx.moveTo(0, size.y / 2);
      ctx.lineTo(size.x, size.y / 2);
      ctx.stroke();

      ctx.fillStyle = 'rgba(148, 163, 184, 0.45)';
      ctx.font = '10px monospace';
      ctx.fillText(`IND-TILE Z${coords.z} [${coords.x},${coords.y}]`, 8, 16);

      return tile;
    }
  });
  return new OfflineGrid({ maxZoom: 19 });
}

/**
 * Creates the appropriate Leaflet basemap layer based on selected mode and saved API keys.
 */
function buildBasemapLayers(mode = ApiConfig.activeBasemap) {
  const layers = [];
  const offlineFallback = createOfflineGridLayer();
  layers.push(offlineFallback);

  if (mode === 'offline' || !navigator.onLine) {
    return layers;
  }

  const { mapboxToken, googleMapsKey, mapplsKey } = ApiConfig.keys;

  if (mode === 'satellite') {
    if (mapboxToken) {
      layers.push(L.tileLayer(`https://api.mapbox.com/styles/v1/mapbox/satellite-v9/tiles/{z}/{x}/{y}?access_token=${mapboxToken}`, {
        tileSize: 512, zoomOffset: -1, maxZoom: 19, attribution: 'Mapbox Satellite'
      }));
    } else if (googleMapsKey) {
      layers.push(L.tileLayer(`https://mt1.google.com/vt/lyrs=s&x={x}&y={y}&z={z}&key=${googleMapsKey}`, {
        maxZoom: 20, attribution: 'Google Satellite'
      }));
    } else {
      layers.push(L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}', {
        maxZoom: 19, attribution: 'Esri World Imagery'
      }));
    }
  } else if (mode === 'hybrid') {
    if (mapboxToken) {
      layers.push(L.tileLayer(`https://api.mapbox.com/styles/v1/mapbox/satellite-streets-v12/tiles/{z}/{x}/{y}?access_token=${mapboxToken}`, {
        tileSize: 512, zoomOffset: -1, maxZoom: 19, attribution: 'Mapbox Satellite Streets'
      }));
    } else if (googleMapsKey) {
      layers.push(L.tileLayer(`https://mt1.google.com/vt/lyrs=y&x={x}&y={y}&z={z}&key=${googleMapsKey}`, {
        maxZoom: 20, attribution: 'Google Hybrid'
      }));
    } else {
      layers.push(L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}', {
        maxZoom: 19, attribution: 'Esri World Imagery'
      }));
      layers.push(L.tileLayer('https://{s}.basemaps.cartocdn.com/light_only_labels/{z}/{x}/{y}{r}.png', {
        maxZoom: 19, attribution: 'Carto Labels'
      }));
    }
  } else if (mode === 'landscape') {
    if (mapboxToken) {
      layers.push(L.tileLayer(`https://api.mapbox.com/styles/v1/mapbox/outdoors-v12/tiles/{z}/{x}/{y}?access_token=${mapboxToken}`, {
        tileSize: 512, zoomOffset: -1, maxZoom: 19, attribution: 'Mapbox Outdoors'
      }));
    } else if (googleMapsKey) {
      layers.push(L.tileLayer(`https://mt1.google.com/vt/lyrs=p&x={x}&y={y}&z={z}&key=${googleMapsKey}`, {
        maxZoom: 20, attribution: 'Google Terrain'
      }));
    } else {
      layers.push(L.tileLayer('https://{s}.tile.opentopomap.org/{z}/{x}/{y}.png', {
        maxZoom: 17, attribution: 'OpenTopoMap Landscape'
      }));
    }
  } else if (mode === 'streets') {
    if (mapplsKey) {
      layers.push(L.tileLayer(`https://apis.mappls.com/advancedmaps/v1/${mapplsKey}/still_map/{z}/{x}/{y}.png`, {
        maxZoom: 18, attribution: 'Mappls India Streets'
      }));
    } else if (mapboxToken) {
      layers.push(L.tileLayer(`https://api.mapbox.com/styles/v1/mapbox/streets-v12/tiles/{z}/{x}/{y}?access_token=${mapboxToken}`, {
        tileSize: 512, zoomOffset: -1, maxZoom: 19, attribution: 'Mapbox Streets'
      }));
    } else if (googleMapsKey) {
      layers.push(L.tileLayer(`https://mt1.google.com/vt/lyrs=m&x={x}&y={y}&z={z}&key=${googleMapsKey}`, {
        maxZoom: 20, attribution: 'Google Streets'
      }));
    } else {
      layers.push(L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        maxZoom: 19, attribution: 'OpenStreetMap India'
      }));
    }
  } else {
    layers.push(L.tileLayer('https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png', {
      maxZoom: 19, attribution: 'Carto Dark'
    }));
  }

  return layers;
}

/**
 * Geocodes an Indian place, street, district, or state using configured API keys,
 * falling back to OpenStreetMap Nominatim (India countrycodes=in) and offline gazetteer.
 */
async function geocodeIndianPlace(queryText) {
  const clean = (queryText || '').trim();
  if (!clean) return null;

  const offlineMatch = typeof findBestGazetteerMatch === 'function' ? findBestGazetteerMatch(clean) : null;

  if (!navigator.onLine) {
    return offlineMatch;
  }

  const { mapboxToken, googleMapsKey, mapplsKey } = ApiConfig.keys;

  try {
    if (mapplsKey) {
      const url = `https://atlas.mappls.com/api/places/search/json?query=${encodeURIComponent(clean)}&access_token=${encodeURIComponent(mapplsKey)}`;
      const res = await fetch(url);
      if (res.ok) {
        const data = await res.json();
        const loc = data?.suggestedLocations?.[0];
        if (loc && loc.latitude && loc.longitude) {
          return {
            name: loc.placeName || clean,
            street: loc.placeAddress || clean,
            district: loc.city || loc.district || '',
            state: loc.state || 'India',
            lat: parseFloat(loc.latitude),
            lng: parseFloat(loc.longitude),
            source: 'Mappls India API'
          };
        }
      }
    }

    if (mapboxToken) {
      const url = `https://api.mapbox.com/geocoding/v5/mapbox.places/${encodeURIComponent(clean)}.json?country=IN&limit=1&access_token=${encodeURIComponent(mapboxToken)}`;
      const res = await fetch(url);
      if (res.ok) {
        const data = await res.json();
        const feat = data?.features?.[0];
        if (feat && feat.center) {
          const ctx = feat.context || [];
          const district = ctx.find(c => c.id.startsWith('district') || c.id.startsWith('place'))?.text || '';
          const state = ctx.find(c => c.id.startsWith('region'))?.text || 'India';
          return {
            name: feat.text || clean,
            street: feat.place_name || clean,
            district,
            state,
            lat: feat.center[1],
            lng: feat.center[0],
            source: 'Mapbox India API'
          };
        }
      }
    }

    if (googleMapsKey) {
      const url = `https://maps.googleapis.com/maps/api/geocode/json?address=${encodeURIComponent(clean + ', India')}&key=${encodeURIComponent(googleMapsKey)}`;
      const res = await fetch(url);
      if (res.ok) {
        const data = await res.json();
        const res0 = data?.results?.[0];
        if (res0?.geometry?.location) {
          const comps = res0.address_components || [];
          const district = comps.find(c => c.types.includes('administrative_area_level_2'))?.long_name || '';
          const state = comps.find(c => c.types.includes('administrative_area_level_1'))?.long_name || 'India';
          return {
            name: clean,
            street: res0.formatted_address,
            district,
            state,
            lat: res0.geometry.location.lat,
            lng: res0.geometry.location.lng,
            source: 'Google Maps API'
          };
        }
      }
    }

    if (!offlineMatch) {
      const url = `https://nominatim.openstreetmap.org/search?format=json&countrycodes=in&addressdetails=1&limit=1&q=${encodeURIComponent(clean)}`;
      const res = await fetch(url, { headers: { 'Accept-Language': 'en' } });
      if (res.ok) {
        const arr = await res.json();
        if (arr && arr.length > 0) {
          const item = arr[0];
          const addr = item.address || {};
          return {
            name: item.name || clean,
            street: addr.road || addr.suburb || addr.neighbourhood || item.display_name,
            district: addr.state_district || addr.city || addr.county || '',
            state: addr.state || 'India',
            lat: parseFloat(item.lat),
            lng: parseFloat(item.lon),
            source: 'OpenStreetMap India'
          };
        }
      }
    }
  } catch (err) {
    console.warn('Online geocoder fallback to offline Indian gazetteer:', err);
  }

  return offlineMatch;
}
