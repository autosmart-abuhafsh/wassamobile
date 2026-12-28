/**
 * Template Google Apps Script resmi untuk integrasi server & database Google Sheets WASSA.
 * Terdiri dari 2 file: Setup.gs dan Code.gs.
 */

export const SETUP_GS_TEMPLATE = `/**
 * ============================================================
 * WASSA — HARAMAIN DIGITAL SERVICE & COMMERCE HUB
 * FILE 1: Setup.gs
 * Jalankan fungsi setupWassaDatabase() SATU KALI dari editor
 * Google Apps Script untuk membuat seluruh sheet & header.
 * ============================================================
 */

var WASSA_SCHEMA = {
  SETTINGS: ['key', 'value', 'updatedAt'],
  CATEGORIES: [
    'id', 'slug', 'name', 'shortLabel', 'description',
    'iconName', 'subcategoriesJson', 'order', 'type', 'showInQuickMenu'
  ],
  PARTNERS: [
    'id', 'name', 'businessName', 'whatsapp', 'isDemoContact',
    'city', 'categoryIdsJson', 'description', 'logoUrl',
    'isVerified', 'isFeatured', 'isActive', 'joinedAt', 'isDemoData'
  ],
  PRODUCTS: [
    'id', 'slug', 'name', 'categoryId', 'subcategory', 'city',
    'partnerId', 'description', 'priceSar', 'priceIdr', 'unit',
    'imageUrl', 'visualTheme', 'availability', 'deliveryInfo',
    'deliveryNote', 'isFeatured', 'popularityScore', 'createdAt', 'isDemoData'
  ],
  SERVICES: [
    'id', 'slug', 'name', 'categoryId', 'subcategory', 'city',
    'partnerId', 'description', 'operationalArea', 'serviceTerms',
    'priceSar', 'priceIdr', 'priceLabel', 'duration', 'language',
    'capacity', 'route', 'distanceInfo', 'facilitiesJson',
    'indicativeRateJson', 'imageUrl', 'visualTheme', 'availability',
    'isFeatured', 'popularityScore', 'createdAt', 'isDemoData'
  ],
  WHATSAPP_CLICKS: [
    'id', 'entityType', 'entityId', 'entityName', 'city',
    'partnerId', 'partnerName', 'clickedAt', 'usedFallbackOfficial'
  ],
  ADMINS: [
    'id', 'username', 'name', 'email', 'role',
    'passwordHash', 'mfaPasswordHash', 'pinHash', 'updatedAt'
  ]
};

/**
 * Buat seluruh lembar kerja (sheets) database WASSA secara otomatis.
 */
function setupWassaDatabase() {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  if (!ss) {
    throw new Error('Skrip ini harus dijalankan dari dalam Google Sheets (Extensions > Apps Script).');
  }

  Object.keys(WASSA_SCHEMA).forEach(function(sheetName) {
    var headers = WASSA_SCHEMA[sheetName];
    var sheet = ss.getSheetByName(sheetName);
    if (!sheet) {
      sheet = ss.insertSheet(sheetName);
    }

    var range = sheet.getRange(1, 1, 1, headers.length);
    range.setValues([headers]);
    range
      .setFontWeight('bold')
      .setBackground('#171717')
      .setFontColor('#F5C400');

    sheet.setFrozenRows(1);
    sheet.autoResizeColumns(1, headers.length);
  });

  // Inisialisasi API key kosong di ScriptProperties agar bisa diisi manual
  var props = PropertiesService.getScriptProperties();
  if (!props.getProperty('WASSA_API_KEY')) {
    props.setProperty('WASSA_API_KEY', '');
  }

  Logger.log('Setup database WASSA selesai! Silakan deploy Code.gs sebagai Web App.');
  return { ok: true, message: 'Seluruh sheet WASSA berhasil disiapkan.' };
}

/**
 * Helper opsional: mengatur API Key server untuk mengamankan sinkronisasi.
 * Ubah nilai secret di bawah sebelum dijalankan, lalu hapus dari kode.
 */
function setWassaApiKey(secretKey) {
  if (!secretKey || String(secretKey).length < 8) {
    throw new Error('API Key minimal 8 karakter.');
  }
  PropertiesService.getScriptProperties().setProperty('WASSA_API_KEY', String(secretKey));
  return { ok: true, message: 'WASSA_API_KEY berhasil disimpan di ScriptProperties.' };
}
`;

export const CODE_GS_TEMPLATE = `/**
 * ============================================================
 * WASSA — HARAMAIN DIGITAL SERVICE & COMMERCE HUB
 * FILE 2: Code.gs
 * Backend Web App API (doGet & doPost) untuk sinkronisasi
 * Google Sheets <-> Aplikasi Web WASSA (Vercel / GitHub Pages).
 *
 * Deploy sebagai Web App:
 *   Execute as: Me
 *   Who has access: Anyone
 * ============================================================
 */

function jsonResponse(payload) {
  return ContentService
    .createTextOutput(JSON.stringify(payload))
    .setMimeType(ContentService.MimeType.JSON);
}

function getApiKey_() {
  return PropertiesService.getScriptProperties().getProperty('WASSA_API_KEY') || '';
}

function verifyToken_(provided) {
  var expected = getApiKey_();
  if (!expected) return true; // Jika kosong, izinkan untuk pengujian awal
  return String(provided || '') === expected;
}

function readSheetObjects_(sheetName) {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var sheet = ss.getSheetByName(sheetName);
  if (!sheet) return [];

  var values = sheet.getDataRange().getValues();
  if (values.length <= 1) return [];

  var headers = values[0];
  var rows = [];
  for (var r = 1; r < values.length; r++) {
    var row = values[r];
    if (row.every(function(cell) { return cell === '' || cell === null; })) continue;
    var obj = {};
    for (var c = 0; c < headers.length; c++) {
      var key = String(headers[c]);
      var val = row[c];
      if (key.endsWith('Json') && typeof val === 'string' && val.trim()) {
        try {
          obj[key.replace(/Json$/, '')] = JSON.parse(val);
        } catch (err) {
          obj[key.replace(/Json$/, '')] = [];
        }
      } else {
        obj[key] = val;
      }
    }
    rows.push(obj);
  }
  return rows;
}

function writeSheetObjects_(sheetName, headers, objects) {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var sheet = ss.getSheetByName(sheetName);
  if (!sheet) {
    sheet = ss.insertSheet(sheetName);
  }
  sheet.clearContents();
  sheet.getRange(1, 1, 1, headers.length).setValues([headers]);
  sheet.getRange(1, 1, 1, headers.length)
    .setFontWeight('bold')
    .setBackground('#171717')
    .setFontColor('#F5C400');

  if (!objects || objects.length === 0) return;

  var rows = objects.map(function(item) {
    return headers.map(function(header) {
      if (header.endsWith('Json')) {
        var rawKey = header.replace(/Json$/, '');
        var val = item[rawKey];
        return val !== undefined ? JSON.stringify(val) : '[]';
      }
      var direct = item[header];
      return direct === undefined || direct === null ? '' : direct;
    });
  });

  sheet.getRange(2, 1, rows.length, headers.length).setValues(rows);
}

function doGet(e) {
  var params = (e && e.parameter) || {};
  var action = params.action || 'ping';

  if (action === 'ping') {
    return jsonResponse({
      ok: true,
      service: 'WASSA Apps Script API',
      timestamp: new Date().toISOString()
    });
  }

  if (action === 'pullAll') {
    if (!verifyToken_(params.apiKey)) {
      return jsonResponse({ ok: false, error: 'API Key tidak valid.' });
    }

    var settingsRows = readSheetObjects_('SETTINGS');
    var settingsObj = null;
    if (settingsRows.length > 0) {
      settingsObj = {};
      settingsRows.forEach(function(r) {
        settingsObj[r.key] = r.value;
      });
    }

    var admins = readSheetObjects_('ADMINS');

    return jsonResponse({
      ok: true,
      data: {
        categories: readSheetObjects_('CATEGORIES'),
        partners: readSheetObjects_('PARTNERS'),
        products: readSheetObjects_('PRODUCTS'),
        services: readSheetObjects_('SERVICES'),
        whatsappClicks: readSheetObjects_('WHATSAPP_CLICKS'),
        settings: settingsObj,
        admin: admins.length > 0 ? admins[0] : null
      },
      syncedAt: new Date().toISOString()
    });
  }

  return jsonResponse({ ok: false, error: 'Action GET tidak dikenali: ' + action });
}

function doPost(e) {
  var body = {};
  try {
    body = JSON.parse((e && e.postData && e.postData.contents) || '{}');
  } catch (err) {
    return jsonResponse({ ok: false, error: 'Body JSON tidak valid.' });
  }

  if (!verifyToken_(body.apiKey)) {
    return jsonResponse({ ok: false, error: 'API Key tidak valid.' });
  }

  var action = body.action || '';

  if (action === 'logWhatsAppClick') {
    var ss = SpreadsheetApp.getActiveSpreadsheet();
    var sheet = ss.getSheetByName('WHATSAPP_CLICKS');
    if (!sheet) return jsonResponse({ ok: false, error: 'Sheet WHATSAPP_CLICKS belum dibuat.' });
    var log = body.payload || {};
    sheet.appendRow([
      log.id || ('wa-' + Date.now()),
      log.entityType || 'general',
      log.entityId || '',
      log.entityName || '',
      log.city || '',
      log.partnerId || '',
      log.partnerName || '',
      log.clickedAt || new Date().toISOString(),
      Boolean(log.usedFallbackOfficial)
    ]);
    return jsonResponse({ ok: true, message: 'Klik WhatsApp tercatat.' });
  }

  if (action === 'syncAll') {
    var ds = body.dataset || {};
    if (typeof WASSA_SCHEMA === 'undefined') {
      return jsonResponse({ ok: false, error: 'File Setup.gs belum ada dalam project Apps Script.' });
    }

    if (Array.isArray(ds.categories)) {
      writeSheetObjects_('CATEGORIES', WASSA_SCHEMA.CATEGORIES, ds.categories);
    }
    if (Array.isArray(ds.partners)) {
      writeSheetObjects_('PARTNERS', WASSA_SCHEMA.PARTNERS, ds.partners);
    }
    if (Array.isArray(ds.products)) {
      writeSheetObjects_('PRODUCTS', WASSA_SCHEMA.PRODUCTS, ds.products);
    }
    if (Array.isArray(ds.services)) {
      writeSheetObjects_('SERVICES', WASSA_SCHEMA.SERVICES, ds.services);
    }
    if (Array.isArray(ds.whatsappClicks)) {
      writeSheetObjects_('WHATSAPP_CLICKS', WASSA_SCHEMA.WHATSAPP_CLICKS, ds.whatsappClicks);
    }
    if (ds.settings && typeof ds.settings === 'object') {
      var settingRows = Object.keys(ds.settings).map(function(key) {
        return {
          key: key,
          value: ds.settings[key],
          updatedAt: new Date().toISOString()
        };
      });
      writeSheetObjects_('SETTINGS', WASSA_SCHEMA.SETTINGS, settingRows);
    }
    if (ds.admin && typeof ds.admin === 'object') {
      writeSheetObjects_('ADMINS', WASSA_SCHEMA.ADMINS, [ds.admin]);
    }

    return jsonResponse({
      ok: true,
      message: 'Seluruh data WASSA berhasil disinkronkan ke Google Sheets.',
      syncedAt: new Date().toISOString()
    });
  }

  return jsonResponse({ ok: false, error: 'Action POST tidak dikenali: ' + action });
}
`;
