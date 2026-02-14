import type { NextConfig } from "next";
import createNextIntlPlugin from 'next-intl/plugin';

const nextConfig: NextConfig = {
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "www.rdoequipment.com.au",
      },
    ],
  },
  /* config options here */
};


const withNextIntl = createNextIntlPlugin();
export default withNextIntl(nextConfig);
//export default nextConfig;
