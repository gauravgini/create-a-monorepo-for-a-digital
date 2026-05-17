"use client";

import { FormEvent, useEffect, useMemo, useState } from "react";
import {
  BarChart3,
  BookOpen,
  ClipboardCheck,
  ImagePlus,
  Layers3,
  ListChecks,
  Microscope,
  PlayCircle,
  Plus,
  RefreshCcw,
  Search,
  Users
} from "lucide-react";
import { API_URL } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { cn } from "@/lib/utils";

type Role = "student" | "teacher" | "admin";
type Section =
  | "users"
  | "courses"
  | "photos"
  | "videos"
  | "slides"
  | "teaching"
  | "mcqs"
  | "exams"
  | "results";

type User = { id: number; username: string; email: string; first_name: string; last_name: string; role: Role };
type Course = { id: number; title: string; summary: string; is_published: boolean };
type GalleryImage = { id: number; course: number; title: string; image_url: string; caption: string; created_at: string };
type VideoLesson = {
  id: number;
  course: number;
  title: string;
  video_url: string;
  duration_seconds: number;
  description: string;
};
type Slide = { id: number; course: number; title: string; specimen: string; stain: string; tile_source_url: string };
type TeachingPoint = { id: number; slide: number; title: string; description: string; diagnosis_note: string };
type Question = {
  id: number;
  course: number;
  topic: string;
  prompt: string;
  difficulty: string;
  explanation: string;
};
type Exam = {
  id: number;
  course: number;
  title: string;
  description: string;
  duration_minutes: number;
  is_published: boolean;
  question_count?: number;
};
type Result = { id: number; exam: number; student: number; score: string; max_score: string; submitted_at: string };

const sections: Array<{ id: Section; label: string; icon: React.ComponentType<{ className?: string }> }> = [
  { id: "users", label: "Users", icon: Users },
  { id: "courses", label: "Courses", icon: BookOpen },
  { id: "photos", label: "Photos", icon: ImagePlus },
  { id: "videos", label: "Videos", icon: PlayCircle },
  { id: "slides", label: "Slides", icon: Microscope },
  { id: "teaching", label: "Teaching", icon: Layers3 },
  { id: "mcqs", label: "MCQs", icon: ListChecks },
  { id: "exams", label: "Exams", icon: ClipboardCheck },
  { id: "results", label: "Results", icon: BarChart3 }
];

const pageSize = 6;

function getCookie(name: string) {
  if (typeof document === "undefined") return "";
  return (
    document.cookie
      .split("; ")
      .find((row) => row.startsWith(`${name}=`))
      ?.split("=")[1] ?? ""
  );
}

function filteredRows<T>(rows: T[], query: string) {
  const normalized = query.trim().toLowerCase();
  if (!normalized) return rows;
  return rows.filter((row) => JSON.stringify(row).toLowerCase().includes(normalized));
}

function paginatedRows<T>(rows: T[], page: number) {
  return rows.slice((page - 1) * pageSize, page * pageSize);
}

function EmptyState({ label }: { label: string }) {
  return <p className="rounded-md border p-4 text-sm text-muted-foreground">{label}</p>;
}

function TextInput({
  label,
  value,
  onChange,
  type = "text",
  required = false
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  type?: string;
  required?: boolean;
}) {
  return (
    <label className="block text-sm font-medium">
      {label}
      <input
        className="mt-2 h-10 w-full rounded-md border bg-background px-3 text-sm outline-none focus:ring-2 focus:ring-ring"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        type={type}
        required={required}
      />
    </label>
  );
}

function TextArea({
  label,
  value,
  onChange
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
}) {
  return (
    <label className="block text-sm font-medium">
      {label}
      <textarea
        className="mt-2 min-h-20 w-full rounded-md border bg-background px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-ring"
        value={value}
        onChange={(event) => onChange(event.target.value)}
      />
    </label>
  );
}

function SelectInput({
  label,
  value,
  onChange,
  children
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  children: React.ReactNode;
}) {
  return (
    <label className="block text-sm font-medium">
      {label}
      <select
        className="mt-2 h-10 w-full rounded-md border bg-background px-3 text-sm outline-none focus:ring-2 focus:ring-ring"
        value={value}
        onChange={(event) => onChange(event.target.value)}
      >
        {children}
      </select>
    </label>
  );
}

function DataTable({
  columns,
  rows,
  emptyLabel
}: {
  columns: string[];
  rows: Array<Array<React.ReactNode>>;
  emptyLabel: string;
}) {
  if (!rows.length) return <EmptyState label={emptyLabel} />;

  return (
    <div className="overflow-x-auto rounded-md border">
      <table className="w-full min-w-[720px] border-collapse text-sm">
        <thead className="bg-muted text-muted-foreground">
          <tr>
            {columns.map((column) => (
              <th key={column} className="px-3 py-2 text-left font-medium">
                {column}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row, index) => (
            <tr key={index} className="border-t">
              {row.map((cell, cellIndex) => (
                <td key={cellIndex} className="px-3 py-2 align-top">
                  {cell}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export function AdminDashboard() {
  const [activeSection, setActiveSection] = useState<Section>("users");
  const [query, setQuery] = useState("");
  const [page, setPage] = useState(1);
  const [status, setStatus] = useState("");
  const [users, setUsers] = useState<User[]>([]);
  const [courses, setCourses] = useState<Course[]>([]);
  const [photos, setPhotos] = useState<GalleryImage[]>([]);
  const [videos, setVideos] = useState<VideoLesson[]>([]);
  const [slides, setSlides] = useState<Slide[]>([]);
  const [teachingPoints, setTeachingPoints] = useState<TeachingPoint[]>([]);
  const [questions, setQuestions] = useState<Question[]>([]);
  const [exams, setExams] = useState<Exam[]>([]);
  const [results, setResults] = useState<Result[]>([]);

  const [userForm, setUserForm] = useState({ username: "", email: "", password: "", role: "student" });
  const [courseForm, setCourseForm] = useState({ title: "", summary: "", is_published: false });
  const [photoForm, setPhotoForm] = useState({ course: "", title: "", image_url: "", caption: "" });
  const [videoForm, setVideoForm] = useState({ course: "", title: "", video_url: "", duration_seconds: "", description: "" });
  const [slideForm, setSlideForm] = useState({ course: "", title: "", specimen: "", stain: "", tile_source_url: "", notes: "" });
  const [teachingForm, setTeachingForm] = useState({
    slide: "",
    title: "",
    description: "",
    diagnosis_note: "",
    x: "0.5",
    y: "0.5",
    width: "0.2",
    height: "0.15",
    zoom: "3"
  });
  const [questionForm, setQuestionForm] = useState({
    course: "",
    topic: "",
    prompt: "",
    difficulty: "medium",
    explanation: "",
    image_url: "",
    linked_slide: "",
    choices: ["", "", "", ""],
    correctIndex: "0"
  });
  const [examForm, setExamForm] = useState({
    course: "",
    title: "",
    description: "",
    duration_minutes: "30",
    is_published: false,
    question_ids: ""
  });

  const token = typeof document === "undefined" ? "" : decodeURIComponent(getCookie("access_token"));

  async function api<T>(path: string, options: RequestInit = {}): Promise<T | null> {
    const response = await fetch(`${API_URL}${path}`, {
      ...options,
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
        ...(options.headers ?? {})
      }
    });
    if (!response.ok) {
      setStatus(`Request failed: ${response.status}`);
      return null;
    }
    if (response.status === 204) return null;
    return response.json() as Promise<T>;
  }

  async function loadDashboard() {
    setStatus("Loading admin data...");
    const [nextUsers, nextCourses, nextPhotos, nextVideos, nextSlides, nextTeaching, nextQuestions, nextExams, nextResults] =
      await Promise.all([
        api<User[]>("/users/"),
        api<Course[]>("/courses/"),
        api<GalleryImage[]>("/gallery/"),
        api<VideoLesson[]>("/videos/"),
        api<Slide[]>("/slides/"),
        api<TeachingPoint[]>("/teaching-points/"),
        api<Question[]>("/questions/"),
        api<Exam[]>("/exams/"),
        api<Result[]>("/results/")
      ]);
    setUsers(nextUsers ?? []);
    setCourses(nextCourses ?? []);
    setPhotos(nextPhotos ?? []);
    setVideos(nextVideos ?? []);
    setSlides(nextSlides ?? []);
    setTeachingPoints(nextTeaching ?? []);
    setQuestions(nextQuestions ?? []);
    setExams(nextExams ?? []);
    setResults(nextResults ?? []);
    setStatus("Admin data loaded.");
  }

  useEffect(() => {
    loadDashboard();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    setPage(1);
  }, [activeSection, query]);

  async function createRecord(path: string, payload: unknown, reset: () => void) {
    setStatus("Saving...");
    const created = await api(path, { method: "POST", body: JSON.stringify(payload) });
    if (created !== null) {
      reset();
      await loadDashboard();
      setStatus("Saved.");
    }
  }

  const activeRows = useMemo(() => {
    const map: Record<Section, unknown[]> = {
      users,
      courses,
      photos,
      videos,
      slides,
      teaching: teachingPoints,
      mcqs: questions,
      exams,
      results
    };
    return filteredRows(map[activeSection], query);
  }, [activeSection, courses, exams, photos, query, questions, results, slides, teachingPoints, users, videos]);

  const maxPage = Math.max(1, Math.ceil(activeRows.length / pageSize));
  const pageRows = paginatedRows(activeRows, page);

  function courseOptions() {
    return (
      <>
        <option value="">Select course</option>
        {courses.map((course) => (
          <option key={course.id} value={course.id}>
            {course.title}
          </option>
        ))}
      </>
    );
  }

  function slideOptions() {
    return (
      <>
        <option value="">Select slide</option>
        {slides.map((slide) => (
          <option key={slide.id} value={slide.id}>
            {slide.title}
          </option>
        ))}
      </>
    );
  }

  function renderForm() {
    if (activeSection === "users") {
      return (
        <form
          className="grid gap-3 md:grid-cols-4"
          onSubmit={(event) => {
            event.preventDefault();
            createRecord("/users/", userForm, () => setUserForm({ username: "", email: "", password: "", role: "student" }));
          }}
        >
          <TextInput label="Username" value={userForm.username} onChange={(value) => setUserForm({ ...userForm, username: value })} required />
          <TextInput label="Email" value={userForm.email} onChange={(value) => setUserForm({ ...userForm, email: value })} type="email" />
          <TextInput label="Password" value={userForm.password} onChange={(value) => setUserForm({ ...userForm, password: value })} type="password" required />
          <SelectInput label="Role" value={userForm.role} onChange={(value) => setUserForm({ ...userForm, role: value })}>
            <option value="student">Student</option>
            <option value="teacher">Teacher</option>
            <option value="admin">Admin</option>
          </SelectInput>
          <Button className="md:col-span-4" type="submit">
            <Plus className="h-4 w-4" />
            Create user
          </Button>
        </form>
      );
    }

    if (activeSection === "courses") {
      return (
        <form
          className="grid gap-3 md:grid-cols-2"
          onSubmit={(event) => {
            event.preventDefault();
            createRecord("/courses/", courseForm, () => setCourseForm({ title: "", summary: "", is_published: false }));
          }}
        >
          <TextInput label="Course title" value={courseForm.title} onChange={(value) => setCourseForm({ ...courseForm, title: value })} required />
          <label className="flex items-end gap-2 pb-2 text-sm font-medium">
            <input
              checked={courseForm.is_published}
              onChange={(event) => setCourseForm({ ...courseForm, is_published: event.target.checked })}
              type="checkbox"
            />
            Published
          </label>
          <div className="md:col-span-2">
            <TextArea label="Summary" value={courseForm.summary} onChange={(value) => setCourseForm({ ...courseForm, summary: value })} />
          </div>
          <Button className="md:col-span-2" type="submit">
            <Plus className="h-4 w-4" />
            Create course
          </Button>
        </form>
      );
    }

    if (activeSection === "photos") {
      return (
        <form
          className="grid gap-3 md:grid-cols-2"
          onSubmit={(event) => {
            event.preventDefault();
            createRecord(
              "/gallery/",
              { ...photoForm, course: Number(photoForm.course) },
              () => setPhotoForm({ course: "", title: "", image_url: "", caption: "" })
            );
          }}
        >
          <SelectInput label="Course" value={photoForm.course} onChange={(value) => setPhotoForm({ ...photoForm, course: value })}>{courseOptions()}</SelectInput>
          <TextInput label="Photo title" value={photoForm.title} onChange={(value) => setPhotoForm({ ...photoForm, title: value })} required />
          <TextInput label="Photo URL" value={photoForm.image_url} onChange={(value) => setPhotoForm({ ...photoForm, image_url: value })} required />
          <TextInput label="Caption" value={photoForm.caption} onChange={(value) => setPhotoForm({ ...photoForm, caption: value })} />
          <Button className="md:col-span-2" type="submit">Upload photo</Button>
        </form>
      );
    }

    if (activeSection === "videos") {
      return (
        <form
          className="grid gap-3 md:grid-cols-2"
          onSubmit={(event) => {
            event.preventDefault();
            createRecord(
              "/videos/",
              { ...videoForm, course: Number(videoForm.course), duration_seconds: Number(videoForm.duration_seconds || 0) },
              () => setVideoForm({ course: "", title: "", video_url: "", duration_seconds: "", description: "" })
            );
          }}
        >
          <SelectInput label="Course" value={videoForm.course} onChange={(value) => setVideoForm({ ...videoForm, course: value })}>{courseOptions()}</SelectInput>
          <TextInput label="Video title" value={videoForm.title} onChange={(value) => setVideoForm({ ...videoForm, title: value })} required />
          <TextInput label="Video URL" value={videoForm.video_url} onChange={(value) => setVideoForm({ ...videoForm, video_url: value })} required />
          <TextInput label="Duration seconds" value={videoForm.duration_seconds} onChange={(value) => setVideoForm({ ...videoForm, duration_seconds: value })} type="number" />
          <div className="md:col-span-2">
            <TextArea label="Description" value={videoForm.description} onChange={(value) => setVideoForm({ ...videoForm, description: value })} />
          </div>
          <Button className="md:col-span-2" type="submit">Upload video</Button>
        </form>
      );
    }

    if (activeSection === "slides") {
      return (
        <form
          className="grid gap-3 md:grid-cols-2"
          onSubmit={(event) => {
            event.preventDefault();
            createRecord(
              "/slides/",
              { ...slideForm, course: Number(slideForm.course) },
              () => setSlideForm({ course: "", title: "", specimen: "", stain: "", tile_source_url: "", notes: "" })
            );
          }}
        >
          <SelectInput label="Course" value={slideForm.course} onChange={(value) => setSlideForm({ ...slideForm, course: value })}>{courseOptions()}</SelectInput>
          <TextInput label="Slide title" value={slideForm.title} onChange={(value) => setSlideForm({ ...slideForm, title: value })} required />
          <TextInput label="Specimen" value={slideForm.specimen} onChange={(value) => setSlideForm({ ...slideForm, specimen: value })} />
          <TextInput label="Stain" value={slideForm.stain} onChange={(value) => setSlideForm({ ...slideForm, stain: value })} />
          <div className="md:col-span-2">
            <TextInput label="Tile source URL" value={slideForm.tile_source_url} onChange={(value) => setSlideForm({ ...slideForm, tile_source_url: value })} required />
          </div>
          <div className="md:col-span-2">
            <TextArea label="Notes" value={slideForm.notes} onChange={(value) => setSlideForm({ ...slideForm, notes: value })} />
          </div>
          <Button className="md:col-span-2" type="submit">Register slide URL</Button>
        </form>
      );
    }

    if (activeSection === "teaching") {
      return (
        <form
          className="grid gap-3 md:grid-cols-3"
          onSubmit={(event) => {
            event.preventDefault();
            createRecord(
              "/teaching-points/",
              {
                ...teachingForm,
                slide: Number(teachingForm.slide),
                x: Number(teachingForm.x),
                y: Number(teachingForm.y),
                width: Number(teachingForm.width),
                height: Number(teachingForm.height),
                zoom: Number(teachingForm.zoom)
              },
              () =>
                setTeachingForm({
                  slide: "",
                  title: "",
                  description: "",
                  diagnosis_note: "",
                  x: "0.5",
                  y: "0.5",
                  width: "0.2",
                  height: "0.15",
                  zoom: "3"
                })
            );
          }}
        >
          <SelectInput label="Slide" value={teachingForm.slide} onChange={(value) => setTeachingForm({ ...teachingForm, slide: value })}>{slideOptions()}</SelectInput>
          <TextInput label="Module title" value={teachingForm.title} onChange={(value) => setTeachingForm({ ...teachingForm, title: value })} required />
          <TextInput label="Zoom" value={teachingForm.zoom} onChange={(value) => setTeachingForm({ ...teachingForm, zoom: value })} type="number" />
          <TextInput label="X" value={teachingForm.x} onChange={(value) => setTeachingForm({ ...teachingForm, x: value })} type="number" />
          <TextInput label="Y" value={teachingForm.y} onChange={(value) => setTeachingForm({ ...teachingForm, y: value })} type="number" />
          <TextInput label="Region width" value={teachingForm.width} onChange={(value) => setTeachingForm({ ...teachingForm, width: value })} type="number" />
          <div className="md:col-span-3">
            <TextArea label="Description" value={teachingForm.description} onChange={(value) => setTeachingForm({ ...teachingForm, description: value })} />
          </div>
          <div className="md:col-span-3">
            <TextArea label="Diagnosis note" value={teachingForm.diagnosis_note} onChange={(value) => setTeachingForm({ ...teachingForm, diagnosis_note: value })} />
          </div>
          <Button className="md:col-span-3" type="submit">Create teaching module</Button>
        </form>
      );
    }

    if (activeSection === "mcqs") {
      return (
        <form
          className="grid gap-3 md:grid-cols-2"
          onSubmit={(event) => {
            event.preventDefault();
            createRecord(
              "/questions/",
              {
                course: Number(questionForm.course),
                topic: questionForm.topic,
                prompt: questionForm.prompt,
                difficulty: questionForm.difficulty,
                explanation: questionForm.explanation,
                image_url: questionForm.image_url,
                linked_slide: questionForm.linked_slide ? Number(questionForm.linked_slide) : null,
                choices: questionForm.choices.filter(Boolean).map((text, index) => ({
                  text,
                  is_correct: index === Number(questionForm.correctIndex),
                  sort_order: index
                }))
              },
              () =>
                setQuestionForm({
                  course: "",
                  topic: "",
                  prompt: "",
                  difficulty: "medium",
                  explanation: "",
                  image_url: "",
                  linked_slide: "",
                  choices: ["", "", "", ""],
                  correctIndex: "0"
                })
            );
          }}
        >
          <SelectInput label="Course" value={questionForm.course} onChange={(value) => setQuestionForm({ ...questionForm, course: value })}>{courseOptions()}</SelectInput>
          <TextInput label="Topic" value={questionForm.topic} onChange={(value) => setQuestionForm({ ...questionForm, topic: value })} required />
          <SelectInput label="Difficulty" value={questionForm.difficulty} onChange={(value) => setQuestionForm({ ...questionForm, difficulty: value })}>
            <option value="easy">Easy</option>
            <option value="medium">Medium</option>
            <option value="hard">Hard</option>
          </SelectInput>
          <SelectInput label="Linked slide" value={questionForm.linked_slide} onChange={(value) => setQuestionForm({ ...questionForm, linked_slide: value })}>{slideOptions()}</SelectInput>
          <div className="md:col-span-2">
            <TextArea label="Question prompt" value={questionForm.prompt} onChange={(value) => setQuestionForm({ ...questionForm, prompt: value })} />
          </div>
          {questionForm.choices.map((choice, index) => (
            <TextInput
              key={index}
              label={`Choice ${index + 1}`}
              value={choice}
              onChange={(value) => {
                const choices = [...questionForm.choices];
                choices[index] = value;
                setQuestionForm({ ...questionForm, choices });
              }}
            />
          ))}
          <SelectInput label="Correct answer" value={questionForm.correctIndex} onChange={(value) => setQuestionForm({ ...questionForm, correctIndex: value })}>
            <option value="0">Choice 1</option>
            <option value="1">Choice 2</option>
            <option value="2">Choice 3</option>
            <option value="3">Choice 4</option>
          </SelectInput>
          <TextInput label="Image URL" value={questionForm.image_url} onChange={(value) => setQuestionForm({ ...questionForm, image_url: value })} />
          <div className="md:col-span-2">
            <TextArea label="Explanation" value={questionForm.explanation} onChange={(value) => setQuestionForm({ ...questionForm, explanation: value })} />
          </div>
          <Button className="md:col-span-2" type="submit">Create MCQ</Button>
        </form>
      );
    }

    if (activeSection === "exams") {
      return (
        <form
          className="grid gap-3 md:grid-cols-2"
          onSubmit={(event) => {
            event.preventDefault();
            createRecord(
              "/exams/",
              {
                ...examForm,
                course: Number(examForm.course),
                duration_minutes: Number(examForm.duration_minutes),
                questions: examForm.question_ids
                  .split(",")
                  .map((id) => id.trim())
                  .filter(Boolean)
                  .map(Number)
              },
              () => setExamForm({ course: "", title: "", description: "", duration_minutes: "30", is_published: false, question_ids: "" })
            );
          }}
        >
          <SelectInput label="Course" value={examForm.course} onChange={(value) => setExamForm({ ...examForm, course: value })}>{courseOptions()}</SelectInput>
          <TextInput label="Exam title" value={examForm.title} onChange={(value) => setExamForm({ ...examForm, title: value })} required />
          <TextInput label="Duration minutes" value={examForm.duration_minutes} onChange={(value) => setExamForm({ ...examForm, duration_minutes: value })} type="number" />
          <TextInput label="Question IDs" value={examForm.question_ids} onChange={(value) => setExamForm({ ...examForm, question_ids: value })} />
          <label className="flex items-end gap-2 pb-2 text-sm font-medium">
            <input
              checked={examForm.is_published}
              onChange={(event) => setExamForm({ ...examForm, is_published: event.target.checked })}
              type="checkbox"
            />
            Published
          </label>
          <div className="md:col-span-2">
            <TextArea label="Description" value={examForm.description} onChange={(value) => setExamForm({ ...examForm, description: value })} />
          </div>
          <Button className="md:col-span-2" type="submit">Create exam</Button>
        </form>
      );
    }

    return <EmptyState label="Results are read-only from the admin dashboard." />;
  }

  function renderTable() {
    if (activeSection === "users") {
      return <DataTable columns={["ID", "Username", "Email", "Role"]} rows={(pageRows as User[]).map((user) => [user.id, user.username, user.email, user.role])} emptyLabel="No users found." />;
    }
    if (activeSection === "courses") {
      return <DataTable columns={["ID", "Title", "Published", "Summary"]} rows={(pageRows as Course[]).map((course) => [course.id, course.title, course.is_published ? "Yes" : "No", course.summary])} emptyLabel="No courses found." />;
    }
    if (activeSection === "photos") {
      return <DataTable columns={["ID", "Course", "Title", "URL"]} rows={(pageRows as GalleryImage[]).map((photo) => [photo.id, photo.course, photo.title, photo.image_url])} emptyLabel="No photos found." />;
    }
    if (activeSection === "videos") {
      return <DataTable columns={["ID", "Course", "Title", "Duration", "URL"]} rows={(pageRows as VideoLesson[]).map((video) => [video.id, video.course, video.title, `${video.duration_seconds}s`, video.video_url])} emptyLabel="No videos found." />;
    }
    if (activeSection === "slides") {
      return <DataTable columns={["ID", "Course", "Title", "Specimen", "Tile URL"]} rows={(pageRows as Slide[]).map((slide) => [slide.id, slide.course, slide.title, slide.specimen, slide.tile_source_url])} emptyLabel="No slides found." />;
    }
    if (activeSection === "teaching") {
      return <DataTable columns={["ID", "Slide", "Title", "Description"]} rows={(pageRows as TeachingPoint[]).map((point) => [point.id, point.slide, point.title, point.description])} emptyLabel="No teaching modules found." />;
    }
    if (activeSection === "mcqs") {
      return <DataTable columns={["ID", "Course", "Topic", "Difficulty", "Prompt"]} rows={(pageRows as Question[]).map((question) => [question.id, question.course, question.topic, question.difficulty, question.prompt])} emptyLabel="No MCQs found." />;
    }
    if (activeSection === "exams") {
      return <DataTable columns={["ID", "Course", "Title", "Minutes", "Questions", "Published"]} rows={(pageRows as Exam[]).map((exam) => [exam.id, exam.course, exam.title, exam.duration_minutes, exam.question_count ?? "-", exam.is_published ? "Yes" : "No"])} emptyLabel="No exams found." />;
    }
    return <DataTable columns={["ID", "Exam", "Student", "Score", "Submitted"]} rows={(pageRows as Result[]).map((result) => [result.id, result.exam, result.student, `${result.score}/${result.max_score}`, result.submitted_at])} emptyLabel="No results found." />;
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-col justify-between gap-3 md:flex-row md:items-end">
        <div>
          <h1 className="text-3xl font-semibold tracking-normal">Admin dashboard</h1>
          <p className="mt-2 text-muted-foreground">Manage users, content, slide assets, exams, and student outcomes.</p>
        </div>
        <Button variant="outline" onClick={loadDashboard}>
          <RefreshCcw className="h-4 w-4" />
          Refresh
        </Button>
      </div>

      <div className="flex gap-2 overflow-x-auto rounded-lg border bg-card p-2">
        {sections.map((section) => (
          <button
            key={section.id}
            className={cn(
              "flex shrink-0 items-center gap-2 rounded-md px-3 py-2 text-sm font-medium",
              activeSection === section.id ? "bg-primary text-primary-foreground" : "hover:bg-accent"
            )}
            type="button"
            onClick={() => setActiveSection(section.id)}
          >
            <section.icon className="h-4 w-4" />
            {section.label}
          </button>
        ))}
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Create {sections.find((section) => section.id === activeSection)?.label}</CardTitle>
        </CardHeader>
        <CardContent>{renderForm()}</CardContent>
      </Card>

      <Card>
        <CardHeader>
          <div className="flex flex-col justify-between gap-3 md:flex-row md:items-center">
            <CardTitle>{sections.find((section) => section.id === activeSection)?.label} table</CardTitle>
            <label className="relative block min-w-64 text-sm">
              <Search className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
              <input
                className="h-10 w-full rounded-md border bg-background pl-9 pr-3 outline-none focus:ring-2 focus:ring-ring"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Filter table"
              />
            </label>
          </div>
        </CardHeader>
        <CardContent className="space-y-3">
          {renderTable()}
          <div className="flex items-center justify-between text-sm text-muted-foreground">
            <span>
              Page {page} of {maxPage} · {activeRows.length} records
            </span>
            <div className="flex gap-2">
              <Button variant="outline" size="sm" onClick={() => setPage((value) => Math.max(1, value - 1))} disabled={page === 1}>
                Previous
              </Button>
              <Button variant="outline" size="sm" onClick={() => setPage((value) => Math.min(maxPage, value + 1))} disabled={page === maxPage}>
                Next
              </Button>
            </div>
          </div>
          {status ? <p className="text-sm text-muted-foreground">{status}</p> : null}
        </CardContent>
      </Card>
    </div>
  );
}
