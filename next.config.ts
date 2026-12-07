import type { NextConfig } from "next";

// Images uploaded from the admin console live in Supabase storage; allow next/image to serve them.
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseHost = supabaseUrl ? new URL(supabaseUrl) : null;

// next/image refuses local addresses by default; allow them only when Supabase itself runs locally (supabase start).
const supabaseIsLocal = supabaseHost ? ["localhost", "127.0.0.1"].includes(supabaseHost.hostname) : false;

const nextConfig: NextConfig = {
  images: {
    // Screenshots are mostly small text, which the default quality (75) smears; project images ask for 90.
    qualities: [75, 90],
    dangerouslyAllowLocalIP: supabaseIsLocal,
    remotePatterns: supabaseHost
      ? [
          {
            protocol: supabaseHost.protocol === "http:" ? "http" : "https",
            hostname: supabaseHost.hostname,
            port: supabaseHost.port,
            pathname: "/storage/v1/object/public/**",
          },
        ]
      : [],
  },
};

export default nextConfig;
