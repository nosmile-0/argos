import { Sidebar } from "@/components/sidebar";
import { SurfaceShell } from "@/components/surface-shell";
import { SURFACES } from "@/lib/surfaces";

export default function Page() {
  const meta = SURFACES[0];
  return (
    <div className="flex">
      <Sidebar />
      <SurfaceShell meta={meta} defaultSubject="0xd5f0..." />
    </div>
  );
}
