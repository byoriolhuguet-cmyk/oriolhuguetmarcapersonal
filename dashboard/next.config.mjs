/** @type {import('next').NextConfig} */
const nextConfig = {
  basePath: '/dashboard',
  reactStrictMode: true,
  poweredByHeader: false,
  async headers() {
    return [{
      source: '/:path*',
      headers: [
        { key: 'X-Robots-Tag', value: 'noindex, nofollow, noarchive' },
        { key: 'X-Frame-Options', value: 'SAMEORIGIN' },
        { key: 'Referrer-Policy', value: 'same-origin' },
        { key: 'X-Content-Type-Options', value: 'nosniff' },
        { key: 'Cache-Control', value: 'private, no-store' },
        { key: 'Service-Worker-Allowed', value: '/dashboard/' },
      ],
    }];
  },
};
export default nextConfig;
