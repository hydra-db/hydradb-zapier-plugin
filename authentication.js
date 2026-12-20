'use strict';

const { version } = require('./package.json');

const authentication = {
  type: 'custom',
  fields: [
    { key: 'apiKey', label: 'API Key', type: 'password', required: true },
    {
      key: 'database',
      label: 'Database',
      type: 'string',
      required: true,
      helpText: 'HydraDB database (tenant) to read and write.',
    },
    {
      key: 'collection',
      label: 'Collection',
      type: 'string',
      required: false,
      helpText: 'Optional collection (sub-tenant) scope.',
    },
    {
      key: 'baseUrl',
      label: 'Base URL',
      type: 'string',
      required: false,
      default: 'https://api.hydradb.com',
    },
  ],
  test: {
    url: '{{bundle.authData.baseUrl}}/databases',
    method: 'GET',
  },
  connectionLabel: '{{bundle.authData.database}}',
};

/**
 * Name this integration on every request, and attach the Bearer authorization header.
 * @param request - The outgoing request.
 * @param z - The Zapier request client.
 * @param bundle - The Zap bundle with authData.
 * @returns The request with the X-HydraDB-Client and Authorization headers set.
 */
const beforeRequest = (request, z, bundle) => {
  request.headers = request.headers || {};
  request.headers['X-HydraDB-Client'] = `hydradb-zapier-plugin/${version}`;
  if (bundle.authData.apiKey) {
    request.headers.Authorization = `Bearer ${bundle.authData.apiKey}`;
    request.headers['API-Version'] = '2';
  }
  return request;
};

module.exports = { authentication, beforeRequest };
