/**
 * Dashboard Peralatan Keselamatan (LSA) Armada Tugboat (< 250 GT)
 * Mendukung manajemen armada (tambah/hapus kapal), katalog peralatan LSA (tambah/hapus/edit massal),
 * penyesuaian qty & expired per kapal, backup/impor JSON, ekspor CSV, dan 5 tautan Google Calendar (H-2 bulan, 09:00 WIB).
 */

(() => {
  'use strict';

  const STORAGE_KEY = 'lsa_tugboat_dashboard_v2';
  const LEGACY_STORAGE_KEY = 'lsa_tugboat_dashboard_v1';
  const THEME_KEY = 'lsa_tugboat_theme_v1';
  const SYNC_META_KEY = 'lsa_tugboat_sync_meta_v1';
  const NOTIF_PREFS_KEY = 'lsa_tugboat_notif_prefs_v1';
  const SHEET_SYNC_URL = 'https://script.google.com/macros/s/AKfycbwkm99wpISEYHDt1zmatEcEw2BhmZB7NjQHhYDMOV66_yruKKvDs1Tn2fct4VIIin7T/exec';

  const MONTHS_ID = [
    'Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni',
    'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'
  ];

  const MONTHS_SHORT = [
    'Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun',
    'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'
  ];

  const CATEGORY_META = {
    Pyrotechnics: { label: 'Pyrotechnics (Isyarat & LTA)', color: '#f59e0b' },
    HRU: { label: 'Hydrostatic Release Unit (HRU)', color: '#0284c7' },
    Elektronik: { label: 'Distress Elektronik (EPIRB & SART)', color: '#10b981' },
    'Apung & Evakuasi': { label: 'Peralatan Apung & Evakuasi', color: '#8b5cf6' },
    'Pemadam & Medis': { label: 'Pemadam & Keselamatan Medis', color: '#ef4444' },
    Lainnya: { label: 'Peralatan Keselamatan Lainnya', color: '#64748b' }
  };

  // Canonical 10 Tugboat (< 250 GT)
  const DEFAULT_VESSELS = [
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
      description: 'Pengingat pengadaan dan penggantian Hydrostatic Release Unit (HRU) untuk EPIRB armada tugboat.',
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
      description: 'Pengingat penggantian paket pyrotechnics (Line Throwing, Smoke Signal, Red Hand Flare, dan Rocket Parachute).',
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
      description: 'Pengingat penggantian baterai / unit Search and Rescue Radar Transponder (SART) pada armada tugboat.',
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
      description: 'Pengingat penggantian Hydrostatic Release Unit (HRU) Liferaft (2 pcs/kapal) pada armada tugboat.',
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
      description: 'Pengingat penggantian baterai / servis berkala Emergency Position-Indicating Radio Beacon (EPIRB).',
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

  function cloneDefaults(arr) {
    return arr.map((entry) => ({ ...entry }));
  }

  // Application State
  let state = {
    activeTab: 'ringkasan',
    fleetView: 'matrix',
    searchQuery: '',
    categoryFilter: 'all',
    statusFilter: 'all',
    activeModalVesselId: null,
    vessels: cloneDefaults(DEFAULT_VESSELS),
    items: cloneDefaults(DEFAULT_LSA_ITEMS),
    // overrides[vesselId][itemId] = { qtyPerVessel?, expiryMonth, expiryYear, note? }
    overrides: {}
  };

  // --- Persistence ---
  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && typeof parsed === 'object') {
          if (Array.isArray(parsed.vessels) && parsed.vessels.length > 0) {
            state.vessels = parsed.vessels;
          }
          if (Array.isArray(parsed.items) && parsed.items.length > 0) {
            state.items = parsed.items;
          }
          if (parsed.overrides && typeof parsed.overrides === 'object') {
            state.overrides = parsed.overrides;
          }
          return;
        }
      }
      // Migrate v1 overrides if present
      const legacy = localStorage.getItem(LEGACY_STORAGE_KEY);
      if (legacy) {
        const parsed = JSON.parse(legacy);
        if (parsed && parsed.overrides) {
          state.overrides = parsed.overrides;
        }
      }
    } catch {
      state.vessels = cloneDefaults(DEFAULT_VESSELS);
      state.items = cloneDefaults(DEFAULT_LSA_ITEMS);
      state.overrides = {};
    }
  }

  function saveState(options = {}) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({
        vessels: state.vessels,
        items: state.items,
        overrides: state.overrides
      }));
    } catch {
      // Ignore storage quota errors
    }
    if (!options.skipSync) {
      schedulePushToSheet();
    }
  }

  // --- Google Sheet Sync (Apps Script) ---
  let syncPushTimer = null;
  let activeSyncPromise = null;

  function formatSyncTime(iso) {
    if (!iso) return '';
    const d = new Date(iso);
    if (Number.isNaN(d.getTime())) return '';
    return d.toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' });
  }

  function setSyncStatus(status, customLabel, updatedAt) {
    const btn = document.getElementById('syncStatusBtn');
    const textEl = document.getElementById('syncStatusText');
    if (!btn || !textEl) return;

    btn.classList.remove('idle', 'syncing', 'synced', 'error');
    btn.classList.add(status);

    if (customLabel) {
      textEl.textContent = customLabel;
    } else if (status === 'syncing') {
      textEl.textContent = 'Menyinkronkan...';
    } else if (status === 'synced') {
      const t = formatSyncTime(updatedAt);
      textEl.textContent = t ? `Sheet Sinkron (${t})` : 'Sheet Sinkron';
    } else if (status === 'error') {
      textEl.textContent = 'Sync Gagal (Lokal Aman)';
    } else {
      textEl.textContent = 'Google Sheet';
    }

    if (updatedAt) {
      try {
        localStorage.setItem(SYNC_META_KEY, JSON.stringify({ updatedAt }));
      } catch {
        // Ignore storage quota errors
      }
      btn.title = `Terakhir sinkron: ${new Date(updatedAt).toLocaleString('id-ID')}. Klik untuk tarik data terbaru.`;
    }
  }

  async function pullFromSheet(options = {}) {
    const { silent = false } = options;
    if (!SHEET_SYNC_URL) return false;
    setSyncStatus('syncing', 'Memuat Sheet...');
    try {
      const res = await fetch(`${SHEET_SYNC_URL}?t=${Date.now()}`, {
        method: 'GET',
        cache: 'no-store'
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = await res.json();
      if (!data || data.ok === false) {
        throw new Error((data && data.error) || 'Respon Apps Script tidak valid');
      }

      if (data.empty) {
        setSyncStatus('idle', 'Sheet Kosong');
        if (!silent) {
          showToast('Google Sheet masih kosong. Gunakan "Kirim ke Google Sheet" untuk mengunggah data.');
        }
        return true;
      }

      if (Array.isArray(data.vessels) && data.vessels.length > 0 && Array.isArray(data.items) && data.items.length > 0) {
        state.vessels = data.vessels;
        state.items = data.items;
        state.overrides = data.overrides && typeof data.overrides === 'object' ? data.overrides : {};
        saveState({ skipSync: true });
        renderAll();
        maybeAutoNotifyDesktop();
      }

      setSyncStatus('synced', null, data.updatedAt || new Date().toISOString());
      if (!silent) {
        showToast(`Data berhasil ditarik dari Google Sheet (${state.vessels.length} kapal, ${state.items.length} item LSA).`);
      }
      return true;
    } catch (err) {
      setSyncStatus('error');
      if (!silent) {
        showToast(`Gagal menarik data Google Sheet: ${err.message || 'koneksi bermasalah'}`);
      }
      return false;
    }
  }

  function schedulePushToSheet() {
    if (syncPushTimer) clearTimeout(syncPushTimer);
    setSyncStatus('syncing', 'Menyimpan ke Sheet...');
    syncPushTimer = setTimeout(() => {
      syncPushTimer = null;
      pushToSheet({ silent: true });
    }, 500);
  }

  async function pushToSheet(options = {}) {
    const { silent = false } = options;
    if (!SHEET_SYNC_URL) return false;
    if (syncPushTimer) {
      clearTimeout(syncPushTimer);
      syncPushTimer = null;
    }

    const run = async () => {
      setSyncStatus('syncing', 'Menyimpan ke Sheet...');
      try {
        const res = await fetch(SHEET_SYNC_URL, {
          method: 'POST',
          headers: { 'Content-Type': 'text/plain;charset=utf-8' },
          body: JSON.stringify({
            vessels: state.vessels,
            items: state.items,
            overrides: state.overrides
          })
        });
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const data = await res.json();
        if (!data || !data.ok) {
          throw new Error((data && data.error) || 'Gagal menyimpan ke Google Sheet');
        }
        setSyncStatus('synced', null, data.updatedAt || new Date().toISOString());
        if (!silent) {
          showToast('Data berhasil dikirim & disinkronkan ke Google Sheet.');
        }
        return true;
      } catch (err) {
        setSyncStatus('error');
        if (!silent) {
          showToast(`Gagal kirim ke Google Sheet: ${err.message || 'koneksi bermasalah'}`);
        }
        return false;
      }
    };

    activeSyncPromise = (activeSyncPromise || Promise.resolve()).then(run, run);
    return activeSyncPromise;
  }

  function hasCustomChanges() {
    if (Object.keys(state.overrides).length > 0) return true;
    if (state.vessels.length !== DEFAULT_VESSELS.length) return true;
    if (state.items.length !== DEFAULT_LSA_ITEMS.length) return true;
    const sameVessels = state.vessels.every((v, i) => v.id === DEFAULT_VESSELS[i]?.id && v.name === DEFAULT_VESSELS[i]?.name);
    const sameItems = state.items.every((it, i) => it.id === DEFAULT_LSA_ITEMS[i]?.id && it.name === DEFAULT_LSA_ITEMS[i]?.name);
    return !sameVessels || !sameItems;
  }

  function slugify(str) {
    const base = String(str)
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '') || 'entry';
    return `${base}-${Date.now().toString(36).slice(-4)}`;
  }

  function formatIsoDate(year, month, day) {
    return `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
  }

  function computeHMinus2Date(expiryMonth, expiryYear) {
    let rMonth = expiryMonth - 2;
    let rYear = expiryYear;
    if (rMonth <= 0) {
      rMonth += 12;
      rYear -= 1;
    }
    return {
      month: rMonth,
      year: rYear,
      iso: formatIsoDate(rYear, rMonth, 1),
      label: `1 ${MONTHS_SHORT[rMonth - 1]} ${rYear}`
    };
  }

  function getAllReminders() {
    const list = [];
    const coveredItemIds = new Set();

    CALENDAR_REMINDERS.forEach((baseRem) => {
      const presentItems = baseRem.itemIds.map(getItemById).filter(Boolean);
      presentItems.forEach((it) => coveredItemIds.add(it.id));
      if (presentItems.length === 0) return;

      // Dynamically recalculate H-2 month date from earliest actual expiry across vessels
      const summaries = presentItems.map(getItemFleetSummary);
      const earliestEntry = summaries
        .map((s) => s.earliest)
        .sort((a, b) => a.status.diffDays - b.status.diffDays)[0];

      const dynH2 = computeHMinus2Date(earliestEntry.rec.expiryMonth, earliestEntry.rec.expiryYear);
      const dynTargetLabel = formatMonthYear(earliestEntry.rec.expiryMonth, earliestEntry.rec.expiryYear);

      list.push({
        ...baseRem,
        reminderDate: dynH2.label,
        reminderIso: dynH2.iso,
        targetExpiryLabel: dynTargetLabel,
        isCustom: false
      });
    });

    state.items.forEach((item) => {
      if (!coveredItemIds.has(item.id)) {
        const summary = getItemFleetSummary(item);
        const expMonth = summary.earliest.rec.expiryMonth;
        const expYear = summary.earliest.rec.expiryYear;
        const h2 = computeHMinus2Date(expMonth, expYear);
        list.push({
          id: `rem-custom-${item.id}`,
          title: item.name,
          reminderDate: h2.label,
          reminderIso: h2.iso,
          timeLabel: '09:00 WIB (H-2 Bulan)',
          targetExpiryLabel: formatMonthYear(expMonth, expYear),
          itemIds: [item.id],
          description: `Pengingat pengadaan / penggantian ${item.name} (${item.qtyPerVessel} ${item.unit}/kapal) untuk seluruh ${state.vessels.length} kapal armada.`,
          calendarUrl: item.customCalendarUrl || '',
          isCustom: true
        });
      }
    });

    return list.sort((a, b) => a.reminderIso.localeCompare(b.reminderIso));
  }

  // --- Browser Desktop Notifications (Web Notifications API) ---
  let notifPrefs = {
    enabled: false,
    expired: true,
    critical: true,
    warning: true,
    lastSentDay: '',
    lastSignature: ''
  };

  function loadNotifPrefs() {
    try {
      const raw = localStorage.getItem(NOTIF_PREFS_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && typeof parsed === 'object') {
          notifPrefs = { ...notifPrefs, ...parsed };
        }
      }
    } catch {
      // Keep default prefs
    }
  }

  function saveNotifPrefs() {
    try {
      localStorage.setItem(NOTIF_PREFS_KEY, JSON.stringify(notifPrefs));
    } catch {
      // Ignore storage errors
    }
  }

  function computeAlertStats() {
    const expiredItems = new Set();
    const criticalItems = new Set();
    const warningItems = new Set();
    let expiredUnits = 0;
    let criticalUnits = 0;
    let warningUnits = 0;

    state.vessels.forEach((v) => {
      state.items.forEach((item) => {
        const rec = getVesselRecord(v.id, item.id);
        const st = getStatusInfo(rec.expiryMonth, rec.expiryYear);
        if (st.code === 'expired') {
          expiredItems.add(item.name);
          expiredUnits += rec.qtyPerVessel;
        } else if (st.code === 'critical') {
          criticalItems.add(item.name);
          criticalUnits += rec.qtyPerVessel;
        } else if (st.code === 'warning') {
          warningItems.add(item.name);
          warningUnits += rec.qtyPerVessel;
        }
      });
    });

    return {
      expired: { count: expiredItems.size, units: expiredUnits, names: [...expiredItems] },
      critical: { count: criticalItems.size, units: criticalUnits, names: [...criticalItems] },
      warning: { count: warningItems.size, units: warningUnits, names: [...warningItems] }
    };
  }

  function renderNotifUI() {
    const badge = document.getElementById('notifPermissionBadge');
    const enableBtn = document.getElementById('enableNotifBtn');
    const quickBtn = document.getElementById('notifQuickBtn');
    const quickLabel = document.getElementById('notifQuickLabel');
    const summaryEl = document.getElementById('notifSummaryText');
    const chkExp = document.getElementById('notifCheckExpired');
    const chkCrit = document.getElementById('notifCheckCritical');
    const chkWarn = document.getElementById('notifCheckWarning');

    if (chkExp) chkExp.checked = notifPrefs.expired;
    if (chkCrit) chkCrit.checked = notifPrefs.critical;
    if (chkWarn) chkWarn.checked = notifPrefs.warning;

    const stats = computeAlertStats();
    if (summaryEl) {
      summaryEl.textContent = `Saat ini: ${stats.expired.count} Kedaluwarsa · ${stats.critical.count} Kritis · ${stats.warning.count} Perhatian`;
    }

    const supported = typeof window !== 'undefined' && 'Notification' in window;
    const perm = supported ? Notification.permission : 'unsupported';

    if (!badge || !enableBtn || !quickBtn || !quickLabel) return;

    if (!supported) {
      badge.className = 'status-pill expired';
      badge.textContent = 'Browser Tidak Mendukung';
      enableBtn.disabled = true;
      quickBtn.classList.remove('is-active');
      quickLabel.textContent = 'Notif Tidak Tersedia';
    } else if (perm === 'denied') {
      badge.className = 'status-pill expired';
      badge.textContent = 'Diblokir Browser';
      enableBtn.textContent = 'Izinkan di Pengaturan Browser';
      quickBtn.classList.remove('is-active');
      quickLabel.textContent = 'Notif Diblokir';
    } else if (perm === 'granted' && notifPrefs.enabled) {
      badge.className = 'status-pill safe';
      badge.textContent = 'Notifikasi Aktif';
      enableBtn.textContent = 'Nonaktifkan';
      quickBtn.classList.add('is-active');
      quickLabel.textContent = 'Notif Aktif';
    } else {
      badge.className = 'status-pill warning';
      badge.textContent = 'Belum Aktif';
      enableBtn.textContent = 'Aktifkan Notifikasi';
      quickBtn.classList.remove('is-active');
      quickLabel.textContent = 'Notif Desktop';
    }
  }

  function getCurrentScheduleSlot(now = new Date()) {
    const day = now.toISOString().slice(0, 10);
    const hour = now.getHours();
    if (hour >= 6 && hour < 12) return `${day}-pagi`;
    if (hour >= 12 && hour < 18) return `${day}-siang`;
    return `${day}-malam`;
  }

  function buildPerVesselAlerts(includeAllIfNone = false) {
    const alerts = [];

    state.vessels.forEach((v) => {
      const matched = [];
      let expCnt = 0;
      let critCnt = 0;
      let warnCnt = 0;

      state.items.forEach((item) => {
        const rec = getVesselRecord(v.id, item.id);
        const st = getStatusInfo(rec.expiryMonth, rec.expiryYear);

        if (st.code === 'expired' && (includeAllIfNone || notifPrefs.expired)) {
          expCnt += 1;
          matched.push(`${item.name} (Exp ${formatMonthYear(rec.expiryMonth, rec.expiryYear, true)})`);
        } else if (st.code === 'critical' && (includeAllIfNone || notifPrefs.critical)) {
          critCnt += 1;
          matched.push(`${item.name} (Kritis ${formatMonthYear(rec.expiryMonth, rec.expiryYear, true)})`);
        } else if (st.code === 'warning' && (includeAllIfNone || notifPrefs.warning)) {
          warnCnt += 1;
          matched.push(`${item.name} (Perhatian ${formatMonthYear(rec.expiryMonth, rec.expiryYear, true)})`);
        }
      });

      if (matched.length > 0) {
        const badges = [];
        if (expCnt > 0) badges.push(`${expCnt} Kedaluwarsa`);
        if (critCnt > 0) badges.push(`${critCnt} Kritis`);
        if (warnCnt > 0) badges.push(`${warnCnt} Perhatian`);

        const preview = matched.slice(0, 3).join(', ') + (matched.length > 3 ? `, +${matched.length - 3} lainnya` : '');
        alerts.push({
          vesselId: v.id,
          vesselName: v.name,
          title: `${v.name} — ${badges.join(', ')}`,
          body: preview
        });
      }
    });

    return alerts;
  }

  function buildDesktopAlertPayload(forceAll = false) {
    const vesselAlerts = buildPerVesselAlerts(forceAll);
    return {
      hasAlerts: vesselAlerts.length > 0,
      vesselAlerts,
      signature: vesselAlerts.map((a) => `${a.vesselId}:${a.title}`).join('|') || 'safe'
    };
  }

  function sendDesktopNotification(options = {}) {
    const { isTest = false } = options;
    if (!('Notification' in window)) {
      showToast('Browser ini tidak mendukung Notifikasi Desktop.');
      return false;
    }
    if (Notification.permission !== 'granted') {
      showToast('Izinkan Notifikasi Desktop terlebih dahulu.');
      return false;
    }

    const payload = buildDesktopAlertPayload(isTest);
    if (!payload.hasAlerts) {
      if (isTest) {
        const safeNotif = new Notification('Dashboard LSA Tugboat — Semua Kapal Aman', {
          body: `Seluruh ${state.vessels.length} kapal tidak memiliki item Kedaluwarsa, Kritis, atau Perhatian.`,
          tag: `lsa-safe-${Date.now()}`
        });
        safeNotif.onclick = () => { window.focus(); safeNotif.close(); };
        return true;
      }
      return false;
    }

    try {
      const slot = getCurrentScheduleSlot();
      payload.vesselAlerts.forEach((alert, idx) => {
        setTimeout(() => {
          const notif = new Notification(alert.title, {
            body: alert.body,
            tag: isTest ? `lsa-test-${alert.vesselId}-${Date.now()}` : `lsa-${slot}-${alert.vesselId}`,
            requireInteraction: false
          });
          notif.onclick = () => {
            window.focus();
            switchTab('armada');
            openVesselModal(alert.vesselId);
            notif.close();
          };
        }, idx * 250);
      });

      if (!isTest) {
        notifPrefs.lastSentDay = slot;
        notifPrefs.lastSignature = payload.signature;
        saveNotifPrefs();
      }
      return true;
    } catch {
      return false;
    }
  }

  function maybeAutoNotifyDesktop() {
    if (!('Notification' in window)) return;
    if (Notification.permission !== 'granted' || !notifPrefs.enabled) return;

    const now = new Date();
    const hour = now.getHours();
    // Only auto-notify during Pagi (06:00-11:59) and Siang (12:00-17:59)
    if (hour < 6 || hour >= 18) return;

    const slot = getCurrentScheduleSlot(now);
    const payload = buildDesktopAlertPayload(false);
    if (!payload.hasAlerts) return;

    if (notifPrefs.lastSentDay !== slot || notifPrefs.lastSignature !== payload.signature) {
      sendDesktopNotification({ isTest: false });
    }
  }

  async function toggleDesktopNotifications() {
    if (!('Notification' in window)) {
      showToast('Browser Anda belum mendukung Web Notifications.');
      return;
    }
    if (Notification.permission === 'denied') {
      showToast('Notifikasi diblokir browser. Buka Pengaturan Situs (ikon gembok di URL) lalu ubah Notifications ke Allow.');
      renderNotifUI();
      return;
    }
    if (Notification.permission === 'granted' && notifPrefs.enabled) {
      notifPrefs.enabled = false;
      saveNotifPrefs();
      renderNotifUI();
      showToast('Notifikasi Desktop dinonaktifkan.');
      return;
    }

    const result = Notification.permission === 'granted'
      ? 'granted'
      : await Notification.requestPermission();

    if (result === 'granted') {
      notifPrefs.enabled = true;
      saveNotifPrefs();
      renderNotifUI();
      sendDesktopNotification({ isTest: true });
      showToast('Notifikasi Desktop aktif! Banner uji coba telah dikirim ke laptop Anda.');
    } else {
      notifPrefs.enabled = false;
      saveNotifPrefs();
      renderNotifUI();
      showToast('Izin notifikasi belum disetujui.');
    }
  }

  // --- RFC 5545 Apple Calendar (.ics) Generator ---
  function escapeIcsText(text) {
    return String(text || '')
      .replace(/\\/g, '\\\\')
      .replace(/\r\n|\r|\n/g, '\\n')
      .replace(/,/g, '\\,')
      .replace(/;/g, '\\;');
  }

  function formatUtcTimestamp(date = new Date()) {
    const pad = (n) => String(n).padStart(2, '0');
    return (
      date.getUTCFullYear() +
      pad(date.getUTCMonth() + 1) +
      pad(date.getUTCDate()) +
      'T' +
      pad(date.getUTCHours()) +
      pad(date.getUTCMinutes()) +
      pad(date.getUTCSeconds()) +
      'Z'
    );
  }

  function buildIcsContent(reminders) {
    const dtstamp = formatUtcTimestamp(new Date());
    const vesselNames = state.vessels.map((v) => v.name).join(', ');
    const lines = [
      'BEGIN:VCALENDAR',
      'VERSION:2.0',
      'PRODID:-//Dashboard LSA Tugboat (< 250 GT)//ID',
      'CALSCALE:GREGORIAN',
      'METHOD:PUBLISH',
      'X-WR-CALNAME:Pengingat LSA Tugboat (< 250 GT)',
      'X-WR-TIMEZONE:Asia/Jakarta',
      'BEGIN:VTIMEZONE',
      'TZID:Asia/Jakarta',
      'X-LIC-LOCATION:Asia/Jakarta',
      'BEGIN:STANDARD',
      'TZOFFSETFROM:+0700',
      'TZOFFSETTO:+0700',
      'TZNAME:WIB',
      'DTSTART:19700101T000000',
      'END:STANDARD',
      'END:VTIMEZONE'
    ];

    reminders.forEach((rem) => {
      const coveredItems = rem.itemIds.map(getItemById).filter(Boolean);
      const totalUnits = coveredItems.reduce((sum, item) => sum + getItemFleetSummary(item).totalQty, 0);
      const itemsDetail = coveredItems
        .map((i) => `- ${i.name}: ${i.qtyPerVessel} ${i.unit}/kapal (Total ${getItemFleetSummary(i).totalQty} ${i.unit})`)
        .join('\n');

      const ymd = rem.reminderIso.replace(/-/g, '');
      const descParts = [
        rem.description,
        '',
        `Target Expired: ${rem.targetExpiryLabel}`,
        `Total Kebutuhan Armada (${state.vessels.length} kapal): ${totalUnits} unit`,
        itemsDetail ? `Rincian Item:\n${itemsDetail}` : '',
        `Daftar Kapal: ${vesselNames}`,
        rem.calendarUrl ? `Tautan Google Calendar: ${rem.calendarUrl}` : ''
      ].filter(Boolean).join('\n');

      lines.push(
        'BEGIN:VEVENT',
        `UID:${rem.id}@lsa-tugboat-dashboard`,
        `DTSTAMP:${dtstamp}`,
        `DTSTART;TZID=Asia/Jakarta:${ymd}T090000`,
        `DTEND;TZID=Asia/Jakarta:${ymd}T100000`,
        `SUMMARY:${escapeIcsText(`[LSA Tugboat] Pengingat ${rem.title} (H-2 Bulan)`)}`,
        `DESCRIPTION:${escapeIcsText(descParts)}`,
        `CATEGORIES:LSA,Keselamatan,Tugboat`,
        ...(rem.calendarUrl ? [`URL:${rem.calendarUrl}`] : []),
        'BEGIN:VALARM',
        'ACTION:DISPLAY',
        `DESCRIPTION:${escapeIcsText(`Pengingat H-2 Bulan: Penggantian ${rem.title} (Expired ${rem.targetExpiryLabel})`)}`,
        'TRIGGER:PT0M',
        'END:VALARM',
        'BEGIN:VALARM',
        'ACTION:DISPLAY',
        `DESCRIPTION:${escapeIcsText(`Besok jadwal pengingat penggantian ${rem.title} (Expired ${rem.targetExpiryLabel})`)}`,
        'TRIGGER:-P1D',
        'END:VALARM',
        'END:VEVENT'
      );
    });

    lines.push('END:VCALENDAR', '');
    return lines.join('\r\n');
  }

  function downloadIcsFile(reminders, filename) {
    if (!reminders || reminders.length === 0) {
      showToast('Tidak ada jadwal pengingat untuk diunduh.');
      return;
    }
    const content = buildIcsContent(reminders);
    const blob = new Blob([content], { type: 'text/calendar;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
    showToast(`File ${filename} terunduh — klik file tersebut untuk membukanya di Apple Calendar Mac.`);
  }

  // --- Data Lookups ---
  function getReminderForItem(item) {
    if (!item) return null;
    if (item.reminderId) {
      return CALENDAR_REMINDERS.find((r) => r.id === item.reminderId) || null;
    }
    if (item.customCalendarUrl) {
      return {
        id: `custom-${item.id}`,
        title: item.name,
        reminderDate: 'Tautan Kustom',
        calendarUrl: item.customCalendarUrl
      };
    }
    return null;
  }

  function getItemById(itemId) {
    return state.items.find((i) => i.id === itemId) || null;
  }

  function getVesselById(vesselId) {
    return state.vessels.find((v) => v.id === vesselId) || null;
  }

  const PROC_STATUS_LABELS = {
    none: 'Belum Diproses',
    pr: 'PR Dibuat',
    po: 'PO Terbit',
    shipping: 'Dalam Pengiriman',
    arrived: 'Tiba di Kapal'
  };

  function getVesselRecord(vesselId, itemId) {
    const base = getItemById(itemId);
    const custom = state.overrides?.[vesselId]?.[itemId];
    return {
      ...base,
      qtyPerVessel: custom?.qtyPerVessel ?? base.qtyPerVessel,
      expiryMonth: custom?.expiryMonth ?? base.expiryMonth,
      expiryYear: custom?.expiryYear ?? base.expiryYear,
      note: custom?.note ?? '',
      prNumber: custom?.prNumber ?? '',
      procStatus: custom?.procStatus ?? 'none',
      procEta: custom?.procEta ?? ''
    };
  }

  function getExpiryDateObj(month, year) {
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
    const records = state.vessels.map((v) => {
      const rec = getVesselRecord(v.id, item.id);
      return {
        vessel: v,
        rec,
        status: getStatusInfo(rec.expiryMonth, rec.expiryYear)
      };
    });

    const totalQty = records.reduce((sum, r) => sum + r.rec.qtyPerVessel, 0);
    const uniqueDates = [...new Set(records.map((r) => `${r.rec.expiryMonth}-${r.rec.expiryYear}`))];
    const earliest = records.length > 0
      ? [...records].sort((a, b) => a.status.diffDays - b.status.diffDays)[0]
      : { rec: item, status: getStatusInfo(item.expiryMonth, item.expiryYear) };
    const worstCode = records.length > 0
      ? getWorstStatusCode(records.map((r) => r.status.code))
      : getStatusInfo(item.expiryMonth, item.expiryYear).code;

    return {
      item,
      records,
      totalQty,
      isUniform: uniqueDates.length <= 1,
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
    }, 3000);
  }

  // --- Rendering ---
  function syncDynamicCounters() {
    const vCount = state.vessels.length;
    const iCount = state.items.length;
    const rCount = getAllReminders().length;

    document.getElementById('navVesselCount').textContent = String(vCount);
    document.getElementById('navItemCount').textContent = String(iCount);
    document.getElementById('navReminderCount').textContent = String(rCount);
    document.getElementById('reminderHeroBadge').textContent = `${rCount} Event Jadwal`;
    document.getElementById('fleetSubtitleCount').textContent = String(vCount);
    document.getElementById('quickVesselTitle').textContent = `Armada ${vCount} Tugboat`;
    document.getElementById('matrixCardTitle').innerHTML = `Matriks Inventaris LSA &mdash; ${vCount} Tugboat (&lt; 250 GT)`;
    document.getElementById('viewMatrixBtn').innerHTML = `Matriks ${vCount}&times;${iCount}`;
    document.getElementById('catalogCardTitle').innerHTML = `Katalog Standar ${iCount} Item LSA (&lt; 250 GT)`;
    document.getElementById('catalogTotalColHead').textContent = `Total ${vCount} Kapal`;

    // Sync category filter options dynamically
    const catSelect = document.getElementById('categoryFilter');
    const currentCat = state.categoryFilter;
    const activeCategories = [...new Set(state.items.map((i) => i.category))];
    catSelect.innerHTML = `<option value="all">Semua Kategori</option>` + activeCategories
      .map((cat) => `<option value="${escapeHtml(cat)}">${escapeHtml(cat)}</option>`)
      .join('');
    catSelect.value = activeCategories.includes(currentCat) ? currentCat : 'all';
    state.categoryFilter = catSelect.value;
  }

  function renderDateHeader() {
    const now = new Date();
    const formatted = `${now.getDate()} ${MONTHS_ID[now.getMonth()]} ${now.getFullYear()}`;
    document.getElementById('currentDateLabel').textContent = `Status per ${formatted}`;
  }

  function renderRingkasan() {
    const allCells = [];
    state.vessels.forEach((v) => {
      state.items.forEach((item) => {
        const rec = getVesselRecord(v.id, item.id);
        allCells.push({
          vessel: v,
          rec,
          status: getStatusInfo(rec.expiryMonth, rec.expiryYear)
        });
      });
    });

    const totalUnits = allCells.reduce((sum, c) => sum + c.rec.qtyPerVessel, 0);
    const unitsPerVessel = state.items.reduce((sum, i) => sum + i.qtyPerVessel, 0);

    const expiredCells = allCells.filter((c) => c.status.code === 'expired');
    const criticalCells = allCells.filter((c) => c.status.code === 'critical');
    const safeCells = allCells.filter((c) => c.status.code === 'safe');

    const urgentUnits = [...expiredCells, ...criticalCells].reduce((sum, c) => sum + c.rec.qtyPerVessel, 0);
    const urgentItemTypes = new Set([...expiredCells, ...criticalCells].map((c) => c.rec.name));

    // Summarize vessel series dynamically
    const seriesCounts = {};
    state.vessels.forEach((v) => {
      seriesCounts[v.series] = (seriesCounts[v.series] || 0) + 1;
    });
    const seriesSummary = Object.entries(seriesCounts)
      .slice(0, 3)
      .map(([name, cnt]) => `${cnt} ${name}`)
      .join(' & ');

    const kpiData = [
      {
        label: 'Armada Aktif',
        value: `${state.vessels.length} Kapal`,
        sub: seriesSummary || 'Belum ada kapal terdaftar',
        valClass: ''
      },
      {
        label: 'Total Inventaris LSA',
        value: `${totalUnits} pcs`,
        sub: `${state.items.length} jenis item (${unitsPerVessel} standar/kapal)`,
        valClass: ''
      },
      {
        label: 'Perlu Tindakan / Kritis',
        value: `${urgentUnits} pcs`,
        sub: urgentItemTypes.size > 0
          ? `${urgentItemTypes.size} jenis item melewati / mendekati batas`
          : `${safeCells.length}/${allCells.length} slot kapal dalam status aman`,
        valClass: expiredCells.length > 0 ? 'is-danger' : (criticalCells.length > 0 ? 'is-warning' : '')
      },
      {
        label: 'Jadwal Pengingat',
        value: `${getAllReminders().length} Event`,
        sub: 'Google Calendar & Apple Calendar (.ics) H-2 bln',
        valClass: ''
      }
    ];

    document.getElementById('kpiGrid').innerHTML = kpiData.map((k) => `
      <div class="metric-cell">
        <span class="metric-label">${k.label}</span>
        <div class="metric-value ${k.valClass}">${k.value}</div>
        <div class="metric-sub">${escapeHtml(k.sub)}</div>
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

    // Full-Width Priority Expiry Table Rows
    const summaries = state.items
      .map(getItemFleetSummary)
      .sort((a, b) => a.earliest.status.diffDays - b.earliest.status.diffDays);

    document.getElementById('expiryTimelineList').innerHTML = summaries.length === 0
      ? '<tr><td colspan="8"><div class="empty-state">Belum ada item LSA. Klik <strong>+ Tambah LSA</strong> untuk menambahkan peralatan.</div></td></tr>'
      : summaries.map((s) => {
          const { item, totalQty, earliest, isUniform, worstCode, records } = s;
          const reminder = getReminderForItem(item);
          const st = earliest.status;

          const expLabel = isUniform
            ? formatMonthYear(earliest.rec.expiryMonth, earliest.rec.expiryYear)
            : `Mulai ${formatMonthYear(earliest.rec.expiryMonth, earliest.rec.expiryYear, true)}`;

          const activeProc = records.find((r) => r.rec.procStatus && r.rec.procStatus !== 'none')?.rec || earliest.rec;
          const procStatus = activeProc.procStatus || 'none';
          const procLabel = PROC_STATUS_LABELS[procStatus] || 'Belum Diproses';
          const prMeta = [activeProc.prNumber, activeProc.procEta].filter(Boolean).join(' · ');

          return `
            <tr>
              <td>
                <div style="font-weight:700;color:var(--text-primary)">${escapeHtml(item.name)}</div>
                <div style="font-size:0.75rem;color:var(--text-muted)">${escapeHtml(item.spec || '')}</div>
              </td>
              <td><span class="cat-tag">${escapeHtml(item.category)}</span></td>
              <td class="num">${item.qtyPerVessel} ${escapeHtml(item.unit)}</td>
              <td class="num"><strong>${totalQty} ${escapeHtml(item.unit)}</strong></td>
              <td>
                <div class="mono" style="font-weight:600">${escapeHtml(expLabel)}</div>
                <div style="font-size:0.74rem;color:var(--text-muted)">${escapeHtml(st.countdownText)}</div>
              </td>
              <td><span class="status-pill ${worstCode}">${escapeHtml(st.label)}</span></td>
              <td>
                <button class="proc-pill ${procStatus}" data-open-proc="${escapeHtml(item.id)}" title="Klik untuk atur No. PR &amp; progress pengiriman">
                  ${escapeHtml(procLabel)}
                </button>
                ${prMeta ? `<div class="proc-sub mono">${escapeHtml(prMeta)}</div>` : ''}
              </td>
              <td>
                ${reminder ? `
                  <a class="gcal-link" href="${escapeHtml(reminder.calendarUrl)}" target="_blank" rel="noopener noreferrer">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>
                    ${escapeHtml(reminder.reminderDate)} ↗
                  </a>
                ` : `<button class="btn btn-sm btn-outline btn-pill" data-goto-tab="pengingat">Lihat .ics</button>`}
              </td>
            </tr>
          `;
        }).join('');

    // Category Breakdown (dynamic across all active categories)
    document.getElementById('categoryBreakdownSubtitle').textContent =
      `Komposisi ${unitsPerVessel} standar/kapal (${totalUnits} total unit armada)`;

    const activeCatKeys = [...new Set(state.items.map((i) => i.category))];
    document.getElementById('categoryBreakdown').innerHTML = activeCatKeys.map((catKey) => {
      const meta = CATEGORY_META[catKey] || { label: catKey, color: '#6366f1' };
      const catItems = state.items.filter((i) => i.category === catKey);
      const perVessel = catItems.reduce((sum, i) => sum + i.qtyPerVessel, 0);
      const fleetTotal = catItems.reduce((sum, i) => sum + getItemFleetSummary(i).totalQty, 0);
      const pct = totalUnits > 0 ? ((fleetTotal / totalUnits) * 100).toFixed(1) : '0.0';
      return `
        <div class="cat-row">
          <div class="cat-row-head">
            <span class="cat-row-title">${escapeHtml(meta.label)}</span>
            <span class="cat-row-stats">${perVessel}/kapal &bull; ${fleetTotal} unit (${pct}%)</span>
          </div>
          <div class="cat-bar-track">
            <div class="cat-bar-fill" style="width:${pct}%;background:${meta.color}"></div>
          </div>
        </div>
      `;
    }).join('');

    // Vessel Quick Status Grid
    document.getElementById('vesselQuickGrid').innerHTML = state.vessels.length === 0
      ? '<div class="empty-state">Belum ada kapal terdaftar.</div>'
      : state.vessels.map((v) => {
          const statuses = state.items.map((item) => {
            const rec = getVesselRecord(v.id, item.id);
            return getStatusInfo(rec.expiryMonth, rec.expiryYear).code;
          });
          const worst = getWorstStatusCode(statuses);
          const urgentCount = statuses.filter((c) => c === 'expired' || c === 'critical').length;
          const subText = urgentCount > 0 ? `${urgentCount} item butuh tindakan` : 'Semua item terpantau';

          return `
            <button class="vessel-chip" data-open-vessel="${escapeHtml(v.id)}">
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
    const vessels = state.vessels.filter(
      (v) => !q || v.name.toLowerCase().includes(q) || v.series.toLowerCase().includes(q) || v.gt.toLowerCase().includes(q)
    );
    const items = state.items.filter(
      (item) => state.categoryFilter === 'all' || item.category === state.categoryFilter
    );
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
          <div style="font-weight:500;font-size:0.68rem;color:var(--text-muted);text-transform:none">${i.qtyPerVessel} ${escapeHtml(i.unit)}/kapal</div>
        </th>
      `).join('');

      const rows = visibleVessels.map((v) => {
        const cells = items.map((item) => {
          const rec = getVesselRecord(v.id, item.id);
          const st = getStatusInfo(rec.expiryMonth, rec.expiryYear);
          const muted = state.statusFilter !== 'all' && st.code !== state.statusFilter;
          return `
            <td>
              <button class="matrix-cell-btn ${st.code} ${muted ? 'cell-muted' : ''}" data-open-vessel="${escapeHtml(v.id)}" title="${escapeHtml(v.name)} - ${escapeHtml(item.name)}: ${escapeHtml(st.label)} (${escapeHtml(st.countdownText)})">
                <span class="cell-exp">${escapeHtml(formatMonthYear(rec.expiryMonth, rec.expiryYear, true))}</span>
                <span class="cell-qty">${rec.qtyPerVessel} ${escapeHtml(rec.unit)} &bull; ${escapeHtml(st.countdownText)}</span>
              </button>
            </td>
          `;
        }).join('');

        return `
          <tr>
            <td class="sticky-col">
              <button class="vessel-link-btn" data-open-vessel="${escapeHtml(v.id)}">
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
                  <button class="btn btn-sm btn-outline" data-open-vessel="${escapeHtml(v.id)}">Detail &amp; Edit</button>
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

    tbody.innerHTML = state.items.map((item) => {
      const summary = getItemFleetSummary(item);
      const reminder = getReminderForItem(item);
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
            <div style="font-size:0.75rem;color:var(--text-muted)">${escapeHtml(item.spec || 'Peralatan keselamatan armada')}</div>
          </td>
          <td><span class="cat-tag">${escapeHtml(item.category)}</span></td>
          <td class="num">${item.qtyPerVessel} ${escapeHtml(item.unit)}</td>
          <td class="num"><strong>${summary.totalQty} ${escapeHtml(item.unit)}</strong></td>
          <td>
            <div class="mono" style="font-weight:600">${escapeHtml(expText)}</div>
            <div style="font-size:0.74rem;color:var(--text-muted)">${escapeHtml(st.countdownText)}</div>
          </td>
          <td><span class="status-pill ${summary.worstCode}">${escapeHtml(st.label)}</span></td>
          <td>
            ${reminder ? `
              <a class="gcal-link" href="${escapeHtml(reminder.calendarUrl)}" target="_blank" rel="noopener noreferrer">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>
                ${escapeHtml(reminder.reminderDate)} ↗
              </a>
            ` : '<span style="color:var(--text-muted);font-size:0.78rem">&mdash;</span>'}
          </td>
          <td>
            <div class="table-actions-wrap">
              <button class="btn btn-sm btn-outline" data-bulk-edit="${escapeHtml(item.id)}">Perbarui Massal</button>
              <button class="btn btn-sm btn-danger-outline" data-delete-item="${escapeHtml(item.id)}" title="Hapus item LSA ini">Hapus</button>
            </div>
          </td>
        </tr>
      `;
    }).join('');

    tfoot.innerHTML = `
      <tr>
        <td colspan="2">Total Keseluruhan (${state.items.length} Item LSA &times; ${state.vessels.length} Kapal)</td>
        <td class="num">${sumPerVessel} unit</td>
        <td class="num">${sumFleet} unit</td>
        <td colspan="4" style="font-weight:500;color:var(--text-muted);font-size:0.78rem">Standar operasional armada Tugboat (&lt; 250 GT)</td>
      </tr>
    `;
  }

  function renderPengingat() {
    const container = document.getElementById('remindersTimeline');
    const allReminders = getAllReminders();

    container.innerHTML = allReminders.map((rem, idx) => {
      const coveredItems = rem.itemIds.map(getItemById).filter(Boolean);
      const totalUnits = coveredItems.reduce((sum, item) => sum + getItemFleetSummary(item).totalQty, 0);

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
            <div class="reminder-date-tag">${rem.isCustom ? 'Item Baru' : `Event #${idx + 1}`}</div>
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
              <span class="item-chip">Total Armada: <strong>${totalUnits} unit</strong> (${state.vessels.length} kapal)</span>
              ${coveredItems.map((i) => `<span class="item-chip">${escapeHtml(i.name)} (${i.qtyPerVessel}/kapal)</span>`).join('')}
            </div>
          </div>

          <div class="reminder-actions">
            ${rem.calendarUrl ? `
              <a class="btn btn-primary btn-pill" href="${escapeHtml(rem.calendarUrl)}" target="_blank" rel="noopener noreferrer">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/><polyline points="15 3 21 3 21 9"/><line x1="10" y1="14" x2="21" y2="3"/></svg>
                Buka Google Calendar
              </a>
            ` : ''}
            <button class="btn ${rem.calendarUrl ? 'btn-outline' : 'btn-primary'} btn-sm btn-pill" data-download-ics="${escapeHtml(rem.id)}">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>
              Apple Calendar (.ics)
            </button>
            ${rem.calendarUrl ? `
              <button class="btn btn-ghost btn-sm btn-pill" data-copy-url="${escapeHtml(rem.calendarUrl)}">
                Salin Tautan Event
              </button>
            ` : ''}
          </div>
        </article>
      `;
    }).join('');
  }

  function renderAll() {
    syncDynamicCounters();
    renderDateHeader();
    renderRingkasan();
    renderArmada();
    renderKatalog();
    renderPengingat();
    renderNotifUI();
  }

  // --- Modals ---
  function populateMonthSelect(selectEl, selectedMonth) {
    selectEl.innerHTML = MONTHS_ID.map((m, i) =>
      `<option value="${i + 1}" ${i + 1 === selectedMonth ? 'selected' : ''}>${m}</option>`
    ).join('');
  }

  function openVesselModal(vesselId) {
    const vessel = getVesselById(vesselId);
    if (!vessel) return;

    state.activeModalVesselId = vessel.id;
    document.getElementById('vesselModalTitle').textContent = `${vessel.name} (${vessel.gt})`;
    const body = document.getElementById('vesselModalBody');

    const monthOptions = (selected) => MONTHS_ID.map((m, i) =>
      `<option value="${i + 1}" ${i + 1 === selected ? 'selected' : ''}>${m}</option>`
    ).join('');

    body.innerHTML = `
      <p class="form-hint">
        Perubahan qty dan tanggal kedaluwarsa di bawah ini disimpan otomatis di browser (khusus untuk <strong>${escapeHtml(vessel.name)}</strong>).
      </p>
      <div class="vessel-edit-list">
        ${state.items.map((item) => {
          const rec = getVesselRecord(vessel.id, item.id);
          const st = getStatusInfo(rec.expiryMonth, rec.expiryYear);
          const rem = getReminderForItem(item);
          return `
            <div class="vessel-edit-row" data-vessel-id="${escapeHtml(vessel.id)}" data-item-id="${escapeHtml(item.id)}">
              <div>
                <div style="font-weight:700;font-size:0.88rem">${escapeHtml(item.name)}</div>
                <div style="font-size:0.74rem;color:var(--text-muted)">${escapeHtml(item.category)}${rem ? ` &bull; <a href="${escapeHtml(rem.calendarUrl)}" target="_blank" rel="noopener noreferrer">Pengingat ${escapeHtml(rem.reminderDate)} ↗</a>` : ''}</div>
              </div>
              <div class="qty-edit-group">
                <input type="number" class="inline-qty" data-field="qty" min="0" max="999" value="${rec.qtyPerVessel}" aria-label="Qty ${escapeHtml(item.name)}" />
                <span>${escapeHtml(rec.unit)}</span>
              </div>
              <div class="date-edit-group">
                <select class="inline-select" data-field="month" aria-label="Bulan expired ${escapeHtml(item.name)}">
                  ${monthOptions(rec.expiryMonth)}
                </select>
                <input type="number" class="inline-year" data-field="year" min="2024" max="2045" value="${rec.expiryYear}" aria-label="Tahun expired ${escapeHtml(item.name)}" />
              </div>
              <div>
                <span class="status-pill ${st.code}">${escapeHtml(st.label)}</span>
              </div>
              <div class="proc-edit-group">
                <select class="inline-select" data-field="procStatus" aria-label="Progress pengiriman ${escapeHtml(item.name)}">
                  <option value="none" ${rec.procStatus === 'none' ? 'selected' : ''}>Belum Diproses</option>
                  <option value="pr" ${rec.procStatus === 'pr' ? 'selected' : ''}>PR Dibuat</option>
                  <option value="po" ${rec.procStatus === 'po' ? 'selected' : ''}>PO Terbit</option>
                  <option value="shipping" ${rec.procStatus === 'shipping' ? 'selected' : ''}>Dalam Pengiriman</option>
                  <option value="arrived" ${rec.procStatus === 'arrived' ? 'selected' : ''}>Tiba di Kapal</option>
                </select>
                <input type="text" class="inline-pr" data-field="prNumber" placeholder="No. PR..." value="${escapeHtml(rec.prNumber || '')}" aria-label="Nomor PR ${escapeHtml(item.name)}" />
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
    state.activeModalVesselId = null;
    document.getElementById('vesselModal').hidden = true;
  }

  function openAddVesselModal() {
    document.getElementById('addVesselForm').reset();
    document.getElementById('newVesselSeries').value = 'Patria Series';
    document.getElementById('newVesselGt').value = '< 250 GT';
    document.getElementById('addVesselModal').hidden = false;
    setTimeout(() => document.getElementById('newVesselName').focus(), 40);
  }

  function closeAddVesselModal() {
    document.getElementById('addVesselModal').hidden = true;
  }

  function openAddItemModal() {
    document.getElementById('addItemForm').reset();
    const now = new Date();
    populateMonthSelect(document.getElementById('newItemMonth'), now.getMonth() + 1);
    document.getElementById('newItemYear').value = now.getFullYear() + 2;
    document.getElementById('newItemQty').value = 1;
    document.getElementById('addItemModal').hidden = false;
    setTimeout(() => document.getElementById('newItemName').focus(), 40);
  }

  function closeAddItemModal() {
    document.getElementById('addItemModal').hidden = true;
  }

  function openBulkModal(itemId) {
    const item = getItemById(itemId);
    if (!item) return;

    const summary = getItemFleetSummary(item);
    document.getElementById('bulkItemId').value = item.id;
    document.getElementById('bulkModalTitle').textContent = `Perbarui Massal: ${item.name}`;
    document.getElementById('bulkItemDesc').textContent =
      `Pembaruan ini akan menerapkan masa berlaku baru untuk ${item.name} (${item.qtyPerVessel} ${item.unit}/kapal, total ${summary.totalQty} ${item.unit}) pada seluruh ${state.vessels.length} kapal sekaligus.`;
    document.getElementById('bulkSubmitBtn').textContent = `Terapkan ke ${state.vessels.length} Kapal`;

    const monthSelect = document.getElementById('bulkMonthSelect');
    populateMonthSelect(monthSelect, summary.earliest.rec.expiryMonth);
    document.getElementById('bulkYearInput').value = summary.earliest.rec.expiryYear;
    document.getElementById('bulkNoteInput').value = '';

    document.getElementById('bulkModal').hidden = false;
  }

  function closeBulkModal() {
    document.getElementById('bulkModal').hidden = true;
  }

  function openProcurementModal(itemId) {
    const item = getItemById(itemId);
    if (!item) return;

    const summary = getItemFleetSummary(item);
    const active = summary.records.find((r) => r.rec.procStatus && r.rec.procStatus !== 'none')?.rec || summary.earliest.rec;

    document.getElementById('procItemId').value = item.id;
    document.getElementById('procurementModalTitle').textContent = `PR & Pengiriman: ${item.name}`;
    document.getElementById('procItemDesc').textContent =
      `Perbarui nomor PR dan progress pengiriman ${item.name} (${summary.totalQty} ${item.unit} untuk ${state.vessels.length} kapal).`;
    document.getElementById('procPrNumber').value = active.prNumber || '';
    document.getElementById('procStatus').value = active.procStatus || 'none';
    document.getElementById('procEta').value = active.procEta || '';
    document.getElementById('procNote').value = active.note || '';
    document.getElementById('procSubmitBtn').textContent = `Terapkan ke ${state.vessels.length} Kapal`;

    document.getElementById('procurementModal').hidden = false;
  }

  function closeProcurementModal() {
    document.getElementById('procurementModal').hidden = true;
  }

  // --- Navigation ---
  const TAB_TITLES = {
    ringkasan: 'Ringkasan Keselamatan (LSA)',
    armada: 'Matriks Inventaris Armada',
    katalog: 'Katalog Standar Item LSA',
    pengingat: 'Jadwal Pengingat Calendar'
  };

  function closeUtilityMenu() {
    const panel = document.getElementById('utilityMenuPanel');
    const btn = document.getElementById('utilityMenuBtn');
    if (panel) panel.hidden = true;
    if (btn) btn.setAttribute('aria-expanded', 'false');
  }

  function switchTab(tabName) {
    if (!TAB_TITLES[tabName]) return;
    state.activeTab = tabName;

    document.querySelectorAll('.pill-tab').forEach((btn) => {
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
    closeUtilityMenu();
  }

  // --- Export CSV & Backup/Import JSON ---
  function exportCsv() {
    const headers = ['Nama Kapal', 'Seri', 'Tipe', 'Item LSA', 'Kategori', 'Qty', 'Satuan', 'Expired', 'Status', 'Keterangan Waktu', 'Link Google Calendar'];
    const rows = [headers];

    state.vessels.forEach((v) => {
      state.items.forEach((item) => {
        const rec = getVesselRecord(v.id, item.id);
        const st = getStatusInfo(rec.expiryMonth, rec.expiryYear);
        const rem = getReminderForItem(item);
        rows.push([
          v.name,
          v.series,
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

  function exportJsonBackup() {
    const payload = {
      version: 2,
      exportedAt: new Date().toISOString(),
      vessels: state.vessels,
      items: state.items,
      overrides: state.overrides
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    const dateStamp = new Date().toISOString().slice(0, 10);
    link.href = url;
    link.download = `backup-lsa-tugboat-${dateStamp}.json`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
    showToast('Backup JSON berhasil diunduh (bisa dibagikan/diimpor di perangkat lain).');
  }

  function importJsonBackup(file) {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result));
        if (!Array.isArray(parsed.vessels) || !Array.isArray(parsed.items)) {
          showToast('Format file backup JSON tidak valid.');
          return;
        }
        state.vessels = parsed.vessels;
        state.items = parsed.items;
        state.overrides = parsed.overrides && typeof parsed.overrides === 'object' ? parsed.overrides : {};
        saveState();
        renderAll();
        showToast(`Data berhasil diimpor (${state.vessels.length} kapal, ${state.items.length} item LSA).`);
      } catch {
        showToast('Gagal membaca file JSON. Pastikan file backup valid.');
      }
    };
    reader.readAsText(file);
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
    document.querySelectorAll('.pill-tab').forEach((btn) => {
      btn.addEventListener('click', () => switchTab(btn.dataset.tab));
    });

    // Utility dropdown menu
    const utilBtn = document.getElementById('utilityMenuBtn');
    const utilPanel = document.getElementById('utilityMenuPanel');
    utilBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      const willOpen = utilPanel.hidden;
      utilPanel.hidden = !willOpen;
      utilBtn.setAttribute('aria-expanded', String(willOpen));
    });
    document.addEventListener('click', (e) => {
      if (!e.target.closest('#utilityMenuWrap')) {
        closeUtilityMenu();
      }
    });

    // Topbar add buttons
    document.getElementById('openAddVesselTopBtn').addEventListener('click', openAddVesselModal);
    document.getElementById('openAddItemTopBtn').addEventListener('click', openAddItemModal);

    // Delegated clicks
    document.addEventListener('click', (e) => {
      const gotoBtn = e.target.closest('[data-goto-tab]');
      if (gotoBtn) {
        switchTab(gotoBtn.dataset.gotoTab);
        return;
      }

      if (e.target.closest('[data-open-add-vessel]')) {
        openAddVesselModal();
        return;
      }

      if (e.target.closest('[data-open-add-item]')) {
        openAddItemModal();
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

      const procBtn = e.target.closest('[data-open-proc]');
      if (procBtn) {
        openProcurementModal(procBtn.dataset.openProc);
        return;
      }

      const deleteItemBtn = e.target.closest('[data-delete-item]');
      if (deleteItemBtn) {
        const itemId = deleteItemBtn.dataset.deleteItem;
        const item = getItemById(itemId);
        if (!item) return;
        if (state.items.length <= 1) {
          showToast('Minimal harus ada 1 item LSA di katalog.');
          return;
        }
        if (window.confirm(`Hapus peralatan "${item.name}" dari katalog dan seluruh kapal?`)) {
          state.items = state.items.filter((i) => i.id !== itemId);
          Object.keys(state.overrides).forEach((vId) => {
            if (state.overrides[vId] && state.overrides[vId][itemId]) {
              delete state.overrides[vId][itemId];
            }
          });
          saveState();
          renderAll();
          showToast(`Item LSA "${item.name}" berhasil dihapus.`);
        }
        return;
      }

      const saveRowBtn = e.target.closest('[data-save-row]');
      if (saveRowBtn) {
        const row = saveRowBtn.closest('.vessel-edit-row');
        const vesselId = row.dataset.vesselId;
        const itemId = row.dataset.itemId;
        const qty = Number(row.querySelector('[data-field="qty"]').value);
        const month = Number(row.querySelector('[data-field="month"]').value);
        const year = Number(row.querySelector('[data-field="year"]').value);
        const procStatus = row.querySelector('[data-field="procStatus"]')?.value || 'none';
        const prNumber = row.querySelector('[data-field="prNumber"]')?.value.trim() || '';

        if (Number.isNaN(qty) || qty < 0 || qty > 999) {
          showToast('Masukkan jumlah qty yang valid (0–999).');
          return;
        }
        if (!month || !year || year < 2024 || year > 2045) {
          showToast('Masukkan bulan dan tahun (2024–2045) yang valid.');
          return;
        }

        if (!state.overrides[vesselId]) state.overrides[vesselId] = {};
        const prev = state.overrides[vesselId][itemId] || {};
        state.overrides[vesselId][itemId] = {
          ...prev,
          qtyPerVessel: qty,
          expiryMonth: month,
          expiryYear: year,
          procStatus,
          prNumber
        };
        saveState();
        renderAll();
        openVesselModal(vesselId);
        const vessel = getVesselById(vesselId);
        const item = getItemById(itemId);
        showToast(`${item.name} pada ${vessel.name} diperbarui (${qty} ${item.unit}, exp ${formatMonthYear(month, year)}).`);
        return;
      }

      const downloadIcsBtn = e.target.closest('[data-download-ics]');
      if (downloadIcsBtn) {
        const remId = downloadIcsBtn.dataset.downloadIcs;
        const rem = getAllReminders().find((r) => r.id === remId);
        if (rem) {
          const safeSlug = rem.title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
          downloadIcsFile([rem], `pengingat-lsa-${safeSlug}.ics`);
        }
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

    // Topbar & menu actions
    document.getElementById('syncStatusBtn').addEventListener('click', () => pullFromSheet({ silent: false }));
    document.getElementById('pullSheetBtn').addEventListener('click', () => {
      closeUtilityMenu();
      pullFromSheet({ silent: false });
    });
    document.getElementById('pushSheetBtn').addEventListener('click', () => {
      closeUtilityMenu();
      pushToSheet({ silent: false });
    });
    document.getElementById('footerSyncSheetBtn').addEventListener('click', () => pullFromSheet({ silent: false }));
    document.getElementById('exportCsvBtn').addEventListener('click', () => { closeUtilityMenu(); exportCsv(); });
    document.getElementById('footerCsvBtn').addEventListener('click', exportCsv);
    document.getElementById('downloadAllIcsBtn').addEventListener('click', () => {
      downloadIcsFile(getAllReminders(), 'pengingat-lsa-tugboat-semua.ics');
    });
    document.getElementById('downloadAllIcsTopBtn').addEventListener('click', () => {
      closeUtilityMenu();
      downloadIcsFile(getAllReminders(), 'pengingat-lsa-tugboat-semua.ics');
    });
    document.getElementById('printReportBtn').addEventListener('click', () => { closeUtilityMenu(); window.print(); });
    document.getElementById('themeToggleBtn').addEventListener('click', toggleTheme);
    document.getElementById('resetDataBtn').addEventListener('click', () => {
      closeUtilityMenu();
      if (!hasCustomChanges()) {
        showToast('Data sudah menggunakan data standar awal (10 kapal, 8 item LSA).');
        return;
      }
      if (window.confirm('Reset seluruh penambahan kapal, item LSA, dan perubahan tanggal lokal kembali ke data standar awal (10 kapal & 8 item)?')) {
        state.vessels = cloneDefaults(DEFAULT_VESSELS);
        state.items = cloneDefaults(DEFAULT_LSA_ITEMS);
        state.overrides = {};
        saveState();
        renderAll();
        showToast('Data berhasil dikembalikan ke standar awal.');
      }
    });

    // Backup / Import JSON (menu + footer)
    document.getElementById('exportJsonBtn').addEventListener('click', () => { closeUtilityMenu(); exportJsonBackup(); });
    document.getElementById('footerExportJsonBtn').addEventListener('click', exportJsonBackup);
    document.getElementById('importJsonBtn').addEventListener('click', () => {
      closeUtilityMenu();
      document.getElementById('importJsonInput').click();
    });
    document.getElementById('footerImportJsonBtn').addEventListener('click', () => {
      document.getElementById('importJsonInput').click();
    });
    document.getElementById('importJsonInput').addEventListener('change', (e) => {
      const file = e.target.files?.[0];
      importJsonBackup(file);
      e.target.value = '';
    });

    // Delete vessel from vessel detail modal
    document.getElementById('deleteVesselBtn').addEventListener('click', () => {
      const vesselId = state.activeModalVesselId;
      const vessel = getVesselById(vesselId);
      if (!vessel) return;
      if (state.vessels.length <= 1) {
        showToast('Minimal harus ada 1 kapal di dalam armada.');
        return;
      }
      if (window.confirm(`Hapus kapal "${vessel.name}" dari daftar armada?`)) {
        state.vessels = state.vessels.filter((v) => v.id !== vesselId);
        delete state.overrides[vesselId];
        saveState();
        closeVesselModal();
        renderAll();
        showToast(`Kapal "${vessel.name}" berhasil dihapus dari armada.`);
      }
    });

    // Add Vessel Form Submit
    document.getElementById('addVesselForm').addEventListener('submit', (e) => {
      e.preventDefault();
      const name = document.getElementById('newVesselName').value.trim();
      const series = document.getElementById('newVesselSeries').value.trim() || 'Armada Baru';
      const gt = document.getElementById('newVesselGt').value.trim() || '< 250 GT';

      if (!name) {
        showToast('Nama kapal wajib diisi.');
        return;
      }
      const duplicate = state.vessels.some((v) => v.name.toLowerCase() === name.toLowerCase());
      if (duplicate) {
        showToast(`Kapal "${name}" sudah ada di daftar armada.`);
        return;
      }

      const newVessel = { id: slugify(name), name, series, gt };
      state.vessels.push(newVessel);
      saveState();
      closeAddVesselModal();
      renderAll();
      showToast(`Kapal "${name}" berhasil ditambahkan ke armada (${state.vessels.length} kapal).`);
    });

    // Add LSA Item Form Submit
    document.getElementById('addItemForm').addEventListener('submit', (e) => {
      e.preventDefault();
      const name = document.getElementById('newItemName').value.trim();
      const category = document.getElementById('newItemCategory').value;
      const qtyPerVessel = Number(document.getElementById('newItemQty').value);
      const unit = document.getElementById('newItemUnit').value;
      const expiryMonth = Number(document.getElementById('newItemMonth').value);
      const expiryYear = Number(document.getElementById('newItemYear').value);
      const spec = document.getElementById('newItemSpec').value.trim() || `Peralatan keselamatan kategori ${category}`;
      const customCalendarUrl = document.getElementById('newItemCalendarUrl').value.trim();

      if (!name || !qtyPerVessel || qtyPerVessel < 1) {
        showToast('Lengkapi nama peralatan dan jumlah qty minimal 1.');
        return;
      }
      const duplicate = state.items.some((i) => i.name.toLowerCase() === name.toLowerCase());
      if (duplicate) {
        showToast(`Peralatan "${name}" sudah ada di katalog LSA.`);
        return;
      }

      const newItem = {
        id: slugify(name),
        name,
        category,
        qtyPerVessel,
        unit,
        expiryMonth,
        expiryYear,
        spec,
        ...(customCalendarUrl ? { customCalendarUrl } : {})
      };

      state.items.push(newItem);
      saveState();
      closeAddItemModal();
      renderAll();
      showToast(`Peralatan "${name}" (${qtyPerVessel} ${unit}/kapal) ditambahkan ke seluruh armada.`);
    });

    // Modals close
    document.getElementById('closeVesselModal').addEventListener('click', closeVesselModal);
    document.getElementById('closeVesselModalFooter').addEventListener('click', closeVesselModal);
    document.getElementById('vesselModal').addEventListener('click', (e) => {
      if (e.target.id === 'vesselModal') closeVesselModal();
    });

    document.getElementById('closeAddVesselModal').addEventListener('click', closeAddVesselModal);
    document.getElementById('cancelAddVesselModal').addEventListener('click', closeAddVesselModal);
    document.getElementById('addVesselModal').addEventListener('click', (e) => {
      if (e.target.id === 'addVesselModal') closeAddVesselModal();
    });

    document.getElementById('closeAddItemModal').addEventListener('click', closeAddItemModal);
    document.getElementById('cancelAddItemModal').addEventListener('click', closeAddItemModal);
    document.getElementById('addItemModal').addEventListener('click', (e) => {
      if (e.target.id === 'addItemModal') closeAddItemModal();
    });

    document.getElementById('closeBulkModal').addEventListener('click', closeBulkModal);
    document.getElementById('cancelBulkModal').addEventListener('click', closeBulkModal);
    document.getElementById('bulkModal').addEventListener('click', (e) => {
      if (e.target.id === 'bulkModal') closeBulkModal();
    });

    document.getElementById('closeProcurementModal').addEventListener('click', closeProcurementModal);
    document.getElementById('cancelProcurementModal').addEventListener('click', closeProcurementModal);
    document.getElementById('procurementModal').addEventListener('click', (e) => {
      if (e.target.id === 'procurementModal') closeProcurementModal();
    });

    document.getElementById('procurementForm').addEventListener('submit', (e) => {
      e.preventDefault();
      const itemId = document.getElementById('procItemId').value;
      const prNumber = document.getElementById('procPrNumber').value.trim();
      const procStatus = document.getElementById('procStatus').value;
      const procEta = document.getElementById('procEta').value.trim();
      const note = document.getElementById('procNote').value.trim();

      state.vessels.forEach((v) => {
        if (!state.overrides[v.id]) state.overrides[v.id] = {};
        const prev = state.overrides[v.id][itemId] || {};
        state.overrides[v.id][itemId] = {
          ...prev,
          prNumber,
          procStatus,
          procEta,
          note
        };
      });

      saveState();
      renderAll();
      closeProcurementModal();
      const item = getItemById(itemId);
      showToast(`Progress ${item.name} diperbarui: ${PROC_STATUS_LABELS[procStatus]}${prNumber ? ` (${prNumber})` : ''}.`);
    });

    // Bulk Update Form Submit
    document.getElementById('bulkUpdateForm').addEventListener('submit', (e) => {
      e.preventDefault();
      const itemId = document.getElementById('bulkItemId').value;
      const month = Number(document.getElementById('bulkMonthSelect').value);
      const year = Number(document.getElementById('bulkYearInput').value);
      const note = document.getElementById('bulkNoteInput').value.trim();

      const item = getItemById(itemId);
      if (item) {
        item.expiryMonth = month;
        item.expiryYear = year;
      }

      state.vessels.forEach((v) => {
        if (!state.overrides[v.id]) state.overrides[v.id] = {};
        const prevQty = state.overrides[v.id][itemId]?.qtyPerVessel;
        state.overrides[v.id][itemId] = {
          ...(prevQty !== undefined ? { qtyPerVessel: prevQty } : {}),
          expiryMonth: month,
          expiryYear: year,
          note
        };
      });

      saveState();
      renderAll();
      closeBulkModal();
      showToast(`${item.name} untuk ${state.vessels.length} kapal diperbarui ke ${formatMonthYear(month, year)}.`);
    });

    // Desktop Notification controls
    document.getElementById('notifQuickBtn').addEventListener('click', () => {
      if ('Notification' in window && Notification.permission === 'granted' && notifPrefs.enabled) {
        switchTab('pengingat');
      } else {
        toggleDesktopNotifications();
      }
    });
    document.getElementById('enableNotifBtn').addEventListener('click', toggleDesktopNotifications);
    document.getElementById('testNotifBtn').addEventListener('click', async () => {
      if (!('Notification' in window)) {
        showToast('Browser ini tidak mendukung Notifikasi Desktop.');
        return;
      }
      if (Notification.permission === 'default') {
        const res = await Notification.requestPermission();
        if (res === 'granted') {
          notifPrefs.enabled = true;
          saveNotifPrefs();
          renderNotifUI();
        }
      }
      if (sendDesktopNotification({ isTest: true })) {
        showToast('Notifikasi uji coba dikirim ke pojok kanan atas layar laptop Anda.');
      }
    });
    ['notifCheckExpired', 'notifCheckCritical', 'notifCheckWarning'].forEach((id) => {
      document.getElementById(id).addEventListener('change', () => {
        notifPrefs.expired = document.getElementById('notifCheckExpired').checked;
        notifPrefs.critical = document.getElementById('notifCheckCritical').checked;
        notifPrefs.warning = document.getElementById('notifCheckWarning').checked;
        saveNotifPrefs();
        renderNotifUI();
      });
    });

    // Keyboard Escape to close modals & menu
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        closeVesselModal();
        closeAddVesselModal();
        closeAddItemModal();
        closeBulkModal();
        closeProcurementModal();
        closeUtilityMenu();
      }
    });
  }

  // --- Bootstrap ---
  function init() {
    initTheme();
    loadNotifPrefs();
    loadState();
    bindEvents();
    renderAll();

    const hashTab = window.location.hash.replace('#', '');
    if (TAB_TITLES[hashTab]) {
      switchTab(hashTab);
    }

    // Tarik data terbaru dari Google Sheet di latar belakang
    pullFromSheet({ silent: true });
    maybeAutoNotifyDesktop();
    // Cek ulang setiap 15 menit untuk jadwal Pagi & Siang
    setInterval(maybeAutoNotifyDesktop, 15 * 60 * 1000);
  }

  document.addEventListener('DOMContentLoaded', init);
})();
