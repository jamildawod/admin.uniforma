/** @type {import('next').NextConfig} */
const nextConfig = {
  images: {
    unoptimized: true,
    remotePatterns: [
      {
        protocol: "https",
        hostname: "api.uniforma.livosys.se",
        pathname: "/uploads/**",
      },
      {
        protocol: "https",
        hostname: "api.uniforma.livosys.se",
        pathname: "/media/**",
      },
      {
        protocol: "https",
        hostname: "image-pim.cottongroup.org",
        pathname: "/**",
      },
      {
        protocol: "http",
        hostname: "image-pim.cottongroup.org",
        pathname: "/**",
      },
    ],
  },
};

module.exports = nextConfig;
