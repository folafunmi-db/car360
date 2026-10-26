export const THEME_KEY='car360-theme';
// Runs in <head> before page content can paint. Keep this synchronous and local.
export const themeBootstrap=`(()=>{let theme='light';try{theme=localStorage.getItem('${THEME_KEY}')==='dark'?'dark':'light';}catch{}document.documentElement.dataset.theme=theme;})();`;
