// SMOKE TEST: runs the whole Phase 1 flow against your running server.  Usage: node scripts/smoke.js
// Uses a random phone number each run, so it can be repeated.
const base = process.env.API || 'http://localhost:3000';
const phone = '9' + String(Math.floor(Math.random() * 1e9)).padStart(9, '0');

async function call(method, path, body, token) {
  const r = await fetch(base + path, {
    method,
    headers: { 'content-type': 'application/json', ...(token ? { authorization: 'Bearer ' + token } : {}) },
    body: body ? JSON.stringify(body) : undefined,
  });
  let j = null; try { j = await r.json(); } catch {}
  console.log(method, path, '->', r.status, JSON.stringify(j));
  return j;
}

(async () => {
  await call('POST', '/auth/otp/request', { phone });
  const s = await call('POST', '/auth/otp/verify', { phone, code: '123456', deviceLabel: 'smoke test' });
  const t = s.accessToken;
  await call('GET', '/me', null, t);
  await call('PATCH', '/me', { name: 'Test Owner', address: 'Flat 402, Demo Society', city: 'Pune', pincode: '411001' }, t);
  await call('PATCH', '/me/settings', { dndEnabled: true, dndStart: '22:00', dndEnd: '07:00' }, t);
  await call('POST', '/me/devices', { platform: 'android', pushToken: 'x'.repeat(40) }, t);
  await call('POST', '/auth/refresh', { refreshToken: s.refreshToken });
  await call('POST', '/auth/otp/verify', { phone, code: '000000' });   // should fail (401)
  await call('DELETE', '/me', { confirm: 'DELETE' }, t);
  await call('GET', '/me', null, t);                                   // should fail (401)
})();
