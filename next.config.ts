import type {NextConfig} from 'next';

const nextConfig: NextConfig = {
  /* config options here */
  typescript: {
    ignoreBuildErrors: true,
  },
  eslint: {
    ignoreDuringBuilds: true,
  },
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'placehold.co',
        port: '',
        pathname: '/**',
      },
      {
        protocol: 'https',
        hostname: 'res.cloudinary.com',
        port: '',
        pathname: '/**',
      },
      {
        protocol: 'https',
        hostname: 'gtiweb.site',
        port: '',
        pathname: '/**',
      },
      {
        protocol: 'https',
        hostname: 'bataglinimoveis.com.br',
        port: '',
        pathname: '/**',
      }
    ],
  },
};

export default nextConfig;
