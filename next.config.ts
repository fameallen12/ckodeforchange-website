import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Old static-site URLs keep working after the move to Next.js
  async redirects() {
    return [
      { source: "/index.html", destination: "/", permanent: true },
      { source: "/about.html", destination: "/about", permanent: true },
      { source: "/programs.html", destination: "/programs", permanent: true },
      { source: "/services.html", destination: "/programs", permanent: true },
      { source: "/services", destination: "/programs", permanent: true },
      { source: "/faq.html", destination: "/faq", permanent: true },
      { source: "/contacts.html", destination: "/contact", permanent: true },
      { source: "/contacts", destination: "/contact", permanent: true },
      { source: "/signup.html", destination: "/register", permanent: true },
      { source: "/login.html", destination: "/register", permanent: true },
      { source: "/forgotten-password.html", destination: "/register", permanent: true },
    ];
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
