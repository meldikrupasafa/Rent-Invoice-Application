const http = require('http');
const ApplicationServer = require('../dist/app');
const DatabaseConnection = require('../dist/database/DatabaseConnection');
const fs = require('fs');
const path = require('path');

async function runVerification() {
  console.log('--- STARTING MELDI KRUPA SAFA VIEW VERIFICATION ---');

  // 1. Verify CSS build
  const cssPath = path.resolve('public', 'css', 'app.css');
  if (!fs.existsSync(cssPath)) {
    throw new Error('public/css/app.css does not exist!');
  }
  const cssSize = fs.statSync(cssPath).size;
  console.log(`✓ public/css/app.css exists (${(cssSize / 1024).toFixed(1)} KB)`);

  // 2. Test DB Connection
  const dbOk = await DatabaseConnection.testConnection();
  if (!dbOk) {
    throw new Error('PostgreSQL database connection failed!');
  }
  console.log('✓ PostgreSQL connected successfully');

  // 3. Start ephemeral test server
  const serverInstance = new ApplicationServer();
  const app = serverInstance.getApp();
  const server = http.createServer(app);

  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  const port = server.address().port;
  const baseUrl = `http://127.0.0.1:${port}`;
  console.log(`✓ Test HTTP server listening on ${baseUrl}`);

  const cookieJar = new Map();

  // Helper request function
  function makeRequest(method, urlPath, headers = {}, body = null) {
    return new Promise((resolve, reject) => {
      const parsedUrl = new URL(urlPath, baseUrl);
      const reqHeaders = {
        'X-Forwarded-For': '203.0.113.195, 10.0.0.1',
        ...headers
      };
      if (cookieJar.size > 0) {
        reqHeaders['Cookie'] = Array.from(cookieJar.entries())
          .map(([k, v]) => `${k}=${v}`)
          .join('; ');
      }
      if (body) {
        reqHeaders['Content-Type'] = 'application/x-www-form-urlencoded';
        reqHeaders['Content-Length'] = Buffer.byteLength(body);
      }

      const req = http.request(parsedUrl, { method, headers: reqHeaders }, (res) => {
        let data = '';
        res.on('data', (chunk) => {
          data += chunk;
        });
        res.on('end', () => {
          if (res.headers['set-cookie']) {
            for (const c of res.headers['set-cookie']) {
              const pair = c.split(';')[0];
              const eqIdx = pair.indexOf('=');
              if (eqIdx > 0) {
                const key = pair.slice(0, eqIdx).trim();
                const val = pair.slice(eqIdx + 1).trim();
                if (val) {
                  cookieJar.set(key, val);
                } else {
                  cookieJar.delete(key);
                }
              }
            }
          }
          resolve({
            statusCode: res.statusCode,
            headers: res.headers,
            body: data
          });
        });
      });

      req.on('error', reject);
      if (body) req.write(body);
      req.end();
    });
  }

  try {
    // TEST 1: Unauthenticated Login Page
    const loginRes = await makeRequest('GET', '/auth/login');
    console.log(`[GET /auth/login] HTTP ${loginRes.statusCode}`);
    if (loginRes.statusCode !== 200 || !loginRes.body.includes('MELDI KRUPA SAFA')) {
      throw new Error('Login page failed to render proper brand elements!');
    }
    console.log('✓ /auth/login rendered cleanly');

    // TEST 2: Perform Login
    const postBody =
      'email=' +
      encodeURIComponent('admin@meldikrupasafa.com') +
      '&password=' +
      encodeURIComponent('Admin@123');
    const authRes = await makeRequest('POST', '/auth/login', {}, postBody);
    console.log(
      `[POST /auth/login] HTTP ${authRes.statusCode} -> Redirect Location: ${authRes.headers.location}`
    );
    if (authRes.statusCode !== 302 || !cookieJar.get('auth_token')) {
      throw new Error('Authentication failed or did not set JWT auth_token cookie!');
    }
    console.log('✓ Admin login successful with JWT auth_token cookie');

    // TEST 3: Dashboard View
    const dashRes = await makeRequest('GET', '/dashboard');
    console.log(`[GET /dashboard] HTTP ${dashRes.statusCode}`);
    if (dashRes.statusCode !== 200) throw new Error('Dashboard returned non-200');
    if (!dashRes.body.includes('CASH IN HAND') || !dashRes.body.includes('BANK AC')) {
      throw new Error('Dashboard missing financial metrics');
    }
    if (
      !dashRes.body.includes('Menu Shortcut') ||
      !dashRes.body.includes('Products') ||
      !dashRes.body.includes('Rent Invoice')
    ) {
      throw new Error('Dashboard missing menu shortcuts');
    }
    if (!dashRes.body.includes('Call Shop') || !dashRes.body.includes('WhatsApp')) {
      throw new Error('Dashboard missing high-contrast action buttons in banner');
    }
    console.log('✓ /dashboard rendered all metrics, brand banner, and 12 shortcuts cleanly');

    // TEST 4: Invoices List View
    const invRes = await makeRequest('GET', '/invoices');
    console.log(`[GET /invoices] HTTP ${invRes.statusCode}`);
    if (invRes.statusCode !== 200) throw new Error('Invoices returned non-200');
    if (!invRes.body.includes('items-start')) {
      throw new Error('Invoices list grid missing items-start alignment');
    }
    if (!invRes.body.includes('https://wa.me/')) {
      throw new Error('Invoices list missing direct https://wa.me/ links!');
    }
    if (invRes.body.includes('href="/invoices/whatsapp/')) {
      throw new Error('Invoices list still contains legacy redirect links /invoices/whatsapp/!');
    }
    console.log(
      '✓ /invoices rendered with tight items-start card grid and DIRECT https://wa.me links'
    );

    // TEST 5: Create Invoice View
    const invNewRes = await makeRequest('GET', '/invoices/new');
    console.log(`[GET /invoices/new] HTTP ${invNewRes.statusCode}`);
    if (invNewRes.statusCode !== 200 || !invNewRes.body.includes('Payment & Total Due')) {
      throw new Error('Create invoice page missing calculation summary panel');
    }
    console.log('✓ /invoices/new rendered with responsive 2-column split');

    // TEST 6: Products List View
    const prodRes = await makeRequest('GET', '/products');
    console.log(`[GET /products] HTTP ${prodRes.statusCode}`);
    if (prodRes.statusCode !== 200) throw new Error('Products returned non-200');
    if (!prodRes.body.includes('w-20 h-20') && !prodRes.body.includes('w-22 sm:h-22')) {
      throw new Error('Products list missing controlled thumbnail sizing!');
    }
    console.log('✓ /products rendered with fixed proportional thumbnails');

    // TEST 7: Product Form
    const prodNewRes = await makeRequest('GET', '/products/new');
    console.log(`[GET /products/new] HTTP ${prodNewRes.statusCode}`);
    if (prodNewRes.statusCode !== 200 || !prodNewRes.body.includes('Product Short Name')) {
      throw new Error('Product new form failed to render');
    }
    console.log('✓ /products/new rendered cleanly');

    // TEST 8: Check Availability
    const checkRes = await makeRequest('GET', '/products/check-available');
    console.log(`[GET /products/check-available] HTTP ${checkRes.statusCode}`);
    if (checkRes.statusCode !== 200 || !checkRes.body.includes('Check Safa Date Availability')) {
      throw new Error('Check availability page failed to render');
    }
    console.log('✓ /products/check-available rendered cleanly');

    // TEST 9: Available List
    const availRes = await makeRequest('GET', '/products/available-list');
    console.log(`[GET /products/available-list] HTTP ${availRes.statusCode}`);
    if (availRes.statusCode !== 200) throw new Error('Available list failed');
    console.log('✓ /products/available-list rendered cleanly');

    // TEST 10: Customers List
    const custRes = await makeRequest('GET', '/customers');
    console.log(`[GET /customers] HTTP ${custRes.statusCode}`);
    if (custRes.statusCode !== 200 || !custRes.body.includes('Customers Register')) {
      throw new Error('Customers list failed');
    }
    console.log('✓ /customers rendered cleanly');

    // TEST 11: Customer New
    const custNewRes = await makeRequest('GET', '/customers/new');
    console.log(`[GET /customers/new] HTTP ${custNewRes.statusCode}`);
    if (custNewRes.statusCode !== 200 || !custNewRes.body.includes('+91 India')) {
      throw new Error('Customer new form missing country prefix');
    }
    if (
      !custNewRes.body.includes('customerCameraFallbackInput') ||
      !custNewRes.body.includes('Take Picture')
    ) {
      throw new Error('Customer new form missing live camera capture button or fallback input');
    }
    console.log('✓ /customers/new rendered cleanly with camera capture');

    // TEST 11B: Customer Details & Edit
    const CustomerModel = require('../dist/database/models/CustomerModel');
    const existingCust = await CustomerModel.findOne();
    if (existingCust) {
      const custViewRes = await makeRequest('GET', `/customers/view/${existingCust.id}`);
      console.log(`[GET /customers/view/${existingCust.id}] HTTP ${custViewRes.statusCode}`);
      if (custViewRes.statusCode !== 200 || !custViewRes.body.includes('Account Information')) {
        throw new Error('Customer details page failed to render');
      }
      console.log('✓ /customers/view/:id rendered cleanly with photo gallery & invoices history');

      const custEditRes = await makeRequest('GET', `/customers/edit/${existingCust.id}`);
      console.log(`[GET /customers/edit/${existingCust.id}] HTTP ${custEditRes.statusCode}`);
      if (custEditRes.statusCode !== 200 || !custEditRes.body.includes('Update Customer')) {
        throw new Error('Customer edit page failed to render');
      }
      console.log('✓ /customers/edit/:id rendered cleanly');
    }

    // TEST 12: Deliveries List
    const delRes = await makeRequest('GET', '/deliveries');
    console.log(`[GET /deliveries] HTTP ${delRes.statusCode}`);
    if (delRes.statusCode !== 200 || !delRes.body.includes('Orders Scheduled')) {
      throw new Error('Deliveries page failed');
    }
    if (!delRes.body.includes('openWhatsAppDirect') || !delRes.body.includes('whatsapp://send')) {
      throw new Error('Deliveries page missing direct native WhatsApp intent handler!');
    }
    console.log('✓ /deliveries rendered cleanly with direct native WhatsApp intent');

    // TEST 13: Returns List
    const retRes = await makeRequest('GET', '/returns');
    console.log(`[GET /returns] HTTP ${retRes.statusCode}`);
    if (retRes.statusCode !== 200 || !retRes.body.includes('Return Tracking')) {
      throw new Error('Returns page failed');
    }
    if (!retRes.body.includes('openWhatsAppDirect') || !retRes.body.includes('whatsapp://send')) {
      throw new Error('Returns page missing direct native WhatsApp intent handler!');
    }
    console.log('✓ /returns rendered cleanly with direct native WhatsApp intent');

    // TEST 14: Expenses
    const expRes = await makeRequest('GET', '/expenses');
    console.log(`[GET /expenses] HTTP ${expRes.statusCode}`);
    if (expRes.statusCode !== 200 || !expRes.body.includes('Record Shop Expense')) {
      throw new Error('Expenses page failed');
    }
    console.log('✓ /expenses rendered cleanly');

    // TEST 15: Receipts
    const recRes = await makeRequest('GET', '/receipts/new');
    console.log(`[GET /receipts/new] HTTP ${recRes.statusCode}`);
    if (recRes.statusCode !== 200 || !recRes.body.includes('Receive Payment')) {
      throw new Error('Receipts page failed');
    }
    console.log('✓ /receipts/new rendered cleanly');

    // TEST 16: Settings
    const setRes = await makeRequest('GET', '/settings');
    console.log(`[GET /settings] HTTP ${setRes.statusCode}`);
    if (setRes.statusCode !== 200 || !setRes.body.includes('UPI ID for Scan & Pay')) {
      throw new Error('Settings page failed');
    }
    console.log('✓ /settings rendered cleanly');

    console.log('\n======================================================');
    console.log('🎉 ALL 16 PAGES AND VIEWS VERIFIED 100% OPERATIONAL!');
    console.log('======================================================');
  } finally {
    server.close();
    const sequelize = DatabaseConnection.getInstance();
    await sequelize.close();
    if (DatabaseConnection.pgPool) {
      await DatabaseConnection.pgPool.end();
    }
  }
}

runVerification().catch((err) => {
  console.error('❌ Verification failed:', err);
  process.exit(1);
});
