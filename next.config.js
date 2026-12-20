const path = require('node:path');
const webpack = require('webpack');

const isE2E = process.env.E2E_TEST_MODE === '1';

/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  // There are lockfiles above this folder too; pin the tracing root to the app.
  outputFileTracingRoot: __dirname,
  webpack(config) {
    if (!isE2E) return config;

    const supportDir = path.resolve(__dirname, 'tests/e2e/support');
    config.plugins.push(
      new webpack.NormalModuleReplacementPlugin(/^@clerk\/nextjs$/, (resource) => {
        resource.request = path.join(supportDir, 'clerkClient.js');
      }),
      new webpack.NormalModuleReplacementPlugin(/^@clerk\/nextjs\/server$/, (resource) => {
        const issuer = String(resource.contextInfo?.issuer || '');
        const isMiddleware = issuer.endsWith(`${path.sep}middleware.js`) || issuer === 'middleware.js';
        resource.request = path.join(
          supportDir,
          isMiddleware ? 'clerkMiddleware.js' : 'clerkServer.js'
        );
      }),
      new webpack.NormalModuleReplacementPlugin(/supabase[\\/]admin(?:\.js)?$/, (resource) => {
        if (String(resource.request || '').includes('tests/e2e/support')) return;
        resource.request = path.join(supportDir, 'supabaseAdmin.js');
      })
    );

    return config;
  },
};

module.exports = nextConfig;
