/* ==========================================================================
   SENANI - 5-YEAR TILE-BY-TILE MULTI-TEMPORAL SATELLITE ANALYZER (2022-2026)
   Generates 3x3 Geospatial Micro-Tiles across 5 years & identifies change onset
   ========================================================================== */

const YEARS_5YR = [2022, 2023, 2024, 2025, 2026];

function seededRand(seed) {
  let s = seed % 2147483647;
  if (s <= 0) s += 2147483646;
  return function () {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

function hashString(str) {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h += (h << 1) + (h << 4) + (h << 7) + (h << 8) + (h << 24);
  }
  return Math.abs(h);
}

/**
 * Renders a synthetic high-detail satellite image for a specific year (2022-2026)
 * with 3x3 tile grid lines and highlighted changed tiles.
 */
function renderYearSatelliteTileCanvas(place, year, intentKey, showGrid = true) {
  const width = 300;
  const height = 210;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');

  const seedBase = hashString(place.id || place.name || 'senani');
  const rand = seededRand(seedBase + 17);

  // 1. Landscape base palette
  const landscape = (place.landscape || '').toLowerCase();
  let bgBase = '#283624'; // pine / forest
  let accentTerrain = '#1e291b';
  if (landscape.includes('desert') || landscape.includes('ridge') || landscape.includes('gorge')) {
    bgBase = '#544636';
    accentTerrain = '#3d3226';
  } else if (landscape.includes('urban') || landscape.includes('industrial') || landscape.includes('valley')) {
    bgBase = '#343c32';
    accentTerrain = '#2a3028';
  } else if (landscape.includes('flood') || landscape.includes('river')) {
    bgBase = '#22362d';
    accentTerrain = '#1a2c38';
  }

  ctx.fillStyle = bgBase;
  ctx.fillRect(0, 0, width, height);

  // Terrain texture patches & elevation contours
  for (let i = 0; i < 65; i++) {
    ctx.fillStyle = rand() > 0.5 ? accentTerrain : 'rgba(255,255,255,0.03)';
    const x = rand() * width;
    const y = rand() * height;
    const r = 8 + rand() * 28;
    ctx.beginPath();
    ctx.ellipse(x, y, r, r * 0.65, rand() * Math.PI, 0, Math.PI * 2);
    ctx.fill();
  }

  // Draw persistent road / river artery
  ctx.strokeStyle = landscape.includes('river') || landscape.includes('valley') ? '#265c78' : '#7a7367';
  ctx.lineWidth = landscape.includes('river') ? 8 : 4;
  ctx.beginPath();
  ctx.moveTo(0, height * 0.72);
  ctx.bezierCurveTo(width * 0.35, height * 0.55, width * 0.65, height * 0.8, width, height * 0.42);
  ctx.stroke();

  // Determine change progression for this year relative to onsetYear
  const onset = place.onsetYear || 2024;
  const yearPct = place.yearlyChangePct?.[year] ?? (year < onset ? 1.5 : 12 + (year - onset) * 7);
  const activeStage = year < onset ? 0 : (year === onset ? 1 : (year === onset + 1 ? 2 : 3));

  // Determine which of the 9 tiles (0..8) undergo changes
  const targetTileIndices = place.isHotspot ? [1, 3, 4, 5] : [3, 4, 7];
  const tileW = width / 3;
  const tileH = height / 3;

  // Draw pre-existing baseline features (e.g., quiet houses or trees)
  if (intentKey === 'red house' || (place.tags && place.tags.includes('red house'))) {
    // Baseline neighborhood structures
    ctx.fillStyle = '#9ca3af';
    ctx.fillRect(36, 38, 18, 14);
    ctx.fillRect(225, 138, 20, 15);
    // Target red-roofed house appears / expands from onset
    if (activeStage >= 1) {
      ctx.fillStyle = '#dc2626'; // Distinct red roof
      ctx.fillRect(tileW + 24, tileH + 16, 26, 20);
      ctx.strokeStyle = '#fca5a5';
      ctx.lineWidth = 1;
      ctx.strokeRect(tileW + 24, tileH + 16, 26, 20);
      if (activeStage >= 2) {
        ctx.fillStyle = '#b91c1c';
        ctx.fillRect(tileW + 56, tileH + 22, 18, 14);
      }
    } else {
      // Pre-change empty plot / old grey roof
      ctx.fillStyle = '#6b7280';
      ctx.fillRect(tileW + 26, tileH + 18, 16, 12);
    }
  } else if (intentKey === 'tents' || intentKey === 'hotspot' || (place.tags && place.tags.includes('tents'))) {
    // Draw vegetation trees across ridge
    for (let t = 0; t < 40; t++) {
      ctx.fillStyle = '#1d4023';
      ctx.beginPath();
      ctx.arc(rand() * width, rand() * height, 4 + rand() * 4, 0, Math.PI * 2);
      ctx.fill();
    }
    if (activeStage >= 1) {
      // Cleared dirt pad
      ctx.fillStyle = '#6b5b45';
      ctx.fillRect(tileW + 8, tileH + 6, tileW * 0.85, tileH * 0.82);
      if (activeStage >= 2) {
        ctx.fillRect(8, tileH + 12, tileW * 0.78, tileH * 0.7);
      }
      // Draw tent polygons (olive / white / orange tarpaulin signatures)
      const tentCount = activeStage === 1 ? 3 : (activeStage === 2 ? 7 : 11);
      const tentCoords = [
        [tileW + 18, tileH + 14], [tileW + 38, tileH + 16], [tileW + 58, tileH + 18],
        [tileW + 22, tileH + 36], [tileW + 46, tileH + 38], [tileW + 68, tileH + 34],
        [20, tileH + 22], [44, tileH + 26], [24, tileH + 44],
        [tileW + 30, 26], [tileW + 52, 30]
      ];
      for (let k = 0; k < Math.min(tentCount, tentCoords.length); k++) {
        const [tx, ty] = tentCoords[k];
        ctx.fillStyle = k % 3 === 0 ? '#d97706' : '#d1d5db';
        ctx.fillRect(tx, ty, 12, 8);
        ctx.strokeStyle = '#111827';
        ctx.lineWidth = 0.8;
        ctx.strokeRect(tx, ty, 12, 8);
      }
    }
  } else {
    // General construction / road / deforestation / flood
    if (activeStage >= 1) {
      ctx.fillStyle = intentKey === 'flood' ? 'rgba(59, 130, 246, 0.55)' : '#8c7a64';
      ctx.fillRect(tileW + 10, tileH + 8, tileW * 0.82, tileH * 0.8);
      if (intentKey !== 'flood' && intentKey !== 'deforestation') {
        ctx.fillStyle = '#cbd5e1';
        ctx.fillRect(tileW + 18, tileH + 16, 28, 16);
        if (activeStage >= 2) {
          ctx.fillRect(tileW + 52, tileH + 18, 22, 24);
          ctx.fillRect(16, tileH + 20, 32, 18);
        }
      }
    }
  }

  // Highlight changed tiles in 3x3 grid
  const changedTileIds = [];
  if (showGrid) {
    for (let row = 0; row < 3; row++) {
      for (let col = 0; col < 3; col++) {
        const idx = row * 3 + col;
        const tileId = `T${idx + 1}`;
        const x = col * tileW;
        const y = row * tileH;

        const isChanged =
          (activeStage === 1 && idx === targetTileIndices[1]) ||
          (activeStage === 2 && (idx === targetTileIndices[0] || idx === targetTileIndices[1])) ||
          (activeStage >= 3 && targetTileIndices.includes(idx));

        if (isChanged) {
          changedTileIds.push(tileId);
          ctx.fillStyle = 'rgba(239, 68, 68, 0.18)';
          ctx.fillRect(x + 1, y + 1, tileW - 2, tileH - 2);
          ctx.strokeStyle = '#EF4444';
          ctx.lineWidth = 1.6;
          ctx.strokeRect(x + 1, y + 1, tileW - 2, tileH - 2);
        } else {
          ctx.strokeStyle = 'rgba(148, 163, 184, 0.35)';
          ctx.lineWidth = 0.8;
          ctx.strokeRect(x, y, tileW, tileH);
        }

        // Tile badge label
        ctx.fillStyle = isChanged ? 'rgba(239, 68, 68, 0.9)' : 'rgba(15, 23, 42, 0.78)';
        ctx.fillRect(x + 3, y + 3, 22, 13);
        ctx.fillStyle = '#F8FAFC';
        ctx.font = 'bold 9px monospace';
        ctx.fillText(tileId, x + 6, y + 12);
      }
    }
  }

  // Top-right Year & Change % overlay
  ctx.fillStyle = 'rgba(15, 23, 42, 0.88)';
  ctx.fillRect(width - 96, 4, 92, 18);
  ctx.fillStyle = activeStage > 0 ? '#F87171' : '#34D399';
  ctx.font = 'bold 10px monospace';
  ctx.fillText(`${year} • ${yearPct.toFixed(1)}%`, width - 91, 16);

  return {
    year,
    dataUrl: canvas.toDataURL('image/png'),
    changePct: yearPct,
    changedTiles: changedTileIds,
    stageLabel: activeStage === 0 ? 'Baseline (No Change)' : (activeStage === 1 ? 'Change Onset Detected' : (activeStage === 2 ? 'Active Expansion' : 'Current High Activity'))
  };
}

/**
 * Runs complete 5-year (2022–2026) tile-by-tile multi-temporal analysis for a place.
 */
function analyzePlaceFiveYearsTileByTile(place, intentKey = 'construction') {
  const yearlyFrames = YEARS_5YR.map(yr => renderYearSatelliteTileCanvas(place, yr, intentKey, true));

  const onsetYear = place.onsetYear || 2024;
  const onsetQuarter = place.onsetQuarter || `Q2 ${onsetYear}`;

  // Build 9 tile inspection records (T1..T9)
  const tileRecords = [];
  for (let i = 0; i < 9; i++) {
    const tileId = `T${i + 1}`;
    const row = Math.floor(i / 3);
    const col = i % 3;
    const microLat = +(place.lat + (1 - row) * 0.0025).toFixed(4);
    const microLng = +(place.lng + (col - 1) * 0.0025).toFixed(4);

    // Find earliest year this specific tile showed change
    const firstChangedFrame = yearlyFrames.find(f => f.changedTiles.includes(tileId));
    const latestFrame = yearlyFrames[yearlyFrames.length - 1];
    const isCurrentlyChanged = latestFrame.changedTiles.includes(tileId);

    tileRecords.push({
      tileId,
      row,
      col,
      coords: `${microLat}° N, ${microLng}° E`,
      lat: microLat,
      lng: microLng,
      status: isCurrentlyChanged ? 'CHANGE DETECTED' : 'STABLE',
      firstChangedYear: firstChangedFrame ? firstChangedFrame.year : null,
      changeIntensity: isCurrentlyChanged ? (14 + (i % 3) * 6.5).toFixed(1) : (0.6 + (i % 4) * 0.3).toFixed(1),
      detectedFeature: isCurrentlyChanged ? (place.featureType || 'Structural Modification') : 'Undisturbed Baseline'
    });
  }

  return {
    place,
    intentKey,
    onsetYear,
    onsetQuarter,
    yearlyFrames,
    tiles: tileRecords,
    totalFiveYearDeltaPct: +(yearlyFrames[4].changePct - yearlyFrames[0].changePct).toFixed(1)
  };
}
