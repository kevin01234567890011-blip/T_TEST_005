import type { NextConfig } from 'next'

const nextConfig: NextConfig = {
  images: {
    // Product image URLs come directly from the Supabase products table.
    // Disable Next.js image optimization so arbitrary Supabase-hosted URLs
    // do not require fragile remotePatterns host configuration.
    unoptimized: true,
  },
}

export default nextConfig
