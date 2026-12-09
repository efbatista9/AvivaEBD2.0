/**
 * AvivaEBD — Configuração Firebase (projeto avivaebd-920b9)
 */
const FIREBASE_CONFIG = {
  apiKey: "AIzaSyDdqkxFTne8QaMc1Me1zupETTmRuzVlnAQ",
  authDomain: "avivaebd-920b9.firebaseapp.com",
  projectId: "avivaebd-920b9",
  storageBucket: "avivaebd-920b9.firebasestorage.app",
  messagingSenderId: "908447212377",
  appId: "1:908447212377:web:fee090d21eff896b1ce248",
  measurementId: "G-E7J3KGXE18"
};

function firebaseConfigOk() {
  if (!FIREBASE_CONFIG || !FIREBASE_CONFIG.apiKey || !FIREBASE_CONFIG.projectId) return false;
  var k = String(FIREBASE_CONFIG.apiKey);
  var p = String(FIREBASE_CONFIG.projectId);
  if (k.indexOf("AIza") !== 0) return false;
  if (p.indexOf("COLE_") === 0 || p.indexOf("SEU_") === 0) return false;
  if (k.indexOf("COLE_") === 0) return false;
  return true;
}
