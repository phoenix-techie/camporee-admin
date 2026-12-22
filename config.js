// Camporee Photos admin page: talks only to the Camporee Photos Bridge (Apps Script). No Firebase.
// The bridge URL is not a secret: every request is checked with the signed-in official's token.
window.PHOTOS_CONFIG = {
  bridgeUrl: "https://script.google.com/macros/s/AKfycbzoMAYSZxwNJWo5Ltmx9uH_qyTvYCOdB1mjzqdWCSK8dcqVUwnRDY8z_Vx2G2ZBhJ9g/exec",
  days: ["2026-12-19", "2026-12-20", "2026-12-21", "2026-12-22", "2026-12-23"]
};
