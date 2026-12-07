export const brandName = 'LeanForceAI';
export const canonicalOrigin = 'https://leanforceai.com';
export const bookingCalendarUrl = 'https://calendar.google.com/calendar/u/0/appointments/schedules/AcZssZ2PWvNjJ9dyKhzxT_A1vPWlhfV2sGnltWHas2EsOPHSZO6L70yGVPjqqF3tOuYIlswWKutMaHV9';

export function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, character => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[character]));
}

export function isCity(path) {
  return path.startsWith('/ai-agency-');
}

export function area(path) {
  const segment = path.split('/').filter(Boolean)[0];
  return ({services:'Services', industries:'Industries', tools:'Tools', results:'Results', blog:'Articles', book:'Booking', contact:'Contact', privacy:'Privacy', about:'About', reviews:'Reviews', locations:'Coverage', pricing:'Pricing'})[segment] ?? 'LeanForceAI';
}

export function heading(path) {
  if (path === '/') return 'Human touch amplified.';
  const parts = path.split('/').filter(Boolean);
  const slug = parts.at(-1)?.replace(/^ai-agency-/, '').replace(/-/g, ' ');
  return parts.length > 1 || isCity(path) ? slug.replace(/\b\w/g, character => character.toUpperCase()) : area(path);
}

export function approvedForIndex(path) {
  return ['/', '/about/', '/industries/', '/book/', '/contact/'].includes(path);
}

export function httpsUrl(value) {
  try {
    const url = new URL(value);
    return url.protocol === 'https:' && !url.username && !url.password ? url.href : '';
  } catch { return ''; }
}
