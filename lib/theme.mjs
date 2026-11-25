export const THEME_KEY='car360-theme';
export const DARK_QUERY='(prefers-color-scheme: dark)';

/** @typedef {'system'|'light'|'dark'} ThemePreference */

/** @param {unknown} value @returns {ThemePreference} */
export function normalizeThemePreference(value){return value==='light'||value==='dark'?value:'system';}

/** @param {ThemePreference} preference @param {boolean} systemDark @returns {'light'|'dark'} */
export function resolveTheme(preference,systemDark){return preference==='system'?(systemDark?'dark':'light'):preference;}

/**
 * Every press changes what is shown until the last one, which returns to the
 * system setting: system → opposite of system → same as system → system.
 * @param {ThemePreference} preference @param {boolean} systemDark @returns {ThemePreference}
 */
export function nextThemePreference(preference,systemDark){
 const system=systemDark?'dark':'light';
 if(preference==='system')return system==='dark'?'light':'dark';
 return preference===system?'system':system;
}

// Runs in <head> before page content can paint. Keep this synchronous and local.
export const themeBootstrap=`(()=>{let saved=null,theme='light';try{saved=localStorage.getItem('${THEME_KEY}');}catch{}if(saved==='dark'||saved==='light')theme=saved;else try{if(matchMedia('${DARK_QUERY}').matches)theme='dark';}catch{}document.documentElement.dataset.theme=theme;})();`;
