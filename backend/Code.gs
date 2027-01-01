/**
 * Tafsela Medical — orders + team quotes backend (Google Apps Script web app)
 * Deploy: Execute as "Me", Who has access: "Anyone".
 * Data: one spreadsheet + one Drive folder, created on first use and remembered in Script Properties.
 */
var TOKEN = 'tm-9f3c2a71b6';
// The only host allowed to post. Apps Script exposes no request headers, so the page sends its
// own origin in the body and we check that: a speed bump against drive-by posts, not a gate.
var ALLOWED_HOSTS = ['leithaus-instinct45.github.io'];
var RATE_GLOBAL_PER_MIN = 20;   // any burst bigger than this in one minute is dropped
var RATE_CLIENT_PER_MIN = 4;    // and one client gets a handful
var P = PropertiesService.getScriptProperties();
var HDRS = ['رقم الطلب','التاريخ','الاسم','الموبايل','المحافظة','العنوان','القطع','المقاسات','الألوان','الكميات','الإجمالي','العربون','طريقة العربون','صورة التحويل','الحالة','تفاصيل JSON'];
var QHDRS = ['رقم العرض','التاريخ','المكان','الموبايل','القطع المطلوبة','عدد الأسطر','الكشف','الحالة'];

function doPost(e) {
  try {
    var b = JSON.parse(e.postData.contents);
    if (String(b.token) !== TOKEN) return out({ ok: false, error: 'auth' });
    if (!originOk(b)) return out({ ok: false, error: 'origin' });
    if (b.hp) return out({ ok: true, orderNo: '', quoteNo: '', silent: true }); // honeypot: pretend, write nothing
    if (isWrite(b.action) && rateLimited(b)) return out({ ok: false, error: 'rate' });
    if (b.action === 'order') return out(createOrder(b));
    if (b.action === 'file') return out(saveFile(b));
    if (b.action === 'attach') return out(attach(b));
    if (b.action === 'quote') return out(createQuote(b));
    if (b.action === 'lookup') return out(lookup(b));
    if (b.action === 'ping') return out(ping());
    if (b.action === 'stats') return out(stats());
    if (b.action === 'admin_delete') return out(adminDelete(b));
    return out({ ok: false, error: 'unknown action' });
  } catch (err) {
    return out({ ok: false, error: String(err) });
  }
}

function doGet() { return out({ ok: true, service: 'tafsela-medical', ts: new Date().toISOString() }); }

function hostOf(u) {
  return String(u || '').replace(/^[a-z]+:\/\//i, '').split('/')[0].split(':')[0].toLowerCase();
}

function originOk(b) {
  var h = hostOf(b.origin);
  return !!h && ALLOWED_HOSTS.indexOf(h) >= 0;
}

function isWrite(a) {
  return a === 'order' || a === 'quote' || a === 'file' || a === 'attach';
}

function rateLimited(b) {
  var cache = CacheService.getScriptCache();
  var minute = Math.floor(Date.now() / 60000);
  var gk = 'g' + minute;
  var g = Number(cache.get(gk) || 0);
  if (g >= RATE_GLOBAL_PER_MIN) return true;
  cache.put(gk, String(g + 1), 120);
  var cid = String(b.cid || 'anon').slice(0, 80);
  var h = Utilities.base64EncodeWebSafe(Utilities.computeDigest(Utilities.DigestAlgorithm.MD5, cid)).slice(0, 12);
  var ck = 'c' + h + '_' + minute;
  var c = Number(cache.get(ck) || 0);
  if (c >= RATE_CLIENT_PER_MIN) return true;
  cache.put(ck, String(c + 1), 120);
  return false;
}

function stats() {
  var sh = sheetOf('الطلبات', HDRS), q = sheetOf('عروض الفرق', QHDRS);
  var files = 0, it = folder().getFiles();
  while (it.hasNext()) { it.next(); files++; }
  return { ok: true, orders: Math.max(0, sh.getLastRow() - 1), quotes: Math.max(0, q.getLastRow() - 1), files: files };
}

function out(o) {
  return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON);
}

function book() {
  var id = P.getProperty('SHEET_ID');
  if (id) { try { return SpreadsheetApp.openById(id); } catch (e) {} }
  var ss = SpreadsheetApp.create('Tafsela Medical — الطلبات وعروض الأسعار');
  P.setProperty('SHEET_ID', ss.getId());
  return ss;
}

function sheetOf(name, hdrs) {
  var ss = book();
  var sh = ss.getSheetByName(name);
  if (!sh) {
    sh = ss.insertSheet(name);
    sh.getRange(1, 1, 1, hdrs.length).setValues([hdrs]).setFontWeight('bold');
    sh.setFrozenRows(1);
    sh.setRightToLeft(true);
    if (ss.getSheets().length > 1 && ss.getSheets()[0].getName() === 'Sheet1' && ss.getSheets()[0].getLastRow() === 0) ss.deleteSheet(ss.getSheets()[0]);
  }
  return sh;
}

function folder() {
  var id = P.getProperty('FOLDER_ID');
  if (id) { try { return DriveApp.getFolderById(id); } catch (e) {} }
  var f = DriveApp.createFolder('Tafsela Medical — صور التحويل والكشوف');
  P.setProperty('FOLDER_ID', f.getId());
  return f;
}

function nextNo(prefix, prop) {
  var n = Number(P.getProperty(prop) || '1000') + 1;
  P.setProperty(prop, String(n));
  return prefix + '-' + n;
}

function itemsText(items) {
  return (items || []).map(function (it) {
    var bits = [it.qty + '× ' + it.product];
    if (it.name) bits.push(it.name);
    bits.push('مقاس ' + it.size, it.color);
    if (it.printColor) bits.push('لون ' + it.printColor);
    if (it.motif && it.motif !== 'بدون') bits.push(it.motif);
    if (it.boxName) bits.push(it.boxName);
    if (it.boxMsg) bits.push('كارت: ' + it.boxMsg);
    return bits.join(' — ');
  }).join('\n');
}

function createOrder(b) {
  var sh = sheetOf('الطلبات', HDRS);
  var no = nextNo('TF', 'SEQ_ORDER');
  var c = b.customer || {}, t = b.totals || {}, items = b.items || [];
  var row = [
    no, new Date(), c.name || '', String(c.phone || ''), c.gov || '', c.address || '',
    itemsText(items),
    items.map(function (i) { return i.size; }).join(', '),
    items.map(function (i) { return i.color; }).join(', '),
    items.map(function (i) { return i.qty; }).join(', '),
    t.total || 0, t.deposit || 0, b.payment || '',
    '', 'جديد',
    JSON.stringify({ items: items, totals: t, customer: c, page: b.page || '' })
  ];
  sh.appendRow(row);
  var r = sh.getLastRow();
  sh.getRange(r, 4).setNumberFormat('@').setValue(String(c.phone || ''));
  sh.getRange(r, 1).setNumberFormat('@').setValue(no);
  return { ok: true, orderNo: no, sheetUrl: book().getUrl(), folderUrl: folder().getUrl() };
}

function saveFile(b) {
  var f = folder();
  var bytes = Utilities.base64Decode(b.data || '');
  var blob = Utilities.newBlob(bytes, b.mime || 'image/jpeg', (b.orderNo || 'file') + ' - ' + (b.filename || 'upload.jpg'));
  var file = f.createFile(blob);
  return { ok: true, url: file.getUrl(), id: file.getId(), name: file.getName() };
}

function attach(b) {
  var sh = sheetOf('الطلبات', HDRS);
  var v = sh.getDataRange().getValues();
  for (var i = 1; i < v.length; i++) {
    if (String(v[i][0]) === String(b.orderNo)) {
      sh.getRange(i + 1, 14).setValue(b.url || '');
      sh.getRange(i + 1, 15).setValue('عربون مستلم — للمراجعة');
      return { ok: true, row: i + 1 };
    }
  }
  return { ok: false, error: 'not found' };
}

function digits(s) {
  var d = String(s == null ? '' : s).replace(/\D/g, '');
  return d.length > 10 ? d.slice(-10) : d;
}

function lookup(b) {
  var sh = sheetOf('الطلبات', HDRS);
  var v = sh.getDataRange().getValues();
  for (var i = 1; i < v.length; i++) {
    if (String(v[i][0]).toUpperCase() === String(b.orderNo || '').toUpperCase() && digits(v[i][3]) === digits(b.phone)) {
      var data = {};
      try { data = JSON.parse(v[i][15] || '{}'); } catch (e) {}
      return {
        ok: true, orderNo: v[i][0], status: v[i][14] || 'جديد',
        name: (data.items && data.items[0] && data.items[0].name) || v[i][2],
        items: data.items || []
      };
    }
  }
  return { ok: false, error: 'not found' };
}

function createQuote(b) {
  var sh = sheetOf('عروض الفرق', QHDRS);
  var no = nextNo('Q', 'SEQ_QUOTE');
  var rows = b.rows || [];
  var txt = rows.map(function (r) { return r.name + ' — ' + r.piece + ' — ' + r.size; }).join('\n');
  sh.appendRow([no, new Date(), b.org || '', String(b.phone || ''), b.pieces || '', rows.length, txt, 'جديد']);
  var qr = sh.getLastRow();
  sh.getRange(qr, 4).setNumberFormat('@').setValue(String(b.phone || ''));
  sh.getRange(qr, 1).setNumberFormat('@').setValue(no);
  return { ok: true, quoteNo: no };
}

function ping() {
  var sh = sheetOf('الطلبات', HDRS);
  sheetOf('عروض الفرق', QHDRS);
  return { ok: true, sheetUrl: book().getUrl(), folderUrl: folder().getUrl() };
}

function adminDelete(b) {
  var sh = sheetOf('الطلبات', HDRS);
  var v = sh.getDataRange().getValues();
  for (var i = 1; i < v.length; i++) {
    if (String(v[i][0]) === String(b.orderNo)) { sh.deleteRow(i + 1); break; }
  }
  if (b.quoteNo) {
    var q = sheetOf('عروض الفرق', QHDRS), qv = q.getDataRange().getValues();
    for (var j = 1; j < qv.length; j++) if (String(qv[j][0]) === String(b.quoteNo)) { q.deleteRow(j + 1); break; }
  }
  if (b.trashFiles) {
    var files = folder().getFiles();
    while (files.hasNext()) {
      var f = files.next();
      if (String(f.getName()).indexOf(String(b.orderNo || '#')) === 0) f.setTrashed(true);
    }
  }
  return { ok: true };
}
