/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  // There are lockfiles above this folder too; pin the tracing root to the app.
  outputFileTracingRoot: __dirname,
};

module.exports = nextConfig;
