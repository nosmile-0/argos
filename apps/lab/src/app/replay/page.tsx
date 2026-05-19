import { Sidebar } from "@/components/sidebar";
import { SurfaceShell } from "@/components/surface-shell";

export default function Page() {
  return (
    <div className="flex">
      <Sidebar />
      <SurfaceShell capabilityKey="replay" defaultSubject="0xd5f0..." />
    </div>
  );
}
