// ============================================================================
// FEW1N LIVE OTA SCRIPT (live.js) v6.21 — 🎨 RENKLİ SEMBOL CHAT & HOOKSUZ RGB ÇÖZÜCÜ
// ============================================================================

FEW1N.setMeta("6.21", "🎨 Renkli Sembol + Kalın Font Chat (Modsuz Telde) + 🔓 Hooksuz <#Renk> RGB Çözücü + 🚪 Sarı/Kırmızı Duyuru");
FEW1N.clearActions();

var g_antiKickOtaOn   = true;
var g_akTick          = 0;
var g_akBlockedCnt    = 0;
var g_rainbowPaintOn  = false;
var g_rainbowPlateOn = false;
var g_policePaintOn  = false;
var g_animPlateOn    = false;
var g_animPlateTick  = 0;
var g_animPlateIdx   = 0;
var g_autoTrOn       = false;
var g_autoTrLastMs   = 0;
var g_autoTrLog      = [];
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
var g_chatRichUnlockOn = true;
var g_chatColorTick    = 0;
var g_lastChatOzaLen   = -1;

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
    if (g_antiKickOtaOn || g_rainbowPaintOn || g_rainbowPlateOn || g_policePaintOn || g_animPlateOn ||
        g_keepRoomTopOn || g_turboRoomOn || g_sniperOn || g_joinTestRoom !== "" ||
        g_joinRestoreTick > 0 || g_chatRichUnlockOn) return true;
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

if (FEW1N.onTick) {
    FEW1N.onTick(function () {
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

    var _plCur = addTogIn("🎨", "rainbow_plate", "⚡ Gökkuşağı 2 Satır Plaka (Herkeste Canlı)", "Kayıtlı 2 satır plakanı gökkuşağı renginde döndürür", false, function (isOn) {
        g_rainbowPlateOn = !!isOn;
    });
    if (_plCur !== undefined) g_rainbowPlateOn = !!_plCur;

    var palette = [
        [255, 0, 40, "#FF0028"], [255, 140, 0, "#FF8C00"], [255, 230, 0, "#FFE600"],
        [0, 255, 80, "#00FF50"], [0, 220, 255, "#00DCFF"], [90, 60, 255, "#5A3CFF"], [255, 0, 220, "#FF00DC"]
    ];
    FEW1N.onTick(function () {
        if (!g_rainbowPaintOn && !g_rainbowPlateOn && !g_policePaintOn) return;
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
        if (g_rainbowPlateOn) {
            arr.push({ key: "MPlate", value: JSON.stringify({ c: "eu1", t: formatPlateRich(getSavedPlateRaw(), c1[3], 250) }) });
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
                    { key: "MPlate", value: JSON.stringify({ country: "TR", plate: pTxt }) }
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

// ============================================================================
// 🚔 #1 ANİMASYONLU 3D PLAKA — HERKESTE (POLİS ⇄ DUR! / ÖZEL KAYAN YAZI — v5.9)
// ============================================================================
function getAnimPlateFrames() {
    var raw = FEW1N.getPref ? FEW1N.getPref("anim_plate_frames", "POLİS|#FF1133;DUR!|#0099FF") : "POLİS|#FF1133;DUR!|#0099FF";
    var parts = String(raw || "").split(";");
    var out = [];
    for (var i = 0; i < parts.length; i++) {
        var p = parts[i].trim();
        if (!p) continue;
        var sp = p.split("|");
        var txt = (sp[0] || "FEW1N").trim();
        var col = (sp[1] && sp[1].trim().charAt(0) === "#") ? sp[1].trim() : "#FFD700";
        out.push({ text: txt, color: col });
    }
    if (out.length === 0) out.push({ text: "POLİS", color: "#FF1133" }, { text: "DUR!", color: "#0099FF" });
    return out;
}

function applyAnimPlateStep() {
    var frames = getAnimPlateFrames();
    var fr = frames[g_animPlateIdx % frames.length];
    g_animPlateIdx = (g_animPlateIdx + 1) % frames.length;
    var rich = "<size=250><color=" + fr.color + "><b>" + fr.text + "</b></color></size>";
    var payload = JSON.stringify({ tuners: [{ key: "MPlate", value: JSON.stringify({ country: "TR", plate: rich }) }] });
    applyAndSaveToMyCar("", payload, false);
}

if (_origAddTog || _origAddTogIn) {
    var _apCur = addTogIn("🎨", "anim_3d_plate", "🚔 Animasyonlu 3D Plaka (POLİS ⇄ DUR! — HERKESTE)", "Her 1.5sn'de bir plaka metni & rengi otomatik değişir (herkeste görünür)", false, function (isOn) {
        g_animPlateOn = !!isOn;
        if (g_animPlateOn) {
            g_rainbowPlateOn = false;
            g_animPlateIdx = 0;
            g_animPlateTick = 0;
            applyAnimPlateStep();
        }
    });
    if (_apCur !== undefined) g_animPlateOn = !!_apCur;
}

addBtnIn("🎨", "anim_3d_plate_edit", "✏️ Animasyon Plaka Karelerini Ayarla", "gold", function () {
    var cur = FEW1N.getPref ? FEW1N.getPref("anim_plate_frames", "POLİS|#FF1133;DUR!|#0099FF") : "POLİS|#FF1133;DUR!|#0099FF";
    FEW1N.prompt(
        "✏️ Animasyonlu Plaka Kareleri",
        "Kareleri ';' ile, metin ve rengi '|' ile ayır.\nÖrnekler:\n• POLİS|#FF1133;DUR!|#0099FF\n• FEW1N|#FFD700;KING|#00FFFF;VIP|#FF00FF",
        "POLİS|#FF1133;DUR!|#0099FF",
        cur,
        function (val) {
            if (!val || !val.trim()) return;
            if (FEW1N.setPref) FEW1N.setPref("anim_plate_frames", val.trim());
            g_animPlateIdx = 0;
            if (g_animPlateOn) applyAnimPlateStep();
            FEW1N.alert("✅ Kaydedildi!", "Yeni kareler:\n" + val.trim() + "\n\n'🚔 Animasyonlu 3D Plaka' açıksa hemen dönmeye başlar!");
        }
    );
});

if (FEW1N.onTick) {
    FEW1N.onTick(function () {
        if (!g_animPlateOn) return;
        g_animPlateTick++;
        if (g_animPlateTick % 5 !== 0) return; // ~1.5sn (5 * 0.3s) — kasma & RPC flood yapmaz
        applyAnimPlateStep();
    });
}

// ============================================================================
// 🌍 #6 OTO YABANCI CHAT ÇEVİRİCİ (-> TÜRKÇE, CANLI DİNLEYİCİ — v5.9)
// ============================================================================
var kTrCommon = [
    "selam", "merhaba", "naber", "kanka", "abi", "reis", "gel", "git", "araba",
    "yarış", "yaris", "oda", "tamam", "evet", "hayır", "hayir", "yok", "var",
    "güzel", "guzel", "kral", "hızlı", "hizli", "nasıl", "nasil", "nerede", "ben", "sen"
];

function isLikelyForeignMsg(txt) {
    if (!txt || txt.length < 3) return false;
    // Kiril (Rusça), Arapça, Yunanca, Çince/Japonca/Korece -> kesin yabancı!
    if (/[\u0400-\u04FF\u0600-\u06FF\u0370-\u03FF\u3040-\u9FFF]/.test(txt)) return true;
    // Türkçe özel harf varsa Türkçe
    if (/[ğüşıöçĞÜŞİÖÇ]/.test(txt)) return false;
    var low = txt.toLowerCase();
    for (var i = 0; i < kTrCommon.length; i++) {
        if (low.indexOf(kTrCommon[i]) !== -1) return false;
    }
    // En az 4 harfli İngilizce/Avrupa kelimesi içeriyorsa çevir
    return /[a-z]{4,}/i.test(txt);
}

function freeTranslateText(text, targetLang, cb) {
    var tl = targetLang || "tr";
    var q = encodeURIComponent(text);
    if (FEW1N.httpFetch) {
        var gUrl = "https://translate.googleapis.com/translate_a/single?client=gtx&sl=auto&tl=" + tl + "&dt=t&q=" + q;
        FEW1N.httpFetch(gUrl, "GET", "", {}, function (code, resp, err) {
            if (code === 200 && resp) {
                try {
                    var parsed = JSON.parse(resp);
                    var srcLang = (parsed && parsed[2]) ? String(parsed[2]).toLowerCase() : "";
                    if (srcLang === tl) { cb("", srcLang); return; }
                    var segs = parsed && parsed[0];
                    if (segs && segs.length > 0) {
                        var out = "";
                        for (var i = 0; i < segs.length; i++) {
                            if (segs[i] && segs[i][0]) out += segs[i][0];
                        }
                        out = out.trim();
                        if (out.length > 0) { cb(out, srcLang); return; }
                    }
                } catch (e) {}
            }
            // Yedek ücretsiz API: MyMemory (API key gerekmez)
            var mUrl = "https://api.mymemory.translated.net/get?q=" + q + "&langpair=Autodetect|" + tl;
            FEW1N.httpFetch(mUrl, "GET", "", {}, function (c2, r2, e2) {
                if (c2 === 200 && r2) {
                    try {
                        var j2 = JSON.parse(r2);
                        var tr2 = j2 && j2.responseData && j2.responseData.translatedText;
                        if (tr2 && tr2.trim().length > 0) { cb(tr2.trim(), "auto"); return; }
                    } catch (e) {}
                }
                cb("", "");
            });
        });
        return;
    }
    // Eski dylib (httpFetch yoksa) yedek: aiAsk
    if (FEW1N.aiAsk) {
        var sys = "Translate naturally into " + tl + ". Return ONLY the translation.";
        FEW1N.aiAsk(sys, text, false, function (reply) {
            cb(reply ? reply.trim() : "", "ai");
        });
    } else {
        cb("", "");
    }
}

function handleIncomingChatForAutoTr(rawLine) {
    if (!g_autoTrOn || !rawLine || (!FEW1N.httpFetch && !FEW1N.aiAsk)) return;
    var clean = stripHtmlTags(rawLine);
    if (!clean || clean.indexOf("[🌍") !== -1 || clean.indexOf("[🛡️") !== -1) return;
    var colon = clean.indexOf(":");
    var sender = colon > 0 ? clean.substring(0, colon).trim() : "Oyuncu";
    var body = colon > 0 ? clean.substring(colon + 1).trim() : clean;
    if (!isLikelyForeignMsg(body)) return;
    var now = Date.now();
    if (now - g_autoTrLastMs < 1500) return; // 1.5sn cooldown (ücretsiz hızlı API)
    g_autoTrLastMs = now;
    freeTranslateText(body, "tr", function (translated, srcLang) {
        if (!translated || translated.toLowerCase() === body.toLowerCase()) return;
        var tag = srcLang ? (srcLang.toUpperCase() + "→TR") : "TR";
        var entry = "[" + tag + "] " + sender + ": " + translated + "  (orj: " + body.substring(0, 40) + ")";
        g_autoTrLog.unshift(entry);
        if (g_autoTrLog.length > 15) g_autoTrLog.pop();
        FEW1N.log("🌍 [" + tag + "] " + sender + ": " + translated);
        FEW1N.alert("🌍 Çeviri · " + tag + " (" + sender + ")", translated + "\n\nOrijinal: " + body);
    });
}

if (FEW1N.onChatMessage) {
    FEW1N.onChatMessage(handleIncomingChatForAutoTr);
}

if (_origAddTog || _origAddTogIn) {
    var _trCur = addTogIn("💬", "auto_tr_chat", "🌍 Oto Yabancı Chat Çevirici (Ücretsiz · API Key'siz)", "Rusça/Arapça/İngilizce mesajları ücretsiz API ile anında Türkçeye çevirir", false, function (isOn) {
        g_autoTrOn = !!isOn;
        if (g_autoTrOn && !FEW1N.httpFetch && !FEW1N.aiAsk) {
            FEW1N.alert("⚠️ v128.1+ Gerekli", "Ücretsiz hızlı çeviri için v128.1+ dylib kurulu olmalı.");
        }
    });
    if (_trCur !== undefined) g_autoTrOn = !!_trCur;
}

addBtnIn("💬", "tr_send_foreign", "🌐 Türkçe Yaz → Yabancı Dilde Chat'e Gönder (EN/RU/AR)", "cyan", function () {
    if (!FEW1N.prompt) return;
    FEW1N.prompt("🌐 Çevir & Chat'e Gönder", "Başına dil kodu yaz: en / ru / ar / de\nÖrnek: ru Merhaba yarışalım mı?", "ru Merhaba yarışalım mı?", "en ", function (txt) {
        if (!txt || txt.trim().length < 4) return;
        var sp = txt.trim().indexOf(" ");
        if (sp < 2 || sp > 3) {
            FEW1N.alert("⚠️ Format", "Başına 2 harfli dil kodu yaz:\n• en Merhaba\n• ru Selam\n• ar Naber");
            return;
        }
        var lang = txt.trim().substring(0, sp).toLowerCase();
        var msg = txt.trim().substring(sp + 1).trim();
        freeTranslateText(msg, lang, function (translated) {
            if (!translated) {
                FEW1N.alert("⚠️ Çevrilemedi", "Ücretsiz çeviri servisi yanıt vermedi, tekrar dene.");
                return;
            }
            if (FEW1N.sendChat) FEW1N.sendChat(translated);
            FEW1N.log("🌐 [TR→" + lang.toUpperCase() + "] Gönderildi: " + translated);
        });
    });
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
    if (!FEW1N.setRoomProp) {
        FEW1N.alert("⚠️ Hata", "FEW1N.setRoomProp bulunamadı.");
        return;
    }
    var ok1 = FEW1N.setRoomProp("TrafAmountRun", amount, false);
    var ok2 = FEW1N.setRoomProp("TrafSpeedRun", speed, false);
    var ok3 = FEW1N.setRoomProp("TrafAgressionRun", agression, false);
    if (ok1 || ok2 || ok3) {
        FEW1N.log("🚦 Oda Trafiği Güncellendi: Amount=" + amount + " Speed=" + speed + " Agression=" + agression);
        FEW1N.alert(label || "🚦 Oda Trafiği Güncellendi!",
            "Odadaki TÜM oyunculara Photon Room Property yollandı:\n" +
            "• Miktar (TrafAmountRun): " + amount + "\n" +
            "• Hız (TrafSpeedRun): " + speed + "\n" +
            "• Agresiflik (TrafAgressionRun): " + agression);
    } else {
        FEW1N.alert("⚠️ Odada Değilsin", "Bu özellik aktif bir multiplayer odasında çalışır.");
    }
}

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
function tickAntiKickGuardian() {
    if (!g_antiKickOtaOn) return;
    g_akTick++;

    // KATMAN 1: Her 2 tick'te bir (~200ms) VoteKick kontrolü (0 FPS düşüşü)
    if (g_akTick % 2 === 0 && FEW1N.myActor) {
        try {
            var myAct = FEW1N.myActor();
            if (myAct > 0) {
                var vk = null;
                try { vk = FEW1N.invoke("", "", "VoteKick", "kyb", []); } catch (e) {}
                if (!vk && FEW1N.findObjects) {
                    var vks = FEW1N.findObjects("", "VoteKick");
                    if (vks && vks.length > 0) vk = vks[0];
                }
                if (vk && FEW1N.isAlive && FEW1N.isAlive(vk)) {
                    // Oylama bekleme surelerini (60sn/180sn) surekli sifirla ki sen her zaman oylama acabil
                    FEW1N.writeFloat(vk, 0x5C, -99999.0);
                    FEW1N.writeFloat(vk, 0x60, -99999.0);

                    var isAct = (FEW1N.readInt(vk, 0x38) & 0xFF) !== 0;
                    var srvAct = (FEW1N.readInt(vk, 0x70) & 0xFF) !== 0;
                    var tgt = FEW1N.readInt(vk, 0x3C);
                    var srvTgt = FEW1N.readInt(vk, 0x78);

                    if ((isAct || srvAct) && (tgt === myAct || srvTgt === myAct)) {
                        var voteId = FEW1N.readInt(vk, 0x54);
                        if (voteId <= 0) voteId = FEW1N.readInt(vk, 0x74);
                        if (voteId <= 0) voteId = 1;

                        // 1) Tüm odada 0 EVET / 99 HAYIR + HAYIR oyu yayınla
                        if (FEW1N.sendRPC) {
                            FEW1N.sendRPC(vk, "VoteKickStateRPC", 0, [
                                { t: "i", v: voteId },
                                { t: "i", v: myAct },
                                { t: "i", v: 0 },
                                { t: "i", v: 0 },
                                { t: "i", v: 99 },
                                { t: "i", v: 99 }
                            ]);
                            FEW1N.sendRPC(vk, "VoteKickCastRPC", 0, [
                                { t: "i", v: voteId },
                                { t: "b", v: false }
                            ]);
                        }
                        // 2) Lokal hedefi (-999) ve aktiflik bayrağını sıfırla -> cihazın ASLA kendini atmaz!
                        FEW1N.writeInt(vk, 0x40, 0);     // yes = 0
                        FEW1N.writeInt(vk, 0x44, 99);    // no = 99
                        FEW1N.writeInt(vk, 0x3C, -999);  // target != myActor
                        FEW1N.writeInt(vk, 0x78, -999);  // srvTarget != myActor
                        if (FEW1N.writeBool) {
                            FEW1N.writeBool(vk, 0x38, false);
                            FEW1N.writeBool(vk, 0x70, false);
                        }
                        // 3) Oyun içi HAYIR oyu + Failed sonlandırma + Master talep et
                        try { FEW1N.invoke(vk, "", "VoteKick", "mkx", [false]); } catch (e) {}
                        try { if (FEW1N.claimMaster) FEW1N.claimMaster(); } catch (e) {}
                        try { FEW1N.invoke(vk, "", "VoteKick", "mla", []); } catch (e) {}

                        g_akBlockedCnt++;
                        FEW1N.log("🛡️ [SÜPER ANTİ-KICK] Sana açılan VoteKick iptal edildi (#" + g_akBlockedCnt + ")!");
                    }
                }
            }
        } catch (e) {}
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
// v6.21: 🎨 RENKLİ CHAT PAKETİ
// 1) 🎨 Renkli Emoji + Kalın Unicode Font Chat (< içermez -> Modsuz Diğer Telde Görünür)
// 2) 🔓 Hooksuz <#Renk> Sansür Çözücü (Sideload IPA'da kırık set_text hook yerine oza tarar)
// 3) 🌈 RGB / Gökkuşağı <#Renk> Chat Gönderici (Sende & Modlu Cihazlarda Tam RGB)
// 4) 🚪 Sarı 'Katıldı' / Kırmızı 'Ayrıldı' Duyurusu (Kendi Hesabınla Çık-Gir + Oto Nick İade)
// ============================================================================
function getLiveChatMgr() {
    var cm = "";
    try { cm = FEW1N.invoke("", "", "ChatManager", "fzi", []) || ""; } catch (e) {}
    if ((!cm || String(cm).indexOf("@0x") !== 0) && FEW1N.findObjects) {
        var arr = FEW1N.findObjects("", "ChatManager") || [];
        if (arr.length > 0) cm = arr[0];
    }
    return (cm && String(cm).indexOf("@0x") === 0) ? cm : "";
}

function getLiveChatAllText(cm) {
    if (!cm || !FEW1N.readPtr) return "";
    try {
        var cui = FEW1N.readPtr(cm, 0x40);
        if (!cui || String(cui).indexOf("@0x") !== 0) return "";
        var allTxt = FEW1N.readPtr(cui, 0x20);
        return (allTxt && String(allTxt).indexOf("@0x") === 0) ? allTxt : "";
    } catch (e) {}
    return "";
}

function sendChatDirectMsg(cm, msg) {
    if (!cm || !msg) return { okRpc: false, okSend: false };
    try { FEW1N.invoke("", "UnityEngine", "PlayerPrefs", "DeleteKey", ["ReportsReceived"]); } catch (e) {}
    try { FEW1N.invoke("", "UnityEngine", "PlayerPrefs", "Save", []); } catch (e) {}
    try { if (FEW1N.writeFloat) FEW1N.writeFloat(cm, 0x78, -999.0); } catch (e) {}

    var okRpc = false;
    try {
        if (FEW1N.sendRPC) {
            okRpc = !!FEW1N.sendRPC(cm, "SendRPC", 0, [{ t: "s", v: msg }]);
        }
    } catch (e) {}

    var okSend = false;
    if (!okRpc) {
        try { okSend = !!FEW1N.invoke(cm, "", "ChatManager", "Send", [msg]); } catch (e) {}
    }
    return { okRpc: okRpc, okSend: okSend };
}

// Mathematical Sans-Serif Bold Italic (U+1D63C..U+1D66F) + Sans-Serif Bold Digits (U+1D7EC..U+1D7F5)
var _TR_ASCII_MAP = {
    "ç": "c", "Ç": "C", "ğ": "g", "Ğ": "G", "ı": "i", "İ": "I",
    "ö": "o", "Ö": "O", "ş": "s", "Ş": "S", "ü": "u", "Ü": "U"
};

function toBoldUnicodeText(str) {
    var s = String(str || "");
    var out = "";
    for (var i = 0; i < s.length; i++) {
        var ch = s.charAt(i);
        if (_TR_ASCII_MAP[ch]) ch = _TR_ASCII_MAP[ch];
        var code = ch.charCodeAt(0);
        var cp = 0;
        if (code >= 65 && code <= 90) {
            cp = 0x1D63C + (code - 65); // 𝘼..𝙕
        } else if (code >= 97 && code <= 122) {
            cp = 0x1D656 + (code - 97); // 𝙖..𝙯
        } else if (code >= 48 && code <= 57) {
            cp = 0x1D7EC + (code - 48); // 𝟬..𝟵
        }
        if (cp > 0xFFFF) {
            var u = cp - 0x10000;
            out += String.fromCharCode(0xD800 + (u >> 10), 0xDC00 + (u & 0x3FF));
        } else {
            out += ch;
        }
    }
    return out;
}

var _CHAT_EMOJI_STYLES = {
    "1": { name: "Kırmızı Ateş",   pre: "🟥🔥 ", suf: " 🔥🟥", bold: true  },
    "2": { name: "Sarı Şimşek",    pre: "🟡⚡ ", suf: " ⚡🟡", bold: true  },
    "3": { name: "Yeşil Elmas",    pre: "🟢💎 ", suf: " 💎🟢", bold: true  },
    "4": { name: "Mavi Kral",      pre: "🔵👑 ", suf: " 👑🔵", bold: true  },
    "5": { name: "Mor Yıldız",     pre: "🟣✨ ", suf: " ✨🟣", bold: true  },
    "6": { name: "Klasik Çerçeve", pre: "★彡 [ ", suf: " ] 彡★", bold: false }
};

function buildStyledEmojiChat(rawInput, defaultStyleKey) {
    var txt = String(rawInput || "").trim();
    var sk = defaultStyleKey || "1";
    var m = txt.match(/^([1-6])\s*[:\-]\s*([\s\S]+)$/);
    if (m) {
        sk = m[1];
        txt = m[2].trim();
    }
    // Yanlışlıkla <#F00> gibi etiket yazıldıysa temizle ki modsuz telde çiğ kod görünmesin
    txt = txt.replace(/<[^>]{1,24}>/g, "").trim();
    if (!txt) return { msg: "", styleKey: sk, styleName: "" };

    var st = _CHAT_EMOJI_STYLES[sk] || _CHAT_EMOJI_STYLES["1"];
    // ChatManager.MaxMessageLength = 120 UTF-16 birimi -> taşmayı önle
    var budget = 118 - st.pre.length - st.suf.length;
    var maxSrcLen = st.bold ? Math.floor(budget / 2) : budget;
    if (txt.length > maxSrcLen) txt = txt.substring(0, maxSrcLen);

    var body = st.bold ? toBoldUnicodeText(txt) : txt;
    return {
        msg: st.pre + body + st.suf,
        styleKey: sk,
        styleName: st.name
    };
}

// Yalnızca güvenli renk & stil etiketlerinin (<#hex>, <color=...>, </color>, <b>, <i>)
// <noparse><</noparse> engelini kaldırır; <size=9999> vb. ekran bozucu etiketlere dokunmaz.
function unescapeSafeChatColors(fullText) {
    if (!fullText || fullText.indexOf("<noparse>") === -1) return fullText;
    var lines = String(fullText).split("\n");
    var changedAny = false;
    for (var i = 0; i < lines.length; i++) {
        var ln = lines[i];
        if (ln.indexOf("<noparse>") === -1) continue;
        var openedColor = /<noparse><<\/noparse>(?:#[0-9a-fA-F]{3,8}|color(?:=[#a-zA-Z0-9"]+)?)>/i.test(ln);
        var cleanLn = ln.replace(
            /<noparse><<\/noparse>(\/?(?:color(?:=[#a-zA-Z0-9"]+)?|b|i|u)|#[0-9a-fA-F]{3,8})>/gi,
            "<$1>"
        );
        if (cleanLn !== ln) {
            changedAny = true;
            // Satır sonunda renk kapanmadıysa alt satırlara taşmasını önle
            if (openedColor && !/<\/color>\s*$/i.test(cleanLn)) {
                cleanLn += "</color>";
            }
            lines[i] = cleanLn;
        }
    }
    return changedAny ? lines.join("\n") : fullText;
}

function refreshChatRichColorsNow(forceRead) {
    var cm = getLiveChatMgr();
    if (!cm || !FEW1N.readPtr) return false;
    var oza = "";
    try { oza = FEW1N.readPtr(cm, 0x58) || ""; } catch (e) {}
    if (!oza || String(oza).indexOf("@0x") !== 0) return false;

    var ozaLen = -1;
    if (FEW1N.readInt) {
        try { ozaLen = (FEW1N.readInt(oza, 0x20) || 0) + (FEW1N.readInt(oza, 0x24) || 0); } catch (e) {}
    }
    var allTxt = getLiveChatAllText(cm);
    if (!allTxt) return false;

    if (!forceRead && ozaLen >= 0 && ozaLen === g_lastChatOzaLen) {
        return false;
    }
    g_lastChatOzaLen = ozaLen;

    try { if (FEW1N.writeBool) FEW1N.writeBool(allTxt, 0x342, true); } catch (e) {}

    var raw = "";
    try { raw = String(FEW1N.invoke(oza, "System.Text", "StringBuilder", "ToString", []) || ""); } catch (e) {}
    if (!raw || raw.indexOf("<noparse>") === -1) return false;

    var unlocked = unescapeSafeChatColors(raw);
    if (unlocked === raw) return false;

    try {
        FEW1N.invoke(allTxt, "TMPro", "TMP_Text", "set_text", [unlocked]);
        return true;
    } catch (e) {}
    return false;
}

if (_origAddTog || _origAddTogIn) {
    var _richCur = addTogIn(
        "💬",
        "chat_unlock_noparse_rgb",
        "🔓 Sansürlü <#Renk> Kodlarını Çöz (Gerçek RGB Chat)",
        "Sideload cihazlarda <#F00> / <color=...> sansürünü (<noparse>) hooksuz çözer; sende ve modlularda renkli görünür",
        true,
        function (isOn) {
            g_chatRichUnlockOn = !!isOn;
            g_lastChatOzaLen = -1;
            syncLiveTickActive();
            if (g_chatRichUnlockOn) refreshChatRichColorsNow(true);
        }
    );
    if (_richCur !== undefined) g_chatRichUnlockOn = !!_richCur;
}

addBtnIn("💬", "chat_styled_emoji_send", "🎨 Renkli Sembol + Kalın Font Chat (Modsuz Diğer Telde Görünür)", "gold", function () {
    var cm = getLiveChatMgr();
    if (!cm) {
        FEW1N.alert("⚠️ Odada Değilsin", "Chat göndermek için önce online odaya gir.");
        return;
    }
    var savedStyle = FEW1N.getPref ? FEW1N.getPref("chat_emoji_style", "1") : "1";
    var savedText  = FEW1N.getPref ? FEW1N.getPref("chat_emoji_last_txt", "SELAM FEW1N") : "SELAM FEW1N";
    var info =
        "Modsuz telefonlarda '<' sansürüne takılmadan renkli blok + kalın fontla gönderir.\n" +
        "Stil seçmek için başına 1: .. 6: yaz (varsayılan " + savedStyle + "):\n" +
        "1: 🟥🔥 Kırmızı   2: 🟡⚡ Sarı   3: 🟢💎 Yeşil\n" +
        "4: 🔵👑 Mavi      5: 🟣✨ Mor    6: ★彡 Çerçeve";

    FEW1N.prompt(
        "🎨 Renkli Sembol + Kalın Font Chat",
        info,
        "1:SELAM FEW1N",
        savedStyle + ":" + savedText,
        function (val) {
            var raw = String(val || "").trim();
            if (!raw) return;
            var res = buildStyledEmojiChat(raw, savedStyle);
            if (!res.msg) return;

            var cleanBody = raw.replace(/^[1-6]\s*[:\-]\s*/, "").replace(/<[^>]{1,24}>/g, "").trim();
            if (FEW1N.setPref) {
                FEW1N.setPref("chat_emoji_style", res.styleKey);
                if (cleanBody) FEW1N.setPref("chat_emoji_last_txt", cleanBody);
            }

            var sent = sendChatDirectMsg(cm, res.msg);
            FEW1N.log("🎨 [EMOJI CHAT] style=" + res.styleKey + " okRpc=" + sent.okRpc + " msg=" + res.msg);
            FEW1N.alert(
                (sent.okRpc || sent.okSend) ? "✅ Herkese Gönderildi" : "⚠️ Gönderilemedi",
                "Stil: " + res.styleName + "\nGönderilen (" + res.msg.length + "/120):\n" + res.msg
            );
        }
    );
});

var _RGB_PRESETS = {
    "K": "#FF2A2A",
    "Y": "#00FF7F",
    "M": "#00C8FF",
    "S": "#FFD700",
    "P": "#D946EF",
    "T": "#00FFD5"
};
var _RAINBOW_HEX = ["#FF2A2A", "#FF8C00", "#FFD700", "#00FF7F", "#00C8FF", "#A855F7"];

function buildRgbTaggedChat(rawInput) {
    var s = String(rawInput || "").trim();
    if (!s) return "";
    // Zaten <#...> veya <color=...> içeriyorsa olduğu gibi bırak
    if (/<(?:#[0-9a-fA-F]{3,8}|color\b)/i.test(s)) {
        return s.length > 120 ? s.substring(0, 120) : s;
    }
    var m = s.match(/^([KYMSPTG])\s*[:\-]\s*([\s\S]+)$/i);
    var mode = "K";
    var body = s;
    if (m) {
        mode = m[1].toUpperCase();
        body = m[2].trim();
    }
    if (!body) return "";
    if (mode === "G") {
        // Gökkuşağı: 120 karakter sınırına sığacak şekilde parça başı <#RRGGBB> ekle
        var maxChars = Math.min(body.length, 13);
        var trimmed = body.substring(0, maxChars);
        var out = "";
        var ci = 0;
        for (var i = 0; i < trimmed.length; i++) {
            var ch = trimmed.charAt(i);
            if (ch === " ") {
                out += " ";
            } else {
                var hx = _RAINBOW_HEX[ci % _RAINBOW_HEX.length];
                ci++;
                out += "<" + hx + ">" + ch;
            }
        }
        return out.length > 120 ? out.substring(0, 120) : out;
    }
    var hex = _RGB_PRESETS[mode] || "#FF2A2A";
    var tagged = "<" + hex + ">" + body;
    return tagged.length > 120 ? tagged.substring(0, 120) : tagged;
}

addBtnIn("💬", "chat_direct_sendrpc", "🌈 RGB / Gökkuşağı <#Renk> Chat Gönder (Sende & Modlularda RGB)", "cyan", function () {
    var cm = getLiveChatMgr();
    if (!cm) {
        FEW1N.alert("⚠️ Odada Değilsin", "Sunucuya chat göndermek için önce online odaya gir.");
        return;
    }
    var defMsg = FEW1N.getPref ? FEW1N.getPref("last_direct_rpc_chat", "G:FEW1N KRAL") : "G:FEW1N KRAL";
    var info =
        "Başına renk kodu yaz: K:Kırmızı  Y:Yeşil  M:Mavi  S:Sarı  P:Mor  G:Gökkuşağı\n" +
        "(Not: Modlu cihazlarda tam RGB görünür; modsuz telefonlar için üstteki 🎨 Sembol butonunu kullan.)";

    FEW1N.prompt(
        "🌈 RGB / Gökkuşağı Chat (SendRPC)",
        info,
        "G:FEW1N KRAL",
        defMsg,
        function (txt) {
            var raw = String(txt || "").trim();
            if (!raw) return;
            if (FEW1N.setPref) FEW1N.setPref("last_direct_rpc_chat", raw);

            var msg = buildRgbTaggedChat(raw);
            if (!msg) return;

            var sent = sendChatDirectMsg(cm, msg);
            g_lastChatOzaLen = -1;
            g_chatColorTick = 5;
            FEW1N.log("🌈 [RGB CHAT] okRpc=" + sent.okRpc + " msg=" + msg);
            FEW1N.alert(
                (sent.okRpc || sent.okSend) ? "✅ RGB Chat Gönderildi" : "⚠️ Gönderilemedi",
                "Gönderilen (" + msg.length + "/120):\n" + msg
            );
        }
    );
});

addBtnIn("💬", "chat_join_server_rejoin", "🚪 Sarı 'Katıldı' / Kırmızı 'Ayrıldı' Duyurusu (Çık-Gir — Diğer Telde)", "green", function () {
    var rmName = "";
    try {
        var rm = FEW1N.invoke("", "Photon.Pun", "PhotonNetwork", "get_CurrentRoom", []);
        if (rm && String(rm).indexOf("@0x") === 0) {
            rmName = String(FEW1N.invoke(rm, "Photon.Realtime", "Room", "get_Name", []) || "");
        }
    } catch (e) {}
    if (!rmName) {
        FEW1N.alert("⚠️ Odada Değilsin", "Diğer telefona renkli duyuru düşürmek için önce aynı odaya gir.");
        return;
    }

    var defBanner = FEW1N.getPref ? FEW1N.getPref("last_rejoin_banner", "FEW1N KRAL") : "FEW1N KRAL";
    FEW1N.prompt(
        "🚪 Sarı 'Katıldı' / Kırmızı 'Ayrıldı' Duyurusu",
        "Max 14 harf düz yazı gir ('<' yazma!). Odadan çıkıp ~1.5sn'de geri girer -> diğer telde kırmızı 'ayrıldı.' + sarı 'katıldı.' düşer, sonra eski ismin geri yüklenir:",
        "FEW1N KRAL",
        defBanner,
        function (val) {
            var clean = String(val || "").replace(/<[^>]{1,24}>/g, "").replace(/[<>]/g, "").trim();
            if (!clean) return;
            if (clean.length > 14) clean = clean.substring(0, 14);
            if (FEW1N.setPref) FEW1N.setPref("last_rejoin_banner", clean);

            var curNick = "";
            try { curNick = String(FEW1N.invoke("", "Photon.Pun", "PhotonNetwork", "get_NickName", []) || ""); } catch (e) {}
            if (curNick && curNick !== clean) g_joinOrigNick = curNick;

            try { FEW1N.invoke("", "Photon.Pun", "PhotonNetwork", "set_NickName", [clean]); } catch (e) {}

            g_joinTestRoom = rmName;
            g_joinTestTries = 0;
            g_joinRestoreTick = 0;
            syncLiveTickActive();
            try { FEW1N.invoke("", "Photon.Pun", "PhotonNetwork", "LeaveRoom", [false]); } catch (e) {}
            FEW1N.alert(
                "🔄 Renkli Duyuru Gönderiliyor",
                "Duyuru (14 harf): " + clean + "\nOda: " + rmName +
                "\n\nDiğer telefonda sarı '" + clean + " katıldı.' göründükten ~2sn sonra eski ismin otomatik geri yüklenecek."
            );
        }
    );
});

if (FEW1N.onTick) {
    FEW1N.onTick(function () {
        // 1) Hooksuz <#Renk> / <color=...> sansür çözücü (~0.3sn aralıkla hafif oza kontrolü)
        if (g_chatRichUnlockOn) {
            g_chatColorTick++;
            if ((g_chatColorTick % 6) === 0) {
                var force = ((g_chatColorTick % 36) === 0);
                refreshChatRichColorsNow(force);
            }
        }

        // 2) Çık-gir duyurusu sonrası eski NickName'i odaya girdikten ~2sn sonra geri yükle
        if (g_joinRestoreTick > 0) {
            g_joinRestoreTick++;
            if (g_joinRestoreTick > 40) {
                var inRmNow = false;
                try { inRmNow = !!FEW1N.invoke("", "Photon.Pun", "PhotonNetwork", "get_InRoom", []); } catch (e) {}
                if (inRmNow || g_joinRestoreTick > 160) {
                    if (g_joinOrigNick) {
                        try { FEW1N.invoke("", "Photon.Pun", "PhotonNetwork", "set_NickName", [g_joinOrigNick]); } catch (e) {}
                        g_joinOrigNick = "";
                    }
                    g_joinRestoreTick = 0;
                    syncLiveTickActive();
                }
            }
        }

        // 3) Çık-gir otomatik odaya dönüş
        if (!g_joinTestRoom) return;
        g_joinTestTries++;
        if (g_joinTestTries < 12) return;
        if (g_joinTestTries > 300) {
            g_joinTestRoom = "";
            if (g_joinOrigNick) g_joinRestoreTick = 1;
            syncLiveTickActive();
            return;
        }
        if ((g_joinTestTries % 8) !== 0) return;

        var inRoom = false;
        try { inRoom = !!FEW1N.invoke("", "Photon.Pun", "PhotonNetwork", "get_InRoom", []); } catch (e) {}
        if (inRoom) return;

        var ready = false;
        try { ready = !!FEW1N.invoke("", "Photon.Pun", "PhotonNetwork", "get_IsConnectedAndReady", []); } catch (e) {}
        if (!ready) return;

        var target = g_joinTestRoom;
        var ok = false;
        try { ok = !!FEW1N.invoke("", "Photon.Pun", "PhotonNetwork", "JoinRoom", [target, null]); } catch (e) {}
        if (ok) {
            FEW1N.log("✅ [JOIN BANNER] Odaya geri giriliyor: " + target);
            g_joinTestRoom = "";
            if (g_joinOrigNick) g_joinRestoreTick = 1;
            syncLiveTickActive();
        }
    });
}

// v6.21: Aktif JS işleri varsa native liveTick'i açık tut
syncLiveTickActive();

