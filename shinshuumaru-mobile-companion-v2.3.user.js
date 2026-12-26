// ==UserScript==
// @name         神州丸行動伴侶｜Q版點陣頭像 × 季節換裝語音 × Spotify陪聽 × 5H整備倒數
// @namespace    https://navalbase.local/shinshuumaru-mobile
// @version      2.3.0
// @description  專為 Android Edge + Tampermonkey 打造：鎮守府多艦通用架構 v2.3：內嵌無嘴部 24×24 去背點陣精靈圖集（原版／聖誕／正月 × 8表情 × 正常/中破）、四大節慶自動換裝與電玩氣泡式開場台詞（預設日文＋翻譯切換鈕＋點擊關閉）、8情緒與4節慶離線語音引擎（100% 相容桌機 voice-lab.html 匯出之 .json 語音包與本機音檔自動歸類）、Spotify Web API (PKCE) 原生App即時陪聽與歌詞時間軸、TPS-L2迷你卡帶座、虛擬鍵盤自動避讓與 Gemini Pro 5小時流量倒數。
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
  // 1. 常數、內嵌 3 套無嘴部 192x48 精靈圖集與節慶定義
  // =========================================================
  const BUILTIN_SPRITE_URI = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAMAAAAAwCAMAAABwkIUsAAADAFBMVEUAAAAlKzr/vMx+fILu6+VSUmC6RGCSLEbWvKirj4B6YlqS3vz86thgQkRWqNz6+PZUPjQ0NkK4mnz0pq7obH7oxrSeIjrQQloAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAACEQS0zAAAAAXRSTlMAQObYZgAAApRJREFUeNrtmI1u2zAMhM1Nri1Vqew4zd7/TUdSP5ZkabUxYAiLCUhQfEdexchG4huG77AAhHOS0pLEfyTp576Kltfm+/6V8nDkBfL426QyISqS+DyrnQdFFmelEKRwEubZK2OuSOFe0KwcGwRwEnRYoMoGERyFSRukJldADi+EpIAc7gXDgkkK/Fv+/hc+LFir8WX32eDPHIgDHOtvWt8u+ET+UfujNbT8Gz4DjBPc8L/e8E3r2SvguQ3rwFGBBr9RccPnqr9z1jp8O1M/AA7sFmxYnDWzHy1y3ii+at6r73FEdnFHDuwPp33iB5HzAYxvWBae2IBafQNyPzIceK++x3mATr27wu/ocy/5ANqwcEcBBzOw+t9IxLeNBti2mvfqexzRpXrirrWfB27nUe6HFOB94kb5aMJgX3N7mj9I2B49f3vaPwxQcBLC3QF8NGs6GhkcLy4Y1Scu0E9cJISLTgYfAP9Wz19PBdpfW2E0KZyOZkXlueJtwtdWbBDC/+dCL5YLieJ7rjKnVba8Nm/tH5/a9haRfKYbXDRPijiud4EUKRy/HypBhwYhfKBfRrmgU4MMPoBuLJDDWUhxRYot5PBvMkDMW96rBgGchZS3fJQNPZ5yobo+5kInfbr+MRc6UU9CkdtkDUUOU/AsF8p5ngsV/KJ/ngt9Ve8bQoyBnywrkcdcqOa9+h6PuVDNYy501id+EDkv8hyOmMzOYy5U8159j8dcqFXvrvCQC+W8yGfAn800QZkL1bxX3+MxF7ri41r7CbFKzn3ewrkNCvS0rKc3BWUu1Ob2NI+5UMffnvaPA+Q8z1uAn5ZR4DRVCA95i7WfWMGBy7T6BiGc8hYV8hYIgYvPs4XwPG+BELiM4cgE8N9959LqaeE6bwAAAABJRU5ErkJggg==';
  const BUILTIN_XMAS_SPRITE_URI = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAMAAAAAwCAMAAABwkIUsAAADAFBMVEUAAAAlKzr/vMzcOEr///+oHDDk3NIuhU0cWDLWvKj/R1f4z1LIiyCrj4B6YlqS3vz86thgQkRWqNz6+PZUPjRuECC4mnz0pq7obH7oxrSeIjoAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAADOv1jZAAAAAXRSTlMAQObYZgAAArZJREFUeNrtmAtv4jAQhDOH8wKcmoYQuP//Q2+9fmCHuE100omtzhIIfbM79eJAw1TVT1iAcG6luCTxX1E6PFfW8t78uX+lHKx5QSBvlBfaru2CIon3vXKDdcdT62eTxVmx53I6H50ghVuh751ihfPJX15SuBM0K3VckMOtoP2CyhtEcBIaPRAdUgVyeCZEBXK4EwYWhqjg3/KPv/BhwRhND/OcDV9zWA681l+0vuzwCfxz6U/WWPNf8alQN7jQX73Qk9a9U+C48euFk4IVfrHFKz57/cfRmJGettRXoIHHKzVcRzP0brTAeaP0WPJSfYkTMtfxlYP9sdknvBEprzC4huuVJx6gJtdA3I2MF16qL3EeoFA/7uE38rnlvIIeWLiRQIMNmNw9kuXzbAeY5yUv1Zc4oV31lo9r+7nTdu75fqwC3idtlI/GD/Y9N5v53QrzveRvNvv7ATJuBf/pgD0aumcKRyOD08WFWj0eDwV9btszgiKFV/hNr7tTRwJfW03tPzVCuD2aaVJdN9HHhK+tyTcI4f9zoXfLhSCIP3OV3i8c6inNYd6br+3/UKsGYnlP31PENaRyUtoj7FeUSK7jC1akcPr/sBC0bxDCK3tnlAo6NsjgFfTKghzOQowrYmwhh/+QAULe8rFoEMBZiHnLZ95Q4jEXWtaHXGijT9E/5EIb6q2Q5TZJQ5bDZDzJhVKe5kIZ3+mf5kLf1bsGH2PQO8tK4CEXWvJSfYmHXGjJQy601Se8ESnP8hyOmIYnD7nQkpfqSzzkQmv14x7uc6GUZ/kM+GwU3+iludCSl+pLPORCe3zGtf34WCXlLm/h3IYE+2tZN+qAPBda52YzD7lQwd9s9g8DpDzNW8C/lkngNFUI93mLMQ+q4MClmVQ9yeFp3gIXOk4uzxbC07wFPnCp/ZEJ4H8AvRP6UpNEL4oAAAAASUVORK5CYII=';
  const BUILTIN_NY_SPRITE_URI = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAMAAAAAwCAMAAABwkIUsAAADAFBMVEUAAAAlKzr/vMzWvKgrc0bySVDIJjb70laKGCarj4AbTS7MkSJ6YlqS3vz86thgQkRWqNz6+PZUPjS4mnz0pq7obH44W5QkPmv6+PToxrTe1sgWKEf4yNAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAgXlOUAAAAAXRSTlMAQObYZgAAAlJJREFUeNrtmIFuozAMhvEooTlYKC2F9K7v/5yzQ8IRiFXQpAlPRWq7fb/tJUuZui/LfsMFIJxTFC5R/GOK8umKW47NU+vP57sWyU+FColIXhSlOo+JOK4pUIU6n0CDHJ6BngU5/DmXoF2DEI6BngX4UhW+QQanIL5KFRpEcBfU/qHdazk1SOCJQDENx+RjULug1qEAfpZ/fmOOC4yhh9HLBo4DcYB1faN1s2NO4JflfPoDk5qfmEMBNPhTG3zCG33eAMZfK44JJHhDxYk5e+e3rTEtPm2pHxuu2HBtcVFjErhbqFtszLl6jiMy13bN3WyAzXPCL2LOM6jHhqtrqHMdPiEhH7cMK87Vc9xtgKlv9/AbzrnFHHdWu+BGAZ3NjHcdbaDrlpyr5ziiXfXE29R67rice7weSsCtkxaa480xfch7xc1mfqegu3Pzzeb5YQNzToG/OwDwZHQ/gCiOby7o7eNhB6xQpar6cgBJPIMS+sL+VRTQ0QzDP5DE6WiGUtmhwi/oaAblG4Twtxd6e6G3F4r+38912reI4fQpFiRzEkYaRPJRVzhhtPIwB+ZL36LOpxISHuawfOlb8K1VVAkPc1i+9i1kXEAOT+gKTEAOTwYa5PDYt3wyHubAPPYtF8bDXBgvdGG80MY57PzghTbUv73Q8bxQ/Z9HXqh+Xc/xyAst6ts9fO6FPP8lXsh5m8m3AOOFgPE2L/nCCwHjhV7Pj70QpL3Q0/YgiTvf8jTmYb1vsV64SOHkWwb7fFjlfUvvhYsUTkdTKfvE7ybfMjaI4F8IkdFsA3qbDgAAAABJRU5ErkJggg==';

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

  const CORE_EMOTIONS_ZH = ['平靜', '微笑', '專注', '關切', '害羞', '無奈', '驚訝', '微醺'];
  const COSTUME_MODES = ['auto', '', '聖誕', '正月'];
  const COSTUME_LABELS = { 'auto': '自動', '': '原版', '聖誕': '聖誕', '正月': '正月' };

  const FESTIVAL_KEYS = ['正月', '聖誕', '萬聖', '情人節'];
  const FESTIVAL_PREFIX = '節慶::';

  const FESTIVAL_CALENDAR = [
    {
      key: '聖誕',
      theme: 'theme-xmas',
      costume: '聖誕',
      expr: 'shy',
      match: (m, d) => m === 12 && d >= 20 && d <= 26
    },
    {
      key: '正月',
      theme: 'theme-newyear',
      costume: '正月',
      expr: 'smile',
      match: (m, d) => (m === 12 && d === 31) || (m === 1 && d <= 10)
    },
    {
      key: '情人節',
      theme: 'theme-valentine',
      costume: '',
      expr: 'shy',
      match: (m, d) => m === 2 && d >= 11 && d <= 15
    },
    {
      key: '萬聖',
      theme: 'theme-halloween',
      costume: '',
      expr: 'smile',
      match: (m, d) => (m === 10 && d >= 25) || (m === 11 && d === 1)
    }
  ];

  const DEFAULT_FESTIVAL_TEXTS = {
    '正月': {
      badge: '正月特別語音',
      jp: '明けましておめでとうございます、提督殿っ。おとそ、忘れずに残しておきましたよ～。',
      zh: '新年快樂，提督殿！屠蘇酒我沒有忘記，幫您留著呢～。'
    },
    '聖誕': {
      badge: '聖誕特別語音',
      jp: 'べ、べつにせいかんのケープなんてよういしてませんけど……っ。あったかいワイン、いれてありますから。…メリークリスマス。',
      zh: '才、才沒有特地準備什麼聖誕斗篷啦……！不過，熱紅酒已經替您泡好了。……聖誕快樂。'
    },
    '萬聖': {
      badge: '萬聖特別語音',
      jp: '提督殿、マントでおどかすのはやめてくださいねっ？ ……ふふ、あめならちゃんとよういしてありますよ。',
      zh: '提督殿，可別披著斗篷嚇人喔？……呵呵，糖果的話我倒是好好備著了。'
    },
    '情人節': {
      badge: '情人節特別語音',
      jp: '提督殿……あの、これ、本艦からのきもちです。……うけとって、くださいねー',
      zh: '提督殿……那個，這份是本艦的一點心意。……請您收下吧～'
    }
  };

  // 鎮守府內建秘書艦註冊表（精靈圖集統一規範：192×48 無嘴部去背 PNG）
  const BUILTIN_SHIPS = [
    {
      id: 'shinshuumaru',
      name: '神州丸',
      aliases: ['神州丸', '神洲丸'],
      signatureLabel: '微醺',
      signatureAliases: ['微醺', '醉', '小酌', '醺', 'tipsy', 'signature'],
      signatureLively: false,
      spriteUri: BUILTIN_SPRITE_URI,
      seasonalSprites: {
        '聖誕': BUILTIN_XMAS_SPRITE_URI,
        '正月': BUILTIN_NY_SPRITE_URI
      },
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

  const HEADER_GENERIC_RE = /【\s*([^｜|】]{1,12})\s*[｜|]\s*([^｜|】]+)(?:[｜|][^】]*)?】/;
  const HEADER_LINE_STRIP_RE = /^\s*【\s*[^｜|】]{1,12}\s*[｜|][^】]+】\s*/;

  // 嚴格沿用 v1/v2 儲存鍵，更新腳本絕不清空既有 Spotify Client ID 與 OAuth 授權憑證！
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
    costume: 'auto',      // 'auto' | '' | '聖誕' | '正月'
    voiceMuted: false,
    activeShipId: 'shinshuumaru',
    spriteSize: 72,       // 48 (2x) | 72 (3x 預設) | 96 (4x)
    side: 'right',        // 'left' | 'right'
    posY: 110,
    collapsed: false,
    quietHours: false,
    quietStart: '23:30',
    quietEnd: '07:00'
  };

  function detectActiveFestival(now = new Date()) {
    const m = now.getMonth() + 1;
    const d = now.getDate();
    return FESTIVAL_CALENDAR.find((f) => f.match(m, d)) || null;
  }

  function isChatPage() {
    const p = location.pathname || '';
    return !/\/(usage|settings|extensions|updates|gem-manager)(\/|$)/i.test(p);
  }

  function normalizeFestivalKey(raw) {
    const s = String(raw || '').trim();
    if (!s) return '';
    if (s.includes('正月') || s.includes('新年') || s.includes('元旦')) return '正月';
    if (s.includes('聖誕') || /xmas|christmas/i.test(s)) return '聖誕';
    if (s.includes('萬聖') || /halloween/i.test(s)) return '萬聖';
    if (s.includes('情人') || /valentine/i.test(s)) return '情人節';
    return FESTIVAL_KEYS.includes(s) ? s : '';
  }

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
  if (!COSTUME_MODES.includes(cfg.costume)) cfg.costume = 'auto';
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

  function resolveEffectiveCostume(overrideCostume) {
    if (typeof overrideCostume === 'string') return overrideCostume;
    if (cfg.costume === 'auto') {
      const fest = detectActiveFestival();
      return (fest && fest.costume) ? fest.costume : '';
    }
    return (cfg.costume === '聖誕' || cfg.costume === '正月') ? cfg.costume : '';
  }

  function getShipSpriteUri(ship, overrideCostume) {
    if (!ship) return BUILTIN_SPRITE_URI;
    const effCostume = resolveEffectiveCostume(overrideCostume);
    if (effCostume && ship.seasonalSprites && ship.seasonalSprites[effCostume]) {
      return ship.seasonalSprites[effCostume];
    }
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
    tempCostume: null, // 手動預覽節慶時暫時套用，關閉氣泡後恢復 cfg.costume
    lastHeaderSig: '',
    initialScanDone: false,
    nowPlaying: null,
    currentLyrics: null,
    lastTrackKey: '',
    lastPollErr: '',
    actionsOpen: false,
    activeSheet: null,
    sheetOpenedAt: 0,
    keyboardOpen: false,
    lastInjectTs: 0,
    pollTimer: null,
    festBubbleOpen: false,
    currentFestKey: '',
    pendingUnlockFestKey: '',
    unlockBound: false,
    festTypeTimer: null,
    voiceStats: { emo: 0, fest: 0 }
  };

  // =========================================================
  // 2.5 內建輕量離線語音引擎（與桌機 voice-lab.html .json 100% 互通）
  // =========================================================
  const VOICE_DB_NAME = 'ShinshuuVoiceDB_v3';
  const VOICE_STORE = 'cues';
  const VOICE_META_PREFIX = 'META::FEST_TEXTS::';

  class MobileVoiceEngine {
    constructor() {
      this.shipName = '神州丸';
      this.dbPromise = null;
      this.audioCtx = null;
      this.activeSource = null;
      this.lastGlobalAt = 0;
      this.lastEmoAt = Object.create(null);
      this.lastVarId = Object.create(null);
      this.volume = 0.88;
    }

    setShip(name) {
      if (name) this.shipName = String(name).trim() || '神州丸';
    }

    openDB() {
      if (this.dbPromise) return this.dbPromise;
      this.dbPromise = new Promise((resolve, reject) => {
        if (typeof indexedDB === 'undefined') {
          reject(new Error('IndexedDB unavailable'));
          return;
        }
        const req = indexedDB.open(VOICE_DB_NAME, 1);
        req.onupgradeneeded = () => {
          const db = req.result;
          if (!db.objectStoreNames.contains(VOICE_STORE)) {
            const store = db.createObjectStore(VOICE_STORE, { keyPath: 'id' });
            store.createIndex('byEmotion', 'emotion', { unique: false });
          }
        };
        req.onsuccess = () => resolve(req.result);
        req.onerror = () => reject(req.error);
      });
      return this.dbPromise;
    }

    canStartAudioSafely(forceGesture) {
      if (forceGesture) return true;
      if (this.audioCtx && this.audioCtx.state === 'running') return true;
      if (navigator.userActivation && !navigator.userActivation.hasBeenActive) {
        return false;
      }
      return true;
    }

    ensureAudioCtx() {
      if (!this.audioCtx) {
        const Ctx = window.AudioContext || window.webkitAudioContext;
        if (Ctx) this.audioCtx = new Ctx();
      }
      return this.audioCtx;
    }

    async saveCue(emotion, fileName, arrayBuffer, mimeType = 'audio/wav') {
      const db = await this.openDB();
      const id = `${this.shipName}::${emotion}::${fileName}`;
      const rec = {
        id,
        ship: this.shipName,
        emotion,
        fileName,
        mimeType,
        size: arrayBuffer.byteLength,
        updatedAt: Date.now(),
        buffer: arrayBuffer
      };
      return new Promise((resolve, reject) => {
        const tx = db.transaction(VOICE_STORE, 'readwrite');
        tx.objectStore(VOICE_STORE).put(rec);
        tx.oncomplete = () => resolve(rec);
        tx.onerror = () => reject(tx.error);
      });
    }

    async saveFestivalTexts(textsObj) {
      const db = await this.openDB();
      const rec = {
        id: `${VOICE_META_PREFIX}${this.shipName}`,
        ship: this.shipName,
        emotion: '__META_FEST_TEXTS__',
        fileName: 'festival_texts.json',
        texts: textsObj || {},
        updatedAt: Date.now()
      };
      return new Promise((resolve, reject) => {
        const tx = db.transaction(VOICE_STORE, 'readwrite');
        tx.objectStore(VOICE_STORE).put(rec);
        tx.oncomplete = () => resolve(rec);
        tx.onerror = () => reject(tx.error);
      });
    }

    async getFestivalTexts() {
      const merged = {};
      for (const k of FESTIVAL_KEYS) merged[k] = { ...DEFAULT_FESTIVAL_TEXTS[k] };
      try {
        const db = await this.openDB();
        const rec = await new Promise((resolve, reject) => {
          const tx = db.transaction(VOICE_STORE, 'readonly');
          const req = tx.objectStore(VOICE_STORE).get(`${VOICE_META_PREFIX}${this.shipName}`);
          req.onsuccess = () => resolve(req.result || null);
          req.onerror = () => reject(req.error);
        });
        if (rec && rec.texts && typeof rec.texts === 'object') {
          for (const k of FESTIVAL_KEYS) {
            if (rec.texts[k]) {
              merged[k] = {
                ...merged[k],
                jp: rec.texts[k].jp || merged[k].jp,
                zh: rec.texts[k].zh !== undefined ? rec.texts[k].zh : merged[k].zh
              };
            }
          }
        }
      } catch (_) {}
      return merged;
    }

    async listAll() {
      const db = await this.openDB();
      return new Promise((resolve, reject) => {
        const tx = db.transaction(VOICE_STORE, 'readonly');
        const req = tx.objectStore(VOICE_STORE).getAll();
        req.onsuccess = () => {
          const rows = (req.result || []).filter(
            (r) => (r.ship || '神州丸') === this.shipName && r.emotion !== '__META_FEST_TEXTS__'
          );
          resolve(rows);
        };
        req.onerror = () => reject(req.error);
      });
    }

    async getStats() {
      try {
        const rows = await this.listAll();
        let emo = 0, fest = 0;
        for (const r of rows) {
          if (String(r.emotion || '').startsWith(FESTIVAL_PREFIX)) fest += 1;
          else emo += 1;
        }
        runtime.voiceStats = { emo, fest };
        return runtime.voiceStats;
      } catch (_) {
        return { emo: 0, fest: 0 };
      }
    }

    async clearAll() {
      const db = await this.openDB();
      return new Promise((resolve, reject) => {
        const tx = db.transaction(VOICE_STORE, 'readwrite');
        tx.objectStore(VOICE_STORE).clear();
        tx.oncomplete = () => resolve(true);
        tx.onerror = () => reject(tx.error);
      });
    }

    pickVariant(list, slotKey) {
      if (!list.length) return null;
      if (list.length === 1) return list[0];
      const prev = this.lastVarId[slotKey];
      const pool = list.filter((it) => it.id !== prev);
      const chosen = pool[Math.floor(Math.random() * pool.length)] || list[0];
      this.lastVarId[slotKey] = chosen.id;
      return chosen;
    }

    stopCurrent() {
      if (this.activeSource) {
        try { this.activeSource.stop(); } catch (_) {}
        this.activeSource = null;
      }
    }

    async playBuffer(arrayBuffer, forceGesture = false) {
      if (!this.canStartAudioSafely(forceGesture)) {
        return { ok: false, reason: 'autoplay-blocked' };
      }
      const ctx = this.ensureAudioCtx();
      if (!ctx) return { ok: false, reason: 'no-audio-ctx' };
      if (ctx.state === 'suspended') {
        try { await ctx.resume(); } catch (_) {}
      }
      if (ctx.state === 'suspended') {
        return { ok: false, reason: 'autoplay-blocked' };
      }
      const decoded = await ctx.decodeAudioData(arrayBuffer.slice(0));
      this.stopCurrent();
      const src = ctx.createBufferSource();
      const gain = ctx.createGain();
      gain.gain.value = this.volume;
      src.buffer = decoded;
      src.connect(gain);
      gain.connect(ctx.destination);
      this.activeSource = src;
      src.onended = () => { if (this.activeSource === src) this.activeSource = null; };
      src.start(0);
      return { ok: true, durationSec: decoded.duration || 0 };
    }

    async triggerEmotion(emotionZh, opts = {}) {
      const force = Boolean(opts.force);
      if (cfg.voiceMuted && !force) return { played: false, reason: 'muted' };
      const now = Date.now();
      if (!force) {
        if (now - this.lastGlobalAt < 1800) return { played: false, reason: 'global-cooldown' };
        if (now - (this.lastEmoAt[emotionZh] || 0) < 8000) return { played: false, reason: 'emotion-cooldown' };
      }
      let all = [];
      try { all = await this.listAll(); } catch (_) {}
      let list = all.filter((r) => r.emotion === emotionZh);
      if (!list.length && emotionZh !== '平靜') {
        list = all.filter((r) => r.emotion === '平靜');
      }
      const chosen = this.pickVariant(list, emotionZh);
      if (!chosen || !chosen.buffer) return { played: false, reason: 'no-audio' };
      try {
        const res = await this.playBuffer(chosen.buffer, force);
        if (res.ok) {
          this.lastGlobalAt = now;
          this.lastEmoAt[emotionZh] = now;
          return { played: true, fileName: chosen.fileName };
        }
        return { played: false, reason: res.reason || 'blocked' };
      } catch (_) {
        return { played: false, reason: 'decode-error' };
      }
    }

    async playFestival(festKey, opts = {}) {
      const force = Boolean(opts.force);
      if (cfg.voiceMuted && !force) return { played: false, reason: 'muted' };
      const norm = normalizeFestivalKey(festKey);
      if (!norm) return { played: false, reason: 'invalid' };
      let all = [];
      try { all = await this.listAll(); } catch (_) {}
      const list = all.filter((r) => r.emotion === FESTIVAL_PREFIX + norm);
      const chosen = this.pickVariant(list, FESTIVAL_PREFIX + norm);
      if (!chosen || !chosen.buffer) return { played: false, reason: 'no-audio' };
      try {
        const res = await this.playBuffer(chosen.buffer, force);
        if (res.ok) {
          this.lastGlobalAt = Date.now();
          return { played: true, fileName: chosen.fileName };
        }
        return { played: false, reason: res.reason || 'autoplay-blocked' };
      } catch (_) {
        return { played: false, reason: 'decode-error' };
      }
    }

    async importPackJSON(jsonText) {
      const pack = typeof jsonText === 'string' ? JSON.parse(jsonText) : jsonText;
      if (!pack || !Array.isArray(pack.items)) throw new Error('無效的語音包格式');
      if (pack.ship) this.setShip(pack.ship);
      if (pack.festivalTexts && typeof pack.festivalTexts === 'object') {
        await this.saveFestivalTexts(pack.festivalTexts);
      }
      let count = 0;
      for (const it of pack.items) {
        if (!it.emotion || !it.fileName || !it.base64) continue;
        const bin = atob(it.base64);
        const bytes = new Uint8Array(bin.length);
        for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
        await this.saveCue(it.emotion, it.fileName, bytes.buffer, it.mimeType || 'audio/wav');
        count += 1;
      }
      await this.getStats();
      return count;
    }

    async importRawAudioFiles(fileList) {
      let matched = 0;
      const skipped = [];
      for (const f of Array.from(fileList || [])) {
        const base = String(f.name || '').replace(/\.[^.]+$/, '');
        const fest = normalizeFestivalKey(base);
        let slot = '';
        if (fest) {
          slot = FESTIVAL_PREFIX + fest;
        } else {
          const em = CORE_EMOTIONS_ZH.find((e) => base.includes(e));
          if (em) slot = em;
        }
        if (!slot) {
          skipped.push(f.name);
          continue;
        }
        const buf = await f.arrayBuffer();
        await this.saveCue(slot, f.name, buf, f.type || 'audio/wav');
        matched += 1;
      }
      await this.getStats();
      return { matched, skipped };
    }
  }

  const voiceEngine = new MobileVoiceEngine();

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
    if (!cid) { showToast('請先填入 Spotify Client ID'); return; }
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
    } catch (_) {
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
  // 6. Gemini 編輯器寫入 ＋ 單換行標頭淨化 ＋ 表情與語音觸發
  // =========================================================
  function findGeminiEditor() {
    return (
      document.querySelector('rich-textarea .ql-editor[contenteditable="true"]') ||
      document.querySelector('div.ql-editor[contenteditable="true"]') ||
      document.querySelector('div[role="textbox"][contenteditable="true"]') ||
      document.querySelector('textarea')
    );
  }

  function readEditorText(elNode) {
    if (!elNode) return '';
    return elNode.tagName === 'TEXTAREA' ? elNode.value : (elNode.innerText || elNode.textContent || '');
  }

  function appendTextToGeminiEditor(text, replaceAll = false) {
    const ed = findGeminiEditor();
    if (!ed) { showToast('找不到 Gemini 輸入框'); return false; }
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

  const seenRespNodes = new WeakSet();

  function scanGeminiMessages() {
    const respNodes = document.querySelectorAll('model-response, message-content, .model-response-text');
    let latestShip = null;
    let latestExpr = null;
    let latestSig = '';
    let latestNode = null;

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
            latestNode = resp;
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
      const isFreshReply = Boolean(latestNode && !seenRespNodes.has(latestNode));
      if (latestNode) seenRespNodes.add(latestNode);

      if (shipChanged || latestExpr !== runtime.expr || latestSig !== runtime.lastHeaderSig) {
        runtime.lastHeaderSig = latestSig;
        setExpression(latestExpr, true);
        if (runtime.initialScanDone && isFreshReply && !runtime.festBubbleOpen && !cfg.voiceMuted) {
          const emoZh = getExprDisplayLabel(latestShip, latestExpr);
          voiceEngine.setShip(latestShip.name);
          voiceEngine.triggerEmotion(emoZh, { force: false }).catch(() => {});
        }
      }
    }

    if (!runtime.initialScanDone) {
      respNodes.forEach((r) => seenRespNodes.add(r));
      runtime.initialScanDone = true;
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
  // 8. 樣式注入（80s Sony TPS-L2 ＋ 像素銳利放大 ＋ 復古電玩氣泡對話框）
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
      0% { transform: translateY(0px); }
      50% { transform: translateY(-1px); }
      100% { transform: translateY(0px); }
    }

    #sm-sprite.sm-fade { animation: sm-fade-in 0.26s ease, sm-pixel-breathe 2.4s steps(2, end) infinite; }
    @keyframes sm-fade-in {
      0% { opacity: 0.52; }
      100% { opacity: 1; }
    }

    #sm-sprite.sm-bounce { animation: sm-lively-shake 0.34s ease, sm-pixel-breathe 2.4s steps(2, end) infinite; }
    @keyframes sm-lively-shake {
      0% { transform: translateX(0px); }
      22% { transform: translateX(-3px); }
      48% { transform: translateX(3px); }
      74% { transform: translateX(-2px); }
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
      background: rgba(15, 26, 39, 0.92);
      border: 1px solid #4A5B6E;
      color: #EAE3D2;
      pointer-events: none;
      line-height: 1.2;
      white-space: nowrap;
    }
    #sm-expr-pill.is-damaged {
      border-color: #C43E4E;
      color: #FDBBC4;
    }
    #sm-expr-pill.is-xmas {
      border-color: #E2485B;
      color: #FDE68A;
    }
    #sm-expr-pill.is-ny {
      border-color: #FBD256;
      color: #FDE68A;
    }

    /* ===== v2.3 行動端・復古電玩氣泡式節慶對話框（預設日文・翻譯按鈕展開中文・點擊關閉） ===== */
    #sm-fest-bubble {
      position: fixed;
      z-index: 2147483005;
      width: min(252px, calc(100vw - 116px));
      padding: 9px 11px 8px;
      border-radius: 14px;
      background-color: #0d1528;
      background-image:
        repeating-linear-gradient(0deg, rgba(255,255,255,0.035) 0px, rgba(255,255,255,0.035) 1px, transparent 1px, transparent 3px),
        linear-gradient(180deg, rgba(22, 34, 62, 0.96) 0%, rgba(10, 16, 32, 0.98) 100%);
      border: 2px solid #f4f7ff;
      box-shadow:
        0 0 0 2px #070b14,
        inset 0 0 0 2px rgba(7, 11, 20, 0.9),
        inset 0 0 0 3.5px rgba(125, 211, 252, 0.3),
        0 10px 24px rgba(0, 0, 0, 0.65);
      color: #ffffff;
      font-family: "Cubic 11", "俐方體11號", "DotGothic16", "Press Start 2P", "MS Gothic", "MingLiU", ui-monospace, monospace;
      -webkit-font-smoothing: none;
      letter-spacing: 0.04em;
      pointer-events: none;
      opacity: 0;
      transform: scale(0.94);
      transition: opacity 0.2s ease, transform 0.22s steps(4, end);
      cursor: pointer;
      touch-action: manipulation;
      box-sizing: border-box;
      text-align: left;
    }
    #sm-fest-bubble.is-shown {
      opacity: 1;
      pointer-events: auto;
      transform: scale(1);
    }
    /* 氣泡尖角：dock 在右側時氣泡擺左側、尖角指右；dock 在左側時氣泡擺右側、尖角指左 */
    #sm-fest-bubble.tail-right::before {
      content: "";
      position: absolute;
      left: 100%;
      top: 22px;
      border-width: 7px 0 7px 9px;
      border-style: solid;
      border-color: transparent transparent transparent #f4f7ff;
      filter: drop-shadow(2px 0 0 #070b14);
    }
    #sm-fest-bubble.tail-left::before {
      content: "";
      position: absolute;
      right: 100%;
      top: 22px;
      border-width: 7px 9px 7px 0;
      border-style: solid;
      border-color: transparent #f4f7ff transparent transparent;
      filter: drop-shadow(-2px 0 0 #070b14);
    }
    #sm-fest-bubble.theme-xmas {
      border-color: #ffd8dc;
      background-color: #1f0d16;
      background-image:
        repeating-linear-gradient(0deg, rgba(255,255,255,0.03) 0px, rgba(255,255,255,0.03) 1px, transparent 1px, transparent 3px),
        linear-gradient(180deg, rgba(58, 16, 28, 0.96) 0%, rgba(24, 9, 16, 0.98) 100%);
      box-shadow: 0 0 0 2px #0a0407, inset 0 0 0 2px rgba(10,4,7,0.9), inset 0 0 0 3.5px rgba(248,207,82,0.42), 0 10px 24px rgba(0,0,0,0.68);
    }
    #sm-fest-bubble.theme-xmas.tail-right::before { border-left-color: #ffd8dc; }
    #sm-fest-bubble.theme-xmas.tail-left::before { border-right-color: #ffd8dc; }

    #sm-fest-bubble.theme-newyear {
      border-color: #fde68a;
      background-color: #0e1933;
      background-image:
        repeating-linear-gradient(0deg, rgba(255,255,255,0.03) 0px, rgba(255,255,255,0.03) 1px, transparent 1px, transparent 3px),
        linear-gradient(180deg, rgba(24, 42, 82, 0.96) 0%, rgba(12, 20, 42, 0.98) 100%);
      box-shadow: 0 0 0 2px #070b14, inset 0 0 0 2px rgba(7,11,20,0.9), inset 0 0 0 3.5px rgba(251,210,86,0.48), 0 10px 24px rgba(0,0,0,0.68);
    }
    #sm-fest-bubble.theme-newyear.tail-right::before { border-left-color: #fde68a; }
    #sm-fest-bubble.theme-newyear.tail-left::before { border-right-color: #fde68a; }

    #sm-fest-bubble.theme-halloween {
      border-color: #fcd34d;
      background-color: #1c1030;
      background-image:
        repeating-linear-gradient(0deg, rgba(255,255,255,0.03) 0px, rgba(255,255,255,0.03) 1px, transparent 1px, transparent 3px),
        linear-gradient(180deg, rgba(48, 24, 78, 0.96) 0%, rgba(20, 10, 38, 0.98) 100%);
      box-shadow: 0 0 0 2px #090512, inset 0 0 0 2px rgba(9,5,18,0.9), inset 0 0 0 3.5px rgba(245,158,11,0.42), 0 10px 24px rgba(0,0,0,0.68);
    }
    #sm-fest-bubble.theme-halloween.tail-right::before { border-left-color: #fcd34d; }
    #sm-fest-bubble.theme-halloween.tail-left::before { border-right-color: #fcd34d; }

    #sm-fest-bubble.theme-valentine {
      border-color: #fbcfe8;
      background-color: #291020;
      background-image:
        repeating-linear-gradient(0deg, rgba(255,255,255,0.03) 0px, rgba(255,255,255,0.03) 1px, transparent 1px, transparent 3px),
        linear-gradient(180deg, rgba(72, 22, 48, 0.96) 0%, rgba(32, 10, 24, 0.98) 100%);
      box-shadow: 0 0 0 2px #10050c, inset 0 0 0 2px rgba(16,5,12,0.9), inset 0 0 0 3.5px rgba(244,114,182,0.42), 0 10px 24px rgba(0,0,0,0.68);
    }
    #sm-fest-bubble.theme-valentine.tail-right::before { border-left-color: #fbcfe8; }
    #sm-fest-bubble.theme-valentine.tail-left::before { border-right-color: #fbcfe8; }

    .sm-fb-head {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 4px;
      margin-bottom: 6px;
      padding-bottom: 4px;
      border-bottom: 1px dashed rgba(255, 255, 255, 0.28);
    }
    .sm-fb-badge {
      font-size: 10.5px;
      font-weight: 700;
      color: #fde68a;
      text-shadow: 1px 1px 0 #070b14;
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }
    .sm-fb-tools { display: flex; align-items: center; gap: 4px; flex-shrink: 0; }
    .sm-fb-btn {
      appearance: none;
      border: 1px solid rgba(255, 255, 255, 0.48);
      background: rgba(0, 0, 0, 0.44);
      color: #f8fafc;
      font-family: inherit;
      font-size: 10.5px;
      border-radius: 5px;
      padding: 2px 6px;
      cursor: pointer;
      line-height: 1.3;
    }
    .sm-fb-btn.is-active {
      background: rgba(125, 211, 252, 0.28);
      border-color: #7dd3fc;
      color: #e0f2fe;
    }
    .sm-fb-jp {
      font-size: 12.5px;
      font-weight: 700;
      line-height: 1.55;
      color: #ffffff;
      text-shadow: 1.5px 1.5px 0 #070b14;
      word-break: break-word;
    }
    .sm-fb-zh {
      display: none;
      margin-top: 6px;
      padding-top: 5px;
      border-top: 1px dashed rgba(255, 255, 255, 0.24);
      font-size: 11px;
      line-height: 1.5;
      color: #e2e8f0;
      text-shadow: 1px 1px 0 #070b14;
      word-break: break-word;
    }
    .sm-fb-zh.is-open { display: block; }
    .sm-fb-foot {
      margin-top: 6px;
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 4px;
    }
    .sm-fb-hint {
      display: none;
      padding: 1px 5px;
      border-radius: 4px;
      background: rgba(251, 191, 36, 0.22);
      border: 1px solid #fbbf24;
      color: #fde68a;
      font-size: 10px;
      font-weight: 700;
      font-family: inherit;
      cursor: pointer;
      animation: sm-fb-blink 1.1s steps(2, end) infinite;
    }
    .sm-fb-hint.is-shown { display: inline-block; }
    .sm-fb-next {
      margin-left: auto;
      font-size: 10px;
      color: #7dd3fc;
      animation: sm-fb-blink 0.95s steps(2, end) infinite;
    }
    @keyframes sm-fb-blink {
      0%, 49% { opacity: 1; }
      50%, 100% { opacity: 0.28; }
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
    #sm-deck.is-connected .sm-sp-logo { color: #1DB954; }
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
      max-width: 146px;
      padding: 4px;
      border-radius: 8px;
      background: rgba(15, 24, 36, 0.95);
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
    .sm-act-btn.is-xmas {
      background: rgba(185, 48, 66, 0.36);
      border-color: #E2485B;
      color: #FDE68A;
    }
    .sm-act-btn.is-ny {
      background: rgba(48, 86, 152, 0.42);
      border-color: #FBD256;
      color: #FDE68A;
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
      max-height: 78dvh;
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
    .sm-sh-title { font-size: 13.5px; font-weight: 700; color: #FFF8EB; }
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
    .sm-btn-grid-4 {
      display: grid;
      grid-template-columns: repeat(4, 1fr);
      gap: 5px;
      margin-top: 6px;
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
  // 9. 建立單手防擋 UI DOM、節慶電玩氣泡與手勢控制
  // =========================================================
  let dockEl, spriteWrapEl, spriteEl, exprPillEl, deckEl, trackTextEl, progFillEl, actionsEl, teacupEl;
  let btnB, btnL, btnPurify, btnCostume, btnDmg, btnVoice, btnQuota, btnCfg, btnCup;
  let festBubbleEl, festBadgeEl, festJpEl, festZhEl, festTransBtnEl, festHintEl;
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
    const effCostume = runtime.tempCostume !== null ? runtime.tempCostume : resolveEffectiveCostume();
    const uri = getShipSpriteUri(ship, effCostume);
    const labelZh = getExprDisplayLabel(ship, meta.key);
    const isLively = meta.key === 'signature' ? Boolean(ship && ship.signatureLively) : meta.lively;

    spriteEl.style.width = `${sz}px`;
    spriteEl.style.height = `${sz}px`;
    spriteEl.style.backgroundImage = `url("${uri}")`;
    spriteEl.style.backgroundSize = `${sz * 8}px ${sz * 2}px`;
    spriteEl.style.backgroundPosition = `${-meta.col * sz}px ${-row * sz}px`;

    if (exprPillEl) {
      const tags = [];
      if (effCostume) tags.push(effCostume[0]);
      tags.push(labelZh);
      if (cfg.damaged) tags.push('破');
      exprPillEl.textContent = tags.join('·');
      exprPillEl.classList.toggle('is-damaged', !!cfg.damaged);
      exprPillEl.classList.toggle('is-xmas', !cfg.damaged && effCostume === '聖誕');
      exprPillEl.classList.toggle('is-ny', !cfg.damaged && effCostume === '正月');
    }
    if (btnDmg) btnDmg.classList.toggle('is-dmg', !!cfg.damaged);
    if (btnCostume) {
      btnCostume.textContent = effCostume ? effCostume[0] : '節';
      btnCostume.classList.toggle('is-xmas', effCostume === '聖誕');
      btnCostume.classList.toggle('is-ny', effCostume === '正月');
      btnCostume.classList.toggle('is-on', cfg.costume === 'auto' && !effCostume);
      btnCostume.title = `季節換裝：${COSTUME_LABELS[cfg.costume] || '自動'}（目前：${effCostume || '原版'}）`;
    }
    if (btnVoice) {
      btnVoice.textContent = cfg.voiceMuted ? '靜' : '音';
      btnVoice.classList.toggle('is-on', !cfg.voiceMuted);
      btnVoice.title = cfg.voiceMuted ? '離線語音：靜音（點擊開啟）' : '離線語音：開啟（點擊靜音）';
    }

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

  function positionFestivalBubble() {
    if (!festBubbleEl || !dockEl || !runtime.festBubbleOpen) return;
    const rect = dockEl.getBoundingClientRect();
    const vv = window.visualViewport;
    const vw = vv ? vv.width : window.innerWidth;
    const vh = vv ? vv.height : window.innerHeight;
    const topOff = vv ? vv.offsetTop : 0;

    festBubbleEl.classList.remove('tail-left', 'tail-right');
    const bWidth = Math.min(252, Math.max(170, vw - 116));
    festBubbleEl.style.width = `${Math.round(bWidth)}px`;

    if (cfg.side === 'left') {
      festBubbleEl.classList.add('tail-left');
      const leftPx = Math.min(vw - bWidth - 8, Math.round(rect.right + 12));
      festBubbleEl.style.left = `${Math.max(8, leftPx)}px`;
      festBubbleEl.style.right = 'auto';
    } else {
      festBubbleEl.classList.add('tail-right');
      const rightPx = Math.round(vw - rect.left + 12);
      festBubbleEl.style.right = `${Math.max(8, rightPx)}px`;
      festBubbleEl.style.left = 'auto';
    }

    const bh = festBubbleEl.offsetHeight || 120;
    const idealTop = Math.round(rect.top - 4);
    const clampedTop = Math.max(topOff + 10, Math.min(topOff + vh - bh - 12, idealTop));
    festBubbleEl.style.top = `${clampedTop}px`;
  }

  function hideFestivalBubble() {
    clearInterval(runtime.festTypeTimer);
    runtime.festTypeTimer = null;
    runtime.festBubbleOpen = false;
    runtime.pendingUnlockFestKey = '';
    if (runtime.tempCostume !== null) {
      runtime.tempCostume = null;
      applySpriteVisual(false);
    }
    if (festBubbleEl) festBubbleEl.classList.remove('is-shown');
    if (festHintEl) festHintEl.classList.remove('is-shown');
    if (festZhEl) festZhEl.classList.remove('is-open');
    if (festTransBtnEl) {
      festTransBtnEl.classList.remove('is-active');
      festTransBtnEl.textContent = '翻譯';
    }
  }

  function bindAutoplayUnlockOnce() {
    if (runtime.unlockBound) return;
    runtime.unlockBound = true;
    const onFirstTap = (ev) => {
      if (ev && ev.target && ev.target.closest && ev.target.closest('#sm-fest-bubble')) return;
      runtime.unlockBound = false;
      document.removeEventListener('pointerdown', onFirstTap, true);
      if (runtime.pendingUnlockFestKey && !cfg.voiceMuted) {
        const keyToPlay = runtime.pendingUnlockFestKey;
        runtime.pendingUnlockFestKey = '';
        if (festHintEl) festHintEl.classList.remove('is-shown');
        voiceEngine.setShip(getActiveShip().name);
        voiceEngine.playFestival(keyToPlay, { force: true }).catch(() => {});
      }
    };
    document.addEventListener('pointerdown', onFirstTap, true);
  }

  async function triggerFestivalGreeting(festObj, opts = {}) {
    if (!festObj || !festBubbleEl) return;
    const isManual = Boolean(opts.manual);
    const ship = getActiveShip();

    if (cfg.collapsed) toggleCollapse(false);
    runtime.actionsOpen = false;
    if (actionsEl) actionsEl.classList.remove('is-open');

    runtime.currentFestKey = festObj.key;
    runtime.festBubbleOpen = true;
    runtime.tempCostume = isManual ? (festObj.costume || '') : null;
    if (festObj.expr) runtime.expr = festObj.expr;
    applySpriteVisual(true);

    voiceEngine.setShip(ship.name);
    const textsMap = await voiceEngine.getFestivalTexts();
    const lineData = textsMap[festObj.key] || DEFAULT_FESTIVAL_TEXTS[festObj.key] || {
      badge: `${festObj.key}特別語音`,
      jp: `提督殿、${festObj.key}おめでとうございます。`,
      zh: `提督殿，${festObj.key}快樂。`
    };

    festBubbleEl.className = `is-shown ${festObj.theme || ''}`;
    festBadgeEl.textContent = `${ship.name} · ${lineData.badge || (festObj.key + '特別語音')}`;
    festZhEl.textContent = lineData.zh || '';
    festZhEl.classList.remove('is-open');
    if (festTransBtnEl) {
      festTransBtnEl.style.display = (lineData.zh || '').trim() ? '' : 'none';
      festTransBtnEl.classList.remove('is-active');
      festTransBtnEl.textContent = '翻譯';
    }
    festHintEl.classList.remove('is-shown');

    clearInterval(runtime.festTypeTimer);
    const fullJp = lineData.jp || lineData.zh || '';
    let idx = 0;
    const step = Math.max(1, Math.ceil(fullJp.length / 26));
    festJpEl.textContent = '';
    positionFestivalBubble();

    runtime.festTypeTimer = setInterval(() => {
      idx += step;
      if (idx >= fullJp.length) {
        festJpEl.textContent = fullJp;
        clearInterval(runtime.festTypeTimer);
        runtime.festTypeTimer = null;
        positionFestivalBubble();
      } else {
        festJpEl.textContent = fullJp.slice(0, idx);
      }
    }, 28);

    if (!cfg.voiceMuted || isManual) {
      const res = await voiceEngine.playFestival(festObj.key, { force: isManual });
      if (res && res.reason === 'autoplay-blocked') {
        runtime.pendingUnlockFestKey = festObj.key;
        festHintEl.textContent = '🔊 點此播音';
        festHintEl.classList.add('is-shown');
        positionFestivalBubble();
        bindAutoplayUnlockOnce();
      }
    }
  }

  function maybeAutoRunFestivalGreeting() {
    if (!isChatPage()) return;
    const fest = detectActiveFestival();
    if (!fest) return;
    const sessKey = `sm_fest_greeted_v23_${fest.key}`;
    try {
      if (sessionStorage.getItem(sessKey) === '1') return;
      sessionStorage.setItem(sessKey, '1');
    } catch (_) {}
    setTimeout(() => {
      triggerFestivalGreeting(fest, { manual: false }).catch(() => {});
    }, 550);
  }

  function updateDockPosition() {
    if (!dockEl) return;
    const vv = window.visualViewport;
    const vh = vv ? vv.height : window.innerHeight;
    const topOff = vv ? vv.offsetTop : 0;
    const dockH = dockEl.offsetHeight || 105;

    let y = Number(cfg.posY || 110);
    if (runtime.keyboardOpen) {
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
    if (runtime.festBubbleOpen) positionFestivalBubble();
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
    if (mode === 'settings') {
      voiceEngine.getStats().then(() => {
        if (runtime.activeSheet === 'settings') renderSheetContent();
      }).catch(() => {});
    }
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
        el('div', { style: 'font-weight:700;font-size:13.5px;color:#FFF8EB;', text: np ? np.name : '目前未偵測到播放曲目' }),
        el('div', {
          className: 'sm-muted',
          style: 'margin-top:2px;',
          text: np ? (np.artists || np.album || '') : (connected ? '請在手機 Spotify App 開始播放音樂' : '尚未連結 Spotify，請點下方前往設定')
        }),
        runtime.lastPollErr ? el('div', { style: 'color:#FCA5A5;font-size:11px;margin-top:5px;', text: runtime.lastPollErr }) : null,
        el('div', { className: 'sm-lyric-box', text: snippet || (hasSynced ? '（前奏中，進入主唱段後自動對齊）' : '尚未取得同步歌詞或待機中') })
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
        el('button', { type: 'button', className: 'sm-btn', text: '⚙ 設定抽屜', onClick: () => openSheet('settings') })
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
      const activeShip = getActiveShip();
      const allShips = getAllShips();
      const effCostume = resolveEffectiveCostume();

      // 1. 季節換裝與節慶氣泡試播卡
      const seasonalCard = el('div', { className: 'sm-card' },
        el('div', { style: 'font-weight:700;margin-bottom:4px;', text: '季節點陣換裝與節慶開場氣泡（v2.3 無嘴部統一版）' }),
        el('div', {
          className: 'sm-muted',
          text: `目前套用：${effCostume || '原版'}（聖誕 12/20–26、正月 12/31–1/10 自動換裝；萬聖與情人節維持原版並彈出台詞語音）`
        }),
        el('div', { className: 'sm-btn-grid-4' },
          ...COSTUME_MODES.map((mKey) => el('button', {
            type: 'button',
            className: `sm-btn ${cfg.costume === mKey ? 'sm-btn-sp' : ''}`,
            style: 'padding:5px 4px;font-size:11.5px;',
            text: COSTUME_LABELS[mKey],
            onClick: () => {
              cfg.costume = mKey;
              runtime.tempCostume = null;
              saveCfg();
              applySpriteVisual(true);
              renderSheetContent();
              showToast(`點陣服裝：${COSTUME_LABELS[mKey]}（目前顯示 ${resolveEffectiveCostume() || '原版'}）`);
            }
          }))
        ),
        el('div', { className: 'sm-muted', style: 'margin-top:8px;', text: '免改系統日期・立即試播節慶氣泡與語音：' }),
        el('div', { className: 'sm-btn-grid-4' },
          ...FESTIVAL_CALENDAR.map((fObj) => el('button', {
            type: 'button',
            className: 'sm-btn',
            style: 'padding:5px 4px;font-size:11px;',
            text: `試:${fObj.key}`,
            onClick: () => {
              closeSheet();
              triggerFestivalGreeting(fObj, { manual: true });
            }
          }))
        )
      );

      // 2. 離線語音庫卡（支援桌機 .json 與手機直選音檔）
      const packInp = el('input', {
        type: 'file', accept: '.json,application/json', style: 'display:none;',
        onChange: async () => {
          const f = packInp.files && packInp.files[0];
          if (!f) return;
          try {
            const n = await voiceEngine.importPackJSON(await f.text());
            showToast(`已匯入 ${n} 條離線語音至手機本機`);
            renderSheetContent();
          } catch (err) {
            showToast(`匯入失敗：${err && err.message ? err.message : err}`);
          }
          packInp.value = '';
        }
      });

      const rawAudioInp = el('input', {
        type: 'file', accept: 'audio/*,.wav,.mp3,.ogg,.m4a', multiple: true, style: 'display:none;',
        onChange: async () => {
          if (!rawAudioInp.files || !rawAudioInp.files.length) return;
          const res = await voiceEngine.importRawAudioFiles(rawAudioInp.files);
          showToast(`自動歸類 ${res.matched} 條音檔` + (res.skipped.length ? `（略過 ${res.skipped.length}）` : ''));
          renderSheetContent();
          rawAudioInp.value = '';
        }
      });

      const voiceCard = el('div', { className: 'sm-card' },
        el('div', { style: 'font-weight:700;margin-bottom:4px;', text: '離線語音庫（8情緒「提督殿」＋4節慶）' }),
        el('div', {
          className: 'sm-muted',
          text: `本機 IndexedDB 已儲存：情緒 ${runtime.voiceStats.emo} 條 ／ 節慶 ${runtime.voiceStats.fest} 條。可直接匯入桌機 voice-lab.html 匯出的 .json，或在手機直接選取依中文命名的 .wav/.mp3。`
        }),
        el('div', { className: 'sm-row', style: 'margin-top:8px;flex-wrap:wrap;' },
          el('button', { type: 'button', className: 'sm-btn sm-btn-sp', text: '匯入桌機 .json', onClick: () => packInp.click() }),
          el('button', { type: 'button', className: 'sm-btn', text: '選音檔自動歸類', onClick: () => rawAudioInp.click() }),
          el('button', {
            type: 'button', className: 'sm-btn', text: '試播目前情緒',
            onClick: () => {
              const emoZh = getExprDisplayLabel(activeShip, runtime.expr);
              voiceEngine.setShip(activeShip.name);
              voiceEngine.triggerEmotion(emoZh, { force: true }).then((r) => {
                showToast(r && r.played ? `播放：${r.fileName}` : '尚未匯入對應語音檔');
              });
            }
          }),
          el('button', {
            type: 'button', className: 'sm-btn sm-btn-accent', text: '清空語音',
            onClick: async () => {
              await voiceEngine.clearAll();
              await voiceEngine.getStats();
              renderSheetContent();
              showToast('已清空本機離線語音庫');
            }
          })
        ),
        packInp,
        rawAudioInp
      );

      // 3. Spotify Web API 卡片（完整保留 v2.2 設定）
      const cidInp = el('input', {
        className: 'sm-input',
        placeholder: '貼上既有 Spotify Client ID',
        value: cfg.clientId || '',
        onInput: (e) => { cfg.clientId = e.target.value.trim(); saveCfg(); }
      });

      const spCard = el('div', { className: 'sm-card' },
        el('div', { style: 'font-weight:700;margin-bottom:4px;', text: 'Spotify Web API（PKCE 免伺服器連線）' }),
        el('div', { className: 'sm-muted' },
          'Redirect URI：',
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

      // 4. 艦隊多艦與圖集卡片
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
            showToast(`已更新「${activeShip.name}」原版 8×2 精靈圖集`);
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
        el('div', { style: 'font-weight:700;margin-bottom:4px;', text: '艦隊秘書艦與點陣圖集（192×48 去背 PNG）' }),
        shipPills,
        el('div', { className: 'sm-row', style: 'margin-top:6px;flex-wrap:wrap;' },
          el('button', {
            type: 'button', className: 'sm-btn', text: '測試循環 8 表情',
            onClick: () => {
              const curIdx = EXPR_LIST.findIndex((x) => x.key === runtime.expr);
              const nxt = EXPR_LIST[(curIdx + 1) % EXPR_LIST.length];
              setExpression(nxt.key, true);
              const lbl = getExprDisplayLabel(activeShip, nxt.key);
              showToast(`${activeShip.name}：${lbl}（${cfg.damaged ? '中破' : '正常'}）`);
            }
          }),
          el('button', { type: 'button', className: 'sm-btn sm-btn-sp', text: '自訂原版 8×2 圖', onClick: () => fileInp.click() }),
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
          newNameInp, newSigInp, newUrlInp,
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
                  id: sid, name: nm, aliases: [nm],
                  signatureLabel: sig, signatureAliases: [sig, 'signature'],
                  signatureLively: false, spriteUri: uri, builtin: false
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
        el('div', { style: 'font-weight:700;margin-bottom:6px;', text: '顯示與淨化選項' }),
        el('div', { className: 'sm-row' }, el('span', { text: '頭像尺寸（24px 整數倍）' }), szBtns),
        mkChkRow('隱藏已註冊秘書艦句首標頭（含單換行修正）', cfg.purifyHeader, (e) => { cfg.purifyHeader = e.target.checked; saveCfg(); syncPurifyClasses(); }),
        mkChkRow('隱藏我方訊息 [BGM：…] 標記', cfg.purifyBgm, (e) => { cfg.purifyBgm = e.target.checked; saveCfg(); syncPurifyClasses(); }),
        mkChkRow('陪聽自動帶入此刻同步歌詞', cfg.includeLyric, (e) => { cfg.includeLyric = e.target.checked; saveCfg(); }),
        mkChkRow('靜音離線語音', cfg.voiceMuted, (e) => { cfg.voiceMuted = e.target.checked; saveCfg(); applySpriteVisual(false); })
      );

      sheetEl.append(makeHead('⚙ 鎮守府行動伴侶設定 (v2.3)'), seasonalCard, voiceCard, spCard, fleetCard, uiCard);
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
      if (!t) { openSheet('lyrics'); return; }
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
    btnCostume = mkBtn('節', '循環切換季節服裝（自動／原版／聖誕／正月）', () => {
      const idx = COSTUME_MODES.indexOf(cfg.costume);
      cfg.costume = COSTUME_MODES[(idx + 1) % COSTUME_MODES.length];
      runtime.tempCostume = null;
      saveCfg();
      applySpriteVisual(true);
      showToast(`服裝：${COSTUME_LABELS[cfg.costume]}（顯示：${resolveEffectiveCostume() || '原版'}）`);
    });
    btnDmg = mkBtn('破', '切換正常／中破差分', () => {
      cfg.damaged = !cfg.damaged;
      saveCfg();
      applySpriteVisual(true);
      showToast(cfg.damaged ? '已切換：中破差分' : '已切換：正常差分');
    });
    btnVoice = mkBtn('音', '開關離線語音', () => {
      cfg.voiceMuted = !cfg.voiceMuted;
      saveCfg();
      applySpriteVisual(false);
      showToast(cfg.voiceMuted ? '離線語音：靜音' : '離線語音：開啟');
    });
    btnQuota = mkBtn('⏱', '5 小時流量倒數與快捷整備', () => openSheet('quota'));
    btnCfg = mkBtn('⚙', '設定、語音匯入與節慶試播', () => openSheet('settings'));
    btnCup = mkBtn('🍵', '收合成茶杯徽章', () => toggleCollapse(true));

    actionsEl.append(btnB, btnL, btnPurify, btnCostume, btnDmg, btnVoice, btnQuota, btnCfg, btnCup);

    // 4. 茶杯收合徽章
    teacupEl = document.createElement('div');
    teacupEl.id = 'sm-teacup';
    teacupEl.textContent = '🍵';
    teacupEl.title = '點擊展開神州丸';

    dockEl.append(spriteWrapEl, deckEl, actionsEl, teacupEl);
    document.body.appendChild(dockEl);

    // 5. v2.3 復古電玩氣泡式節慶對話框（點擊主體直接關閉）
    festBubbleEl = document.createElement('div');
    festBubbleEl.id = 'sm-fest-bubble';
    festBubbleEl.addEventListener('click', (e) => {
      e.stopPropagation();
      hideFestivalBubble();
    });

    const fbHead = document.createElement('div');
    fbHead.className = 'sm-fb-head';
    festBadgeEl = document.createElement('span');
    festBadgeEl.className = 'sm-fb-badge';
    const fbTools = document.createElement('div');
    fbTools.className = 'sm-fb-tools';

    festTransBtnEl = document.createElement('button');
    festTransBtnEl.type = 'button';
    festTransBtnEl.className = 'sm-fb-btn';
    festTransBtnEl.textContent = '翻譯';
    festTransBtnEl.addEventListener('click', (e) => {
      e.stopPropagation();
      const opened = festZhEl.classList.toggle('is-open');
      festTransBtnEl.classList.toggle('is-active', opened);
      festTransBtnEl.textContent = opened ? '收翻譯' : '翻譯';
      positionFestivalBubble();
    });

    const fbReplayBtn = document.createElement('button');
    fbReplayBtn.type = 'button';
    fbReplayBtn.className = 'sm-fb-btn';
    fbReplayBtn.textContent = '🔊';
    fbReplayBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      if (runtime.currentFestKey) {
        runtime.pendingUnlockFestKey = '';
        festHintEl.classList.remove('is-shown');
        voiceEngine.setShip(getActiveShip().name);
        voiceEngine.playFestival(runtime.currentFestKey, { force: true }).then((r) => {
          if (!r || !r.played) showToast('尚未匯入此節慶語音（請開 ⚙ 匯入 .json）');
        });
      }
    });

    fbTools.append(festTransBtnEl, fbReplayBtn);
    fbHead.append(festBadgeEl, fbTools);

    festJpEl = document.createElement('div');
    festJpEl.className = 'sm-fb-jp';
    festZhEl = document.createElement('div');
    festZhEl.className = 'sm-fb-zh';

    const fbFoot = document.createElement('div');
    fbFoot.className = 'sm-fb-foot';
    festHintEl = document.createElement('button');
    festHintEl.type = 'button';
    festHintEl.className = 'sm-fb-hint';
    festHintEl.addEventListener('click', (e) => {
      e.stopPropagation();
      if (runtime.currentFestKey) {
        runtime.pendingUnlockFestKey = '';
        festHintEl.classList.remove('is-shown');
        voiceEngine.setShip(getActiveShip().name);
        voiceEngine.playFestival(runtime.currentFestKey, { force: true });
      }
    });
    const fbNext = document.createElement('span');
    fbNext.className = 'sm-fb-next';
    fbNext.textContent = '▼ 點擊關閉';
    fbFoot.append(festHintEl, fbNext);

    festBubbleEl.append(fbHead, festJpEl, festZhEl, fbFoot);
    document.body.appendChild(festBubbleEl);

    // 6. 彈窗與提示條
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
    if (cfg.collapsed && runtime.festBubbleOpen) hideFestivalBubble();
    updateDockPosition();
  }

  function bindDragAndTapGestures() {
    let dragging = false;
    let moved = false;
    let capturedId = null;
    let downZone = '';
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
      if (runtime.festBubbleOpen) positionFestivalBubble();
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

      if (e.type === 'pointercancel') return;
      if (e.cancelable) e.preventDefault();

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
    GM_registerMenuCommand('⚙ 開啟神州丸行動伴侶設定 (v2.3)', () => openSheet('settings'));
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
    voiceEngine.getStats().catch(() => {});
    scanGeminiMessages();
    maybeAutoRunFestivalGreeting();
    pollSpotifyNow(true);

    let scanTimer = null;
    const obs = new MutationObserver(() => {
      if (scanTimer) return;
      scanTimer = setTimeout(() => {
        scanTimer = null;
        scanGeminiMessages();
      }, 260);
    });
    obs.observe(document.body, { childList: true, subtree: true, characterData: true });

    let tick = 0;
    setInterval(() => {
      if (document.hidden) return;
      tick++;
      if (runtime.nowPlaying && runtime.nowPlaying.isPlaying) {
        updateCassetteUI();
      }
      if (dockEl && !document.body.contains(dockEl)) document.body.appendChild(dockEl);
      if (festBubbleEl && !document.body.contains(festBubbleEl)) document.body.appendChild(festBubbleEl);
      if (sheetBackdropEl && !document.body.contains(sheetBackdropEl)) document.body.appendChild(sheetBackdropEl);
      if (toastEl && !document.body.contains(toastEl)) document.body.appendChild(toastEl);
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
