import type { NextConfig } from "next";
import dns from "node:dns";

dns.setDefaultResultOrder("ipv4first");

const nextConfig: NextConfig = {
  serverExternalPackages: ["libsql", "@libsql/client", "@prisma/adapter-libsql"],
};

export default nextConfig;
