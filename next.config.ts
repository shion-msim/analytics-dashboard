import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Keep gRPC-based Google clients on Node's native require (avoids bundled auth errors).
  serverExternalPackages: ['@google-analytics/data', 'google-gax'],
};

export default nextConfig;
