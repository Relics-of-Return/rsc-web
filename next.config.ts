import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  allowedDevOrigins: ['127.0.0.1', 'localhost'],

  async redirects() {
    return [
      {
        source: '/concept/hiscores',
        destination: '/hiscores',
        permanent: true,
      },
    ]
  },

  async rewrites() {
    const wiki = process.env.RSC_WIKI_URL ?? 'http://127.0.0.1:3010'

    return [
      { source: '/wiki', destination: `${wiki}/wiki` },
      { source: '/wiki/:path*', destination: `${wiki}/wiki/:path*` },
    ]
  },

  async headers() {
    return [
      {
        source: '/(.*)',
        headers: [
          {
            key: 'X-Frame-Options',
            value: 'DENY',
          },
          {
            key: 'X-Content-Type-Options',
            value: 'nosniff',
          },
          {
            key: 'Referrer-Policy',
            value: 'strict-origin-when-cross-origin',
          },
          {
            key: 'Permissions-Policy',
            value: 'camera=(), microphone=(), geolocation=()',
          },
        ],
      },
      // Allow public, read-only access to the hiscores, tradepost, news, and avatar sprites for the game client's side panels
      ...[
        '/api/hiscores',
        '/api/hiscores/:path*',
        '/api/tradepost',
        '/api/tradepost/:path*',
        '/api/news',
        '/res/avatar/:path*',
      ].map((source) => ({
        source,
        headers: [{ key: 'Access-Control-Allow-Origin', value: '*' }],
      })),
      {
        source: '/llms.txt',
        headers: [
          { key: 'Content-Type', value: 'text/markdown; charset=utf-8' },
          { key: 'Cache-Control', value: 'public, max-age=3600, s-maxage=86400' },
          { key: 'Access-Control-Allow-Origin', value: '*' },
        ],
      },
      {
        source: '/llms-full.txt',
        headers: [
          { key: 'Content-Type', value: 'text/markdown; charset=utf-8' },
          { key: 'Cache-Control', value: 'public, max-age=3600, s-maxage=86400' },
          { key: 'Access-Control-Allow-Origin', value: '*' },
        ],
      },
    ];
  },
};

export default nextConfig;
