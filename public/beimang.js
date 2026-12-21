(() => {
  // Only this work on the original site participates in the existing statistics.
  const counter = document.getElementById('visits');
  if (!counter || location.hostname !== 'prose-works.pages.dev' || window.top !== window) return;

  const load = key => { try { return localStorage.getItem(key); } catch { return null; } };
  const save = (key, value) => { try { localStorage.setItem(key, value); } catch {} };
  const marker = 'hasVisited_v7';
  const mark = days => {
    document.cookie = marker + '=true; Max-Age=' + days * 86400 + '; Path=/; SameSite=Lax; Secure';
  };
  function display(count) {
    document.getElementById('visit-count').textContent = count;
    counter.hidden = false;
  }

  async function countVisit() {
    const seen = load(marker) || document.cookie.split(/;\s*/).some(c => c.startsWith(marker + '='));
    const method = seen ? 'GET' : 'POST';
    try {
      const response = await fetch('/api/count/prose-beimang?t=' + Date.now(), {method, cache:'no-store'});
      if (!response.ok) throw new Error();
      const {count} = await response.json();
      if (!Number.isSafeInteger(count) || count < 0) throw new Error();
      display(count);
      if (!seen) {
        save(marker, 'true');
        mark(365);
      }
    } catch {
      let fallback = Number(load('localVisitCount')) || 0;
      if (!seen) {
        save('localVisitCount', ++fallback);
        mark(30);
      }
      if (fallback) display(fallback);
    }
  }
  // Recheck the marker after any concurrent first visit in another tab.
  if (navigator.locks) navigator.locks.request(marker, countVisit);
  else countVisit();

  let vid = load('visitor_id_v1');
  if (!vid) {
    vid = 'visitor-' + Math.random().toString(36).slice(2, 10) + Date.now().toString(36);
    save('visitor_id_v1', vid);
  }
  function log(type) {
    const url = '/api/visit-log?' + new URLSearchParams({action:'add', vid, type});
    const leaving = type === 'leave';
    if (leaving && navigator.sendBeacon?.(url)) return;
    fetch(url, {method:'POST', keepalive:leaving}).catch(() => {});
  }
  let timer;
  function enter() {
    log('enter');
    timer = setInterval(() => log('heartbeat'), 30000);
  }
  enter();
  window.addEventListener('pagehide', () => {
    clearInterval(timer);
    log('leave');
  });
  window.addEventListener('pageshow', event => { if (event.persisted) enter(); });

  // Cloudflare Web Analytics uses the existing public site identifier.
  const beacon = document.createElement('script');
  beacon.src = 'https://static.cloudflareinsights.com/beacon.min.js';
  beacon.dataset.cfBeacon = document.currentScript.dataset.beacon;
  document.head.append(beacon);
})();
