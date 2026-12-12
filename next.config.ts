import type { NextConfig } from "next";

// En GitHub Pages la app vive bajo /<repo>; el workflow define PAGES_BASE_PATH.
// En local queda vacío, así `npm run dev` sigue sirviendo en la raíz.
const basePath = process.env.PAGES_BASE_PATH ?? "";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  output: "export",
  basePath,
  env: { NEXT_PUBLIC_BASE_PATH: basePath },
  images: { unoptimized: true },
  trailingSlash: true,
};

export default nextConfig;
