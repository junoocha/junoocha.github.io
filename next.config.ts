import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Dev only: lets a phone on the same Wi-Fi load `next dev` via this PC's
  // network address. Update it if your PC's local IP changes.
  allowedDevOrigins: ["10.0.0.184"],
  // Don't generate AGENTS.md (notes for AI coding tools) on `next dev`.
  agentRules: false,
};

export default nextConfig;
