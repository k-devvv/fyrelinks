// Counts races started and finished, only for visitors who already allowed analytics on the site.
const ID = 'G-FX5Q71NMSE'; let on = false, races = 0;
try { on = location.hostname.endsWith('fyrelinkz.com') && localStorage.getItem('fyre-analytics-consent') === 'yes' && navigator.doNotTrack !== '1' && navigator.globalPrivacyControl !== true; } catch { /* storage blocked */ }
if (on) {
  window.dataLayer = window.dataLayer || []; window.gtag = function () { window.dataLayer.push(arguments); };
  window.gtag('consent', 'default', { analytics_storage: 'granted', ad_storage: 'denied', ad_user_data: 'denied', ad_personalization: 'denied' });
  window.gtag('js', new Date()); window.gtag('config', ID, { page_location: location.origin + location.pathname });
  const s = document.createElement('script'); s.async = true; s.src = 'https://www.googletagmanager.com/gtag/js?id=' + ID; document.head.append(s);
}
export function track(name, fields = {}) { if (name === 'game_start') races++; if (on) window.gtag('event', name, { ...fields, game: 'tuk-tuk-sky', race_number: races, send_to: ID }); }
