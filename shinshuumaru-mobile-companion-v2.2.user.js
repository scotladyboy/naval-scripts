// ==UserScript==
// @name         神州丸行動伴侶｜Q版點陣頭像 × Spotify陪聽 × 5H整備倒數
// @namespace    https://navalbase.local/shinshuumaru-mobile
// @version      2.2.0
// @description  專為 Android Edge + Tampermonkey 打造：鎮守府多艦通用架構 v2.1：內嵌左上方俯視 45° 立體 24×24 胸上粗顆粒去背點陣精靈圖集（非對稱左右麻花辮透視）（8表情×原版兜帽/中破落帽）、Spotify 官方 Logo 連線 UI、單手快捷列獨立可逆「淨」淨化開關與多艦擴增介面、單換行標頭淨化、Spotify Web API (PKCE) 原生App即時陪聽與歌詞時間軸、TPS-L2迷你卡帶座、虛擬鍵盤自動避讓，並整合 Gemini Pro 5小時流量倒數與快捷整備鈕。
// @author       Shinshuumaru Naval Base
// @match        https://gemini.google.com/*
// @grant        GM_xmlhttpRequest
// @grant        GM_getValue
// @grant        GM_setValue
// @grant        GM_deleteValue
// @grant        GM_addStyle
// @grant        GM_registerMenuCommand
// @connect      accounts.spotify.com
// @connect      api.spotify.com
// @connect      lrclib.net
// @connect      raw.githubusercontent.com
// @run-at       document-idle
// ==/UserScript==

(() => {
  'use strict';

  if (window.__SHINSHUUMARU_MOBILE_LOADED__) return;
  window.__SHINSHUUMARU_MOBILE_LOADED__ = true;

  // =========================================================
  // 1. 常數、內嵌 16 格 48x48 精靈圖集與表情對照表
  // =========================================================
  const BUILTIN_SPRITE_URI = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAMAAAAAwCAMAAABwkIUsAAAAflBMVEUAAACrj4AlKzrWvKhSUmD86th6Ylru6+V+fII0NkKeIjqSLEb6+Pa6RGBUPjToxrRgQkT0pq64mnyoVlzobH7QQlpWqNyS3vz/vMwAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAADnZly2AAAAIHRSTlMA////////////////////////////////AAAAAAAAAPC3q+UAAAK9SURBVHja7ZgNb5wwDIaJIWQclJKDtfv/v3SO80ESko1s0nSuFumq6nltNwFOvXu67issAObcRGFx4j9C9O1cSctr83P/Slk40AJ+/G1WUeATTrzv1cldwotTkgRcuAn63iZDnHDhNhCUXBsYcBMIt0ClDSw4BrMYkY5xAnx4EoQE+HAbjBSMIYF/yz//Yg4FUgp8yfNs8GsOhgNc6zchtoY5nn/k83E0lOYX5nQwzLDhX93whxC9TcBy6daFYwIFvpniwpzW+csi5YI/7tR3gAdeVmxYFzn29mie00bxlfNafY0jkuty5UDz4fYcfyFi3sFoG9aVTjyCmmwDcntkuPBafY3TASr1Swt/4pxnyjsQIwVPDPBgI0z2M5LhWku5S61zXquvcURN9YYvpf0ceD2PdD8mAU1XWmu6Ne5ghuP2d5PkXFuu7/JD74fUR2m+3Bvm4+6Py35M4N4dQLdmCremne/N9Xu5njZa4Pu1Hh8uGNQ7LhAPXCZwDx0P3gH+rh7fHwqEfbbc0bhwc2smTB4Tvk3o2fINTPh/L/RiXogVP71KH1ba8tq8tH/81na2sOS9eYOz5iFhx8UZmIQLx/8PWSBcAxPemU9GcSBCAw/egSgs4MMpCLoiaAs+/IscwPuWz6yBAacg+JaPtKHGgxfK670XujmnOt97oRv1Jki8TdSQeJiER14o5rEXSnjj/NgL/a7eNjiNgVeWEs+9F8p5rb7GvRfKufdCd+f4CxHzxOeQYhpP7r1Qzmv1Ne69UKl+aeHOC8U88TNg7808Q+qFcl6rr3HvhVrmLKX9OC8Uc+thNGkhDebbspjfFKReKOfe29zl3gsV5luvcnOO90IJj70N0LdlDMim/gHfm+v3cr31Qle+X+udb5HyHStIuMyTbWDCjW9RzreAEy7WZzPhsW8BJ1wGd8sY8J/vNniQV3OzvgAAAABJRU5ErkJggg==';
  const SPOTIFY_AUTH_URL = 'https://accounts.spotify.com/authorize';
  const SPOTIFY_TOKEN_URL = 'https://accounts.spotify.com/api/token';
  const SPOTIFY_API_BASE = 'https://api.spotify.com/v1';
  const LRCLIB_API_BASE = 'https://lrclib.net/api';
  const SPOTIFY_REDIRECT_URI = 'https://gemini.google.com/app';
  const SPOTIFY_SCOPES = 'user-read-currently-playing user-read-playback-state';

  const QUOTA_WINDOW_MS = 5 * 60 * 60 * 1000; // 5 小時滾動週期
  const QUOTA_WARN_MS = 30 * 60 * 1000;       // 剩餘 <= 30 分鐘微光提示

  const EXPR_LIST = [
    { key: 'neutral',   zh: '平靜', col: 0, lively: false },
    { key: 'smile',     zh: '微笑', col: 1, lively: false },
    { key: 'focus',     zh: '專注', col: 2, lively: false },
    { key: 'concern',   zh: '關切', col: 3, lively: false },
    { key: 'shy',       zh: '害羞', col: 4, lively: true  },
    { key: 'helpless',  zh: '無奈', col: 5, lively: true  },
    { key: 'surprise',  zh: '驚訝', col: 6, lively: true  },
    { key: 'signature', zh: '特色', col: 7, lively: false }
  ];

  // 鎮守府內建秘書艦註冊表（日後多艦擴編可於此追加，或直接於設定抽屜新增自訂秘書艦）
  // 精靈圖集統一規範：192×48（單格 24×24 × 8欄表情 × 2列原版/中破）去背 PNG
  const BUILTIN_SHIPS = [
    {
      id: 'shinshuumaru',
      name: '神州丸',
      aliases: ['神州丸', '神洲丸'],
      signatureLabel: '微醺',
      signatureAliases: ['微醺', '醉', '小酌', '醺', 'tipsy', 'signature'],
      signatureLively: false,
      spriteUri: BUILTIN_SPRITE_URI,
      builtin: true
    }
  ];

  const COMMON_EXPR_ALIAS = {
    '平靜': 'neutral', '沉穩': 'neutral', '冷靜': 'neutral', '預設': 'neutral', 'neutral': 'neutral',
    '微笑': 'smile',   '開心': 'smile',   '愉快': 'smile',   '笑': 'smile',     'smile': 'smile',
    '專注': 'focus',   '認真': 'focus',   '思考': 'focus',   '凝神': 'focus',   'focus': 'focus',
    '關切': 'concern', '擔心': 'concern', '心疼': 'concern', '憂心': 'concern', 'concern': 'concern',
    '害羞': 'shy',     '臉紅': 'shy',     '羞澀': 'shy',     '微窘': 'shy',     'shy': 'shy',
    '無奈': 'helpless','苦笑': 'helpless','嘆氣': 'helpless','傻眼': 'helpless','helpless': 'helpless',
    '驚訝': 'surprise','吃驚': 'surprise','意外': 'surprise','震驚': 'surprise','surprise': 'surprise',
    'signature': 'signature'
  };

  // 多艦通用標頭正則（支援所有已註冊秘書艦自動路由切換與淨化）
  const HEADER_GENERIC_RE = /【\s*([^｜|】]{1,12})\s*[｜|]\s*([^｜|】]+)(?:[｜|][^】]*)?】/;
  const HEADER_LINE_STRIP_RE = /^\s*【\s*[^｜|】]{1,12}\s*[｜|][^】]+】\s*/;
  const BGM_TAG_GLOBAL_RE = /\s*\[BGM(?:_LYRICS)?：[^\]]+\]/g;

  // 嚴格沿用 v1 儲存鍵，更新腳本絕不清空既有 Spotify Client ID 與 OAuth 授權憑證！
  const STORE_KEYS = {
    CFG: 'sm_cfg_v1',
    TOKENS: 'sm_sp_tokens_v1',
    PKCE: 'sm_sp_pkce_v1',
    LYRICS_CACHE: 'sm_lyrics_cache_v1',
    QUOTA_START: 'sm_quota_start_v1',
    CUSTOM_SPRITE: 'sm_custom_sprite_v1',
    CUSTOM_SHIPS: 'sm_fleet_ships_v2',
    SHIP_SPRITES: 'sm_ship_sprites_v2'
  };

  const DEFAULT_CFG = {
    clientId: '',
    listenAlong: true,
    includeLyric: true,
    purifyHeader: true,
    purifyBgm: true,
    damaged: false,
    activeShipId: 'shinshuumaru',
    spriteSize: 72,       // 48 (2x) | 72 (3x 預設) | 96 (4x) — 24px 整數倍無失真縮放
    side: 'right',        // 'left' | 'right'
    posY: 110,            // px from top
    collapsed: false,
    quietHours: false,
    quietStart: '23:30',
    quietEnd: '07:00'
  };

  // =========================================================
  // 2. 狀態與持久化工具
  // =========================================================
  function loadCfg() {
    try {
      const raw = GM_getValue(STORE_KEYS.CFG, null);
      if (raw && typeof raw === 'object') return { ...DEFAULT_CFG, ...raw };
      if (typeof raw === 'string') return { ...DEFAULT_CFG, ...JSON.parse(raw) };
    } catch (_) {}
    return { ...DEFAULT_CFG };
  }

  function saveCfg() {
    try { GM_setValue(STORE_KEYS.CFG, cfg); } catch (_) {}
  }

  function loadJson(key, fallback) {
    try {
      const v = GM_getValue(key, null);
      if (v === null || v === undefined) return fallback;
      return typeof v === 'string' ? JSON.parse(v) : v;
    } catch (_) {
      return fallback;
    }
  }

  function saveJson(key, val) {
    try { GM_setValue(key, val); } catch (_) {}
  }

  const cfg = loadCfg();
  let spTokens = loadJson(STORE_KEYS.TOKENS, null);
  let lyricsCache = loadJson(STORE_KEYS.LYRICS_CACHE, {});
  let quotaStartAt = Number(GM_getValue(STORE_KEYS.QUOTA_START, 0) || 0);
  let customSpriteUri = GM_getValue(STORE_KEYS.CUSTOM_SPRITE, '') || '';
  let customShips = loadJson(STORE_KEYS.CUSTOM_SHIPS, []);
  if (!Array.isArray(customShips)) customShips = [];
  let shipSpriteOverrides = loadJson(STORE_KEYS.SHIP_SPRITES, {});
  if (!shipSpriteOverrides || typeof shipSpriteOverrides !== 'object') shipSpriteOverrides = {};

  function getAllShips() {
    return [...BUILTIN_SHIPS, ...customShips];
  }

  function getActiveShip() {
    const all = getAllShips();
    return all.find((s) => s.id === cfg.activeShipId) || all[0];
  }

  function findShipByHeaderName(rawName) {
    const clean = String(rawName || '').trim();
    if (!clean) return null;
    for (const s of getAllShips()) {
      if (s.name === clean) return s;
      if (Array.isArray(s.aliases) && s.aliases.some((a) => a === clean)) return s;
    }
    return null;
  }

  function resolveExprKeyForShip(ship, rawTag) {
    const t = String(rawTag || '').trim();
    if (!t) return null;
    if (COMMON_EXPR_ALIAS[t]) return COMMON_EXPR_ALIAS[t];
    if (ship) {
      if (ship.signatureLabel && t.includes(ship.signatureLabel)) return 'signature';
      if (Array.isArray(ship.signatureAliases) && ship.signatureAliases.some((a) => t.includes(a))) return 'signature';
    }
    for (const [k, v] of Object.entries(COMMON_EXPR_ALIAS)) {
      if (t.includes(k)) return v;
    }
    return null;
  }

  function getShipSpriteUri(ship) {
    if (!ship) return BUILTIN_SPRITE_URI;
    if (shipSpriteOverrides[ship.id]) return shipSpriteOverrides[ship.id];
    if (ship.id === 'shinshuumaru' && customSpriteUri) return customSpriteUri;
    return ship.spriteUri || BUILTIN_SPRITE_URI;
  }

  function getExprDisplayLabel(ship, exprKey) {
    if (exprKey === 'signature') return (ship && ship.signatureLabel) || '特色';
    const meta = EXPR_LIST.find((e) => e.key === exprKey);
    return meta ? meta.zh : '平靜';
  }

  const runtime = {
    expr: 'neutral',
    lastHeaderSig: '',
    nowPlaying: null,      // { trackId, name, artists, primaryArtist, album, durationMs, progressMs, isPlaying, updatedAt, trackChangedAt, externalUrl }
    currentLyrics: null,   // { key, syncedLines, plainLyrics }
    lastTrackKey: '',
    lastPollErr: '',
    actionsOpen: false,
    activeSheet: null,     // null | 'lyrics' | 'quota' | 'settings'
    sheetOpenedAt: 0,
    keyboardOpen: false,
    lastInjectTs: 0,
    pollTimer: null
  };

  // =========================================================
  // 3. 跨網域請求（GM_xmlhttpRequest 封裝）
  // =========================================================
  function gmFetch(url, opts = {}) {
    return new Promise((resolve, reject) => {
      GM_xmlhttpRequest({
        method: opts.method || 'GET',
        url,
        headers: opts.headers || {},
        data: opts.body || undefined,
        timeout: opts.timeout || 12000,
        onload: (res) => {
          resolve({
            ok: res.status >= 200 && res.status < 300,
            status: res.status,
            text: res.responseText || '',
            json: () => {
              try { return JSON.parse(res.responseText || 'null'); } catch (_) { return null; }
            }
          });
        },
        onerror: (err) => reject(new Error(err?.error || 'Network error')),
        ontimeout: () => reject(new Error('Request timeout'))
      });
    });
  }

  // =========================================================
  // 4. Spotify Web API (PKCE OAuth 2.0 純前端授權與輪詢)
  // =========================================================
  function randomStr(len = 64) {
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-._~';
    const arr = new Uint8Array(len);
    crypto.getRandomValues(arr);
    let out = '';
    for (let i = 0; i < len; i++) out += chars[arr[i] % chars.length];
    return out;
  }

  async function sha256Base64Url(plain) {
    const hash = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(plain));
    let bin = '';
    for (const b of new Uint8Array(hash)) bin += String.fromCharCode(b);
    return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  }

  async function startSpotifyLogin() {
    const cid = (cfg.clientId || '').trim();
    if (!cid) {
      showToast('請先填入 Spotify Client ID');
      return;
    }
    const verifier = randomStr(64);
    const challenge = await sha256Base64Url(verifier);
    const st = 'sm_sp_' + randomStr(16);
    saveJson(STORE_KEYS.PKCE, { verifier, state: st, ts: Date.now() });

    const params = new URLSearchParams({
      client_id: cid,
      response_type: 'code',
      redirect_uri: SPOTIFY_REDIRECT_URI,
      scope: SPOTIFY_SCOPES,
      code_challenge_method: 'S256',
      code_challenge: challenge,
      state: st,
      show_dialog: 'false'
    });
    window.location.href = `${SPOTIFY_AUTH_URL}?${params.toString()}`;
  }

  async function handleSpotifyCallbackIfPresent() {
    const sp = new URLSearchParams(window.location.search);
    const code = sp.get('code');
    const st = sp.get('state');
    const err = sp.get('error');
    if (!st || !st.startsWith('sm_sp_')) return;

    // 立刻清理網址列參數，讓 Gemini 頁面正常運作
    try {
      const cleanUrl = window.location.origin + window.location.pathname + window.location.hash;
      window.history.replaceState({}, document.title, cleanUrl);
    } catch (_) {}

    const saved = loadJson(STORE_KEYS.PKCE, null);
    GM_deleteValue(STORE_KEYS.PKCE);

    if (err) {
      runtime.lastPollErr = `Spotify 授權已取消 (${err})`;
      showToast(runtime.lastPollErr);
      return;
    }
    if (!code || !saved || saved.state !== st || !saved.verifier) {
      runtime.lastPollErr = 'Spotify 授權驗證不符，請重試';
      showToast(runtime.lastPollErr);
      return;
    }

    const cid = (cfg.clientId || '').trim();
    if (!cid) return;

    try {
      const body = new URLSearchParams({
        client_id: cid,
        grant_type: 'authorization_code',
        code,
        redirect_uri: SPOTIFY_REDIRECT_URI,
        code_verifier: saved.verifier
      }).toString();

      const res = await gmFetch(SPOTIFY_TOKEN_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body
      });
      const json = res.json();
      if (!res.ok || !json || !json.access_token) {
        runtime.lastPollErr = `換取授權失敗 (HTTP ${res.status})`;
        showToast(runtime.lastPollErr);
        return;
      }

      spTokens = {
        accessToken: json.access_token,
        refreshToken: json.refresh_token || '',
        expiresAt: Date.now() + Number(json.expires_in || 3600) * 1000 - 60000
      };
      saveJson(STORE_KEYS.TOKENS, spTokens);
      runtime.lastPollErr = '';
      showToast('Spotify 連線成功，開始同步原生 App 播放');
      pollSpotifyNow(true);
    } catch (e) {
      runtime.lastPollErr = `授權網路異常：${e.message}`;
      showToast(runtime.lastPollErr);
    }
  }

  async function ensureAccessToken() {
    if (!spTokens || !spTokens.accessToken) return null;
    if (Date.now() < (spTokens.expiresAt || 0)) return spTokens.accessToken;
    if (!spTokens.refreshToken || !(cfg.clientId || '').trim()) return null;

    try {
      const body = new URLSearchParams({
        client_id: cfg.clientId.trim(),
        grant_type: 'refresh_token',
        refresh_token: spTokens.refreshToken
      }).toString();
      const res = await gmFetch(SPOTIFY_TOKEN_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body
      });
      const json = res.json();
      if (!res.ok || !json || !json.access_token) {
        if (res.status === 400 || res.status === 401) {
          spTokens = null;
          GM_deleteValue(STORE_KEYS.TOKENS);
          runtime.lastPollErr = 'Spotify 授權已過期，請重新連線';
        }
        return null;
      }
      spTokens = {
        accessToken: json.access_token,
        refreshToken: json.refresh_token || spTokens.refreshToken,
        expiresAt: Date.now() + Number(json.expires_in || 3600) * 1000 - 60000
      };
      saveJson(STORE_KEYS.TOKENS, spTokens);
      runtime.lastPollErr = '';
      return spTokens.accessToken;
    } catch (_) {
      return null;
    }
  }

  function buildTrackKey(np) {
    if (!np || !np.name) return '';
    return np.trackId ? `id:${np.trackId}` : `txt:${np.name.toLowerCase()}__${(np.primaryArtist || '').toLowerCase()}`;
  }

  async function pollSpotifyNow(force = false) {
    if (!force && document.hidden) return;
    const token = await ensureAccessToken();
    if (!token) {
      updateCassetteUI();
      scheduleNextPoll();
      return;
    }

    try {
      const res = await gmFetch(`${SPOTIFY_API_BASE}/me/player/currently-playing?additional_types=track`, {
        headers: { Authorization: `Bearer ${token}` }
      });

      if (res.status === 204) {
        if (runtime.nowPlaying) {
          runtime.nowPlaying.isPlaying = false;
          runtime.nowPlaying.updatedAt = Date.now();
        }
        runtime.lastPollErr = '';
      } else if (res.status === 401) {
        if (spTokens) spTokens.expiresAt = 0;
        const fresh = await ensureAccessToken();
        if (fresh && force) return pollSpotifyNow(false);
      } else if (res.ok) {
        const j = res.json();
        if (j && j.item && j.item.name) {
          const item = j.item;
          const artistsArr = Array.isArray(item.artists) ? item.artists.map((a) => a.name).filter(Boolean) : [];
          const nextNp = {
            trackId: item.id || '',
            name: item.name,
            artists: artistsArr.join(', '),
            primaryArtist: artistsArr[0] || '',
            album: (item.album && item.album.name) || '',
            durationMs: Number(item.duration_ms || 0),
            progressMs: Number(j.progress_ms || 0),
            isPlaying: Boolean(j.is_playing),
            updatedAt: Date.now(),
            externalUrl: (item.external_urls && item.external_urls.spotify) || ''
          };
          const newKey = buildTrackKey(nextNp);
          if (newKey !== runtime.lastTrackKey) {
            nextNp.trackChangedAt = Date.now();
            runtime.lastTrackKey = newKey;
            runtime.currentLyrics = null;
            fetchLyricsForTrack(nextNp, newKey);
          } else if (runtime.nowPlaying) {
            nextNp.trackChangedAt = runtime.nowPlaying.trackChangedAt || 0;
          }
          runtime.nowPlaying = nextNp;
          runtime.lastPollErr = '';
        }
      }
    } catch (e) {
      runtime.lastPollErr = '暫時無法連線 Spotify';
    }

    updateCassetteUI();
    if (runtime.activeSheet === 'lyrics') renderSheetContent();
    scheduleNextPoll();
  }

  function scheduleNextPoll() {
    clearTimeout(runtime.pollTimer);
    if (document.hidden) return;
    const ms = (runtime.nowPlaying && runtime.nowPlaying.isPlaying) ? 5500 : 22000;
    runtime.pollTimer = setTimeout(() => pollSpotifyNow(false), ms);
  }

  // =========================================================
  // 5. LRCLIB 歌詞時間軸擷取與防前奏殘句
  // =========================================================
  function parseSyncedLrc(lrcStr) {
    if (!lrcStr || typeof lrcStr !== 'string') return [];
    const lines = [];
    const re = /\[(\d{1,2}):(\d{2})(?:\.(\d{1,3}))?\](.*)/g;
    let m;
    while ((m = re.exec(lrcStr)) !== null) {
      const min = Number(m[1]);
      const sec = Number(m[2]);
      const frac = m[3] ? Number(m[3].padEnd(3, '0')) : 0;
      const text = (m[4] || '').trim();
      if (text) lines.push({ timeMs: (min * 60 + sec) * 1000 + frac, text });
    }
    lines.sort((a, b) => a.timeMs - b.timeMs);
    return lines;
  }

  function cleanTrackName(name) {
    return String(name || '')
      .replace(/\s*[-–—]\s*(?:Remaster(?:ed)?|Live|Acoustic|Radio Edit|Version|Ver\.|Mix).*$/i, '')
      .replace(/\s*[\(\[（【](?:feat\.|ft\.|with\s|Remaster|Live|Acoustic|Ver\.|Version)[^\)\]）】]*[\)\]）】]/gi, '')
      .trim();
  }

  async function fetchLyricsForTrack(np, trackKey) {
    if (!np || !np.name) return;
    if (lyricsCache[trackKey]) {
      runtime.currentLyrics = lyricsCache[trackKey];
      if (runtime.activeSheet === 'lyrics') renderSheetContent();
      return;
    }

    const qName = cleanTrackName(np.name);
    const qArtist = np.primaryArtist || np.artists || '';
    const durSec = np.durationMs ? Math.round(np.durationMs / 1000) : '';

    let record = null;
    try {
      const p1 = new URLSearchParams({ track_name: qName, artist_name: qArtist });
      if (durSec) p1.set('duration', String(durSec));
      const r1 = await gmFetch(`${LRCLIB_API_BASE}/get?${p1.toString()}`);
      if (r1.ok) record = r1.json();
    } catch (_) {}

    if (!record || (!record.syncedLyrics && !record.plainLyrics)) {
      try {
        const p2 = new URLSearchParams({ q: `${qName} ${qArtist}`.trim() });
        const r2 = await gmFetch(`${LRCLIB_API_BASE}/search?${p2.toString()}`);
        const list = r2.ok ? r2.json() : null;
        if (Array.isArray(list) && list.length > 0) {
          record = list.find((it) => it.syncedLyrics) || list[0];
        }
      } catch (_) {}
    }

    const entry = {
      key: trackKey,
      syncedLines: record && record.syncedLyrics ? parseSyncedLrc(record.syncedLyrics) : [],
      plainLyrics: (record && record.plainLyrics) || '',
      cachedAt: Date.now()
    };

    // 限制快取 40 首避免肥大
    lyricsCache[trackKey] = entry;
    const keys = Object.keys(lyricsCache);
    if (keys.length > 40) {
      keys.sort((a, b) => (lyricsCache[a].cachedAt || 0) - (lyricsCache[b].cachedAt || 0));
      for (let i = 0; i < keys.length - 40; i++) delete lyricsCache[keys[i]];
    }
    saveJson(STORE_KEYS.LYRICS_CACHE, lyricsCache);

    if (runtime.lastTrackKey === trackKey) {
      runtime.currentLyrics = entry;
      if (runtime.activeSheet === 'lyrics') renderSheetContent();
    }
  }

  function getEstimatedProgressMs(np) {
    if (!np) return 0;
    const elapsed = np.isPlaying ? Math.min(20000, Math.max(0, Date.now() - (np.updatedAt || Date.now()))) : 0;
    return Math.min(np.durationMs || 9999999, (np.progressMs || 0) + elapsed);
  }

  function getCurrentLyricSnippet(np, lyr, maxLines = 3) {
    if (!np || !lyr || !Array.isArray(lyr.syncedLines) || !lyr.syncedLines.length) return '';
    // 切歌 2.5 秒內穩定防抖，避免帶出前奏誤判殘句
    if (np.trackChangedAt && (Date.now() - np.trackChangedAt) < 2500) return '';
    const estMs = getEstimatedProgressMs(np);
    if (estMs < lyr.syncedLines[0].timeMs - 1500) return '';

    let idx = 0;
    for (let i = 0; i < lyr.syncedLines.length; i++) {
      if (lyr.syncedLines[i].timeMs <= estMs) idx = i;
      else break;
    }
    const start = Math.max(0, idx - 1);
    const end = Math.min(lyr.syncedLines.length, start + maxLines);
    return lyr.syncedLines.slice(start, end).map((x) => x.text).join(' / ');
  }

  function buildBgmTag(forceDeep = false) {
    const np = runtime.nowPlaying;
    if (!np || !np.name) return '';
    const base = `${np.name}${np.artists ? ' - ' + np.artists : ''}`;
    const snippet = cfg.includeLyric ? getCurrentLyricSnippet(np, runtime.currentLyrics, 3) : '';
    if (forceDeep) {
      return snippet
        ? `[BGM_LYRICS：${base}｜此刻段落：${snippet}｜請${getActiveShip().name}細讀這首歌的歌詞意象與背景]`
        : `[BGM_LYRICS：${base}｜請${getActiveShip().name}細讀這首歌的歌詞意象與創作背景]`;
    }
    return snippet ? `[BGM：${base}｜正唱到：${snippet}]` : `[BGM：${base}]`;
  }

  function isInQuietHours() {
    if (!cfg.quietHours) return false;
    const toMin = (s) => {
      const m = String(s || '').match(/^(\d{1,2}):(\d{2})$/);
      return m ? Number(m[1]) * 60 + Number(m[2]) : -1;
    };
    const st = toMin(cfg.quietStart), ed = toMin(cfg.quietEnd);
    if (st < 0 || ed < 0) return false;
    const now = new Date();
    const cur = now.getHours() * 60 + now.getMinutes();
    return st > ed ? (cur >= st || cur < ed) : (cur >= st && cur < ed);
  }

  // =========================================================
  // 6. Gemini 網頁版編輯器寫入 ＋ 單換行標頭淨化 ＋ 表情自動偵測
  // =========================================================
  function findGeminiEditor() {
    return (
      document.querySelector('rich-textarea .ql-editor[contenteditable="true"]') ||
      document.querySelector('div.ql-editor[contenteditable="true"]') ||
      document.querySelector('div[role="textbox"][contenteditable="true"]') ||
      document.querySelector('textarea')
    );
  }

  function readEditorText(el) {
    if (!el) return '';
    return el.tagName === 'TEXTAREA' ? el.value : (el.innerText || el.textContent || '');
  }

  function appendTextToGeminiEditor(text, replaceAll = false) {
    const ed = findGeminiEditor();
    if (!ed) {
      showToast('找不到 Gemini 輸入框');
      return false;
    }
    ed.focus();
    if (ed.tagName === 'TEXTAREA') {
      const next = replaceAll ? text : (ed.value.trim() ? `${ed.value.replace(/\s+$/, '')}\n${text}` : text);
      ed.value = next;
      ed.dispatchEvent(new Event('input', { bubbles: true }));
      return true;
    }

    const cur = readEditorText(ed).trim();
    const toInsert = replaceAll ? text : (cur ? `\n${text}` : text);
    try {
      const sel = window.getSelection();
      const range = document.createRange();
      range.selectNodeContents(ed);
      if (!replaceAll) range.collapse(false);
      sel.removeAllRanges();
      sel.addRange(range);
      if (document.execCommand('insertText', false, toInsert)) {
        ed.dispatchEvent(new InputEvent('input', { bubbles: true, inputType: 'insertText', data: toInsert }));
        return true;
      }
    } catch (_) {}

    // Fallback DOM 寫入
    if (replaceAll) {
      ed.textContent = text;
    } else {
      const p = document.createElement('p');
      p.textContent = text;
      ed.appendChild(p);
    }
    ed.dispatchEvent(new InputEvent('input', { bubbles: true, inputType: 'insertText', data: toInsert }));
    return true;
  }

  function maybeAutoInjectBgmBeforeSend() {
    // 同步觸發 5 小時流量倒數起算
    markMessageSentForQuota();

    if (!cfg.listenAlong) return;
    if (Date.now() - runtime.lastInjectTs < 1200) return;
    const np = runtime.nowPlaying;
    if (!np || !np.name || !np.isPlaying) return;
    if (isInQuietHours() && !np.isPlaying) return;

    const ed = findGeminiEditor();
    if (!ed) return;
    const cur = readEditorText(ed);
    if (!cur.trim()) return;
    if (/\[BGM(?:_LYRICS)?：/.test(cur)) return;

    const tag = buildBgmTag(false);
    if (!tag) return;
    runtime.lastInjectTs = Date.now();
    appendTextToGeminiEditor(tag, false);
  }

  function isSendButtonEl(target) {
    if (!target || !target.closest) return false;
    const btn = target.closest('button');
    if (!btn) return false;
    const label = (btn.getAttribute('aria-label') || btn.getAttribute('mattooltip') || btn.textContent || '').toLowerCase();
    return (
      btn.classList.contains('send-button') ||
      btn.getAttribute('data-test-id') === 'send-button' ||
      /send|傳送|送出|提交/.test(label)
    );
  }

  function bindSendInterceptors() {
    document.addEventListener('pointerdown', (e) => {
      if (isSendButtonEl(e.target)) maybeAutoInjectBgmBeforeSend();
    }, true);

    document.addEventListener('click', (e) => {
      if (isSendButtonEl(e.target)) maybeAutoInjectBgmBeforeSend();
    }, true);

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' && !e.shiftKey && !e.isComposing) {
        const ed = findGeminiEditor();
        if (ed && (document.activeElement === ed || ed.contains(document.activeElement))) {
          maybeAutoInjectBgmBeforeSend();
        }
      }
    }, true);
  }

  function syncPurifyClasses() {
    if (!document.body) return;
    document.body.classList.toggle('sm-purify-hdr-on', !!cfg.purifyHeader);
    document.body.classList.toggle('sm-purify-bgm-on', !!cfg.purifyBgm);
    if (btnPurify) {
      const anyOn = Boolean(cfg.purifyHeader || cfg.purifyBgm);
      btnPurify.classList.toggle('is-on', anyOn);
      btnPurify.title = anyOn ? '淨化模式：開（點此還原顯示原始標頭）' : '淨化模式：關（點此隱藏標頭與 BGM）';
    }
  }

  // 可逆式多艦標頭淨化：同時支援「獨立段落」與「同段單換行 <br>」，一鍵切「淨」可即時隱藏／還原
  function purifyHeaderInElement(elNode) {
    if (!elNode || elNode.dataset.smHeaderWrapped === '1') return;
    const fullTxt = elNode.textContent || '';
    const m = fullTxt.match(HEADER_GENERIC_RE);
    if (!m || !findShipByHeaderName(m[1])) return;

    const strippedWhole = fullTxt.replace(HEADER_LINE_STRIP_RE, '').trim();
    if (!strippedWhole) {
      elNode.classList.add('sm-hdr-block');
      elNode.dataset.smHeaderWrapped = '1';
      return;
    }

    const walker = document.createTreeWalker(elNode, NodeFilter.SHOW_TEXT);
    let node;
    while ((node = walker.nextNode())) {
      if (!node.nodeValue || !node.nodeValue.trim()) continue;
      if (node.parentElement && node.parentElement.classList.contains('sm-hdr-span')) {
        elNode.dataset.smHeaderWrapped = '1';
        break;
      }
      const lm = node.nodeValue.match(HEADER_LINE_STRIP_RE);
      if (lm) {
        const hdrLen = lm[0].length;
        const restText = node.nodeValue.slice(hdrLen);
        const span = document.createElement('span');
        span.className = 'sm-hdr-span';
        span.textContent = lm[0];
        const parent = node.parentNode;
        if (parent) {
          parent.insertBefore(span, node);
          node.nodeValue = restText;
          let sib = node.nextSibling;
          if (!restText.trim()) {
            while (sib && sib.nodeType === Node.TEXT_NODE && !sib.nodeValue.trim()) {
              sib = sib.nextSibling;
            }
            if (sib && sib.nodeName === 'BR') {
              sib.classList.add('sm-hdr-br');
            }
          }
          elNode.dataset.smHeaderWrapped = '1';
        }
      }
      break;
    }
  }

  // 可逆式 BGM 標記包裹：開關「淨」鈕時可即時隱藏或顯示
  function purifyBgmInUserNodes() {
    const userBlocks = document.querySelectorAll('user-query, .user-query-container, .query-text, [data-test-id="user-query"]');
    userBlocks.forEach((blk) => {
      if (!blk.textContent || !blk.textContent.includes('[BGM')) return;
      const walker = document.createTreeWalker(blk, NodeFilter.SHOW_TEXT);
      const targets = [];
      let n;
      while ((n = walker.nextNode())) {
        if (n.parentElement && n.parentElement.classList.contains('sm-bgm-span')) continue;
        if (n.nodeValue && /\[BGM(?:_LYRICS)?：[^\]]+\]/.test(n.nodeValue)) {
          targets.push(n);
        }
      }
      targets.forEach((txtNode) => {
        const val = txtNode.nodeValue || '';
        const re = /\s*\[BGM(?:_LYRICS)?：[^\]]+\]/g;
        const frag = document.createDocumentFragment();
        let lastIdx = 0;
        let match;
        while ((match = re.exec(val)) !== null) {
          if (match.index > lastIdx) {
            frag.appendChild(document.createTextNode(val.slice(lastIdx, match.index)));
          }
          const sp = document.createElement('span');
          sp.className = 'sm-bgm-span';
          sp.textContent = match[0];
          frag.appendChild(sp);
          lastIdx = re.lastIndex;
        }
        if (lastIdx < val.length) {
          frag.appendChild(document.createTextNode(val.slice(lastIdx)));
        }
        if (txtNode.parentNode) txtNode.parentNode.replaceChild(frag, txtNode);
      });
    });
  }

  function scanGeminiMessages() {
    const respNodes = document.querySelectorAll('model-response, message-content, .model-response-text');
    let latestShip = null;
    let latestExpr = null;
    let latestSig = '';

    respNodes.forEach((resp) => {
      const txt = resp.textContent || '';
      const m = txt.match(HEADER_GENERIC_RE);
      if (m) {
        const ship = findShipByHeaderName(m[1]);
        if (ship) {
          const mapped = resolveExprKeyForShip(ship, m[2]);
          if (mapped) {
            latestShip = ship;
            latestExpr = mapped;
            latestSig = m[0];
          }
          const paras = resp.querySelectorAll('p, div.markdown > div');
          let didPurify = false;
          for (const p of paras) {
            if (HEADER_GENERIC_RE.test(p.textContent || '')) {
              purifyHeaderInElement(p);
              didPurify = true;
              break;
            }
          }
          if (!didPurify) purifyHeaderInElement(resp);
        }
      }
    });

    if (latestShip && latestExpr) {
      const shipChanged = latestShip.id !== cfg.activeShipId;
      if (shipChanged) {
        cfg.activeShipId = latestShip.id;
        saveCfg();
      }
      if (shipChanged || latestExpr !== runtime.expr || latestSig !== runtime.lastHeaderSig) {
        runtime.lastHeaderSig = latestSig;
        setExpression(latestExpr, true);
      }
    }

    purifyBgmInUserNodes();
  }

  // =========================================================
  // 7. P2：Gemini Pro 5 小時滾動流量倒數與整備快捷口令
  // =========================================================
  function getQuotaStatus() {
    if (!quotaStartAt || quotaStartAt <= 0) {
      return { active: false, remainingMs: QUOTA_WINDOW_MS, warn: false, text: '未起算' };
    }
    const elapsed = Date.now() - quotaStartAt;
    if (elapsed >= QUOTA_WINDOW_MS) {
      quotaStartAt = 0;
      GM_setValue(STORE_KEYS.QUOTA_START, 0);
      return { active: false, remainingMs: QUOTA_WINDOW_MS, warn: false, text: '已刷新' };
    }
    const rem = QUOTA_WINDOW_MS - elapsed;
    const h = Math.floor(rem / 3600000);
    const m = Math.floor((rem % 3600000) / 60000);
    return {
      active: true,
      remainingMs: rem,
      warn: rem <= QUOTA_WARN_MS,
      text: `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`
    };
  }

  function markMessageSentForQuota() {
    const st = getQuotaStatus();
    if (!st.active) {
      quotaStartAt = Date.now();
      GM_setValue(STORE_KEYS.QUOTA_START, quotaStartAt);
      updateQuotaUI();
    }
  }

  function resetQuotaTimer(startNow = true) {
    quotaStartAt = startNow ? Date.now() : 0;
    GM_setValue(STORE_KEYS.QUOTA_START, quotaStartAt);
    updateQuotaUI();
    if (runtime.activeSheet === 'quota') renderSheetContent();
    showToast(startNow ? '已從現在重新起算 5 小時週期' : '已清除 5 小時倒數');
  }

  // =========================================================
  // 8. 樣式注入（80s Sony TPS-L2 消光深鈷藍×暖銀＋像素銳利放大＋單手防擋）
  // =========================================================
  function injectCssSafe(cssText) {
    try {
      if (typeof GM_addStyle === 'function') {
        GM_addStyle(cssText);
        return;
      }
    } catch (_) {}
    try {
      const st = document.createElement('style');
      st.textContent = cssText;
      (document.head || document.documentElement).appendChild(st);
    } catch (_) {}
  }

  injectCssSafe(`
    body.sm-purify-hdr-on .sm-hdr-block,
    body.sm-purify-hdr-on .sm-hdr-span,
    body.sm-purify-hdr-on .sm-hdr-br { display: none !important; }
    body.sm-purify-bgm-on .sm-bgm-span { display: none !important; }

    #sm-dock {
      position: fixed;
      z-index: 2147483000;
      display: flex;
      flex-direction: column;
      align-items: center;
      user-select: none;
      -webkit-user-select: none;
      touch-action: none;
      font-family: "Noto Sans TC", "PingFang TC", -apple-system, sans-serif;
      transition: left 0.22s ease, right 0.22s ease, top 0.2s ease, opacity 0.2s ease;
    }
    #sm-dock.is-dragging { transition: none !important; }
    #sm-dock.is-kbd-dodge { opacity: 0.72; }

    /* 點陣頭像容器 */
    #sm-sprite-wrap {
      position: relative;
      display: flex;
      align-items: center;
      justify-content: center;
      cursor: pointer;
      filter: drop-shadow(0 4px 8px rgba(4, 10, 18, 0.62));
    }

    #sm-sprite {
      background-repeat: no-repeat;
      image-rendering: pixelated;
      image-rendering: crisp-edges;
      animation: sm-pixel-breathe 2.4s steps(2, end) infinite;
      transition: opacity 0.18s ease;
    }

    @keyframes sm-pixel-breathe {
      0%   { transform: translateY(0px); }
      50%  { transform: translateY(-1px); }
      100% { transform: translateY(0px); }
    }

    #sm-sprite.sm-fade { animation: sm-fade-in 0.26s ease, sm-pixel-breathe 2.4s steps(2, end) infinite; }
    @keyframes sm-fade-in {
      0% { opacity: 0.52; }
      100% { opacity: 1; }
    }

    #sm-sprite.sm-bounce { animation: sm-lively-shake 0.34s ease, sm-pixel-breathe 2.4s steps(2, end) infinite; }
    @keyframes sm-lively-shake {
      0%   { transform: translateX(0px); }
      22%  { transform: translateX(-3px); }
      48%  { transform: translateX(3px); }
      74%  { transform: translateX(-2px); }
      100% { transform: translateX(0px); }
    }

    #sm-expr-pill {
      position: absolute;
      top: -5px;
      right: -4px;
      padding: 1px 4px;
      font-size: 8.5px;
      font-weight: 700;
      letter-spacing: 0.3px;
      border-radius: 4px;
      background: rgba(15, 26, 39, 0.9);
      border: 1px solid #4A5B6E;
      color: #EAE3D2;
      pointer-events: none;
      line-height: 1.2;
    }
    #sm-expr-pill.is-damaged {
      border-color: #C43E4E;
      color: #FDBBC4;
    }

    /* 腳下極細 TPS-L2 消光深鈷藍×暖銀迷你卡帶條 */
    #sm-deck {
      margin-top: 0px;
      width: 96px;
      height: 24px;
      border-radius: 6px;
      display: flex;
      align-items: stretch;
      overflow: hidden;
      background: linear-gradient(160deg, #1E3349 0%, #152436 55%, #0F1A27 100%);
      border: 1px solid #4A5B6E;
      box-shadow: 0 5px 14px rgba(4, 8, 16, 0.58), inset 0 1px 0 rgba(212, 224, 238, 0.14);
      cursor: pointer;
      position: relative;
      transition: border-color 0.25s ease, box-shadow 0.25s ease;
    }
    #sm-deck.is-listening {
      border-color: #2E7A50;
      box-shadow: 0 5px 14px rgba(4, 8, 16, 0.58), 0 0 8px rgba(29, 185, 84, 0.28);
    }
    #sm-deck.is-quota-warn {
      border-color: #E09132;
      box-shadow: 0 5px 14px rgba(4, 8, 16, 0.58), 0 0 10px rgba(235, 148, 52, 0.52);
    }

    .sm-silver-strip {
      width: 14px;
      flex-shrink: 0;
      background: linear-gradient(180deg, #E5DEC9 0%, #C8C1AE 55%, #A39D8D 100%);
      border-right: 1px solid #6E6A60;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      gap: 2px;
    }
    .sm-led {
      width: 5px;
      height: 5px;
      border-radius: 50%;
      background: #4E241C;
      border: 1px solid #3C3A35;
    }
    #sm-deck.is-playing .sm-led {
      background: #FF4F2B;
      box-shadow: 0 0 5px rgba(255, 84, 43, 0.9);
    }
    .sm-model-dot {
      font-size: 5px;
      font-weight: 800;
      color: #1D2A3A;
      letter-spacing: -0.2px;
      line-height: 1;
    }

    .sm-deck-body {
      flex: 1;
      min-width: 0;
      padding: 2px 5px 3px;
      display: flex;
      align-items: center;
      gap: 4px;
      position: relative;
    }
    .sm-sp-logo {
      flex-shrink: 0;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      color: #8FA3B8;
      transition: color 0.25s ease, filter 0.25s ease;
    }
    #sm-deck.is-connected .sm-sp-logo {
      color: #1DB954;
    }
    #sm-deck.is-playing .sm-sp-logo {
      color: #22E065;
      filter: drop-shadow(0 0 4px rgba(29, 185, 84, 0.72));
    }
    #sm-track-text {
      font-size: 9.5px;
      font-weight: 600;
      color: #EAE4D7;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
      line-height: 1.25;
    }
    .sm-prog-track {
      position: absolute;
      left: 0;
      right: 0;
      bottom: 0;
      height: 2px;
      background: rgba(255, 255, 255, 0.08);
    }
    #sm-prog-fill {
      height: 100%;
      width: 0%;
      background: linear-gradient(90deg, #1DB954, #4ADE80);
      transition: width 0.4s linear;
    }

    /* 單手快捷列（點擊頭像展開） */
    #sm-actions {
      margin-top: 5px;
      display: none;
      flex-wrap: wrap;
      justify-content: center;
      gap: 4px;
      max-width: 142px;
      padding: 4px;
      border-radius: 8px;
      background: rgba(15, 24, 36, 0.94);
      border: 1px solid #4A5B6E;
      box-shadow: 0 8px 20px rgba(0, 0, 0, 0.56);
    }
    #sm-actions.is-open { display: flex; }

    .sm-act-btn {
      touch-action: manipulation;
      width: 30px;
      height: 26px;
      border-radius: 5px;
      border: 1px solid rgba(212, 204, 182, 0.24);
      background: #1B2C40;
      color: #EAE4D7;
      font-size: 11px;
      font-weight: 700;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      cursor: pointer;
      padding: 0;
      line-height: 1;
    }
    .sm-act-btn.is-on {
      background: rgba(29, 185, 84, 0.24);
      border-color: #2EB864;
      color: #86EFAC;
    }
    .sm-act-btn.is-dmg {
      background: rgba(196, 62, 78, 0.28);
      border-color: #D45668;
      color: #FDBBC4;
    }
    .sm-act-btn.is-warn {
      background: rgba(224, 145, 50, 0.25);
      border-color: #E89D42;
      color: #FDE68A;
    }

    /* 茶杯收合徽章 */
    #sm-teacup {
      display: none;
      width: 38px;
      height: 38px;
      border-radius: 10px;
      background: linear-gradient(160deg, #1E3349, #101C2A);
      border: 1.5px solid #C8C1AE;
      box-shadow: 0 5px 14px rgba(0, 0, 0, 0.55);
      align-items: center;
      justify-content: center;
      font-size: 18px;
      cursor: pointer;
      position: relative;
    }
    #sm-teacup.is-warn {
      border-color: #E89D42;
      box-shadow: 0 0 10px rgba(235, 148, 52, 0.6);
    }
    #sm-dock.is-collapsed #sm-sprite-wrap,
    #sm-dock.is-collapsed #sm-deck,
    #sm-dock.is-collapsed #sm-actions {
      display: none !important;
    }
    #sm-dock.is-collapsed #sm-teacup {
      display: flex;
    }

    /* 底部緊湊彈窗抽屜（歌詞 / 5H整備 / 設定） */
    #sm-sheet-backdrop {
      position: fixed;
      inset: 0;
      z-index: 2147483010;
      background: rgba(6, 10, 16, 0.56);
      display: none;
      align-items: flex-end;
      justify-content: center;
      padding: 10px;
    }
    #sm-sheet-backdrop.is-open { display: flex; }

    #sm-sheet {
      width: min(100%, 420px);
      max-height: 76dvh;
      overflow-y: auto;
      -webkit-overflow-scrolling: touch;
      touch-action: pan-y;
      border-radius: 14px;
      background: linear-gradient(165deg, #18283B 0%, #101B29 100%);
      border: 1px solid #4A5B6E;
      border-top: 3px solid #D4CCB6;
      color: #EAE4D7;
      padding: 13px 14px 15px;
      box-shadow: 0 -8px 28px rgba(0, 0, 0, 0.65);
      font-family: "Noto Sans TC", "PingFang TC", -apple-system, sans-serif;
      font-size: 12.5px;
    }
    .sm-sh-head {
      display: flex;
      align-items: center;
      justify-content: space-between;
      margin-bottom: 10px;
      padding-bottom: 8px;
      border-bottom: 1px solid rgba(212, 204, 182, 0.16);
    }
    .sm-sh-title {
      font-size: 13.5px;
      font-weight: 700;
      color: #FFF8EB;
    }
    .sm-sh-close {
      border: 1px solid #4A5B6E;
      background: #1F3248;
      color: #EAE4D7;
      border-radius: 6px;
      padding: 3px 9px;
      font-size: 11px;
      cursor: pointer;
    }
    .sm-card {
      background: rgba(11, 18, 28, 0.65);
      border: 1px solid #2B3F56;
      border-radius: 9px;
      padding: 9px 10px;
      margin-bottom: 9px;
    }
    .sm-row {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
      margin: 6px 0;
    }
    .sm-btn {
      border: 1px solid #4A5B6E;
      background: #20344A;
      color: #F2ECE0;
      border-radius: 7px;
      padding: 7px 10px;
      font-size: 12px;
      font-weight: 600;
      cursor: pointer;
    }
    .sm-btn-sp {
      background: #176937;
      border-color: #29A85B;
      color: #ECFDF5;
    }
    .sm-btn-accent {
      background: #8B2B39;
      border-color: #C44658;
      color: #FFF1F2;
    }
    .sm-btn-grid {
      display: grid;
      grid-template-columns: repeat(3, 1fr);
      gap: 6px;
      margin-top: 8px;
    }
    .sm-input {
      width: 100%;
      box-sizing: border-box;
      background: #0D1622;
      border: 1px solid #3B5068;
      border-radius: 6px;
      color: #F4EFE4;
      padding: 7px 9px;
      font-size: 12px;
      font-family: ui-monospace, Menlo, monospace;
      margin-top: 4px;
    }
    .sm-muted { color: #9FB2C6; font-size: 11px; line-height: 1.45; }
    .sm-lyric-box {
      background: #0C1520;
      border: 1px solid #2A3D54;
      border-radius: 7px;
      padding: 8px 9px;
      margin-top: 6px;
      color: #F5EEDB;
      font-size: 12px;
      line-height: 1.55;
      white-space: pre-wrap;
    }
    .sm-quota-big {
      font-family: ui-monospace, Menlo, monospace;
      font-size: 26px;
      font-weight: 800;
      color: #F4EAD6;
      letter-spacing: 1px;
    }
    .sm-quota-big.is-warn { color: #FBBF24; }

    #sm-toast {
      position: fixed;
      left: 50%;
      top: 16px;
      transform: translateX(-50%);
      z-index: 2147483020;
      background: rgba(14, 22, 34, 0.96);
      border: 1px solid #C8C1AE;
      color: #F5EFE2;
      padding: 6px 12px;
      border-radius: 999px;
      font-size: 11.5px;
      font-weight: 600;
      box-shadow: 0 6px 18px rgba(0, 0, 0, 0.55);
      pointer-events: none;
      opacity: 0;
      transition: opacity 0.2s ease;
      max-width: 88vw;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }
    #sm-toast.is-show { opacity: 1; }
  `);

  // =========================================================
  // 9. 建立單手防擋 UI DOM 與手勢控制
  // =========================================================
  let dockEl, spriteWrapEl, spriteEl, exprPillEl, deckEl, trackTextEl, progFillEl, actionsEl, teacupEl;
  let btnB, btnL, btnPurify, btnDmg, btnQuota, btnCfg, btnCup;
  let sheetBackdropEl, sheetEl, toastEl;

  function showToast(msg) {
    if (!toastEl) return;
    toastEl.textContent = msg;
    toastEl.classList.add('is-show');
    clearTimeout(showToast._t);
    showToast._t = setTimeout(() => toastEl.classList.remove('is-show'), 2400);
  }

  function applySpriteVisual(animate = false) {
    if (!spriteEl) return;
    const ship = getActiveShip();
    const rawSz = Number(cfg.spriteSize || 72);
    const sz = [48, 72, 96].includes(rawSz) ? rawSz : 72;
    const meta = EXPR_LIST.find((e) => e.key === runtime.expr) || EXPR_LIST[0];
    const row = cfg.damaged ? 1 : 0;
    const uri = getShipSpriteUri(ship);
    const labelZh = getExprDisplayLabel(ship, meta.key);
    const isLively = meta.key === 'signature' ? Boolean(ship && ship.signatureLively) : meta.lively;

    spriteEl.style.width = `${sz}px`;
    spriteEl.style.height = `${sz}px`;
    spriteEl.style.backgroundImage = `url("${uri}")`;
    spriteEl.style.backgroundSize = `${sz * 8}px ${sz * 2}px`;
    spriteEl.style.backgroundPosition = `${-meta.col * sz}px ${-row * sz}px`;

    if (exprPillEl) {
      exprPillEl.textContent = cfg.damaged ? `${labelZh}·破` : labelZh;
      exprPillEl.classList.toggle('is-damaged', !!cfg.damaged);
    }
    if (btnDmg) btnDmg.classList.toggle('is-dmg', !!cfg.damaged);

    if (animate) {
      spriteEl.classList.remove('sm-fade', 'sm-bounce');
      void spriteEl.offsetWidth;
      spriteEl.classList.add(isLively ? 'sm-bounce' : 'sm-fade');
    }
  }

  function setExpression(exprKey, animate = true) {
    if (!EXPR_LIST.some((e) => e.key === exprKey)) exprKey = 'neutral';
    runtime.expr = exprKey;
    applySpriteVisual(animate);
  }

  function updateDockPosition() {
    if (!dockEl) return;
    const vv = window.visualViewport;
    const vh = vv ? vv.height : window.innerHeight;
    const topOff = vv ? vv.offsetTop : 0;
    const dockH = dockEl.offsetHeight || 105;

    let y = Number(cfg.posY || 110);
    if (runtime.keyboardOpen) {
      // 虛擬鍵盤彈出時自動上推至上方安全區，絕不擋輸入欄
      y = Math.min(y, Math.max(52, vh - dockH - 86));
      dockEl.classList.add('is-kbd-dodge');
    } else {
      y = Math.max(48, Math.min(vh - dockH - 18, y));
      dockEl.classList.remove('is-kbd-dodge');
    }

    dockEl.style.top = `${Math.round(topOff + y)}px`;
    if (cfg.side === 'left') {
      dockEl.style.left = '8px';
      dockEl.style.right = 'auto';
    } else {
      dockEl.style.right = '8px';
      dockEl.style.left = 'auto';
    }
  }

  function updateCassetteUI() {
    if (!deckEl) return;
    const np = runtime.nowPlaying;
    const connected = Boolean(spTokens && spTokens.accessToken);
    const playing = Boolean(np && np.isPlaying);
    const qSt = getQuotaStatus();

    deckEl.classList.toggle('is-connected', connected);
    deckEl.classList.toggle('is-playing', playing);
    deckEl.classList.toggle('is-listening', cfg.listenAlong && playing);
    deckEl.classList.toggle('is-quota-warn', qSt.warn);
    if (btnB) btnB.classList.toggle('is-on', !!cfg.listenAlong);

    if (np && np.name) {
      trackTextEl.textContent = playing ? np.name : `❚❚ ${np.name}`;
      const pct = np.durationMs > 0 ? Math.min(100, (getEstimatedProgressMs(np) / np.durationMs) * 100) : 0;
      progFillEl.style.width = `${pct.toFixed(1)}%`;
    } else if (connected) {
      trackTextEl.textContent = '待機中';
      progFillEl.style.width = '0%';
    } else {
      trackTextEl.textContent = '連接';
      progFillEl.style.width = '0%';
    }
  }

  function updateQuotaUI() {
    const qSt = getQuotaStatus();
    if (deckEl) deckEl.classList.toggle('is-quota-warn', qSt.warn);
    if (teacupEl) teacupEl.classList.toggle('is-warn', qSt.warn);
    if (btnQuota) {
      btnQuota.classList.toggle('is-warn', qSt.warn);
      btnQuota.title = `5H倒數：${qSt.text}`;
    }
  }

  function openSheet(mode) {
    runtime.activeSheet = mode;
    runtime.sheetOpenedAt = Date.now();
    runtime.actionsOpen = false;
    actionsEl.classList.remove('is-open');
    renderSheetContent();
    sheetBackdropEl.classList.add('is-open');
  }

  function closeSheet() {
    runtime.activeSheet = null;
    sheetBackdropEl.classList.remove('is-open');
  }

  function createSpotifyLogoSvg(size = 14, color = 'currentColor') {
    const NS = 'http://www.w3.org/2000/svg';
    const svg = document.createElementNS(NS, 'svg');
    svg.setAttribute('viewBox', '0 0 24 24');
    svg.setAttribute('width', String(size));
    svg.setAttribute('height', String(size));
    svg.setAttribute('aria-hidden', 'true');
    svg.style.display = 'block';
    const path = document.createElementNS(NS, 'path');
    path.setAttribute('fill', color);
    path.setAttribute(
      'd',
      'M12 2C6.477 2 2 6.477 2 12s4.477 10 10 10 10-4.477 10-10S17.523 2 12 2zm4.586 14.424a.623.623 0 0 1-.857.207c-2.348-1.435-5.304-1.76-8.785-.964a.623.623 0 1 1-.277-1.215c3.809-.87 7.076-.496 9.713 1.115a.623.623 0 0 1 .206.857zm1.224-2.722a.78.78 0 0 1-1.072.257c-2.687-1.652-6.785-2.131-9.965-1.166a.78.78 0 0 1-.452-1.493c3.632-1.102 8.147-.568 11.233 1.33a.78.78 0 0 1 .256 1.072zm.105-2.835C14.692 8.95 9.375 8.775 6.297 9.71a.936.936 0 1 1-.543-1.792c3.532-1.072 9.404-.865 13.115 1.338a.936.936 0 0 1-.954 1.611z'
    );
    svg.appendChild(path);
    return svg;
  }

  function el(tag, attrs, ...children) {
    const node = document.createElement(tag);
    if (attrs) {
      for (const [k, v] of Object.entries(attrs)) {
        if (v === undefined || v === null || v === false) continue;
        if (k === 'className') node.className = v;
        else if (k === 'style') node.style.cssText = v;
        else if (k === 'text') node.textContent = String(v);
        else if (k === 'checked') node.checked = Boolean(v);
        else if (k === 'value') node.value = String(v);
        else if (k.startsWith('on') && typeof v === 'function') node.addEventListener(k.slice(2).toLowerCase(), v);
        else node.setAttribute(k, v === true ? '' : String(v));
      }
    }
    for (const ch of children) {
      if (ch === undefined || ch === null || ch === false) continue;
      node.appendChild(typeof ch === 'string' ? document.createTextNode(ch) : ch);
    }
    return node;
  }

  function clearNode(node) {
    while (node && node.firstChild) node.removeChild(node.firstChild);
  }

  function renderSheetContent() {
    if (!sheetEl || !runtime.activeSheet) return;
    const mode = runtime.activeSheet;
    clearNode(sheetEl);

    const makeHead = (titleTxt) => el('div', { className: 'sm-sh-head' },
      el('span', { className: 'sm-sh-title', text: titleTxt }),
      el('button', { type: 'button', className: 'sm-sh-close', text: '收起', onClick: closeSheet })
    );

    if (mode === 'lyrics') {
      const np = runtime.nowPlaying;
      const connected = Boolean(spTokens && spTokens.accessToken);
      const snippet = np ? getCurrentLyricSnippet(np, runtime.currentLyrics, 4) : '';
      const hasSynced = Boolean(runtime.currentLyrics && runtime.currentLyrics.syncedLines.length);

      const card = el('div', { className: 'sm-card' },
        el('div', {
          style: 'font-weight:700;font-size:13.5px;color:#FFF8EB;',
          text: np ? np.name : '目前未偵測到播放曲目'
        }),
        el('div', {
          className: 'sm-muted',
          style: 'margin-top:2px;',
          text: np ? (np.artists || np.album || '') : (connected ? '請在手機 Spotify App 開始播放音樂' : '尚未連結 Spotify，請點下方前往設定')
        }),
        runtime.lastPollErr
          ? el('div', { style: 'color:#FCA5A5;font-size:11px;margin-top:5px;', text: runtime.lastPollErr })
          : null,
        el('div', {
          className: 'sm-lyric-box',
          text: snippet || (hasSynced ? '（前奏中，進入主唱段後自動對齊）' : '尚未取得同步歌詞或待機中')
        })
      );

      const grid = el('div', { className: 'sm-btn-grid' },
        el('button', {
          type: 'button', className: 'sm-btn sm-btn-sp', text: '↻ 立即抓歌',
          onClick: () => { showToast('重新向 Spotify 抓歌中…'); pollSpotifyNow(true); }
        }),
        el('button', {
          type: 'button', className: 'sm-btn', text: '帶入 BGM',
          onClick: () => {
            const t = buildBgmTag(false);
            if (!t) { showToast('目前沒有播放中的歌曲'); return; }
            appendTextToGeminiEditor(t, false);
            closeSheet();
            showToast('已帶入 [BGM] 標記');
          }
        }),
        el('button', {
          type: 'button', className: 'sm-btn sm-btn-accent', text: 'L 深聊歌詞',
          onClick: () => {
            const t = buildBgmTag(true);
            if (!t) { showToast('目前沒有播放中的歌曲'); return; }
            appendTextToGeminiEditor(t, false);
            closeSheet();
            showToast('已帶入 [BGM_LYRICS] 深聊指令');
          }
        })
      );

      const foot = el('div', { className: 'sm-row', style: 'margin-top:10px;' },
        el('span', { className: 'sm-muted', text: `自動夾帶：${cfg.listenAlong ? '開啟中' : '已暫停'}` }),
        el('button', { type: 'button', className: 'sm-btn', text: '⚙ Spotify 設定', onClick: () => openSheet('settings') })
      );

      sheetEl.append(makeHead('TPS-L2 × Spotify 陪聽面板'), card, grid, foot);
    } else if (mode === 'quota') {
      const q = getQuotaStatus();
      const card = el('div', { className: 'sm-card', style: 'text-align:center;' },
        el('div', { className: 'sm-muted', text: '本輪 Gemini Pro 5 小時週期剩餘' }),
        el('div', { className: `sm-quota-big ${q.warn ? 'is-warn' : ''}`, text: q.text }),
        el('div', {
          className: 'sm-muted', style: 'margin-top:3px;',
          text: q.warn ? '剩餘不足 30 分鐘，可趁刷新前消化餘額整備' : '自每輪首次送出訊息起算，歸零後自動重置'
        }),
        el('div', { className: 'sm-row', style: 'justify-content:center;margin-top:8px;' },
          el('button', { type: 'button', className: 'sm-btn', text: '從現在起算 5H', onClick: () => resetQuotaTimer(true) }),
          el('button', { type: 'button', className: 'sm-btn', text: '歸零', onClick: () => resetQuotaTimer(false) })
        )
      );

      const mkCmdBtn = (label, cmd, cls) => el('button', {
        type: 'button', className: `sm-btn ${cls || ''}`, text: label,
        onClick: () => {
          appendTextToGeminiEditor(cmd, false);
          closeSheet();
          showToast(`已帶入「${cmd}」`);
        }
      });

      const grid = el('div', { className: 'sm-btn-grid' },
        mkCmdBtn('標準整備', '啟動餘額整備', 'sm-btn-sp'),
        mkCmdBtn('輕量整備', '啟動輕量整備', ''),
        mkCmdBtn('重度整備', '啟動重度整備', 'sm-btn-accent')
      );

      sheetEl.append(
        makeHead('⏱ 5 小時流量倒數與快捷整備'),
        card,
        el('div', { className: 'sm-muted', style: 'margin-bottom:4px;', text: '一鍵帶入整備口令至輸入框：' }),
        grid
      );
    } else if (mode === 'settings') {
      const connected = Boolean(spTokens && spTokens.accessToken);
      const cidInp = el('input', {
        className: 'sm-input',
        placeholder: '貼上既有 Spotify Client ID',
        value: cfg.clientId || '',
        onInput: (e) => { cfg.clientId = e.target.value.trim(); saveCfg(); }
      });

      const spCard = el('div', { className: 'sm-card' },
        el('div', { style: 'font-weight:700;margin-bottom:4px;', text: 'Spotify Web API（PKCE 免伺服器連線）' }),
        el('div', { className: 'sm-muted' },
          '請在 Spotify Developer Dashboard 的 Redirect URIs 補上一條：',
          el('br'),
          el('code', { style: 'color:#86EFAC;user-select:all;', text: SPOTIFY_REDIRECT_URI })
        ),
        cidInp,
        el('div', { className: 'sm-row', style: 'margin-top:8px;' },
          el('button', {
            type: 'button', className: 'sm-btn sm-btn-sp',
            style: 'display:inline-flex;align-items:center;gap:6px;',
            onClick: () => { cfg.clientId = cidInp.value.trim(); saveCfg(); startSpotifyLogin(); }
          }, createSpotifyLogoSvg(15, '#ECFDF5'), el('span', { text: connected ? '重新授權' : '連接 Spotify' })),
          connected
            ? el('button', {
                type: 'button', className: 'sm-btn', text: '登出',
                onClick: () => {
                  spTokens = null; runtime.nowPlaying = null;
                  GM_deleteValue(STORE_KEYS.TOKENS);
                  updateCassetteUI(); renderSheetContent();
                  showToast('已中斷 Spotify 連線');
                }
              })
            : el('span', { className: 'sm-muted', text: '支援原生 Spotify App' })
        )
      );

      const activeShip = getActiveShip();
      const allShips = getAllShips();
      const curSz = [48, 72, 96].includes(Number(cfg.spriteSize)) ? Number(cfg.spriteSize) : 72;

      const szBtns = el('div', { style: 'display:flex;gap:4px;' },
        ...[48, 72, 96].map((s) => el('button', {
          type: 'button',
          className: `sm-btn ${curSz === s ? 'sm-btn-sp' : ''}`,
          style: 'padding:4px 8px;',
          text: `${s}px`,
          onClick: () => { cfg.spriteSize = s; saveCfg(); applySpriteVisual(false); renderSheetContent(); }
        }))
      );

      const mkChkRow = (labelTxt, checked, onChange) => el('label', { className: 'sm-row' },
        el('span', { text: labelTxt }),
        el('input', { type: 'checkbox', checked, onChange })
      );

      const fileInp = el('input', {
        type: 'file', accept: 'image/png,image/webp', style: 'display:none;',
        onChange: () => {
          const f = fileInp.files && fileInp.files[0];
          if (!f) return;
          const r = new FileReader();
          r.onload = () => {
            const dataUri = String(r.result || '');
            shipSpriteOverrides[activeShip.id] = dataUri;
            saveJson(STORE_KEYS.SHIP_SPRITES, shipSpriteOverrides);
            if (activeShip.id === 'shinshuumaru') {
              customSpriteUri = dataUri;
              GM_setValue(STORE_KEYS.CUSTOM_SPRITE, dataUri);
            }
            applySpriteVisual(true);
            renderSheetContent();
            showToast(`已更新「${activeShip.name}」8×2 精靈圖集`);
          };
          r.readAsDataURL(f);
        }
      });

      const hasOverride = Boolean(shipSpriteOverrides[activeShip.id] || (activeShip.id === 'shinshuumaru' && customSpriteUri));

      const shipPills = el('div', { style: 'display:flex;flex-wrap:wrap;gap:5px;margin:6px 0;' },
        ...allShips.map((s) => el('button', {
          type: 'button',
          className: `sm-btn ${s.id === activeShip.id ? 'sm-btn-sp' : ''}`,
          style: 'padding:4px 9px;font-size:11.5px;',
          text: s.name,
          onClick: () => {
            cfg.activeShipId = s.id;
            saveCfg();
            applySpriteVisual(true);
            renderSheetContent();
            showToast(`目前檢視秘書艦：${s.name}`);
          }
        }))
      );

      let pendingNewSpriteUri = '';
      const newNameInp = el('input', { className: 'sm-input', placeholder: '艦名（須與回覆標頭一致，如：大淀）' });
      const newSigInp = el('input', { className: 'sm-input', placeholder: '第 8 槽特色表情（如：得意／微醺）', value: '特色' });
      const newUrlInp = el('input', { className: 'sm-input', placeholder: '貼 192×48 PNG 網址，或按下方選圖檔' });
      const newFileInp = el('input', {
        type: 'file', accept: 'image/png,image/webp', style: 'display:none;',
        onChange: () => {
          const f = newFileInp.files && newFileInp.files[0];
          if (!f) return;
          const r = new FileReader();
          r.onload = () => {
            pendingNewSpriteUri = String(r.result || '');
            newUrlInp.value = `[已選本機圖檔：${f.name}]`;
            showToast(`已讀取 ${f.name}`);
          };
          r.readAsDataURL(f);
        }
      });

      const fleetCard = el('div', { className: 'sm-card' },
        el('div', { style: 'font-weight:700;margin-bottom:4px;', text: '艦隊秘書艦與點陣圖集（免動 Spotify 連線）' }),
        el('div', { className: 'sm-muted', text: '統一規格：192×48 去背 PNG（24×24 × 8表情 × 原版/中破）。回覆句首【艦名｜…】會自動切換對應頭像。' }),
        shipPills,
        el('div', { className: 'sm-row', style: 'margin-top:6px;flex-wrap:wrap;' },
          el('button', {
            type: 'button', className: 'sm-btn', text: '測試循環 8 表情',
            onClick: () => {
              const curIdx = EXPR_LIST.findIndex((x) => x.key === runtime.expr);
              const nxt = EXPR_LIST[(curIdx + 1) % EXPR_LIST.length];
              setExpression(nxt.key, true);
              const lbl = getExprDisplayLabel(activeShip, nxt.key);
              showToast(`${activeShip.name}：${lbl}（${cfg.damaged ? '中破' : '原版'}）`);
            }
          }),
          el('button', { type: 'button', className: 'sm-btn sm-btn-sp', text: '換目前艦 8×2 圖集', onClick: () => fileInp.click() }),
          hasOverride
            ? el('button', {
                type: 'button', className: 'sm-btn', text: '還原預設圖',
                onClick: () => {
                  delete shipSpriteOverrides[activeShip.id];
                  saveJson(STORE_KEYS.SHIP_SPRITES, shipSpriteOverrides);
                  if (activeShip.id === 'shinshuumaru') {
                    customSpriteUri = '';
                    GM_deleteValue(STORE_KEYS.CUSTOM_SPRITE);
                  }
                  applySpriteVisual(true);
                  renderSheetContent();
                  showToast(`已還原「${activeShip.name}」內建點陣圖集`);
                }
              })
            : null,
          !activeShip.builtin
            ? el('button', {
                type: 'button', className: 'sm-btn sm-btn-accent', text: '刪除此艦',
                onClick: () => {
                  customShips = customShips.filter((x) => x.id !== activeShip.id);
                  delete shipSpriteOverrides[activeShip.id];
                  saveJson(STORE_KEYS.CUSTOM_SHIPS, customShips);
                  saveJson(STORE_KEYS.SHIP_SPRITES, shipSpriteOverrides);
                  cfg.activeShipId = 'shinshuumaru';
                  saveCfg();
                  applySpriteVisual(true);
                  renderSheetContent();
                  showToast(`已移除「${activeShip.name}」`);
                }
              })
            : null
        ),
        fileInp,
        el('div', { style: 'margin-top:10px;padding-top:8px;border-top:1px dashed rgba(212,204,182,0.2);' },
          el('div', { style: 'font-weight:700;font-size:12px;margin-bottom:4px;', text: '＋ 擴增其他秘書艦（免改程式碼）' }),
          newNameInp,
          newSigInp,
          newUrlInp,
          el('div', { className: 'sm-row', style: 'margin-top:6px;' },
            el('button', { type: 'button', className: 'sm-btn', text: '選 8×2 PNG 圖檔', onClick: () => newFileInp.click() }),
            el('button', {
              type: 'button', className: 'sm-btn sm-btn-sp', text: '加入艦隊',
              onClick: () => {
                const nm = newNameInp.value.trim();
                const sig = newSigInp.value.trim() || '特色';
                const rawUrl = newUrlInp.value.trim();
                const uri = pendingNewSpriteUri || (/^https?:\/\//i.test(rawUrl) ? rawUrl : '');
                if (!nm) { showToast('請輸入秘書艦艦名'); return; }
                if (!uri) { showToast('請先選擇 8×2 PNG 圖檔或貼上圖集網址'); return; }
                const sid = 'ship_' + Date.now();
                customShips.push({
                  id: sid,
                  name: nm,
                  aliases: [nm],
                  signatureLabel: sig,
                  signatureAliases: [sig, 'signature'],
                  signatureLively: false,
                  spriteUri: uri,
                  builtin: false
                });
                saveJson(STORE_KEYS.CUSTOM_SHIPS, customShips);
                cfg.activeShipId = sid;
                saveCfg();
                applySpriteVisual(true);
                renderSheetContent();
                showToast(`已擴增秘書艦「${nm}」`);
              }
            })
          ),
          newFileInp
        )
      );

      const uiCard = el('div', { className: 'sm-card' },
        el('div', { style: 'font-weight:700;margin-bottom:6px;', text: '顯示與淨化選項（v2.2 通用架構）' }),
        el('div', { className: 'sm-row' }, el('span', { text: '頭像尺寸（24px 整數倍）' }), szBtns),
        mkChkRow('隱藏已註冊秘書艦句首標頭（含單換行修正）', cfg.purifyHeader, (e) => { cfg.purifyHeader = e.target.checked; saveCfg(); syncPurifyClasses(); }),
        mkChkRow('隱藏我方訊息 [BGM：…] 標記', cfg.purifyBgm, (e) => { cfg.purifyBgm = e.target.checked; saveCfg(); syncPurifyClasses(); }),
        mkChkRow('陪聽自動帶入此刻同步歌詞', cfg.includeLyric, (e) => { cfg.includeLyric = e.target.checked; saveCfg(); })
      );

      sheetEl.append(makeHead('⚙ 鎮守府行動伴侶設定'), spCard, fleetCard, uiCard);
    }
  }

  function mountUI() {
    if (document.getElementById('sm-dock')) return;

    dockEl = document.createElement('div');
    dockEl.id = 'sm-dock';
    if (cfg.collapsed) dockEl.classList.add('is-collapsed');

    // 1. 點陣頭像區
    spriteWrapEl = document.createElement('div');
    spriteWrapEl.id = 'sm-sprite-wrap';
    spriteEl = document.createElement('div');
    spriteEl.id = 'sm-sprite';
    exprPillEl = document.createElement('span');
    exprPillEl.id = 'sm-expr-pill';
    spriteWrapEl.append(spriteEl, exprPillEl);

    // 2. TPS-L2 迷你卡帶座
    deckEl = document.createElement('div');
    deckEl.id = 'sm-deck';
    const silver = el('div', { className: 'sm-silver-strip' },
      el('div', { className: 'sm-led' }),
      el('div', { className: 'sm-model-dot', text: 'L2' })
    );
    const deckBody = document.createElement('div');
    deckBody.className = 'sm-deck-body';
    const spLogoWrap = el('span', { className: 'sm-sp-logo', title: 'Spotify 連線與陪聽' }, createSpotifyLogoSvg(14, 'currentColor'));
    trackTextEl = document.createElement('div');
    trackTextEl.id = 'sm-track-text';
    trackTextEl.textContent = '連接';
    const progTrack = document.createElement('div');
    progTrack.className = 'sm-prog-track';
    progFillEl = document.createElement('div');
    progFillEl.id = 'sm-prog-fill';
    progTrack.appendChild(progFillEl);
    deckBody.append(spLogoWrap, trackTextEl, progTrack);
    deckEl.append(silver, deckBody);

    // 3. 單手快捷列
    actionsEl = document.createElement('div');
    actionsEl.id = 'sm-actions';

    const mkBtn = (txt, title, fn) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'sm-act-btn';
      b.textContent = txt;
      b.title = title;
      b.addEventListener('click', (e) => { e.stopPropagation(); fn(); });
      return b;
    };

    btnB = mkBtn('B', '切換陪聽自動帶入', () => {
      cfg.listenAlong = !cfg.listenAlong;
      saveCfg();
      updateCassetteUI();
      showToast(cfg.listenAlong ? 'Spotify 陪聽自動夾帶：開' : 'Spotify 陪聽自動夾帶：關');
    });
    btnL = mkBtn('L', '帶入此刻歌詞深聊', () => {
      const t = buildBgmTag(true);
      if (!t) {
        openSheet('lyrics');
        return;
      }
      appendTextToGeminiEditor(t, false);
      runtime.actionsOpen = false;
      actionsEl.classList.remove('is-open');
      showToast('已帶入 [BGM_LYRICS] 深聊指令');
    });
    btnPurify = mkBtn('淨', '一鍵切換隱藏／顯示標頭與 BGM', () => {
      const nextOn = !(cfg.purifyHeader || cfg.purifyBgm);
      cfg.purifyHeader = nextOn;
      cfg.purifyBgm = nextOn;
      saveCfg();
      syncPurifyClasses();
      scanGeminiMessages();
      showToast(nextOn ? '淨化模式：開（隱藏標頭與 BGM）' : '淨化模式：關（顯示原始標頭）');
    });
    btnDmg = mkBtn('破', '切換原版／中破差分', () => {
      cfg.damaged = !cfg.damaged;
      saveCfg();
      applySpriteVisual(true);
      showToast(cfg.damaged ? '已切換：中破無帽頭像' : '已切換：原版兜帽頭像');
    });
    btnQuota = mkBtn('⏱', '5 小時流量倒數與快捷整備', () => openSheet('quota'));
    btnCfg = mkBtn('⚙', 'Spotify 連線與設定', () => openSheet('settings'));
    btnCup = mkBtn('🍵', '收合成茶杯微章', () => toggleCollapse(true));

    actionsEl.append(btnB, btnL, btnPurify, btnDmg, btnQuota, btnCfg, btnCup);

    // 4. 茶杯收合微章
    teacupEl = document.createElement('div');
    teacupEl.id = 'sm-teacup';
    teacupEl.textContent = '🍵';
    teacupEl.title = '點擊展開神州丸';

    dockEl.append(spriteWrapEl, deckEl, actionsEl, teacupEl);
    document.body.appendChild(dockEl);

    // 5. 彈窗與提示條
    sheetBackdropEl = document.createElement('div');
    sheetBackdropEl.id = 'sm-sheet-backdrop';
    sheetEl = document.createElement('div');
    sheetEl.id = 'sm-sheet';
    sheetBackdropEl.appendChild(sheetEl);
    sheetBackdropEl.addEventListener('click', (e) => {
      if (Date.now() - runtime.sheetOpenedAt < 350) return;
      if (e.target === sheetBackdropEl) closeSheet();
    });
    document.body.appendChild(sheetBackdropEl);

    toastEl = document.createElement('div');
    toastEl.id = 'sm-toast';
    document.body.appendChild(toastEl);

    bindDragAndTapGestures();
    syncPurifyClasses();
    applySpriteVisual(false);
    updateCassetteUI();
    updateQuotaUI();
    updateDockPosition();
  }

  function toggleCollapse(val) {
    cfg.collapsed = typeof val === 'boolean' ? val : !cfg.collapsed;
    saveCfg();
    dockEl.classList.toggle('is-collapsed', cfg.collapsed);
    runtime.actionsOpen = false;
    actionsEl.classList.remove('is-open');
    updateDockPosition();
  }

  function bindDragAndTapGestures() {
    let dragging = false;
    let moved = false;
    let capturedId = null;
    let downZone = ''; // 'deck' | 'sprite' | 'teacup'
    let startX = 0, startY = 0;
    let origLeft = 0, origTop = 0;
    let lastTapTs = 0;
    let tapTimer = null;

    const releaseCap = () => {
      if (capturedId !== null && dockEl.releasePointerCapture) {
        try { dockEl.releasePointerCapture(capturedId); } catch (_) {}
      }
      capturedId = null;
    };

    const onDown = (e) => {
      if (e.target && e.target.closest && e.target.closest('#sm-actions')) return;
      downZone =
        (e.target && e.target.closest && e.target.closest('#sm-deck')) ? 'deck' :
        (e.target && e.target.closest && e.target.closest('#sm-sprite-wrap')) ? 'sprite' :
        (e.target && e.target.closest && e.target.closest('#sm-teacup')) ? 'teacup' : '';
      if (!downZone) return;

      dragging = true;
      moved = false;
      capturedId = null;
      const rect = dockEl.getBoundingClientRect();
      startX = e.clientX;
      startY = e.clientY;
      origLeft = rect.left;
      origTop = rect.top;
    };

    const onMove = (e) => {
      if (!dragging) return;
      const dx = e.clientX - startX;
      const dy = e.clientY - startY;
      if (!moved && Math.hypot(dx, dy) > 8) {
        moved = true;
        dockEl.classList.add('is-dragging');
        if (dockEl.setPointerCapture) {
          try {
            dockEl.setPointerCapture(e.pointerId);
            capturedId = e.pointerId;
          } catch (_) {}
        }
      }
      if (!moved) return;
      const vw = window.innerWidth;
      const vh = window.visualViewport ? window.visualViewport.height : window.innerHeight;
      const w = dockEl.offsetWidth || 88;
      const h = dockEl.offsetHeight || 100;
      const nx = Math.max(4, Math.min(vw - w - 4, origLeft + dx));
      const ny = Math.max(40, Math.min(vh - h - 10, origTop + dy));
      dockEl.style.left = `${Math.round(nx)}px`;
      dockEl.style.right = 'auto';
      dockEl.style.top = `${Math.round(ny)}px`;
    };

    const onEnd = (e) => {
      if (!dragging) return;
      const zone = downZone;
      const wasMoved = moved;
      dragging = false;
      moved = false;
      downZone = '';
      dockEl.classList.remove('is-dragging');
      releaseCap();

      if (wasMoved) {
        const rect = dockEl.getBoundingClientRect();
        const centerX = rect.left + rect.width / 2;
        cfg.side = centerX < window.innerWidth / 2 ? 'left' : 'right';
        const topOff = window.visualViewport ? window.visualViewport.offsetTop : 0;
        cfg.posY = Math.max(48, Math.round(rect.top - topOff));
        saveCfg();
        updateDockPosition();
        return;
      }

      // 系統中斷手勢（pointercancel）不誤觸點擊
      if (e.type === 'pointercancel') return;

      // 防止行動端 pointerup 後補發合成 click 造成抽屜閃關
      if (e.cancelable) e.preventDefault();

      // 輕點判斷（以 pointerdown 當下鎖定的區域為準，不受 pointer capture 影響）
      if (cfg.collapsed || zone === 'teacup') {
        toggleCollapse(false);
        return;
      }
      if (zone === 'deck') {
        if (!spTokens || !spTokens.accessToken) openSheet('settings');
        else openSheet('lyrics');
        return;
      }
      if (zone === 'sprite') {
        const now = Date.now();
        if (now - lastTapTs < 280) {
          clearTimeout(tapTimer);
          lastTapTs = 0;
          toggleCollapse(true);
        } else {
          lastTapTs = now;
          tapTimer = setTimeout(() => {
            runtime.actionsOpen = !runtime.actionsOpen;
            actionsEl.classList.toggle('is-open', runtime.actionsOpen);
          }, 230);
        }
      }
    };

    dockEl.addEventListener('pointerdown', onDown);
    dockEl.addEventListener('pointermove', onMove);
    dockEl.addEventListener('pointerup', onEnd);
    dockEl.addEventListener('pointercancel', onEnd);
  }

  // =========================================================
  // 10. 虛擬鍵盤偵測（visualViewport）與生命週期啟動
  // =========================================================
  function bindViewportAvoidance() {
    const baseH = window.innerHeight;
    const onResize = () => {
      const vv = window.visualViewport;
      if (!vv) return;
      runtime.keyboardOpen = (baseH - vv.height) > 130;
      updateDockPosition();
    };
    if (window.visualViewport) {
      window.visualViewport.addEventListener('resize', onResize);
      window.visualViewport.addEventListener('scroll', onResize);
    }
    window.addEventListener('resize', updateDockPosition);
  }

  function registerMenu() {
    if (typeof GM_registerMenuCommand !== 'function') return;
    GM_registerMenuCommand('⚙ 開啟神州丸行動伴侶設定', () => openSheet('settings'));
    GM_registerMenuCommand('⏱ 5 小時流量倒數與快捷整備', () => openSheet('quota'));
    GM_registerMenuCommand('🍵 切換展開／收合頭像', () => toggleCollapse());
  }

  async function init() {
    if (!document.body) {
      await new Promise((r) => window.addEventListener('DOMContentLoaded', r, { once: true }));
    }
    mountUI();
    bindSendInterceptors();
    bindViewportAvoidance();
    registerMenu();

    await handleSpotifyCallbackIfPresent();
    scanGeminiMessages();
    pollSpotifyNow(true);

    // DOM 觀察器（輕量去抖動 260ms，舊手機零卡頓）
    let scanTimer = null;
    const obs = new MutationObserver(() => {
      if (scanTimer) return;
      scanTimer = setTimeout(() => {
        scanTimer = null;
        scanGeminiMessages();
      }, 260);
    });
    obs.observe(document.body, { childList: true, subtree: true, characterData: true });

    // 每秒推進迷你進度條與每 15 秒刷新倒數顯示
    let tick = 0;
    setInterval(() => {
      if (document.hidden) return;
      tick++;
      if (runtime.nowPlaying && runtime.nowPlaying.isPlaying) {
        updateCassetteUI();
      }
      if (dockEl && !document.body.contains(dockEl)) {
        document.body.appendChild(dockEl);
      }
      if (sheetBackdropEl && !document.body.contains(sheetBackdropEl)) {
        document.body.appendChild(sheetBackdropEl);
      }
      if (toastEl && !document.body.contains(toastEl)) {
        document.body.appendChild(toastEl);
      }
      if (tick % 15 === 0) {
        updateQuotaUI();
        if (runtime.activeSheet === 'quota') renderSheetContent();
      }
    }, 1000);

    document.addEventListener('visibilitychange', () => {
      if (!document.hidden) {
        pollSpotifyNow(true);
        updateQuotaUI();
      } else {
        clearTimeout(runtime.pollTimer);
      }
    });
  }

  init();
})();
