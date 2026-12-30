/** Tafsela Medical — orders + quotes backend (Google Apps Script web app).
 *  Deployed 30 Dec 2026 as a web app: Execute as "Me", Who has access: "Anyone".
 *  Actions: order | file | attach | quote | lookup | ping | admin_delete
 *  Data: one spreadsheet ("Tafsela Medical — الطلبات وعروض الأسعار") and one Drive folder,
 *  created on first use and remembered in Script Properties. The live copy of this file is in
 *  the Apps Script project itself; this copy is for handoff and re-deploy.
 */
var TOKEN = 'tm-9f3c2a71b6';
var P = PropertiesService.getScriptProperties();
var HDRS = ['رقم الطلب','التاريخ','الاسم','الموبايل','المحافظة','العنوان','القطع','المقاسات','الألوان','الكميات','الإجمالي','العربون','طريقة العربون','صورة التحويل','الحالة','تفاصيل JSON'];
var QHDRS = ['رقم العرض','التاريخ','المكان','الموبايل','القطع المطلوبة','عدد الأسطر','الكشف','الحالة'];
