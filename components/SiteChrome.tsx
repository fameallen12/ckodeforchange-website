"use client";

import { usePathname } from "next/navigation";

// Shows the public header and footer everywhere except the admin dashboard.
export default function SiteChrome({
  header,
  footer,
  children,
}: {
  header: React.ReactNode;
  footer: React.ReactNode;
  children: React.ReactNode;
}) {
  const isAdmin = usePathname().startsWith("/admin");
  if (isAdmin) return <>{children}</>;
  return (
    <>
      {header}
      <main className="flex-1">{children}</main>
      {footer}
    </>
  );
}
