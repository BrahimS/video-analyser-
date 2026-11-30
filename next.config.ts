import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  compiler: {
    styledComponents: true,
  },
  serverExternalPackages: ["ffmpeg-static", "@huggingface/transformers"],
};

export default nextConfig;
