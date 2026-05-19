import { Sidebar } from "@/components/sidebar";
import { SurfaceShell } from "@/components/surface-shell";

export default function Page() {
  return (
    <div className="flex">
      <Sidebar />
      <SurfaceShell capabilityKey="profile" defaultSubject="0xae2f..." />
    </div>
  );
}
