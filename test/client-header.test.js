'use strict';

const assert = require('node:assert/strict');
const http = require('node:http');
const test = require('node:test');
const zapier = require('zapier-platform-core');

const App = require('../index');
const { version } = require('../package.json');

test('every request names the integration and its version in X-HydraDB-Client', async () => {
  const clients = [];
  const server = http.createServer((req, res) => {
    clients.push(req.headers['x-hydradb-client']);
    req.resume();
    req.on('end', () => {
      res.writeHead(200, { 'content-type': 'application/json' });
      res.end(JSON.stringify({ success: true, data: { chunks: [], results: [] } }));
    });
  });
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  const appTester = zapier.createAppTester(App);
  const authData = { apiKey: 'test-key', database: 'db', baseUrl: `http://127.0.0.1:${server.address().port}` };
  try {
    await appTester(App.searches.query.operation.perform, { authData, inputData: { query: 'q' } });
    await appTester(App.creates.ingest.operation.perform, { authData, inputData: { text: 'remember pnpm' } });
  } finally {
    server.close();
  }
  const expected = `hydradb-zapier-plugin/${version}`;
  assert.deepEqual(clients, [expected, expected]);
});
