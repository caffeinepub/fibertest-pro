import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Plus, Trash2 } from "lucide-react";
import { useState } from "react";
import type { OTDRRecord, backendInterface } from "../../backend.d";
import { FIBER_COLOR_OPTIONS, FiberColorSwatch } from "../FiberColorSwatch";
import { PassFailBadge } from "../PassFailBadge";
import { Button } from "../ui/button";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "../ui/dialog";
import { Input } from "../ui/input";
import { Label } from "../ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../ui/select";
import { Skeleton } from "../ui/skeleton";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "../ui/table";

const WAVELENGTHS = ["850nm", "1300nm", "1310nm", "1550nm", "1625nm"];

interface Props {
  actor: backendInterface;
  projectId: bigint;
}

const emptyForm = {
  fiberLabel: "",
  tubeColor: "blue",
  wavelength: "1310nm",
  distanceKm: "0",
  totalLoss: "0",
  maxReflectance: "0",
  eventCount: "0",
  passed: "true",
  testDate: "",
  testedBy: "",
  notes: "",
  fileReference: "",
};

export default function OTDRTab({ actor, projectId }: Props) {
  const qc = useQueryClient();
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState(emptyForm);

  const { data, isLoading } = useQuery({
    queryKey: ["otdr", String(projectId)],
    queryFn: () => actor.getOtdrRecordsByProject(projectId),
    enabled: !!actor,
  });

  const addMut = useMutation({
    mutationFn: (r: OTDRRecord) => actor.createOtdrRecord(r),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["otdr", String(projectId)] });
      setOpen(false);
      setForm(emptyForm);
    },
  });

  const delMut = useMutation({
    mutationFn: (id: bigint) => actor.deleteOtdrRecord(id),
    onSuccess: () =>
      qc.invalidateQueries({ queryKey: ["otdr", String(projectId)] }),
  });

  const handleAdd = () => {
    addMut.mutate({
      id: 0n,
      projectId,
      fiberLabel: form.fiberLabel,
      tubeColor: form.tubeColor,
      wavelength: form.wavelength,
      distanceKm: Number.parseFloat(form.distanceKm),
      totalLoss: Number.parseFloat(form.totalLoss),
      maxReflectance: Number.parseFloat(form.maxReflectance),
      eventCount: BigInt(form.eventCount),
      passed: form.passed === "true",
      testDate: form.testDate || new Date().toISOString().split("T")[0],
      testedBy: form.testedBy,
      notes: form.notes,
      fileReference: form.fileReference,
    });
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-4">
        <h3 className="font-semibold text-slate-900">OTDR Records</h3>
        <Button
          data-ocid="otdr.add_button"
          size="sm"
          onClick={() => setOpen(true)}
          className="bg-blue-600 hover:bg-blue-700"
        >
          <Plus className="w-4 h-4 mr-1" /> Add OTDR
        </Button>
      </div>

      {isLoading ? (
        <Skeleton className="h-40" />
      ) : data?.length === 0 ? (
        <div
          data-ocid="otdr.empty_state"
          className="text-center py-12 text-slate-400"
        >
          No OTDR records yet.
        </div>
      ) : (
        <div className="rounded-lg border bg-white overflow-x-auto">
          <Table data-ocid="otdr.table">
            <TableHeader>
              <TableRow>
                <TableHead>Fiber</TableHead>
                <TableHead>Color</TableHead>
                <TableHead>Wavelength</TableHead>
                <TableHead>Distance (km)</TableHead>
                <TableHead>Total Loss</TableHead>
                <TableHead>Max Refl.</TableHead>
                <TableHead>Events</TableHead>
                <TableHead>Result</TableHead>
                <TableHead>Date</TableHead>
                <TableHead>Technician</TableHead>
                <TableHead>File Ref</TableHead>
                <TableHead />
              </TableRow>
            </TableHeader>
            <TableBody>
              {data?.map((r, i) => (
                <TableRow key={String(r.id)}>
                  <TableCell className="font-medium">{r.fiberLabel}</TableCell>
                  <TableCell>
                    <FiberColorSwatch color={r.tubeColor} />
                    {r.tubeColor}
                  </TableCell>
                  <TableCell>{r.wavelength}</TableCell>
                  <TableCell>{r.distanceKm.toFixed(3)}</TableCell>
                  <TableCell>{r.totalLoss.toFixed(3)} dB</TableCell>
                  <TableCell>{r.maxReflectance.toFixed(1)} dB</TableCell>
                  <TableCell>{String(r.eventCount)}</TableCell>
                  <TableCell>
                    <PassFailBadge passed={r.passed} />
                  </TableCell>
                  <TableCell className="text-slate-500 text-sm">
                    {r.testDate}
                  </TableCell>
                  <TableCell className="text-slate-500 text-sm">
                    {r.testedBy}
                  </TableCell>
                  <TableCell className="text-slate-500 text-sm">
                    {r.fileReference || "—"}
                  </TableCell>
                  <TableCell>
                    <Button
                      data-ocid={`otdr.delete_button.${i + 1}`}
                      variant="ghost"
                      size="icon"
                      className="text-red-500 hover:bg-red-50"
                      onClick={() => delMut.mutate(r.id)}
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent data-ocid="otdr.dialog" className="max-w-xl">
          <DialogHeader>
            <DialogTitle>Add OTDR Record</DialogTitle>
          </DialogHeader>
          <div className="space-y-3 py-2">
            <div className="grid grid-cols-2 gap-3">
              <div>
                <Label>Fiber Label</Label>
                <Input
                  data-ocid="form.input"
                  value={form.fiberLabel}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, fiberLabel: e.target.value }))
                  }
                  placeholder="F1"
                />
              </div>
              <div>
                <Label>Tube Color</Label>
                <Select
                  value={form.tubeColor}
                  onValueChange={(v) =>
                    setForm((f) => ({ ...f, tubeColor: v }))
                  }
                >
                  <SelectTrigger data-ocid="form.select">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {FIBER_COLOR_OPTIONS.map((c) => (
                      <SelectItem key={c} value={c}>
                        <FiberColorSwatch color={c} />
                        {c}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div>
              <Label>Wavelength</Label>
              <Select
                value={form.wavelength}
                onValueChange={(v) => setForm((f) => ({ ...f, wavelength: v }))}
              >
                <SelectTrigger data-ocid="form.select">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {WAVELENGTHS.map((w) => (
                    <SelectItem key={w} value={w}>
                      {w}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="grid grid-cols-3 gap-3">
              <div>
                <Label>Distance (km)</Label>
                <Input
                  data-ocid="form.input"
                  type="number"
                  step="0.001"
                  value={form.distanceKm}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, distanceKm: e.target.value }))
                  }
                />
              </div>
              <div>
                <Label>Total Loss (dB)</Label>
                <Input
                  data-ocid="form.input"
                  type="number"
                  step="0.001"
                  value={form.totalLoss}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, totalLoss: e.target.value }))
                  }
                />
              </div>
              <div>
                <Label>Max Refl. (dB)</Label>
                <Input
                  data-ocid="form.input"
                  type="number"
                  step="0.1"
                  value={form.maxReflectance}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, maxReflectance: e.target.value }))
                  }
                />
              </div>
            </div>
            <div className="grid grid-cols-3 gap-3">
              <div>
                <Label>Events</Label>
                <Input
                  data-ocid="form.input"
                  type="number"
                  min="0"
                  value={form.eventCount}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, eventCount: e.target.value }))
                  }
                />
              </div>
              <div>
                <Label>Result</Label>
                <Select
                  value={form.passed}
                  onValueChange={(v) => setForm((f) => ({ ...f, passed: v }))}
                >
                  <SelectTrigger data-ocid="form.select">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="true">PASS</SelectItem>
                    <SelectItem value="false">FAIL</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label>Date</Label>
                <Input
                  data-ocid="form.input"
                  type="date"
                  value={form.testDate}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, testDate: e.target.value }))
                  }
                />
              </div>
            </div>
            <div>
              <Label>Technician</Label>
              <Input
                data-ocid="form.input"
                value={form.testedBy}
                onChange={(e) =>
                  setForm((f) => ({ ...f, testedBy: e.target.value }))
                }
              />
            </div>
            <div>
              <Label>File Reference</Label>
              <Input
                data-ocid="form.input"
                value={form.fileReference}
                onChange={(e) =>
                  setForm((f) => ({ ...f, fileReference: e.target.value }))
                }
                placeholder="OTDR trace file name"
              />
            </div>
            <div>
              <Label>Notes</Label>
              <Input
                data-ocid="form.input"
                value={form.notes}
                onChange={(e) =>
                  setForm((f) => ({ ...f, notes: e.target.value }))
                }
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
              onClick={handleAdd}
              disabled={addMut.isPending}
              className="bg-blue-600 hover:bg-blue-700"
            >
              Add
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
