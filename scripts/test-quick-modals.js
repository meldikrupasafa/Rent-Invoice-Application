const http = require('http');
const ApplicationServer = require('../dist/app');
const DatabaseConnection = require('../dist/database/DatabaseConnection');

async function testQuickModals() {
  console.log('--- TESTING QUICK ADD MODALS & POPUP WINDOW IMPROVEMENTS ---');

  const serverInstance = new ApplicationServer();
  const app = serverInstance.getApp();
  const server = http.createServer(app);

  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  const port = server.address().port;
  console.log(`✓ Test server running on port ${port}`);

  function makeRequest(method, path, cookie, data = null, isJson = false) {
    return new Promise((resolve, reject) => {
      const headers = {};
      if (cookie) headers['Cookie'] = cookie;
      if (isJson) {
        headers['Content-Type'] = 'application/json';
        headers['Accept'] = 'application/json';
        headers['X-Requested-With'] = 'XMLHttpRequest';
      } else if (data) {
        headers['Content-Type'] = 'application/x-www-form-urlencoded';
      }
      if (data) headers['Content-Length'] = Buffer.byteLength(data);

      const req = http.request(
        {
          hostname: '127.0.0.1',
          port: port,
          method: method,
          path: path,
          headers: headers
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

  try {
    // 1. Log in
    const loginData = 'email=admin%40meldikrupasafa.com&password=Admin%40123&remember=on';
    const loginRes = await makeRequest('POST', '/auth/login', null, loginData);
    const sessionCookie = (loginRes.headers['set-cookie'] || [])
      .map((c) => c.split(';')[0])
      .join('; ');
    console.log('✓ Admin authenticated');

    // 2. Check /invoices/new contains quickCustomerModal & quickProductModal
    const invNewRes = await makeRequest('GET', '/invoices/new', sessionCookie);
    if (!invNewRes.body.includes('id="quickCustomerModal"')) {
      throw new Error('/invoices/new missing quickCustomerModal!');
    }
    if (!invNewRes.body.includes('id="quickProductModal"')) {
      throw new Error('/invoices/new missing quickProductModal!');
    }
    if (invNewRes.body.includes('href="/customers/new" target="_blank"')) {
      throw new Error('/invoices/new still contains target="_blank" on Add Customer button!');
    }
    if (!invNewRes.body.includes('openQuickCustomerModal()')) {
      throw new Error('/invoices/new missing openQuickCustomerModal() call!');
    }
    if (!invNewRes.body.includes('openQuickProductModal()')) {
      throw new Error('/invoices/new missing openQuickProductModal() call!');
    }
    console.log(
      '✓ /invoices/new has Quick Add Customer and Quick Add Product modals without popup windows!'
    );

    // 3. Test AJAX Customer Creation
    const testCustPhone = '98' + Math.floor(10000000 + Math.random() * 90000000);
    const custPayload = JSON.stringify({
      fullName: 'Quick Test Customer',
      mobilePrimary: testCustPhone,
      whatsappNo: testCustPhone,
      billingAddress: 'Botad Town'
    });
    const custRes = await makeRequest('POST', '/customers/new', sessionCookie, custPayload, true);
    console.log(`[POST /customers/new AJAX] HTTP ${custRes.statusCode}`);
    if (custRes.statusCode !== 201) {
      throw new Error(`Failed to create customer via AJAX: ${custRes.body}`);
    }
    const custJson = JSON.parse(custRes.body);
    if (!custJson.success || !custJson.data.id) {
      throw new Error('Customer response missing valid data payload!');
    }
    console.log(`✓ AJAX Customer created: ${custJson.data.fullName} (ID: ${custJson.data.id})`);

    // 4. Test AJAX Product Creation
    const testProdCode = 'MODAL-' + Math.floor(1000 + Math.random() * 9000);
    const prodPayload = JSON.stringify({
      shortCode: testProdCode,
      title: testProdCode,
      rentPrice: 650,
      totalStock: 5,
      unit: 'PCS'
    });
    const prodRes = await makeRequest('POST', '/products/new', sessionCookie, prodPayload, true);
    console.log(`[POST /products/new AJAX] HTTP ${prodRes.statusCode}`);
    if (prodRes.statusCode !== 201) {
      throw new Error(`Failed to create product via AJAX: ${prodRes.body}`);
    }
    const prodJson = JSON.parse(prodRes.body);
    if (!prodJson.success || (!prodJson.data.product && !prodJson.data.id)) {
      throw new Error('Product response missing valid data payload!');
    }
    const createdProd = prodJson.data.product || prodJson.data;
    console.log(`✓ AJAX Product created: ${createdProd.shortCode} (ID: ${createdProd.id})`);

    // 5. Check /receipts/new contains quickCustomerModal
    const recNewRes = await makeRequest('GET', '/receipts/new', sessionCookie);
    if (!recNewRes.body.includes('id="quickCustomerModal"')) {
      throw new Error('/receipts/new missing quickCustomerModal!');
    }
    if (!recNewRes.body.includes('openQuickCustomerModal()')) {
      throw new Error('/receipts/new missing openQuickCustomerModal() call!');
    }
    console.log('✓ /receipts/new has Quick Add Customer modal integrated!');

    // 6. Cleanup test records
    const pool = DatabaseConnection.getPgPool();
    await pool.query('DELETE FROM "Customers" WHERE id = $1', [custJson.data.id]);
    await pool.query('DELETE FROM "Products" WHERE id = $1', [createdProd.id]);

    console.log('\n=============================================================');
    console.log('🎉 ALL QUICK MODALS & POPUP REPLACEMENTS VERIFIED WORKING 100%!');
    console.log('=============================================================');
  } finally {
    server.close();
    const sequelize = DatabaseConnection.getInstance();
    await sequelize.close();
    if (DatabaseConnection.pgPool) {
      await DatabaseConnection.pgPool.end();
    }
  }
}

testQuickModals().catch((err) => {
  console.error('❌ Test failed:', err);
  process.exit(1);
});
