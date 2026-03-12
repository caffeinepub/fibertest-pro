import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  ArrowLeft,
  Cable,
  Calendar,
  CheckCircle2,
  Loader2,
  MapPin,
  User,
} from "lucide-react";
import type { backendInterface } from "../backend.d";
import EvidenceTab from "../components/tabs/EvidenceTab";
import GeneralTestsTab from "../components/tabs/GeneralTestsTab";
import LossTab from "../components/tabs/LossTab";
import OTDRTab from "../components/tabs/OTDRTab";
import PhotosTab from "../components/tabs/PhotosTab";
import TubesTab from "../components/tabs/TubesTab";
import VFLTab from "../components/tabs/VFLTab";
import { Badge } from "../components/ui/badge";
import { Button } from "../components/ui/button";
import { Skeleton } from "../components/ui/skeleton";
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "../components/ui/tabs";

interface Props {
  actor: backendInterface;
  projectId: bigint;
  onBack: () => void;
}

export default function ProjectDetail({ actor, projectId, onBack }: Props) {
  const qc = useQueryClient();

  const { data: project, isLoading } = useQuery({
    queryKey: ["project", String(projectId)],
    queryFn: () => actor.getProject(projectId),
    enabled: !!actor,
  });

  const statusMut = useMutation({
    mutationFn: async (newStatus: string) => {
      if (!project) return;
      await actor.updateProject({ ...project, status: newStatus });
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["project", String(projectId)] });
      qc.invalidateQueries({ queryKey: ["projects"] });
    },
  });

  const handleToggleStatus = () => {
    if (!project) return;
    const newStatus = project.status === "active" ? "completed" : "active";
    statusMut.mutate(newStatus);
  };

  if (isLoading) {
    return (
      <div className="max-w-6xl mx-auto px-6 py-8">
        <Skeleton className="h-8 w-48 mb-4" />
        <Skeleton className="h-64" />
      </div>
    );
  }

  if (!project) {
    return (
      <div className="p-8 text-center text-slate-500">Project not found.</div>
    );
  }

  const isCompleted = project.status === "completed";

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Header */}
      <header className="bg-slate-900 text-white px-6 py-4">
        <div className="max-w-6xl mx-auto">
          <Button
            data-ocid="project.back_button"
            variant="ghost"
            size="sm"
            className="text-slate-300 hover:text-white mb-3 -ml-2"
            onClick={onBack}
          >
            <ArrowLeft className="w-4 h-4 mr-1" /> All Projects
          </Button>
          <div className="flex items-start justify-between flex-wrap gap-2">
            <div>
              <h1 className="text-xl font-bold">{project.name}</h1>
              <div className="flex flex-wrap items-center gap-3 mt-1 text-sm text-slate-400">
                {project.location && (
                  <span className="flex items-center gap-1">
                    <MapPin className="w-3 h-3" />
                    {project.location}
                  </span>
                )}
                <span className="flex items-center gap-1">
                  <Calendar className="w-3 h-3" />
                  {project.date}
                </span>
                <span className="flex items-center gap-1">
                  <Cable className="w-3 h-3" />
                  {project.cableType}
                </span>
                {project.technicianName && (
                  <span className="flex items-center gap-1">
                    <User className="w-3 h-3" />
                    {project.technicianName}
                  </span>
                )}
              </div>
            </div>
            <div className="flex items-center gap-2">
              <Badge
                className={
                  isCompleted
                    ? "bg-green-500 text-white"
                    : "bg-blue-500 text-white"
                }
              >
                {project.status}
              </Badge>
              <Button
                data-ocid="project.toggle"
                size="sm"
                disabled={statusMut.isPending}
                onClick={handleToggleStatus}
                className={
                  isCompleted
                    ? "bg-slate-600 hover:bg-slate-500 text-white"
                    : "bg-green-600 hover:bg-green-500 text-white"
                }
              >
                {statusMut.isPending ? (
                  <Loader2 className="w-4 h-4 mr-1 animate-spin" />
                ) : (
                  <CheckCircle2 className="w-4 h-4 mr-1" />
                )}
                {isCompleted ? "Mark as Active" : "Mark as Complete"}
              </Button>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-6 py-6">
        <Tabs defaultValue="tubes">
          <TabsList className="flex flex-wrap h-auto gap-1 mb-6 bg-slate-200 p-1">
            {[
              "tubes",
              "loss",
              "otdr",
              "vfl",
              "general",
              "photos",
              "evidence",
            ].map((tab) => (
              <TabsTrigger
                key={tab}
                value={tab}
                data-ocid="project.tab"
                className="capitalize text-sm"
              >
                {tab === "loss"
                  ? "Loss dB"
                  : tab === "otdr"
                    ? "OTDR"
                    : tab === "vfl"
                      ? "VFL"
                      : tab === "general"
                        ? "General Tests"
                        : tab === "evidence"
                          ? "Evidence"
                          : tab.charAt(0).toUpperCase() + tab.slice(1)}
              </TabsTrigger>
            ))}
          </TabsList>

          <TabsContent value="tubes">
            <TubesTab actor={actor} projectId={projectId} />
          </TabsContent>
          <TabsContent value="loss">
            <LossTab actor={actor} projectId={projectId} />
          </TabsContent>
          <TabsContent value="otdr">
            <OTDRTab actor={actor} projectId={projectId} />
          </TabsContent>
          <TabsContent value="vfl">
            <VFLTab actor={actor} projectId={projectId} />
          </TabsContent>
          <TabsContent value="general">
            <GeneralTestsTab actor={actor} projectId={projectId} />
          </TabsContent>
          <TabsContent value="photos">
            <PhotosTab actor={actor} projectId={projectId} />
          </TabsContent>
          <TabsContent value="evidence">
            <EvidenceTab
              actor={actor}
              projectId={projectId}
              project={project}
            />
          </TabsContent>
        </Tabs>
      </main>
    </div>
  );
}
