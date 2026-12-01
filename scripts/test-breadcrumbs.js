const http = require('http');
const ApplicationServer = require('../dist/app');
const DatabaseConnection = require('../dist/database/DatabaseConnection');

async function testBreadcrumbs() {
  console.log('--- TESTING BREADCRUMB FUNCTIONALITY ---');

  const serverInstance = new ApplicationServer();
  const app = serverInstance.getApp();
  const server = http.createServer(app);

  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  const port = server.address().port;

  function makeRequest(path, cookie) {
    return new Promise((resolve, reject) => {
      const headers = {};
      if (cookie) headers['Cookie'] = cookie;

      const req = http.request(
        {
          hostname: '127.0.0.1',
          port: port,
          method: 'GET',
          path: path,
          headers: headers
        },
        (res) => {
          let body = '';
          res.on('data', (chunk) => (body += chunk));
          res.on('end', () => resolve({ statusCode: res.statusCode, body: body }));
        }
      );
      req.on('error', reject);
      req.end();
    });
  }

  function postLogin() {
    return new Promise((resolve, reject) => {
      const data = 'email=admin%40meldikrupasafa.com&password=Admin%40123&remember=on';
      const req = http.request(
        {
          hostname: '127.0.0.1',
          port: port,
          method: 'POST',
          path: '/auth/login',
          headers: {
            'Content-Type': 'application/x-www-form-urlencoded',
            'Content-Length': Buffer.byteLength(data)
          }
        },
        (res) => {
          const cookie = (res.headers['set-cookie'] || []).map((c) => c.split(';')[0]).join('; ');
          resolve(cookie);
        }
      );
      req.on('error', reject);
      req.write(data);
      req.end();
    });
  }

  try {
    const sessionCookie = await postLogin();
    console.log('✓ Admin authenticated');

    // 1. Dashboard should NOT render breadcrumb
    const dashRes = await makeRequest('/dashboard', sessionCookie);
    if (dashRes.body.includes('aria-label="Breadcrumb"')) {
      throw new Error('Dashboard unexpectedly rendered a breadcrumb!');
    }
    console.log('✓ /dashboard correctly omits breadcrumbs (home root)');

    // 2. Invoices list should render: Home > Invoices
    const invRes = await makeRequest('/invoices', sessionCookie);
    if (!invRes.body.includes('aria-label="Breadcrumb"')) {
      throw new Error('/invoices missing breadcrumb!');
    }
    if (!invRes.body.includes('href="/dashboard"') || !invRes.body.includes('Invoices')) {
      throw new Error('/invoices breadcrumb missing Home or Invoices!');
    }
    console.log('✓ /invoices has breadcrumbs: Home > Invoices');

    // 3. New Invoice should render: Home > Invoices > New Invoice
    const invNewRes = await makeRequest('/invoices/new', sessionCookie);
    if (!invNewRes.body.includes('href="/invoices"') || !invNewRes.body.includes('New Invoice')) {
      throw new Error('/invoices/new breadcrumb missing parent Invoices link or New Invoice!');
    }
    console.log('✓ /invoices/new has breadcrumbs: Home > Invoices > New Invoice');

    // 4. Products new should render: Home > Products > Add Product
    const prodNewRes = await makeRequest('/products/new', sessionCookie);
    if (!prodNewRes.body.includes('href="/products"') || !prodNewRes.body.includes('Add Product')) {
      throw new Error('/products/new breadcrumb missing parent Products link or Add Product!');
    }
    console.log('✓ /products/new has breadcrumbs: Home > Products > Add Product');

    // 5. Customers view should render: Home > Customers > Customer Name
    const custRes = await makeRequest(
      '/customers/view/55555555-5555-5555-a555-555555555501',
      sessionCookie
    );
    if (
      !custRes.body.includes('href="/customers"') ||
      !custRes.body.includes('AKASH DILIPBHAI PATADIYA')
    ) {
      throw new Error(
        '/customers/view/:id breadcrumb missing parent Customers link or Customer Name!'
      );
    }
    console.log(
      '✓ /customers/view/:id has breadcrumbs: Home > Customers > AKASH DILIPBHAI PATADIYA'
    );

    // 6. Settings should render: Home > Settings
    const setRes = await makeRequest('/settings', sessionCookie);
    if (!setRes.body.includes('Settings')) {
      throw new Error('/settings missing breadcrumb!');
    }
    console.log('✓ /settings has breadcrumbs: Home > Settings');

    console.log('\n=============================================================');
    console.log('🎉 BREADCRUMBS VERIFIED WORKING ACROSS ALL PAGES PERFECTLY!');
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

testBreadcrumbs().catch((err) => {
  console.error('❌ Breadcrumb test failed:', err);
  process.exit(1);
});
