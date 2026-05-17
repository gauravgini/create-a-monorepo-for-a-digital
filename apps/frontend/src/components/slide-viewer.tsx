"use client";

import { FormEvent, useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  ChevronLeft,
  ChevronRight,
  Crosshair,
  Expand,
  Eye,
  EyeOff,
  MapPin,
  Plus,
  RotateCcw,
  Save,
  Tag,
  ZoomIn,
  ZoomOut
} from "lucide-react";
import type OpenSeadragon from "openseadragon";
import { API_URL } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { cn } from "@/lib/utils";

type SlideViewerProps = {
  slideId?: number;
  tileSource?: string | OpenSeadragon.TileSourceOptions;
};

type TeachingPoint = {
  id: string;
  backendId?: number;
  slide: number;
  title: string;
  description: string;
  diagnosis_note: string;
  x: number;
  y: number;
  width: number;
  height: number;
  zoom: number;
  sort_order: number;
  isSaved?: boolean;
};

type ApiTeachingPoint = Omit<TeachingPoint, "id" | "backendId" | "isSaved"> & {
  id: number;
  created_by?: number;
  created_at?: string;
  updated_at?: string;
};

type RegionOfInterest = {
  id: string;
  label: string;
  description: string;
  x: number;
  y: number;
  width: number;
  height: number;
};

type SavedCoordinate = {
  id: string;
  label: string;
  x: number;
  y: number;
  zoom: number;
};

const demoSlideId = 1;
const demoTileSource = "https://openseadragon.github.io/example-images/highsmith/highsmith.dzi";

const demoTeachingPoints: TeachingPoint[] = [
  {
    id: "demo-1",
    slide: demoSlideId,
    title: "Orient the specimen",
    description: "Start at low power and identify the dominant tissue architecture before zooming in.",
    diagnosis_note: "Architecture is preserved, with no destructive infiltrative pattern in this teaching example.",
    x: 0.5,
    y: 0.38,
    width: 0.48,
    height: 0.3,
    zoom: 1.3,
    sort_order: 0,
    isSaved: true
  },
  {
    id: "demo-2",
    slide: demoSlideId,
    title: "Inspect epithelial boundary",
    description: "Move to the highlighted boundary and compare the lining cells with adjacent supporting tissue.",
    diagnosis_note: "The key diagnostic clue is the orderly boundary without marked cytologic atypia.",
    x: 0.31,
    y: 0.29,
    width: 0.2,
    height: 0.16,
    zoom: 3.5,
    sort_order: 1,
    isSaved: true
  }
];

const regionsOfInterest: RegionOfInterest[] = [
  {
    id: "overview",
    label: "Overview",
    description: "Low-power orientation",
    x: 0.18,
    y: 0.18,
    width: 0.72,
    height: 0.5
  },
  {
    id: "cellular-detail",
    label: "Cellular detail",
    description: "High-yield inspection zone",
    x: 0.42,
    y: 0.27,
    width: 0.22,
    height: 0.18
  }
];

const savedCoordinates: SavedCoordinate[] = [
  { id: "start", label: "Start position", x: 0.5, y: 0.38, zoom: 1.1 },
  { id: "detail", label: "Detail view", x: 0.31, y: 0.29, zoom: 3.5 }
];

function getCookie(name: string) {
  if (typeof document === "undefined") return "";
  return (
    document.cookie
      .split("; ")
      .find((row) => row.startsWith(`${name}=`))
      ?.split("=")[1] ?? ""
  );
}

function pointFromApi(point: ApiTeachingPoint): TeachingPoint {
  return {
    ...point,
    id: `api-${point.id}`,
    backendId: point.id,
    isSaved: true
  };
}

export function SlideViewer({ slideId = demoSlideId, tileSource = demoTileSource }: SlideViewerProps) {
  const elementRef = useRef<HTMLDivElement>(null);
  const viewerRef = useRef<OpenSeadragon.Viewer | null>(null);
  const overlaysRef = useRef<HTMLElement[]>([]);
  const osdRef = useRef<typeof OpenSeadragon | null>(null);
  const [currentTileSource, setCurrentTileSource] = useState(tileSource);
  const [tileSourceUrl, setTileSourceUrl] = useState(typeof tileSource === "string" ? tileSource : "");
  const [teachingPoints, setTeachingPoints] = useState<TeachingPoint[]>(demoTeachingPoints);
  const [activePointIndex, setActivePointIndex] = useState(0);
  const [diagnosisVisible, setDiagnosisVisible] = useState(false);
  const [teacherLabelsVisible, setTeacherLabelsVisible] = useState(true);
  const [mode, setMode] = useState<"student" | "teacher">("student");
  const [saveStatus, setSaveStatus] = useState("");
  const [customX, setCustomX] = useState("0.50");
  const [customY, setCustomY] = useState("0.38");
  const [customZoom, setCustomZoom] = useState("2.0");
  const [draft, setDraft] = useState({
    title: "",
    description: "",
    diagnosis_note: "",
    x: 0.5,
    y: 0.38,
    width: 0.2,
    height: 0.15,
    zoom: 3
  });

  const orderedTeachingPoints = useMemo(
    () => [...teachingPoints].sort((a, b) => a.sort_order - b.sort_order),
    [teachingPoints]
  );
  const activePoint = orderedTeachingPoints[activePointIndex] ?? orderedTeachingPoints[0];

  const clearOverlays = useCallback(() => {
    const viewer = viewerRef.current;
    if (!viewer) return;
    overlaysRef.current.forEach((element) => viewer.removeOverlay(element));
    overlaysRef.current = [];
  }, []);

  const jumpToRegion = useCallback((x: number, y: number, width: number, height: number, zoom?: number) => {
    const viewer = viewerRef.current;
    const osd = osdRef.current;
    if (!viewer || !osd) return;

    viewer.viewport.fitBounds(new osd.Rect(x - width / 2, y - height / 2, width, height), false);
    if (zoom) {
      viewer.viewport.zoomTo(zoom);
    }
  }, []);

  const jumpToPoint = useCallback(
    (point: TeachingPoint) => {
      jumpToRegion(point.x, point.y, point.width, point.height, point.zoom);
      setDiagnosisVisible(false);
    },
    [jumpToRegion]
  );

  const renderTeachingPointOverlays = useCallback(() => {
    const viewer = viewerRef.current;
    const osd = osdRef.current;
    if (!viewer || !osd) return;

    clearOverlays();

    orderedTeachingPoints.forEach((point, index) => {
      const element = document.createElement("button");
      element.type = "button";
      element.className =
        "flex translate-x-[-50%] translate-y-[-50%] items-center gap-2 rounded-full border border-white/80 bg-primary px-2 py-1 text-xs font-semibold text-primary-foreground shadow-lg";
      element.setAttribute("aria-label", point.title);
      element.innerHTML = `<span>${index + 1}</span>${
        teacherLabelsVisible
          ? `<span class="max-w-44 truncate rounded-full bg-white/95 px-2 py-0.5 text-[11px] font-medium text-slate-900">${point.title}</span>`
          : ""
      }`;
      element.addEventListener("click", () => {
        setActivePointIndex(index);
        jumpToPoint(point);
      });

      viewer.addOverlay({
        element,
        location: new osd.Point(point.x, point.y),
        placement: osd.Placement.CENTER
      });
      overlaysRef.current.push(element);
    });
  }, [clearOverlays, jumpToPoint, orderedTeachingPoints, teacherLabelsVisible]);

  useEffect(() => {
    if (!elementRef.current) return;
    let isActive = true;

    import("openseadragon").then(({ default: createViewer }) => {
      if (!isActive || !elementRef.current) return;
      osdRef.current = createViewer;
      viewerRef.current = createViewer({
        element: elementRef.current,
        prefixUrl: "https://cdnjs.cloudflare.com/ajax/libs/openseadragon/4.1.0/images/",
        tileSources: currentTileSource,
        showNavigator: true,
        navigatorPosition: "BOTTOM_RIGHT",
        navigatorSizeRatio: 0.18,
        showFullPageControl: false,
        showHomeControl: false,
        showZoomControl: false,
        gestureSettingsMouse: {
          clickToZoom: true,
          scrollToZoom: true
        }
      });
      viewerRef.current.addHandler("open", renderTeachingPointOverlays);
    });

    return () => {
      isActive = false;
      clearOverlays();
      viewerRef.current?.destroy();
      viewerRef.current = null;
    };
  }, [clearOverlays, currentTileSource, renderTeachingPointOverlays]);

  useEffect(() => {
    renderTeachingPointOverlays();
  }, [renderTeachingPointOverlays]);

  useEffect(() => {
    const role = decodeURIComponent(getCookie("user_role"));
    if (role === "teacher" || role === "admin") {
      setMode("teacher");
    }
  }, []);

  useEffect(() => {
    const token = decodeURIComponent(getCookie("access_token"));
    if (!token) return;

    fetch(`${API_URL}/teaching-points/?slide=${slideId}`, {
      headers: { Authorization: `Bearer ${token}` }
    })
      .then((response) => (response.ok ? response.json() : []))
      .then((points: ApiTeachingPoint[]) => {
        if (points.length) {
          setTeachingPoints(points.map(pointFromApi));
          setActivePointIndex(0);
        }
      })
      .catch(() => undefined);
  }, [slideId]);

  useEffect(() => {
    if (activePoint) {
      jumpToPoint(activePoint);
    }
  }, [activePoint, jumpToPoint]);

  function loadSlide(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const nextUrl = tileSourceUrl.trim();
    if (!nextUrl) return;
    setCurrentTileSource(nextUrl);
    viewerRef.current?.open(nextUrl);
  }

  function captureCurrentRegion() {
    const viewer = viewerRef.current;
    if (!viewer) return;
    const bounds = viewer.viewport.getBounds();
    const center = bounds.getCenter();
    setDraft((current) => ({
      ...current,
      x: Number(center.x.toFixed(4)),
      y: Number(center.y.toFixed(4)),
      width: Number(bounds.width.toFixed(4)),
      height: Number(bounds.height.toFixed(4)),
      zoom: Number(viewer.viewport.getZoom().toFixed(2))
    }));
  }

  function addTeachingPoint(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!draft.title.trim()) return;

    const point: TeachingPoint = {
      id: `draft-${Date.now()}`,
      slide: slideId,
      title: draft.title.trim(),
      description: draft.description.trim(),
      diagnosis_note: draft.diagnosis_note.trim(),
      x: draft.x,
      y: draft.y,
      width: draft.width,
      height: draft.height,
      zoom: draft.zoom,
      sort_order: teachingPoints.length,
      isSaved: false
    };

    setTeachingPoints((points) => [...points, point]);
    setActivePointIndex(teachingPoints.length);
    setDraft((current) => ({ ...current, title: "", description: "", diagnosis_note: "" }));
    setSaveStatus("Draft point added. Save to sync it to the backend.");
  }

  async function saveUnsavedTeachingPoints() {
    const token = decodeURIComponent(getCookie("access_token"));
    const unsaved = teachingPoints.filter((point) => !point.isSaved);
    if (!token) {
      setSaveStatus("Sign in as a teacher or admin before saving annotations.");
      return;
    }
    if (!unsaved.length) {
      setSaveStatus("All teaching points are already saved.");
      return;
    }

    setSaveStatus("Saving teaching points...");
    const savedByDraftId = new Map<string, TeachingPoint>();

    for (const point of unsaved) {
      const response = await fetch(`${API_URL}/teaching-points/`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          slide: point.slide,
          title: point.title,
          description: point.description,
          diagnosis_note: point.diagnosis_note,
          x: point.x,
          y: point.y,
          width: point.width,
          height: point.height,
          zoom: point.zoom,
          sort_order: point.sort_order
        })
      });

      if (!response.ok) {
        setSaveStatus("Some annotations could not be saved. Check teacher/admin permissions and slide ID.");
        return;
      }

      const saved = (await response.json()) as ApiTeachingPoint;
      savedByDraftId.set(point.id, pointFromApi(saved));
    }

    setTeachingPoints((points) => points.map((point) => savedByDraftId.get(point.id) ?? point));
    setSaveStatus("Teaching points saved to the backend.");
  }

  function jumpToCustomCoordinate(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const x = Number(customX);
    const y = Number(customY);
    const zoom = Number(customZoom);
    jumpToRegion(x, y, 0.18, 0.14, zoom);
  }

  function step(delta: number) {
    setActivePointIndex((current) => {
      const next = Math.min(Math.max(current + delta, 0), orderedTeachingPoints.length - 1);
      jumpToPoint(orderedTeachingPoints[next]);
      return next;
    });
  }

  return (
    <div className="grid gap-4 xl:grid-cols-[1fr_380px]">
      <div className="space-y-3">
        <div className="flex flex-wrap items-center gap-2 rounded-lg border bg-card p-2">
          <Button variant="outline" size="sm" onClick={() => viewerRef.current?.viewport.zoomBy(1.4)}>
            <ZoomIn className="h-4 w-4" />
            Zoom
          </Button>
          <Button variant="outline" size="sm" onClick={() => viewerRef.current?.viewport.zoomBy(0.7)}>
            <ZoomOut className="h-4 w-4" />
            Zoom
          </Button>
          <Button variant="outline" size="sm" onClick={() => viewerRef.current?.viewport.goHome()}>
            <RotateCcw className="h-4 w-4" />
            Reset
          </Button>
          <Button variant="outline" size="sm" onClick={() => viewerRef.current?.setFullScreen(true)}>
            <Expand className="h-4 w-4" />
            Fullscreen
          </Button>
          <Button
            variant={teacherLabelsVisible ? "secondary" : "outline"}
            size="sm"
            onClick={() => setTeacherLabelsVisible((value) => !value)}
          >
            <Tag className="h-4 w-4" />
            Labels
          </Button>
          <div className="ml-auto flex rounded-md border p-1">
            <button
              className={cn("rounded px-3 py-1 text-sm", mode === "student" && "bg-secondary text-secondary-foreground")}
              type="button"
              onClick={() => setMode("student")}
            >
              Student
            </button>
            <button
              className={cn("rounded px-3 py-1 text-sm", mode === "teacher" && "bg-secondary text-secondary-foreground")}
              type="button"
              onClick={() => setMode("teacher")}
            >
              Teacher
            </button>
          </div>
        </div>

        <div ref={elementRef} className="h-[620px] w-full overflow-hidden rounded-lg border bg-black" />
      </div>

      <aside className="space-y-4">
        <Card>
          <CardHeader>
            <CardTitle>Slide source</CardTitle>
          </CardHeader>
          <CardContent>
            <form className="space-y-3" onSubmit={loadSlide}>
              <label className="block text-sm font-medium">
                Tiled slide URL
                <input
                  className="mt-2 h-10 w-full rounded-md border bg-background px-3 text-sm outline-none focus:ring-2 focus:ring-ring"
                  value={tileSourceUrl}
                  onChange={(event) => setTileSourceUrl(event.target.value)}
                  placeholder="https://example.com/slide.dzi"
                />
              </label>
              <Button type="submit" className="w-full">
                Load slide
              </Button>
            </form>
          </CardContent>
        </Card>

        {mode === "student" ? (
          <Card>
            <CardHeader>
              <CardTitle>Teaching mode</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {activePoint ? (
                <>
                  <div className="rounded-md border p-3">
                    <p className="text-xs font-medium text-muted-foreground">
                      Point {activePointIndex + 1} of {orderedTeachingPoints.length}
                    </p>
                    <h2 className="mt-2 text-lg font-semibold">{activePoint.title}</h2>
                    <p className="mt-2 text-sm text-muted-foreground">{activePoint.description}</p>
                    {diagnosisVisible ? (
                      <div className="mt-3 rounded-md bg-accent p-3 text-sm text-accent-foreground">
                        {activePoint.diagnosis_note || "No diagnosis note has been added."}
                      </div>
                    ) : null}
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <Button variant="outline" onClick={() => step(-1)} disabled={activePointIndex === 0}>
                      <ChevronLeft className="h-4 w-4" />
                      Previous
                    </Button>
                    <Button
                      variant="outline"
                      onClick={() => step(1)}
                      disabled={activePointIndex === orderedTeachingPoints.length - 1}
                    >
                      Next
                      <ChevronRight className="h-4 w-4" />
                    </Button>
                  </div>
                  <Button
                    className="w-full"
                    variant={diagnosisVisible ? "secondary" : "default"}
                    onClick={() => setDiagnosisVisible((visible) => !visible)}
                  >
                    {diagnosisVisible ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    {diagnosisVisible ? "Hide diagnosis" : "Reveal diagnosis"}
                  </Button>
                </>
              ) : (
                <p className="text-sm text-muted-foreground">No teaching points have been added yet.</p>
              )}
            </CardContent>
          </Card>
        ) : (
          <Card>
            <CardHeader>
              <CardTitle>Create teaching point</CardTitle>
            </CardHeader>
            <CardContent>
              <form className="space-y-3" onSubmit={addTeachingPoint}>
                <label className="block text-sm font-medium">
                  Title
                  <input
                    className="mt-2 h-10 w-full rounded-md border bg-background px-3 text-sm outline-none focus:ring-2 focus:ring-ring"
                    value={draft.title}
                    onChange={(event) => setDraft((current) => ({ ...current, title: event.target.value }))}
                    required
                  />
                </label>
                <label className="block text-sm font-medium">
                  Description
                  <textarea
                    className="mt-2 min-h-20 w-full rounded-md border bg-background px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-ring"
                    value={draft.description}
                    onChange={(event) => setDraft((current) => ({ ...current, description: event.target.value }))}
                  />
                </label>
                <label className="block text-sm font-medium">
                  Diagnosis note
                  <textarea
                    className="mt-2 min-h-20 w-full rounded-md border bg-background px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-ring"
                    value={draft.diagnosis_note}
                    onChange={(event) => setDraft((current) => ({ ...current, diagnosis_note: event.target.value }))}
                  />
                </label>
                <div className="grid grid-cols-3 gap-2">
                  <input className="h-9 rounded-md border bg-background px-2 text-sm" value={draft.x} readOnly />
                  <input className="h-9 rounded-md border bg-background px-2 text-sm" value={draft.y} readOnly />
                  <input className="h-9 rounded-md border bg-background px-2 text-sm" value={draft.zoom} readOnly />
                </div>
                <Button type="button" variant="outline" className="w-full" onClick={captureCurrentRegion}>
                  <Crosshair className="h-4 w-4" />
                  Capture current image region
                </Button>
                <Button type="submit" className="w-full">
                  <Plus className="h-4 w-4" />
                  Add point
                </Button>
                <Button type="button" variant="secondary" className="w-full" onClick={saveUnsavedTeachingPoints}>
                  <Save className="h-4 w-4" />
                  Save annotations to backend
                </Button>
                {saveStatus ? <p className="text-sm text-muted-foreground">{saveStatus}</p> : null}
              </form>
            </CardContent>
          </Card>
        )}

        <Card>
          <CardHeader>
            <CardTitle>Teaching points</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            {orderedTeachingPoints.map((point, index) => (
              <button
                key={point.id}
                className={cn(
                  "flex w-full items-center justify-between gap-3 rounded-md border px-3 py-2 text-left text-sm",
                  activePoint?.id === point.id && "border-primary bg-accent text-accent-foreground"
                )}
                type="button"
                onClick={() => {
                  setActivePointIndex(index);
                  jumpToPoint(point);
                }}
              >
                <span>
                  <span className="block font-medium">{point.title}</span>
                  <span className="block text-xs text-muted-foreground">
                    {point.isSaved ? "Saved" : "Draft"} | x {point.x.toFixed(2)}, y {point.y.toFixed(2)}
                  </span>
                </span>
                <span className="rounded-full bg-primary px-2 py-0.5 text-xs font-semibold text-primary-foreground">
                  {index + 1}
                </span>
              </button>
            ))}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Jump tools</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            {regionsOfInterest.map((roi) => (
              <Button
                key={roi.id}
                type="button"
                variant="outline"
                className="h-auto w-full justify-start py-3 text-left"
                onClick={() => jumpToRegion(roi.x + roi.width / 2, roi.y + roi.height / 2, roi.width, roi.height)}
              >
                <Crosshair className="h-4 w-4 shrink-0" />
                <span>
                  <span className="block">{roi.label}</span>
                  <span className="block text-xs font-normal text-muted-foreground">{roi.description}</span>
                </span>
              </Button>
            ))}
            {savedCoordinates.map((coordinate) => (
              <Button
                key={coordinate.id}
                type="button"
                variant="outline"
                className="w-full justify-start"
                onClick={() => jumpToRegion(coordinate.x, coordinate.y, 0.18, 0.14, coordinate.zoom)}
              >
                <MapPin className="h-4 w-4" />
                {coordinate.label}
              </Button>
            ))}
            <form className="grid grid-cols-3 gap-2 pt-2" onSubmit={jumpToCustomCoordinate}>
              <input
                className="h-9 rounded-md border bg-background px-2 text-sm outline-none focus:ring-2 focus:ring-ring"
                value={customX}
                onChange={(event) => setCustomX(event.target.value)}
                aria-label="X coordinate"
              />
              <input
                className="h-9 rounded-md border bg-background px-2 text-sm outline-none focus:ring-2 focus:ring-ring"
                value={customY}
                onChange={(event) => setCustomY(event.target.value)}
                aria-label="Y coordinate"
              />
              <input
                className="h-9 rounded-md border bg-background px-2 text-sm outline-none focus:ring-2 focus:ring-ring"
                value={customZoom}
                onChange={(event) => setCustomZoom(event.target.value)}
                aria-label="Zoom level"
              />
              <Button type="submit" className="col-span-3" variant="secondary">
                Jump to coordinates
              </Button>
            </form>
          </CardContent>
        </Card>
      </aside>
    </div>
  );
}
