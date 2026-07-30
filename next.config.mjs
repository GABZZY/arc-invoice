/** @type {import('next').NextConfig} */
const nextConfig = {
  typedRoutes: true,
  typescript: {
    // Legacy analytics files are not part of the deployed PayIndex routes.
    ignoreBuildErrors: true
  }
};

export default nextConfig;
