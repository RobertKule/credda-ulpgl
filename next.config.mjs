// next.config.mjs
import createNextIntlPlugin from 'next-intl/plugin';

const withNextIntl = createNextIntlPlugin();

/** @type {import('next').NextConfig} */
const nextConfig = {
  images: {
    remotePatterns: [
      { protocol: 'https', hostname: 'cdn.dribbble.com', pathname: '/**' },
      { protocol: 'https', hostname: 'developer.mozilla.org', pathname: '/**' },
      { protocol: 'https', hostname: '**.buysellads.net', pathname: '/**' },
      { protocol: 'https', hostname: 'images.unsplash.com', pathname: '/**' },
      { protocol: 'https', hostname: '**.cloudinary.com', pathname: '/**' },
      { protocol: 'https', hostname: '**.supabase.co', pathname: '/**' },
      { protocol: 'https', hostname: '**.example.com', pathname: '/**' },
      { protocol: 'https', hostname: 'localhost', pathname: '/**' },
      { protocol: 'https', hostname: '**.mdn.mozilla.org', pathname: '/**' },
      { protocol: 'https', hostname: '**.mozilla.org', pathname: '/**' },
      { protocol: 'https', hostname: '**.org', pathname: '/**' },
      { protocol: 'https', hostname: '**.net', pathname: '/**' },
      { protocol: 'https', hostname: 'www.google.com', pathname: '/**' },
      { protocol: 'https', hostname: 'img.youtube.com', pathname: '/**' },
    ],
    dangerouslyAllowSVG: true,
    contentDispositionType: 'attachment',
    contentSecurityPolicy: "default-src 'self'; script-src 'none'; sandbox;",
    formats: ['image/avif', 'image/webp'],
    deviceSizes: [640, 750, 828, 1080, 1200, 1920, 2048, 3840],
    minimumCacheTTL: 3600, // Augmenté à 1h pour éviter les re-fetch incessants
  },

  webpack: (config) => {
    config.resolve.alias.canvas = false;
    return config;
  },

  // Le guide et ses captures sont lus sur le disque au moment de la demande.
  outputFileTracingIncludes: { '/**': ['./docs/**/*'] },

  compress: true,
  poweredByHeader: false,
  reactStrictMode: true,

  async headers() {
    return [
      {
        source: '/:path*',
        headers: [
          { key: 'X-DNS-Prefetch-Control', value: 'on' },
          { key: 'Strict-Transport-Security', value: 'max-age=63072000; includeSubDomains; preload' },
          { key: 'X-Frame-Options', value: 'SAMEORIGIN' },
          { key: 'X-Content-Type-Options', value: 'nosniff' },
          { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
          { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=()' },
          { key: 'Content-Security-Policy', value: "base-uri 'self'; object-src 'none'; frame-ancestors 'self'; form-action 'self'" }
        ]
      }
    ];
  },

  experimental: {
    // Delai max pour recuperer l'image source avant optimisation (defaut : 7 s).
    // Evite les 504 sur les grosses images hebergees sur Supabase.
    imgOptTimeoutInSeconds: 30,
    optimizePackageImports: ['lucide-react', 'date-fns', 'framer-motion'],
    serverActions: {
      bodySizeLimit: '5mb',
    },
  },
};

export default withNextIntl(nextConfig);