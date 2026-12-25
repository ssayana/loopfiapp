import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  transpilePackages: [
    '@loopfi/shared-types',
    '@loopfi/sdui-schema',
    '@loopfi/payments',
    '@loopfi/esign'
  ]
};

export default nextConfig;
