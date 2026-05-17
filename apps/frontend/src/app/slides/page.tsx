import { AppShell } from "@/components/app-shell";
import { SlideViewer } from "@/components/slide-viewer";

export default function SlidesPage() {
  return (
    <AppShell>
      <div className="mb-6 flex flex-col justify-between gap-3 md:flex-row md:items-end">
        <div>
          <h1 className="text-3xl font-semibold tracking-normal">Digital slide viewer</h1>
          <p className="mt-2 text-muted-foreground">Pan, zoom, and inspect high-resolution microscopy slides.</p>
        </div>
      </div>
      <SlideViewer />
    </AppShell>
  );
}
