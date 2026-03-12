import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  Cable,
  Calendar,
  CheckCircle2,
  Loader2,
  MapPin,
  Plus,
  RotateCcw,
  User,
} from "lucide-react";
import { useState } from "react";
import type { Project, backendInterface } from "../backend.d";
import { Badge } from "../components/ui/badge";
import { Button } from "../components/ui/button";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "../components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "../components/ui/dialog";
import { Input } from "../components/ui/input";
import { Label } from "../components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../components/ui/select";
import { Skeleton } from "../components/ui/skeleton";
import { Textarea } from "../components/ui/textarea";
import { useInternetIdentity } from "../hooks/useInternetIdentity";

const CABLE_TYPES = [
  "OS1",
  "OS2",
  "OM1",
  "OM2",
  "OM3",
  "OM4",
  "OM5",
  "Armored",
  "Direct Burial",
  "Aerial",
  "Indoor/Outdoor",
];

type FilterStatus = "all" | "active" | "completed";

interface Props {
  actor: backendInterface;
  onOpenProject: (id: bigint) => void;
}

function StatusToggleButton({
  project,
  actor,
  ocid,
}: {
  project: Project;
  actor: backendInterface;
  ocid: string;
}) {
  const qc = useQueryClient();
  const isCompleted = project.status === "completed";

  const statusMut = useMutation({
    mutationFn: async (newStatus: string) => {
      await actor.updateProject({ ...project, status: newStatus });
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["projects"] });
    },
  });

  return (
    <button
      type="button"
      data-ocid={ocid}
      onClick={(e) => {
        e.stopPropagation();
        statusMut.mutate(isCompleted ? "active" : "completed");
      }}
      disabled={statusMut.isPending}
      className={`inline-flex items-center gap-1 px-2 py-1 rounded text-xs font-medium transition-colors disabled:opacity-50 ${
        isCompleted
          ? "bg-slate-100 text-slate-600 hover:bg-slate-200"
          : "bg-green-50 text-green-700 hover:bg-green-100"
      }`}
    >
      {statusMut.isPending ? (
        <Loader2 className="w-3 h-3 animate-spin" />
      ) : isCompleted ? (
        <RotateCcw className="w-3 h-3" />
      ) : (
        <CheckCircle2 className="w-3 h-3" />
      )}
      {isCompleted ? "Set Active" : "Complete"}
    </button>
  );
}

export default function Dashboard({ actor, onOpenProject }: Props) {
  const qc = useQueryClient();
  const { identity } = useInternetIdentity();
  const [open, setOpen] = useState(false);
  const [filterStatus, setFilterStatus] = useState<FilterStatus>("all");
  const [form, setForm] = useState({
    name: "",
    location: "",
    date: "",
    cableType: "OS2",
    description: "",
    technicianName: "",
  });

  const { data: projects, isLoading } = useQuery({
    queryKey: ["projects"],
    queryFn: () => actor.getAllProjects(),
    enabled: !!actor,
  });

  const createMut = useMutation({
    mutationFn: (p: Project) => actor.createProject(p),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["projects"] });
      setOpen(false);
    },
  });

  const handleCreate = () => {
    const now = new Date().toISOString();
    createMut.mutate({
      id: 0n,
      name: form.name,
      location: form.location,
      date: form.date || now.split("T")[0],
      cableType: form.cableType,
      description: form.description,
      technicianName: form.technicianName,
      status: "active",
      createdAt: now,
      createdBy: identity!.getPrincipal(),
    });
  };

  const allCount = projects?.length ?? 0;
  const activeCount =
    projects?.filter((p) => p.status !== "completed").length ?? 0;
  const completedCount =
    projects?.filter((p) => p.status === "completed").length ?? 0;

  const filteredProjects = projects?.filter((p) => {
    if (filterStatus === "active") return p.status !== "completed";
    if (filterStatus === "completed") return p.status === "completed";
    return true;
  });

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Header */}
      <header className="bg-slate-900 text-white px-6 py-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Cable className="w-7 h-7 text-blue-400" />
          <div>
            <h1 className="text-xl font-bold">FiberTest Pro</h1>
            <p className="text-xs text-slate-400">
              Fiber Optic Testing Platform
            </p>
          </div>
        </div>
        <Button
          data-ocid="dashboard.create_project_button"
          onClick={() => setOpen(true)}
          className="bg-blue-600 hover:bg-blue-700"
        >
          <Plus className="w-4 h-4 mr-2" /> New Project
        </Button>
      </header>

      <main className="max-w-6xl mx-auto px-6 py-8">
        <div className="mb-6">
          <h2 className="text-2xl font-bold text-slate-900">Projects</h2>
          <p className="text-slate-500 text-sm">{allCount} total projects</p>
        </div>

        {/* Filter Tabs */}
        <div className="flex gap-2 mb-6">
          <button
            type="button"
            data-ocid="dashboard.filter_all.tab"
            onClick={() => setFilterStatus("all")}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
              filterStatus === "all"
                ? "bg-slate-900 text-white"
                : "bg-white text-slate-600 border border-slate-200 hover:bg-slate-50"
            }`}
          >
            All <span className="ml-1 text-xs opacity-70">{allCount}</span>
          </button>
          <button
            type="button"
            data-ocid="dashboard.filter_active.tab"
            onClick={() => setFilterStatus("active")}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
              filterStatus === "active"
                ? "bg-blue-600 text-white"
                : "bg-white text-slate-600 border border-slate-200 hover:bg-slate-50"
            }`}
          >
            Active{" "}
            <span className="ml-1 text-xs opacity-70">{activeCount}</span>
          </button>
          <button
            type="button"
            data-ocid="dashboard.filter_completed.tab"
            onClick={() => setFilterStatus("completed")}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
              filterStatus === "completed"
                ? "bg-green-600 text-white"
                : "bg-white text-slate-600 border border-slate-200 hover:bg-slate-50"
            }`}
          >
            Completed{" "}
            <span className="ml-1 text-xs opacity-70">{completedCount}</span>
          </button>
        </div>

        {isLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {[1, 2, 3].map((i) => (
              <Skeleton key={i} className="h-40" />
            ))}
          </div>
        ) : filteredProjects?.length === 0 ? (
          <div
            data-ocid="projects.empty_state"
            className="text-center py-20 text-slate-400"
          >
            <Cable className="w-16 h-16 mx-auto mb-4 opacity-30" />
            <p className="text-lg font-medium">
              {filterStatus === "all"
                ? "No projects yet"
                : `No ${filterStatus} projects`}
            </p>
            <p className="text-sm">
              {filterStatus === "all"
                ? "Create your first project to get started"
                : `No projects with ${filterStatus} status`}
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredProjects?.map((p, i) => (
              <Card
                key={String(p.id)}
                data-ocid={`projects.item.${i + 1}`}
                className="cursor-pointer hover:shadow-lg transition-shadow border-slate-200"
                onClick={() => onOpenProject(p.id)}
              >
                <CardHeader className="pb-2">
                  <div className="flex items-start justify-between">
                    <CardTitle className="text-base font-semibold text-slate-900 leading-tight">
                      {p.name}
                    </CardTitle>
                    <Badge
                      className={
                        p.status === "completed"
                          ? "bg-green-100 text-green-700 border-green-200"
                          : "bg-blue-100 text-blue-700 border-blue-200"
                      }
                    >
                      {p.status}
                    </Badge>
                  </div>
                </CardHeader>
                <CardContent className="space-y-2 text-sm text-slate-600">
                  <div className="flex items-center gap-2">
                    <MapPin className="w-4 h-4 text-slate-400 shrink-0" />
                    <span className="truncate">{p.location || "—"}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Calendar className="w-4 h-4 text-slate-400 shrink-0" />
                    <span>{p.date}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Cable className="w-4 h-4 text-slate-400 shrink-0" />
                    <span>{p.cableType}</span>
                  </div>
                  {p.technicianName && (
                    <div className="flex items-center gap-2">
                      <User className="w-4 h-4 text-slate-400 shrink-0" />
                      <span className="truncate">{p.technicianName}</span>
                    </div>
                  )}
                  <div className="pt-1">
                    <StatusToggleButton
                      ocid={`projects.status_toggle.${i + 1}`}
                      project={p}
                      actor={actor}
                    />
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </main>

      {/* Create Project Dialog */}
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent data-ocid="create_project.dialog" className="max-w-lg">
          <DialogHeader>
            <DialogTitle>New Project</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-2">
            <div>
              <Label>Project Name *</Label>
              <Input
                data-ocid="form.input"
                value={form.name}
                onChange={(e) =>
                  setForm((f) => ({ ...f, name: e.target.value }))
                }
                placeholder="e.g. CBD Office Tower Cabling"
              />
            </div>
            <div>
              <Label>Location</Label>
              <Input
                data-ocid="form.input"
                value={form.location}
                onChange={(e) =>
                  setForm((f) => ({ ...f, location: e.target.value }))
                }
                placeholder="Site address"
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <Label>Date</Label>
                <Input
                  data-ocid="form.input"
                  type="date"
                  value={form.date}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, date: e.target.value }))
                  }
                />
              </div>
              <div>
                <Label>Cable Type</Label>
                <Select
                  value={form.cableType}
                  onValueChange={(v) =>
                    setForm((f) => ({ ...f, cableType: v }))
                  }
                >
                  <SelectTrigger data-ocid="form.select">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {CABLE_TYPES.map((t) => (
                      <SelectItem key={t} value={t}>
                        {t}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div>
              <Label>Technician Name</Label>
              <Input
                data-ocid="form.input"
                value={form.technicianName}
                onChange={(e) =>
                  setForm((f) => ({ ...f, technicianName: e.target.value }))
                }
                placeholder="Lead technician"
              />
            </div>
            <div>
              <Label>Description</Label>
              <Textarea
                data-ocid="form.textarea"
                value={form.description}
                onChange={(e) =>
                  setForm((f) => ({ ...f, description: e.target.value }))
                }
                placeholder="Project description"
                rows={2}
              />
            </div>
          </div>
          <DialogFooter>
            <Button
              data-ocid="form.cancel_button"
              variant="outline"
              onClick={() => setOpen(false)}
            >
              Cancel
            </Button>
            <Button
              data-ocid="form.submit_button"
              onClick={handleCreate}
              disabled={!form.name || createMut.isPending}
              className="bg-blue-600 hover:bg-blue-700"
            >
              {createMut.isPending ? "Creating..." : "Create Project"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
