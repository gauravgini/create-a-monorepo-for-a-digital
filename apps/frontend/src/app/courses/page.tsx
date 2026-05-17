import { AppShell } from "@/components/app-shell";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Course, fetchWithAuth } from "@/lib/server-api";

export default async function CoursesPage() {
  const courses = await fetchWithAuth<Course[]>("/courses/", []);

  return (
    <AppShell>
      <div className="mb-6">
        <h1 className="text-3xl font-semibold tracking-normal">Courses</h1>
        <p className="mt-2 text-muted-foreground">Students see assigned courses. Teachers and admins see the library.</p>
      </div>
      {courses.length ? (
        <div className="grid gap-4 md:grid-cols-2">
          {courses.map((course) => (
            <Card key={course.id}>
              <CardHeader>
                <CardTitle>{course.title}</CardTitle>
              </CardHeader>
              <CardContent className="text-sm text-muted-foreground">
                {course.summary || "No summary yet."} {course.lessons.length} lessons.
              </CardContent>
            </Card>
          ))}
        </div>
      ) : (
        <Card>
          <CardContent className="p-5 text-sm text-muted-foreground">
            No assigned courses are available yet.
          </CardContent>
        </Card>
      )}
    </AppShell>
  );
}
