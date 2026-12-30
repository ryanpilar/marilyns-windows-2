import loadScriptOnce from "./loadScriptOnce";

export default async function loadMasonryAssets() {
  await loadScriptOnce("/assets/js/isotope.pkgd.min.js");
  window.masonryBox?.();
}
