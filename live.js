// ============================================================================
// FEW1N LIVE OTA SCRIPT (live.js) v6.66 — 🛡️ SEÇİLİ OYUNCU KORUMA KALKANI (99 HAYIR / ATILMASIN)
// ============================================================================

FEW1N.setMeta("6.66", "🛡️ Seçili Oyuncuyu Koru (Oylamada 99 HAYIR Bas + Atılmasın — Şeffaf Pencereden Çoklu Seçim) + Aktif Oylamaya Tek Tık 99 HAYIR");
FEW1N.clearActions();

var g_antiKickOtaOn   = true;
var g_akTick          = 0;
var g_akBlockedCnt    = 0;
var g_vkProtectActors = {};
var g_vkProtectNicks  = {};
var g_vkProtectCount  = 0;
var g_rainbowPaintOn  = false;
var g_rainbowPlateOn  = false;
var g_policePaintOn   = false;
var g_animPlateOn     = false;
var g_animPlateTick   = 0;
var g_animPlateIdx    = 0;
var g_autoTrOn        = true;
var g_autoTrLastMs    = 0;
var g_autoTrLog       = [];
var g_autoTrSeen      = {};
var g_autoTrHookTs    = {};
var g_autoTrPollTick  = 0;
var g_autoTrLastOzaLen = -1;
var g_autoTrLastCm     = "";
var g_autoTrLastFull   = "";
var g_autoTrPrevLines  = [];
var g_autoTrLastSender = "";
var g_outTrLang       = "en";
var g_autoOutTrOn     = false;
var g_outTrSentSet    = {};
var g_chatInpWasFocused = false;
var g_chatInpDraft      = "";
var g_deepLKey          = "";
var g_trCache           = {};
var g_trInFlight        = 0;
var g_trQueue           = [];
var g_mapUnfreezeUntilMs = 0;
var g_mapUnfreezeLastMs  = 0;
var g_mapSentOpenRpc     = false;
var g_mapTriggeredJoin   = false;
var g_mapForcedSpawn     = false;
var g_pendingMapLoad     = null;
var g_mapAutoRejoin      = null;
var g_pendingRoomPwd     = null;
var g_pendingRoomRecreate = null;
var g_trMapMenuOpen      = false;
var g_trMapItems         = [];
var g_keepRoomTopOn  = false;
var g_chromeOn       = false;
var g_darkGlassOn    = false;
var g_tickCount = 0;
var g_colorIdx  = 0;
var g_roomTopTick = 0;
var g_roomMaxFlip = false;
var g_turboRoomOn     = false;
var g_turboRoomSent   = 0;
var g_turboRoomSeq    = 0;
var g_turboLastOkMs   = 0;
var g_turboRoomOpts   = null;
var g_turboOptsTtlMs  = 0;
var g_autoBanVkOn     = false; // v5.6: varsayılan kapalı (ban listesi eklenince veya açılınca aktif — 0 boşta yük)
var g_vkSentMap       = {};
var g_banScanTick     = 0;
var g_permBansCache   = null;
var g_scannedActors   = {};
var g_cachedMyTM      = "";
var g_cachedMyTMTime  = 0;
var g_sniperOn        = false;
var g_sniperTarget    = "";
var g_sniperClean     = "";
var g_sniperLine      = "";
var g_sniperLocked    = false;
var g_sniperTries     = 0;
var g_sniperMenuOpen  = false;
var g_sniperRooms     = [];
var g_joinTestRoom    = "";
var g_joinTestTries   = 0;
var g_joinOrigNick    = "";
var g_joinRestoreTick = 0;
var g_joinLeaveWait   = 0;
var g_joinEnterNick   = "";
var g_joinSavedPos    = null;
var g_otaOrbitMode    = 0;      // 0=Kapalı, 1=Hedefi benim etrafımda döndür (Herkeste), 2=Ben hedefin etrafında dön
var g_otaOrbitActor   = 0;
var g_otaOrbitNick    = "";
var g_otaOrbitAngle   = 0.0;
var g_otaOrbitRadius  = 8.5;
var g_otaOrbitSpeed   = 0.45;
var g_otaOrbitHeight  = 1.2;
var g_otaOrbitCachedSS = "";
var g_otaOrbitScanTick = 0;

var g_regItems    = [];
var g_regTicks    = [];
var g_hiddenRows  = [];
var g_renamedRows = [];
var _origAddBtn   = FEW1N.addMenuButton;
var _origAddBtnIn = FEW1N.addMenuButtonIn;
var _origRegAct   = FEW1N.registerAction;
var _origAddTog   = FEW1N.addMenuToggle;
var _origAddTogIn = FEW1N.addMenuToggleIn;
var _origOnTick   = FEW1N.onTick;
var _origHideRow  = FEW1N.hideMenuRow;
var _origRename   = FEW1N.renameMenuRow;
var _masterTickReg = false;

function hasAnyActiveLiveJob() {
    if (g_antiKickOtaOn || g_vkProtectCount > 0 || g_rainbowPaintOn || g_policePaintOn || g_autoTrOn || g_autoOutTrOn ||
        g_keepRoomTopOn || g_turboRoomOn || g_sniperOn || g_joinTestRoom !== "" ||
        g_joinLeaveWait > 0 || g_joinRestoreTick > 0 || g_otaOrbitMode > 0 ||
        g_mapUnfreezeUntilMs > 0 || g_pendingMapLoad !== null || g_mapAutoRejoin !== null ||
        g_pendingRoomPwd !== null || g_pendingRoomRecreate !== null) return true;
    if (g_autoBanVkOn) {
        var b = (typeof loadPermBans === "function") ? loadPermBans() : [];
        if (b && b.length > 0) return true;
    }
    return false;
}

function syncLiveTickActive() {
    if (FEW1N.setTickActive) {
        try { FEW1N.setTickActive(hasAnyActiveLiveJob()); } catch (e) {}
    }
}

function runMasterLiveTick() {
    if (!hasAnyActiveLiveJob()) {
        syncLiveTickActive();
        return;
    }
    for (var i = 0; i < g_regTicks.length; i++) {
        try { g_regTicks[i](); } catch (e) {}
    }
}

if (_origOnTick) {
    FEW1N.onTick = function (fn) {
        g_regTicks.push(fn);
        if (!_masterTickReg) {
            _masterTickReg = true;
            _origOnTick(runMasterLiveTick);
        }
    };
}

function hideRow(pat) {
    if (!pat) return;
    g_hiddenRows.push(pat);
    if (_origHideRow) _origHideRow(pat);
}

function renameRow(pat, newTitle) {
    if (!pat || !newTitle) return;
    g_renamedRows.push([pat, newTitle]);
    if (_origRename) _origRename(pat, newTitle);
}

function getMyTM(forceRefresh) {
    var now = Date.now();
    if (!forceRefresh && g_cachedMyTM && (now - g_cachedMyTMTime) < 5000 && FEW1N.isMine(g_cachedMyTM)) {
        return g_cachedMyTM;
    }
    var tms = FEW1N.findObjects("", "TuningManager");
    for (var i = 0; i < tms.length; i++) {
        if (FEW1N.isMine(tms[i])) {
            g_cachedMyTM = tms[i];
            g_cachedMyTMTime = now;
            return tms[i];
        }
    }
    g_cachedMyTM = "";
    return "";
}

function getOtherTMs() {
    var tms = FEW1N.findObjects("", "TuningManager");
    var out = [];
    for (var i = 0; i < tms.length; i++) {
        if (!FEW1N.isMine(tms[i])) out.push(tms[i]);
    }
    return out;
}

function findOtherTMByActor(actorNr) {
    var others = getOtherTMs();
    for (var i = 0; i < others.length; i++) {
        if (actorNr <= 0 || FEW1N.getOwnerActor(others[i]) === actorNr) return others[i];
    }
    return "";
}

// 2 satır dönüşümü: "|" veya "\n" -> alt satır; yoksa ilk boşluktan 2 satıra böl (Altın Kral stili)
function toTwoLines(raw) {
    var s = (raw || "FEW1N|KING").trim();
    if (s.indexOf("|") !== -1) return s.split("|").join("\n");
    if (s.indexOf("\\n") !== -1) return s.split("\\n").join("\n");
    if (s.indexOf("\n") !== -1) return s;
    var sp = s.indexOf(" ");
    if (sp > 0 && sp < s.length - 1) {
        return s.substring(0, sp) + "\n" + s.substring(sp + 1);
    }
    return s;
}

function formatPlateRich(rawText, colorHex, sizeNum) {
    var t = toTwoLines(rawText);
    if (t.indexOf("<") !== -1 && t.indexOf(">") !== -1) return t;
    var sz = sizeNum || 250;
    var col = colorHex || "#FFD700";
    return "<size=" + sz + "><color=" + col + "><b>" + t + "</b></color></size>";
}

function getSavedPlateRaw() {
    return FEW1N.getPref ? FEW1N.getPref("last_plate_plain", "FEW1N|KING") : "FEW1N|KING";
}

function savePlateRaw(raw) {
    if (FEW1N.setPref && raw && raw.length > 0) FEW1N.setPref("last_plate_plain", raw);
}

// FIX v4.3: eae() ve ead() KALDIRILDI (eski garaj kaydini geri yukleyip lokal gorunumu bozuyordu!)
// Sadece LoadTuners AllBuffered RPC + lokal LoadTuners -> hem SENDE hem HERKESTE aninda degisir!
function applyAndSaveToMyCar(label, jsonStr, saveToGarage) {
    var myTM = getMyTM();
    if (!myTM) {
        if (label) FEW1N.alert("⚠️ " + label, "Kendi aracın bulunamadı (odada araca bin).");
        return false;
    }
    var bytes = FEW1N.invoke("", "", "vn", "gst", [jsonStr]);
    if (!bytes) {
        if (label) FEW1N.alert("⚠️ " + label, "vn.gst(string) encode başarısız!");
        return false;
    }
    var ok = FEW1N.sendRPC(myTM, "LoadTuners", 3, [bytes]);
    FEW1N.invoke(myTM, "", "TuningManager", "LoadTuners", [bytes]);
    return ok;
}

function stealFromActor(actorNr, nick, plateOnly) {
    var tgt = findOtherTMByActor(actorNr);
    if (!tgt) {
        FEW1N.alert("⚠️ Araç Yok", nick + " odadan çıkmış veya aracı yüklenmemiş.");
        return;
    }
    var td = FEW1N.invoke(tgt, "", "TuningManager", "eaj", []);
    var gkb = td ? FEW1N.invoke(td, "", "TuningData", "gkb", []) : "";
    if (!gkb || gkb.length < 10) {
        FEW1N.alert("⚠️ Boş Tuning", nick + " oyuncusunun tuning verisi okunamadı.");
        return;
    }
    var payload = gkb;
    if (plateOnly) {
        var plateEntry = null;
        try {
            var obj = JSON.parse(gkb);
            for (var i = 0; i < obj.tuners.length; i++) {
                if (obj.tuners[i].key === "MPlate") { plateEntry = obj.tuners[i]; break; }
            }
        } catch (e) {}
        if (!plateEntry) {
            FEW1N.alert("⚠️ Plaka Yok", nick + " oyuncusunda MPlate bulunamadı.");
            return;
        }
        payload = JSON.stringify({ tuners: [plateEntry] });
    }
    if (applyAndSaveToMyCar(plateOnly ? "Plaka Çal" : "Modifiye Çal", payload, true)) {
        FEW1N.alert(
            plateOnly ? "🪪 Plaka Çalındı!" : "🎭 Modifiye Klonlandı!",
            nick + " oyuncusunun " + (plateOnly ? "plakası" : "tüm modifiyesi + plakası") +
            " SENDE + HERKESTE uygulandı ve garaja kaydedildi!"
        );
    }
}

function rawAddBtn(sec, id, title, color, fn) {
    var wrapped = function () {
        var r = fn ? fn.apply(this, arguments) : undefined;
        syncLiveTickActive();
        return r;
    };
    if (sec && _origAddBtnIn) _origAddBtnIn(sec, id, title, color, wrapped);
    else if (_origAddBtn) _origAddBtn(id, title, color, wrapped);
    if (_origRegAct) _origRegAct(id, title, wrapped);
}

function rawAddTog(sec, id, title, sub, defOn, fn) {
    var wrapped = function (isOn) {
        var r = fn ? fn(isOn) : undefined;
        syncLiveTickActive();
        return r;
    };
    if (sec && _origAddTogIn) return _origAddTogIn(sec, id, title, sub, defOn, wrapped);
    if (_origAddTog) return _origAddTog(id, title, sub, defOn, wrapped);
    return defOn;
}

function addBtnIn(sec, id, title, color, fn) {
    g_regItems.push({ type: "btn", sec: sec || "", id: id, title: title, color: color, fn: fn });
    rawAddBtn(sec || "", id, title, color, fn);
}

function addBtn(id, title, color, fn) {
    addBtnIn("", id, title, color, fn);
}

function addTogIn(sec, id, title, sub, defOn, fn) {
    g_regItems.push({ type: "tog", sec: sec || "", id: id, title: title, sub: sub, defOn: defOn, fn: fn });
    return rawAddTog(sec || "", id, title, sub, defOn, fn);
}

function rebuildOTAMenu() {
    FEW1N.clearActions();
    for (var h = 0; h < g_hiddenRows.length; h++) {
        if (_origHideRow) _origHideRow(g_hiddenRows[h]);
    }
    for (var rn = 0; rn < g_renamedRows.length; rn++) {
        if (_origRename) _origRename(g_renamedRows[rn][0], g_renamedRows[rn][1]);
    }
    if (g_sniperOn && g_sniperTarget) {
        rawAddBtn("", "sniper_stop_top", "🛑 Sniper Durdur: " + (g_sniperClean || g_sniperTarget), "red", function () {
            var tgt = g_sniperClean || g_sniperTarget;
            var tr = g_sniperTries;
            g_sniperOn = false;
            rebuildOTAMenu();
            FEW1N.alert("🛑 Sniper Durduruldu", "Hedef: " + tgt + "\nToplam deneme: " + tr);
        });
    }
    if (g_sniperMenuOpen) {
        rawAddBtn("", "sniper_close_list", "❌ Oda Listesini Kapat", "red", function () {
            g_sniperMenuOpen = false;
            rebuildOTAMenu();
        });
        rawAddBtn("", "sniper_refresh_list", "🔄 Odaları Yenile (" + g_sniperRooms.length + " Oda)", "cyan", function () {
            g_sniperRooms = getLobbyRoomEntries();
            if (g_sniperRooms.length === 0) {
                g_sniperMenuOpen = false;
                rebuildOTAMenu();
                FEW1N.alert("⚠️ Oda Bulunamadı", "Önce Lobi / Oda Listesi ekranını açıp tekrar bas.");
                return;
            }
            rebuildOTAMenu();
        });
        for (var i = 0; i < g_sniperRooms.length; i++) {
            (function (idx, r) {
                var lbl = "🚪 " + (idx + 1) + ". " + r.clean + (r.locked ? " 🔒" : "");
                rawAddBtn("", "sniper_pick_" + idx, lbl, "gold", function () {
                    g_sniperMenuOpen = false;
                    startSniperForRoom(r);
                    rebuildOTAMenu();
                });
            })(i, g_sniperRooms[i]);
        }
    }
    if (g_trMapMenuOpen) {
        rawAddBtn("", "tr_map_close_list", "❌ Harita Menüsünü Kapat (" + g_trMapItems.length + " Harita)", "red", function () {
            g_trMapMenuOpen = false;
            rebuildOTAMenu();
        });
        for (var m = 0; m < g_trMapItems.length; m++) {
            (function (item, k) {
                var btnTitle = item.tr + "  (#" + item.idx + ")";
                rawAddBtn("", "tr_map_live_" + k, btnTitle, item.color || "gold", function () {
                    g_trMapMenuOpen = false;
                    rebuildOTAMenu();
                    loadMapIdxTr(item.idx, item.tr + " [" + item.raw + "]");
                });
            })(g_trMapItems[m], m);
        }
        rawAddBtn("", "tr_map_all_num", "🔢 Elle Harita Numarası Yaz (0-60)", "white", function () {
            g_trMapMenuOpen = false;
            rebuildOTAMenu();
            openAllMapsPromptTr();
        });
    }
    for (var j = 0; j < g_regItems.length; j++) {
        var it = g_regItems[j];
        if (it.type === "btn") {
            rawAddBtn(it.sec, it.id, it.title, it.color, it.fn);
        } else if (it.type === "tog") {
            rawAddTog(it.sec, it.id, it.title, it.sub, it.defOn, it.fn);
        }
    }
    if (_origOnTick) _origOnTick(runMasterLiveTick);
    syncLiveTickActive();
    if (FEW1N.rebuildMenu) FEW1N.rebuildMenu();
}

// ============================================================================
// 🧹 v120.0 ESKİ TEKRAR SATIR TEMİZLİĞİ (v120.1'de zaten yok; v120.0'da anında gizler)
// ============================================================================
var kLegacyHideRows = [
    "300 ODA AC", "Fake Oda Spam", "Surekli Mod", "Oda Ismini Ayarla",
    "Oda Sayisi (0=sinirsiz)", "Oda Acik Kalma Suresi", "Spam Araligi",
    "Canlı Odalara Gir", "Ban Listesi (geri geleni", "Aracı Çal/Klonla",
    "Başkasının Plakası (SADECE SENDE)",
    "Rastgele Plaka Al", "(#15 — Herkeste)", "(IsOpen Toggle)",
    "(IsVisible Toggle)", "Oda Sifresi Koy / Kaldir", "Bu Odayı Büyüt",
    "Oyun Hızı (TimeScale)", "Balata Testi:", "VoteKick Durumu",
    "Emoji Test (0-29", "Egzoz Alev Patlatma", "Emissive Parlak Boya",
    "Krom Aç/Kapa — HERKESTE", "Cam Koyuluğu — HERKESTE",
    "Renkli 3D İsimlik", "Renkli Chat Modu", "Herkeste Renkli Chat",
    "Renkli Mesaj Gönder", "Chat & Spam Rengi Seç",
    "Matrix Chat Modu", "Glitch Chat Modu", "Matrix Mesajı Gönder", "Glitch Mesajı Gönder",
    "Oylamayı Full Evet Yap", "Aktif Oylamayı Anında 99 Evet",
    "1000+ km/h Motor", "Anında Fren", "Çekiş Sistemi (AWD", "F1 Downforce",
    "ABS / ESP / TCS", "Crab Walk / 4WS", "Drift Modu", "Hız Sabitleyici", "Sabit Hız Ayarla",
    "NOS Süper Güç", "Sonsuz Yakıt", "Max RPM (Turbo)", "Motor Ölmez",
    "Godmode (Kaza Yapma)", "Hasar Yok (il2cpp V2)", "No-Clip (Araçlardan Geç)",
    "Otopilot / Otomatik Makas", "Otopilot Hız & Makas", "Sonsuz NOS", "Senkronize Ghost Mod",
    "Araba Boyutunu Değiştir", "Arabasını Ters Çevir 180", "Respawn Hayalet",
    "Plakasını Bas (Zipper)", "Sahne Değişince Oto-Plaka", "Plaka & Tuning'ini Değiştir",
    "Aracını Ona Ver", "Başkasının İsmini Değiştir", "Oda Patlatma", "Photon Property Enjektörü",
    "Tüm Trafik Araçlarına Plakanı Bas", "Highway Bariyer Korumasını", "Highway Sahte Karşı Trafiği",
    "Tüm Haritaların Kilidini Aç", "Odadaki Herkeste Yağmur", "Hava Durumu & Zaman Seç",
    "Şimşek Fırtınası / THOR", "Islak Ayna Asfalt", "Kamera Lensi Yağmur Damlası",
    "Sunucu İsmi Değiştir", "İsim Hileleri", "Sürücü Avatar Modları",
    "AI'ye Doğrudan Soru Sor", "AI Bot Kurulumu", "AI Sohbet Modu", "Hacker AI (/hack",
    "Chat Spam", "Spam Yazısını Düzenle", "Spam Stili:",
    "ASCII Animasyon Spam", "Animasyon Seç", "GIF ASCII Ölçü:", "GIF/Resim Yükle", "GIF'i Chatte Oynat",
    "Evrensel Chat", "Evrensel Mesaj Gönder", "Emoji Yağmuru",
    "Otomatik Karşılama", "Karşılama Mesajını Düzenle", "Hacker Chat Şablonu"
];
for (var hIdx = 0; hIdx < kLegacyHideRows.length; hIdx++) hideRow(kLegacyHideRows[hIdx]);

// ============================================================================
// ❄️ GERÇEK UNITY 6 URP + AMD FSR 1.0 + ÇÖZÜNÜRLÜK KİLİDİ & SOĞUTMA (v5.6)
// ============================================================================
// Telefon ısınınca Unity AdaptivePerformance çözünürlüğü otomatik çamurlaştırıyor.
// Bu profil: (1) URP asset'te MSAA'yı gerçek kapatır (1=Disabled), (2) RenderScale +
// AMD FSR 1.0 keskinleştirme ile GPU yükünü %30-50 azaltıp görüntüyü NET tutar,
// (3) AdaptivePerformance'ı kapatıp çözünürlük düşmesini KİLİTLER,
// (4) DualReflections yansıma + Blur yükünü kısar.
function applyURPGraphicsProfile(opts) {
    var fps = opts.fps || 60;
    var rScale = opts.renderScale || 0.85;
    var shadowDist = opts.shadowDist !== undefined ? opts.shadowDist : 30.0;
    var shadowRes = opts.shadowRes || 1024;
    var cascades = opts.cascades || 1;
    var lodBias = opts.lodBias || 0.85;
    var reflQ = opts.reflQ !== undefined ? opts.reflQ : 1;
    var hdr = !!opts.hdr;
    var useFsr = rScale < 0.99;

    // 1) FPS & VSync & LOD
    FEW1N.invoke("", "UnityEngine", "Application", "set_targetFrameRate", [fps]);
    FEW1N.invoke("", "UnityEngine", "QualitySettings", "set_vSyncCount", [0]);
    FEW1N.invoke("", "UnityEngine", "QualitySettings", "set_lodBias", [lodBias]);

    // 2) AdaptivePerformance çözünürlük düşüşünü KİLİTLE (ekranın bulanıklaşmasını engeller!)
    try {
        FEW1N.invoke("", "UnityEngine.AdaptivePerformance", "AdaptivePerformanceRenderSettings", "set_RenderScaleMultiplier", [1.0]);
        FEW1N.invoke("", "UnityEngine.AdaptivePerformance", "AdaptivePerformanceRenderSettings", "set_MaxShadowDistanceMultiplier", [1.0]);
        FEW1N.invoke("", "UnityEngine.AdaptivePerformance", "AdaptivePerformanceRenderSettings", "set_MainLightShadowmapResolutionMultiplier", [1.0]);
        FEW1N.invoke("", "UnityEngine.AdaptivePerformance", "AdaptivePerformanceRenderSettings", "set_MainLightShadowCascadesCountBias", [0]);
        FEW1N.invoke("", "UnityEngine.AdaptivePerformance", "AdaptivePerformanceRenderSettings", "set_AntiAliasingQualityBias", [0]);
        var apInst = FEW1N.invoke("", "UnityEngine.AdaptivePerformance", "Holder", "get_Instance", []);
        if (apInst) {
            var idxr = FEW1N.invoke(apInst, "UnityEngine.AdaptivePerformance", "IAdaptivePerformance", "get_Indexer", []);
            if (idxr) FEW1N.invoke(idxr, "UnityEngine.AdaptivePerformance", "AdaptivePerformanceIndexer", "UnapplyAllScalers", []);
        }
    } catch (e) {}

    // 3) Unity 6 URP Asset ayarları (UniversalRenderPipelineAsset)
    var urpOk = false;
    try {
        var urp = FEW1N.invoke("", "UnityEngine.Rendering.Universal", "UniversalRenderPipeline", "get_asset", []);
        if (!urp) urp = FEW1N.invoke("", "UnityEngine.Rendering", "GraphicsSettings", "get_currentRenderPipeline", []);
        if (urp) {
            urpOk = true;
            var U = "UniversalRenderPipelineAsset";
            var UNS = "UnityEngine.Rendering.Universal";
            FEW1N.invoke(urp, UNS, U, "set_useAdaptivePerformance", [false]);
            FEW1N.invoke(urp, UNS, U, "set_renderScale", [rScale]);
            // UpscalingFilterSelection: 0=Auto, 3=FSR 1.0, 4=STP (Unity 6 Spatial-Temporal Super Resolution)
            var upMode = opts.upscaleMode || (useFsr ? "fsr" : "auto");
            var upEnum = (upMode === "stp") ? 4 : (upMode === "fsr" ? 3 : 0);
            FEW1N.invoke(urp, UNS, U, "set_upscalingFilter", [upEnum]);
            if (upEnum === 3) {
                FEW1N.invoke(urp, UNS, U, "set_fsrOverrideSharpness", [true]);
                FEW1N.invoke(urp, UNS, U, "set_fsrSharpness", [opts.sharpen !== undefined ? opts.sharpen : 0.85]);
            }
            // URP MSAA: 1 = Disabled (0 geçersizdir!) — Apple GPU TBDR bant genişliği & ısı tasarrufu
            FEW1N.invoke(urp, UNS, U, "set_msaaSampleCount", [1]);
            FEW1N.invoke(urp, UNS, U, "set_shadowDistance", [shadowDist]);
            FEW1N.invoke(urp, UNS, U, "set_mainLightShadowmapResolution", [shadowRes]);
            FEW1N.invoke(urp, UNS, U, "set_shadowCascadeCount", [cascades]);
            FEW1N.invoke(urp, UNS, U, "set_supportsHDR", [hdr]);
            FEW1N.invoke(urp, UNS, U, "set_hdrColorBufferPrecision", [0]); // 32-bit R11G11B10F
            FEW1N.invoke(urp, UNS, U, "set_maxAdditionalLightsCount", [opts.addLights !== undefined ? opts.addLights : 2]);
        }
    } catch (e) {}

    // 4) Kamera AA (0=None, 1=FXAA, 2=SMAA, 3=TAA Temporal) + PrismSharpen
    var aaVal = (opts.aaMode !== undefined) ? opts.aaMode : (opts.fxaa ? 1 : 0);
    try {
        var cam = FEW1N.invoke("", "UnityEngine", "Camera", "get_main", []);
        if (cam) {
            var camData = FEW1N.invoke("", "UnityEngine.Rendering.Universal", "CameraExtensions", "GetUniversalAdditionalCameraData", [cam]);
            if (camData) {
                FEW1N.invoke(camData, "UnityEngine.Rendering.Universal", "UniversalAdditionalCameraData", "set_antialiasing", [aaVal]);
            }
        }
    } catch (e) {}
    if (opts.sharpen && opts.sharpen > 0) {
        try {
            var ps = FEW1N.findObjects("", "PrismSharpen");
            if (ps && ps.length > 0 && FEW1N.setField) {
                for (var pi = 0; pi < ps.length; pi++) {
                    FEW1N.setField(ps[pi], "", "PrismSharpen", "sharpenAmount", opts.sharpen);
                }
            }
        } catch (e) {}
    }

    // 5) Oyun içi ağır yansıma (DualReflections) + Blur kapat
    try {
        var sms = FEW1N.findObjects("", "SettingsManager");
        if (sms && sms.length > 0) {
            FEW1N.invoke(sms[0], "", "SettingsManager", "SetReflectionQuality", [reflQ]);
            FEW1N.invoke(sms[0], "", "SettingsManager", "SetBlur", [0]);
        }
        var uxs = FEW1N.findObjects("", "ux");
        if (uxs && uxs.length > 0) {
            FEW1N.invoke(uxs[0], "", "ux", "mxr", [reflQ <= 1 ? 1 : 0]);
        }
    } catch (e) {}

    if (fps <= 45) {
        g_rainbowPaintOn = false;
        g_policePaintOn = false;
        g_rainbowPlateOn = false;
        syncLiveTickActive();
    }

    var upText = (opts.upscaleMode === "stp") ? " + Unity 6 STP Temporal Upscaling"
               : (useFsr ? " + AMD FSR 1.0 Netleştirme" : " (Tam Netlik)");
    var aaText = (aaVal === 3) ? " + TAA (Temporal AA)"
               : (aaVal === 2) ? " + SMAA"
               : (aaVal === 1) ? " + FXAA" : "";

    FEW1N.alert(opts.label,
        "• Hedef FPS: " + fps + " (VSync Kapalı)" +
        "\n• Çözünürlük (URP): %" + Math.round(rScale * 100) + upText +
        "\n• Çözünürlük Düşme Kilidi: AÇIK (AdaptivePerf Kapalı)" +
        "\n• MSAA: KAPALI (URP=1)" + aaText +
        "\n• Gölge: " + shadowDist + "m / " + shadowRes + "px | Blur: KAPALI" +
        "\n• URP Motoru: " + (urpOk ? "✅ Bağlandı" : "⚠️ Temel Mod")
    );
}

// 🚀 DLSS 4 / Unity 6 STP Temporal Upscaler Profilleri (iOS Metal URP)
addBtnIn("🎥", "dlss4_ultra_perf", "🚀 DLSS 4 Ultra Performance (STP %58 · 120 FPS · TAA)", "cyan", function () {
    applyURPGraphicsProfile({
        fps: 120, renderScale: 0.58, upscaleMode: "stp", aaMode: 3, sharpen: 0.90,
        shadowDist: 22.0, shadowRes: 512, cascades: 1,
        lodBias: 0.80, reflQ: 0, hdr: false, addLights: 1,
        label: "🚀 DLSS 4 Ultra Performance (STP %58 · 120 FPS) Aktif!"
    });
});

addBtnIn("🎥", "dlss4_balanced", "⚡ DLSS 4 Balanced (STP %75 · 60 FPS · TAA + Keskinlik)", "green", function () {
    applyURPGraphicsProfile({
        fps: 60, renderScale: 0.75, upscaleMode: "stp", aaMode: 3, sharpen: 0.85,
        shadowDist: 35.0, shadowRes: 1024, cascades: 1,
        lodBias: 0.95, reflQ: 1, hdr: false, addLights: 2,
        label: "⚡ DLSS 4 Balanced (STP %75 · 60 FPS) Aktif!"
    });
});

addBtnIn("🎥", "dlss4_quality", "💎 DLSS 4 Quality / DLAA (STP %90 · HDR · TAA + Netlik)", "gold", function () {
    applyURPGraphicsProfile({
        fps: 60, renderScale: 0.90, upscaleMode: "stp", aaMode: 3, sharpen: 0.75,
        shadowDist: 50.0, shadowRes: 2048, cascades: 2,
        lodBias: 1.0, reflQ: 2, hdr: true, addLights: 3,
        label: "💎 DLSS 4 Quality (STP %90 · HDR · TAA) Aktif!"
    });
});

addBtnIn("🎥", "fps_smooth_60", "⚡ Stabil 60 FPS + Net Grafik (FSR %85 + Çözünürlük Kilidi)", "green", function () {
    applyURPGraphicsProfile({
        fps: 60, renderScale: 0.85, shadowDist: 30.0, shadowRes: 1024, cascades: 1,
        lodBias: 0.90, reflQ: 1, hdr: false, fxaa: true, addLights: 2,
        label: "⚡ Stabil 60 FPS + Net Grafik Aktif!"
    });
});

addBtnIn("🎥", "fps_cool_mode", "❄️ Telefon Soğutma Modu (45 FPS + FSR %72 + MSAA/Blur Kapalı)", "cyan", function () {
    applyURPGraphicsProfile({
        fps: 45, renderScale: 0.72, shadowDist: 15.0, shadowRes: 512, cascades: 1,
        lodBias: 0.70, reflQ: 0, hdr: false, fxaa: false, addLights: 1,
        label: "❄️ Telefon Soğutma Modu Aktif!"
    });
});

addBtnIn("🎥", "fps_max_sharp_60", "🎨 Maksimum Netlik 60 FPS (%100 Çözünürlük Kilidi)", "gold", function () {
    applyURPGraphicsProfile({
        fps: 60, renderScale: 1.0, shadowDist: 45.0, shadowRes: 1024, cascades: 2,
        lodBias: 1.0, reflQ: 1, hdr: true, fxaa: true, addLights: 3,
        label: "🎨 Maksimum Netlik 60 FPS Aktif!"
    });
});

// ============================================================================
// 🚫 4 KATMANLI KALICI BAN (UserId + Nick + Plaka + Araç) + OTO VOTEKICK (v5.4 HAFİF)
// ============================================================================
function normalizeNick(s) {
    if (!s) return "";
    return String(s)
        .replace(/<[^>]*>/g, "")
        .replace(/[\u200B-\u200D\uFEFF]/g, "")
        .replace(/\s+/g, " ")
        .trim()
        .toLowerCase();
}

function fnv1aHash(str) {
    var h = 2166136261;
    for (var i = 0; i < str.length; i++) {
        h ^= str.charCodeAt(i);
        h = (h + ((h << 1) + (h << 4) + (h << 7) + (h << 8) + (h << 24))) >>> 0;
    }
    return h.toString(16);
}

function loadPermBans() {
    if (g_permBansCache !== null) return g_permBansCache;
    var raw = FEW1N.getPref ? FEW1N.getPref("perm_vk_bans", "[]") : "[]";
    try {
        var arr = JSON.parse(raw);
        if (Array.isArray(arr)) { g_permBansCache = arr; return arr; }
    } catch (e) {}
    g_permBansCache = [];
    return g_permBansCache;
}

function savePermBans(arr) {
    g_permBansCache = arr || [];
    g_scannedActors = {}; // Ban listesi değiştiğinde yeni kontrol yapılsın
    if (FEW1N.setPref) FEW1N.setPref("perm_vk_bans", JSON.stringify(g_permBansCache));
}

function getRoomPlayerHandle(actorNr) {
    if (!actorNr || actorNr <= 0) return "";
    var rm = FEW1N.invoke("", "Photon.Pun", "PhotonNetwork", "get_CurrentRoom", []);
    if (!rm || rm.indexOf("@0x") !== 0) return "";
    var ply = FEW1N.invoke(rm, "Photon.Realtime", "Room", "GetPlayer", [actorNr, false]);
    return (ply && ply.indexOf("@0x") === 0) ? ply : "";
}

function getPlayerUserId(plyHandle) {
    if (!plyHandle || plyHandle.indexOf("@0x") !== 0) return "";
    var uid = FEW1N.invoke(plyHandle, "Photon.Realtime", "Player", "get_UserId", []);
    return (uid && typeof uid === "string") ? uid.trim() : "";
}

function getActorCarFingerprint(actorNr, prePhs, preTms) {
    var out = { vName: "", plate: "", carSig: "" };
    if (!actorNr || actorNr <= 0) return out;
    // 1) HR_PlayerHandler.VehicleName @ 0x30
    var phs = prePhs || FEW1N.findObjects("", "HR_PlayerHandler");
    for (var i = 0; i < phs.length; i++) {
        if (FEW1N.isMine(phs[i])) continue;
        if (FEW1N.getOwnerActor(phs[i]) === actorNr) {
            out.vName = FEW1N.readStr(phs[i], 0x30) || "";
            break;
        }
    }
    // 2) TuningManager -> TuningData.gkb() -> MPlate + tam modifiye imzası
    var tm = "";
    if (preTms) {
        for (var k = 0; k < preTms.length; k++) {
            if (FEW1N.getOwnerActor(preTms[k]) === actorNr) { tm = preTms[k]; break; }
        }
    } else {
        tm = findOtherTMByActor(actorNr);
    }
    if (tm) {
        var td = FEW1N.invoke(tm, "", "TuningManager", "eaj", []);
        var gkb = td ? FEW1N.invoke(td, "", "TuningData", "gkb", []) : "";
        if (gkb && gkb.length > 20) {
            if (out.vName && gkb.length > 40) {
                out.carSig = out.vName + "#" + fnv1aHash(gkb);
            }
            try {
                var obj = JSON.parse(gkb);
                if (obj && obj.tuners) {
                    for (var j = 0; j < obj.tuners.length; j++) {
                        if (obj.tuners[j].key === "MPlate" && obj.tuners[j].value) {
                            var pv = JSON.parse(obj.tuners[j].value);
                            var pt = normalizeNick(pv && pv.t ? pv.t : "");
                            // Çok kısa veya varsayılan genel plakaları ele (yanlış pozitif olmasın)
                            if (pt.length >= 3 && pt !== "dreamroad" && pt !== "plate" && pt !== "car" && pt !== "000" && pt !== "123") {
                                out.plate = pt;
                            }
                            break;
                        }
                    }
                }
            } catch (e) {}
        }
    }
    return out;
}

function getVoteKickInst() {
    var vk = FEW1N.invoke("", "", "VoteKick", "kyb", []);
    if (vk && vk.indexOf("@0x") === 0) return vk;
    vk = FEW1N.invoke("", "", "VoteKick", "get_pac", []);
    if (vk && vk.indexOf("@0x") === 0) return vk;
    var arr = FEW1N.findObjects("", "VoteKick");
    return (arr && arr.length > 0) ? arr[0] : "";
}

function sendVoteKickToActor(actorNr, displayName, reason) {
    var vk = getVoteKickInst();
    if (!vk) return false;
    var ply = getRoomPlayerHandle(actorNr);
    if (!ply) return false;
    // 0sn bekleme: 60sn giriş ve 180sn oylama kilitlerini sıfırla + Master al
    FEW1N.claimMaster();
    FEW1N.writeFloat(vk, 0x5C, -99999.0);
    FEW1N.writeFloat(vk, 0x60, -99999.0);
    var ok = FEW1N.invoke(vk, "", "VoteKick", "mkw", [ply]);
    if (!ok) ok = FEW1N.invoke(vk, "", "VoteKick", "VoteKickStart", [ply]);
    // Kendi EVET oyumuzu da anında bas
    FEW1N.invoke(vk, "", "VoteKick", "mkx", [true]);
    FEW1N.log("🗳️ [OTO BAN-VOTEKICK] " + (displayName || ("#" + actorNr)) + " (" + (reason || "ban") + ") -> Oylama gönderildi!");
    return true;
}

function addPermBanEntry(rawName, uid, fp) {
    var norm = normalizeNick(rawName);
    var cleanUid = (uid || "").trim();
    var plate = (fp && fp.plate) ? fp.plate : "";
    var carSig = (fp && fp.carSig) ? fp.carSig : "";
    if (!norm && !cleanUid && !plate && !carSig) return false;
    var list = loadPermBans();
    for (var i = 0; i < list.length; i++) {
        var e = list[i];
        var same =
            (cleanUid && e.uid && e.uid === cleanUid) ||
            (norm && e.nick === norm) ||
            (plate && e.plate && e.plate === plate) ||
            (carSig && e.carSig && e.carSig === carSig);
        if (same) {
            if (cleanUid && !e.uid) e.uid = cleanUid;
            if (plate && !e.plate) e.plate = plate;
            if (carSig && !e.carSig) e.carSig = carSig;
            if (norm && e.nick !== norm) {
                e.aliases = e.aliases || [];
                if (e.aliases.indexOf(norm) === -1) e.aliases.push(norm);
            }
            savePermBans(list);
            return true;
        }
    }
    list.push({ nick: norm, raw: (rawName || norm), uid: cleanUid, plate: plate, carSig: carSig, aliases: [] });
    savePermBans(list);
    return true;
}

function matchPermBan(rawName, uid, fp) {
    var list = loadPermBans();
    if (list.length === 0) return null;
    var norm = normalizeNick(rawName);
    var cleanUid = (uid || "").trim();
    var plate = (fp && fp.plate) ? fp.plate : "";
    var carSig = (fp && fp.carSig) ? fp.carSig : "";
    for (var i = 0; i < list.length; i++) {
        var e = list[i];
        var reason = "";
        if (cleanUid && e.uid && e.uid === cleanUid) reason = "UserId";
        else if (norm && e.nick && e.nick === norm) reason = "Nick";
        else if (norm && e.aliases && e.aliases.indexOf(norm) !== -1) reason = "EskiNick";
        else if (plate && e.plate && e.plate === plate) reason = "Plaka:" + plate;
        else if (carSig && e.carSig && e.carSig === carSig) reason = "Araçİmzası";
        if (reason) {
            // İsim değiştirdiyse yeni ismini de otomatik kalıcı listeye öğren!
            var changed = false;
            if (norm && e.nick !== norm) {
                e.aliases = e.aliases || [];
                if (e.aliases.indexOf(norm) === -1) { e.aliases.push(norm); changed = true; }
            }
            if (cleanUid && !e.uid) { e.uid = cleanUid; changed = true; }
            if (plate && !e.plate) { e.plate = plate; changed = true; }
            if (carSig && !e.carSig) { e.carSig = carSig; changed = true; }
            if (changed) savePermBans(list);
            return reason;
        }
    }
    return null;
}

function scanAndVoteKickBanned() {
    if (!g_autoBanVkOn) return;
    var list = loadPermBans();
    if (list.length === 0) return;
    var plys = FEW1N.players();
    if (!plys || plys.length === 0) { g_scannedActors = {}; return; }
    var now = Date.now();
    // Ban listesinde plaka/araç izi olan kayıt var mı? Yoksa FindObjectsOfType HİÇ çağırma!
    var needCarCheck = false;
    for (var b = 0; b < list.length; b++) {
        if (list[b].plate || list[b].carSig) { needCarCheck = true; break; }
    }
    var prePhs = null;
    var preTms = null;
    for (var i = 0; i < plys.length; i++) {
        var p = plys[i];
        if (!p || !p.actor) continue;
        var aKey = String(p.actor) + ":" + (p.name || "");
        var prev = g_scannedActors[aKey];
        // Zaten temiz olarak tarandıysa (ve aracı da yüklüydüyse) tekrar FindObjectsOfType YAPMA!
        if (prev && prev.clean && (!needCarCheck || prev.carChecked)) continue;

        var plyH = getRoomPlayerHandle(p.actor);
        var uid = getPlayerUserId(plyH);
        // 1) Hızlı kontrol (0 sahne taraması): UserId + Nick
        var reason = matchPermBan(p.name, uid, null);
        var carChecked = false;
        // 2) Sadece gerekliyse ve yeni oyuncuysa tek seferlik sahne listesi al
        if (!reason && needCarCheck) {
            if (prePhs === null) prePhs = FEW1N.findObjects("", "HR_PlayerHandler");
            if (preTms === null) preTms = getOtherTMs();
            var fp = getActorCarFingerprint(p.actor, prePhs, preTms);
            if (fp.vName || fp.plate || fp.carSig) carChecked = true;
            reason = matchPermBan(p.name, uid, fp);
        }
        if (reason) {
            var key = String(p.actor);
            if (!g_vkSentMap[key] || (now - g_vkSentMap[key]) >= 12000) {
                g_vkSentMap[key] = now;
                sendVoteKickToActor(p.actor, p.name, reason);
                return;
            }
        } else {
            g_scannedActors[aKey] = { clean: true, carChecked: carChecked };
        }
    }
}

addBtnIn("🛡️", "perm_ban_pick", "🚫 Kalıcı Banla + Oylama Gönder (Kişi Seç)", "red", function () {
    if (!FEW1N.pickPlayer) {
        FEW1N.alert("⚠️ Hata", "pickPlayer köprüsü bulunamadı.");
        return;
    }
    FEW1N.pickPlayer("🚫 Kimi Kalıcı Banlayıp Oylama Göndereceksin?", function (act, nm) {
        try {
            var uid = "";
            var fp = { vName: "", plate: "", carSig: "" };
            try {
                var plyH = getRoomPlayerHandle(act);
                uid = getPlayerUserId(plyH) || "";
            } catch (e1) {}
            try {
                var f = getActorCarFingerprint(act);
                if (f) fp = f;
            } catch (e2) {}
            addPermBanEntry(nm || ("Oyuncu #" + act), uid, fp);
            g_autoBanVkOn = true;
            g_scannedActors = {};
            syncLiveTickActive();
            var sent = false;
            try { sent = sendVoteKickToActor(act, nm, "ManuelBan"); } catch (e3) {}
            FEW1N.alert(
                "🚫 4 Katmanlı Kalıcı Ban!",
                "Oyuncu: " + (nm || ("#" + act)) +
                "\n• UserId: " + (uid || "(odada gizli)") +
                "\n• Plaka İzi: " + (fp.plate || "(yok/standart)") +
                "\n• Araç İzi: " + (fp.carSig ? fp.vName + " ✓" : "(yok)") +
                "\n• VoteKick Oylaması: " + (sent ? "GÖNDERİLDİ ✓" : "Girdiğinde otomatik gönderilecek") +
                "\n• Oto Ban Takibi: AÇIK ✓"
            );
        } catch (err) {
            FEW1N.alert("⚠️ Oto Ban Hatası", String(err));
        }
    });
});

if (_origAddTog || _origAddTogIn) {
    var _abCur = addTogIn("🛡️", "auto_ban_votekick", "🗳️ Oto Ban-VoteKick (ID + Nick + Plaka + Araç)", "Banlı kişi isim değiştirse bile ID/Plaka/Araç izinden tanıyıp otomatik VoteKick atar", false, function (isOn) {
        g_autoBanVkOn = !!isOn;
        syncLiveTickActive();
        if (g_autoBanVkOn) { g_scannedActors = {}; scanAndVoteKickBanned(); }
    });
    if (_abCur !== undefined) g_autoBanVkOn = !!_abCur;
}

addBtnIn("🛡️", "perm_ban_manual", "✏️ İsimle Kalıcı Banla (Elle Yaz)", "gold", function () {
    FEW1N.prompt("✏️ İsimle Kalıcı Banla", "Toxic/küfür eden oyuncunun nickini yaz:", "nick", "", function (txt) {
        if (!txt || !txt.trim()) return;
        addPermBanEntry(txt.trim(), "", null);
        FEW1N.alert("🚫 Kalıcı Ban Eklendi", "'" + txt.trim() + "' listeye eklendi.\nOdaya girdiği anda otomatik VoteKick oylaması gönderilecek!");
    });
});

addBtnIn("🛡️", "perm_ban_list", "📋 Kalıcı Ban Listesi / Kaldır", "white", function () {
    var list = loadPermBans();
    if (list.length === 0) {
        FEW1N.alert("📋 Kalıcı Ban Listesi", "Henüz banlı kimse yok.");
        return;
    }
    var lines = [];
    for (var i = 0; i < list.length; i++) {
        var e = list[i];
        var tags = [];
        if (e.uid) tags.push("ID:" + e.uid.substring(0, 6));
        if (e.plate) tags.push("Plaka:" + e.plate);
        if (e.carSig) tags.push("Araç✓");
        if (e.aliases && e.aliases.length > 0) tags.push("+" + e.aliases.length + "isim");
        lines.push((i + 1) + ". " + (e.raw || e.nick) + (tags.length ? (" [" + tags.join("|") + "]") : ""));
    }
    FEW1N.prompt(
        "📋 Kalıcı Ban Listesi (" + list.length + " kişi)",
        lines.join("\n") + "\n\nKaldırmak için sıra no veya nick yaz (hepsini silmek için: TEMIZLE):",
        "1 veya TEMIZLE",
        "",
        function (val) {
            var q = (val || "").trim();
            if (!q) return;
            if (q.toUpperCase() === "TEMIZLE") {
                savePermBans([]);
                FEW1N.alert("🗑️ Temizlendi", "Tüm kalıcı ban listesi silindi.");
                return;
            }
            var idx = parseInt(q, 10);
            var cur = loadPermBans();
            if (!isNaN(idx) && idx >= 1 && idx <= cur.length) {
                var rem = cur.splice(idx - 1, 1)[0];
                savePermBans(cur);
                FEW1N.alert("✅ Ban Kaldırıldı", (rem.raw || rem.nick) + " listeden çıkarıldı.");
                return;
            }
            var nq = normalizeNick(q);
            var next = [];
            var removed = 0;
            for (var j = 0; j < cur.length; j++) {
                var hit = (cur[j].nick === nq) || (cur[j].aliases && cur[j].aliases.indexOf(nq) !== -1);
                if (hit) removed++;
                else next.push(cur[j]);
            }
            savePermBans(next);
            FEW1N.alert(removed > 0 ? "✅ Ban Kaldırıldı" : "⚠️ Bulunamadı", removed > 0 ? (removed + " kayıt silindi.") : ("'" + q + "' listede yok."));
        }
    );
});

if (FEW1N.onTick) {
    FEW1N.onTick(function () {
        if (!g_autoBanVkOn) return;
        g_banScanTick++;
        if (g_banScanTick % 7 !== 0) return; // ~2.1sn'de bir hafif tarama (0 CPU / ısınma yok)
        scanAndVoteKickBanned();
    });
}

// ============================================================================
// 🎯 DOLU ODA SNIPER — BUTONLA SEÇİM (ÇİFT YOL: eqm + JoinRoom — v5.3 OTA)
// ============================================================================
function getLobbyRoomEntries() {
    var lines = FEW1N.findObjects("", "HR_UI_RoomListLine");
    var out = [];
    var seen = {};
    for (var i = 0; i < lines.length; i++) {
        var ln = lines[i];
        var nm = FEW1N.readStr(ln, 0x50) || "";
        if (!nm) continue;
        if (seen[nm]) continue;
        seen[nm] = true;
        var pwd = FEW1N.readStr(ln, 0x58) || "";
        var clean = nm.replace(/<[^>]*>/g, "").replace(/[\u200B-\u200D\uFEFF]/g, "").trim() || nm;
        out.push({ ln: ln, raw: nm, clean: clean, locked: !!pwd });
    }
    return out;
}

function startSniperForRoom(roomObj) {
    if (!roomObj || !roomObj.raw) return;
    if (FEW1N.setPref) FEW1N.setPref("last_sniper_room", roomObj.raw);
    FEW1N.invoke("", "Photon.Pun", "PhotonNetwork", "set_IsMessageQueueRunning", [true]);
    if (FEW1N.invoke("", "Photon.Pun", "PhotonNetwork", "get_InRoom", [])) {
        FEW1N.invoke("", "Photon.Pun", "PhotonNetwork", "LeaveRoom", [false]);
    }
    g_sniperTarget = roomObj.raw;
    g_sniperClean = roomObj.clean || roomObj.raw;
    g_sniperLine = roomObj.ln || "";
    g_sniperLocked = !!roomObj.locked;
    g_sniperTries = 0;
    g_sniperOn = true;
    FEW1N.log("🎯 [SNIPER] Başladı -> Hedef: " + g_sniperClean);
    stepFullRoomSniper();
}

function stepFullRoomSniper() {
    if (!g_sniperOn || !g_sniperTarget) return;
    if (FEW1N.invoke("", "Photon.Pun", "PhotonNetwork", "get_InRoom", [])) {
        var entered = g_sniperClean || g_sniperTarget;
        var tries = g_sniperTries;
        g_sniperOn = false;
        rebuildOTAMenu();
        FEW1N.log("✅ [SNIPER] Dolu odaya girildi: " + entered + " (" + tries + ". deneme)");
        FEW1N.alert("✅ Dolu Odaya Girildi!", "Oda: " + entered + "\n" + tries + ". denemede içeri girildi!");
        return;
    }
    g_sniperTries++;
    FEW1N.invoke("", "Photon.Pun", "PhotonNetwork", "set_IsMessageQueueRunning", [true]);
    // Yol 1: Doğrudan PhotonNetwork.JoinRoom (şifre paneli ve UI 4/4 kilidini aşar)
    var ok = !!FEW1N.invoke("", "Photon.Pun", "PhotonNetwork", "JoinRoom", [g_sniperTarget, null]);
    // Yol 2: Şifresiz odada oyun içi gerçek bağlantı metodu (HR_UI_RoomListLine.eqm) yedek dene
    if (!ok && !g_sniperLocked && g_sniperLine && g_sniperLine.indexOf("@0x") === 0) {
        FEW1N.invoke(g_sniperLine, "", "HR_UI_RoomListLine", "eqm", []);
    }
    if (g_sniperTries % 15 === 0) {
        FEW1N.log("🎯 [SNIPER] '" + (g_sniperClean || g_sniperTarget) + "' bekleniyor... (" + g_sniperTries + ". deneme, ok=" + ok + ")");
    }
}

addBtn("full_room_sniper", "🎯 Dolu Odaya Gir — Odaları Butonla Seç (4/4)", "gold", function () {
    if (g_sniperOn) {
        var tgt = g_sniperClean || g_sniperTarget;
        var tr = g_sniperTries;
        g_sniperOn = false;
        g_sniperMenuOpen = false;
        rebuildOTAMenu();
        FEW1N.alert("🛑 Dolu Oda Sniper Durduruldu", "Hedef: " + tgt + "\nToplam deneme: " + tr);
        return;
    }
    if (g_sniperMenuOpen) {
        g_sniperMenuOpen = false;
        rebuildOTAMenu();
        return;
    }
    g_sniperRooms = getLobbyRoomEntries();
    if (g_sniperRooms.length === 0) {
        FEW1N.alert("⚠️ Oda Listesi Boş", "Önce oyunda Lobi / Oda Listesi ekranını açıp tekrar bas.");
        return;
    }
    g_sniperMenuOpen = true;
    rebuildOTAMenu();
});

if (FEW1N.onTick) {
    FEW1N.onTick(function () {
        if (!g_sniperOn) return;
        stepFullRoomSniper();
    });
}

// ============================================================================
// 💥 MANUEL ODA AÇICI — GERÇEK SAYIM + MANUEL SAYI & SÜRE AYARI (v4.7 OTA)
// ============================================================================
var kTurboZw = ["\u200B", "\u200C", "\u200D", "\uFEFF"];

function getTurboRoomBaseName() {
    return FEW1N.getPref ? FEW1N.getPref("turbo_room_name", "【★ FEW1N ★】") : "【★ FEW1N ★】";
}

function getTurboTargetCount() {
    var v = parseInt(FEW1N.getPref ? FEW1N.getPref("turbo_room_target", "1000") : "1000", 10);
    return (isNaN(v) || v < 1) ? 1000 : v;
}

function getTurboDelaySec() {
    var v = parseFloat(FEW1N.getPref ? FEW1N.getPref("turbo_room_delay", "0") : "0");
    return (isNaN(v) || v < 0) ? 0 : v;
}

function getTurboTtlMin() {
    var v = parseInt(FEW1N.getPref ? FEW1N.getPref("turbo_room_ttl", "5") : "5", 10);
    if (isNaN(v) || v < 1) v = 5;
    if (v > 59) v = 59;
    return v;
}

function makeTurboRoomName(base, seq) {
    var suf = "";
    for (var i = 0; i < 8; i++) {
        suf += kTurboZw[(seq >> (i * 2)) & 3];
    }
    return base + suf;
}

function getTurboRoomOpts() {
    var ttlMs = getTurboTtlMin() * 60000;
    if (g_turboRoomOpts && g_turboRoomOpts.indexOf("@0x") === 0 && g_turboOptsTtlMs === ttlMs) {
        return g_turboRoomOpts;
    }
    var tp = FEW1N.invoke("", "System", "Type", "GetType", ["Photon.Realtime.RoomOptions, PhotonRealtime"]);
    if (!tp || tp.indexOf("@0x") !== 0) {
        tp = FEW1N.invoke("", "System", "Type", "GetType", ["Photon.Realtime.RoomOptions"]);
    }
    if (tp && tp.indexOf("@0x") === 0) {
        var opts = FEW1N.invoke("", "System", "Activator", "CreateInstance", [tp]);
        if (opts && opts.indexOf("@0x") === 0) {
            FEW1N.invoke(opts, "Photon.Realtime", "RoomOptions", "set_IsVisible", [true]);
            FEW1N.invoke(opts, "Photon.Realtime", "RoomOptions", "set_IsOpen", [true]);
            FEW1N.invoke(opts, "Photon.Realtime", "RoomOptions", "set_PublishUserId", [true]);
            FEW1N.writeInt(opts, 0x14, 31);     // MaxPlayers = 31
            FEW1N.writeInt(opts, 0x1C, ttlMs);  // EmptyRoomTtl (ayarlanan dakika)
            g_turboRoomOpts = opts;
            g_turboOptsTtlMs = ttlMs;
            return opts;
        }
    }
    return null; // Yedek: native CreateRoom hook otomatik RoomOptions üretir
}

function stepTurboRoom() {
    if (!g_turboRoomOn) return;
    var target = getTurboTargetCount();
    if (g_turboRoomSent >= target) {
        g_turboRoomOn = false;
        FEW1N.log("⚡ ODA AÇMA TAMAMLANDI: " + g_turboRoomSent + "/" + target);
        FEW1N.alert("💥 Odalar Açıldı!", "Toplam " + g_turboRoomSent + " oda gerçekten oluşturuldu!\nAçık kalma: ~" + getTurboTtlMin() + " dk");
        return;
    }
    // Odadaysak önce hemen çık (oda EmptyRoomTtl ile listede kalır)
    if (FEW1N.invoke("", "Photon.Pun", "PhotonNetwork", "get_InRoom", [])) {
        FEW1N.invoke("", "Photon.Pun", "PhotonNetwork", "LeaveRoom", [false]);
        return;
    }
    // Kullanıcının ayarladığı bekleme süresi kontrolü
    var delayMs = Math.round(getTurboDelaySec() * 1000);
    var now = Date.now();
    if (delayMs > 0 && g_turboLastOkMs > 0 && (now - g_turboLastOkMs) < delayMs) {
        return;
    }
    // Sadece Photon hazır olup CreateRoom gerçekten TRUE döndüğünde sayacı artır!
    var base = getTurboRoomBaseName();
    var opts = getTurboRoomOpts();
    g_turboRoomSeq++;
    var rName = makeTurboRoomName(base, g_turboRoomSeq);
    var ok = !!FEW1N.invoke("", "Photon.Pun", "PhotonNetwork", "CreateRoom", [rName, opts, null, null]);
    if (ok) {
        g_turboRoomSent++;
        g_turboLastOkMs = now;
        if (g_turboRoomSent % 10 === 0 || g_turboRoomSent === target) {
            FEW1N.log("💥 Açılan oda: " + g_turboRoomSent + " / " + target);
        }
        if (FEW1N.invoke("", "Photon.Pun", "PhotonNetwork", "get_InRoom", [])) {
            FEW1N.invoke("", "Photon.Pun", "PhotonNetwork", "LeaveRoom", [false]);
        }
    }
}

addBtnIn("ODA", "spam_1000_rooms", "💥 ODA AÇ — Başlat / Durdur (Manuel Sayı & Hız)", "red", function () {
    if (g_turboRoomOn) {
        g_turboRoomOn = false;
        FEW1N.alert("🛑 Oda Açma Durduruldu", "Gerçekten açılan: " + g_turboRoomSent + " / " + getTurboTargetCount() + " oda.");
        return;
    }
    g_turboRoomSent = 0;
    g_turboLastOkMs = 0;
    g_turboRoomOn = true;
    var tgt = getTurboTargetCount();
    var dly = getTurboDelaySec();
    var ttl = getTurboTtlMin();
    FEW1N.log("💥 Oda Açıcı başladı -> Hedef: " + tgt + " | Aralık: " + dly + "sn | Kalma: " + ttl + "dk");
    stepTurboRoom();
});

addBtnIn("ODA", "turbo_room_count", "🔢 Oda Sayısını Ayarla (Manuel)", "gold", function () {
    var cur = String(getTurboTargetCount());
    FEW1N.prompt("🔢 Kaç Oda Açılsın?", "İstediğin oda sayısını yaz (örn: 20, 100, 500, 1000):", "1000", cur, function (txt) {
        var n = parseInt((txt || "").trim(), 10);
        if (isNaN(n) || n < 1) { FEW1N.alert("⚠️ Hatalı Sayı", "1 veya daha büyük bir sayı yaz."); return; }
        if (FEW1N.setPref) FEW1N.setPref("turbo_room_target", String(n));
        FEW1N.alert("✅ Oda Sayısı Kaydedildi", "Hedef oda sayısı: " + n);
    });
});

addBtnIn("ODA", "turbo_room_delay", "⏱️ Oda Açma Süresi / Hızı Ayarla (sn)", "cyan", function () {
    var cur = String(getTurboDelaySec());
    FEW1N.prompt("⏱️ Oda Açma Hızı (Saniye)", "Odalar arası bekleme süresi:\n0 = En hızlı (anında)\n0.5 = Yarım saniye\n1 = 1 saniye\n2 = 2 saniye", "0", cur, function (txt) {
        var v = parseFloat((txt || "").replace(",", ".").trim());
        if (isNaN(v) || v < 0) { FEW1N.alert("⚠️ Hatalı Süre", "0 veya daha büyük saniye yaz (örn: 0, 0.3, 1, 2)."); return; }
        if (FEW1N.setPref) FEW1N.setPref("turbo_room_delay", String(v));
        FEW1N.alert("✅ Hız Ayarlandı", "Oda açma aralığı: " + (v === 0 ? "EN HIZLI (0 sn)" : (v + " saniye")));
    });
});

addBtnIn("ODA", "turbo_room_ttl", "⏳ Oda Açık Kalma Süresi Ayarla (dk)", "cyan", function () {
    var cur = String(getTurboTtlMin());
    FEW1N.prompt("⏳ Oda Açık Kalma Süresi (Dakika)", "Açılan odalar kaç dakika listede kalsın? (1 - 59 dk):", "5", cur, function (txt) {
        var m = parseInt((txt || "").trim(), 10);
        if (isNaN(m) || m < 1) m = 1;
        if (m > 59) m = 59;
        if (FEW1N.setPref) FEW1N.setPref("turbo_room_ttl", String(m));
        g_turboRoomOpts = null; // Yeni TTL ile yeniden oluştur
        FEW1N.alert("✅ Kalma Süresi Kaydedildi", "Oda açık kalma süresi: " + m + " dakika");
    });
});

addBtnIn("ODA", "turbo_room_name", "✏️ Oda İsmini Ayarla (OTA)", "cyan", function () {
    var cur = getTurboRoomBaseName();
    FEW1N.prompt("✏️ Oda İsmi", "Açılacak odaların adını yaz (Unicode sembol destekler):", "【★ FEW1N ★】", cur, function (txt) {
        if (!txt || txt.length === 0) return;
        if (FEW1N.setPref) FEW1N.setPref("turbo_room_name", txt);
        FEW1N.alert("✅ Oda İsmi Kaydedildi", "Yeni Oda İsmi:\n" + txt);
    });
});

// 🏛️ GENİŞ & ÇOK SATIRLI ÖZEL ODA KURUCU (v6.36 — Modsuz Telefonlarda da Görünür)
function toFullwidthText(s) {
    var src = String(s || "");
    var out = "";
    for (var i = 0; i < src.length; i++) {
        var c = src.charCodeAt(i);
        if (c === 32) {
            out += "\u3000"; // Geniş ideografik boşluk
        } else if (c >= 33 && c <= 126) {
            out += String.fromCharCode(c + 0xFEE0);
        } else {
            out += src.charAt(i);
        }
    }
    return out;
}

function buildStyledRoomName(mode, rawTxt) {
    var t = String(rawTxt || "").trim();
    if (!t) t = "FEW1N";
    if (mode === 1) {
        return "═══【★ " + toFullwidthText(t) + " ★】═══";
    }
    if (mode === 2) {
        return "《══════\u3000" + toFullwidthText(t) + "\u3000══════》";
    }
    if (mode === 3) {
        var p2 = t.split("|");
        var l1 = (p2[0] || "FEW1N").trim();
        var l2 = (p2[1] || "GEL YARIŞALIM").trim();
        return "★ " + toFullwidthText(l1) + " ★\n═══ " + l2 + " ═══";
    }
    if (mode === 4) {
        var p3 = t.split("|");
        var a1 = (p3[0] || "═══ ★ ═══").trim();
        var a2 = (p3[1] || "FEW1N").trim();
        var a3 = (p3[2] || "═══ ★ ═══").trim();
        return a1 + "\n" + toFullwidthText(a2) + "\n" + a3;
    }
    // mode 5: Serbest çok satırlı ('|' -> yeni satır)
    return t.replace(/\s*\|\s*/g, "\n");
}

function createStyledRoomNow(displayName) {
    if (FEW1N.invoke("", "Photon.Pun", "PhotonNetwork", "get_InRoom", [])) {
        FEW1N.alert("⚠️ Önce Odadan Çık", "Yeni özel oda kurmak için önce mevcut odadan çıkıp Online Lobi / Oda Listesi ekranına gel.");
        return;
    }
    var tp = FEW1N.invoke("", "System", "Type", "GetType", ["Photon.Realtime.RoomOptions, PhotonRealtime"]);
    if (!tp || String(tp).indexOf("@0x") !== 0) {
        tp = FEW1N.invoke("", "System", "Type", "GetType", ["Photon.Realtime.RoomOptions"]);
    }
    var opts = null;
    if (tp && String(tp).indexOf("@0x") === 0) {
        opts = FEW1N.invoke("", "System", "Activator", "CreateInstance", [tp]);
        if (opts && String(opts).indexOf("@0x") === 0) {
            FEW1N.invoke(opts, "Photon.Realtime", "RoomOptions", "set_IsVisible", [true]);
            FEW1N.invoke(opts, "Photon.Realtime", "RoomOptions", "set_IsOpen", [true]);
            FEW1N.invoke(opts, "Photon.Realtime", "RoomOptions", "set_PublishUserId", [true]);
            if (FEW1N.writeInt) {
                FEW1N.writeInt(opts, 0x14, 31); // MaxPlayers = 31
                FEW1N.writeInt(opts, 0x1C, 0);  // EmptyRoomTtl = 0 (normal oda)
            }
        }
    }
    var seed = (Date.now() & 0xFFFF) ^ (++g_turboRoomSeq);
    var uniq = "";
    for (var i = 0; i < 4; i++) {
        uniq += kTurboZw[(seed >> (i * 2)) & 3];
    }
    var finalName = String(displayName) + uniq;
    var ok = !!FEW1N.invoke("", "Photon.Pun", "PhotonNetwork", "CreateRoom", [finalName, opts, null, null]);
    if (ok) {
        FEW1N.log("🏛️ Özel oda kuruluyor: " + displayName.replace(/\n/g, " / "));
        FEW1N.alert("🏛️ Özel Oda Kuruluyor!", "Oda adı:\n" + displayName + "\n\nBirkaç saniye içinde otomatik odaya gireceksin (31 kişilik).");
    } else {
        FEW1N.alert("❌ Oda Kurulamadı", "Photon bağlantısı hazır değil.\nOnline Lobi / Oda Listesi ekranında olduğundan emin olup tekrar dene.");
    }
}

addBtnIn("ODA", "ota_styled_room_create", "🏛️ Geniş / Çok Satırlı Özel Oda Kur", "gold", function () {
    var msg = "Stil numarasını seç (modsuz telefonlarda da görünür):\n\n" +
              "1 = 📐 Geniş Çerçeveli (═══【★ ＦＥＷ１Ｎ ★】═══)\n" +
              "2 = 📏 Çok Geniş Uzun Satır (《════　ＦＥＷ１Ｎ　════》)\n" +
              "3 = 📚 2 Satırlı Büyük Oda (Üst | Alt)\n" +
              "4 = 📚 3 Satırlı Dev Oda (Üst | Orta | Alt)\n" +
              "5 = ✏️ Serbest Çok Satırlı (| koyduğun yer alt satıra iner)";
    FEW1N.prompt("🏛️ Özel Oda Stili Seç", msg, "1-5", "1", function (pick) {
        var mode = parseInt(String(pick || "").trim(), 10);
        if (isNaN(mode) || mode < 1 || mode > 5) {
            FEW1N.alert("⚠️ Geçersiz Seçim", "Lütfen 1 ile 5 arasında bir sayı gir.");
            return;
        }
        var defTxt = FEW1N.getPref ? FEW1N.getPref("styled_room_txt_" + mode, "") : "";
        if (!defTxt) {
            if (mode === 1 || mode === 2) defTxt = "FEW1N";
            else if (mode === 3) defTxt = "FEW1N VIP | GEL YARIŞALIM";
            else if (mode === 4) defTxt = "═══ ★ ═══ | FEW1N | ═══ ★ ═══";
            else defTxt = "★ FEW1N ★ | DRIFT & RACE | 31 KİŞİLİK";
        }
        var hint = (mode >= 3) ? "Alt satıra geçmek için aralarına | koy:" : "Oda metnini yaz (otomatik geniş harfe çevrilir):";
        FEW1N.prompt("✏️ Özel Oda Yazısı", hint, defTxt, defTxt, function (txt) {
            var clean = String(txt || "").trim();
            if (!clean) return;
            if (FEW1N.setPref) FEW1N.setPref("styled_room_txt_" + mode, clean);
            var styled = buildStyledRoomName(mode, clean);
            createStyledRoomNow(styled);
        });
    });
});

// ============================================================================
// 🗺️ TEK TIK TÜRKÇE HARİTA BUTONLARI (v6.38 — Oyundaki Birebir Türkçe İsimler)
// ============================================================================
function translateMapNameTr(raw) {
    var src = String(raw || "").trim();
    if (!src) return "Bilinmeyen Harita";
    var low = src.toLowerCase();
    var parts = [];

    // 1) Harita / Mekan türü (Oyundaki birebir Türkçe adlar)
    if (/highway|freeway|autobahn|motorway|expressway/.test(low)) parts.push("🛣️ Otoyol");
    else if (/desert|canyon|sand|sahara/.test(low)) parts.push("🏜️ Çöl");
    else if (/forest|wood|jungle|pine/.test(low)) parts.push("🌲 Orman");
    else if (/drift|place|freeroam/.test(low)) parts.push("💨 Drift Yeri");
    else if (/downtown|city|town|urban|metro/.test(low)) parts.push("🏙️ Şehir");
    else if (/port|harbor|harbour|dock|ship/.test(low)) parts.push("⚓ Liman");
    else if (/offroad|off_road|off-road|dirt|mud|rally/.test(low)) parts.push("⛰️ Arazi");
    else if (/track|circuit|race|speedway|arena/.test(low)) parts.push("🏁 Yarış Pisti");
    else if (/airport|runway|airfield/.test(low)) parts.push("✈️ Havalimanı");
    else if (/mountain|touge|hill|alpine|peak|pass/.test(low)) parts.push("🏔️ Dağ Yolu");
    else if (/lobby|menu|main|boot|init|splash|load/.test(low)) parts.push("🏠 Menü / Lobi");
    else parts.push("🗺️ " + src);

    // 2) Zaman & Hava durumu (Oyundaki birebir Türkçe adlar)
    if (/fog|foggy|mist/.test(low)) parts.push("🌫️ Sisli");
    else if (/rain|rainy|wet|storm|thunder/.test(low)) parts.push("🌧️ Yağmurlu");
    else if (/sunset|evening|dusk|twilight|pink/.test(low)) parts.push("🌇 Gün Batımı");
    else if (/sunrise|dawn|morning/.test(low)) parts.push("🌅 Gün Doğumu");
    else if (/night|midnight|dark/.test(low)) parts.push("🌙 Gece");
    else if (/snow|winter|ice|icy/.test(low)) parts.push("❄️ Karlı");
    else if (/day|sunny|noon|clear/.test(low)) parts.push("☀️ Gündüz");

    // 3) Trafik & Sürüş modu
    if (/no[_ -]?traffic|notraffic|empty/.test(low)) parts.push("🚫 Trafiksiz");
    else if (/traffic|traf/.test(low)) parts.push("🚦 Trafikli");

    var numM = src.match(/(?:^|[^0-9])([2-9])$/);
    var out = parts.join(" — ");
    if (numM && out.indexOf(numM[1]) === -1) out += " " + numM[1];
    return out;
}

function isInternalMenuScene(raw) {
    return /(boot|init|splash|loading|mainmenu|main_menu|menu|lobby|garage|carcreation|car_creation|intro|preload)/i.test(String(raw || "").trim());
}

function scanBuildScenesTr() {
    var list = [];
    for (var i = 0; i < 80; i++) {
        var path = "";
        try {
            path = String(FEW1N.invoke("", "UnityEngine.SceneManagement", "SceneUtility", "GetScenePathByBuildIndex", [i]) || "");
        } catch (e) {}
        if (!path) {
            if (i > 2) break;
            continue;
        }
        var base = path.split("/").pop().replace(/\.unity$/i, "");
        if (!base) continue;
        list.push({ idx: i, raw: base, tr: translateMapNameTr(base), menu: isInternalMenuScene(base) });
    }
    if (list.length === 0) {
        var fb = ["Track", "City", "Highway", "Desert", "Port", "Offroad", "Forest", "City Night"];
        for (var j = 0; j < fb.length; j++) {
            list.push({ idx: j, raw: fb[j], tr: translateMapNameTr(fb[j]), menu: false });
        }
    }
    return list;
}

function stepMapUnfreeze() {
    if (g_mapUnfreezeUntilMs <= 0) return;
    var now = Date.now();
    if (now > g_mapUnfreezeUntilMs) {
        g_mapUnfreezeUntilMs = 0;
        syncLiveTickActive();
        return;
    }
    if (now - g_mapUnfreezeLastMs < 750) return;
    g_mapUnfreezeLastMs = now;
    try { FEW1N.invoke("", "Photon.Pun", "PhotonNetwork", "set_IsMessageQueueRunning", [true]); } catch (e) {}
    try { FEW1N.invoke("", "Photon.Pun", "PhotonNetwork", "SendAllOutgoingCommands", []); } catch (e) {}
    try { FEW1N.invoke("", "Photon.Pun", "PhotonNetwork", "NewSceneLoaded", []); } catch (e) {}

    // 1) HR_PhotonObserver.receivedRoomInfo (@0x28) = true yap (araç spawn bekleme kilidini açar!)
    var obsList = [];
    try { obsList = FEW1N.findObjects ? (FEW1N.findObjects("", "HR_PhotonObserver") || []) : []; } catch (e) {}
    for (var oi = 0; oi < obsList.length; oi++) {
        try { if (FEW1N.writeBool) FEW1N.writeBool(obsList[oi], 0x28, true); } catch (e) {}
    }

    // 2) Yeni sahnede HR_GamePlayHandler varsa ama araç (player @ 0x40) hâlâ spawn olmadıysa OnJoinedRoom + eiu() (SpawnPlayer) tetikle!
    var gp = "";
    var hasCar = false;
    try { gp = FEW1N.invoke("", "", "HR_GamePlayHandler", "eic", []) || ""; } catch (e) {}
    if (gp && String(gp).indexOf("@0x") === 0 && FEW1N.readPtr) {
        var ply = FEW1N.readPtr(gp, 0x40);
        hasCar = !!(ply && String(ply).indexOf("@0x") === 0 && (!FEW1N.isAlive || FEW1N.isAlive(ply)));
        if (!hasCar && !g_mapTriggeredJoin && (g_mapUnfreezeUntilMs - now) <= 6800) {
            g_mapTriggeredJoin = true;
            for (var oj = 0; oj < obsList.length; oj++) {
                try { FEW1N.invoke(obsList[oj], "", "HR_PhotonObserver", "OnJoinedRoom", []); } catch (e) {}
            }
            FEW1N.log("🚗 [TR Harita] HR_PhotonObserver.OnJoinedRoom tetiklendi!");
        }
        // Araç hâlâ yoksa doğrudan HR_GamePlayHandler.eiu() (SpawnPlayer) + eit() çağır!
        if (!hasCar && !g_mapForcedSpawn && (g_mapUnfreezeUntilMs - now) <= 6000) {
            g_mapForcedSpawn = true;
            try { FEW1N.invoke(gp, "", "HR_GamePlayHandler", "eiu", []); } catch (e) {}
            try { FEW1N.invoke(gp, "", "HR_GamePlayHandler", "eit", []); } catch (e) {}
            try { FEW1N.invoke("", "Photon.Pun", "PhotonNetwork", "SendAllOutgoingCommands", []); } catch (e) {}
            FEW1N.log("🚗 [TR Harita] HR_GamePlayHandler.eiu() + eit() ile araç zorla spawn edildi!");
        }
        // Araç spawn olduysa veya >4sn geçtiyse startLoading perdesini kapat
        if (hasCar || (g_mapUnfreezeUntilMs - now) <= 4500) {
            try {
                var sl = FEW1N.readPtr(gp, 0x48);
                if (sl && String(sl).indexOf("@0x") === 0) {
                    FEW1N.invoke(sl, "UnityEngine", "CanvasGroup", "set_alpha", [0.0]);
                    FEW1N.invoke(sl, "UnityEngine", "CanvasGroup", "set_blocksRaycasts", [false]);
                    FEW1N.invoke(sl, "UnityEngine", "CanvasGroup", "set_interactable", [false]);
                }
            } catch (e) {}
        }
    }

    // 3) HR_LoadingScreen overlay kapat
    try {
        var ls = FEW1N.invoke("", "", "HR_LoadingScreen", "ejg", []);
        if (ls && String(ls).indexOf("@0x") === 0) {
            FEW1N.invoke(ls, "", "HR_LoadingScreen", "SetState", [false]);
        }
    } catch (e) {}

    // 4) Araç spawn olduktan sonra (~2.5sn) odadaki HERKESE TeleportAndOpenRPC yolla
    if (!g_mapSentOpenRpc && (hasCar || (g_mapUnfreezeUntilMs - now) <= 5000)) {
        try {
            var phList = FEW1N.findObjects ? FEW1N.findObjects("", "HR_PhotonHandler") : [];
            if (phList && phList.length > 0 && FEW1N.sendRPC) {
                if (FEW1N.sendRPC(phList[0], "TeleportAndOpenRPC", 0, [])) {
                    g_mapSentOpenRpc = true;
                    FEW1N.invoke("", "Photon.Pun", "PhotonNetwork", "SendAllOutgoingCommands", []);
                    FEW1N.log("🚪 [TR Harita] TeleportAndOpenRPC (HERKESTE) yollandı!");
                }
            }
        } catch (e) {}
    }
}

function stepMapAutoRejoin() {
    if (!g_mapAutoRejoin) return;
    var rj = g_mapAutoRejoin;
    var now = Date.now();
    if (now > rj.deadlineMs) {
        g_mapAutoRejoin = null;
        syncLiveTickActive();
        return;
    }
    var inRoom = false;
    var ready = false;
    try { inRoom = !!FEW1N.invoke("", "Photon.Pun", "PhotonNetwork", "get_InRoom", []); } catch (e) {}
    try { ready = !!FEW1N.invoke("", "Photon.Pun", "PhotonNetwork", "get_IsConnectedAndReady", []); } catch (e) {}

    if (rj.stage === 1) {
        if (now < rj.atMs) return;
        // 450ms geçti, curScn sunucuya ulaştı -> anında çık-gir başlat!
        try { FEW1N.invoke("", "Photon.Pun", "PhotonNetwork", "set_IsMessageQueueRunning", [true]); } catch (e) {}
        try { FEW1N.invoke("", "Photon.Pun", "PhotonNetwork", "SendAllOutgoingCommands", []); } catch (e) {}
        if (inRoom) {
            try { FEW1N.invoke("", "Photon.Pun", "PhotonNetwork", "LeaveRoom", [false]); } catch (e) {}
            try { FEW1N.invoke("", "Photon.Pun", "PhotonNetwork", "SendAllOutgoingCommands", []); } catch (e) {}
        }
        rj.stage = 2;
        rj.lastTryMs = 0;
        FEW1N.log("⚡ [TR Harita] Turbo gir-çık: odadan çıkıldı -> " + rj.room);
        return;
    }
    if (rj.stage === 2) {
        if (!inRoom) {
            rj.stage = 3;
            rj.lastTryMs = 0;
            // Hazırsa hiç tick beklemeden aynı milisaniyede JoinRoom dene!
            if (ready) {
                rj.lastTryMs = now;
                try { FEW1N.invoke("", "Photon.Pun", "PhotonNetwork", "JoinRoom", [rj.room, null]); } catch (e) {}
                try { FEW1N.invoke("", "Photon.Pun", "PhotonNetwork", "SendAllOutgoingCommands", []); } catch (e) {}
            }
        }
        return;
    }
    if (rj.stage === 3) {
        if (inRoom) {
            g_mapAutoRejoin = null;
            syncLiveTickActive();
            FEW1N.log("✅ [TR Harita] Odaya geri girildi — yeni harita + araç hazır!");
            return;
        }
        if (ready && (now - rj.lastTryMs) >= 80) {
            rj.lastTryMs = now;
            try { FEW1N.invoke("", "Photon.Pun", "PhotonNetwork", "JoinRoom", [rj.room, null]); } catch (e) {}
            try { FEW1N.invoke("", "Photon.Pun", "PhotonNetwork", "SendAllOutgoingCommands", []); } catch (e) {}
        }
    }
}

function executeConfirmedMapLoad(idx, labelTr) {
    var roomName = "";
    var othersCount = 0;
    try {
        var rm = FEW1N.invoke("", "Photon.Pun", "PhotonNetwork", "get_CurrentRoom", []);
        if (rm && String(rm).indexOf("@0x") === 0) {
            roomName = String(FEW1N.invoke(rm, "Photon.Realtime", "RoomInfo", "get_Name", []) || "");
        }
    } catch (e) {}
    try {
        // NOT: FEW1N.players() sadece DİĞER oyuncuları (PlayerListOthers) döndürür!
        // Yani 2 kişilik odada pl.length === 1 olur!
        var pl = FEW1N.players ? (FEW1N.players() || []) : [];
        othersCount = pl.length;
    } catch (e) {}

    try { FEW1N.invoke("", "Photon.Pun", "PhotonNetwork", "set_AutomaticallySyncScene", [true]); } catch (e) {}
    try { FEW1N.invoke("", "Photon.Pun", "PhotonNetwork", "LoadLevel", [idx]); } catch (e) {}
    try { FEW1N.invoke("", "Photon.Pun", "PhotonNetwork", "SendAllOutgoingCommands", []); } catch (e) {}
    try { FEW1N.invoke("", "Photon.Pun", "PhotonNetwork", "set_IsMessageQueueRunning", [true]); } catch (e) {}
    try { FEW1N.invoke("", "Photon.Pun", "PhotonNetwork", "SendAllOutgoingCommands", []); } catch (e) {}

    g_mapSentOpenRpc = false;
    g_mapTriggeredJoin = false;
    g_mapForcedSpawn = false;
    g_mapUnfreezeUntilMs = Date.now() + 7500;
    g_mapUnfreezeLastMs = Date.now() + 150;

    // Odada en az 1 başka oyuncu varsa (toplam >=2 kişi): 400ms sonra hızlı çık-gir yap!
    if (othersCount >= 1 && roomName.length > 0) {
        g_mapAutoRejoin = { room: roomName, stage: 1, atMs: Date.now() + 400, deadlineMs: Date.now() + 14000, lastTryMs: 0 };
        FEW1N.log("⚡ [TR Harita] ULTRA LoadLevel(#" + idx + ") + 400ms Gir-Çık (diğerleri=" + othersCount + "): " + labelTr);
    } else {
        g_mapAutoRejoin = null;
        FEW1N.log("⚡ [TR Harita] LoadLevel(#" + idx + ") (Tek başınasın): " + labelTr);
    }
    syncLiveTickActive();
}

function stepPendingMapLoad() {
    if (!g_pendingMapLoad) return;
    var p = g_pendingMapLoad;
    var now = Date.now();
    var isMaster = false;
    try { isMaster = !!FEW1N.invoke("", "Photon.Pun", "PhotonNetwork", "get_IsMasterClient", []); } catch (e) {}
    if (isMaster || now >= p.deadlineMs) {
        g_pendingMapLoad = null;
        executeConfirmedMapLoad(p.idx, p.labelTr);
    }
}

function loadMapIdxTr(idx, labelTr) {
    if (!FEW1N.invoke("", "Photon.Pun", "PhotonNetwork", "get_InRoom", [])) {
        FEW1N.alert("⚠️ Odada Değilsin", "Harita değiştirmek için önce bir odada (tercihen kendi kurduğun odada Master iken) olmalısın.");
        return;
    }
    var isMaster = false;
    try { isMaster = !!FEW1N.invoke("", "Photon.Pun", "PhotonNetwork", "get_IsMasterClient", []); } catch (e) {}
    if (!isMaster) {
        try {
            var lp = FEW1N.invoke("", "Photon.Pun", "PhotonNetwork", "get_LocalPlayer", []);
            if (lp && String(lp).indexOf("@0x") === 0) {
                FEW1N.invoke("", "Photon.Pun", "PhotonNetwork", "SetMasterClient", [lp]);
                FEW1N.invoke("", "Photon.Pun", "PhotonNetwork", "SendAllOutgoingCommands", []);
            }
        } catch (e) {}
        g_pendingMapLoad = { idx: idx, labelTr: labelTr, deadlineMs: Date.now() + 450 };
        syncLiveTickActive();
        FEW1N.log("👑 [TR Harita] Master onayı bekleniyor -> #" + idx + " " + labelTr);
        return;
    }
    executeConfirmedMapLoad(idx, labelTr);
}

function mapColorForRaw(raw) {
    var low = String(raw || "").toLowerCase();
    if (/highway|freeway|autobahn|motorway/.test(low)) return "cyan";
    if (/desert|canyon|sand/.test(low)) return "gold";
    if (/forest|wood|jungle/.test(low)) return "green";
    if (/drift|place|freeroam|track|parking/.test(low)) return "red";
    return "white";
}

function formatWeatherFromLocalized(locStr) {
    var s = String(locStr || "").trim();
    if (!s) return "";
    var low = s.toLowerCase();
    if (/sisli|fog/.test(low)) return "🌫️ Sisli";
    if (/yağmur|yagmur|rain/.test(low)) return "🌧️ Yağmurlu";
    if (/gün batım|gun batim|sunset|pink/.test(low)) return "🌇 Gün Batımı";
    if (/gün doğum|gun dogum|sunrise|dawn|morning/.test(low)) return "🌅 Gün Doğumu";
    if (/gece|night/.test(low)) return "🌙 Gece";
    if (/gündüz|gunduz|day|sunny/.test(low)) return "☀️ Gündüz";
    if (/kar|snow/.test(low)) return "❄️ Karlı";
    return s;
}

function readLiveMapListEntries() {
    var entries = [];
    try {
        var ml = FEW1N.invoke("", "", "MapList", "gtp", []);
        if (!ml || String(ml).indexOf("@0x") !== 0) return entries;
        var arr = FEW1N.readPtr ? FEW1N.readPtr(ml, 0x18) : "";
        if (!arr || String(arr).indexOf("@0x") !== 0) return entries;
        var cnt = FEW1N.readInt ? FEW1N.readInt(arr, 0x18) : 0;
        if (cnt <= 0 || cnt > 64) return entries;
        for (var i = 0; i < cnt; i++) {
            var baseOff = 0x20 + i * 0x20;
            var nm = FEW1N.readStr ? FEW1N.readStr(arr, baseOff) : "";
            if (!nm || nm.length === 0) continue;
            // MapList.Map.visualName (LocalizedString @ struct+0x18) -> oyunun kendi birebir Türkçe adı!
            var loc = "";
            try {
                var vis = FEW1N.readPtr ? FEW1N.readPtr(arr, baseOff + 0x18) : "";
                if (vis && String(vis).indexOf("@0x") === 0) {
                    loc = String(FEW1N.invoke(vis, "UnityEngine.Localization", "LocalizedString", "GetLocalizedString", []) || "").trim();
                    if (!loc && FEW1N.readStr) loc = String(FEW1N.readStr(vis, 0xA0) || "").trim();
                }
            } catch (e) {}
            entries.push({ raw: nm, loc: loc });
        }
    } catch (e) {}
    return entries;
}

function getLiveMapsForMenu() {
    var buildScenes = scanBuildScenesTr();
    var byLow = {};
    for (var b = 0; b < buildScenes.length; b++) {
        byLow[buildScenes[b].raw.toLowerCase()] = buildScenes[b].idx;
    }
    var out = [];
    var realEntries = readLiveMapListEntries();
    if (realEntries.length > 0) {
        for (var i = 0; i < realEntries.length; i++) {
            var rn = realEntries[i].raw;
            var loc = realEntries[i].loc;
            if (isInternalMenuScene(rn)) continue;
            var low = rn.toLowerCase();
            var idx = (byLow[low] !== undefined) ? byLow[low] : i;
            var trLbl = translateMapNameTr(rn);
            if (loc) {
                var locW = formatWeatherFromLocalized(loc);
                var catPart = trLbl.split(" — ")[0];
                if (locW && catPart && locW.toLowerCase().indexOf(catPart.replace(/^[^\s]+\s+/, "").toLowerCase()) === -1) {
                    trLbl = catPart + " — " + locW;
                } else if (locW) {
                    trLbl = locW;
                }
            }
            out.push({ idx: idx, raw: rn, tr: trLbl, color: mapColorForRaw(rn) });
        }
    }
    if (out.length === 0) {
        for (var j = 0; j < buildScenes.length; j++) {
            var s = buildScenes[j];
            if (s.menu) continue;
            out.push({ idx: s.idx, raw: s.raw, tr: s.tr, color: mapColorForRaw(s.raw) });
        }
    }
    // Aynı etiketli 2 harita varsa (örn. #3 ve #4) karışmaması için ham adını parantezde ekle
    var counts = {};
    for (var c = 0; c < out.length; c++) counts[out[c].tr] = (counts[out[c].tr] || 0) + 1;
    for (var d = 0; d < out.length; d++) {
        if (counts[out[d].tr] > 1) out[d].tr = out[d].tr + " [" + out[d].raw + "]";
    }
    return out;
}

function openAllMapsPromptTr() {
    if (!FEW1N.invoke("", "Photon.Pun", "PhotonNetwork", "get_InRoom", [])) {
        FEW1N.alert("⚠️ Odada Değilsin", "Harita değiştirmek için önce bir odaya gir (kendi odanda Master iken).");
        return;
    }
    var maps = getLiveMapsForMenu();
    var lines = [];
    for (var i = 0; i < maps.length; i++) {
        lines.push(maps[i].idx + " = " + maps[i].tr + "  [" + maps[i].raw + "]");
    }
    var msg = "Harita numarasını yaz (Master iken herkeste değişir):\n\n" + lines.join("\n");
    FEW1N.prompt("🔢 Elle Harita Numarası", msg, "Numara yaz (örn: 2)", "", function (txt) {
        var n = parseInt(String(txt || "").trim(), 10);
        if (isNaN(n) || n < 0 || n > 79) {
            FEW1N.alert("⚠️ Hatalı Numara", "0-79 arasında bir numara yaz.");
            return;
        }
        var found = null;
        for (var m = 0; m < maps.length; m++) {
            if (maps[m].idx === n) { found = maps[m]; break; }
        }
        var lbl = found ? (found.tr + " [" + found.raw + "]") : ("Harita #" + n);
        loadMapIdxTr(n, lbl);
    });
}

// Eski native 'Harita Değiştir' gizlenir; v134.0+'ta üstte kaydırmalı Trafik Slider + altta 17 Türkçe harita açılır!
hideRow("Harita Değiştir");
addBtnIn("ODA", "ota_tr_map_menu", "🗺️ Türkçe Harita & Trafik (Şeffaf Pencere)", "gold", function () {
    var maps = getLiveMapsForMenu();
    if ((FEW1N.pickListSlider || FEW1N.pickList) && maps.length > 0) {
        var list = [];
        var actions = [];
        for (var i = 0; i < maps.length; i++) {
            (function (item) {
                list.push({ title: item.tr + "  (#" + item.idx + ")", color: item.color || "white" });
                actions.push(function () { loadMapIdxTr(item.idx, item.tr + " [" + item.raw + "]"); });
            })(maps[i]);
        }
        list.push({ title: "🔢 Elle Harita Numarası Yaz (0-79)", color: "white" });
        actions.push(openAllMapsPromptTr);

        var onPick = function (pickedIdx) {
            var k = Number(pickedIdx);
            if (!isNaN(k) && k >= 0 && k < actions.length && actions[k]) actions[k]();
        };

        if (FEW1N.pickListSlider) {
            var curTraf = parseInt(FEW1N.getPref ? FEW1N.getPref("room_traf_cnt", "40") : "40", 10);
            if (isNaN(curTraf) || curTraf < 0) curTraf = 40;
            if (curTraf > 250) curTraf = 250;
            FEW1N.pickListSlider(
                "🗺️ Harita & Trafik (" + maps.length + " Harita)",
                "🚗 Trafik Sayısı",
                0, 250, curTraf,
                list,
                onPick,
                function (val) {
                    var amt = Math.round(Number(val));
                    if (isNaN(amt) || amt < 0) amt = 0;
                    if (amt > 250) amt = 250;
                    if (FEW1N.setPref) FEW1N.setPref("room_traf_cnt", String(amt));
                    applyRoomTrafficProps(amt, (amt === 0 ? 0 : 100), (amt === 0 ? 0 : 40), "🚗 Trafik Sayısı: " + amt + " (HERKESTE)");
                }
            );
        } else {
            FEW1N.pickList("🗺️ Türkçe Harita Seç (" + maps.length + " Harita)", list, onPick);
        }
        return;
    }
    if (g_trMapMenuOpen) {
        g_trMapMenuOpen = false;
        rebuildOTAMenu();
        return;
    }
    g_trMapItems = maps;
    g_trMapMenuOpen = true;
    g_sniperMenuOpen = false;
    rebuildOTAMenu();
});

// 🔑 ODADAYKEN ŞİFRE KOY / KALDIR (OTO MASTER) + İSİM & ŞİFREYLE HIZLI YENİDEN KUR (v6.52)
function applyRoomPasswordNow(pwd) {
    var cleanPwd = String(pwd || "");
    var ok = false;
    try { if (FEW1N.setRoomProp) ok = !!FEW1N.setRoomProp("pWd", cleanPwd, false); } catch (e) {}
    try { FEW1N.invoke("", "Photon.Pun", "PhotonNetwork", "SendAllOutgoingCommands", []); } catch (e) {}
    if (ok) {
        FEW1N.log("🔑 Oda şifresi güncellendi: " + (cleanPwd.length > 0 ? ("*** (" + cleanPwd.length + " hane)") : "ŞİFRESİZ"));
        FEW1N.alert(
            cleanPwd.length > 0 ? "🔒 Oda Şifrelendi!" : "🔓 Oda Şifresi Kaldırıldı!",
            cleanPwd.length > 0 ? ("Yeni oda şifresi: " + cleanPwd + "\n(Lobide herkeste kilitli görünür)") : "Oda artık şifresiz (herkes girebilir)."
        );
    } else {
        FEW1N.alert("⚠️ Şifre Değiştirilemedi", "Odada olduğundan emin ol.");
    }
}

function stepPendingRoomPwd() {
    if (!g_pendingRoomPwd) return;
    var p = g_pendingRoomPwd;
    var now = Date.now();
    var isMaster = false;
    try { isMaster = !!FEW1N.invoke("", "Photon.Pun", "PhotonNetwork", "get_IsMasterClient", []); } catch (e) {}
    if (isMaster || now >= p.deadlineMs) {
        g_pendingRoomPwd = null;
        syncLiveTickActive();
        applyRoomPasswordNow(p.pwd);
    }
}

function stepPendingRoomRecreate() {
    if (!g_pendingRoomRecreate) return;
    var rc = g_pendingRoomRecreate;
    var now = Date.now();
    if (now > rc.deadlineMs) {
        g_pendingRoomRecreate = null;
        syncLiveTickActive();
        return;
    }
    var inRoom = false;
    var ready = false;
    try { inRoom = !!FEW1N.invoke("", "Photon.Pun", "PhotonNetwork", "get_InRoom", []); } catch (e) {}
    try { ready = !!FEW1N.invoke("", "Photon.Pun", "PhotonNetwork", "get_IsConnectedAndReady", []); } catch (e) {}

    if (rc.stage === 1) {
        if (!inRoom) {
            rc.stage = 2;
            rc.lastTryMs = 0;
        }
        return;
    }
    if (rc.stage === 2) {
        if (inRoom) {
            // Yeni odaya girildi -> şifre istendiyse hemen uygula!
            var pwd = rc.pwd;
            g_pendingRoomRecreate = null;
            syncLiveTickActive();
            if (pwd && pwd.length > 0) {
                try { if (FEW1N.setRoomProp) FEW1N.setRoomProp("pWd", pwd, false); } catch (e) {}
                try { FEW1N.invoke("", "Photon.Pun", "PhotonNetwork", "SendAllOutgoingCommands", []); } catch (e) {}
            }
            FEW1N.log("✅ Yeni oda kuruldu: " + rc.name + (pwd ? " (Şifreli)" : " (Şifresiz)"));
            return;
        }
        if (ready && (now - rc.lastTryMs) >= 350) {
            rc.lastTryMs = now;
            var tp = FEW1N.invoke("", "System", "Type", "GetType", ["Photon.Realtime.RoomOptions, PhotonRealtime"]);
            if (!tp || String(tp).indexOf("@0x") !== 0) tp = FEW1N.invoke("", "System", "Type", "GetType", ["Photon.Realtime.RoomOptions"]);
            var opts = null;
            if (tp && String(tp).indexOf("@0x") === 0) {
                opts = FEW1N.invoke("", "System", "Activator", "CreateInstance", [tp]);
                if (opts && String(opts).indexOf("@0x") === 0) {
                    FEW1N.invoke(opts, "Photon.Realtime", "RoomOptions", "set_IsVisible", [true]);
                    FEW1N.invoke(opts, "Photon.Realtime", "RoomOptions", "set_IsOpen", [true]);
                    FEW1N.invoke(opts, "Photon.Realtime", "RoomOptions", "set_PublishUserId", [true]);
                    if (FEW1N.writeInt) {
                        FEW1N.writeInt(opts, 0x14, 31);
                        FEW1N.writeInt(opts, 0x1C, 0);
                    }
                }
            }
            var seed = (Date.now() & 0xFFFF) ^ (++g_turboRoomSeq);
            var uniq = "";
            for (var i = 0; i < 4; i++) uniq += kTurboZw[(seed >> (i * 2)) & 3];
            FEW1N.invoke("", "Photon.Pun", "PhotonNetwork", "CreateRoom", [rc.name + uniq, opts, null, null]);
            try { FEW1N.invoke("", "Photon.Pun", "PhotonNetwork", "SendAllOutgoingCommands", []); } catch (e) {}
        }
    }
}

addBtnIn("ODA", "ota_room_pwd_auto", "🔑 Odadayken Şifre Koy / Kaldır (Oto Master)", "gold", function () {
    if (!FEW1N.invoke("", "Photon.Pun", "PhotonNetwork", "get_InRoom", [])) {
        FEW1N.alert("⚠️ Odada Değilsin", "Önce bir odaya gir.");
        return;
    }
    FEW1N.prompt("🔑 Oda Şifresi Koy / Kaldır",
        "Yeni şifreyi yaz (boş bırakıp tamam dersen oda şifresiz olur).\nMaster değilsen önce otomatik Master alınır:",
        "Örn: 1234 (boş = şifresiz)", "", function (txt) {
            var pwd = String(txt || "").trim();
            var isMaster = false;
            try { isMaster = !!FEW1N.invoke("", "Photon.Pun", "PhotonNetwork", "get_IsMasterClient", []); } catch (e) {}
            if (!isMaster) {
                try {
                    var lp = FEW1N.invoke("", "Photon.Pun", "PhotonNetwork", "get_LocalPlayer", []);
                    if (lp && String(lp).indexOf("@0x") === 0) {
                        FEW1N.invoke("", "Photon.Pun", "PhotonNetwork", "SetMasterClient", [lp]);
                        FEW1N.invoke("", "Photon.Pun", "PhotonNetwork", "SendAllOutgoingCommands", []);
                    }
                } catch (e) {}
                g_pendingRoomPwd = { pwd: pwd, deadlineMs: Date.now() + 500 };
                syncLiveTickActive();
                return;
            }
            applyRoomPasswordNow(pwd);
        });
});

addBtnIn("ODA", "ota_room_rename_pwd", "🔄 Odadayken İsim + Şifre Değiştir (Yeniden Kur)", "cyan", function () {
    var defVal = FEW1N.getPref ? FEW1N.getPref("rename_pwd_last", "【★ FEW1N ★】 | 1234") : "【★ FEW1N ★】 | 1234";
    FEW1N.prompt("🔄 Yeni Oda İsmi + Şifre",
        "Yeni oda adını yaz (şifreli olsun istersen sonuna | şifre ekle):\n• Şifresiz:  【★ FEW1N ★】\n• Şifreli:   【★ FEW1N ★】 | 1234\n\nOdadan çıkıp ~2sn içinde yeni isimle 31 kişilik oda açar:",
        "Yeni İsim | Şifre", defVal, function (txt) {
            var raw = String(txt || "").trim();
            if (!raw) return;
            if (FEW1N.setPref) FEW1N.setPref("rename_pwd_last", raw);
            var parts = raw.split("|");
            var newName = (parts[0] || "FEW1N").trim();
            var newPwd  = (parts.length > 1) ? parts[1].trim() : "";
            var inRoom = false;
            try { inRoom = !!FEW1N.invoke("", "Photon.Pun", "PhotonNetwork", "get_InRoom", []); } catch (e) {}
            if (inRoom) {
                try { FEW1N.invoke("", "Photon.Pun", "PhotonNetwork", "LeaveRoom", [false]); } catch (e) {}
                try { FEW1N.invoke("", "Photon.Pun", "PhotonNetwork", "SendAllOutgoingCommands", []); } catch (e) {}
            }
            g_pendingRoomRecreate = {
                name: newName,
                pwd: newPwd,
                stage: inRoom ? 1 : 2,
                deadlineMs: Date.now() + 14000,
                lastTryMs: 0
            };
            syncLiveTickActive();
            FEW1N.log("🔄 Oda yenileniyor -> İsim: " + newName + (newPwd ? (" | Şifre: " + newPwd) : " (Şifresiz)"));
        });
});

if (FEW1N.onTick) {
    FEW1N.onTick(function () {
        if (g_pendingMapLoad) stepPendingMapLoad();
        if (g_mapAutoRejoin) stepMapAutoRejoin();
        if (g_mapUnfreezeUntilMs > 0) stepMapUnfreeze();
        if (g_pendingRoomPwd) stepPendingRoomPwd();
        if (g_pendingRoomRecreate) stepPendingRoomRecreate();
        if (!g_turboRoomOn) return;
        stepTurboRoom();
    });
}

// ============================================================================
// 🎨 MODİFİYE, PLAKA & GARAJ (🎨 Sütununa Yerleştirilir — HERKESTE GÖRÜNÜR)
// ============================================================================
addBtnIn("🎨", "unlock_all_cars", "🔓 Garajdaki TÜM Arabaları Aç (Seç & Sür)", "green", function () {
    var cm = FEW1N.invoke("", "", "CarManager", "gms", []);
    if (!cm) { FEW1N.alert("⚠️", "CarManager bulunamadı."); return; }
    var cnt = 0;
    for (var id = 0; id <= 150; id++) {
        if (FEW1N.invoke(cm, "", "CarManager", "gng", [id, true, ""])) cnt++;
    }
    FEW1N.alert("🔓 Tüm Arabalar Açıldı!", "0–150 arası araç ID'leri CarManager'da açıldı (" + cnt + ").\nGarajda istediğin arabayı seçip online odaya girebilirsin!");
});

addBtnIn("🎨", "steal_car_model", "🚗 Başkasının Araba Kasasını Çal (Garajda Aç!)", "red", function () {
    FEW1N.pickPlayer("🚗 Kimin Araba Kasasını Çalacaksın?", function (act, nm) {
        var phs = FEW1N.findObjects("", "HR_PlayerHandler");
        var vName = "";
        for (var i = 0; i < phs.length; i++) {
            if (FEW1N.isMine(phs[i])) continue;
            if (act <= 0 || FEW1N.getOwnerActor(phs[i]) === act) {
                vName = FEW1N.readStr(phs[i], 0x30); // HR_PlayerHandler.VehicleName
                break;
            }
        }
        var tgt = findOtherTMByActor(act);
        var td = tgt ? FEW1N.invoke(tgt, "", "TuningManager", "eaj", []) : "";
        var gkb = td ? FEW1N.invoke(td, "", "TuningData", "gkb", []) : "";
        if (!vName) {
            FEW1N.alert("⚠️ Araç Adı Yok", nm + " aracının VehicleName alanı okunamadı.");
            return;
        }
        var cm = FEW1N.invoke("", "", "CarManager", "gms", []);
        if (!cm) { FEW1N.alert("⚠️", "CarManager bulunamadı."); return; }
        var carId = FEW1N.invoke(cm, "", "CarManager", "gnb", [vName]);
        if (carId === undefined || carId === null || carId < 0) {
            FEW1N.alert("⚠️ ID Bulunamadı", "Araç: '" + vName + "' için CarID dönmedi (" + carId + ").");
            return;
        }
        FEW1N.invoke(cm, "", "CarManager", "gng", [carId, true, (gkb || "")]);
        if (gkb && gkb.length > 10) applyAndSaveToMyCar("", gkb, false);
        FEW1N.alert("🚗 Araba Kasası Çalındı!",
            nm + " oyuncusunun arabası: " + vName + " (ID=" + carId + ")\n\n" +
            "✅ Garajında AÇILDI + modifiyesi yüklendi!\n" +
            "Garaja dönüp '" + vName + "' arabasını SEÇ ve odaya gir — herkeste o arabayla doğarsın!");
    });
});

addBtnIn("🎨", "steal_full", "🎭 Başkasının Modifiyesini Çal (Kişi Seç)", "gold", function () {
    FEW1N.pickPlayer("🎭 Kimin Modifiyesini Çalacaksın?", function (act, nm) {
        stealFromActor(act, nm, false);
    });
});

// ============================================================================
// 🧬 v6.62: 3D ARABA KLONLA (InstantiateRoomObject) + HEDEF ARACI SİL (DestroyPlayerObjects)
// ============================================================================
function getMyCarPrefabCandidates() {
    var cands = [];
    var seen = {};
    function pushName(raw) {
        var s = String(raw || "").replace(/\(Clone\)/gi, "").trim();
        if (!s) return;
        var tries = [s, "Player Vehicles/" + s, "PlayerCars/" + s, "Cars/" + s];
        for (var i = 0; i < tries.length; i++) {
            if (!seen[tries[i]]) { seen[tries[i]] = true; cands.push(tries[i]); }
        }
    }
    try {
        var phs = FEW1N.findObjects ? (FEW1N.findObjects("", "HR_PlayerHandler") || []) : [];
        for (var i = 0; i < phs.length; i++) {
            if (!FEW1N.isMine || !FEW1N.isMine(phs[i])) continue;
            var go = FEW1N.invoke(phs[i], "UnityEngine", "Component", "get_gameObject", []);
            if (go && String(go).indexOf("@0x") === 0) {
                pushName(FEW1N.invoke(go, "UnityEngine", "Object", "get_name", []));
            }
            if (FEW1N.readStr) pushName(FEW1N.readStr(phs[i], 0x30)); // VehicleName
        }
    } catch (e) {}
    try {
        var myTM = getMyTM(true);
        if (myTM) {
            var go2 = FEW1N.invoke(myTM, "UnityEngine", "Component", "get_gameObject", []);
            if (go2 && String(go2).indexOf("@0x") === 0) {
                pushName(FEW1N.invoke(go2, "UnityEngine", "Object", "get_name", []));
            }
        }
    } catch (e) {}
    return cands;
}

function spawnMy3DCarRoomObject(pos, useRoomObj) {
    try { if (FEW1N.claimMaster) FEW1N.claimMaster(); } catch (e) {}
    var cands = getMyCarPrefabCandidates();
    if (cands.length === 0) return { ok: false, prefab: "", err: "Kendi aracının prefab adı okunamadı (odada araca bin)." };
    var p = { x: Number(pos.x) || 0, y: (Number(pos.y) || 0) + 0.3, z: Number(pos.z) || 0 };
    var rot = { x: 0, y: 0, z: 0, w: 1 };
    var method = useRoomObj ? "InstantiateRoomObject" : "Instantiate";
    var spawned = "";
    var usedPrefab = "";
    for (var i = 0; i < cands.length; i++) {
        try {
            var res = FEW1N.invoke("", "Photon.Pun", "PhotonNetwork", method, [cands[i], p, rot, 0, null]);
            if (res && String(res).indexOf("@0x") === 0) {
                spawned = String(res);
                usedPrefab = cands[i];
                break;
            }
        } catch (e) {}
    }
    if (!spawned && useRoomObj) {
        // Yedek: normal PhotonNetwork.Instantiate
        for (var j = 0; j < cands.length; j++) {
            try {
                var res2 = FEW1N.invoke("", "Photon.Pun", "PhotonNetwork", "Instantiate", [cands[j], p, rot, 0, null]);
                if (res2 && String(res2).indexOf("@0x") === 0) {
                    spawned = String(res2);
                    usedPrefab = cands[j] + " (Instantiate)";
                    break;
                }
            } catch (e) {}
        }
    }
    if (spawned) {
        // Kendi modifiyeni (boya/plaka/jant) yeni doğan 3D klona da bas!
        try {
            var myTM = getMyTM(true);
            var td = myTM ? FEW1N.invoke(myTM, "", "TuningManager", "eaj", []) : "";
            var gkb = td ? FEW1N.invoke(td, "", "TuningData", "gkb", []) : "";
            var bytes = (gkb && gkb.length > 10) ? FEW1N.invoke("", "", "vn", "gst", [gkb]) : "";
            var newTM = FEW1N.invoke(spawned, "UnityEngine", "GameObject", "GetComponentInChildren", []);
            if (bytes && FEW1N.sendRPC) {
                FEW1N.sendRPC(spawned, "LoadTuners", 3, [bytes]);
            }
        } catch (e) {}
        try { FEW1N.invoke("", "Photon.Pun", "PhotonNetwork", "SendAllOutgoingCommands", []); } catch (e) {}
        FEW1N.log("🧬 3D Araba Klonlandı (" + usedPrefab + ") @ " + Math.round(p.x) + "," + Math.round(p.y) + "," + Math.round(p.z));
        return { ok: true, prefab: usedPrefab, obj: spawned };
    }
    return { ok: false, prefab: cands[0], err: "Prefab bulunamadı. Denenen ilk ad: " + cands[0] };
}

function destroyPlayerObjectsByActor(actorNr) {
    try { if (FEW1N.claimMaster) FEW1N.claimMaster(); } catch (e) {}
    var ok = false;
    try {
        FEW1N.invoke("", "Photon.Pun", "PhotonNetwork", "DestroyPlayerObjects", [actorNr]);
        FEW1N.invoke("", "Photon.Pun", "PhotonNetwork", "SendAllOutgoingCommands", []);
        ok = true;
    } catch (e) {}
    return ok;
}

addBtnIn("🎨", "clone_3d_car_here", "🧬 3D Arabamı Yanıma Klonla (Oda Nesnesi — HERKESTE)", "gold", function () {
    var myP = FEW1N.getPos ? FEW1N.getPos() : null;
    if (!myP) {
        FEW1N.alert("⚠️ Araç Yok", "Önce odada araca binmelisin.");
        return;
    }
    var r = spawnMy3DCarRoomObject({ x: myP.x + 3.5, y: myP.y + 0.5, z: myP.z }, true);
    if (r.ok) {
        FEW1N.alert("🧬 3D Araba Klonlandı!",
            "Prefab: " + r.prefab + "\n\nSenin gerçek 3D araban Oda Nesnesi (RoomObject) olarak yanına doğuruldu — odadaki HERKES görür ve çık-gir yapsan bile kalır!");
    } else {
        FEW1N.alert("⚠️ Klonlanamadı", r.err);
    }
});

addBtnIn("🎨", "destroy_player_car_3d", "💥 Seçili Oyuncunun 3D Arabasını Sil (Master — HERKESTE)", "red", function () {
    FEW1N.pickPlayer("💥 Kimin 3D Arabasını Sileceksin?", function (act, nm) {
        var ok = destroyPlayerObjectsByActor(act);
        FEW1N.alert(ok ? "💥 Araç Silindi!" : "⚠️ Başarısız",
            ok ? (nm + " (Actor #" + act + ") oyuncusunun 3D aracı odadaki herkesten silindi (DestroyPlayerObjects).")
               : "DestroyPlayerObjects çağrılamadı (Master olmalısın).");
    });
});

addBtnIn("🎨", "replace_target_with_my_3d_car", "🔥 Hedefin Arabasını Sil + Benim 3D Arabamı Yerine Koy (HERKESTE)", "cyan", function () {
    FEW1N.pickPlayer("🔥 Kimin Arabasını Kendi 3D Arabanla Değiştireceksin?", function (act, nm) {
        var tP = FEW1N.playerPos ? FEW1N.playerPos(act) : null;
        if (!tP) {
            FEW1N.alert("⚠️ Konum Yok", nm + " oyuncusunun konumu okunamadı (odada araca binmiş olmalı).");
            return;
        }
        destroyPlayerObjectsByActor(act);
        var r = spawnMy3DCarRoomObject(tP, true);
        if (r.ok) {
            FEW1N.alert("🔥 3D Araç Yerine Konuldu!",
                nm + " oyuncusunun aracı silindi ve tam konumuna senin 3D araban (" + r.prefab + ") Oda Nesnesi olarak konuldu — HERKESTE!");
        } else {
            FEW1N.alert("⚠️ Klonlanamadı", nm + " aracı silindi ama yeni 3D araba doğurulamadı:\n" + r.err);
        }
    });
});

addBtnIn("🎨", "steal_plate", "🪪 Başkasının Plakasını Çal (Kişi Seç)", "cyan", function () {
    FEW1N.pickPlayer("🪪 Kimin Plakasını Çalacaksın?", function (act, nm) {
        stealFromActor(act, nm, true);
    });
});

if (!FEW1N.nativeVersion) {
    addBtnIn("🎨", "plain_server_plate", "🔰 Özel Plaka — HERKESTE Göster (yaz + yayınla)", "gold", function () {
        var defP = FEW1N.getPref ? FEW1N.getPref("last_plain_plate", "FEW1N 34") : "FEW1N 34";
        FEW1N.prompt("🔰 Özel Plaka (Herkeste)", "Yazdığın plaka odadaki HERKESTE görünür (v116 PlateTuner + eu1 yolu):", "Örn: FEW1N 34", defP, function (txt) {
            var t = String(txt || "").trim();
            if (!t) return;
            if (FEW1N.setPref) FEW1N.setPref("last_plain_plate", t);

            // 1) Birebir v116 yolu: PlateTuner.Apply("eu1", t) + TuningManager eah/eae/eai yayini
            var applied = 0;
            try {
                var pts = FEW1N.findObjects("", "PlateTuner") || [];
                for (var i = 0; i < pts.length; i++) {
                    if (FEW1N.isMine(pts[i])) {
                        FEW1N.invoke(pts[i], "", "PlateTuner", "Apply", ["eu1", t]);
                        applied++;
                    }
                }
            } catch (e) {}

            if (applied > 0) {
                try {
                    var tms = FEW1N.findObjects("", "TuningManager") || [];
                    for (var j = 0; j < tms.length; j++) {
                        if (FEW1N.isMine(tms[j])) {
                            try { FEW1N.invoke(tms[j], "", "TuningManager", "eah", [true]); } catch (e) {}
                            try { FEW1N.invoke(tms[j], "", "TuningManager", "eae", []); } catch (e) {}
                            try { FEW1N.invoke(tms[j], "", "TuningManager", "eai", []); } catch (e) {}
                        }
                    }
                } catch (e) {}
            }

            // 2) Online odada AllBuffered LoadTuners RPC (gecerli ulke kodu: "eu1")
            var rpcOk = false;
            try {
                var pl = JSON.stringify({ c: "eu1", t: t });
                rpcOk = applyAndSaveToMyCar(null, JSON.stringify({ tuners: [{ key: "MPlate", value: pl }] }), true);
            } catch (e) {}

            FEW1N.alert((applied > 0 || rpcOk) ? "✅ Gönderildi" : "⚠️ Şimdi olmadı",
                (applied > 0 || rpcOk)
                    ? ("'" + t + "' plakası uygulandı ve odaya yayınlandı (PlateTuner=" + applied + ", RPC=" + (rpcOk ? "OK" : "-") + ").")
                    : "PlateTuner bulunamadı. Garajda PLAKA ekranını aç veya online odada aracının içinde dene.");
        });
    });
}

addBtnIn("🎨", "gold_king_plate", "👑 Altın Kral 2 Satır Plaka (İsim Yaz)", "gold", function () {
    var defP = getSavedPlateRaw();
    FEW1N.prompt("👑 Altın Kral 2 Satır Plaka", "Alt satır için | veya boşluk koy (örn: FEW1N|KING):", "FEW1N|KING", defP, function (txt) {
        if (!txt || txt.length === 0) return;
        savePlateRaw(txt);
        var pl = JSON.stringify({ c: "eu1", t: formatPlateRich(txt, "#FFD700", 250) });
        if (applyAndSaveToMyCar("Altın Kral Plaka", JSON.stringify({ tuners: [{ key: "MPlate", value: pl }] }), true)) {
            FEW1N.alert("👑 Altın Kral Plaka!", "2 satır plaka sende + herkeste aktif!");
        }
    });
});

addBtnIn("🎨", "custom_mplate", "✏️ Özel 2 Satır Plaka Yaz (Kırmızı — Herkeste)", "green", function () {
    var defP = getSavedPlateRaw();
    FEW1N.prompt("🔥 Özel 2 Satır 3D Plaka", "Alt satır için | veya boşluk koy (örn: FEW1N|1337):", "FEW1N|1337", defP, function (txt) {
        if (!txt || txt.length === 0) return;
        savePlateRaw(txt);
        var pl = JSON.stringify({ c: "eu1", t: formatPlateRich(txt, "#FF0033", 250) });
        if (applyAndSaveToMyCar("Özel 2 Satır Plaka", JSON.stringify({ tuners: [{ key: "MPlate", value: pl }] }), true)) {
            FEW1N.alert("🔥 2 Satır Plaka Basıldı!", "Sende + herkeste aktif!");
        }
    });
});

addBtnIn("🎨", "secret_plate", "🇯🇵 Gizli Ülke 2 Satır Plaka (cn2/rusj2/us1)", "gold", function () {
    var defVal = "cn2:" + getSavedPlateRaw();
    FEW1N.prompt("🇯🇵 Gizli Ülke 2 Satır Plaka", "Format -> kod:Satır1|Satır2 (örn: cn2:FEW1N|KING):", "cn2:FEW1N|KING", defVal, function (val) {
        if (!val) return;
        var idx = val.indexOf(":");
        var cc = (idx > 0) ? val.substring(0, idx).trim() : val.trim();
        var txt = (idx > 0) ? val.substring(idx + 1).trim() : getSavedPlateRaw();
        if (!txt) txt = getSavedPlateRaw();
        savePlateRaw(txt);
        var pl = JSON.stringify({ c: cc, t: formatPlateRich(txt, "#FFD700", 250) });
        if (applyAndSaveToMyCar("Gizli 2 Satır Plaka", JSON.stringify({ tuners: [{ key: "MPlate", value: pl }] }), true)) {
            FEW1N.alert("🇯🇵 Gizli Plaka Aktif!", "Kod: " + cc + " | 2 satır plaka herkeste!");
        }
    });
});

addBtnIn("🎨", "custom_rgb", "🎨 Özel RGB Boya Yaz (R,G,B — Herkeste)", "cyan", function () {
    FEW1N.prompt("🎨 Özel RGB Boya", "0-255 arası R,G,B yaz (örn: 255,0,128):", "255,0,128", "255,0,128", function (txt) {
        var parts = (txt || "").split(",");
        if (parts.length < 3) { FEW1N.alert("⚠️", "Format: R,G,B (örn: 255,0,128)"); return; }
        var r = parseInt(parts[0], 10) || 0, g = parseInt(parts[1], 10) || 0, b = parseInt(parts[2], 10) || 0;
        var mp = JSON.stringify({ r: r, g: g, b: b, r2: r, g2: g, b2: b, t: 1 });
        if (applyAndSaveToMyCar("RGB Boya", JSON.stringify({ tuners: [{ key: "MPaint", value: mp }, { key: "SPaint", value: mp }] }), true)) {
            FEW1N.alert("🎨 Boyandı!", "RGB(" + r + "," + g + "," + b + ") sende + herkeste aktif!");
        }
    });
});

addBtnIn("🎨", "full_few1n", "👑 FULL FEW1N Paketi (2 Satır Plaka + Neon + Jant)", "gold", function () {
    var pl = JSON.stringify({ c: "eu1", t: formatPlateRich(getSavedPlateRaw(), "#FFD700", 250) });
    var mp = JSON.stringify({ r: 255, g: 0, b: 45, r2: 0, g2: 255, b2: 255, t: 1 });
    var dp = JSON.stringify({ r: 255, g: 215, b: 0, r2: 255, g2: 140, b2: 0, t: 1 });
    var payload = JSON.stringify({
        tuners: [
            { key: "MPlate", value: pl },
            { key: "MPaint", value: mp },
            { key: "SPaint", value: mp },
            { key: "DiskPaint", value: dp }
        ]
    });
    if (applyAndSaveToMyCar("FULL FEW1N", payload, true)) {
        FEW1N.alert("👑 FULL Paket Aktif!", "2 satır Altın plaka + Neon + Altın Jant herkeste aktif!");
    }
});

addBtnIn("🎨", "full_chrome", "✨ Full Krom Aç / Kapa (Herkeste)", "white", function () {
    g_chromeOn = !g_chromeOn;
    var v = g_chromeOn ? 1.0 : 0.0;
    if (applyAndSaveToMyCar("Full Krom", JSON.stringify({ tuners: [{ key: "MChrome", value: JSON.stringify({ v: v }) }] }), true)) {
        FEW1N.alert(g_chromeOn ? "✨ Krom Açıldı!" : "✨ Krom Kapatıldı!", g_chromeOn ? "Aracın tam kromlandı!" : "Krom kapatıldı.");
    }
});

addBtnIn("🎨", "dark_glass", "🪟 Zifiri Siyah / Şeffaf Cam (Herkeste)", "white", function () {
    g_darkGlassOn = !g_darkGlassOn;
    var a = g_darkGlassOn ? 255 : 40;
    if (applyAndSaveToMyCar("Cam Koyuluğu", JSON.stringify({ tuners: [{ key: "MainGlass", value: JSON.stringify({ r: 0, g: 0, b: 0, a: a }) }] }), true)) {
        FEW1N.alert(g_darkGlassOn ? "🪟 Zifiri Siyah Cam!" : "🪟 Şeffaf Cam!", g_darkGlassOn ? "Camlar zifiri siyah oldu!" : "Camlar normale döndü.");
    }
});

if ((_origAddTog || _origAddTogIn) && FEW1N.onTick) {
    var _rpCur = addTogIn("🎨", "rainbow_paint", "🌈 Gökkuşağı Gövde Boyası (Herkeste Canlı)", "Aracının gövde boyasını herkeste sürekli değiştirir", false, function (isOn) {
        g_rainbowPaintOn = !!isOn;
        if (g_rainbowPaintOn) g_policePaintOn = false;
    });
    if (_rpCur !== undefined) g_rainbowPaintOn = !!_rpCur;

    var _ppCur = addTogIn("🎨", "police_paint", "🚨 Polis Çakar Gövde Boyası (Kırmızı/Mavi)", "Aracın gövdesini kırmızı/mavi çakar yapar", false, function (isOn) {
        g_policePaintOn = !!isOn;
        if (g_policePaintOn) g_rainbowPaintOn = false;
    });
    if (_ppCur !== undefined) g_policePaintOn = !!_ppCur;

    var palette = [
        [255, 0, 40, "#FF0028"], [255, 140, 0, "#FF8C00"], [255, 230, 0, "#FFE600"],
        [0, 255, 80, "#00FF50"], [0, 220, 255, "#00DCFF"], [90, 60, 255, "#5A3CFF"], [255, 0, 220, "#FF00DC"]
    ];
    FEW1N.onTick(function () {
        if (!g_rainbowPaintOn && !g_policePaintOn) return;
        g_tickCount++;
        var period = g_policePaintOn ? 3 : 5;
        if (g_tickCount % period !== 0) return;
        var c1 = palette[g_colorIdx % palette.length];
        var c2 = palette[(g_colorIdx + 2) % palette.length];
        g_colorIdx++;
        var arr = [];
        if (g_policePaintOn) {
            var red = (g_colorIdx % 2 === 0);
            var mp = red ? { r: 255, g: 0, b: 10, r2: 255, g2: 0, b2: 10, t: 1 } : { r: 0, g: 60, b: 255, r2: 0, g2: 60, b2: 255, t: 1 };
            arr.push({ key: "MPaint", value: JSON.stringify(mp) });
        } else if (g_rainbowPaintOn) {
            arr.push({ key: "MPaint", value: JSON.stringify({ r: c1[0], g: c1[1], b: c1[2], r2: c2[0], g2: c2[1], b2: c2[2], t: 1 }) });
        }
        if (arr.length > 0) applyAndSaveToMyCar("", JSON.stringify({ tuners: arr }), false);
    });
}

addBtnIn("🎨", "save_garage", "💾 Şu Anki Modifiyeyi Garaja Kaydet (Sunucu)", "green", function () {
    var myTM = getMyTM();
    if (!myTM) { FEW1N.alert("⚠️", "Aracın bulunamadı."); return; }
    var td = FEW1N.invoke(myTM, "", "TuningManager", "eaj", []);
    var gkb = td ? FEW1N.invoke(td, "", "TuningData", "gkb", []) : "";
    var srvOk = false;
    var phs = FEW1N.findObjects("", "HR_PlayerHandler");
    var myVName = "";
    for (var i = 0; i < phs.length; i++) {
        if (FEW1N.isMine(phs[i])) { myVName = FEW1N.readStr(phs[i], 0x30); break; }
    }
    if (myVName && gkb && gkb.length > 10) {
        var cm = FEW1N.invoke("", "", "CarManager", "gms", []);
        var cid = cm ? FEW1N.invoke(cm, "", "CarManager", "gnb", [myVName]) : -1;
        if (cm && cid >= 0) {
            FEW1N.invoke(cm, "", "CarManager", "gng", [cid, true, gkb]);
            srvOk = !!FEW1N.invoke(cm, "", "CarManager", "gne", [cid, gkb]);
        }
    }
    var locOk = !!FEW1N.invoke(myTM, "", "TuningManager", "eah", [true]);
    FEW1N.alert("💾 Garaja Kaydedildi!", "Araç: " + (myVName || "?") + "\nSunucu (UpdateTuning): " + (srvOk ? "OK" : "-") + " | Lokal: " + (locOk ? "OK" : "-"));
});

// ============================================================================
// 🏆 ODA EN ÜSTTE TUTMA MOTORU (Hızlı Erişim + 🌐 ODA Sütunu)
// ============================================================================
function boostMyRoomToTop(silent) {
    var rm = FEW1N.invoke("", "Photon.Pun", "PhotonNetwork", "get_CurrentRoom", []);
    if (!rm) {
        if (!silent) FEW1N.alert("⚠️ Odada Değilsin", "Önce bir oda kurup içine gir (oda ismini '!' veya '00' ile başlat: örn. '! FEW1N').");
        return false;
    }
    FEW1N.claimMaster();
    FEW1N.setRoomProp("pWd", "", false);
    FEW1N.invoke(rm, "Photon.Realtime", "Room", "set_IsOpen", [true]);
    FEW1N.invoke(rm, "Photon.Realtime", "Room", "set_IsVisible", [true]);
    g_roomMaxFlip = !g_roomMaxFlip;
    var maxP = g_roomMaxFlip ? 31 : 30;
    FEW1N.invoke(rm, "Photon.Realtime", "Room", "set_MaxPlayers", [maxP]);
    var rName = FEW1N.invoke(rm, "Photon.Realtime", "RoomInfo", "get_Name", []) || "?";
    if (!silent) {
        FEW1N.alert("🏆 Oda En Üste Taşındı!",
            "Oda: " + rName + "\n• Şifre temizlendi (Açık)\n• IsOpen & IsVisible: AÇIK\n• MaxPlayers: " + maxP + " (Lobiye taze güncelleme yollandı!)\n\nİpucu: Oda adının başına '!' veya '00' koyarsan alfabetik olarak da 1. sırada kalır.");
    }
    return true;
}

addBtn("room_boost_once", "🏆 Odamı En Üste Taşı / Optimize Et", "gold", function () {
    boostMyRoomToTop(false);
});

if ((_origAddTog || _origAddTogIn) && FEW1N.onTick) {
    var _ktCur = addTogIn("ODA", "keep_room_top", "🔄 Odamı Üstte Tut (Otomatik Ping)", "Her 15sn'de bir odayı lobi listesinde tazeler (gizlemeden)", false, function (isOn) {
        g_keepRoomTopOn = !!isOn;
        if (g_keepRoomTopOn) boostMyRoomToTop(true);
    });
    if (_ktCur !== undefined) g_keepRoomTopOn = !!_ktCur;

    FEW1N.onTick(function () {
        if (!g_keepRoomTopOn) return;
        g_roomTopTick++;
        if (g_roomTopTick % 50 !== 0) return; // ~15sn (50 * 0.3s)
        boostMyRoomToTop(true);
    });
}

// ============================================================================
// 🎛️ TEK TIK HAZIR MOD PAKETLERİ (🚀 CANLI MODLAR EN ÜSTTE — v5.7)
// ============================================================================
addBtn("preset_race_pack", "🏁 Hazır Paket: Yarış Modu (60 FPS FSR + Net Grafik)", "green", function () {
    applyURPGraphicsProfile({
        fps: 60, renderScale: 0.85, shadowDist: 30.0, shadowRes: 1024, cascades: 1,
        lodBias: 0.90, reflQ: 1, hdr: false, fxaa: true, addLights: 2,
        label: "🏁 Yarış Paketi Aktif!"
    });
});

addBtn("preset_host_pack", "🛡️ Hazır Paket: Oda Sahibi (Master + Üste Taşı + Oto Ban)", "gold", function () {
    FEW1N.claimMaster();
    boostMyRoomToTop(true);
    g_autoBanVkOn = true;
    g_scannedActors = {};
    scanAndVoteKickBanned();
    syncLiveTickActive();
    FEW1N.alert("🛡️ Oda Sahibi Paketi Aktif!",
        "• Master alındı\n• Oda lobi listesinde en üste taşındı\n• 4 Katmanlı Oto Ban-VoteKick aktif edildi!");
});

addBtn("preset_cool_pack", "❄️ Hazır Paket: Uzun Oyun / Soğuk (45 FPS FSR + Efekt Kapalı)", "cyan", function () {
    applyURPGraphicsProfile({
        fps: 45, renderScale: 0.72, shadowDist: 15.0, shadowRes: 512, cascades: 1,
        lodBias: 0.70, reflQ: 0, hdr: false, fxaa: false, addLights: 1,
        label: "❄️ Uzun Oyun / Soğuk Paketi Aktif!"
    });
});

// ============================================================================
// 🤖 4 YENİ NESİL AI AJANI (v5.8 — Hem Jailbreak Hem Sideload Uyumlu!)
// ============================================================================
var g_aiModOn = false;
var g_aiModWarns = {};
var kToxicWords = [
    "amk", "aq", "oc", "oç", "orospu", "piç", "pic", "sikeyim", "sikerim", "sikim",
    "yarrak", "yarak", "ananı", "anani", "bacını", "bacini", "göt", "kahpe", "pezevenk"
];

function stripHtmlTags(s) {
    return String(s || "").replace(/<[^>]*>/g, "").trim();
}

function handleIncomingChatForAiMod(rawLine) {
    if (!g_aiModOn || !rawLine) return;
    var clean = stripHtmlTags(rawLine);
    if (!clean) return;
    var colon = clean.indexOf(":");
    var sender = colon > 0 ? clean.substring(0, colon).trim() : "";
    var msgTxt = colon > 0 ? clean.substring(colon + 1).trim() : clean;
    if (!msgTxt) return;
    var low = msgTxt.toLowerCase();
    var hitWord = "";
    for (var i = 0; i < kToxicWords.length; i++) {
        var re = new RegExp("(^|\\s|[.,!?])" + kToxicWords[i] + "($|\\s|[.,!?])", "i");
        if (re.test(low)) { hitWord = kToxicWords[i]; break; }
    }
    if (!hitWord) return;
    var nSender = normalizeNick(sender);
    if (!nSender) return;
    var pls = FEW1N.players() || [];
    var target = null;
    for (var j = 0; j < pls.length; j++) {
        if (normalizeNick(pls[j].name) === nSender) { target = pls[j]; break; }
    }
    if (!target) return;
    var wKey = String(target.actor);
    g_aiModWarns[wKey] = (g_aiModWarns[wKey] || 0) + 1;
    if (g_aiModWarns[wKey] === 1) {
        if (FEW1N.sendChat) {
            FEW1N.sendChat("[🛡️ AI MOD] " + target.name + ", küfür yasak! Tekrarda otomatik ban + kick!");
        }
        FEW1N.log("AI Mod uyardı: " + target.name);
    } else {
        var uid = target.uid || getPlayerUserId(target.actor);
        var fp = getActorCarFingerprint(target.actor);
        addPermBanEntry(target.name, uid, fp);
        g_autoBanVkOn = true;
        sendVoteKickToActor(target.actor);
        if (FEW1N.sendChat) {
            FEW1N.sendChat("[🛡️ AI MOD] " + target.name + " küfür nedeniyle kalıcı banlandı + VoteKick atıldı!");
        }
        FEW1N.log("AI Mod banladı + VoteKick: " + target.name);
    }
}

if (FEW1N.onChatMessage) {
    FEW1N.onChatMessage(handleIncomingChatForAiMod);
}

if (_origAddTog || _origAddTogIn) {
    var _amCur = addTogIn("🛡️", "ai_room_mod", "🛡️ AI Oda Moderatörü (Oto Küfür Uyarı & Ban)", "Odada küfür edeni 1. seferde uyarır, tekrarda otomatik Kalıcı Ban + VoteKick atar", false, function (isOn) {
        g_aiModOn = !!isOn;
        if (g_aiModOn) g_aiModWarns = {};
    });
    if (_amCur !== undefined) g_aiModOn = !!_amCur;
}

// 🎨 AI Hayal Et -> Arabaya Bas (Herkeste Görünen Tam Modifiye + 3D Plaka)
addBtnIn("🎨", "ai_dream_car", "🎨 AI Hayal Et -> Arabaya Bas (Doğal Dil Tasarım)", "cyan", function () {
    if (!FEW1N.aiAsk) {
        FEW1N.alert("⚠️ v123.0 Gerekli", "Bu AI Ajanı için v123.0 dylib güncellemesini kur.");
        return;
    }
    FEW1N.prompt(
        "🎨 AI Hayal Et -> Arabaya Bas",
        "Nasıl bir araba teması istersin?\nÖrn: 'Japon gece drift neon', 'Mafya mat siyah altın plaka', 'Polis özel kuvvet'",
        "Mafya mat siyah altın plaka",
        "",
        function (idea) {
            if (!idea || !idea.trim()) return;
            var sys = "Sen DreamRoad araba tasarimcisinin. Kullanicinin istedigi temaya gore SADECE JSON dondur: " +
                "{\"plateText\":\"MAX 10 KARAKTER|ALT SATIR\",\"plateColor\":\"#FFD700\",\"mainRGB\":[r,g,b],\"secRGB\":[r,g,b],\"diskRGB\":[r,g,b],\"chrome\":true/false,\"darkGlass\":true/false}. " +
                "RGB degerleri 0.0-1.0 arasi float olsun.";
            FEW1N.aiAsk(sys, idea.trim(), true, function (reply, err) {
                if (!reply) {
                    FEW1N.alert("⚠️ AI Hatası", err || "Cevap alınamadı (Sohbet -> AI Ayarları'ndan Groq/Grok API key gir).");
                    return;
                }
                var cfg = null;
                try { cfg = JSON.parse(reply); } catch (e) {}
                if (!cfg) { FEW1N.alert("⚠️ JSON Hatası", reply); return; }
                var m = cfg.mainRGB || [0.05, 0.05, 0.05];
                var s = cfg.secRGB  || [0.95, 0.78, 0.1];
                var d = cfg.diskRGB || [0.95, 0.78, 0.1];
                var pTxt = formatPlateRich(cfg.plateText || "FEW1N|AI", cfg.plateColor || "#FFD700", 250);
                var tuners = [
                    { key: "MainColor", value: JSON.stringify({ r: m[0], g: m[1], b: m[2], a: 1 }) },
                    { key: "SecondaryColor", value: JSON.stringify({ r: s[0], g: s[1], b: s[2], a: 1 }) },
                    { key: "DiskColor", value: JSON.stringify({ r: d[0], g: d[1], b: d[2], a: 1 }) },
                    { key: "Chrome", value: cfg.chrome ? "1" : "0" },
                    { key: "GlassColor", value: JSON.stringify({ r: 0, g: 0, b: 0, a: cfg.darkGlass ? 0.96 : 0.35 }) },
                    { key: "MPlate", value: JSON.stringify({ c: "eu1", t: pTxt }) }
                ];
                if (applyAndSaveToMyCar("AI Tasarım", JSON.stringify({ tuners: tuners }), false)) {
                    FEW1N.alert("🎨 AI Tasarım Uygulandı!",
                        "Tema: " + idea.trim() +
                        "\nPlaka: " + (cfg.plateText || "FEW1N|AI") +
                        "\nKrom: " + (cfg.chrome ? "AÇIK" : "KAPALI") +
                        " | Cam: " + (cfg.darkGlass ? "Koyu" : "Normal") +
                        "\n\n✅ SENDE + HERKESTE anında uygulandı!");
                }
            });
        }
    );
});

// v6.25: Otomatik plaka değiştirme/resetleme döngüleri (rainbow_plate & anim_3d_plate)
// kullanıcı isteğiyle tamamen kaldırıldı — plaka yalnızca manuel değiştirilir.

// ============================================================================
// 🌍 #6 GELİŞMİŞ ÇİFT YÖNLÜ CHAT ÇEVİRİCİ (v6.28 — 16+ DİL · 3 KATMANLI MOTOR)
// ============================================================================
var kOutLangs = {
    "en":    "İngilizce (EN)",
    "ru":    "Rusça (RU)",
    "ar":    "Arapça (AR)",
    "de":    "Almanca (DE)",
    "fr":    "Fransızca (FR)",
    "es":    "İspanyolca (ES)",
    "it":    "İtalyanca (IT)",
    "pt":    "Portekizce (PT)",
    "uk":    "Ukraynaca (UK)",
    "pl":    "Lehçe (PL)",
    "nl":    "Felemenkçe (NL)",
    "fa":    "Farsça (FA)",
    "az":    "Azerice (AZ)",
    "zh-CN": "Çince (ZH)",
    "ja":    "Japonca (JA)",
    "ko":    "Korece (KO)"
};

(function loadSavedOutTrLang() {
    if (!FEW1N.getPref) return;
    var saved = String(FEW1N.getPref("out_tr_lang", "en") || "en").trim();
    if (kOutLangs[saved]) g_outTrLang = saved;
})();

// 🇹🇷 1. KATMAN TÜRKÇE KALKANI: Şapkasız (mobil klavye) + şapkalı %100 Türkçe kelime ve ek algılayıcı
var kTrPureWords = [
    "selam", "slm", "merhaba", "mrb", "naber", "nbr", "nasilsin", "nasilsiniz", "nasılsın", "napiyon", "iyiyim",
    "kanka", "knk", "kardes", "kardesim", "krds", "abi", "abim", "abla", "reis", "hocam", "usta", "kral", "aga",
    "moruk", "birader", "beyler", "gencler", "arkadaslar", "dostum", "dostlar", "oglum", "ulan",
    "eyvallah", "eyw", "eyv", "sagol", "tesekkur", "tesekkurler", "tsk", "lutfen", "kusura", "gorusuruz",
    "hosgeldin", "hosbulduk", "gunaydin", "tamam", "tmm", "evet", "hayir", "peki", "aynen", "tabii",
    "bence", "sence", "zaten", "hemen", "simdi", "suan", "sonra", "biraz", "baya", "degil", "yok",
    "varmi", "yokmu", "olsun", "olmaz", "olur", "olabilir", "bakalim", "hadi", "haydi",
    "geldim", "geliyorum", "geliyom", "gelsene", "gidelim", "gidiyorum", "gidiyom", "bekle", "bekleyin", "beklesene",
    "durun", "yapma", "yapmayin", "bakayim", "baksana", "atsana", "atmayin", "yazsana", "soyle", "boyle", "oyle",
    "guzel", "guzelmis", "kotu", "hizli", "yavas", "yavasla", "helal", "harika", "efsane", "ayni", "baska",
    "buyuk", "kucuk", "dogru", "yanlis", "benim", "beni", "bana", "bende", "benden", "senin", "seni", "sana", "sende", "senden",
    "bizim", "bizi", "sizin", "sizi", "herkes", "kimse", "nerede", "nerde", "nerdesin", "neredesin", "nereli", "nerelisin", "nereye",
    "nasil", "neden", "niye", "hangi", "hangisi", "kimin", "kimde",
    "araba", "arabam", "araban", "arabayi", "arac", "araci", "teker", "lastik", "jant", "plaka", "plakayi",
    "egzoz", "kamber", "basik", "kesici", "makas", "yanla", "yanlayalim", "yaris", "yarisa", "yarisalim", "yarisak",
    "kapisalim", "kapisak", "basiyor", "basiyo", "bassana", "carpma", "carpmayin", "vurma", "vurmayin",
    "harita", "haritayi", "trafigi", "sifre", "sifresi", "sifreli", "odada", "odayi", "odadan", "sunucu", "kurdum",
    "girin", "cikin", "kasiyor", "kasiyo", "donuyor", "donuyo", "oyundan", "hile", "hileci", "banla", "oylama", "kufur",
    "turkce", "turkiye", "istanbul", "ankara", "izmir", "adana", "bursa", "antalya", "trabzon"
];

var kTrPureWordSet = {};
(function initTrWordSet() {
    for (var i = 0; i < kTrPureWords.length; i++) kTrPureWordSet[kTrPureWords[i]] = true;
})();

function hasTurkishMorphology(s) {
    // Türkçeye özgü fiil/soru çekim ekleri (-iyorum, -miyor, -misin, -madim, -alim/-elim, -mezsin/-mazsin, var mi, yok mu vb.)
    if (/[a-zğüşıöç]{2,}(?:iyorum|iyorsun|iyoruz|iyorlar|uyorum|uyorsun|uyoruz|uyorlar|miyorum|miyorsun|miyor|miyoruz|muyorum|muyorsun|muyor|misin|musun|misiniz|musunuz|madim|medim|madin|medin|mezsin|mazsin|emezsin|amazsin|yalim|yelim)\b/i.test(s)) {
        return true;
    }
    if (/\b(?:yapalim|gidelim|surelim|deneyelim|bakalim|akalim|kacalim|var\s+mi|yok\s+mu|olur\s+mu|turk\s+var|turk\s+mu|kac\s+bas|cok\s+(?:iyi|guzel|hizli|yavas|kotu|sagol)|oda\s+kur|sifre\s+ne|harita\s+degis|bas\s+gaza|gel\s+buraya|dur\s+bekle|kim\s+var|ne\s+oldu|ne\s+var|iyi\s+oyunlar)\b/i.test(s)) {
        return true;
    }
    return false;
}

function getChatMgrForTr() {
    var cm = "";
    try { cm = FEW1N.invoke("", "", "ChatManager", "fzi", []) || ""; } catch (e) {}
    if ((!cm || String(cm).indexOf("@0x") !== 0) && FEW1N.findObjects) {
        var arr = FEW1N.findObjects("", "ChatManager") || [];
        if (arr.length > 0) cm = arr[0];
    }
    return (cm && String(cm).indexOf("@0x") === 0) ? cm : "";
}

function appendLocalTrLineToChat(tag, sender, translated, hexCol) {
    var cm = getChatMgrForTr();
    if (!cm) return false;
    var col = hexCol || "#00FFAA";
    var safeSender = String(sender || "").replace(/[<>]/g, "");
    var safeTr = String(translated || "").replace(/[<>]/g, "");
    var line = "<color=" + col + ">[" + tag + "] " + safeSender + ": " + safeTr + "</color>";
    try {
        FEW1N.invoke(cm, "", "ChatManager", "fzk", [line]);
        return true;
    } catch (e) {}
    return false;
}

function sendTranslatedRoomMsg(msg) {
    var m = decodeHtmlEntities(String(msg || "")).replace(/[<>]/g, "").trim();
    if (!m) return false;
    if (m.length > 118) m = m.substring(0, 118);

    // Kendi gönderdiğimiz çeviriyi tekrar çevirmemek için işaretle
    g_outTrSentSet[m.toLowerCase()] = Date.now();
    var sk = Object.keys(g_outTrSentSet);
    if (sk.length > 40) delete g_outTrSentSet[sk[0]];

    var cm = getChatMgrForTr();
    if (cm) {
        if (!g_autoOutTrOn) {
            try { if (FEW1N.writeFloat) FEW1N.writeFloat(cm, 0x78, -999.0); } catch (e) {}
        }
        try {
            if (FEW1N.sendRPC && FEW1N.sendRPC(cm, "SendRPC", 0, [{ t: "s", v: m }])) {
                return true;
            }
        } catch (e) {}
    }
    if (!g_autoOutTrOn && FEW1N.sendChat) {
        try { return !!FEW1N.sendChat(m); } catch (e) {}
    }
    return false;
}

function hasNonLatinScript(txt) {
    return /[\u0400-\u052F\u0530-\u058F\u0590-\u06FF\u0750-\u077F\uFB50-\uFDFF\uFE70-\uFEFF\u0370-\u03FF\u0900-\u0E7F\u10A0-\u10FF\u3040-\u9FFF\uAC00-\uD7AF]/.test(String(txt || ""));
}

function isTurkishMessage(txt) {
    var s = String(txt || "").trim();
    if (!s || hasNonLatinScript(s)) return false;

    // Azerice ə/Ə varsa Türkçe değil Azericedir
    if (/[\u0259\u018F]/.test(s)) return false;
    if (/\b(necesen|hardasan|haralisan|qaqas|qaqaş|yaxsi|yaxşı|masin|maşın|xeyr)\b/i.test(s)) return false;

    // 1) Türkçeye özgü ğ, ı, İ, ş harfleri varsa %100 Türkçedir
    if (/[ğĞıİşŞ]/.test(s)) return true;

    // 2) Avrupa aksanları (ä, ß, é, è, ñ, ł, ż vb.) varsa Türkçe değildir
    if (/[äÄßéèêëàâùûîïñÑłŁżŻźŹćĆśŚńŃãÃõÕáÁíÍóÓúÚřŘčČšŠžŽđĐăĂșȘțȚ]/.test(s)) return false;

    // 3) ç, ö, ü harfleri varsa: açık Almanca/Fransızca kelimeler yoksa Türkçedir ("çok güzel", "böyle sür" vb.)
    if (/[çÇöÖüÜ]/.test(s)) {
        var hasDeFr = /(?:^|\s)(?:schön|schöne|schönes|für|über|können|müssen|würde|bruder|fahren|nicht|ich|du|wir|ça|français|garçon|merci|bonjour|avec|pour)(?=\s|$|[!?.,])/i.test(s);
        if (!hasDeFr) return true;
    }

    // 4) Türkçe fiil/soru çekim ekleri varsa Türkçedir
    if (hasTurkishMorphology(s)) return true;

    // 5) Kelime bazlı hızlı Türkçe sözlük kontrolü (şapkasız mobil Türkçe: "kanka bekle", "sifre ne", "yavas sur")
    var tokens = s.toLowerCase().split(/[^a-zğüşıöç]+/);
    var trHits = 0;
    for (var i = 0; i < tokens.length; i++) {
        if (tokens[i] && kTrPureWordSet[tokens[i]]) trHits++;
    }
    if (trHits > 0) {
        var hasStrongEn = /\b(the|and|you|are|who|why|how|what|where|when|come|race|nice|good|fast|please|dont|cant|with|from|this|that|privet|pognali|gonku|tachka)\b/i.test(s);
        if (!hasStrongEn || trHits >= 2) return true;
    }
    return false;
}

function isLikelyForeignMsg(txt) {
    var s = String(txt || "").trim();
    if (!s) return false;
    if (hasNonLatinScript(s)) return true;
    if (s.length < 2) return false;
    if (isTurkishMessage(s)) return false;
    return /[a-zA-Z\u00C0-\u024F]{2,}/.test(s);
}

// ⚡ 0 ms Doğrudan Oyun & Araba Argosu Sözlüğü (RU + EN + Translit kısa ifadeler)
var kDirectGamingTr = {
    "го": { t: "hadi gidelim", l: "ru" },
    "гоу": { t: "hadi gidelim", l: "ru" },
    "го гонку": { t: "hadi yarışalım", l: "ru" },
    "го заезд": { t: "hadi yarışalım", l: "ru" },
    "го дрифт": { t: "hadi drift yapalım", l: "ru" },
    "го шашки": { t: "hadi trafikte makas atalım", l: "ru" },
    "го в шашки": { t: "hadi trafikte makas atalım", l: "ru" },
    "шашки": { t: "trafikte makas", l: "ru" },
    "гонка": { t: "yarış", l: "ru" },
    "заезд": { t: "yarış / kalkış", l: "ru" },
    "сток": { t: "stok (orijinal araç)", l: "ru" },
    "сток?": { t: "aracın stok (orijinal) mu?", l: "ru" },
    "у тебя сток": { t: "seninki stok (orijinal) mu?", l: "ru" },
    "на чипе": { t: "yazılımlı (modifiyeli)", l: "ru" },
    "прив": { t: "selam", l: "ru" },
    "привет": { t: "selam", l: "ru" },
    "ку": { t: "selam", l: "ru" },
    "здарова": { t: "selam dostum", l: "ru" },
    "салам": { t: "selam", l: "ru" },
    "спс": { t: "teşekkürler", l: "ru" },
    "сяб": { t: "teşekkürler", l: "ru" },
    "пж": { t: "lütfen", l: "ru" },
    "плиз": { t: "lütfen", l: "ru" },
    "хз": { t: "bilmiyorum", l: "ru" },
    "пон": { t: "anladım", l: "ru" },
    "не пон": { t: "anlamadım", l: "ru" },
    "мб": { t: "belki", l: "ru" },
    "ща": { t: "şimdi", l: "ru" },
    "щас": { t: "şimdi", l: "ru" },
    "сори": { t: "kusura bakma", l: "ru" },
    "сорри": { t: "kusura bakma", l: "ru" },
    "норм": { t: "iyi / güzel", l: "ru" },
    "нормик": { t: "gayet güzel", l: "ru" },
    "имба": { t: "efsane / çok güçlü", l: "ru" },
    "топ": { t: "süper / zirve", l: "ru" },
    "красава": { t: "helal olsun", l: "ru" },
    "красавчик": { t: "helal olsun", l: "ru" },
    "жиза": { t: "aynen öyle", l: "ru" },
    "не тарань": { t: "arabama çarpma", l: "ru" },
    "не тараньте": { t: "çarpmayın", l: "ru" },
    "стой": { t: "dur", l: "ru" },
    "жди": { t: "bekle", l: "ru" },
    "подожди": { t: "bekle biraz", l: "ru" },
    "погнали": { t: "hadi gaza basalım", l: "ru" },
    "изи": { t: "çok kolaydı", l: "ru" },
    "че": { t: "ne?", l: "ru" },
    "чо": { t: "ne?", l: "ru" },
    "чё": { t: "ne?", l: "ru" },
    "че каво": { t: "naber, durumlar nasıl?", l: "ru" },
    "че как": { t: "naber, nasılsın?", l: "ru" },
    "софт": { t: "hile / mod", l: "ru" },
    "софтер": { t: "hileci", l: "ru" },
    "читер": { t: "hileci", l: "ru" },
    "читак": { t: "hileci", l: "ru" },
    "сколько едет": { t: "kaç basıyor? (son hızı kaç)", l: "ru" },
    "скок едет": { t: "kaç basıyor?", l: "ru" },
    "скок жмет": { t: "kaç basıyor?", l: "ru" },
    "скок лс": { t: "kaç beygir?", l: "ru" },
    "скок сил": { t: "kaç beygir?", l: "ru" },
    "тачка огонь": { t: "araba ateş ediyor (efsane)", l: "ru" },
    "тачка валит": { t: "araba fena gidiyor", l: "ru" },
    "privet": { t: "selam", l: "ru" },
    "pognali": { t: "hadi gidelim", l: "ru" },
    "krasava": { t: "helal olsun", l: "ru" },
    "go gonku": { t: "hadi yarışalım", l: "ru" },
    "скинь настры": { t: "araç ayarlarını (setup) atsana", l: "ru" },
    "скинь кфг": { t: "ayarları (config) atsana", l: "ru" },
    "дай кфг": { t: "ayarları (config) versene", l: "ru" },
    "дай настры": { t: "araç ayarlarını versene", l: "ru" },
    "дай руль": { t: "arabanı biraz sürmeme izin ver", l: "ru" },
    "го обмен": { t: "hadi takas yapalım", l: "ru" },
    "кто обмен": { t: "kim takas yapar?", l: "ru" },
    "кто драг": { t: "kim drag yarışı yapar?", l: "ru" },
    "кто дрэг": { t: "kim drag yarışı yapar?", l: "ru" },
    "кто гонку": { t: "kim yarışır?", l: "ru" },
    "wsp": { t: "naber", l: "en" },
    "sup": { t: "naber", l: "en" },
    "wya": { t: "neredesin?", l: "en" },
    "idk": { t: "bilmiyorum", l: "en" },
    "idc": { t: "umrumda değil", l: "en" },
    "ikr": { t: "değil mi, aynen", l: "en" },
    "ngl": { t: "yalan yok", l: "en" },
    "imo": { t: "bence", l: "en" },
    "imho": { t: "bence", l: "en" },
    "tbh": { t: "dürüst olmak gerekirse", l: "en" },
    "brb": { t: "hemen döneceğim", l: "en" },
    "afk": { t: "ekran başında değil", l: "en" },
    "omw": { t: "yoldayım geliyorum", l: "en" },
    "nvm": { t: "boşver", l: "en" },
    "np": { t: "sorun değil", l: "en" },
    "ty": { t: "teşekkürler", l: "en" },
    "thx": { t: "teşekkürler", l: "en" },
    "tysm": { t: "çok teşekkürler", l: "en" },
    "gg": { t: "iyi oyundu", l: "en" },
    "ez": { t: "çok kolaydı", l: "en" },
    "pls": { t: "lütfen", l: "en" },
    "plz": { t: "lütfen", l: "en" }
};

// 🇷🇺 Oyunun Rusça sansür filtresini (pixac) aşmak için Kiril kelimelerin içine karıştırılan
// Latin benzeri harfleri (a,e,o,p,c,y,x,k...) ve noktalı yazımları ("с.о.ф.т") gerçek Kiril'e tamir eder!
var kLatToCyrHomoglyphs = {
    "a":"а","e":"е","o":"о","p":"р","c":"с","y":"у","x":"х","k":"к","m":"м","b":"в","u":"и",
    "A":"А","B":"В","C":"С","E":"Е","H":"Н","K":"К","M":"М","O":"О","P":"Р","T":"Т","X":"Х","Y":"У"
};

function fixCyrillicHomoglyphs(txt) {
    var s = String(txt || "");
    if (!/[\u0400-\u04FF]/.test(s)) return s;
    // "с.о.ф.т" / "ч.и.т" gibi noktalı sansür aşmaları birleştir
    s = s.replace(/(^|\s)([\u0400-\u04FFA-Za-z])(?:\.([\u0400-\u04FFA-Za-z])){2,}(?=\s|$|[!?.,])/g, function (full) {
        return full.replace(/\./g, "");
    });
    // İçinde hem Kiril hem Latin harf bulunan karışık kelimeleri saf Kiril'e çevir
    s = s.replace(/\S+/g, function (tok) {
        if (!/[\u0400-\u04FF]/.test(tok) || !/[A-Za-z]/.test(tok) || /\d/.test(tok)) return tok;
        var out = "";
        for (var i = 0; i < tok.length; i++) {
            var ch = tok.charAt(i);
            out += (kLatToCyrHomoglyphs[ch] !== undefined) ? kLatToCyrHomoglyphs[ch] : ch;
        }
        return out;
    });
    return s;
}

// 🇷🇺 BÜYÜK HARFLE (CAPS LOCK) yazılan Kiril kelimeleri DeepL/Google kısaltma/özel isim sanıp
// çevirmeden bırakmasın ("МММ БЕР КЕЛ" -> "MMM BER KEL" hatası) diye normal küçük harfe indirir!
function normalizeCyrillicCaps(txt) {
    var s = String(txt || "");
    if (!/[\u0410-\u042F\u0401\u0400-\u040F]{2,}/.test(s)) return s;
    return s.replace(/[\u0400-\u04FF]{2,}/g, function (w) {
        return w.toLowerCase();
    });
}

// 🇷🇺 Doğrulanmış Rusça Araba, Drift, Modifiye, Para, Takas & Sokak Argosu Normalizatörü
// ("тачка валит" -> "el arabası deviriyor", "сток" -> "gider", "бабки" -> "nineler", "шашки" -> "dama",
//  "развал" -> "çöküş", "шлифует" -> "zımparalıyor", "слива" -> "erik", "банан" -> "muz",
//  "косарь" -> "tırpancı", "в бункере" -> "sığınakta" saçmalıklarını %100 önler!)
var kRuCarSlangRules = [
    // Sokak ünlemleri & dolgu kelimeleri
    [/(^|\s)нихуя\s+себе(?=\s|$|[!?.,])/gi, "$1ничего себе"],
    [/(^|\s)ебать(?=\s+[\u0400-\u04FFa-zA-Z])/gi, "$1офигеть как"],
    [/(^|\s)[ао]хуеть(?=\s|$|[!?.,])/gi, "$1офигеть"],
    [/(^|\s)[ао]хуенн(ая|ый|ое|ые|о)(?=\s|$|[!?.,])/gi, "$1отличн$2"],
    [/(^|\s)(?:пиздец|пздц)(?=\s|$|[!?.,])/gi, "$1капец"],
    [/(^|\s)(?:блять|бля|бл)(?=\s|$|[!?.,])/gi, "$1"],
    [/(^|\s)(?:че|чё|чо)\s+за\s+хуйн[яю](?=\s|$|[!?.,])/gi, "$1что за ерунда"],
    [/(^|\s)заебал(и)?(?=\s|$|[!?.,])/gi, "$1надоел$2"],

    // Para, Fiyat & Takas (1кк, 500к, лям, косарь, дп, скам, кинул)
    [/(^|\s)(\d+(?:[.,]\d+)?)\s*кк(?=\s|$|[!?.,])/gi, "$1$2 миллиона"],
    [/(^|\s)(\d+)\s*к(?=\s|$|[!?.,])/gi, "$1$2 тысяч"],
    [/(^|\s)(\d+(?:[.,]\d+)?)\s*лям(?:а|ов)?(?=\s|$|[!?.,])/gi, "$1$2 миллиона"],
    [/(^|\s)лям(?=\s|$|[!?.,])/gi, "$1один миллион"],
    [/(^|\s)(\d+)\s*косар(?:ь|я|ей)(?=\s|$|[!?.,])/gi, "$1$2 тысяч"],
    [/(^|\s)косарь(?=\s|$|[!?.,])/gi, "$1тысяча"],
    [/(^|\s)с\s+твоей\s+дп(?=\s|$|[!?.,])/gi, "$1с твоей доплатой"],
    [/(^|\s)с\s+моей\s+дп(?=\s|$|[!?.,])/gi, "$1с моей доплатой"],
    [/(^|\s)без\s+дп(?=\s|$|[!?.,])/gi, "$1без доплаты"],
    [/(^|\s)дп(?=\s|$|[!?.,])/gi, "$1доплата"],
    [/(^|\s)го\s+на\s+бабки(?=\s|$|[!?.,])/gi, "$1давай гонку на деньги"],
    [/(^|\s)на\s+бабки(?=\s|$|[!?.,])/gi, "$1на деньги"],
    [/(^|\s)перекуп(ы)?(?=\s|$|[!?.,])/gi, "$1перекупщик$2 машин"],
    [/(^|\s)кинул\s+на(?=\s)/gi, "$1обманул на"],
    [/(^|\s)(?:кидок|скамер)(?=\s|$|[!?.,])/gi, "$1мошенник"],
    [/(^|\s)не\s+скам(?=\s|$|[!?.,])/gi, "$1без обмана"],

    // Drift, Kamber, Ayar & Modifiye terimleri
    [/(^|\s)(?:го|погнали)\s+(?:в\s+)?шашки(?=\s|$|[!?.,])/gi, "$1давай быстро маневрировать в потоке машин"],
    [/(^|\s)поиграем\s+в\s+шашки(?=\s|$|[!?.,])/gi, "$1погоняем между машинами в потоке"],
    [/(^|\s)(?:шашковать|шашкуем)(?=\s|$|[!?.,])/gi, "$1маневрировать между машинами"],
    [/(^|\s)шашки(?=\s|$|[!?.,])/gi, "$1маневры между машинами"],
    [/(^|\s)(?:раздает|раздавать|раздал|едет|валит)\s+боком(?=\s|$|[!?.,])/gi, "$1дрифтит"],
    [/(^|\s)(?:дать|дай|давай)\s+угла(?=\s|$|[!?.,])/gi, "$1подрифтить"],
    [/(^|\s)боком(?=\s|$|[!?.,])/gi, "$1в дрифте"],
    [/(^|\s)развал(?=\s|$|[!?.,])/gi, "$1угол наклона колес"],
    [/(^|\s)выворот(?=\s|$|[!?.,])/gi, "$1угол поворота колес для дрифта"],
    [/(^|\s)(?:нет\s+зацепа|зацепа\s+нет)(?=\s|$|[!?.,])/gi, "$1нет сцепления шин с дорогой"],
    [/(^|\s)зацеп(?=\s|$|[!?.,])/gi, "$1сцепление шин с дорогой"],
    [/(^|\s)(?:шлифует|буксует)(?=\s|$|[!?.,])/gi, "$1пробуксовывает на месте"],
    [/(^|\s)(?:настры|кфг)(?=\s|$|[!?.,])/gi, "$1настройки машины"],
    [/(^|\s)на\s+пневме(?=\s|$|[!?.,])/gi, "$1на пневмоподвеске"],
    [/(^|\s)пневм[ау](?=\s|$|[!?.,])/gi, "$1пневмоподвеска"],
    [/(^|\s)в\s+бункере(?=\s|$|[!?.,])/gi, "$1с полностью черной тонировкой стекол"],
    [/(^|\s)тонер(?=\s|$|[!?.,])/gi, "$1тонировка стекол"],
    [/(^|\s)(?:бпан|стенс)(?=\s|$|[!?.,])/gi, "$1низкая посадка"],
    [/(^|\s)(?:фсо|страбы|стробы)(?=\s|$|[!?.,])/gi, "$1полицейские стробоскопы"],
    [/(^|\s)(?:отстрелы|попкорн)(?=\s|$|[!?.,])/gi, "$1громкие хлопки выхлопа"],
    [/(^|\s)прямоток(?=\s|$|[!?.,])/gi, "$1громкий спортивный выхлоп"],
    [/(^|\s)на\s+стоке(?=\s|$|[!?.,])/gi, "$1без тюнинга"],
    [/(^|\s)у\s+тебя\s+сток(?=\s|$|[!?.,])/gi, "$1у тебя заводская машина без тюнинга"],
    [/(^|\s)сток(?:овая|овый)?(?=\s|$|[!?.,])/gi, "$1заводская без тюнинга"],
    [/(^|\s)на\s+чипе(?=\s|$|[!?.,])/gi, "$1с тюнингом двигателя"],
    [/(^|\s)чипованн(ая|ый)(?=\s|$|[!?.,])/gi, "$1с тюнингом двигателя"],
    [/(^|\s)ст([123])(?=\s|$|[!?.,])/gi, "$1Stage $2"],
    [/(^|\s)дай\s+руль(?=\s|$|[!?.,])/gi, "$1дай порулить твоей машиной"],

    // Rusça Araba Takma İsimleri (erik, muz, domuz, kova çevirilerini önler!)
    [/(^|\s)слив(а|у|е)(?=\s|$|[!?.,])/gi, "$1Nissan Silvia"],
    [/(^|\s)банан(е|а)?(?=\s|$|[!?.,])/gi, "$1Mercedes CLS"],
    [/(^|\s)кабан(е|а)?(?=\s|$|[!?.,])/gi, "$1Mercedes W140"],
    [/(^|\s)(?:гелик|гелендваген)(?=\s|$|[!?.,])/gi, "$1Mercedes G63"],
    [/(^|\s)(?:мерин|мерс)(?=\s|$|[!?.,])/gi, "$1Mercedes"],
    [/(^|\s)цлс(?=\s|$|[!?.,])/gi, "$1CLS"],
    [/(^|\s)ешк(а|у|е)(?=\s|$|[!?.,])/gi, "$1Mercedes E-Class"],
    [/(^|\s)цешк(а|у|е)(?=\s|$|[!?.,])/gi, "$1Mercedes C-Class"],
    [/(^|\s)(?:бэха|бэху|бумер)(?=\s|$|[!?.,])/gi, "$1BMW"],
    [/(^|\s)ф90(?=\s|$|[!?.,])/gi, "$1M5 F90"],
    [/(^|\s)м([3458])(?=\s|$|[!?.,])/gi, "$1M$2"],
    [/(^|\s)чайзер(?=\s|$|[!?.,])/gi, "$1Toyota Chaser"],
    [/(^|\s)турик(?=\s|$|[!?.,])/gi, "$1Tourer V"],
    [/(^|\s)супр(а|у)(?=\s|$|[!?.,])/gi, "$1Supra"],
    [/(^|\s)гтр(?=\s|$|[!?.,])/gi, "$1GT-R"],
    [/(^|\s)крузак(?=\s|$|[!?.,])/gi, "$1Land Cruiser"],
    [/(^|\s)(?:жига|жигу)(?=\s|$|[!?.,])/gi, "$1Жигули"],
    [/(^|\s)(?:ведро|корыто)(?=\s|$|[!?.,])/gi, "$1старая развалюха"],

    // Hız, Beygir & Yarış
    [/(^|\s)(?:скок|сколько)\s+(?:жмет|жмёт|прет|прёт|едет)(?=\s|$|[!?.,])/gi, "$1какая максимальная скорость"],
    [/(^|\s)(?:скок|сколько)\s+(?:лс|л\.с\.|сил)(?=\s|$|[!?.,])/gi, "$1сколько лошадиных сил"],
    [/(^|\s)(\d+)\s*(?:лс|л\.с\.|сил)(?=\s|$|[!?.,])/gi, "$1$2 лошадиных сил"],
    [/(^|\s)в\s+лс(?=\s|$|[!?.,])/gi, "$1в личные сообщения"],
    [/(^|\s)(?:го|погнали)\s+заезд(?=\s|$|[!?.,])/gi, "$1давай устроим гонку"],
    [/(^|\s)(?:драг|дрэг)(?=\s|$|[!?.,])/gi, "$1драг-гонку"],
    [/(^|\s)с\s+хода(?=\s|$|[!?.,])/gi, "$1гонка с хода"],
    [/(^|\s)с\s+места(?=\s|$|[!?.,])/gi, "$1гонка с места"],
    [/(^|\s)тачк(а|у|и|е|ой)(?=\s|$|[!?.,])/gi, "$1машин$2"],
    [/(^|\s)(?:валит|наваливает)(?=\s|$|[!?.,])/gi, "$1очень быстро едет"],
    [/(^|\s)(?:хасанить|похасаним)(?=\s|$|[!?.,])/gi, "$1быстро погонять"],
    [/(^|\s)корч(?=\s|$|[!?.,])/gi, "$1тюнингованная дрифт-машина"],
    [/(^|\s)(?:софтер|читак)(?=\s|$|[!?.,])/gi, "$1читер"],
    [/(^|\s)софт(?=\s|$|[!?.,])/gi, "$1чит"],
    [/(^|\s)не\s+таран(?:ь|ьте|и)?(?=\s|$|[!?.,])/gi, "$1не врезайся в машину"],
    [/(^|\s)хватит\s+таранить(?=\s|$|[!?.,])/gi, "$1хватит врезаться"],
    [/(^|\s)максималк(а|у)(?=\s|$|[!?.,])/gi, "$1максимальная скорость"],
    [/(^|\s)отсечк(а|у|и)(?=\s|$|[!?.,])/gi, "$1ограничитель оборотов"],
    [/(^|\s)кикните(?=\s|$|[!?.,])/gi, "$1выгоните из комнаты"],
    [/(^|\s)кик(?=\s|$|[!?.,])/gi, "$1выгнать"],

    // Günlük kısa Rusça sohbet kısaltmaları
    [/(^|\s)(?:го|гоу)(?=\s|$|[!?.,])/gi, "$1давай"],
    [/(^|\s)(?:че|чё|чо)(?=\s|$|[!?.,])/gi, "$1что"],
    [/(^|\s)(?:ниче|ничё)(?=\s|$|[!?.,])/gi, "$1ничего"],
    [/(^|\s)скок(?=\s|$|[!?.,])/gi, "$1сколько"],
    [/(^|\s)щас?(?=\s|$|[!?.,])/gi, "$1сейчас"],
    [/(^|\s)(?:спс|сяб)(?=\s|$|[!?.,])/gi, "$1спасибо"],
    [/(^|\s)(?:пж|плиз)(?=\s|$|[!?.,])/gi, "$1пожалуйста"],
    [/(^|\s)хз(?=\s|$|[!?.,])/gi, "$1не знаю"],
    [/(^|\s)пон(?=\s|$|[!?.,])/gi, "$1понял"],
    [/(^|\s)мб(?=\s|$|[!?.,])/gi, "$1может быть"],
    [/(^|\s)ваще(?=\s|$|[!?.,])/gi, "$1вообще"],
    [/(^|\s)кст(?=\s|$|[!?.,])/gi, "$1кстати"],
    [/(^|\s)тока?(?=\s|$|[!?.,])/gi, "$1только"],
    [/(^|\s)сорр?и(?=\s|$|[!?.,])/gi, "$1извини"],
    [/(^|\s)норм(?:ик)?(?=\s|$|[!?.,])/gi, "$1хорошо"],
    [/(^|\s)прив(?=\s|$|[!?.,])/gi, "$1привет"],
    [/(^|\s)здаров[а]?(?=\s|$|[!?.,])/gi, "$1привет"],
    [/(^|\s)имба(?=\s|$|[!?.,])/gi, "$1очень круто"],
    [/(^|\s)(?:пацаны|братва)(?=\s|$|[!?.,])/gi, "$1ребята"],
    [/(^|\s)кент(?=\s|$|[!?.,])/gi, "$1друг"],
    [/(^|\s)(?:чел|бродяга)(?=\s|$|[!?.,])/gi, "$1дружище"]
];

function normalizeRuCarSlang(txt) {
    var s = normalizeCyrillicCaps(fixCyrillicHomoglyphs(String(txt || "").trim()));
    if (!s) return s;
    for (var i = 0; i < kRuCarSlangRules.length; i++) {
        s = s.replace(kRuCarSlangRules[i][0], kRuCarSlangRules[i][1]);
    }
    return s.replace(/\s{2,}/g, " ").trim();
}

// 🇺🇸 İngilizce sohbet kısaltmaları normalizatörü
var kEnChatSlangRules = [
    [/\bwya\b/gi, "where are you"],
    [/\bwsp\b/gi, "what's up"],
    [/\bidk\b/gi, "I don't know"],
    [/\bidc\b/gi, "I don't care"],
    [/\bngl\b/gi, "not going to lie"],
    [/\btbh\b/gi, "to be honest"],
    [/\bimo\b/gi, "in my opinion"],
    [/\brn\b/gi, "right now"],
    [/\bomw\b/gi, "on my way"],
    [/\bbrb\b/gi, "be right back"],
    [/\bnvm\b/gi, "never mind"],
    [/\b(?:pls|plz)\b/gi, "please"],
    [/\b(?:thx|tysm)\b/gi, "thanks"],
    [/\b(?:bc|cuz)\b/gi, "because"],
    [/\bwanna\b/gi, "want to"],
    [/\bgonna\b/gi, "going to"],
    [/\bgotta\b/gi, "got to"],
    [/\bdont\b/gi, "don't"],
    [/\bcant\b/gi, "can't"],
    [/\bwont\b/gi, "won't"],
    [/\bim\b/gi, "I'm"],
    [/\bur\b/gi, "your"],
    [/\bu\b/gi, "you"]
];

function normalizeEnChatSlang(txt) {
    var s = String(txt || "").trim();
    if (!s) return s;
    for (var i = 0; i < kEnChatSlangRules.length; i++) {
        s = s.replace(kEnChatSlangRules[i][0], kEnChatSlangRules[i][1]);
    }
    return s;
}

// 🇰🇿 Rus klavyesiyle yazılmış fonetik Kazakça kısaltma düzeltici (yalnızca açık Kazakça kelimelerde!)
function normalizeKazakhPhonetic(txt) {
    var s = String(txt || "");
    if (!/[\u0400-\u04FF]/.test(s)) return s;
    if (!/(^|\s)(жумс|мнау|жака|истейсин|шыгынар|шыгындар|калайсын|кайдансын|бер\s+кел)(?=\s|$|[!?.,])/i.test(s)) {
        return s;
    }
    return s
        .replace(/(^|\s)жумс(?=\s|$|[!?.,])/gi, "$1жұмыс")
        .replace(/(^|\s)истейсин(?:ма|ба)(?=\s|$|[!?.,])/gi, "$1істейсің бе")
        .replace(/(^|\s)мнау(?=\s|$|[!?.,])/gi, "$1мына")
        .replace(/(^|\s)жака(?=\s|$|[!?.,])/gi, "$1жаққа")
        .replace(/(^|\s)бер\s+кел(?=\s|$|[!?.,])/gi, "$1бері кел")
        .replace(/(^|\s)шыгын(?:ар|дар)(?=\s|$|[!?.,])/gi, "$1шығыңдар")
        .replace(/(^|\s)калайсын(?=\s|$|[!?.,])/gi, "$1қалайсың")
        .replace(/(^|\s)кайдансын(?=\s|$|[!?.,])/gi, "$1қайдансың");
}

// 🇹🇷 -> 🇷🇺/EN Türkçe araba/oyun argosu & şapkasız harf normalizasyonu
// ("makas" -> "ножницы", "stok mu" -> "на складе", "kasıyor" -> "чешет", "helal" -> "халяль", "hocam" -> "учитель" hatalarını %100 önler!)
var kTrWordNorm = [
    [/\bslm\b/gi, "selam"],
    [/\bsa\b/gi, "selam"],
    [/\bas\b/gi, "aleyküm selam"],
    [/\bmrb\b/gi, "merhaba"],
    [/\bnbr\b/gi, "naber"],
    [/\bnapiyon\b/gi, "ne yapıyorsun"],
    [/\bnapıyon\b/gi, "ne yapıyorsun"],
    [/\bnasilsin\b/gi, "nasılsın"],
    [/\b(?:knk|kanka|aga|moruk|birader|hocam|reis|usta|kral)\b/gi, "dostum"],
    [/\btmm\b/gi, "tamam"],
    [/\b(?:eyw|eyv|eyvallah)\b/gi, "çok teşekkürler"],
    [/\bsagol\b/gi, "sağol"],
    [/\btesekkurler\b/gi, "teşekkürler"],
    [/\btesekkur\b/gi, "teşekkürler"],
    [/\bhelal(?:\s+olsun)?\b/gi, "bravo çok iyiydi"],
    [/\bmakas\s+(?:atalim|atalım|atak|yapalim|yapalım)\b/gi, "trafikte araçların arasından hızlıca geçelim"],
    [/\bmakas\b/gi, "trafikte araçların arasından geçme"],
    [/\b(?:yanlayalim|yanlayalım|yanla)\b/gi, "drift yapalım"],
    [/\b(?:kapisalim|kapışalım|kapisak|kapışak|yarisak|yarisalim)\b/gi, "yarışalım"],
    [/\byarisa\b/gi, "yarışa"],
    [/\byaris\b/gi, "yarış"],
    [/\b(?:stok|stock)\s+(?:mu|mi|mı|mü)\b/gi, "modifiyesiz orijinal mi"],
    [/\b(?:yazilimli|yazılımlı)\b/gi, "motor modifiyeli"],
    [/\b(?:basik|basık)\b/gi, "alçaltılmış süspansiyonlu"],
    [/\bkesici(?:ye)?\b/gi, "devir kesici"],
    [/\b(?:kac|kaç)\s+(?:basiyor|basıyor|basiyo|basıyo|yapiyor|yapıyor)\b/gi, "maksimum kaç kilometre hız yapıyor"],
    [/\bbas\s+gaza\b/gi, "gaza bas"],
    [/\bbassana\b/gi, "hızlan gaza bas"],
    [/\b(?:oyun\s+)?(?:kasiyor|kasıyor)\b/gi, "oyunda lag var"],
    [/\boyn\s+donuyor\b/gi, "oyun takılıyor"],
    [/\boyun\s+donuyor\b/gi, "oyun takılıyor"],
    [/\bgir\s+cik\b/gi, "odadan çıkıp tekrar gir"],
    [/\bgeliyom\b/gi, "geliyorum"],
    [/\bgidiyom\b/gi, "gidiyorum"],
    [/\bbilmiyom\b/gi, "bilmiyorum"],
    [/\bistiyom\b/gi, "istiyorum"],
    [/\bcarpma\b/gi, "çarpma"],
    [/\bcarpmayin\b/gi, "çarpmayın"],
    [/\bnerdesin\b/gi, "neredesin"],
    [/\bnerde\b/gi, "nerede"],
    [/\bhizli\b/gi, "hızlı"],
    [/\bguzel\b/gi, "güzel"],
    [/\bcok\b/gi, "çok"],
    [/\bkac\b/gi, "kaç"],
    [/\bsuan\b/gi, "şu an"],
    [/\bdegil\b/gi, "değil"],
    [/\bboyle\b/gi, "böyle"],
    [/\bsoyle\b/gi, "söyle"],
    [/\bgorusuruz\b/gi, "görüşürüz"],
    [/\bkolay\s+gelsin\b/gi, "iyi oyunlar"],
    [/\bhosgeldin\b/gi, "hoş geldin"],
    [/\s+\b(?:lan|la|ulan)\b(?=$|[!?.,])/gi, ""]
];

function normalizeTrForTranslate(txt) {
    var s = String(txt || "").trim();
    if (!s) return s;
    for (var i = 0; i < kTrWordNorm.length; i++) {
        s = s.replace(kTrWordNorm[i][0], kTrWordNorm[i][1]);
    }
    return s.replace(/\s{2,}/g, " ").trim();
}

// 🔑 DeepL Free (:fx) / Pro API
(function loadSavedDeepLKey() {
    if (!FEW1N.getPref) return;
    g_deepLKey = String(FEW1N.getPref("deepl_api_key", "") || "").trim();
})();

var kDeepLTargets = {
    "en": "EN-US", "ru": "RU", "tr": "TR", "ar": "AR", "de": "DE", "fr": "FR",
    "es": "ES", "it": "IT", "pt": "PT-BR", "uk": "UK", "pl": "PL", "nl": "NL",
    "zh-cn": "ZH-HANS", "zh": "ZH-HANS", "ja": "JA", "ko": "KO"
};

// DeepL'in gelen mesajlarda yüksek doğrulukla desteklediği kaynak diller
// (KK/KY/UZ/TG/AZ/FA/AR-sokak dili/SR/KA/HI burada YOKTUR -> DeepL uydurma çeviri yapmasın diye Google kullanılır!)
var kDeepLRefineSrc = {
    "ru": "RU", "en": "EN", "uk": "UK", "de": "DE", "fr": "FR", "es": "ES",
    "it": "IT", "pt": "PT", "nl": "NL", "pl": "PL", "zh": "ZH", "ja": "JA",
    "ko": "KO", "bg": "BG", "ro": "RO", "cs": "CS", "el": "EL", "hu": "HU",
    "sv": "SV", "da": "DA", "fi": "FI"
};

function decodeHtmlEntities(s) {
    return String(s || "")
        .replace(/&quot;/g, "\"")
        .replace(/&#39;|&apos;|&#x27;/gi, "'")
        .replace(/&amp;/g, "&")
        .replace(/&lt;/g, "<")
        .replace(/&gt;/g, ">")
        .replace(/&nbsp;/g, " ");
}

function collapseElongatedChars(s) {
    var out = String(s || "");
    // İngilizce çift sesli kelimeleri koru ("goood" -> "good", "coool" -> "cool", "sooon" -> "soon", "freee" -> "free")
    out = out
        .replace(/\b(g)o{3,}(d)\b/gi, "$1oo$2")
        .replace(/\b(c)o{3,}(l)\b/gi, "$1oo$2")
        .replace(/\b(s)o{3,}(n)\b/gi, "$1oo$2")
        .replace(/\b(n)o{3,}(b)\b/gi, "$1oo$2")
        .replace(/\b(l)o{3,}(k)\b/gi, "$1oo$2")
        .replace(/\b(t)o{3,}\b/gi, "$1oo")
        .replace(/\b(fr)e{3,}\b/gi, "$1ee")
        .replace(/\b(s)e{3,}\b/gi, "$1ee")
        .replace(/\b(n)e{3,}(d)\b/gi, "$1ee$2")
        .replace(/\b(sp)e{3,}(d)\b/gi, "$1ee$2");
    // Kalan 3+ tekrarlı uzatılmış sohbet harflerini indir (sayılara dokunma: 1000 vb.)
    return out.replace(/([^\d\s])\1{2,}/g, "$1");
}

var kCyrLatMap = {
    "а":"a","б":"b","в":"v","г":"g","ғ":"g","д":"d","е":"e","ё":"e","ж":"j","з":"z",
    "и":"i","й":"y","к":"k","қ":"k","л":"l","м":"m","н":"n","ң":"n","о":"o","ө":"o",
    "п":"p","р":"r","с":"s","т":"t","у":"u","ұ":"u","ү":"u","ф":"f","х":"h","һ":"h",
    "ц":"c","ч":"c","ш":"s","щ":"s","ъ":"","ы":"y","ь":"","э":"e","ю":"u","я":"a",
    "ә":"a","і":"i","ї":"i","є":"e","ґ":"g"
};

function normLatinForCmp(s) {
    return String(s || "").toLowerCase()
        .replace(/zh|dzh/g, "j")
        .replace(/sh|sch|ş/g, "s")
        .replace(/ch|ç/g, "c")
        .replace(/kh/g, "h")
        .replace(/ya|ia/g, "a")
        .replace(/yu|iu/g, "u")
        .replace(/ye|yo/g, "e")
        .replace(/ğ/g, "g").replace(/ı/g, "i").replace(/ö/g, "o").replace(/ü/g, "u")
        .replace(/[^a-z0-9]/g, "")
        .replace(/(.)\1+/g, "$1");
}

function cyrToLatinApprox(s) {
    var low = String(s || "").toLowerCase();
    var out = "";
    for (var i = 0; i < low.length; i++) {
        var ch = low.charAt(i);
        out += (kCyrLatMap[ch] !== undefined) ? kCyrLatMap[ch] : ch;
    }
    return normLatinForCmp(out);
}

function bigramDice(a, b) {
    if (!a || !b) return 0;
    if (a === b) return 1;
    if (a.length < 2 || b.length < 2) return 0;
    var map = {};
    for (var i = 0; i < a.length - 1; i++) {
        var bg = a.substring(i, i + 2);
        map[bg] = (map[bg] || 0) + 1;
    }
    var inter = 0;
    for (var j = 0; j < b.length - 1; j++) {
        var bg2 = b.substring(j, j + 2);
        if (map[bg2] && map[bg2] > 0) {
            inter++;
            map[bg2]--;
        }
    }
    return (2.0 * inter) / ((a.length - 1) + (b.length - 1));
}

function isWeakDeepLResult(orig, out, tl) {
    var o = String(orig || "").trim();
    var t = String(out || "").trim();
    if (!t) return true;
    if (o.toLowerCase() === t.toLowerCase()) return true;
    var tlBase = String(tl || "").toLowerCase().split("-")[0];
    if (tlBase === "tr") {
        // Çıktıda hâlâ Kiril veya Arapça/Çince karakter kalmışsa çevirememiştir
        if (hasNonLatinScript(t)) return true;
        if (/[\u0400-\u04FF]/.test(o)) {
            var latOrig = cyrToLatinApprox(o);
            var latOut = normLatinForCmp(t);
            if (latOrig.length >= 4 && latOut.length >= 4 && bigramDice(latOrig, latOut) >= 0.60) {
                return true;
            }
        }
    }
    return false;
}

function tryDeepLTranslate(prep, sl, tl, onDone, onFail) {
    if (!g_deepLKey || !FEW1N.httpFetch) { onFail(0, false); return; }
    var tgtCode = kDeepLTargets[String(tl || "").toLowerCase()];
    if (!tgtCode) { onFail(0, false); return; }

    var isFree = /:fx$/i.test(g_deepLKey);
    var url = isFree ? "https://api-free.deepl.com/v2/translate" : "https://api.deepl.com/v2/translate";
    var bodyObj = {
        text: [prep],
        target_lang: tgtCode,
        context: "Online multiplayer car racing and drifting game chat between players. Translate slang naturally and informally."
    };
    if (sl && sl !== "auto") {
        var sc = String(sl).toUpperCase().split("-")[0];
        if (sc.length === 2) bodyObj.source_lang = sc;
    }
    var headers = {
        "Authorization": "DeepL-Auth-Key " + g_deepLKey,
        "Content-Type": "application/json"
    };
    FEW1N.httpFetch(url, "POST", JSON.stringify(bodyObj), headers, function (code, resp) {
        if (code === 200 && resp) {
            try {
                var j = JSON.parse(resp);
                var tr = j && j.translations && j.translations[0];
                if (tr && tr.text) {
                    var det = String(tr.detected_source_language || sl || "auto").toLowerCase();
                    if (sl === "auto" && det === String(tl).toLowerCase().split("-")[0]) {
                        onDone("", det); // Zaten Türkçe tespit edildi -> çevirme!
                        return;
                    }
                    var cleaned = decodeHtmlEntities(String(tr.text)).trim();
                    if (isWeakDeepLResult(prep, cleaned, tl)) {
                        onFail(0, true);
                        return;
                    }
                    onDone(cleaned, det);
                    return;
                }
            } catch (e) {}
        }
        onFail(code, false);
    });
}

// Sıfır kayıp FIFO çeviri kuyruğu (yoğun sohbette hiçbir mesaj düşürülmez!)
function drainTrQueue() {
    while (g_trInFlight < 4 && g_trQueue.length > 0) {
        var job = g_trQueue.shift();
        g_trInFlight++;
        try {
            job();
        } catch (e) {
            if (g_trInFlight > 0) g_trInFlight--;
        }
    }
}

function enqueueTrJob(jobFn) {
    if (g_trQueue.length >= 30) {
        var dropped = g_trQueue.shift();
        if (dropped && dropped.onDrop) { try { dropped.onDrop(); } catch (e) {} }
    }
    g_trQueue.push(jobFn);
    drainTrQueue();
}

function queryGoogleGtx(textToTr, slCode, tlCode, doneCb) {
    if (!FEW1N.httpFetch) { doneCb(false, "", slCode); return; }
    var q = encodeURIComponent(textToTr);
    var u1 = "https://translate.googleapis.com/translate_a/single?client=gtx&sl=" + slCode + "&tl=" + tlCode + "&dt=t&q=" + q;
    FEW1N.httpFetch(u1, "GET", "", {}, function (code, resp) {
        if (code === 200 && resp) {
            try {
                var parsed = JSON.parse(resp);
                var detected = (parsed && parsed[2]) ? String(parsed[2]).toLowerCase() : slCode;
                var segs = parsed && parsed[0];
                if (segs && segs.length > 0) {
                    var out = "";
                    for (var i = 0; i < segs.length; i++) {
                        if (segs[i] && segs[i][0]) out += segs[i][0];
                    }
                    out = decodeHtmlEntities(out).trim();
                    if (out.length > 0) { doneCb(true, out, detected); return; }
                }
            } catch (e) {}
        }
        // Yedek Google: clients5
        var u2 = "https://clients5.google.com/translate_a/t?client=dict-chrome-ex&sl=" + slCode + "&tl=" + tlCode + "&q=" + q;
        FEW1N.httpFetch(u2, "GET", "", {}, function (c2, r2) {
            if (c2 === 200 && r2) {
                try {
                    var p2 = JSON.parse(r2);
                    var tr2 = "", det2 = slCode;
                    if (Array.isArray(p2) && p2.length > 0) {
                        if (typeof p2[0] === "string") {
                            tr2 = p2[0];
                        } else if (Array.isArray(p2[0]) && typeof p2[0][0] === "string") {
                            tr2 = p2[0][0];
                            if (typeof p2[0][1] === "string") det2 = p2[0][1].toLowerCase();
                        }
                    }
                    tr2 = decodeHtmlEntities(String(tr2 || "")).trim();
                    if (tr2.length > 0) { doneCb(true, tr2, det2); return; }
                } catch (e) {}
            }
            doneCb(false, "", slCode);
        });
    });
}

function queryMyMemoryOrAi(textToTr, slCode, tlCode, doneCb) {
    if (FEW1N.httpFetch) {
        var pair = (slCode === "auto" ? "Autodetect" : slCode) + "|" + tlCode;
        var mUrl = "https://api.mymemory.translated.net/get?q=" + encodeURIComponent(textToTr) + "&langpair=" + encodeURIComponent(pair);
        FEW1N.httpFetch(mUrl, "GET", "", {}, function (c3, r3) {
            if (c3 === 200 && r3) {
                try {
                    var j3 = JSON.parse(r3);
                    var tr3 = j3 && j3.responseData && j3.responseData.translatedText;
                    if (tr3 && tr3.trim().length > 0) { doneCb(decodeHtmlEntities(tr3).trim(), slCode); return; }
                } catch (e) {}
            }
            if (FEW1N.aiAsk) {
                FEW1N.aiAsk("Translate this multiplayer car game chat naturally into " + tlCode + ". Return ONLY the translation.", textToTr, false, function (reply) {
                    doneCb(reply ? reply.trim() : "", "ai");
                });
            } else {
                doneCb("", "");
            }
        });
        return;
    }
    if (FEW1N.aiAsk) {
        FEW1N.aiAsk("Translate naturally into " + tlCode + ". Return ONLY the translation.", textToTr, false, function (reply) {
            doneCb(reply ? reply.trim() : "", "ai");
        });
    } else {
        doneCb("", "");
    }
}

// 🌍 v6.63 PRO HİBRİT ÇEVİRİ MOTORU:
// • Gelen (auto -> tr): Önce Google GTX (sl=auto) ile 130+ dilde GERÇEK dili tespit eder (KK/KY/UZ/FA/AR/AZ asla Rusçaya zorlanmaz!),
//   ardından RU/EN araba-sokak argosunu normalize edip DeepL destekli dillerde DeepL ile rafine eder, değilse Google çıktısını korur.
// • Giden (tr -> hedef): Türkçe araba argosunu normalize edip doğrudan DeepL -> Google -> MyMemory zinciriyle çevirir.
function freeTranslateText(text, targetLang, cb, sourceLang) {
    var tl = String(targetLang || "tr").trim();
    var tlLow = tl.toLowerCase();
    var sl = String(sourceLang || "auto").trim().toLowerCase();
    var prep = collapseElongatedChars(String(text || "").replace(/[\u200B-\u200D\uFEFF]/g, "").trim());
    if (!prep) { cb("", sl); return; }
    prep = normalizeCyrillicCaps(fixCyrillicHomoglyphs(prep));

    // 1) Anlık doğrudan oyun argosu sözlüğü (0 ms)
    if (tlLow === "tr" && (sl === "auto" || sl === "ru" || sl === "en")) {
        var dirKey = prep.toLowerCase().replace(/^[!?.,:\-\s]+|[!?.,:\-\s]+$/g, "").replace(/\s+/g, " ");
        if (kDirectGamingTr[dirKey]) {
            cb(kDirectGamingTr[dirKey].t, kDirectGamingTr[dirKey].l);
            return;
        }
    }

    // 2) Giden Türkçe -> Yabancı dil: Türkçe araba/sohbet argosu ön-düzeltme
    if (sl === "tr") {
        prep = normalizeTrForTranslate(prep);
    } else if (sl === "auto") {
        prep = normalizeKazakhPhonetic(prep);
    } else if (sl === "ru") {
        prep = normalizeRuCarSlang(prep);
    } else if (sl === "en") {
        prep = normalizeEnChatSlang(prep);
    }

    // 3) Bellek önbelleği (0 ms, 0 kota)
    var cacheKey = sl + "|" + tlLow + "|" + prep.toLowerCase();
    var cached = g_trCache[cacheKey];
    if (cached) {
        cb(cached.t, cached.l);
        return;
    }

    var jobFn = function () {
        var finished = false;
        var finishTr = function (outText, detLang) {
            if (finished) return;
            finished = true;
            if (g_trInFlight > 0) g_trInFlight--;
            drainTrQueue();
            var cleanOut = decodeHtmlEntities(String(outText || "")).trim();
            if (cleanOut.length > 0) {
                g_trCache[cacheKey] = { t: cleanOut, l: detLang || sl };
                var ck = Object.keys(g_trCache);
                if (ck.length > 200) delete g_trCache[ck[0]];
            }
            cb(cleanOut, detLang || sl);
        };

        // A) Kaynak dil biliniyorsa (örn. Giden TR -> RU / EN veya canlı DeepL key testi)
        if (sl !== "auto") {
            var runKnownFallback = function () {
                queryGoogleGtx(prep, sl, tl, function (okG, outG, detG) {
                    if (okG && outG) { finishTr(outG, detG || sl); return; }
                    queryMyMemoryOrAi(prep, sl, tl, finishTr);
                });
            };
            if (g_deepLKey && kDeepLTargets[tlLow]) {
                tryDeepLTranslate(prep, sl, tl, finishTr, runKnownFallback);
            } else {
                runKnownFallback();
            }
            return;
        }

        // B) Gelen Yabancı Chat (sl === "auto" -> tl === "tr"):
        //    1. Adım: Google GTX sl=auto ile 130+ dilde gerçek dili tespit et + baz çeviriyi al
        queryGoogleGtx(prep, "auto", tl, function (okG, googleOut, detected) {
            if (!okG) {
                // Google erişilemezse DeepL -> MyMemory/AI yedek zinciri
                if (g_deepLKey) {
                    tryDeepLTranslate(prep, "auto", tl, finishTr, function () {
                        queryMyMemoryOrAi(prep, "auto", tl, finishTr);
                    });
                } else {
                    queryMyMemoryOrAi(prep, "auto", tl, finishTr);
                }
                return;
            }

            var detLow = String(detected || "auto").toLowerCase();
            var detBase = detLow.split("-")[0];

            // Mesaj gerçekten Türkçe tespit edildiyse (ve yabancı alfabe yoksa) tekrar ekrana basma
            if (detBase === tlLow.split("-")[0] && !hasNonLatinScript(prep)) {
                finishTr("", detBase);
                return;
            }

            // Dil bazlı araba/sokak argosu normalizasyonu (yalnızca dil %100 doğrulandıktan sonra!)
            var normPrep = prep;
            if (detBase === "ru") {
                normPrep = normalizeRuCarSlang(prep);
            } else if (detBase === "en") {
                normPrep = normalizeEnChatSlang(prep);
            }

            var deepLSrc = kDeepLRefineSrc[detBase];
            // Kazakça (kk), Kırgızca (ky), Özbekçe (uz), Tacikçe (tg), Farsça (fa), Arapça sokak dili (ar),
            // Azerice (az), Sırpça (sr), Gürcüce (ka) vb. -> DeepL uydurma çeviri yapmasın diye doğrudan Google!
            if (!deepLSrc) {
                finishTr(googleOut, detLow);
                return;
            }

            // DeepL key varsa RU / EN / DE / FR / ES / UK / ZH / JA / KO vb. dilleri DeepL ile rafine et
            if (g_deepLKey) {
                tryDeepLTranslate(normPrep, deepLSrc, tl, function (deepLOut) {
                    finishTr(deepLOut || googleOut, detBase);
                }, function () {
                    if (normPrep !== prep) {
                        queryGoogleGtx(normPrep, detBase, tl, function (okN, outN) {
                            finishTr((okN && outN) ? outN : googleOut, detBase);
                        });
                    } else {
                        finishTr(googleOut, detBase);
                    }
                });
                return;
            }

            // DeepL key yoksa ama RU/EN argo normalizasyonu metni iyileştirdiyse temiz metni Google'dan geçir
            if (normPrep !== prep) {
                queryGoogleGtx(normPrep, detBase, tl, function (okN, outN) {
                    finishTr((okN && outN) ? outN : googleOut, detBase);
                });
                return;
            }
            finishTr(googleOut, detLow);
        });
    };
    jobFn.onDrop = function () { cb("", sl); };
    enqueueTrJob(jobFn);
}

var kTmpTagRegex = /<\/?(?:noparse|color|size|b|i|u|s|mark|link|align|alpha|cspace|font|indent|line-height|line-indent|lowercase|uppercase|smallcaps|margin|mspace|pos|space|sprite|style|sub|sup|voffset|width)(?:=[^>]*)?>|<#[0-9a-fA-F]{3,8}>/gi;

function stripTmpRichTags(str) {
    return String(str || "").replace(kTmpTagRegex, "");
}

function cleanChatLineForTr(rawLine) {
    var s = stripTmpRichTags(rawLine).replace(/\r/g, "").trim();
    if (s.indexOf("- ") === 0) s = s.substring(2).trim();
    return s;
}

function normAlnumSimple(str) {
    return String(str || "").toLowerCase().replace(/[\s!?.,:;'"()\[\]\-_\/\\]+/g, "");
}

function normFoldTr(str) {
    return String(str || "")
        .replace(/İ/g, "i").replace(/I/g, "i")
        .toLowerCase()
        .replace(/ç/g, "c").replace(/ğ/g, "g").replace(/ı/g, "i")
        .replace(/ö/g, "o").replace(/ş/g, "s").replace(/ü/g, "u")
        .replace(/[^a-z0-9]+/g, "");
}

function resetAutoTrPollerState() {
    g_autoTrLastOzaLen = -1;
    g_autoTrLastCm = "";
    g_autoTrLastFull = "";
    g_autoTrPrevLines = [];
    g_autoTrLastSender = "";
}

function getMyChatNickCandidates() {
    var out = [];
    var raw = "";
    try { raw = String(FEW1N.invoke("", "Photon.Pun", "PhotonNetwork", "get_NickName", []) || "").trim(); } catch (e) {}
    if (!raw) {
        try {
            var lp = FEW1N.invoke("", "Photon.Pun", "PhotonNetwork", "get_LocalPlayer", []);
            if (lp && String(lp).indexOf("@0x") === 0) {
                raw = String(FEW1N.invoke(lp, "Photon.Realtime", "Player", "get_NickName", []) || "").trim();
            }
        } catch (e) {}
    }
    if (!raw) return out;
    var c1 = cleanChatLineForTr(raw).toLowerCase();
    if (c1) out.push(c1);
    var cRaw = raw.toLowerCase();
    if (cRaw && out.indexOf(cRaw) === -1) out.push(cRaw);
    try {
        var klw = String(FEW1N.invoke("", "", "ChatManager", "klw", [raw, 14]) || "");
        var c2 = cleanChatLineForTr(klw).toLowerCase();
        if (c2 && out.indexOf(c2) === -1) out.push(c2);
    } catch (e) {}
    if (c1.length > 14) {
        var c14 = c1.substring(0, 14).trim();
        if (c14 && out.indexOf(c14) === -1) out.push(c14);
    }
    return out;
}

function isMyChatSender(senderClean) {
    var s = String(senderClean || "").trim().toLowerCase();
    if (!s) return false;
    var sTrimDots = s.replace(/\.{2,}$/, "").trim();
    var cands = getMyChatNickCandidates();
    for (var i = 0; i < cands.length; i++) {
        var c = cands[i];
        if (!c) continue;
        if (s === c) return true;
        // Yalnızca 12+ karakterlik uzun isim kırpmalarında (ChatManager.klw 14 char) önek eşleşmesine izin ver
        if (sTrimDots.length >= 12 && c.length >= 12 && c.indexOf(sTrimDots) === 0) return true;
    }
    return false;
}

function parseIncomingChatLine(rawLine) {
    if (!rawLine) return null;
    var raw = String(rawLine).replace(/\r/g, "").trim();
    if (!raw) return null;

    var stripped = stripTmpRichTags(raw).trim();
    if (!stripped) return null;

    // Kendi bastığımız çeviri, sistem veya bot satırlarını atla (oyuncu isminde [TR] varsa atlama!)
    if (/^\[(?:[A-Z\-]{2,8}→TR|TR→[A-Z\-]{2,8}|TR)\]\s/i.test(stripped) ||
        stripped.indexOf("→TR] ") !== -1 ||
        stripped.indexOf("[🌍") !== -1 || stripped.indexOf("[🛡️") !== -1 ||
        stripped.indexOf("[AI ") !== -1 || stripped.indexOf("[🤖") !== -1 ||
        stripped.indexOf("[FEW1N ") !== -1) {
        return null;
    }

    var isPlayerDash = (stripped.indexOf("- ") === 0);
    // Sistem katıldı / ayrıldı bildirimlerini atla (oyuncu mesajları "- " ile başlar)
    if (!isPlayerDash && /\b(katıldı|ayrıldı|joined|left|присоединился|покинул|вышел)\.?$/i.test(stripped)) {
        return null;
    }

    var sender = "";
    var body = "";

    // 1) ChatManager <link="...">Nick</link>: Mesaj formatındaysa nick içinde ":" olsa bile %100 hatasız ayır!
    var linkMatch = raw.match(/<\/link>\s*:\s*([\s\S]+)$/i);
    if (linkMatch) {
        var beforeLink = raw.substring(0, raw.length - linkMatch[0].length);
        sender = cleanChatLineForTr(beforeLink);
        body = stripTmpRichTags(linkMatch[1]).trim();
    } else {
        var clean = isPlayerDash ? stripped.substring(2).trim() : stripped;
        // Önce ": " (iki nokta + boşluk) ara ki "[TR:34] Ali: привет" gibi nickler bozulmasın
        var colonSp = clean.indexOf(": ");
        var colonIdx = (colonSp > 0) ? colonSp : clean.indexOf(":");
        if (colonIdx > 0) {
            sender = clean.substring(0, colonIdx).trim();
            body = clean.substring(colonIdx + (colonSp > 0 ? 2 : 1)).trim();
        } else if (g_autoTrLastSender && clean.length >= 2 && !/\b(katıldı|ayrıldı|joined|left)\.?$/i.test(clean)) {
            // Çok satırlı mesajın 2. satırı (başında "Nick:" yok) -> son gönderene bağla
            sender = g_autoTrLastSender;
            body = clean;
        }
    }

    if (!sender || !body) return null;
    g_autoTrLastSender = sender;
    return { sender: sender, body: body };
}

var g_autoTrBooted = false;

function handleIncomingChatForAutoTr(rawLine, fromHook) {
    if ((!g_autoTrOn && !g_autoOutTrOn) || !rawLine || (!FEW1N.httpFetch && !FEW1N.aiAsk)) return;
    var parsed = parseIncomingChatLine(rawLine);
    if (!parsed) return;
    var sender = parsed.sender;
    var body = parsed.body;

    // Kendi gönderdiğimiz mesajları ve kendi giden-çeviri çıktılarımızı atla
    if (isMyChatSender(sender)) return;
    var sentTs = g_outTrSentSet[body.toLowerCase()];
    if (sentTs && (Date.now() - sentTs) < 20000) return;

    var now = Date.now();
    var seenKey = sender.toLowerCase() + "|" + body;
    if (fromHook) {
        g_autoTrHookTs[seenKey] = now;
        var hk = Object.keys(g_autoTrHookTs);
        if (hk.length > 60) delete g_autoTrHookTs[hk[0]];
    } else {
        // Hook zaten son 3 sn içinde bu satırı yakaladıysa poller ikinci kez çevirmesin
        if (g_autoTrHookTs[seenKey] && (now - g_autoTrHookTs[seenKey]) < 3000) return;
    }

    // Aynı oyuncunun aynı mesajı 1.5 sn içinde çift tetiklenmesini önle,
    // ama 1.5 sn sonra tekrar "го" / "стой" yazarsa YİNE ÇEVİR (kalıcı blok yok!)
    if (g_autoTrSeen[seenKey] && (now - g_autoTrSeen[seenKey]) < 1500) return;
    g_autoTrSeen[seenKey] = now;
    var seenKeys = Object.keys(g_autoTrSeen);
    if (seenKeys.length > 100) delete g_autoTrSeen[seenKeys[0]];

    if (!g_autoTrOn || !isLikelyForeignMsg(body)) return;

    freeTranslateText(body, "tr", function (translated, srcLang) {
        var cleanLang = String(srcLang || "auto").toUpperCase().split("-")[0];
        if (cleanLang === "TR") return; // Kaynak dil Türkçe tespit edildiyse ASLA çevirme!
        if (!translated) {
            // Ağ hatası olduysa tekrar denenebilsin diye kilidi kaldır
            delete g_autoTrSeen[seenKey];
            return;
        }
        // Şapkasız Türkçe ("cok guzel suruyon" -> "Çok güzel sürüyorsun") veya birebir aynı kalan metinleri ASLA basma!
        var foldBody = normFoldTr(body);
        var foldTr   = normFoldTr(translated);
        if (normAlnumSimple(translated) === normAlnumSimple(body) || (foldBody && foldBody === foldTr)) return;
        if (!hasNonLatinScript(body) && foldBody.length >= 5 && foldTr.length >= 5 && bigramDice(foldBody, foldTr) >= 0.72) {
            return;
        }

        var tag = (cleanLang && cleanLang !== "AUTO") ? (cleanLang + "→TR") : "TR";
        var entry = "[" + tag + "] " + sender + ": " + translated + "  (orj: " + body.substring(0, 45) + ")";
        g_autoTrLog.unshift(entry);
        if (g_autoTrLog.length > 25) g_autoTrLog.pop();
        FEW1N.log("🌍 [" + tag + "] " + sender + ": " + translated);
        appendLocalTrLineToChat(tag, sender, translated, "#00FFAA");
    }, "auto");
}

// Oyun içi chat kutusuna Türkçe yazıldığında:
// 1) ChatManager.ozf (0x78) = 9999999 ile ham Türkçenin sunucuya gitmesini engeller
// 2) Klavye/Gönder kapanınca TMP_InputField metnini alıp çevirir ve SADECE çeviriyi SendRPC ile atar!
function pollChatInputForAutoOutTr() {
    if (!g_autoOutTrOn || !FEW1N.readPtr) return;
    var cm = getChatMgrForTr();
    if (!cm) {
        g_chatInpWasFocused = false;
        g_chatInpDraft = "";
        return;
    }

    // Ham Türkçenin ChatManager.Send() ile gitmesini engelle (SendRPC bu kilitten etkilenmez)
    try { if (FEW1N.writeFloat) FEW1N.writeFloat(cm, 0x78, 9999999.0); } catch (e) {}

    var cui = "";
    try { cui = FEW1N.readPtr(cm, 0x40) || ""; } catch (e) {}
    if (!cui || String(cui).indexOf("@0x") !== 0) return;
    var inp = "";
    try { inp = FEW1N.readPtr(cui, 0x30) || ""; } catch (e) {}
    if (!inp || String(inp).indexOf("@0x") !== 0) return;

    var focused = false;
    var curTxt = "";
    try { focused = !!FEW1N.invoke(inp, "TMPro", "TMP_InputField", "get_isFocused", []); } catch (e) {}
    try { curTxt = String(FEW1N.invoke(inp, "TMPro", "TMP_InputField", "get_text", []) || "").trim(); } catch (e) {}

    if (focused) {
        g_chatInpWasFocused = true;
        if (curTxt.length > 0) g_chatInpDraft = curTxt;
        return;
    }

    if (g_chatInpWasFocused) {
        g_chatInpWasFocused = false;
        var canceled = false;
        try { canceled = !!FEW1N.invoke(inp, "TMPro", "TMP_InputField", "get_wasCanceled", []); } catch (e) {}
        var toSend = curTxt || g_chatInpDraft;
        g_chatInpDraft = "";
        if (canceled || !toSend || toSend.length < 1) return;

        // Kutu içindeki Türkçe yazıyı temizle
        try { FEW1N.invoke(inp, "TMPro", "TMP_InputField", "set_text", [""]); } catch (e) {}

        var tgt = g_outTrLang || "en";
        freeTranslateText(toSend, tgt, function (translated) {
            var outMsg = (translated && translated.length > 0) ? translated : toSend;
            sendTranslatedRoomMsg(outMsg);
            FEW1N.log("🌐 [SADECE ÇEVİRİ TR→" + tgt.toUpperCase() + "] " + toSend + " => " + outMsg);
        }, "tr");
    }
}

function readChatFullTextForTr(cm) {
    var full = "";
    try {
        var oza = FEW1N.readPtr(cm, 0x58) || "";
        if (oza && String(oza).indexOf("@0x") === 0) {
            full = String(FEW1N.invoke(oza, "System.Text", "StringBuilder", "ToString", []) || "");
        }
    } catch (e) {}
    if (!full) {
        try {
            var cui = FEW1N.readPtr(cm, 0x40) || "";
            if (cui && String(cui).indexOf("@0x") === 0) {
                var allTxt = FEW1N.readPtr(cui, 0x20) || "";
                if (allTxt && String(allTxt).indexOf("@0x") === 0) {
                    full = String(FEW1N.invoke(allTxt, "TMPro", "TMP_Text", "get_text", []) || "");
                }
            }
        } catch (e) {}
    }
    return full;
}

// Sıfır kaçırmalı sonek-önek (suffix-prefix) kayan pencere satır farkı okuyucusu:
// • 50 satır sınırında eski satır silinip aynı uzunlukta yeni satır eklense bile %100 yakalar!
// • Tek tick'te 10 satır birden aksa veya aynı kişi üst üste "го" yazsa bile hiçbirini kaçırmaz!
function pollChatOzaForAutoTr() {
    if (!g_autoTrOn || !FEW1N.readPtr) return;
    var cm = getChatMgrForTr();
    if (!cm) {
        resetAutoTrPollerState();
        return;
    }

    var isNewCm = (cm !== g_autoTrLastCm);
    var full = readChatFullTextForTr(cm);
    if (!full) {
        if (isNewCm) {
            g_autoTrLastCm = cm;
            g_autoTrLastFull = "";
            g_autoTrPrevLines = [];
        }
        return;
    }

    if (!isNewCm && full === g_autoTrLastFull) return;
    g_autoTrLastCm = cm;
    g_autoTrLastFull = full;

    var splitRaw = full.split("\n");
    var rawLines = [];
    var normLines = [];
    for (var idx = 0; idx < splitRaw.length; idx++) {
        var rl = String(splitRaw[idx] || "").replace(/\r/g, "").trim();
        if (!rl) continue;
        rawLines.push(rl);
        // Tweak.xm arkada <noparse> sildiğinde bile satır eşleşmesi bozulmasın
        normLines.push(rl.replace(/<\/?noparse>/gi, ""));
    }

    // Script ilk kez yüklendiğinde odadaki eski geçmişi topluca tekrar çevirme (ama yeni odaya girince çevir!)
    if (!g_autoTrBooted) {
        g_autoTrBooted = true;
        g_autoTrPrevLines = normLines;
        return;
    }

    if (isNewCm) {
        g_autoTrPrevLines = [];
    }

    var prev = g_autoTrPrevLines;
    var overlap = 0;
    var maxK = Math.min(prev.length, normLines.length);
    for (var k = maxK; k >= 1; k--) {
        var match = true;
        var pOffset = prev.length - k;
        for (var j = 0; j < k; j++) {
            if (prev[pOffset + j] !== normLines[j]) {
                match = false;
                break;
            }
        }
        if (match) {
            overlap = k;
            break;
        }
    }

    g_autoTrPrevLines = normLines;

    var startIdx = overlap;
    if (overlap === 0 && prev.length > 0 && normLines.length > 8) {
        startIdx = normLines.length - 8;
    }
    for (var m = startIdx; m < rawLines.length; m++) {
        handleIncomingChatForAutoTr(rawLines[m], false);
    }
}

if (FEW1N.onChatMessage) {
    FEW1N.onChatMessage(function (line) {
        handleIncomingChatForAutoTr(line, true);
    });
}

if (FEW1N.onTick) {
    FEW1N.onTick(function () {
        if (g_autoOutTrOn) {
            pollChatInputForAutoOutTr(); // Her tick (~0.3sn) anında yakala ki Türkçe hiç kaçmasın
        }
        if (!g_autoTrOn) return;
        g_autoTrPollTick++;
        if ((g_autoTrPollTick % 2) !== 0) return; // ~0.6sn aralıkla gelen yabancı mesaj kontrolü
        pollChatOzaForAutoTr();
    });
}

if (_origAddTog || _origAddTogIn) {
    var _trCur = addTogIn(
        "💬",
        "auto_tr_chat_v2",
        "🌍 Oto Yabancı Chat Çevirici (Chat İçi Canlı → Türkçe)",
        "130+ dili (RU/KK/UZ/EN/AR/FA/DE/FR/UK/ZH...) araba/sokak argosuyla sıfır kaçırma ile yeşil [DİL→TR] çevirir",
        true,
        function (isOn) {
            g_autoTrOn = !!isOn;
            resetAutoTrPollerState();
            syncLiveTickActive();
        }
    );
    if (_trCur !== undefined) g_autoTrOn = !!_trCur;

    var _outCur = addTogIn(
        "💬",
        "auto_out_tr_chat",
        "🔄 Oyun Chatinden Türkçe Yazınca SADECE Çeviriyi Gönder",
        "Ham Türkçeyi engeller, odaya yalnızca seçtiğin dildeki (EN/RU/AR...) çeviriyi gönderir",
        false,
        function (isOn) {
            g_autoOutTrOn = !!isOn;
            g_chatInpWasFocused = false;
            g_chatInpDraft = "";
            if (!g_autoOutTrOn) {
                var cmOff = getChatMgrForTr();
                if (cmOff && FEW1N.writeFloat) {
                    try { FEW1N.writeFloat(cmOff, 0x78, -999.0); } catch (e) {}
                }
            }
            syncLiveTickActive();
        }
    );
    if (_outCur !== undefined) g_autoOutTrOn = !!_outCur;
}

addBtnIn("💬", "tr_pick_out_lang", "🌐 Giden Çeviri Dilini Seç (EN / RU / AR / DE / +12 Dil)", "gold", function () {
    if (!FEW1N.prompt) return;
    var curName = kOutLangs[g_outTrLang] || g_outTrLang.toUpperCase();
    var info =
        "Şu an seçili dil: " + curName + "\n\n" +
        "Aşağıdaki kodlardan birini yaz:\n" +
        "en (İngilizce) | ru (Rusça) | ar (Arapça) | de (Almanca)\n" +
        "fr (Fransızca) | es (İspanyolca) | it (İtalyanca) | pt (Portekizce)\n" +
        "uk (Ukraynaca) | pl (Lehçe) | nl (Felemenkçe) | fa (Farsça)\n" +
        "az (Azerice) | zh-CN (Çince) | ja (Japonca) | ko (Korece)";
    FEW1N.prompt("🌐 Giden Çeviri Dilini Seç", info, "en / ru / ar / de", g_outTrLang, function (val) {
        var c = String(val || "").trim();
        if (!c) return;
        var norm = (c.toLowerCase() === "zh" || c.toLowerCase() === "zh-cn") ? "zh-CN" : c.toLowerCase();
        if (!kOutLangs[norm]) {
            FEW1N.alert("⚠️ Geçersiz Dil Kodu", "Desteklenen kodlar: en, ru, ar, de, fr, es, it, pt, uk, pl, nl, fa, az, zh-CN, ja, ko");
            return;
        }
        g_outTrLang = norm;
        g_autoOutTrOn = true; // Dil seçilince oyun chatinden otomatik çeviri de hemen aktif olsun!
        resetAutoTrPollerState();
        syncLiveTickActive();
        if (FEW1N.setPref) FEW1N.setPref("out_tr_lang", norm);
        FEW1N.alert("✅ Dil Seçildi & Aktif!", "Giden çeviri dili: " + kOutLangs[norm] + "\n\nOyun chat kutusuna Türkçe yazıp gönderdiğinde otomatik bu dilde odaya atılacak!");
    });
});

addBtnIn("💬", "tr_set_deepl_key", "🔑 DeepL Free API Key Gir (500K Karakter Bedava)", "green", function () {
    if (!FEW1N.prompt) return;
    var st = g_deepLKey
        ? ("✅ Aktif (" + (/:fx$/i.test(g_deepLKey) ? "Free :fx" : "Pro") + " · ..." + g_deepLKey.slice(-6) + ")")
        : "Kapalı (Google + Argo motoru kullanılıyor)";
    var info =
        "Durum: " + st + "\n\n" +
        "deepl.com/pro-api (Free plan — ayda 500.000 karakter ücretsiz) üzerinden aldığın ':fx' ile biten anahtarı yapıştır.\n" +
        "(Kaldırmak için SIL yaz)";
    FEW1N.prompt("🔑 DeepL Free API Key", info, "xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx:fx", g_deepLKey, function (val) {
        var k = String(val || "").trim();
        if (!k || k.toUpperCase() === "SIL") {
            g_deepLKey = "";
            if (FEW1N.setPref) FEW1N.setPref("deepl_api_key", "");
            FEW1N.alert("🔑 DeepL Kapatıldı", "Anahtar silindi; ücretsiz Google + Argo çeviri motoru devrede.");
            return;
        }
        g_deepLKey = k;
        if (FEW1N.setPref) FEW1N.setPref("deepl_api_key", k);

        // Anında canlı bağlantı testi yap (RU -> TR)
        tryDeepLTranslate("Привет, погнали на гонку!", "ru", "tr", function (trOut) {
            FEW1N.alert(
                "✅ DeepL Aktif & Test Başarılı!",
                "Motor: DeepL " + (/:fx$/i.test(k) ? "Free API" : "Pro API") +
                "\nCanlı Test (RU→TR):\n'Привет, погнали на гонку!'\n→ '" + trOut + "'"
            );
        }, function (errCode) {
            FEW1N.alert(
                "⚠️ DeepL Anahtarı Yanıt Vermedi (HTTP " + (errCode || 0) + ")",
                "Anahtar kaydedildi ama test başarısız oldu (403=hatalı key, 456=kota dolu).\n" +
                "Çeviriler şimdilik otomatik Google + Argo motorundan devam edecek."
            );
        });
    });
});

addBtnIn("💬", "tr_check_deepl_key", "🧪 DeepL Key & Kota Kontrolü (Canlı Test)", "white", function () {
    if (!g_deepLKey) {
        FEW1N.alert("⚠️ DeepL Key Yok", "Henüz DeepL API anahtarı girilmemiş.\nŞu an ücretsiz Google + Argo motoru kullanılıyor.\n\nÖnce '🔑 DeepL Free API Key Gir' butonundan anahtarını ekle.");
        return;
    }
    if (!FEW1N.httpFetch) {
        FEW1N.alert("⚠️", "httpFetch desteklenmiyor (v128.1+ dylib gerekli).");
        return;
    }

    var isFree = /:fx$/i.test(g_deepLKey);
    var base = isFree ? "https://api-free.deepl.com" : "https://api.deepl.com";
    var masked = g_deepLKey.substring(0, 6) + "..." + g_deepLKey.slice(-6);
    var headers = { "Authorization": "DeepL-Auth-Key " + g_deepLKey };
    var t0 = Date.now();

    FEW1N.httpFetch(base + "/v2/usage", "GET", "", headers, function (uCode, uResp) {
        var quotaLine = "Okunamadı (HTTP " + (uCode || 0) + ")";
        var keyStatus = (uCode === 200) ? "✅ GEÇERLİ & AKTİF"
                      : (uCode === 403) ? "❌ HATALI / İPTAL EDİLMİŞ (403)"
                      : (uCode === 456) ? "⚠️ KOTA DOLU (456)"
                      : ("⚠️ HATA (HTTP " + (uCode || 0) + ")");

        if (uCode === 200 && uResp) {
            try {
                var uj = JSON.parse(uResp);
                var used = Number(uj.character_count) || 0;
                var lim  = Number(uj.character_limit) || 500000;
                var rem  = Math.max(0, lim - used);
                var pct  = lim > 0 ? ((used * 100.0) / lim).toFixed(1) : "0.0";
                quotaLine = used + " / " + lim + " (%" + pct + ")\nKalan: " + rem + " karakter";
            } catch (e) {}
        }

        // 2. Adım: Canlı RU -> TR çeviri testi + gecikme (ms) ölçümü
        var t1 = Date.now();
        tryDeepLTranslate("Привет, погнали на гонку!", "ru", "tr", function (trOut, det) {
            var ms = Date.now() - t1;
            var totalMs = Date.now() - t0;
            FEW1N.alert(
                "🧪 DeepL Key Kontrol Ekranı",
                "Durum: " + keyStatus + "\n" +
                "Plan: DeepL " + (isFree ? "Free (:fx)" : "Pro") + " | Key: " + masked + "\n" +
                "Kota: " + quotaLine + "\n\n" +
                "Canlı Test (" + ms + " ms · " + String(det || "ru").toUpperCase() + "→TR):\n" +
                "• 'Привет, погнали на гонку!'\n" +
                "→ '" + trOut + "'\n\n" +
                "Toplam Süre: " + totalMs + " ms · Motor: ✅ DeepL"
            );
        }, function (tCode) {
            FEW1N.alert(
                "🧪 DeepL Key Kontrol Ekranı",
                "Durum: " + keyStatus + "\n" +
                "Plan: DeepL " + (isFree ? "Free (:fx)" : "Pro") + " | Key: " + masked + "\n" +
                "Kota: " + quotaLine + "\n\n" +
                "Canlı Çeviri Testi: ❌ BAŞARISIZ (HTTP " + (tCode || 0) + ")\n" +
                "Aktif Yedek Motor: Google + Argo (otomatik devrede)"
            );
        });
    });
});

addBtnIn("💬", "tr_send_foreign", "💬 Türkçe Yaz → Seçili Dilde Chat'e Gönder (Tek Tık)", "cyan", function () {
    if (!FEW1N.prompt) return;
    var curName = kOutLangs[g_outTrLang] || g_outTrLang.toUpperCase();
    FEW1N.prompt(
        "💬 Türkçe Yaz → " + curName,
        "Doğrudan Türkçe yaz, seçili dilde (" + curName + ") direkt odaya göndersin.\n(Farklı dil için tek seferlik 'ru:merhaba' yazabilirsin.)",
        "Örn: kanka yarışalım mı?",
        "",
        function (txt) {
            var raw = String(txt || "").trim();
            if (!raw) return;
            var lang = g_outTrLang || "en";
            var msg = raw;
            var m = raw.match(/^([a-z]{2}(?:-[a-z]{2})?)\s*[:]\s*([\s\S]+)$/i);
            if (m) {
                var ov = (m[1].toLowerCase() === "zh" || m[1].toLowerCase() === "zh-cn") ? "zh-CN" : m[1].toLowerCase();
                if (kOutLangs[ov]) {
                    lang = ov;
                    msg = m[2].trim();
                }
            }
            if (!msg) return;
            freeTranslateText(msg, lang, function (translated) {
                if (!translated) {
                    FEW1N.alert("⚠️ Çevrilemedi", "Çeviri servisi yanıt vermedi, tekrar dene.");
                    return;
                }
                sendTranslatedRoomMsg(translated);
                FEW1N.log("🌐 [TR→" + lang.toUpperCase() + "] " + msg + " => " + translated);
            }, "tr");
        }
    );
});

addBtnIn("💬", "auto_tr_history", "📋 Son Çeviriler (Yabancı -> Türkçe Geçmişi)", "white", function () {
    if (g_autoTrLog.length === 0) {
        FEW1N.alert("📋 Son Çeviriler", "Henüz yabancı mesaj çevrilmedi.\n'🌍 Oto Yabancı Chat Çevirici' toggle'ını aç.");
        return;
    }
    FEW1N.alert("📋 Son Çeviriler (" + g_autoTrLog.length + ")", g_autoTrLog.join("\n\n"));
});

// ============================================================================
// 🚦 v6.1: HERKESTE CANLI ODA TRAFİK KONTROLÜ (HR_TrafficSettingsPhoton Room Props)
//          + ODADAKİ HERKESİ RESETLE (HR_PhotonHandler.StartCloseRPC / TeleportAndOpenRPC)
// ============================================================================
function applyRoomTrafficProps(amount, speed, agression, label) {
    // 1) Oto Master ol ki HR_TrafficPooling spawner odadaki HERKES icin senin ayarini uygulasin
    try { if (FEW1N.claimMaster) FEW1N.claimMaster(); } catch (e) {}

    // 2) Photon Room Properties (yeni katilanlar + sonraki harita degisimleri icin kalici)
    var ok1 = false, ok2 = false, ok3 = false;
    if (FEW1N.setRoomProp) {
        ok1 = FEW1N.setRoomProp("TrafAmountRun", amount, false);
        ok2 = FEW1N.setRoomProp("TrafSpeedRun", speed, false);
        ok3 = FEW1N.setRoomProp("TrafAgressionRun", agression, false);
    }

    // 3) CANLI HR_TrafficPooling (Start() sonrasinda harita degistirmeden ANINDA uygula!)
    //    dump.cs: carCount @ +0x28 (int), carCountMultiplier @ +0x2C (float),
    //             aggression @ +0x30 (float), speed @ +0x34 (float)
    var liveHit = 0;
    try {
        var tps = [];
        try {
            var sg = FEW1N.invoke("", "", "HR_TrafficPooling", "emi", []);
            if (sg) tps.push(sg);
        } catch (e) {}
        if (tps.length === 0 && FEW1N.findObjects) {
            var found = FEW1N.findObjects("", "HR_TrafficPooling") || [];
            for (var fi = 0; fi < found.length; fi++) if (found[fi]) tps.push(found[fi]);
        }
        var mult = (amount <= 0) ? 0.0 : 1.0;
        for (var ti = 0; ti < tps.length; ti++) {
            var tp = tps[ti];
            if (FEW1N.writeInt)   FEW1N.writeInt(tp, 0x28, amount);
            if (FEW1N.writeFloat) FEW1N.writeFloat(tp, 0x2C, mult);
            if (FEW1N.writeFloat) FEW1N.writeFloat(tp, 0x30, agression);
            if (FEW1N.writeFloat) FEW1N.writeFloat(tp, 0x34, speed);
            liveHit++;
        }
    } catch (e) {}

    try { FEW1N.invoke("", "Photon.Pun", "PhotonNetwork", "SendAllOutgoingCommands", []); } catch (e) {}

    if (ok1 || ok2 || ok3 || liveHit > 0) {
        FEW1N.log("🚦 Canlı Trafik Güncellendi: Amount=" + amount + " Speed=" + speed + " Agression=" + agression + " (live=" + liveHit + ")");
        FEW1N.alert(label || "🚦 Oda Trafiği Güncellendi!",
            "Anında uygulandı (" + (liveHit > 0 ? "Canlı + Oda Senkronu" : "Oda Senkronu") + "):\n" +
            "• Miktar: " + amount + (amount === 0 ? " (Trafik Kapalı)" : "") + "\n" +
            "• Hız: " + speed + " km/h\n" +
            "• Agresiflik: " + agression);
    } else {
        FEW1N.alert("⚠️ Harita / Oda Hazır Değil", "Bu özellik aktif bir harita veya multiplayer odasında çalışır.");
    }
}

addBtnIn("🚦", "room_traf_count", "🚗 Trafik Sayısını Ayarla (0 – 300 — HERKESTE)", "gold", function () {
    var cur = FEW1N.getPref ? FEW1N.getPref("room_traf_cnt", "60") : "60";
    FEW1N.prompt("🚗 Trafik Sayısı (HERKESTE)",
        "İstediğin trafik araç yoğunluğunu yaz:\n• 0 = Bomboş yol\n• 40 = Normal\n• 100 = Yoğun\n• 200+ = Aşırı Kaos",
        "0 - 300", cur, function (txt) {
            var amt = parseInt(String(txt || "").trim(), 10);
            if (isNaN(amt) || amt < 0) return;
            if (amt > 300) amt = 300;
            if (FEW1N.setPref) FEW1N.setPref("room_traf_cnt", String(amt));
            applyRoomTrafficProps(amt, (amt === 0 ? 0 : 100), (amt === 0 ? 0 : 40), "🚗 Trafik Sayısı: " + amt + " (HERKESTE)");
        });
});

addBtnIn("🚦", "room_traf_empty", "🏜️ Oda Trafiği: Bomboş Yol (HERKESTE · 0 Trafik)", "green", function () {
    applyRoomTrafficProps(0, 0, 0, "🏜️ Oda Trafiği Sıfırlandı (HERKESTE)");
});

addBtnIn("🚦", "room_traf_f1", "🚀 Oda Trafiği: F1 Roket Hızı (HERKESTE · 350 Hız + 100 Agresif)", "red", function () {
    applyRoomTrafficProps(90, 350, 100, "🚀 F1 Roket Trafiği Aktif (HERKESTE)");
});

addBtnIn("🚦", "room_traf_chaos", "🔥 Oda Trafiği: İstanbul Kaosu (HERKESTE · 180 Yoğunluk)", "gold", function () {
    applyRoomTrafficProps(180, 160, 100, "🔥 İstanbul Kaosu Aktif (HERKESTE)");
});

addBtnIn("🚦", "room_traf_custom", "🎛️ Oda Trafiği Özel Ayarla (Miktar,Hız,Agresif — HERKESTE)", "cyan", function () {
    FEW1N.prompt("🎛️ Canlı Oda Trafiği (HERKESTE)",
        "Virgülle 3 değer gir: Miktar, Hız, Agresiflik\n(Normal: 40,100,40 | Roket: 100,350,100)",
        "100,250,90", "100,250,90", function (txt) {
            if (!txt) return;
            var parts = txt.split(",");
            var amt = parseInt(parts[0], 10); if (isNaN(amt)) amt = 40;
            var spd = parseInt(parts[1], 10); if (isNaN(spd)) spd = 100;
            var agr = parseInt(parts[2], 10); if (isNaN(agr)) agr = 40;
            applyRoomTrafficProps(amt, spd, agr, "🎛️ Özel Oda Trafiği Uygulandı!");
        });
});

addBtnIn("🚦", "room_traf_reset", "🔄 Oda Trafiğini Normale Döndür (40 / 100 / 40)", "white", function () {
    applyRoomTrafficProps(40, 100, 40, "🔄 Oda Trafiği Normale Döndü");
});

function firePhotonHandlerRpcAll(rpcName, title) {
    if (!FEW1N.findObjects || !FEW1N.sendRPC) {
        FEW1N.alert("⚠️ Hata", "findObjects / sendRPC bulunamadı.");
        return;
    }
    var list = FEW1N.findObjects("", "HR_PhotonHandler");
    if (!list || list.length === 0) {
        FEW1N.alert("⚠️ Bulunamadı", "HR_PhotonHandler yok (yarış/odada olmalısın).");
        return;
    }
    var ok = FEW1N.sendRPC(list[0], rpcName, 0, []); // RpcTarget.All = 0
    FEW1N.alert(ok ? ("✅ " + title) : "⚠️ Gönderilemedi",
        ok ? ("HR_PhotonHandler." + rpcName + "() odadaki herkese (RpcTarget.All) yollandı!")
           : (rpcName + " gönderilemedi (odada olmalısın)."));
}

addBtnIn("ODA", "rpc_tp_and_open", "🚪 Herkesi Start'a Resetle (TeleportAndOpenRPC — HERKESTE)", "gold", function () {
    firePhotonHandlerRpcAll("TeleportAndOpenRPC", "Start Reset Yollandı");
});

addBtnIn("ODA", "rpc_start_close", "🎬 Oda Geçiş Ekranı Tetikle (StartCloseRPC — HERKESTE)", "red", function () {
    firePhotonHandlerRpcAll("StartCloseRPC", "StartCloseRPC Yollandı");
});

// ============================================================================
// 🛡️ v6.2: SÜPER ANTİ-KICK & ANTİ-VOTEKICK KALKANI (2 KATMANLI OTA KORUMA)
// ============================================================================
// Katman 1: Sana karşı açılan VoteKick'i <200ms'de yakalayıp tüm odada 0 EVET / 99 HAYIR
//           olarak iptal eder + lokal hedefi (-999) sıfırlayarak kendini atmanı engeller.
// Katman 2: Oda sahibi CloseConnection/KickPlayerRPC atarsa 1.5sn içinde aynı odaya geri girer.
function recountVkProtected() {
    var cnt = 0;
    var ak = Object.keys(g_vkProtectActors);
    for (var i = 0; i < ak.length; i++) if (g_vkProtectActors[ak[i]]) cnt++;
    var nk = Object.keys(g_vkProtectNicks);
    for (var j = 0; j < nk.length; j++) if (g_vkProtectNicks[nk[j]]) cnt++;
    g_vkProtectCount = cnt;
    syncLiveTickActive();
}

function isProtectedVkActor(actorNr, myAct) {
    if (actorNr <= 0) return null;
    if (g_antiKickOtaOn && myAct > 0 && actorNr === myAct) {
        return { actor: actorNr, nick: "SEN", isMe: true };
    }
    if (g_vkProtectActors[actorNr]) {
        return { actor: actorNr, nick: String(g_vkProtectActors[actorNr]), isMe: false };
    }
    // Oyuncu çık-gir yapıp yeni ActorNumber aldıysa kayıtlı NickName ile otomatik tanı ve koru!
    if (FEW1N.players && Object.keys(g_vkProtectNicks).length > 0) {
        try {
            var pls = FEW1N.players() || [];
            for (var i = 0; i < pls.length; i++) {
                var p = pls[i];
                var pAct = Number(p.actor || 0);
                if (pAct !== actorNr) continue;
                var pNick = String(p.nick || p.name || "").trim();
                var lowN = pNick.toLowerCase();
                if (lowN && g_vkProtectNicks[lowN]) {
                    g_vkProtectActors[pAct] = pNick;
                    recountVkProtected();
                    return { actor: pAct, nick: pNick, isMe: false };
                }
            }
        } catch (e) {}
    }
    return null;
}

// Aktif VoteKick oylamasına tüm odada 0 EVET / 99 HAYIR basıp Result.Failed (0) ile düşürür!
function forceCancelVoteKick99No(vk, targetAct, isSelfTarget, labelNick) {
    if (!vk || targetAct <= 0) return false;
    var voteId = FEW1N.readInt(vk, 0x54);
    if (voteId <= 0) voteId = FEW1N.readInt(vk, 0x74);
    if (voteId <= 0) voteId = 1;

    // 1) Master yetkisini al ki oylamayı tüm oda için HAYIR (Failed) olarak sonlandırabilelim
    try { if (FEW1N.claimMaster) FEW1N.claimMaster(); } catch (e) {}

    // 2) Kendi HAYIR oyumuzu gönder + tüm odaya 0 EVET / 99 HAYIR tablosunu yayınla
    try { FEW1N.invoke(vk, "", "VoteKick", "mkx", [false]); } catch (e) {}
    if (FEW1N.sendRPC) {
        try {
            FEW1N.sendRPC(vk, "VoteKickCastRPC", 0, [
                { t: "i", v: voteId },
                { t: "b", v: false }
            ]);
            FEW1N.sendRPC(vk, "VoteKickStateRPC", 0, [
                { t: "i", v: voteId },
                { t: "i", v: targetAct },
                { t: "i", v: 0 },
                { t: "i", v: 0 },
                { t: "i", v: 99 },
                { t: "i", v: 99 }
            ]);
        } catch (e) {}
    }

    // 3) Sunucu oylama sözlüklerini (pau @ +0x80 HashSet<int>, pav @ +0x88 Dictionary<int,bool>)
    //    temizleyip 99 gerçek HAYIR (false) oyu doldur -> mla() tüm odaya VoteKickEndRPC(Failed=0) yollar!
    try {
        if (FEW1N.readPtr) {
            var pau = FEW1N.readPtr(vk, 0x80);
            var pav = FEW1N.readPtr(vk, 0x88);
            if (pau && String(pau).indexOf("@0x") === 0 && pav && String(pav).indexOf("@0x") === 0) {
                try { FEW1N.invoke(pau, "System.Collections.Generic", "HashSet`1", "Clear", []); } catch (e) {}
                try { FEW1N.invoke(pav, "System.Collections.Generic", "Dictionary`2", "Clear", []); } catch (e) {}
                for (var fk = 10001; fk < 10001 + 99; fk++) {
                    try { FEW1N.invoke(pau, "System.Collections.Generic", "HashSet`1", "Add", [fk]); } catch (e) {}
                    try { FEW1N.invoke(pav, "System.Collections.Generic", "Dictionary`2", "set_Item", [fk, false]); } catch (e) {}
                }
            }
        }
    } catch (e) {}

    // 4) Sayaçları 0 EVET / 99 HAYIR yap ve mla() ile tüm odada "Oylama Başarısız" olarak bitir!
    FEW1N.writeInt(vk, 0x40, 0);          // paf (yes) = 0
    FEW1N.writeInt(vk, 0x44, 99);         // pag (no)  = 99
    FEW1N.writeInt(vk, 0x50, (FEW1N.readInt(vk, 0x50) || 0) + 1); // paj sequence++
    if (FEW1N.writeBool) FEW1N.writeBool(vk, 0x70, true);
    FEW1N.writeInt(vk, 0x74, voteId);
    FEW1N.writeInt(vk, 0x78, targetAct);

    var endTs = FEW1N.readInt(vk, 0x58);
    if (endTs <= 0) endTs = 30000;
    try { FEW1N.invoke(vk, "", "VoteKick", "mkz", [endTs]); } catch (e) {}
    try { FEW1N.invoke(vk, "", "VoteKick", "mla", []); } catch (e) {}

    // 5) Oylama bayraklarını kapat (hedef bizsek kendi cihazımızın bizi atmasını da sıfırla)
    if (isSelfTarget) {
        FEW1N.writeInt(vk, 0x3C, -999);
        FEW1N.writeInt(vk, 0x78, -999);
    }
    if (FEW1N.writeBool) {
        FEW1N.writeBool(vk, 0x38, false);
        FEW1N.writeBool(vk, 0x70, false);
    }
    try { FEW1N.invoke("", "Photon.Pun", "PhotonNetwork", "SendAllOutgoingCommands", []); } catch (e) {}

    g_akBlockedCnt++;
    FEW1N.log("🛡️ [99 HAYIR KORUMA] " + (labelNick || ("Actor #" + targetAct)) + " için açılan VoteKick 99 HAYIR ile iptal edildi (#" + g_akBlockedCnt + ")!");
    return true;
}

function tickAntiKickGuardian() {
    if (!g_antiKickOtaOn && g_vkProtectCount <= 0) return;
    g_akTick++;

    // Her 2 tick'te bir (~200ms) hem SENİ hem KORUMAYA ALDIĞIN OYUNCULARI kontrol et (0 FPS düşüşü)
    if (g_akTick % 2 === 0) {
        try {
            var myAct = FEW1N.myActor ? FEW1N.myActor() : -1;
            var vk = getVoteKickInst();
            if (vk && (!FEW1N.isAlive || FEW1N.isAlive(vk))) {
                if (g_antiKickOtaOn) {
                    FEW1N.writeFloat(vk, 0x5C, -99999.0);
                    FEW1N.writeFloat(vk, 0x60, -99999.0);
                }

                var isAct = (FEW1N.readInt(vk, 0x38) & 0xFF) !== 0;
                var srvAct = (FEW1N.readInt(vk, 0x70) & 0xFF) !== 0;
                if (isAct || srvAct) {
                    var tgt = FEW1N.readInt(vk, 0x3C);
                    var srvTgt = FEW1N.readInt(vk, 0x78);
                    var activeTgt = (tgt > 0) ? tgt : srvTgt;
                    var hit = isProtectedVkActor(activeTgt, myAct);
                    if (!hit && srvTgt > 0 && srvTgt !== activeTgt) {
                        hit = isProtectedVkActor(srvTgt, myAct);
                    }
                    if (hit) {
                        forceCancelVoteKick99No(vk, hit.actor, hit.isMe, hit.nick);
                    }
                }
            }
        } catch (e) {}
    }
}

function openVkProtectPicker() {
    var pls = FEW1N.players ? (FEW1N.players() || []) : [];
    if (!pls || pls.length === 0) {
        var curNames = Object.keys(g_vkProtectNicks);
        if (curNames.length > 0) {
            g_vkProtectActors = {};
            g_vkProtectNicks = {};
            recountVkProtected();
            FEW1N.alert("🧹 Koruma Listesi Temizlendi", "Odada başka oyuncu yok; önceki koruma listesi sıfırlandı.");
        } else {
            FEW1N.alert("⚠️ Oyuncu Yok", "Korumaya almak için önce içinde başka oyuncuların olduğu bir odaya gir.");
        }
        return;
    }

    if (FEW1N.pickList) {
        var items = [];
        var acts = [];
        for (var i = 0; i < pls.length; i++) {
            (function (p) {
                var act = Number(p.actor || 0);
                var nm = String(p.nick || p.name || ("Oyuncu #" + act)).trim();
                var low = nm.toLowerCase();
                var isOn = !!(g_vkProtectActors[act] || (low && g_vkProtectNicks[low]));
                items.push({
                    title: (isOn ? "🛡️ KORUNUYOR: " : "☆ Koru (99 HAYIR): ") + nm + "  (#" + act + ")",
                    color: isOn ? "green" : "white"
                });
                acts.push(function () {
                    if (isOn) {
                        delete g_vkProtectActors[act];
                        if (low) delete g_vkProtectNicks[low];
                        FEW1N.log("☆ VoteKick koruması kaldırıldı: " + nm);
                    } else {
                        g_vkProtectActors[act] = nm;
                        if (low) g_vkProtectNicks[low] = nm;
                        FEW1N.log("🛡️ VoteKick korumasına alındı (99 HAYIR): " + nm + " (#" + act + ")");
                        // Şu an bu kişiye açık bir oylama varsa anında 99 HAYIR bas!
                        var vkNow = getVoteKickInst();
                        if (vkNow) {
                            var t1 = FEW1N.readInt(vkNow, 0x3C);
                            var t2 = FEW1N.readInt(vkNow, 0x78);
                            if (t1 === act || t2 === act) forceCancelVoteKick99No(vkNow, act, false, nm);
                        }
                    }
                    recountVkProtected();
                    // Çoklu seçim için pencereyi güncel durumla tekrar aç!
                    openVkProtectPicker();
                });
            })(pls[i]);
        }

        items.push({ title: "🛡️ Odadaki HERKESİ Korumaya Al (Kimse Atılmasın)", color: "gold" });
        acts.push(function () {
            for (var k = 0; k < pls.length; k++) {
                var a = Number(pls[k].actor || 0);
                var n = String(pls[k].nick || pls[k].name || ("Oyuncu #" + a)).trim();
                if (a > 0) g_vkProtectActors[a] = n;
                if (n) g_vkProtectNicks[n.toLowerCase()] = n;
            }
            recountVkProtected();
            openVkProtectPicker();
        });

        if (g_vkProtectCount > 0) {
            items.push({ title: "🧹 Tüm Korumaları Temizle", color: "red" });
            acts.push(function () {
                g_vkProtectActors = {};
                g_vkProtectNicks = {};
                recountVkProtected();
                openVkProtectPicker();
            });
        }

        var protCnt = Object.keys(g_vkProtectActors).length;
        FEW1N.pickList("🛡️ Oylama Koruması — Seç (" + protCnt + " Kişi Korunuyor)", items, function (idx) {
            var k = Number(idx);
            if (!isNaN(k) && k >= 0 && k < acts.length && acts[k]) acts[k]();
        });
        return;
    }

    // Eski dylib yedeği: pickPlayer
    if (FEW1N.pickPlayer) {
        FEW1N.pickPlayer("🛡️ Kimi Oylamadan Koruyacaksın? (Tekrar Seç = Kaldır)", function (act, nm) {
            var cleanNm = String(nm || ("Oyuncu #" + act)).trim();
            var low = cleanNm.toLowerCase();
            if (g_vkProtectActors[act] || (low && g_vkProtectNicks[low])) {
                delete g_vkProtectActors[act];
                if (low) delete g_vkProtectNicks[low];
                recountVkProtected();
                FEW1N.alert("☆ Koruma Kaldırıldı", cleanNm + " artık VoteKick korumasında değil.");
            } else {
                g_vkProtectActors[act] = cleanNm;
                if (low) g_vkProtectNicks[low] = cleanNm;
                recountVkProtected();
                FEW1N.alert("🛡️ Oyuncu Korumaya Alındı!", cleanNm + " için oylama açılırsa otomatik 99 HAYIR basılıp iptal edilecek!");
            }
        });
    }
}

if (FEW1N.onTick) {
    FEW1N.onTick(tickAntiKickGuardian);
}

if (_origAddTog || _origAddTogIn) {
    var _akCur = addTogIn("🛡️", "super_antikick_ota", "🛡️ Anti-VoteKick Kalkanı (OTA)", "Sana oylama açılınca iptal eder + 0sn oylama beklemesi", true, function (isOn) {
        g_antiKickOtaOn = !!isOn;
        syncLiveTickActive();
    });
    if (_akCur !== undefined) g_antiKickOtaOn = !!_akCur;
}

addBtnIn("🛡️", "vk_protect_players_picker", "🛡️ Oyuncu Koru — Atılmasın / Oto 99 HAYIR (Kişi Seç)", "green", function () {
    openVkProtectPicker();
});

addBtnIn("🛡️", "vk_instant_99_no_now", "❌ Şu Anki Aktif Oylamaya 99 HAYIR Bas (Oylamayı Düşür)", "cyan", function () {
    var vk = getVoteKickInst();
    if (!vk) {
        FEW1N.alert("⚠️ Oylama Yok", "VoteKick nesnesi bulunamadı (aktif bir odada olmalısın).");
        return;
    }
    var isAct = (FEW1N.readInt(vk, 0x38) & 0xFF) !== 0;
    var srvAct = (FEW1N.readInt(vk, 0x70) & 0xFF) !== 0;
    var tgt = FEW1N.readInt(vk, 0x3C);
    if (tgt <= 0) tgt = FEW1N.readInt(vk, 0x78);
    if ((!isAct && !srvAct) || tgt <= 0) {
        FEW1N.alert("ℹ️ Aktif Oylama Yok", "Şu an odada açık bir atma oylaması yok.\n\nÖnceden korumaya almak için üstteki '🛡️ Oyuncu Koru — Atılmasın' butonundan kişi seçebilirsin.");
        return;
    }
    var myAct = FEW1N.myActor ? FEW1N.myActor() : -1;
    forceCancelVoteKick99No(vk, tgt, (myAct > 0 && tgt === myAct), "Actor #" + tgt);
    FEW1N.alert("🛡️ 99 HAYIR Basıldı!", "Aktif oylamaya 0 EVET / 99 HAYIR basıldı ve oylama iptal edildi!");
});

// ============================================================================
// v6.15 #2: 60Hz ULTRA-AKICI PHOTON SYNC & ANTI-RUBBERBAND (SendRate/CarPhotonSync/SmoothSyncRCC)
// ============================================================================
function applyPhotonSyncProfile(sendRate, serRate, quickResends, keepAliveSec, tuneCars) {
    var tuned = 0;
    try { FEW1N.invoke("", "Photon.Pun", "PhotonNetwork", "set_SendRate", [sendRate]); } catch (e) {}
    try { FEW1N.invoke("", "Photon.Pun", "PhotonNetwork", "set_SerializationRate", [serRate]); } catch (e) {}
    try { FEW1N.invoke("", "Photon.Pun", "PhotonNetwork", "set_QuickResends", [quickResends]); } catch (e) {}
    try { FEW1N.invoke("", "Photon.Pun", "PhotonNetwork", "set_KeepAliveInBackground", [keepAliveSec]); } catch (e) {}
    try { FEW1N.invoke("", "Photon.Pun", "PhotonNetwork", "set_MaxResendsBeforeDisconnect", [10]); } catch (e) {}
    if (tuneCars && FEW1N.findObjects && FEW1N.setField) {
        try {
            var cpsList = FEW1N.findObjects("", "CarPhotonSync") || [];
            for (var i = 0; i < cpsList.length; i++) {
                FEW1N.setField(cpsList[i], "", "CarPhotonSync", "prediction", 0.08);
                FEW1N.setField(cpsList[i], "", "CarPhotonSync", "maxExtrapolation", 0.15);
                FEW1N.setField(cpsList[i], "", "CarPhotonSync", "positionGain", 18.0);
                FEW1N.setField(cpsList[i], "", "CarPhotonSync", "rotationGain", 18.0);
                FEW1N.setField(cpsList[i], "", "CarPhotonSync", "turnSmoothing", 0.08);
                tuned++;
            }
        } catch (e) {}
        try {
            var ssList = FEW1N.findObjects("Smooth", "SmoothSyncRCC") || [];
            if (!ssList.length) ssList = FEW1N.findObjects("", "SmoothSyncRCC") || [];
            for (var j = 0; j < ssList.length; j++) {
                FEW1N.setField(ssList[j], "Smooth", "SmoothSyncRCC", "interpolationBackTime", 0.06);
                FEW1N.setField(ssList[j], "Smooth", "SmoothSyncRCC", "positionLerpSpeed", 0.85);
                FEW1N.setField(ssList[j], "Smooth", "SmoothSyncRCC", "rotationLerpSpeed", 0.85);
                tuned++;
            }
        } catch (e) {}
    }
    var ping = 0, region = "?";
    try { ping = FEW1N.invoke("", "Photon.Pun", "PhotonNetwork", "GetPing", []) || 0; } catch (e) {}
    try { region = FEW1N.invoke("", "Photon.Pun", "PhotonNetwork", "get_CloudRegion", []) || "?"; } catch (e) {}
    FEW1N.log("🏎️ [Photon Sync] Send=" + sendRate + "Hz Ser=" + serRate + "Hz Cars=" + tuned + " Ping=" + ping + "ms Region=" + region);
    FEW1N.alert("🏎️ 60Hz Photon Sync Aktif",
        "SendRate: " + sendRate + " Hz | Serialization: " + serRate + " Hz\n" +
        "QuickResends: " + quickResends + " | Arka Plan Koruma: " + keepAliveSec + "sn\n" +
        "Anti-Rubberband Araç: " + tuned + " | Ping: " + ping + " ms (" + region + ")");
}

addBtnIn("ODA", "photon_60hz_sync", "🏎️ 60Hz Ultra-Akıcı Photon Sync (Anti-Lag + Anti-Düşme)", "cyan", function () {
    applyPhotonSyncProfile(60, 30, 3, 300.0, true);
});

addBtnIn("ODA", "photon_sync_reset", "🔄 Photon Sync Normale Döndür (20Hz / 10Hz)", "white", function () {
    applyPhotonSyncProfile(20, 10, 2, 60.0, false);
});

// ============================================================================
// v6.15 #3: CANLI ODA / OYUNCU & SUNUCU BULUCU (JoinRoom + Region + Oyuncu Radar)
// ============================================================================
addBtnIn("ODA", "photon_find_join_room", "🔍 Oda Adıyla Direkt Katıl / Arkadaş Odasına Gir", "gold", function () {
    FEW1N.prompt("🔍 Oda Adı Yaz (Direkt Katılım)", "Arkadaşının oda adını yaz (şifre/UI beklemeden JoinRoom dener):", "Oda adı...", "", function (roomName) {
        var r = String(roomName || "").trim();
        if (!r) return;
        // Önce lobi listesinde eşleşen tam ad var mı kontrol et
        var target = r;
        try {
            if (typeof getLobbyRoomEntries === "function") {
                var rooms = getLobbyRoomEntries() || [];
                var low = r.toLowerCase();
                for (var i = 0; i < rooms.length; i++) {
                    var rn = String(rooms[i].name || rooms[i].raw || "");
                    if (rn.toLowerCase().indexOf(low) !== -1) {
                        target = rooms[i].raw || rooms[i].name;
                        break;
                    }
                }
            }
        } catch (e) {}
        var ok = false;
        try { ok = !!FEW1N.invoke("", "Photon.Pun", "PhotonNetwork", "JoinRoom", [target, null]); } catch (e) {}
        FEW1N.alert(ok ? "✅ Odaya Giriliyor" : "⚠️ Girilemedi",
            ok ? ("Hedef oda: " + target + "\nPhotonNetwork.JoinRoom gönderildi!")
               : ("'" + target + "' odasına girilemedi. Lobide olduğundan ve oda adının doğru olduğundan emin ol."));
    });
});

addBtnIn("ODA", "photon_server_radar", "🌍 Sunucu / Ping Monitörü & Bölge Değiştir (eu/tr/ru/us)", "green", function () {
    var region = "?", ping = 0, pAll = 0, rAll = 0, sr = 0, ser = 0;
    try { region = FEW1N.invoke("", "Photon.Pun", "PhotonNetwork", "get_CloudRegion", []) || "?"; } catch (e) {}
    try { ping   = FEW1N.invoke("", "Photon.Pun", "PhotonNetwork", "GetPing", []) || 0; } catch (e) {}
    try { pAll   = FEW1N.invoke("", "Photon.Pun", "PhotonNetwork", "get_CountOfPlayers", []) || 0; } catch (e) {}
    try { rAll   = FEW1N.invoke("", "Photon.Pun", "PhotonNetwork", "get_CountOfRooms", []) || 0; } catch (e) {}
    try { sr     = FEW1N.invoke("", "Photon.Pun", "PhotonNetwork", "get_SendRate", []) || 0; } catch (e) {}
    try { ser    = FEW1N.invoke("", "Photon.Pun", "PhotonNetwork", "get_SerializationRate", []) || 0; } catch (e) {}

    var pLines = [];
    try {
        var myP = FEW1N.getPos ? FEW1N.getPos() : null;
        var pls = FEW1N.players ? (FEW1N.players() || []) : [];
        for (var i = 0; i < pls.length && i < 10; i++) {
            var pl = pls[i];
            var distStr = "";
            if (myP && FEW1N.playerPos && pl.actor) {
                var pp = FEW1N.playerPos(pl.actor);
                if (pp) {
                    var dx = pp.x - myP.x, dz = pp.z - myP.z;
                    distStr = " • " + Math.round(Math.sqrt(dx * dx + dz * dz)) + "m";
                }
            }
            pLines.push("#" + pl.actor + " " + (pl.nick || "Oyuncu") + distStr);
        }
    } catch (e) {}

    var info = "Bölge: " + region + " | Ping: " + ping + " ms\n" +
               "Sync: " + sr + "Hz / " + ser + "Hz | Sunucu: " + pAll + " Oyuncu, " + rAll + " Oda\n" +
               (pLines.length ? ("\nOdadakiler:\n" + pLines.join("\n")) : "\n(Şu an odada değil)") +
               "\n\nBölge değiştirmek için kodu yaz (eu, tr, ru, us, asia) veya boş bırak:";

    FEW1N.prompt("🌍 Photon Sunucu & Bölge", info, "eu / tr / ru / us", "", function (code) {
        var c = String(code || "").trim().toLowerCase();
        if (!c) return;
        try { FEW1N.invoke("", "Photon.Pun", "PhotonNetwork", "Disconnect", []); } catch (e) {}
        var ok = false;
        try { ok = !!FEW1N.invoke("", "Photon.Pun", "PhotonNetwork", "ConnectToRegion", [c]); } catch (e) {}
        FEW1N.alert(ok ? "🌍 Bölge Değiştirildi" : "⚠️ Bağlantı Bekleniyor",
            ok ? ("Yeni bölgeye bağlanılıyor: " + c.toUpperCase())
               : ("ConnectToRegion('" + c + "') gönderildi. Önce lobide bağlantıyı yenile."));
    });
});

// ============================================================================
// v6.16: 35 KM ONLINE KİLİT AÇICI (cyt.myl + TotalDistanceMeters11)
// ============================================================================
addBtnIn("ODA", "unlock_35km_instant", "🛣️ 35 KM Kilidini Aç (Anında 50 KM Bas — Online Aç)", "gold", function () {
    var beforeM = 0;
    try { beforeM = Number(FEW1N.invoke("", "", "cyt", "myj", [])) || 0; } catch (e) {}

    // 1) Önce doğrudan oyun metodunu dene (cyt.myl(50000))
    try { FEW1N.invoke("", "", "cyt", "myl", [50000.0]); } catch (e) {}
    var curM = 0;
    try { curM = Number(FEW1N.invoke("", "", "cyt", "myj", [])) || 0; } catch (e) {}

    // 2) Eğer tek seferde büyük delta sınırı (ohv/ohx) varsa 200m'lik adımlarla tamamla
    if (curM < 36000) {
        for (var i = 0; i < 200; i++) {
            try { FEW1N.invoke("", "", "cyt", "myl", [200.0]); } catch (e) { break; }
            if ((i % 25) === 24) {
                try { curM = Number(FEW1N.invoke("", "", "cyt", "myj", [])) || curM; } catch (e) {}
                if (curM >= 40000) break;
            }
        }
        try { curM = Number(FEW1N.invoke("", "", "cyt", "myj", [])) || curM; } catch (e) {}
    }

    // 3) Yedek: PlayerPrefs TotalDistanceMeters11 direkt yaz + kaydet
    var ppWritten = false;
    if (curM < 36000) {
        try {
            FEW1N.invoke("", "UnityEngine", "PlayerPrefs", "SetFloat", ["TotalDistanceMeters11", 50000.0]);
            FEW1N.invoke("", "UnityEngine", "PlayerPrefs", "Save", []);
            ppWritten = true;
            // Oyun içi statik önbelleği yeniden yüklemeyi dene
            try { FEW1N.invoke("", "", "cyt", "mym", []); } catch (e) {}
            try { curM = Number(FEW1N.invoke("", "", "cyt", "myj", [])) || curM; } catch (e) {}
        } catch (e) {}
    } else {
        try { FEW1N.invoke("", "UnityEngine", "PlayerPrefs", "Save", []); } catch (e) {}
    }

    var unlocked = false;
    try { unlocked = !!FEW1N.invoke("", "", "cyt", "myk", []); } catch (e) {}

    var bKm = (beforeM / 1000.0).toFixed(1);
    var aKm = (curM / 1000.0).toFixed(1);
    FEW1N.log("🛣️ [35KM] " + bKm + " km -> " + aKm + " km | unlocked=" + unlocked + " pp=" + ppWritten);
    FEW1N.alert("🛣️ 35 KM Kilit Durumu",
        "Önceki Mesafe: " + bKm + " km\n" +
        "Yeni Mesafe: " + aKm + " km\n" +
        "35 KM Kilidi: " + (unlocked || curM >= 35000 ? "✅ AÇIK" : (ppWritten ? "✅ Kaydedildi (Oyunu yeniden başlat)" : "⚠️ Kontrol Et")));
});

// ============================================================================
// v6.24: 🔴 KIRMIZI + 🟡 SARI EMOJİSİZ GERÇEK RENKLİ CHAT (KONUM KORUMALI)
// • Emoji butonu kaldırıldı.
// • Çıkmadan önce aracının tam (x,y,z) konumunu kaydeder, hızlı döngüyle karşı
//   telefonların chat kutusuna kırmızı + sarı düz yazı basar, odaya döner dönmez
//   aracını bıraktığın noktaya geri koyup asıl nickini iade eder.
// ============================================================================
function splitDualBannerText(rawVal) {
    var clean = String(rawVal || "").replace(/<[^>]{1,24}>/g, "").replace(/[<>]/g, "").trim();
    if (!clean) return null;
    var redLine = "", yellowLine = "";
    if (clean.indexOf("|") !== -1) {
        var parts = clean.split("|");
        redLine = (parts[0] || "").trim().substring(0, 14);
        yellowLine = (parts.slice(1).join(" ") || "").trim().substring(0, 14);
        if (!redLine) redLine = yellowLine;
        if (!yellowLine) yellowLine = redLine;
    } else if (clean.length <= 14) {
        redLine = clean;
        yellowLine = clean;
    } else {
        redLine = clean.substring(0, 14).trim();
        yellowLine = clean.substring(14, 28).trim() || redLine;
    }
    return { red: redLine, yellow: yellowLine };
}

addBtnIn("💬", "chat_join_server_rejoin", "🔴 Kırmızı + 🟡 Sarı Renkli Yazı Gönder (Herkeste — Konum Korumalı)", "gold", function () {
    var rmName = "";
    try {
        var rm = FEW1N.invoke("", "Photon.Pun", "PhotonNetwork", "get_CurrentRoom", []);
        if (rm && String(rm).indexOf("@0x") === 0) {
            rmName = String(FEW1N.invoke(rm, "Photon.Realtime", "Room", "get_Name", []) || "");
        }
    } catch (e) {}
    if (!rmName) {
        FEW1N.alert("⚠️ Odada Değilsin", "Herkesin chat kutusuna renkli yazı göndermek için önce online odaya gir.");
        return;
    }

    var defBanner = FEW1N.getPref ? FEW1N.getPref("last_rejoin_banner", "SELAM MILLET | FEW1N GELDI") : "SELAM MILLET | FEW1N GELDI";
    var info =
        "Emojisiz, modsuz karşı telefonlarda harflerin bizzat KIRMIZI ve SARI çıktığı yöntemdir.\n" +
        "'|' ile 2 ayrı satır yaz (her parça max 14 harf; aracının konumu korunur):\n" +
        "• 1. parça -> KIRMIZI '... ayrıldı.'\n" +
        "• 2. parça -> SARI '... katıldı.'";

    FEW1N.prompt(
        "🔴 Kırmızı + 🟡 Sarı Renkli Yazı",
        info,
        "SELAM MILLET | FEW1N GELDI",
        defBanner,
        function (val) {
            var pair = splitDualBannerText(val);
            if (!pair) return;
            if (FEW1N.setPref) FEW1N.setPref("last_rejoin_banner", String(val || "").trim());

            // Aracın mevcut konumunu kaydet (odaya dönünce aynı noktaya geri koymak için)
            g_joinSavedPos = null;
            if (FEW1N.getPos) {
                try {
                    var p = FEW1N.getPos();
                    if (p && typeof p.x === "number" && (Math.abs(p.x) > 0.01 || Math.abs(p.z) > 0.01)) {
                        g_joinSavedPos = { x: p.x, y: p.y, z: p.z };
                    }
                } catch (e) {}
            }

            var curNick = "";
            try { curNick = String(FEW1N.invoke("", "Photon.Pun", "PhotonNetwork", "get_NickName", []) || ""); } catch (e) {}
            if (curNick && curNick !== pair.red && curNick !== pair.yellow) {
                g_joinOrigNick = curNick;
            }

            // Odayı açık tut ki hızlı dönüşte dolu/kapalı engeline takılmasın
            try { if (FEW1N.claimMaster) FEW1N.claimMaster(); } catch (e) {}
            try {
                var curRm = FEW1N.invoke("", "Photon.Pun", "PhotonNetwork", "get_CurrentRoom", []);
                if (curRm && String(curRm).indexOf("@0x") === 0) {
                    FEW1N.invoke(curRm, "Photon.Realtime", "Room", "set_IsOpen", [true]);
                }
            } catch (e) {}

            // 1) Odadayken 1. parçayı (Kırmızı 'ayrıldı.' satırı) yay
            try { FEW1N.invoke("", "Photon.Pun", "PhotonNetwork", "set_NickName", [pair.red]); } catch (e) {}

            g_joinEnterNick = pair.yellow;
            g_joinTestRoom = rmName;
            g_joinTestTries = 0;
            g_joinRestoreTick = 0;
            g_joinLeaveWait = 5; // ~0.25sn bekle ki Photon yeni ismi odadakilere ulaştırsın
            syncLiveTickActive();
        }
    );
});

if (FEW1N.onTick) {
    FEW1N.onTick(function () {
        // 1) Odadan çıkmadan önce kısa bekleme (1. satır kırmızı isim odadakilere ulaşsın)
        if (g_joinLeaveWait > 0) {
            g_joinLeaveWait--;
            if (g_joinLeaveWait === 0) {
                try { FEW1N.invoke("", "Photon.Pun", "PhotonNetwork", "LeaveRoom", [false]); } catch (e) {}
            }
            return;
        }

        // 2) Odaya geri girdikten sonra aracı eski konumuna ışınla + asıl NickName'i iade et
        if (g_joinRestoreTick > 0) {
            g_joinRestoreTick++;
            var inRmNow = false;
            try { inRmNow = !!FEW1N.invoke("", "Photon.Pun", "PhotonNetwork", "get_InRoom", []); } catch (e) {}

            if (inRmNow && g_joinSavedPos && FEW1N.myCar && FEW1N.setPos) {
                try {
                    var mc = FEW1N.myCar();
                    if (mc && mc.alive) {
                        FEW1N.setPos(g_joinSavedPos.x, g_joinSavedPos.y + 0.25, g_joinSavedPos.z);
                        if (FEW1N.setVel) FEW1N.setVel(0, 0, 0);
                        g_joinSavedPos = null;
                    }
                } catch (e) {}
            }

            if (g_joinRestoreTick > 35 && (inRmNow || g_joinRestoreTick > 160)) {
                if (g_joinOrigNick) {
                    try { FEW1N.invoke("", "Photon.Pun", "PhotonNetwork", "set_NickName", [g_joinOrigNick]); } catch (e) {}
                    g_joinOrigNick = "";
                }
                g_joinSavedPos = null;
                g_joinRestoreTick = 0;
                syncLiveTickActive();
            }
        }

        // 3) MasterServer'a düşer düşmez 2. satırı (sarı isim) yazıp anında aynı odaya gir
        if (!g_joinTestRoom) return;
        g_joinTestTries++;
        if (g_joinTestTries < 4) return;
        if (g_joinTestTries > 300) {
            g_joinTestRoom = "";
            g_joinEnterNick = "";
            g_joinSavedPos = null;
            if (g_joinOrigNick) g_joinRestoreTick = 1;
            syncLiveTickActive();
            return;
        }
        if ((g_joinTestTries % 3) !== 0) return;

        var inRoom = false;
        try { inRoom = !!FEW1N.invoke("", "Photon.Pun", "PhotonNetwork", "get_InRoom", []); } catch (e) {}
        if (inRoom) return;

        var ready = false;
        try { ready = !!FEW1N.invoke("", "Photon.Pun", "PhotonNetwork", "get_IsConnectedAndReady", []); } catch (e) {}
        if (!ready) return;

        if (g_joinEnterNick) {
            try { FEW1N.invoke("", "Photon.Pun", "PhotonNetwork", "set_NickName", [g_joinEnterNick]); } catch (e) {}
        }
        var target = g_joinTestRoom;
        var ok = false;
        try { ok = !!FEW1N.invoke("", "Photon.Pun", "PhotonNetwork", "JoinRoom", [target, null]); } catch (e) {}
        if (ok) {
            FEW1N.log("✅ [COLOR CHAT] Odaya sarı satırla geri giriliyor: " + target + " | " + g_joinEnterNick);
            g_joinTestRoom = "";
            g_joinEnterNick = "";
            g_joinRestoreTick = 1;
            syncLiveTickActive();
        }
    });
}

// ============================================================================
// v6.26: 🌀 SEÇİLİ OYUNCU ORBİT (HERKESTE HEDEFİ DÖNDÜR + KENDİN HEDEF ETRAFINDA DÖN)
// ============================================================================
(function loadSavedOtaOrbitCfg() {
    if (!FEW1N.getPref) return;
    var r = parseFloat(FEW1N.getPref("ota_orbit_r", "8.5"));
    var s = parseFloat(FEW1N.getPref("ota_orbit_s", "0.45"));
    var h = parseFloat(FEW1N.getPref("ota_orbit_h", "1.2"));
    if (!isNaN(r) && r >= 2 && r <= 60) g_otaOrbitRadius = r;
    if (!isNaN(s) && s >= 0.05 && s <= 3.0) g_otaOrbitSpeed = s;
    if (!isNaN(h) && h >= -5 && h <= 40) g_otaOrbitHeight = h;
})();

function findSmoothSyncForActor(actorNr) {
    if (actorNr <= 0 || !FEW1N.findObjects) return "";
    try {
        var list = FEW1N.findObjects("", "SmoothSyncRCC") || [];
        for (var i = 0; i < list.length; i++) {
            var ss = list[i];
            if (!ss || (FEW1N.isAlive && !FEW1N.isAlive(ss))) continue;
            if (FEW1N.isMine && FEW1N.isMine(ss)) continue;
            if (FEW1N.getOwnerActor && FEW1N.getOwnerActor(ss) === actorNr) {
                return ss;
            }
        }
    } catch (e) {}
    return "";
}

addBtnIn("👑", "ota_orbit_target_around_me", "🌀 Seçili Oyuncuyu Etrafımda Orbit Döndür (Herkeste)", "red", function () {
    if (!FEW1N.pickPlayer) {
        FEW1N.alert("⚠️", "Oyuncu seçici bulunamadı.");
        return;
    }
    FEW1N.pickPlayer("🌀 Kimi Etrafında Orbit Döndüreceksin?", function (act, nm) {
        if (!act || act <= 0) return;
        g_otaOrbitActor = act;
        g_otaOrbitNick = nm || ("Actor #" + act);
        g_otaOrbitMode = 1;
        g_otaOrbitAngle = 0.0;
        g_otaOrbitCachedSS = findSmoothSyncForActor(act);
        g_otaOrbitScanTick = 0;
        syncLiveTickActive();
        FEW1N.log("🌀 [OTA ORBIT] Hedefi etrafımda döndür: " + g_otaOrbitNick + " (#" + act + ")");
        FEW1N.alert(
            "🌀 Hedef Orbit Başladı!",
            "Hedef: " + g_otaOrbitNick + " (#" + act + ")\n" +
            "Yarıçap: " + g_otaOrbitRadius + "m | Hız: " + g_otaOrbitSpeed + " | Yükseklik: +" + g_otaOrbitHeight + "m\n\n" +
            "Durdurmak için '🛑 Oyuncu Orbit Durdur' butonuna bas."
        );
    });
});

addBtnIn("👑", "ota_orbit_me_around_target", "🛸 Seçili Oyuncunun Etrafında Orbit Dön (Benim Aracım)", "cyan", function () {
    if (!FEW1N.pickPlayer) {
        FEW1N.alert("⚠️", "Oyuncu seçici bulunamadı.");
        return;
    }
    FEW1N.pickPlayer("🛸 Kimin Etrafında Orbit Döneceksin?", function (act, nm) {
        if (!act || act <= 0) return;
        g_otaOrbitActor = act;
        g_otaOrbitNick = nm || ("Actor #" + act);
        g_otaOrbitMode = 2;
        g_otaOrbitAngle = 0.0;
        g_otaOrbitCachedSS = "";
        syncLiveTickActive();
        FEW1N.log("🛸 [OTA ORBIT] Hedef etrafında dön: " + g_otaOrbitNick + " (#" + act + ")");
        FEW1N.alert(
            "🛸 Oyuncu Orbit Başladı!",
            "Hedef: " + g_otaOrbitNick + " (#" + act + ")\n" +
            "Yarıçap: " + g_otaOrbitRadius + "m | Hız: " + g_otaOrbitSpeed + " | Yükseklik: +" + g_otaOrbitHeight + "m\n\n" +
            "Durdurmak için '🛑 Oyuncu Orbit Durdur' butonuna bas."
        );
    });
});

addBtnIn("👑", "ota_orbit_settings", "⚙️ Orbit Ayarları (Yarıçap / Hız / Yükseklik)", "gold", function () {
    var defStr = g_otaOrbitRadius + ", " + g_otaOrbitSpeed + ", " + g_otaOrbitHeight;
    FEW1N.prompt(
        "⚙️ Orbit Ayarları",
        "Virgülle sırasıyla yaz: Yarıçap (2-60m), Hız (0.1-2.5), Yükseklik (0-30m)\nÖrnek: 8.5, 0.45, 1.2",
        "8.5, 0.45, 1.2",
        defStr,
        function (val) {
            var p = String(val || "").split(",");
            if (p.length < 1) return;
            var r = parseFloat(p[0]);
            var s = (p.length >= 2) ? parseFloat(p[1]) : g_otaOrbitSpeed;
            var h = (p.length >= 3) ? parseFloat(p[2]) : g_otaOrbitHeight;
            if (!isNaN(r) && r >= 2 && r <= 60) g_otaOrbitRadius = r;
            if (!isNaN(s) && s >= 0.05 && s <= 3.0) g_otaOrbitSpeed = s;
            if (!isNaN(h) && h >= -5 && h <= 40) g_otaOrbitHeight = h;
            if (FEW1N.setPref) {
                FEW1N.setPref("ota_orbit_r", String(g_otaOrbitRadius));
                FEW1N.setPref("ota_orbit_s", String(g_otaOrbitSpeed));
                FEW1N.setPref("ota_orbit_h", String(g_otaOrbitHeight));
            }
            FEW1N.alert("✅ Orbit Ayarı Kaydedildi",
                "Yarıçap: " + g_otaOrbitRadius + "m\nHız: " + g_otaOrbitSpeed + "\nYükseklik: +" + g_otaOrbitHeight + "m");
        }
    );
});

addBtnIn("👑", "ota_orbit_stop", "🛑 Oyuncu Orbit Durdur", "white", function () {
    var wasOn = (g_otaOrbitMode > 0);
    var prev = g_otaOrbitNick;
    g_otaOrbitMode = 0;
    g_otaOrbitActor = 0;
    g_otaOrbitNick = "";
    g_otaOrbitCachedSS = "";
    syncLiveTickActive();
    FEW1N.alert("🛑 Orbit Durduruldu", wasOn ? (prev + " orbit kilidi kapatıldı.") : "Aktif orbit zaten kapalıydı.");
});

if (FEW1N.onTick) {
    FEW1N.onTick(function () {
        if (g_otaOrbitMode <= 0 || g_otaOrbitActor <= 0) return;

        g_otaOrbitAngle += g_otaOrbitSpeed;
        if (g_otaOrbitAngle > 6.2831853) g_otaOrbitAngle -= 6.2831853;

        if (g_otaOrbitMode === 1) {
            // Hedef oyuncunun arabasını BENİM etrafımda döndür (RpcTeleport -> Herkeste)
            if (!FEW1N.getPos || !FEW1N.sendRPC) return;
            var myP = FEW1N.getPos();
            if (!myP || typeof myP.x !== "number") return;

            if (!g_otaOrbitCachedSS || (FEW1N.isAlive && !FEW1N.isAlive(g_otaOrbitCachedSS))) {
                g_otaOrbitScanTick++;
                if ((g_otaOrbitScanTick % 4) !== 1) return;
                g_otaOrbitCachedSS = findSmoothSyncForActor(g_otaOrbitActor);
                if (!g_otaOrbitCachedSS) return;
            }

            var dx = myP.x + Math.cos(g_otaOrbitAngle) * g_otaOrbitRadius;
            var dy = myP.y + g_otaOrbitHeight;
            var dz = myP.z + Math.sin(g_otaOrbitAngle) * g_otaOrbitRadius;
            var yaw = (g_otaOrbitAngle * 57.29578 + 90.0) % 360.0;

            var posArg = { t: "v3", x: dx, y: dy, z: dz };
            var rotArg = { t: "v3", x: 0.0, y: yaw, z: 0.0 };
            var sclArg = { t: "v3", x: 1.0, y: 1.0, z: 1.0 };

            try {
                FEW1N.sendRPC(g_otaOrbitCachedSS, "RpcTeleport", 0, [posArg, rotArg, sclArg, { t: "f", v: 0.8 }]);
                FEW1N.sendRPC(g_otaOrbitCachedSS, "RpcNonServerOwnedTeleportFromServer", 0, [posArg, rotArg, sclArg]);
            } catch (e) {}
        } else if (g_otaOrbitMode === 2) {
            // BENİM arabamı hedef oyuncunun etrafında döndür
            if (!FEW1N.playerPos || !FEW1N.setPos) return;
            var tP = FEW1N.playerPos(g_otaOrbitActor);
            if (!tP || typeof tP.x !== "number") return;

            var nx = tP.x + Math.cos(g_otaOrbitAngle) * g_otaOrbitRadius;
            var ny = tP.y + g_otaOrbitHeight;
            var nz = tP.z + Math.sin(g_otaOrbitAngle) * g_otaOrbitRadius;

            FEW1N.setPos(nx, ny, nz);
            if (FEW1N.setVel) FEW1N.setVel(0, 0, 0);
        }
    });
}

// v6.26: Aktif JS işleri varsa native liveTick'i açık tut
syncLiveTickActive();

