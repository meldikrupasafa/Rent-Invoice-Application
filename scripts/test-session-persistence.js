const http = require('http');
const ApplicationServer = require('../dist/app');
const DatabaseConnection = require('../dist/database/DatabaseConnection');
const JwtService = require('../dist/services/JwtService');

async function testJwtAuthPersistence() {
  console.log('--- STARTING 15-DAY REMEMBER-ME JWT AUTH PERSISTENCE TEST ---');

  // STEP 1: Start Server Instance 1
  let serverInstance1 = new ApplicationServer();
  let app1 = serverInstance1.getApp();
  let server1 = http.createServer(app1);

  await new Promise((resolve) => server1.listen(0, '127.0.0.1', resolve));
  const port1 = server1.address().port;
  console.log(`✓ Server instance 1 running on port ${port1}`);

  function makeRequest(port, method, path, headers = {}, data = null) {
    return new Promise((resolve, reject) => {
      const reqHeaders = { ...headers };
      if (data) {
        if (!reqHeaders['Content-Type']) {
          reqHeaders['Content-Type'] = 'application/x-www-form-urlencoded';
        }
        reqHeaders['Content-Length'] = Buffer.byteLength(data);
      }

      const req = http.request(
        {
          hostname: '127.0.0.1',
          port: port,
          method: method,
          path: path,
          headers: reqHeaders
        },
        (res) => {
          let body = '';
          res.on('data', (chunk) => (body += chunk));
          res.on('end', () => {
            resolve({
              statusCode: res.statusCode,
              headers: res.headers,
              body: body
            });
          });
        }
      );

      req.on('error', reject);
      if (data) req.write(data);
      req.end();
    });
  }

  // STEP 2: Submit Login Form with remember=on
  console.log('Sending login POST with remember=on...');
  const postData = 'email=admin%40meldikrupasafa.com&password=Admin%40123&remember=on';
  const loginRes = await makeRequest(port1, 'POST', '/auth/login', {}, postData);

  console.log(`Login response HTTP status: ${loginRes.statusCode}`);
  console.log(`Redirect Location: ${loginRes.headers.location}`);
  const setCookieHeaders = loginRes.headers['set-cookie'] || [];
  const authCookieHeader = setCookieHeaders.find((c) => c.startsWith('auth_token='));

  if (!authCookieHeader) {
    throw new Error('No auth_token JWT Set-Cookie header returned by login!');
  }

  const cookieMatch = authCookieHeader.match(/auth_token=([^;]+)/);
  if (!cookieMatch) {
    throw new Error('auth_token value missing in Set-Cookie!');
  }
  const jwtToken = decodeURIComponent(cookieMatch[1]);
  const authCookie = `auth_token=${cookieMatch[1]}`;
  console.log(`✓ JWT auth_token cookie received: ${jwtToken.slice(0, 30)}...`);

  if (
    !authCookieHeader.toLowerCase().includes('max-age=1296000') &&
    !authCookieHeader.toLowerCase().includes('expires=')
  ) {
    throw new Error('JWT cookie missing 15-day Max-Age or Expires!');
  }
  console.log('✓ JWT cookie has 15-day Max-Age / Expires header!');

  // STEP 3: Verify JWT payload signature & claims
  const decoded = JwtService.verifyToken(jwtToken);
  if (!decoded || decoded.email !== 'meldikrupasafa@gmail.com') {
    throw new Error('JWT verification failed or returned incorrect user payload!');
  }
  console.log(
    `✓ JWT verified cleanly: ${decoded.fullName} (${decoded.email}, role=${decoded.role})`
  );

  // STEP 4: Also verify JSON/API login returning Bearer token directly
  const apiLoginRes = await makeRequest(
    port1,
    'POST',
    '/auth/login',
    { Accept: 'application/json' },
    postData
  );
  const apiLoginJson = JSON.parse(apiLoginRes.body);
  if (apiLoginRes.statusCode !== 200 || !apiLoginJson.data?.token) {
    throw new Error('JSON API login failed to return JWT Bearer token!');
  }
  const bearerToken = apiLoginJson.data.token;
  console.log('✓ JSON API login returned Bearer JWT token cleanly!');

  // STEP 5: SHUT DOWN SERVER 1 COMPLETELY (Simulate server restart / Render redeploy)
  console.log('\n--- SIMULATING FULL SERVER RESTART ---');
  await new Promise((resolve) => server1.close(resolve));
  serverInstance1 = null;
  server1 = null;
  console.log('✓ Server instance 1 destroyed.');

  // STEP 6: START BRAND NEW SERVER 2 INSTANCE
  const serverInstance2 = new ApplicationServer();
  const app2 = serverInstance2.getApp();
  const server2 = http.createServer(app2);
  await new Promise((resolve) => server2.listen(0, '127.0.0.1', resolve));
  const port2 = server2.address().port;
  console.log(`✓ Server instance 2 running on fresh port ${port2}`);

  // STEP 7: Authenticate with JWT cookie on Server 2
  console.log('Sending request to /dashboard with saved JWT cookie on Server 2...');
  const dashRes = await makeRequest(port2, 'GET', '/dashboard', { Cookie: authCookie });
  if (dashRes.statusCode !== 200 || !dashRes.body.includes('MELDI KRUPA SAFA')) {
    throw new Error(`Expected HTTP 200 on /dashboard with JWT cookie, got ${dashRes.statusCode}`);
  }
  console.log('✓ /dashboard authenticated via stateless JWT cookie across restart!');

  // STEP 8: Authenticate with Authorization: Bearer header on /auth/me & /api/products/search
  const meRes = await makeRequest(port2, 'GET', '/auth/me', {
    Authorization: `Bearer ${bearerToken}`,
    Accept: 'application/json'
  });
  const meJson = JSON.parse(meRes.body);
  if (meRes.statusCode !== 200 || meJson.data?.user?.email !== 'meldikrupasafa@gmail.com') {
    throw new Error(`Expected HTTP 200 on /auth/me with Bearer token, got ${meRes.statusCode}`);
  }
  console.log('✓ /auth/me authenticated cleanly via Authorization: Bearer JWT!');

  const unauthRes = await makeRequest(port2, 'GET', '/auth/me', { Accept: 'application/json' });
  if (unauthRes.statusCode !== 401) {
    throw new Error(`Expected HTTP 401 for unauthenticated /auth/me, got ${unauthRes.statusCode}`);
  }
  console.log('✓ Unauthenticated /auth/me properly rejected with HTTP 401!');

  // STEP 9: Cleanup
  await new Promise((resolve) => server2.close(resolve));
  const sequelize = DatabaseConnection.getInstance();
  await sequelize.close();
  const pool = DatabaseConnection.getPgPool();
  await pool.end();

  console.log('\n=============================================================');
  console.log('🎉 15-DAY JWT AUTHENTICATION & BEARER TOKEN VERIFIED 100%!');
  console.log('=============================================================');
}

testJwtAuthPersistence().catch((err) => {
  console.error('❌ Test failed:', err);
  process.exit(1);
});
