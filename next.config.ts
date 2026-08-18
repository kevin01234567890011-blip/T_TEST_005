import type { NextConfig } from 'next'

const nextConfig: NextConfig = {
  images: {
    remotePatterns: [{ protocol: 'http' }, { protocol: 'https' }],
  },
}

export default nextConfig
