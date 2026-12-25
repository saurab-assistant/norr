"use client";
import { usePathname } from "next/navigation";
import { MotionLayer, PageCurtain } from "../../components/ui";
export default function Template({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  return (
    <>
      <PageCurtain key={`curtain-${pathname}`} pathname={pathname} />
      <div key={pathname} className="page-enter">{children}</div>
      <MotionLayer pathname={pathname} />
    </>
  );
}
