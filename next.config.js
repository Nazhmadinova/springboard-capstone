/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  // Stop Next.js from generating an AGENTS.md file
  agentRules: false,
  experimental: { agentUpgrade: false },
};

export default nextConfig;
