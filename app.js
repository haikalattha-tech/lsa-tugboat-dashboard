/**
 * Dashboard Peralatan Keselamatan (LSA) Armada Tugboat (< 250 GT)
 * Data: 10 Tugboat, 8 Item LSA, 5 Event Pengingat Google Calendar (H-2 bulan, 09:00 WIB)
 */

(() => {
  'use strict';

  const STORAGE_KEY = 'lsa_tugboat_dashboard_v1';
  const THEME_KEY = 'lsa_tugboat_theme_v1';

  const MONTHS_ID = [
    'Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni',
    'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'
  ];

  const MONTHS_SHORT = [
    'Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun',
    'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'
  ];

  // Canonical 10 Tugboat (< 250 GT)
  const VESSELS = [
    { id: 'tb-patria-4', name: 'TB Patria 4', series: 'Patria Series', gt: '< 250 GT' },
    { id: 'tb-patria-8', name: 'TB Patria 8', series: 'Patria Series', gt: '< 250 GT' },
    { id: 'tb-patria-16', name: 'TB Patria 16', series: 'Patria Series', gt: '< 250 GT' },
    { id: 'tb-patria-24', name: 'TB Patria 24', series: 'Patria Series', gt: '< 250 GT' },
    { id: 'tb-patria-30', name: 'TB Patria 30', series: 'Patria Series', gt: '< 250 GT' },
    { id: 'tb-patria-34', name: 'TB Patria 34', series: 'Patria Series', gt: '< 250 GT' },
    { id: 'tb-patria-38', name: 'TB Patria 38', series: 'Patria Series', gt: '< 250 GT' },
    { id: 'tb-patria-42', name: 'TB Patria 42', series: 'Patria Series', gt: '< 250 GT' },
    { id: 'tb-patria-49', name: 'TB Patria 49', series: 'Patria Series', gt: '< 250 GT' },
    { id: 'tb-brahma-2', name: 'TB Brahma 2', series: 'Brahma Series', gt: '< 250 GT' }
  ];

  // Canonical 5 Google Calendar Reminder Events (H-2 bulan, 09:00 WIB)
  const CALENDAR_REMINDERS = [
    {
      id: 'rem-hru-epirb',
      title: 'HRU EPIRB',
      reminderDate: '1 Jun 2026',
      reminderIso: '2026-06-01',
      timeLabel: '09:00 WIB (H-2 Bulan)',
      targetExpiryLabel: 'Agustus 2026',
      itemIds: ['hru-epirb'],
      description: 'Pengingat pengadaan dan penggantian Hydrostatic Release Unit (HRU) untuk EPIRB seluruh 10 armada tugboat.',
      calendarUrl: 'https://www.google.com/calendar/event?eid=b2RhZDduc2lrb29hY3BkczQ5Y2RsdHZtMWsgaGFpa2FsYXR0aGFAbQ'
    },
    {
      id: 'rem-pyrotechnics',
      title: 'Pyrotechnics',
      reminderDate: '1 Jul 2026',
      reminderIso: '2026-07-01',
      timeLabel: '09:00 WIB (H-2 Bulan)',
      targetExpiryLabel: 'September 2026',
      itemIds: ['line-throwing', 'smoke-signal', 'red-hand-flare', 'rocket-parachute'],
      description: 'Pengingat penggantian paket pyrotechnics (Line Throwing, Smoke Signal, Red Hand Flare, dan Rocket Parachute) untuk 10 tugboat.',
      calendarUrl: 'https://www.google.com/calendar/event?eid=NnA1OGg0a2VvZTY4ZnBnZmtxNmJ2MXBrZW8gaGFpa2FsYXR0aGFAbQ'
    },
    {
      id: 'rem-sart',
      title: 'SART',
      reminderDate: '1 Okt 2028',
      reminderIso: '2028-10-01',
      timeLabel: '09:00 WIB (H-2 Bulan)',
      targetExpiryLabel: 'Desember 2028',
      itemIds: ['sart'],
      description: 'Pengingat penggantian baterai / unit Search and Rescue Radar Transponder (SART) pada seluruh 10 tugboat.',
      calendarUrl: 'https://www.google.com/calendar/event?eid=NWc4ODJjNmJlcnRxaHJxZXRldHUwM3VmdTQgaGFpa2FsYXR0aGFAbQ'
    },
    {
      id: 'rem-hru-liferaft',
      title: 'HRU Liferaft',
      reminderDate: '1 Nov 2028',
      reminderIso: '2028-11-01',
      timeLabel: '09:00 WIB (H-2 Bulan)',
      targetExpiryLabel: 'Januari 2029',
      itemIds: ['hru-liferaft'],
      description: 'Pengingat penggantian Hydrostatic Release Unit (HRU) Liferaft (2 pcs/kapal) untuk seluruh 10 tugboat.',
      calendarUrl: 'https://www.google.com/calendar/event?eid=N21ndHBhaThxMmVsa2FtMmJlamljbmZjNXMgaGFpa2FsYXR0aGFAbQ'
    },
    {
      id: 'rem-epirb',
      title: 'EPIRB',
      reminderDate: '1 Jun 2032',
      reminderIso: '2032-06-01',
      timeLabel: '09:00 WIB (H-2 Bulan)',
      targetExpiryLabel: 'Agustus 2032',
      itemIds: ['epirb'],
      description: 'Pengingat penggantian baterai / servis berkala Emergency Position-Indicating Radio Beacon (EPIRB) untuk 10 tugboat.',
      calendarUrl: 'https://www.google.com/calendar/event?eid=cWcybDdzM25vNTlrYnBiMzQ2OXU4ZjZrYW8gaGFpa2FsYXR0aGFAbQ'
    }
  ];

  // Canonical 8 LSA Items (month: 1..12)
  const DEFAULT_LSA_ITEMS = [
    {
      id: 'hru-epirb',
      name: 'HRU EPIRB',
      category: 'HRU',
      qtyPerVessel: 1,
      unit: 'pcs',
      expiryMonth: 8,
      expiryYear: 2026,
      reminderId: 'rem-hru-epirb',
      spec: 'Hydrostatic Release Unit untuk pelepasan otomatis EPIRB'
    },
    {
      id: 'line-throwing',
      name: 'Line Throwing',
      category: 'Pyrotechnics',
      qtyPerVessel: 2,
      unit: 'pcs',
      expiryMonth: 9,
      expiryYear: 2026,
      reminderId: 'rem-pyrotechnics',
      spec: 'Line Throwing Appliance (LTA) jarak lempar sesuai SOLAS'
    },
    {
      id: 'smoke-signal',
      name: 'Smoke Signal',
      category: 'Pyrotechnics',
      qtyPerVessel: 2,
      unit: 'pcs',
      expiryMonth: 9,
      expiryYear: 2026,
      reminderId: 'rem-pyrotechnics',
      spec: 'Buoyant Orange Smoke Signal (isyarat asap siang hari)'
    },
    {
      id: 'red-hand-flare',
      name: 'Red Hand Flare',
      category: 'Pyrotechnics',
      qtyPerVessel: 6,
      unit: 'pcs',
      expiryMonth: 9,
      expiryYear: 2026,
      reminderId: 'rem-pyrotechnics',
      spec: 'Isyarat nyala merah genggam untuk penanda lokasi darurat'
    },
    {
      id: 'rocket-parachute',
      name: 'Rocket Parachute',
      category: 'Pyrotechnics',
      qtyPerVessel: 12,
      unit: 'pcs',
      expiryMonth: 9,
      expiryYear: 2026,
      reminderId: 'rem-pyrotechnics',
      spec: 'Rocket Parachute Flare jarak pandang tinggi (malam & siang)'
    },
    {
      id: 'sart',
      name: 'SART',
      category: 'Elektronik',
      qtyPerVessel: 1,
      unit: 'pcs',
      expiryMonth: 12,
      expiryYear: 2028,
      reminderId: 'rem-sart',
      spec: 'Search and Rescue Radar Transponder (9 GHz)'
    },
    {
      id: 'hru-liferaft',
      name: 'HRU Liferaft',
      category: 'HRU',
      qtyPerVessel: 2,
      unit: 'pcs',
      expiryMonth: 1,
      expiryYear: 2029,
      reminderId: 'rem-hru-liferaft',
      spec: 'Hydrostatic Release Unit untuk inflatable liferaft kanan & kiri'
    },
    {
      id: 'epirb',
      name: 'EPIRB',
      category: 'Elektronik',
      qtyPerVessel: 1,
      unit: 'pcs',
      expiryMonth: 8,
      expiryYear: 2032,
      reminderId: 'rem-epirb',
      spec: 'Emergency Position-Indicating Radio Beacon (406 MHz)'
    }
  ];

  // Application State
  let state = {
    activeTab: 'ringkasan',
    fleetView: 'matrix',
    searchQuery: '',
    categoryFilter: 'all',
    statusFilter: 'all',
    // overrides[vesselId][itemId] = { expiryMonth, expiryYear, note }
    overrides: {}
  };

  // --- Helpers ---
  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && typeof parsed === 'object' && parsed.overrides) {
          state.overrides = parsed.overrides;
        }
      }
    } catch {
      state.overrides = {};
    }
  }

  function saveState() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({ overrides: state.overrides }));
    } catch {
      // Ignore storage quota errors
    }
  }

  function getReminderById(reminderId) {
    return CALENDAR_REMINDERS.find((r) => r.id === reminderId) || null;
  }

  function getItemById(itemId) {
    return DEFAULT_LSA_ITEMS.find((i) => i.id === itemId) || null;
  }

  function getVesselRecord(vesselId, itemId) {
    const base = getItemById(itemId);
    const custom = state.overrides?.[vesselId]?.[itemId];
    return {
      ...base,
      expiryMonth: custom?.expiryMonth ?? base.expiryMonth,
      expiryYear: custom?.expiryYear ?? base.expiryYear,
      note: custom?.note ?? ''
    };
  }

  function getExpiryDateObj(month, year) {
    // Valid through the last day of the stamped expiry month
    return new Date(year, month, 0, 23, 59, 59);
  }

  function formatMonthYear(month, year, short = false) {
    const names = short ? MONTHS_SHORT : MONTHS_ID;
    return `${names[month - 1] || ''} ${year}`;
  }

  function getStatusInfo(month, year, referenceDate = new Date()) {
    const today = new Date(referenceDate.getFullYear(), referenceDate.getMonth(), referenceDate.getDate());
    const expDate = getExpiryDateObj(month, year);
    const diffMs = expDate.getTime() - today.getTime();
    const diffDays = Math.ceil(diffMs / (1000 * 60 * 60 * 24));

    let code = 'safe';
    let label = 'Aman';

    if (diffDays < 0) {
      code = 'expired';
      label = 'Kedaluwarsa';
    } else if (diffDays <= 62) {
      code = 'critical';
      label = 'Kritis (≤ 2 Bln)';
    } else if (diffDays <= 185) {
      code = 'warning';
      label = 'Perhatian (≤ 6 Bln)';
    }

    const absDays = Math.abs(diffDays);
    let countdownText = '';
    if (diffDays < 0) {
      if (absDays >= 365) {
        const yrs = Math.floor(absDays / 365);
        const mos = Math.floor((absDays % 365) / 30);
        countdownText = `Lewat ${yrs} thn${mos > 0 ? ` ${mos} bln` : ''}`;
      } else if (absDays >= 30) {
        const mos = Math.floor(absDays / 30);
        const days = absDays % 30;
        countdownText = `Lewat ${mos} bln${days > 0 ? ` ${days} hr` : ''}`;
      } else {
        countdownText = `Lewat ${absDays} hari`;
      }
    } else if (diffDays === 0) {
      countdownText = 'Berakhir hari ini';
    } else if (diffDays >= 365) {
      const yrs = Math.floor(diffDays / 365);
      const mos = Math.floor((diffDays % 365) / 30);
      countdownText = `${yrs} thn${mos > 0 ? ` ${mos} bln` : ''} lagi`;
    } else if (diffDays >= 30) {
      const mos = Math.floor(diffDays / 30);
      const days = diffDays % 30;
      countdownText = `${mos} bln${days > 0 ? ` ${days} hr` : ''} lagi`;
    } else {
      countdownText = `${diffDays} hari lagi`;
    }

    return { code, label, diffDays, countdownText, expDate };
  }

  function getWorstStatusCode(codes) {
    const priority = { expired: 0, critical: 1, warning: 2, safe: 3 };
    return codes.reduce((worst, c) => (priority[c] < priority[worst] ? c : worst), 'safe');
  }

  function getItemFleetSummary(item) {
    const records = VESSELS.map((v) => {
      const rec = getVesselRecord(v.id, item.id);
      return {
        vessel: v,
        rec,
        status: getStatusInfo(rec.expiryMonth, rec.expiryYear)
      };
    });

    const uniqueDates = [...new Set(records.map((r) => `${r.rec.expiryMonth}-${r.rec.expiryYear}`))];
    const earliest = [...records].sort((a, b) => a.status.diffDays - b.status.diffDays)[0];
    const worstCode = getWorstStatusCode(records.map((r) => r.status.code));

    return {
      item,
      records,
      totalQty: item.qtyPerVessel * VESSELS.length,
      isUniform: uniqueDates.length === 1,
      earliest,
      worstCode
    };
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function showToast(message) {
    const container = document.getElementById('toastContainer');
    const el = document.createElement('div');
    el.className = 'toast';
    el.textContent = message;
    container.appendChild(el);
    setTimeout(() => {
      el.style.opacity = '0';
      el.style.transform = 'translateY(8px)';
      el.style.transition = 'all 0.2s ease';
      setTimeout(() => el.remove(), 220);
    }, 2800);
  }

  // --- Rendering ---
  function renderDateHeader() {
    const now = new Date();
    const formatted = `${now.getDate()} ${MONTHS_ID[now.getMonth()]} ${now.getFullYear()}`;
    document.getElementById('currentDateLabel').textContent = `Status per ${formatted}`;
  }

  function renderRingkasan() {
    const allCells = [];
    VESSELS.forEach((v) => {
      DEFAULT_LSA_ITEMS.forEach((item) => {
        const rec = getVesselRecord(v.id, item.id);
        allCells.push({
          vessel: v,
          rec,
          status: getStatusInfo(rec.expiryMonth, rec.expiryYear)
        });
      });
    });

    const totalUnits = DEFAULT_LSA_ITEMS.reduce((sum, i) => sum + i.qtyPerVessel * VESSELS.length, 0);
    const unitsPerVessel = DEFAULT_LSA_ITEMS.reduce((sum, i) => sum + i.qtyPerVessel, 0);

    const expiredCells = allCells.filter((c) => c.status.code === 'expired');
    const criticalCells = allCells.filter((c) => c.status.code === 'critical');
    const safeCells = allCells.filter((c) => c.status.code === 'safe');

    const urgentUnits = [...expiredCells, ...criticalCells].reduce((sum, c) => sum + c.rec.qtyPerVessel, 0);
    const urgentItemTypes = new Set([...expiredCells, ...criticalCells].map((c) => c.rec.name));

    const kpiData = [
      {
        label: 'Total Armada',
        value: `${VESSELS.length} Kapal`,
        sub: '9 TB Patria Series & 1 TB Brahma 2 (< 250 GT)',
        accent: '#0284c7',
        bg: 'rgba(2, 132, 199, 0.12)',
        icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M2 21c.6.5 1.2 1 2.5 1 2.5 0 2.5-2 5-2 1.3 0 1.9.5 2.5 1 .6.5 1.2 1 2.5 1 2.5 0 2.5-2 5-2 1.3 0 1.9.5 2.5 1"/><path d="M19.38 20A11.6 11.6 0 0 0 21 14l-9-4-9 4c0 2.9.94 5.34 2.81 7.76"/><path d="M19 13V7a2 2 0 0 0-2-2H7a2 2 0 0 0-2 2v6"/></svg>'
      },
      {
        label: 'Total Unit LSA',
        value: `${totalUnits} pcs`,
        sub: `${DEFAULT_LSA_ITEMS.length} item standar (${unitsPerVessel} pcs/kapal)`,
        accent: '#059669',
        bg: 'rgba(5, 150, 105, 0.12)',
        icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="4"/><line x1="4.93" y1="4.93" x2="9.17" y2="9.17"/><line x1="14.83" y1="14.83" x2="19.07" y2="19.07"/><line x1="14.83" y1="9.17" x2="19.07" y2="4.93"/><line x1="4.93" y1="19.07" x2="9.17" y2="14.83"/></svg>'
      },
      {
        label: 'Kedaluwarsa / Kritis',
        value: `${urgentUnits} pcs`,
        sub: urgentItemTypes.size > 0
          ? `${urgentItemTypes.size} jenis item perlu tindakan segera`
          : `${safeCells.length}/${allCells.length} slot kapal dalam status aman`,
        accent: expiredCells.length > 0 ? '#dc2626' : (criticalCells.length > 0 ? '#d97706' : '#059669'),
        bg: expiredCells.length > 0 ? 'rgba(220, 38, 38, 0.12)' : (criticalCells.length > 0 ? 'rgba(217, 119, 6, 0.12)' : 'rgba(5, 150, 105, 0.12)'),
        icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>'
      },
      {
        label: 'Pengingat Calendar',
        value: `${CALENDAR_REMINDERS.length} Event`,
        sub: 'Notifikasi otomatis H-2 bulan (09:00 WIB)',
        accent: '#2563eb',
        bg: 'rgba(37, 99, 235, 0.12)',
        icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>'
      }
    ];

    document.getElementById('kpiGrid').innerHTML = kpiData.map((k) => `
      <div class="kpi-card" style="--kpi-accent:${k.accent};--kpi-bg:${k.bg}">
        <div class="kpi-top">
          <span class="kpi-label">${k.label}</span>
          <span class="kpi-icon">${k.icon}</span>
        </div>
        <div class="kpi-value">${k.value}</div>
        <div class="kpi-sub">${k.sub}</div>
      </div>
    `).join('');

    // Alert Banner
    const alertBanner = document.getElementById('alertBanner');
    if (expiredCells.length > 0 || criticalCells.length > 0) {
      const isExpired = expiredCells.length > 0;
      const itemList = [...urgentItemTypes].join(', ');
      alertBanner.hidden = false;
      alertBanner.className = `alert-banner ${isExpired ? 'is-expired' : ''}`;
      alertBanner.innerHTML = `
        <div class="alert-banner-left">
          <svg class="alert-banner-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/>
          </svg>
          <div>
            <div class="alert-banner-title">
              ${isExpired ? 'Perhatian: Terdapat Item LSA Melewati Masa Berlaku' : 'Peringatan H-2 Bulan: Item LSA Mendekati Masa Kedaluwarsa'}
            </div>
            <div class="alert-banner-desc">
              Item terdampak: <strong>${escapeHtml(itemList)}</strong> (${urgentUnits} unit di seluruh armada). Periksa jadwal pengingat atau perbarui tanggal expired setelah penggantian dilakukan.
            </div>
          </div>
        </div>
        <button class="btn btn-sm btn-primary" data-goto-tab="pengingat">Lihat Pengingat</button>
      `;
    } else {
      alertBanner.hidden = true;
    }

    // Expiry Timeline List (8 items sorted by earliest expiry)
    const summaries = DEFAULT_LSA_ITEMS
      .map(getItemFleetSummary)
      .sort((a, b) => a.earliest.status.diffDays - b.earliest.status.diffDays);

    const maxHorizonDays = Math.max(
      ...summaries.map((s) => Math.max(s.earliest.status.diffDays, 30)),
      365 * 6
    );

    document.getElementById('expiryTimelineList').innerHTML = summaries.map((s) => {
      const { item, totalQty, earliest, isUniform, worstCode } = s;
      const reminder = getReminderById(item.reminderId);
      const st = earliest.status;
      const pct = st.diffDays <= 0
        ? 100
        : Math.max(8, Math.min(100, Math.round((st.diffDays / maxHorizonDays) * 100)));

      const expLabel = isUniform
        ? formatMonthYear(earliest.rec.expiryMonth, earliest.rec.expiryYear)
        : `Mulai ${formatMonthYear(earliest.rec.expiryMonth, earliest.rec.expiryYear)} (bervariasi)`;

      return `
        <div class="timeline-item">
          <div class="timeline-item-top">
            <div class="timeline-item-name">
              <span>${escapeHtml(item.name)}</span>
              <span class="cat-tag">${escapeHtml(item.category)}</span>
            </div>
            <span class="status-pill ${worstCode}">${escapeHtml(st.label)} &bull; ${escapeHtml(st.countdownText)}</span>
          </div>
          <div class="progress-track">
            <div class="progress-fill ${worstCode}" style="width: ${pct}%"></div>
          </div>
          <div class="timeline-item-meta">
            <span><strong>${item.qtyPerVessel} ${item.unit}/kapal</strong> &bull; Total <strong>${totalQty} ${item.unit}</strong></span>
            <span>Expired: <strong class="mono">${escapeHtml(expLabel)}</strong></span>
            ${reminder ? `
              <a class="gcal-link" href="${reminder.calendarUrl}" target="_blank" rel="noopener noreferrer">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>
                H-2: ${escapeHtml(reminder.reminderDate)} ↗
              </a>
            ` : ''}
          </div>
        </div>
      `;
    }).join('');

    // Category Breakdown
    const categories = [
      { key: 'Pyrotechnics', label: 'Pyrotechnics (Isyarat & LTA)', color: '#f59e0b' },
      { key: 'HRU', label: 'Hydrostatic Release Unit (HRU)', color: '#0284c7' },
      { key: 'Elektronik', label: 'Distress Elektronik (EPIRB & SART)', color: '#10b981' }
    ];

    document.getElementById('categoryBreakdown').innerHTML = categories.map((cat) => {
      const items = DEFAULT_LSA_ITEMS.filter((i) => i.category === cat.key);
      const perVessel = items.reduce((sum, i) => sum + i.qtyPerVessel, 0);
      const fleetTotal = perVessel * VESSELS.length;
      const pct = ((fleetTotal / totalUnits) * 100).toFixed(1);
      return `
        <div class="cat-row">
          <div class="cat-row-head">
            <span class="cat-row-title">${escapeHtml(cat.label)}</span>
            <span class="cat-row-stats">${perVessel}/kapal &bull; ${fleetTotal} pcs (${pct}%)</span>
          </div>
          <div class="cat-bar-track">
            <div class="cat-bar-fill" style="width:${pct}%;background:${cat.color}"></div>
          </div>
        </div>
      `;
    }).join('');

    // Vessel Quick Status Grid
    document.getElementById('vesselQuickGrid').innerHTML = VESSELS.map((v) => {
      const statuses = DEFAULT_LSA_ITEMS.map((item) => {
        const rec = getVesselRecord(v.id, item.id);
        return getStatusInfo(rec.expiryMonth, rec.expiryYear).code;
      });
      const worst = getWorstStatusCode(statuses);
      const urgentCount = statuses.filter((c) => c === 'expired' || c === 'critical').length;
      const subText = urgentCount > 0 ? `${urgentCount} item butuh tindakan` : 'Semua item terpantau';

      return `
        <button class="vessel-chip" data-open-vessel="${v.id}">
          <div>
            <div class="vessel-chip-name">${escapeHtml(v.name)}</div>
            <div class="vessel-chip-sub">${escapeHtml(subText)}</div>
          </div>
          <span class="dot ${worst}" title="Status: ${worst}"></span>
        </button>
      `;
    }).join('');
  }

  function getFilteredVesselsAndItems() {
    const q = state.searchQuery.trim().toLowerCase();
    const vessels = VESSELS.filter((v) => !q || v.name.toLowerCase().includes(q) || v.series.toLowerCase().includes(q));
    const items = DEFAULT_LSA_ITEMS.filter((item) => state.categoryFilter === 'all' || item.category === state.categoryFilter);
    return { vessels, items };
  }

  function renderArmada() {
    const { vessels, items } = getFilteredVesselsAndItems();
    const matrixContainer = document.getElementById('fleetMatrixContainer');
    const cardsContainer = document.getElementById('fleetCardsContainer');

    const isMatrix = state.fleetView === 'matrix';
    matrixContainer.hidden = !isMatrix;
    cardsContainer.hidden = isMatrix;

    document.getElementById('viewMatrixBtn').classList.toggle('active', isMatrix);
    document.getElementById('viewCardsBtn').classList.toggle('active', !isMatrix);

    if (vessels.length === 0) {
      const emptyHtml = '<div class="empty-state">Tidak ada tugboat yang cocok dengan pencarian Anda.</div>';
      matrixContainer.innerHTML = emptyHtml;
      cardsContainer.innerHTML = emptyHtml;
      return;
    }

    // Filter rows by status if statusFilter is set
    const visibleVessels = vessels.filter((v) => {
      if (state.statusFilter === 'all') return true;
      return items.some((item) => {
        const rec = getVesselRecord(v.id, item.id);
        return getStatusInfo(rec.expiryMonth, rec.expiryYear).code === state.statusFilter;
      });
    });

    if (visibleVessels.length === 0) {
      const emptyHtml = '<div class="empty-state">Tidak ada item dengan status tersebut pada filter saat ini.</div>';
      matrixContainer.innerHTML = emptyHtml;
      cardsContainer.innerHTML = emptyHtml;
      return;
    }

    if (isMatrix) {
      const headCols = items.map((i) => `
        <th>
          <div>${escapeHtml(i.name)}</div>
          <div style="font-weight:500;font-size:0.68rem;color:var(--text-muted);text-transform:none">${i.qtyPerVessel} ${i.unit}/kapal</div>
        </th>
      `).join('');

      const rows = visibleVessels.map((v) => {
        const cells = items.map((item) => {
          const rec = getVesselRecord(v.id, item.id);
          const st = getStatusInfo(rec.expiryMonth, rec.expiryYear);
          const muted = state.statusFilter !== 'all' && st.code !== state.statusFilter;
          return `
            <td>
              <button class="matrix-cell-btn ${st.code} ${muted ? 'cell-muted' : ''}" data-open-vessel="${v.id}" title="${escapeHtml(v.name)} - ${escapeHtml(item.name)}: ${escapeHtml(st.label)} (${escapeHtml(st.countdownText)})">
                <span class="cell-exp">${escapeHtml(formatMonthYear(rec.expiryMonth, rec.expiryYear, true))}</span>
                <span class="cell-qty">${rec.qtyPerVessel} ${rec.unit} &bull; ${escapeHtml(st.countdownText)}</span>
              </button>
            </td>
          `;
        }).join('');

        return `
          <tr>
            <td class="sticky-col">
              <button class="vessel-link-btn" data-open-vessel="${v.id}">
                <strong>${escapeHtml(v.name)}</strong>
                <span>${escapeHtml(v.gt)} &bull; ${escapeHtml(v.series)}</span>
              </button>
            </td>
            ${cells}
          </tr>
        `;
      }).join('');

      matrixContainer.innerHTML = `
        <div class="table-responsive">
          <table class="data-table matrix-table">
            <thead>
              <tr>
                <th class="sticky-col">Nama Tugboat</th>
                ${headCols}
              </tr>
            </thead>
            <tbody>${rows}</tbody>
          </table>
        </div>
      `;
    } else {
      cardsContainer.innerHTML = `
        <div class="fleet-cards-grid">
          ${visibleVessels.map((v) => {
            const itemRows = items.map((item) => {
              const rec = getVesselRecord(v.id, item.id);
              const st = getStatusInfo(rec.expiryMonth, rec.expiryYear);
              if (state.statusFilter !== 'all' && st.code !== state.statusFilter) return '';
              return `
                <div class="mini-lsa-row">
                  <div>
                    <div class="mini-lsa-name">${escapeHtml(item.name)} <span class="mono" style="font-weight:500;color:var(--text-muted)">(${rec.qtyPerVessel})</span></div>
                    <div class="mini-lsa-exp">${escapeHtml(formatMonthYear(rec.expiryMonth, rec.expiryYear))}</div>
                  </div>
                  <span class="dot ${st.code}" title="${escapeHtml(st.label)}"></span>
                </div>
              `;
            }).join('');

            return `
              <div class="vessel-card">
                <div class="vessel-card-head">
                  <div>
                    <h3 class="vessel-card-title">${escapeHtml(v.name)}</h3>
                    <span style="font-size:0.76rem;color:var(--text-muted)">${escapeHtml(v.gt)} &bull; ${escapeHtml(v.series)}</span>
                  </div>
                  <button class="btn btn-sm btn-outline" data-open-vessel="${v.id}">Detail &amp; Edit</button>
                </div>
                <div class="vessel-card-items">${itemRows}</div>
              </div>
            `;
          }).join('')}
        </div>
      `;
    }
  }

  function renderKatalog() {
    const tbody = document.getElementById('catalogTableBody');
    const tfoot = document.getElementById('catalogTableFoot');

    let sumPerVessel = 0;
    let sumFleet = 0;

    tbody.innerHTML = DEFAULT_LSA_ITEMS.map((item) => {
      const summary = getItemFleetSummary(item);
      const reminder = getReminderById(item.reminderId);
      const st = summary.earliest.status;

      sumPerVessel += item.qtyPerVessel;
      sumFleet += summary.totalQty;

      const expText = summary.isUniform
        ? formatMonthYear(summary.earliest.rec.expiryMonth, summary.earliest.rec.expiryYear)
        : `Bervariasi (terdekat ${formatMonthYear(summary.earliest.rec.expiryMonth, summary.earliest.rec.expiryYear, true)})`;

      return `
        <tr>
          <td>
            <div style="font-weight:700;color:var(--text-primary)">${escapeHtml(item.name)}</div>
            <div style="font-size:0.75rem;color:var(--text-muted)">${escapeHtml(item.spec)}</div>
          </td>
          <td><span class="cat-tag">${escapeHtml(item.category)}</span></td>
          <td class="num">${item.qtyPerVessel} ${item.unit}</td>
          <td class="num"><strong>${summary.totalQty} ${item.unit}</strong></td>
          <td>
            <div class="mono" style="font-weight:600">${escapeHtml(expText)}</div>
            <div style="font-size:0.74rem;color:var(--text-muted)">${escapeHtml(st.countdownText)}</div>
          </td>
          <td><span class="status-pill ${summary.worstCode}">${escapeHtml(st.label)}</span></td>
          <td>
            ${reminder ? `
              <a class="gcal-link" href="${reminder.calendarUrl}" target="_blank" rel="noopener noreferrer">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>
                ${escapeHtml(reminder.reminderDate)} ↗
              </a>
            ` : '-'}
          </td>
          <td>
            <button class="btn btn-sm btn-outline" data-bulk-edit="${item.id}">Perbarui Massal</button>
          </td>
        </tr>
      `;
    }).join('');

    tfoot.innerHTML = `
      <tr>
        <td colspan="2">Total Keseluruhan (8 Item LSA &times; 10 Tugboat)</td>
        <td class="num">${sumPerVessel} pcs</td>
        <td class="num">${sumFleet} pcs</td>
        <td colspan="4" style="font-weight:500;color:var(--text-muted);font-size:0.78rem">Standar operasional Tugboat &lt; 250 GT</td>
      </tr>
    `;
  }

  function renderPengingat() {
    const container = document.getElementById('remindersTimeline');

    container.innerHTML = CALENDAR_REMINDERS.map((rem, idx) => {
      const coveredItems = rem.itemIds.map(getItemById).filter(Boolean);
      const totalUnits = coveredItems.reduce((sum, item) => sum + item.qtyPerVessel * VESSELS.length, 0);

      // Compute status relative to reminder date
      const remDateObj = new Date(`${rem.reminderIso}T09:00:00+07:00`);
      const now = new Date();
      const diffDays = Math.ceil((remDateObj.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
      let remStatusClass = 'safe';
      let remStatusText = `${diffDays} hari menuju pengingat`;

      if (diffDays < 0) {
        remStatusClass = 'expired';
        remStatusText = `Jadwal pengingat lewat (${Math.abs(diffDays)} hari lalu)`;
      } else if (diffDays <= 60) {
        remStatusClass = 'critical';
        remStatusText = `Segera: ${diffDays} hari lagi`;
      } else if (diffDays >= 365) {
        const yrs = Math.floor(diffDays / 365);
        const mos = Math.floor((diffDays % 365) / 30);
        remStatusText = `${yrs} thn${mos > 0 ? ` ${mos} bln` : ''} menuju pengingat`;
      } else {
        const mos = Math.floor(diffDays / 30);
        remStatusText = `${mos} bln menuju pengingat`;
      }

      return `
        <article class="reminder-card">
          <div class="reminder-date-box">
            <div class="reminder-date-tag">Event #${idx + 1}</div>
            <div class="reminder-date-main">${escapeHtml(rem.reminderDate)}</div>
            <div class="reminder-date-time">${escapeHtml(rem.timeLabel)}</div>
          </div>

          <div class="reminder-info">
            <div class="reminder-title-row">
              <h3 class="reminder-title">${escapeHtml(rem.title)}</h3>
              <span class="status-pill ${remStatusClass}">${escapeHtml(remStatusText)}</span>
            </div>
            <p class="reminder-desc">${escapeHtml(rem.description)}</p>
            <div class="reminder-items-tags">
              <span class="item-chip">Target Expired: <strong>${escapeHtml(rem.targetExpiryLabel)}</strong></span>
              <span class="item-chip">Total Armada: <strong>${totalUnits} pcs</strong> (10 kapal)</span>
              ${coveredItems.map((i) => `<span class="item-chip">${escapeHtml(i.name)} (${i.qtyPerVessel}/kapal)</span>`).join('')}
            </div>
          </div>

          <div class="reminder-actions">
            <a class="btn btn-primary" href="${rem.calendarUrl}" target="_blank" rel="noopener noreferrer">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/><polyline points="15 3 21 3 21 9"/><line x1="10" y1="14" x2="21" y2="3"/></svg>
              Buka Google Calendar
            </a>
            <button class="btn btn-outline btn-sm" data-copy-url="${rem.calendarUrl}">
              Salin Tautan Event
            </button>
          </div>
        </article>
      `;
    }).join('');
  }

  function renderAll() {
    renderDateHeader();
    renderRingkasan();
    renderArmada();
    renderKatalog();
    renderPengingat();
  }

  // --- Modals ---
  function openVesselModal(vesselId) {
    const vessel = VESSELS.find((v) => v.id === vesselId);
    if (!vessel) return;

    document.getElementById('vesselModalTitle').textContent = `${vessel.name} (${vessel.gt})`;
    const body = document.getElementById('vesselModalBody');

    const monthOptions = (selected) => MONTHS_ID.map((m, i) =>
      `<option value="${i + 1}" ${i + 1 === selected ? 'selected' : ''}>${m}</option>`
    ).join('');

    body.innerHTML = `
      <p class="form-hint">
        Perubahan tanggal kedaluwarsa di bawah ini disimpan otomatis di browser (per kapal) tanpa mengubah kapal lain.
      </p>
      <div class="vessel-edit-list">
        ${DEFAULT_LSA_ITEMS.map((item) => {
          const rec = getVesselRecord(vessel.id, item.id);
          const st = getStatusInfo(rec.expiryMonth, rec.expiryYear);
          const rem = getReminderById(item.reminderId);
          return `
            <div class="vessel-edit-row" data-vessel-id="${vessel.id}" data-item-id="${item.id}">
              <div>
                <div style="font-weight:700;font-size:0.88rem">${escapeHtml(item.name)}</div>
                <div style="font-size:0.74rem;color:var(--text-muted)">${escapeHtml(item.category)} &bull; ${rem ? `<a href="${rem.calendarUrl}" target="_blank" rel="noopener noreferrer">Pengingat ${escapeHtml(rem.reminderDate)} ↗</a>` : ''}</div>
              </div>
              <div class="mono" style="font-size:0.82rem;font-weight:600">${rec.qtyPerVessel} ${rec.unit}</div>
              <div class="date-edit-group">
                <select class="inline-select" data-field="month" aria-label="Bulan expired ${escapeHtml(item.name)}">
                  ${monthOptions(rec.expiryMonth)}
                </select>
                <input type="number" class="inline-year" data-field="year" min="2024" max="2045" value="${rec.expiryYear}" aria-label="Tahun expired ${escapeHtml(item.name)}" />
              </div>
              <div>
                <span class="status-pill ${st.code}">${escapeHtml(st.label)}</span>
              </div>
              <div>
                <button class="btn btn-sm btn-primary" data-save-row>Simpan</button>
              </div>
            </div>
          `;
        }).join('')}
      </div>
    `;

    document.getElementById('vesselModal').hidden = false;
  }

  function closeVesselModal() {
    document.getElementById('vesselModal').hidden = true;
  }

  function openBulkModal(itemId) {
    const item = getItemById(itemId);
    if (!item) return;

    const summary = getItemFleetSummary(item);
    document.getElementById('bulkItemId').value = item.id;
    document.getElementById('bulkModalTitle').textContent = `Perbarui Massal: ${item.name}`;
    document.getElementById('bulkItemDesc').textContent =
      `Pembaruan ini akan menerapkan masa berlaku baru untuk ${item.name} (${item.qtyPerVessel} ${item.unit}/kapal, total ${summary.totalQty} ${item.unit}) pada seluruh 10 tugboat sekaligus.`;

    const monthSelect = document.getElementById('bulkMonthSelect');
    monthSelect.innerHTML = MONTHS_ID.map((m, i) => `<option value="${i + 1}">${m}</option>`).join('');
    monthSelect.value = String(summary.earliest.rec.expiryMonth);
    document.getElementById('bulkYearInput').value = summary.earliest.rec.expiryYear;
    document.getElementById('bulkNoteInput').value = '';

    document.getElementById('bulkModal').hidden = false;
  }

  function closeBulkModal() {
    document.getElementById('bulkModal').hidden = true;
  }

  // --- Navigation ---
  const TAB_TITLES = {
    ringkasan: 'Dashboard Keselamatan (LSA)',
    armada: 'Matriks Inventaris Armada',
    katalog: 'Katalog Standar Item LSA',
    pengingat: 'Jadwal Pengingat Google Calendar'
  };

  function switchTab(tabName) {
    if (!TAB_TITLES[tabName]) return;
    state.activeTab = tabName;

    document.querySelectorAll('.nav-item').forEach((btn) => {
      const isActive = btn.dataset.tab === tabName;
      btn.classList.toggle('active', isActive);
      btn.setAttribute('aria-selected', String(isActive));
    });

    document.querySelectorAll('.tab-panel').forEach((panel) => {
      const isActive = panel.id === `panel-${tabName}`;
      panel.classList.toggle('active', isActive);
      panel.hidden = !isActive;
    });

    document.getElementById('pageTitle').textContent = TAB_TITLES[tabName];
    if (window.location.hash !== `#${tabName}`) {
      history.replaceState(null, '', `#${tabName}`);
    }
    closeMobileSidebar();
  }

  // --- Mobile Sidebar ---
  function openMobileSidebar() {
    document.getElementById('sidebar').classList.add('open');
    document.getElementById('sidebarBackdrop').classList.add('open');
  }

  function closeMobileSidebar() {
    document.getElementById('sidebar').classList.remove('open');
    document.getElementById('sidebarBackdrop').classList.remove('open');
  }

  // --- Export CSV ---
  function exportCsv() {
    const headers = ['Nama Kapal', 'Tipe', 'Item LSA', 'Kategori', 'Qty', 'Satuan', 'Expired', 'Status', 'Keterangan Waktu', 'Link Google Calendar'];
    const rows = [headers];

    VESSELS.forEach((v) => {
      DEFAULT_LSA_ITEMS.forEach((item) => {
        const rec = getVesselRecord(v.id, item.id);
        const st = getStatusInfo(rec.expiryMonth, rec.expiryYear);
        const rem = getReminderById(item.reminderId);
        rows.push([
          v.name,
          v.gt,
          item.name,
          item.category,
          String(rec.qtyPerVessel),
          rec.unit,
          formatMonthYear(rec.expiryMonth, rec.expiryYear),
          st.label,
          st.countdownText,
          rem ? rem.calendarUrl : ''
        ]);
      });
    });

    const csvContent = '\uFEFF' + rows
      .map((r) => r.map((val) => `"${String(val).replace(/"/g, '""')}"`).join(','))
      .join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    const dateStamp = new Date().toISOString().slice(0, 10);
    link.href = url;
    link.download = `inventaris-lsa-tugboat-${dateStamp}.csv`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
    showToast('File CSV inventaris LSA berhasil diunduh.');
  }

  // --- Theme ---
  function initTheme() {
    const saved = localStorage.getItem(THEME_KEY);
    if (saved === 'dark' || saved === 'light') {
      document.documentElement.setAttribute('data-theme', saved);
    }
  }

  function toggleTheme() {
    const current = document.documentElement.getAttribute('data-theme') || 'light';
    const next = current === 'light' ? 'dark' : 'light';
    document.documentElement.setAttribute('data-theme', next);
    localStorage.setItem(THEME_KEY, next);
  }

  // --- Event Binding ---
  function bindEvents() {
    // Sidebar tab buttons
    document.querySelectorAll('.nav-item').forEach((btn) => {
      btn.addEventListener('click', () => switchTab(btn.dataset.tab));
    });

    // Global delegated clicks
    document.addEventListener('click', (e) => {
      const gotoBtn = e.target.closest('[data-goto-tab]');
      if (gotoBtn) {
        switchTab(gotoBtn.dataset.gotoTab);
        return;
      }

      const openVesselBtn = e.target.closest('[data-open-vessel]');
      if (openVesselBtn) {
        openVesselModal(openVesselBtn.dataset.openVessel);
        return;
      }

      const bulkBtn = e.target.closest('[data-bulk-edit]');
      if (bulkBtn) {
        openBulkModal(bulkBtn.dataset.bulkEdit);
        return;
      }

      const saveRowBtn = e.target.closest('[data-save-row]');
      if (saveRowBtn) {
        const row = saveRowBtn.closest('.vessel-edit-row');
        const vesselId = row.dataset.vesselId;
        const itemId = row.dataset.itemId;
        const month = Number(row.querySelector('[data-field="month"]').value);
        const year = Number(row.querySelector('[data-field="year"]').value);

        if (!month || !year || year < 2024 || year > 2045) {
          showToast('Masukkan bulan dan tahun (2024-2045) yang valid.');
          return;
        }

        if (!state.overrides[vesselId]) state.overrides[vesselId] = {};
        state.overrides[vesselId][itemId] = { expiryMonth: month, expiryYear: year };
        saveState();
        renderAll();
        openVesselModal(vesselId);
        const vessel = VESSELS.find((v) => v.id === vesselId);
        const item = getItemById(itemId);
        showToast(`${item.name} pada ${vessel.name} diperbarui ke ${formatMonthYear(month, year)}.`);
        return;
      }

      const copyUrlBtn = e.target.closest('[data-copy-url]');
      if (copyUrlBtn) {
        const url = copyUrlBtn.dataset.copyUrl;
        if (navigator.clipboard) {
          navigator.clipboard.writeText(url).then(() => showToast('Tautan Google Calendar disalin ke clipboard.'));
        } else {
          showToast('Salin tautan langsung dari tombol Buka Google Calendar.');
        }
      }
    });

    // Fleet view switcher
    document.querySelectorAll('[data-fleet-view]').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.fleetView = btn.dataset.fleetView;
        renderArmada();
      });
    });

    // Filters
    document.getElementById('fleetSearchInput').addEventListener('input', (e) => {
      state.searchQuery = e.target.value;
      renderArmada();
    });

    document.getElementById('categoryFilter').addEventListener('change', (e) => {
      state.categoryFilter = e.target.value;
      renderArmada();
    });

    document.getElementById('statusFilter').addEventListener('change', (e) => {
      state.statusFilter = e.target.value;
      renderArmada();
    });

    // Topbar actions
    document.getElementById('exportCsvBtn').addEventListener('click', exportCsv);
    document.getElementById('printReportBtn').addEventListener('click', () => window.print());
    document.getElementById('themeToggleBtn').addEventListener('click', toggleTheme);
    document.getElementById('resetDataBtn').addEventListener('click', () => {
      if (Object.keys(state.overrides).length === 0) {
        showToast('Data sudah menggunakan data standar awal.');
        return;
      }
      if (window.confirm('Reset seluruh perubahan tanggal expired lokal kembali ke data standar awal?')) {
        state.overrides = {};
        saveState();
        renderAll();
        showToast('Data berhasil dikembalikan ke standar awal.');
      }
    });

    // Mobile sidebar controls
    document.getElementById('openSidebarBtn').addEventListener('click', openMobileSidebar);
    document.getElementById('closeSidebarBtn').addEventListener('click', closeMobileSidebar);
    document.getElementById('sidebarBackdrop').addEventListener('click', closeMobileSidebar);

    // Modals close
    document.getElementById('closeVesselModal').addEventListener('click', closeVesselModal);
    document.getElementById('closeVesselModalFooter').addEventListener('click', closeVesselModal);
    document.getElementById('vesselModal').addEventListener('click', (e) => {
      if (e.target.id === 'vesselModal') closeVesselModal();
    });

    document.getElementById('closeBulkModal').addEventListener('click', closeBulkModal);
    document.getElementById('cancelBulkModal').addEventListener('click', closeBulkModal);
    document.getElementById('bulkModal').addEventListener('click', (e) => {
      if (e.target.id === 'bulkModal') closeBulkModal();
    });

    // Bulk Update Form Submit
    document.getElementById('bulkUpdateForm').addEventListener('submit', (e) => {
      e.preventDefault();
      const itemId = document.getElementById('bulkItemId').value;
      const month = Number(document.getElementById('bulkMonthSelect').value);
      const year = Number(document.getElementById('bulkYearInput').value);
      const note = document.getElementById('bulkNoteInput').value.trim();

      VESSELS.forEach((v) => {
        if (!state.overrides[v.id]) state.overrides[v.id] = {};
        state.overrides[v.id][itemId] = { expiryMonth: month, expiryYear: year, note };
      });

      saveState();
      renderAll();
      closeBulkModal();
      const item = getItemById(itemId);
      showToast(`${item.name} untuk 10 tugboat diperbarui ke ${formatMonthYear(month, year)}.`);
    });

    // Keyboard Escape to close modals
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        closeVesselModal();
        closeBulkModal();
        closeMobileSidebar();
      }
    });
  }

  // --- Bootstrap ---
  function init() {
    initTheme();
    loadState();
    bindEvents();
    renderAll();

    const hashTab = window.location.hash.replace('#', '');
    if (TAB_TITLES[hashTab]) {
      switchTab(hashTab);
    }
  }

  document.addEventListener('DOMContentLoaded', init);
})();
