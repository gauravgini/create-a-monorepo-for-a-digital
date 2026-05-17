import { FilePlus2, HelpCircle, ImagePlus, Video } from "lucide-react";
import { AppShell } from "@/components/app-shell";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

const actions = [
  { label: "Upload slide metadata", detail: "Create OpenSeadragon tile source records.", icon: ImagePlus },
  { label: "Create MCQs", detail: "Build reusable question bank items.", icon: HelpCircle },
  { label: "Add video lessons", detail: "Attach teaching videos to courses.", icon: Video },
  { label: "Publish course content", detail: "Prepare course material for assigned students.", icon: FilePlus2 }
];

export default function TeacherPage() {
  return (
    <AppShell>
      <div className="mb-6">
        <h1 className="text-3xl font-semibold tracking-normal">Teacher workspace</h1>
        <p className="mt-2 text-muted-foreground">Protected tools for teaching content and MCQ creation.</p>
      </div>
      <div className="grid gap-4 md:grid-cols-2">
        {actions.map((action) => (
          <Card key={action.label}>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <action.icon className="h-4 w-4 text-primary" />
                {action.label}
              </CardTitle>
            </CardHeader>
            <CardContent className="text-sm text-muted-foreground">{action.detail}</CardContent>
          </Card>
        ))}
      </div>
    </AppShell>
  );
}
