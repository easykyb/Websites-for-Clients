import type { NextConfig } from "next";

const remotePatterns: NonNullable<NextConfig["images"]>["remotePatterns"] = [
  { protocol: "https", hostname: "images.unsplash.com" },
  // Vercel Blob public stores
  { protocol: "https", hostname: "*.public.blob.vercel-storage.com" },
];

// Allow images served from the S3 / R2 public bucket URL
if (process.env.S3_PUBLIC_URL) {
  const { protocol, hostname } = new URL(process.env.S3_PUBLIC_URL);
  remotePatterns.push({ protocol: protocol.replace(":", "") as "https" | "http", hostname });
}

const nextConfig: NextConfig = {
  images: { remotePatterns, formats: ["image/avif", "image/webp"] },
};

export default nextConfig;
