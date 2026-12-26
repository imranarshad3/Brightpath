export function siteOrigin() {
  const productionHost = process.env.VERCEL_PROJECT_PRODUCTION_URL?.trim();
  const configured = process.env.NEXT_PUBLIC_APP_URL?.trim()
    || (productionHost ? `https://${productionHost}` : 'http://localhost:3000');
  return new URL(configured).origin;
}
