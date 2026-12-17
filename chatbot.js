/* ==========================================================================
   SENANI - TACTICAL AI GEOSPATIAL CHATBOT (5-YEAR TILE-BY-TILE & HOTSPOT ALERTS)
   ========================================================================== */

const ChatbotState = {
  userCoords: { lat: 34.0837, lng: 74.7973, label: 'Srinagar, Jammu & Kashmir (Default Reference)' },
  messages: [],
  activeReport: null
};

function initChatbot() {
  const sendBtn = document.getElementById('chatbot-send-btn');
  const inputEl = document.getElementById('chatbot-input');
  const gpsBtn = document.getElementById('chatbot-gps-btn');
  const refCitySelect = document.getElementById('chatbot-ref-location');

  if (sendBtn && inputEl) {
    sendBtn.addEventListener('click', () => handleChatbotSubmit());
    inputEl.addEventListener('keyup', (e) => {
      if (e.key === 'Enter') handleChatbotSubmit();
    });
  }

  if (gpsBtn) {
    gpsBtn.addEventListener('click', () => requestUserGPSLocation());
  }

  if (refCitySelect) {
    refCitySelect.addEventListener('change', (e) => {
      const val = e.target.value;
      const presets = {
        srinagar: { lat: 34.0837, lng: 74.7973, label: 'Srinagar, Jammu & Kashmir' },
        kupwara: { lat: 34.5262, lng: 74.2546, label: 'Kupwara Sector, Jammu & Kashmir' },
        leh: { lat: 34.1526, lng: 77.5770, label: 'Leh District, Ladakh' },
        tawang: { lat: 27.5860, lng: 91.8594, label: 'Tawang, Arunachal Pradesh' },
        chennai: { lat: 13.0827, lng: 80.2707, label: 'Chennai, Tamil Nadu' },
        delhi: { lat: 28.6139, lng: 77.2090, label: 'New Delhi, Delhi' }
      };
      if (presets[val]) {
        ChatbotState.userCoords = presets[val];
        updateLocationPillUI();
        if (typeof showToast === 'function') showToast(`Reference location set to ${presets[val].label}`);
      }
    });
  }

  // Quick prompt chips
  document.querySelectorAll('.chat-prompt-chip').forEach(chip => {
    chip.addEventListener('click', () => {
      const promptText = chip.getAttribute('data-prompt');
      if (inputEl) inputEl.value = promptText;
      handleChatbotSubmit(promptText);
    });
  });

  renderInitialChatbotWelcome();
}

function updateLocationPillUI() {
  const pill = document.getElementById('chatbot-active-loc-label');
  if (pill) {
    pill.innerText = `${ChatbotState.userCoords.label} (${ChatbotState.userCoords.lat.toFixed(3)}°N, ${ChatbotState.userCoords.lng.toFixed(3)}°E)`;
  }
}

function requestUserGPSLocation() {
  if (!navigator.geolocation) {
    if (typeof showToast === 'function') showToast('Geolocation not supported; using selected Indian sector.');
    return;
  }
  if (typeof showToast === 'function') showToast('Acquiring device GPS coordinates...');
  navigator.geolocation.getCurrentPosition(
    (pos) => {
      ChatbotState.userCoords = {
        lat: pos.coords.latitude,
        lng: pos.coords.longitude,
        label: 'Live Device GPS'
      };
      updateLocationPillUI();
      if (typeof showToast === 'function') {
        showToast(`GPS locked: ${pos.coords.latitude.toFixed(4)}° N, ${pos.coords.longitude.toFixed(4)}° E`);
      }
    },
    () => {
      if (typeof showToast === 'function') showToast('GPS permission unavailable. Using selected Indian reference location.');
    },
    { timeout: 6000 }
  );
}

function renderInitialChatbotWelcome() {
  const feed = document.getElementById('chatbot-messages-feed');
  if (!feed) return;
  updateLocationPillUI();

  const suddenHotspots = INDIA_PLACES_DB.filter(p => p.isHotspot && p.suddenChange);

  feed.innerHTML = `
    <div class="chat-msg bot">
      <div class="chat-avatar"><i class="fa-solid fa-robot"></i></div>
      <div class="chat-bubble">
        <div class="chat-bubble-title">SENANI Geospatial Intelligence Assistant</div>
        <p>Ask me to detect <strong>tents near you</strong>, locate landmarks like a <strong>red house in Srinagar</strong> with the <strong>nearest similar place</strong>, or inspect <strong>last 5 years (2022–2026) tile-by-tile satellite images</strong> to pinpoint when changes began.</p>
        <div class="chat-alert-strip mt-2">
          <div class="alert-strip-hdr"><i class="fa-solid fa-triangle-exclamation"></i> IMMEDIATE ATTENTION: ${suddenHotspots.length} Sudden Hotspot Changes</div>
          <div class="alert-strip-list">
            ${suddenHotspots.slice(0, 3).map(h => `
              <div class="alert-strip-item" onclick="inspectPlaceInChatbotAndAnalysis('${h.id}')">
                <strong>${h.district}, ${h.state}</strong> — ${h.suddenDetail}
              </div>
            `).join('')}
          </div>
        </div>
      </div>
    </div>
  `;
}

async function handleChatbotSubmit(overrideQuery = null) {
  const inputEl = document.getElementById('chatbot-input');
  const queryText = (overrideQuery ?? inputEl?.value ?? '').trim();
  if (!queryText) return;

  if (!overrideQuery && inputEl) inputEl.value = '';

  appendChatUserMessage(queryText);

  const feed = document.getElementById('chatbot-messages-feed');
  const typingId = `typing_${Date.now()}`;
  if (feed) {
    const typingEl = document.createElement('div');
    typingEl.id = typingId;
    typingEl.className = 'chat-msg bot';
    typingEl.innerHTML = `
      <div class="chat-avatar"><i class="fa-solid fa-satellite-dish fa-spin"></i></div>
      <div class="chat-bubble"><span class="text-muted">Scanning Indian geospatial tiles (2022–2026), geocoding street/district & checking hotspot alerts...</span></div>
    `;
    feed.appendChild(typingEl);
    feed.scrollTop = feed.scrollHeight;
  }

  // Geocode any place explicitly mentioned in query (e.g., Srinagar, Kupwara, Delhi, etc.)
  const geocoded = await geocodeIndianPlace(queryText);
  const useUserGPS = /\b(near me|my location|around me|nearby)\b/i.test(queryText);
  const activeRefCoords = useUserGPS ? ChatbotState.userCoords : (geocoded ? { lat: geocoded.lat, lng: geocoded.lng } : ChatbotState.userCoords);

  const matchResult = findTargetAndNearestSimilar(queryText, activeRefCoords, geocoded);
  const fiveYearReport = analyzePlaceFiveYearsTileByTile(matchResult.primary, matchResult.intent.key);
  const similarFiveYearReport = matchResult.nearestSimilar
    ? analyzePlaceFiveYearsTileByTile(matchResult.nearestSimilar, matchResult.intent.key)
    : null;

  ChatbotState.activeReport = {
    queryText,
    geocoded,
    matchResult,
    fiveYearReport,
    similarFiveYearReport
  };

  // Remove typing indicator
  const typingNode = document.getElementById(typingId);
  if (typingNode) typingNode.remove();

  appendBotGeospatialResponse(ChatbotState.activeReport);

  // Sync the main Analysis screen & Search map with the newly queried place
  if (typeof syncAppWithGeoResult === 'function') {
    syncAppWithGeoResult(matchResult, fiveYearReport, queryText);
  }
}

function appendChatUserMessage(text) {
  const feed = document.getElementById('chatbot-messages-feed');
  if (!feed) return;
  const msg = document.createElement('div');
  msg.className = 'chat-msg user';
  msg.innerHTML = `<div class="chat-bubble">${escapeHtml(text)}</div>`;
  feed.appendChild(msg);
  feed.scrollTop = feed.scrollHeight;
}

function appendBotGeospatialResponse(report) {
  const feed = document.getElementById('chatbot-messages-feed');
  if (!feed) return;

  const { matchResult, fiveYearReport, similarFiveYearReport, geocoded } = report;
  const primary = matchResult.primary;
  const similar = matchResult.nearestSimilar;
  const hotspots = matchResult.hotspotsAlertList;

  const cardId = `chat_card_${Date.now()}`;
  const changedTileNames = fiveYearReport.yearlyFrames[4].changedTiles.join(', ') || 'T4, T5';

  const msg = document.createElement('div');
  msg.className = 'chat-msg bot';
  msg.innerHTML = `
    <div class="chat-avatar"><i class="fa-solid fa-robot"></i></div>
    <div class="chat-bubble rich-bot-bubble" id="${cardId}">
      <div class="bot-section-tag">
        <i class="fa-solid ${matchResult.intent.icon} text-accent"></i>
        <span>${matchResult.intent.label}</span>
        ${geocoded?.source ? `<span class="source-chip">${escapeHtml(geocoded.source)}</span>` : ''}
      </div>

      <!-- Primary Match Summary -->
      <div class="bot-location-card mt-2">
        <div class="bot-loc-title">${escapeHtml(primary.name)}</div>
        <div class="bot-loc-meta">
          <i class="fa-solid fa-road"></i> ${escapeHtml(primary.street)} • ${escapeHtml(primary.district)}, ${escapeHtml(primary.state)}
        </div>
        <div class="bot-loc-meta">
          <i class="fa-solid fa-mountain-sun"></i> Landscape: ${escapeHtml(primary.landscape)} • <span class="mono">${primary.lat.toFixed(4)}°N, ${primary.lng.toFixed(4)}°E</span>
        </div>
        <div class="onset-callout mt-2">
          <i class="fa-solid fa-clock-rotate-left"></i>
          <div>
            <strong>Change Onset Detected: ${fiveYearReport.onsetQuarter}</strong><br>
            <span>${escapeHtml(primary.changeSummary)} (Active Tiles: <strong>${changedTileNames}</strong>, 5-Yr Delta: <strong>+${fiveYearReport.totalFiveYearDeltaPct}%</strong>)</span>
          </div>
        </div>
      </div>

      <!-- 5-Year Tile-by-Tile Satellite Filmstrip (2022-2026) -->
      <div class="bot-5yr-section mt-2">
        <div class="bot-subhdr"><i class="fa-solid fa-table-cells text-accent"></i> Last 5 Years Satellite Tiles (2022 → 2026)</div>
        <div class="five-yr-strip">
          ${fiveYearReport.yearlyFrames.map((f, idx) => `
            <div class="yr-tile-card ${f.year === fiveYearReport.onsetYear ? 'onset-year' : ''} ${idx === 4 ? 'active' : ''}" onclick="selectChatYearFrame('${cardId}', ${idx})">
              <img src="${f.dataUrl}" alt="${f.year} Satellite Tile">
              <div class="yr-tile-label">${f.year}</div>
              <div class="yr-tile-pct">${f.changePct.toFixed(1)}%</div>
            </div>
          `).join('')}
        </div>
        <div class="yr-frame-detail" id="${cardId}_year_detail">
          <strong>2026 (${fiveYearReport.yearlyFrames[4].stageLabel}):</strong> Changed Tiles: <span class="mono text-danger">${changedTileNames}</span>
        </div>

        <!-- Clickable Tile-by-Tile Grid Inspector Chips (T1..T9) -->
        <div class="tile-chips-row mt-2">
          ${fiveYearReport.tiles.map(t => `
            <button class="tile-chip ${t.status === 'CHANGE DETECTED' ? 'changed' : ''}" onclick="inspectSpecificTileInChat('${cardId}', '${t.tileId}', '${t.coords}', '${t.firstChangedYear || 'None'}', '${t.changeIntensity}', '${escapeHtml(t.detectedFeature)}')">
              ${t.tileId} ${t.firstChangedYear ? `(${t.firstChangedYear})` : ''}
            </button>
          `).join('')}
        </div>
        <div class="tile-inspector-note" id="${cardId}_tile_note">Tap any tile (T1–T9) above to inspect micro-coordinates & change onset year.</div>
      </div>

      <!-- Nearest Similar Place & Its Satellite Data -->
      ${similar ? `
        <div class="bot-similar-card mt-2">
          <div class="bot-subhdr"><i class="fa-solid fa-compass text-accent"></i> Nearest Similar Place (${similar.distanceKm.toFixed(1)} km away • ${(similar.similarityScore * 100).toFixed(0)}% Match)</div>
          <div class="similar-place-flex">
            ${similarFiveYearReport ? `<img src="${similarFiveYearReport.yearlyFrames[4].dataUrl}" class="similar-thumb" alt="Similar Place">` : ''}
            <div class="similar-info">
              <strong>${escapeHtml(similar.name)}</strong>
              <div>${escapeHtml(similar.street)}, ${escapeHtml(similar.district)}, ${escapeHtml(similar.state)}</div>
              <div class="mono" style="font-size:0.64rem;">Onset: ${similar.onsetQuarter} • 2026 Change: ${similar.yearlyChangePct?.[2026] ?? 12.0}%</div>
            </div>
          </div>
          <div class="bot-actions-row mt-2">
            <button class="btn-primary btn-xs" onclick="focusMapOnPlace('${primary.id}')"><i class="fa-solid fa-map-location-dot"></i> View on India Map</button>
            <button class="btn-secondary btn-xs" onclick="openFiveYearAnalysisForPlace('${similar.id}')"><i class="fa-solid fa-layer-group"></i> Compare Similar Place</button>
          </div>
        </div>
      ` : ''}

      <!-- Terrorist Hotspot / Sudden Attention Monitor -->
      <div class="bot-hotspot-alert mt-2">
        <div class="hotspot-hdr"><i class="fa-solid fa-shield-halved"></i> Terrorist Hotspot & Immediate Attention Monitor</div>
        ${hotspots.slice(0, 2).map(h => `
          <div class="hotspot-alert-row" onclick="inspectPlaceInChatbotAndAnalysis('${h.id}')">
            <span class="badge-critical">${h.alertLevel}</span>
            <div>
              <strong>${escapeHtml(h.name)} (${escapeHtml(h.district)})</strong>
              <p>${escapeHtml(h.suddenDetail)}</p>
            </div>
          </div>
        `).join('')}
      </div>
    </div>
  `;

  feed.appendChild(msg);
  feed.scrollTop = feed.scrollHeight;
}

function selectChatYearFrame(cardId, idx) {
  const report = ChatbotState.activeReport;
  if (!report) return;
  const frame = report.fiveYearReport.yearlyFrames[idx];
  if (!frame) return;

  const card = document.getElementById(cardId);
  if (card) {
    card.querySelectorAll('.yr-tile-card').forEach((el, i) => el.classList.toggle('active', i === idx));
  }
  const detail = document.getElementById(`${cardId}_year_detail`);
  if (detail) {
    detail.innerHTML = `<strong>${frame.year} (${frame.stageLabel}):</strong> Active Changed Tiles: <span class="mono text-danger">${frame.changedTiles.join(', ') || 'None (Baseline)'}</span> • Area Altered: <strong>${frame.changePct.toFixed(1)}%</strong>`;
  }
}

function inspectSpecificTileInChat(cardId, tileId, coords, firstYear, intensity, feature) {
  const note = document.getElementById(`${cardId}_tile_note`);
  if (note) {
    note.innerHTML = `<strong>Tile ${tileId}</strong> (${coords}): Change started in <strong>${firstYear}</strong> • Intensity: <strong>${intensity}%</strong> • Feature: ${feature}`;
  }
}

function inspectPlaceInChatbotAndAnalysis(placeId) {
  const place = INDIA_PLACES_DB.find(p => p.id === placeId);
  if (!place) return;
  if (typeof openFiveYearAnalysisForPlace === 'function') {
    openFiveYearAnalysisForPlace(place.id);
  }
}

function escapeHtml(str) {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}
