import { useQuery } from "@tanstack/react-query";
import {
  Cable,
  Calendar,
  CheckCircle,
  MapPin,
  Printer,
  User,
  XCircle,
} from "lucide-react";
import type { Project, backendInterface } from "../../backend.d";
import { FiberColorSwatch } from "../FiberColorSwatch";
import { PassFailBadge, VFLResultBadge } from "../PassFailBadge";
import { Button } from "../ui/button";
import { Skeleton } from "../ui/skeleton";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "../ui/table";

interface Props {
  actor: backendInterface;
  projectId: bigint;
  project: Project;
}

export default function EvidenceTab({ actor, projectId, project }: Props) {
  const pid = String(projectId);
  const { data: summary, isLoading: loadingS } = useQuery({
    queryKey: ["summary", pid],
    queryFn: () => actor.getProjectSummary(projectId),
  });
  const { data: tubes } = useQuery({
    queryKey: ["tubes", pid],
    queryFn: () => actor.getTubeRecordsByProject(projectId),
  });
  const { data: loss } = useQuery({
    queryKey: ["loss", pid],
    queryFn: () => actor.getLossTestsByProject(projectId),
  });
  const { data: otdr } = useQuery({
    queryKey: ["otdr", pid],
    queryFn: () => actor.getOtdrRecordsByProject(projectId),
  });
  const { data: vfl } = useQuery({
    queryKey: ["vfl", pid],
    queryFn: () => actor.getVflRecordsByProject(projectId),
  });
  const { data: general } = useQuery({
    queryKey: ["general", pid],
    queryFn: () => actor.getGeneralTestsByProject(projectId),
  });
  const { data: photos } = useQuery({
    queryKey: ["photos", pid],
    queryFn: () => actor.getPhotoRecordsByProject(projectId),
  });

  if (loadingS) return <Skeleton className="h-80" />;

  const totalTests =
    Number(summary?.lossTestCount ?? 0) +
    Number(summary?.otdrRecordCount ?? 0) +
    Number(summary?.vflRecordCount ?? 0) +
    Number(summary?.generalTestCount ?? 0);
  const totalPass =
    Number(summary?.lossTestPassCount ?? 0) +
    Number(summary?.otdrRecordPassCount ?? 0) +
    Number(summary?.vflRecordPassCount ?? 0) +
    Number(summary?.generalTestPassCount ?? 0);
  const totalFail =
    Number(summary?.lossTestFailCount ?? 0) +
    Number(summary?.otdrRecordFailCount ?? 0) +
    Number(summary?.vflRecordFailCount ?? 0) +
    Number(summary?.generalTestFailCount ?? 0);

  return (
    <div>
      <div className="flex items-center justify-between mb-6 print:hidden">
        <h3 className="font-semibold text-slate-900 text-lg">
          Evidence of Completion
        </h3>
        <Button
          data-ocid="evidence.print_button"
          onClick={() => window.print()}
          variant="outline"
        >
          <Printer className="w-4 h-4 mr-2" /> Print / Export PDF
        </Button>
      </div>

      <div className="print-content space-y-8">
        {/* Project Summary */}
        <div className="bg-slate-900 text-white rounded-xl p-6 print:bg-slate-100 print:text-slate-900 print:border">
          <h2 className="text-2xl font-bold mb-1">{project.name}</h2>
          <div className="flex flex-wrap gap-4 text-sm text-slate-300 print:text-slate-600 mt-2">
            {project.location && (
              <span className="flex items-center gap-1">
                <MapPin className="w-3 h-3" /> {project.location}
              </span>
            )}
            <span className="flex items-center gap-1">
              <Calendar className="w-3 h-3" /> {project.date}
            </span>
            <span className="flex items-center gap-1">
              <Cable className="w-3 h-3" /> {project.cableType}
            </span>
            {project.technicianName && (
              <span className="flex items-center gap-1">
                <User className="w-3 h-3" /> {project.technicianName}
              </span>
            )}
          </div>
          {project.description && (
            <p className="mt-3 text-slate-300 print:text-slate-600 text-sm">
              {project.description}
            </p>
          )}
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="bg-white rounded-lg border p-4 text-center">
            <p className="text-3xl font-bold text-slate-900">{totalTests}</p>
            <p className="text-sm text-slate-500 mt-1">Total Tests</p>
          </div>
          <div className="bg-green-50 rounded-lg border border-green-200 p-4 text-center">
            <p className="text-3xl font-bold text-green-700">{totalPass}</p>
            <p className="text-sm text-green-600 mt-1 flex items-center justify-center gap-1">
              <CheckCircle className="w-3 h-3" /> Passed
            </p>
          </div>
          <div className="bg-red-50 rounded-lg border border-red-200 p-4 text-center">
            <p className="text-3xl font-bold text-red-700">{totalFail}</p>
            <p className="text-sm text-red-600 mt-1 flex items-center justify-center gap-1">
              <XCircle className="w-3 h-3" /> Failed
            </p>
          </div>
          <div className="bg-blue-50 rounded-lg border border-blue-200 p-4 text-center">
            <p className="text-3xl font-bold text-blue-700">
              {Number(summary?.photoRecordCount ?? 0)}
            </p>
            <p className="text-sm text-blue-600 mt-1">Photos</p>
          </div>
        </div>

        {/* Per-category breakdown */}
        <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
          {[
            {
              label: "Loss dB",
              count: summary?.lossTestCount,
              pass: summary?.lossTestPassCount,
              fail: summary?.lossTestFailCount,
            },
            {
              label: "OTDR",
              count: summary?.otdrRecordCount,
              pass: summary?.otdrRecordPassCount,
              fail: summary?.otdrRecordFailCount,
            },
            {
              label: "VFL",
              count: summary?.vflRecordCount,
              pass: summary?.vflRecordPassCount,
              fail: summary?.vflRecordFailCount,
            },
            {
              label: "General Tests",
              count: summary?.generalTestCount,
              pass: summary?.generalTestPassCount,
              fail: summary?.generalTestFailCount,
            },
            {
              label: "Tubes",
              count: summary?.tubeRecordCount,
              pass: null,
              fail: null,
            },
          ].map((s) => (
            <div
              key={s.label}
              className="bg-white rounded-lg border p-3 text-sm"
            >
              <p className="font-semibold text-slate-700">{s.label}</p>
              <p className="text-2xl font-bold text-slate-900">
                {String(s.count ?? 0)}
              </p>
              {s.pass !== null && (
                <p className="text-xs text-slate-500 mt-1">
                  <span className="text-green-600">
                    {String(s.pass ?? 0)} pass
                  </span>{" "}
                  /{" "}
                  <span className="text-red-600">
                    {String(s.fail ?? 0)} fail
                  </span>
                </p>
              )}
            </div>
          ))}
        </div>

        {/* Tubes */}
        {(tubes?.length ?? 0) > 0 && (
          <section>
            <h4 className="font-semibold text-slate-800 mb-2">
              Tubes & Fiber Colors
            </h4>
            <div className="rounded-lg border bg-white overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Tube #</TableHead>
                    <TableHead>Color</TableHead>
                    <TableHead>Fiber Count</TableHead>
                    <TableHead>Notes</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {tubes?.map((r) => (
                    <TableRow key={String(r.id)}>
                      <TableCell>{String(r.tubeNumber)}</TableCell>
                      <TableCell>
                        <FiberColorSwatch color={r.tubeColor} />
                        {r.tubeColor}
                      </TableCell>
                      <TableCell>{String(r.fiberCount)}</TableCell>
                      <TableCell className="text-slate-500">
                        {r.notes || "—"}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </section>
        )}

        {/* Loss Tests */}
        {(loss?.length ?? 0) > 0 && (
          <section>
            <h4 className="font-semibold text-slate-800 mb-2">Loss dB Tests</h4>
            <div className="rounded-lg border bg-white overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Fiber</TableHead>
                    <TableHead>Color</TableHead>
                    <TableHead>Wavelength</TableHead>
                    <TableHead>A→B</TableHead>
                    <TableHead>B→A</TableHead>
                    <TableHead>Threshold</TableHead>
                    <TableHead>Result</TableHead>
                    <TableHead>Date</TableHead>
                    <TableHead>Technician</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {loss?.map((r) => (
                    <TableRow key={String(r.id)}>
                      <TableCell>{r.fiberLabel}</TableCell>
                      <TableCell>
                        <FiberColorSwatch color={r.tubeColor} />
                        {r.tubeColor}
                      </TableCell>
                      <TableCell>{r.wavelength}</TableCell>
                      <TableCell>{r.directionAB.toFixed(3)}</TableCell>
                      <TableCell>{r.directionBA.toFixed(3)}</TableCell>
                      <TableCell>{r.passFailThreshold.toFixed(3)}</TableCell>
                      <TableCell>
                        <PassFailBadge passed={r.passed} />
                      </TableCell>
                      <TableCell>{r.testDate}</TableCell>
                      <TableCell>{r.testedBy}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </section>
        )}

        {/* OTDR */}
        {(otdr?.length ?? 0) > 0 && (
          <section>
            <h4 className="font-semibold text-slate-800 mb-2">OTDR Records</h4>
            <div className="rounded-lg border bg-white overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Fiber</TableHead>
                    <TableHead>Color</TableHead>
                    <TableHead>Wavelength</TableHead>
                    <TableHead>Distance</TableHead>
                    <TableHead>Total Loss</TableHead>
                    <TableHead>Events</TableHead>
                    <TableHead>Result</TableHead>
                    <TableHead>Date</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {otdr?.map((r) => (
                    <TableRow key={String(r.id)}>
                      <TableCell>{r.fiberLabel}</TableCell>
                      <TableCell>
                        <FiberColorSwatch color={r.tubeColor} />
                        {r.tubeColor}
                      </TableCell>
                      <TableCell>{r.wavelength}</TableCell>
                      <TableCell>{r.distanceKm.toFixed(3)} km</TableCell>
                      <TableCell>{r.totalLoss.toFixed(3)} dB</TableCell>
                      <TableCell>{String(r.eventCount)}</TableCell>
                      <TableCell>
                        <PassFailBadge passed={r.passed} />
                      </TableCell>
                      <TableCell>{r.testDate}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </section>
        )}

        {/* VFL */}
        {(vfl?.length ?? 0) > 0 && (
          <section>
            <h4 className="font-semibold text-slate-800 mb-2">VFL Records</h4>
            <div className="rounded-lg border bg-white overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Fiber</TableHead>
                    <TableHead>Color</TableHead>
                    <TableHead>Result</TableHead>
                    <TableHead>Fault Location</TableHead>
                    <TableHead>Date</TableHead>
                    <TableHead>Technician</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {vfl?.map((r) => (
                    <TableRow key={String(r.id)}>
                      <TableCell>{r.fiberLabel}</TableCell>
                      <TableCell>
                        <FiberColorSwatch color={r.tubeColor} />
                        {r.tubeColor}
                      </TableCell>
                      <TableCell>
                        <VFLResultBadge result={r.result} />
                      </TableCell>
                      <TableCell>{r.faultLocation || "—"}</TableCell>
                      <TableCell>{r.testDate}</TableCell>
                      <TableCell>{r.testedBy}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </section>
        )}

        {/* General Tests */}
        {(general?.length ?? 0) > 0 && (
          <section>
            <h4 className="font-semibold text-slate-800 mb-2">General Tests</h4>
            <div className="rounded-lg border bg-white overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Test Type</TableHead>
                    <TableHead>Fiber</TableHead>
                    <TableHead>Value</TableHead>
                    <TableHead>Result</TableHead>
                    <TableHead>Date</TableHead>
                    <TableHead>Technician</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {general?.map((r) => (
                    <TableRow key={String(r.id)}>
                      <TableCell className="capitalize">
                        {r.testType.replace(/-/g, " ")}
                      </TableCell>
                      <TableCell>{r.fiberLabel}</TableCell>
                      <TableCell>
                        {r.value} {r.unit}
                      </TableCell>
                      <TableCell>
                        <PassFailBadge passed={r.passed} />
                      </TableCell>
                      <TableCell>{r.testDate}</TableCell>
                      <TableCell>{r.testedBy}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </section>
        )}

        {/* Photos */}
        {(photos?.length ?? 0) > 0 && (
          <section>
            <h4 className="font-semibold text-slate-800 mb-2">
              Photos ({photos?.length})
            </h4>
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
              {photos?.map((r) => (
                <div
                  key={String(r.id)}
                  className="rounded-lg overflow-hidden border bg-slate-100 aspect-square"
                >
                  {r.blobId.startsWith("blob:") ||
                  r.blobId.startsWith("http") ? (
                    <img
                      src={r.blobId}
                      alt={r.caption}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="w-full h-full flex flex-col items-center justify-center text-slate-400 text-xs p-2 text-center">
                      <span className="text-lg">📷</span>
                      <span>{r.caption || "Photo"}</span>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </section>
        )}
      </div>

      <style>{`
        @media print {
          .print\\:hidden { display: none !important; }
          header, nav { display: none !important; }
          body { font-size: 12px; }
        }
      `}</style>
    </div>
  );
}
