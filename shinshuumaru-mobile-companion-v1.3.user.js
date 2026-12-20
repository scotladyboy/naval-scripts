// ==UserScript==
// @name         神州丸行動伴侶｜Q版點陣頭像 × Spotify陪聽 × 5H整備倒數
// @namespace    https://navalbase.local/shinshuumaru-mobile
// @version      1.3.0
// @description  專為 Android Edge + Tampermonkey 打造：內嵌16種48x48純大頭Q版點陣神州丸（正常兜帽／中破無帽、放大眼睛比例、Trusted Types 純DOM安全相容修正）、單換行標頭淨化、Spotify Web API (PKCE) 原生App即時陪聽與歌詞時間軸、TPS-L2迷你卡帶座、虛擬鍵盤自動避讓，並整合 Gemini Pro 5小時流量倒數與快捷整備鈕。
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
// @run-at       document-idle
// ==/UserScript==

(() => {
  'use strict';

  if (window.__SHINSHUUMARU_MOBILE_LOADED__) return;
  window.__SHINSHUUMARU_MOBILE_LOADED__ = true;

  // =========================================================
  // 1. 常數、內嵌 16 格 48x48 精靈圖集與表情對照表
  // =========================================================
  const BUILTIN_SPRITE_URI = 'data:image/png;base64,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';
  const SPOTIFY_AUTH_URL = 'https://accounts.spotify.com/authorize';
  const SPOTIFY_TOKEN_URL = 'https://accounts.spotify.com/api/token';
  const SPOTIFY_API_BASE = 'https://api.spotify.com/v1';
  const LRCLIB_API_BASE = 'https://lrclib.net/api';
  const SPOTIFY_REDIRECT_URI = 'https://gemini.google.com/app';
  const SPOTIFY_SCOPES = 'user-read-currently-playing user-read-playback-state';

  const QUOTA_WINDOW_MS = 5 * 60 * 60 * 1000; // 5 小時滾動週期
  const QUOTA_WARN_MS = 30 * 60 * 1000;       // 剩餘 <= 30 分鐘微光提示

  const EXPR_LIST = [
    { key: 'neutral',  zh: '平靜', col: 0, lively: false },
    { key: 'smile',    zh: '微笑', col: 1, lively: false },
    { key: 'focus',    zh: '專注', col: 2, lively: false },
    { key: 'concern',  zh: '關切', col: 3, lively: false },
    { key: 'shy',      zh: '害羞', col: 4, lively: true  },
    { key: 'helpless', zh: '無奈', col: 5, lively: true  },
    { key: 'surprise', zh: '驚訝', col: 6, lively: true  },
    { key: 'tipsy',    zh: '微醺', col: 7, lively: false }
  ];

  const EXPR_ALIAS = {
    '平靜': 'neutral', '沉穩': 'neutral', '冷靜': 'neutral', '預設': 'neutral', 'neutral': 'neutral',
    '微笑': 'smile',   '開心': 'smile',   '愉快': 'smile',   '笑': 'smile',     'smile': 'smile',
    '專注': 'focus',   '認真': 'focus',   '思考': 'focus',   '凝神': 'focus',   'focus': 'focus',
    '關切': 'concern', '擔心': 'concern', '心疼': 'concern', '憂心': 'concern', 'concern': 'concern',
    '害羞': 'shy',     '臉紅': 'shy',     '羞澀': 'shy',     '微窘': 'shy',     'shy': 'shy',
    '無奈': 'helpless','苦笑': 'helpless','嘆氣': 'helpless','傻眼': 'helpless','helpless': 'helpless',
    '驚訝': 'surprise','吃驚': 'surprise','意外': 'surprise','震驚': 'surprise','surprise': 'surprise',
    '微醺': 'tipsy',   '醉': 'tipsy',     '小酌': 'tipsy',   '醺': 'tipsy',     'tipsy': 'tipsy', 'signature': 'tipsy'
  };

  // 標頭與 BGM 標記正則
  const HEADER_FULL_RE = /【\s*神州丸\s*[｜|]\s*([^｜|】]+)(?:[｜|][^】]*)?】/;
  const HEADER_LINE_STRIP_RE = /^\s*【\s*神州丸\s*[｜|][^】]+】\s*/;
  const BGM_TAG_GLOBAL_RE = /\s*\[BGM(?:_LYRICS)?：[^\]]+\]/g;

  const STORE_KEYS = {
    CFG: 'sm_cfg_v1',
    TOKENS: 'sm_sp_tokens_v1',
    PKCE: 'sm_sp_pkce_v1',
    LYRICS_CACHE: 'sm_lyrics_cache_v1',
    QUOTA_START: 'sm_quota_start_v1',
    CUSTOM_SPRITE: 'sm_custom_sprite_v1'
  };

  const DEFAULT_CFG = {
    clientId: '',
    listenAlong: true,
    includeLyric: true,
    purifyHeader: true,
    purifyBgm: true,
    damaged: false,
    spriteSize: 72,       // 64 | 72 | 80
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
        ? `[BGM_LYRICS：${base}｜此刻段落：${snippet}｜請神州丸細讀這首歌的歌詞意象與背景]`
        : `[BGM_LYRICS：${base}｜請神州丸細讀這首歌的歌詞意象與創作背景]`;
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

  // 精準支援「獨立段落」與「同段單換行 <br>」之標頭淨化，絕不誤刪正文
  function purifyHeaderInElement(el) {
    if (!el || el.dataset.smPurified === '1') return;
    const fullTxt = el.textContent || '';
    if (!HEADER_FULL_RE.test(fullTxt)) return;

    // 情境 A：整個 <p> 只有標頭（雙換行分段）
    const strippedWhole = fullTxt.replace(HEADER_LINE_STRIP_RE, '').trim();
    if (!strippedWhole) {
      el.classList.add('sm-hidden-header');
      el.dataset.smPurified = '1';
      return;
    }

    // 情境 B：同一個 <p> 內為【神州丸｜…】<br>正文…（單換行）
    // 走訪子文字節點，僅移除標頭字串本身與緊接其後的單個 <br>
    const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
    let node;
    while ((node = walker.nextNode())) {
      if (!node.nodeValue || !node.nodeValue.trim()) continue;
      if (HEADER_FULL_RE.test(node.nodeValue)) {
        const nextVal = node.nodeValue.replace(HEADER_LINE_STRIP_RE, '');
        if (nextVal !== node.nodeValue) {
          node.nodeValue = nextVal;
          // 若緊鄰下一個兄妹節點是 <br>，一併隱藏避免開頭留空行
          let sib = node.nextSibling;
          while (sib && sib.nodeType === Node.TEXT_NODE && !sib.nodeValue.trim()) {
            sib = sib.nextSibling;
          }
          if (sib && sib.nodeName === 'BR') {
            sib.remove();
          }
          el.dataset.smPurified = '1';
        }
      }
      break;
    }
  }

  function purifyBgmInUserNodes() {
    if (!cfg.purifyBgm) return;
    const userBlocks = document.querySelectorAll('user-query, .user-query-container, .query-text, [data-test-id="user-query"]');
    userBlocks.forEach((blk) => {
      if (!blk.textContent || !blk.textContent.includes('[BGM')) return;
      const walker = document.createTreeWalker(blk, NodeFilter.SHOW_TEXT);
      let n;
      while ((n = walker.nextNode())) {
        if (n.nodeValue && /\[BGM(?:_LYRICS)?：[^\]]+\]/.test(n.nodeValue)) {
          n.nodeValue = n.nodeValue.replace(BGM_TAG_GLOBAL_RE, '');
        }
      }
    });
  }

  function scanGeminiMessages() {
    const respNodes = document.querySelectorAll('model-response, message-content, .model-response-text');
    let latestExpr = null;
    let latestSig = '';

    respNodes.forEach((resp) => {
      const txt = resp.textContent || '';
      const m = txt.match(HEADER_FULL_RE);
      if (m) {
        const rawTag = (m[1] || '').trim();
        const mapped = EXPR_ALIAS[rawTag] || Object.entries(EXPR_ALIAS).find(([k]) => rawTag.includes(k))?.[1] || null;
        if (mapped) {
          latestExpr = mapped;
          latestSig = m[0];
        }
        if (cfg.purifyHeader) {
          const paras = resp.querySelectorAll('p, div.markdown > div');
          let didPurify = false;
          for (const p of paras) {
            if (HEADER_FULL_RE.test(p.textContent || '')) {
              purifyHeaderInElement(p);
              didPurify = true;
              break;
            }
          }
          if (!didPurify) purifyHeaderInElement(resp);
        }
      }
    });

    if (latestExpr && (latestExpr !== runtime.expr || latestSig !== runtime.lastHeaderSig)) {
      runtime.lastHeaderSig = latestSig;
      setExpression(latestExpr, true);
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
    .sm-hidden-header { display: none !important; }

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
      margin-top: 1px;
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
      padding: 2px 5px 4px;
      display: flex;
      flex-direction: column;
      justify-content: center;
      position: relative;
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
      max-width: 112px;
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
  let btnB, btnL, btnDmg, btnQuota, btnCfg, btnCup;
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
    const sz = Number(cfg.spriteSize || 72);
    const meta = EXPR_LIST.find((e) => e.key === runtime.expr) || EXPR_LIST[0];
    const row = cfg.damaged ? 1 : 0;
    const uri = customSpriteUri || BUILTIN_SPRITE_URI;

    spriteEl.style.width = `${sz}px`;
    spriteEl.style.height = `${sz}px`;
    spriteEl.style.backgroundImage = `url("${uri}")`;
    spriteEl.style.backgroundSize = `${sz * 8}px ${sz * 2}px`;
    spriteEl.style.backgroundPosition = `${-meta.col * sz}px ${-row * sz}px`;

    if (exprPillEl) {
      exprPillEl.textContent = cfg.damaged ? `${meta.zh}·破` : meta.zh;
      exprPillEl.classList.toggle('is-damaged', !!cfg.damaged);
    }
    if (btnDmg) btnDmg.classList.toggle('is-dmg', !!cfg.damaged);

    if (animate) {
      spriteEl.classList.remove('sm-fade', 'sm-bounce');
      void spriteEl.offsetWidth;
      spriteEl.classList.add(meta.lively ? 'sm-bounce' : 'sm-fade');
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

    deckEl.classList.toggle('is-playing', playing);
    deckEl.classList.toggle('is-listening', cfg.listenAlong && playing);
    deckEl.classList.toggle('is-quota-warn', qSt.warn);
    if (btnB) btnB.classList.toggle('is-on', !!cfg.listenAlong);

    if (np && np.name) {
      trackTextEl.textContent = playing ? np.name : `❚❚ ${np.name}`;
      const pct = np.durationMs > 0 ? Math.min(100, (getEstimatedProgressMs(np) / np.durationMs) * 100) : 0;
      progFillEl.style.width = `${pct.toFixed(1)}%`;
    } else if (connected) {
      trackTextEl.textContent = 'TPS-L2 待機';
      progFillEl.style.width = '0%';
    } else {
      trackTextEl.textContent = '點此連Spotify';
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
            text: connected ? '重新授權 Spotify' : '連接 Spotify',
            onClick: () => { cfg.clientId = cidInp.value.trim(); saveCfg(); startSpotifyLogin(); }
          }),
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

      const szBtns = el('div', { style: 'display:flex;gap:4px;' },
        ...[64, 72, 80].map((s) => el('button', {
          type: 'button',
          className: `sm-btn ${cfg.spriteSize === s ? 'sm-btn-sp' : ''}`,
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
            customSpriteUri = String(r.result || '');
            GM_setValue(STORE_KEYS.CUSTOM_SPRITE, customSpriteUri);
            applySpriteVisual(true);
            renderSheetContent();
            showToast('已套用自訂 8×2 精靈圖集');
          };
          r.readAsDataURL(f);
        }
      });

      const uiCard = el('div', { className: 'sm-card' },
        el('div', { style: 'font-weight:700;margin-bottom:6px;', text: '點陣頭像與顯示選項（v1.3）' }),
        el('div', { className: 'sm-row' }, el('span', { text: '頭像尺寸（像素銳利放大）' }), szBtns),
        mkChkRow('隱藏回覆句首【神州丸｜…】（含單換行修正）', cfg.purifyHeader, (e) => { cfg.purifyHeader = e.target.checked; saveCfg(); }),
        mkChkRow('隱藏我方訊息 [BGM：…] 標記', cfg.purifyBgm, (e) => { cfg.purifyBgm = e.target.checked; saveCfg(); }),
        mkChkRow('陪聽自動帶入此刻同步歌詞', cfg.includeLyric, (e) => { cfg.includeLyric = e.target.checked; saveCfg(); }),
        el('div', { className: 'sm-row', style: 'margin-top:8px;' },
          el('button', {
            type: 'button', className: 'sm-btn', text: '測試循環 8 表情',
            onClick: () => {
              const curIdx = EXPR_LIST.findIndex((x) => x.key === runtime.expr);
              const nxt = EXPR_LIST[(curIdx + 1) % EXPR_LIST.length];
              setExpression(nxt.key, true);
              showToast(`表情預覽：${nxt.zh}（${cfg.damaged ? '中破無帽' : '原版兜帽'}）`);
            }
          }),
          el('button', { type: 'button', className: 'sm-btn', text: '換自訂 8×2 圖集', onClick: () => fileInp.click() }),
          customSpriteUri
            ? el('button', {
                type: 'button', className: 'sm-btn', text: '還原內建',
                onClick: () => {
                  customSpriteUri = '';
                  GM_deleteValue(STORE_KEYS.CUSTOM_SPRITE);
                  applySpriteVisual(true);
                  renderSheetContent();
                  showToast('已還原內建 Q 版點陣圖集');
                }
              })
            : null
        ),
        fileInp
      );

      sheetEl.append(makeHead('⚙ 神州丸行動伴侶設定'), spCard, uiCard);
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
    trackTextEl = document.createElement('div');
    trackTextEl.id = 'sm-track-text';
    trackTextEl.textContent = 'TPS-L2 待機';
    const progTrack = document.createElement('div');
    progTrack.className = 'sm-prog-track';
    progFillEl = document.createElement('div');
    progFillEl.id = 'sm-prog-fill';
    progTrack.appendChild(progFillEl);
    deckBody.append(trackTextEl, progTrack);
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
    btnDmg = mkBtn('破', '切換原版／中破差分', () => {
      cfg.damaged = !cfg.damaged;
      saveCfg();
      applySpriteVisual(true);
      showToast(cfg.damaged ? '已切換：中破無帽頭像' : '已切換：原版兜帽頭像');
    });
    btnQuota = mkBtn('⏱', '5 小時流量倒數與快捷整備', () => openSheet('quota'));
    btnCfg = mkBtn('⚙', 'Spotify 連線與設定', () => openSheet('settings'));
    btnCup = mkBtn('🍵', '收合成茶杯微章', () => toggleCollapse(true));

    actionsEl.append(btnB, btnL, btnDmg, btnQuota, btnCfg, btnCup);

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
