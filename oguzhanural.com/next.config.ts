import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Keep tracing scoped to this app when unrelated ancestor lockfiles exist.
  outputFileTracingRoot: import.meta.dirname,
};

export default nextConfig;
