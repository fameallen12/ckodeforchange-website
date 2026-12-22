import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Old static-site URLs keep working after the move to Next.js
  async redirects() {
    return [
      { source: "/index.html", destination: "/", permanent: true },
      { source: "/about.html", destination: "/about", permanent: true },
      { source: "/programs.html", destination: "/courses", permanent: true },
      { source: "/services.html", destination: "/courses", permanent: true },
      { source: "/services", destination: "/courses", permanent: true },
      // The Programs page was merged into Courses (filter by program there)
      { source: "/programs", destination: "/courses", permanent: true },
      { source: "/faq.html", destination: "/faq", permanent: true },
      { source: "/contacts.html", destination: "/contact", permanent: true },
      { source: "/contacts", destination: "/contact", permanent: true },
      { source: "/signup.html", destination: "/courses", permanent: true },
      { source: "/login.html", destination: "/courses", permanent: true },
      { source: "/forgotten-password.html", destination: "/courses", permanent: true },
      // General registration was replaced by applying for a specific course
      { source: "/register", destination: "/courses", permanent: false },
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
