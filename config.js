/* Tafsela Medical — coded site config
   api: the Google Apps Script web-app URL (orders + quotes + uploads).
   Nothing here is a payment: the site never charges anything. */
window.TM_CONFIG = {
  api: "https://script.google.com/macros/s/AKfycbzxmJjsa2hlEw6k6JDpUKllXFsQfejGAo5ko0SeZT0rbll85oLr40oK5MwkFI-cA9OLiA/exec",
  token: "tm-9f3c2a71b6",
  wa: "201129234241",
  phoneDisplay: "0112 923 4241",
  shipping: 60,
  embroidery: 80,
  deposit: { amount: 300, method: "إنستاباي", account: "", note: "رقم الإنستاباي بيتبعت على واتساب مع رقم الطلب" },
  nameMax: 24
};
