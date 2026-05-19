import { Sidebar } from "@/components/sidebar";
import { SurfaceShell } from "@/components/surface-shell";

export default function Page() {
  return (
    <div className="flex">
      <Sidebar />
      <SurfaceShell capabilityKey="sanction" defaultSubject="0xf00d..." />
    </div>
  );
}
