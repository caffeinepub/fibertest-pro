import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Pencil, Plus, Trash2 } from "lucide-react";
import { useState } from "react";
import type { LossTest, backendInterface } from "../../backend.d";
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
  directionAB: "0",
  directionBA: "0",
  passFailThreshold: "0.5",
  passed: "true",
  testDate: "",
  testedBy: "",
  notes: "",
};

export default function LossTab({ actor, projectId }: Props) {
  const qc = useQueryClient();
  const [open, setOpen] = useState(false);
  const [editOpen, setEditOpen] = useState(false);
  const [editRecord, setEditRecord] = useState<LossTest | null>(null);
  const [editForm, setEditForm] = useState(emptyForm);
  const [form, setForm] = useState(emptyForm);

  const { data, isLoading } = useQuery({
    queryKey: ["loss", String(projectId)],
    queryFn: () => actor.getLossTestsByProject(projectId),
    enabled: !!actor,
  });

  const addMut = useMutation({
    mutationFn: (r: LossTest) => actor.createLossTest(r),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["loss", String(projectId)] });
      setOpen(false);
      setForm(emptyForm);
    },
  });

  const updateMut = useMutation({
    mutationFn: (r: LossTest) => actor.updateLossTest(r),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["loss", String(projectId)] });
      setEditOpen(false);
      setEditRecord(null);
    },
  });

  const delMut = useMutation({
    mutationFn: (id: bigint) => actor.deleteLossTest(id),
    onSuccess: () =>
      qc.invalidateQueries({ queryKey: ["loss", String(projectId)] }),
  });

  const handleAdd = () => {
    addMut.mutate({
      id: 0n,
      projectId,
      fiberLabel: form.fiberLabel,
      tubeColor: form.tubeColor,
      wavelength: form.wavelength,
      directionAB: Number.parseFloat(form.directionAB),
      directionBA: Number.parseFloat(form.directionBA),
      passFailThreshold: Number.parseFloat(form.passFailThreshold),
      passed: form.passed === "true",
      testDate: form.testDate || new Date().toISOString().split("T")[0],
      testedBy: form.testedBy,
      notes: form.notes,
    });
  };

  const openEdit = (r: LossTest) => {
    setEditRecord(r);
    setEditForm({
      fiberLabel: r.fiberLabel,
      tubeColor: r.tubeColor,
      wavelength: r.wavelength,
      directionAB: String(r.directionAB),
      directionBA: String(r.directionBA),
      passFailThreshold: String(r.passFailThreshold),
      passed: r.passed ? "true" : "false",
      testDate: r.testDate,
      testedBy: r.testedBy,
      notes: r.notes,
    });
    setEditOpen(true);
  };

  const handleUpdate = () => {
    if (!editRecord) return;
    updateMut.mutate({
      ...editRecord,
      fiberLabel: editForm.fiberLabel,
      tubeColor: editForm.tubeColor,
      wavelength: editForm.wavelength,
      directionAB: Number.parseFloat(editForm.directionAB),
      directionBA: Number.parseFloat(editForm.directionBA),
      passFailThreshold: Number.parseFloat(editForm.passFailThreshold),
      passed: editForm.passed === "true",
      testDate: editForm.testDate || new Date().toISOString().split("T")[0],
      testedBy: editForm.testedBy,
      notes: editForm.notes,
    });
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-4">
        <h3 className="font-semibold text-slate-900">Loss dB Measurements</h3>
        <Button
          data-ocid="loss.add_button"
          size="sm"
          onClick={() => setOpen(true)}
          className="bg-blue-600 hover:bg-blue-700"
        >
          <Plus className="w-4 h-4 mr-1" /> Add Test
        </Button>
      </div>

      {isLoading ? (
        <Skeleton className="h-40" />
      ) : data?.length === 0 ? (
        <div
          data-ocid="loss.empty_state"
          className="text-center py-12 text-slate-400"
        >
          No loss tests recorded yet.
        </div>
      ) : (
        <div className="rounded-lg border bg-white overflow-x-auto">
          <Table data-ocid="loss.table">
            <TableHeader>
              <TableRow>
                <TableHead>Fiber</TableHead>
                <TableHead>Color</TableHead>
                <TableHead>Wavelength</TableHead>
                <TableHead>A→B (dB)</TableHead>
                <TableHead>B→A (dB)</TableHead>
                <TableHead>Threshold</TableHead>
                <TableHead>Result</TableHead>
                <TableHead>Date</TableHead>
                <TableHead>Technician</TableHead>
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
                  <TableCell>{r.directionAB.toFixed(3)}</TableCell>
                  <TableCell>{r.directionBA.toFixed(3)}</TableCell>
                  <TableCell>{r.passFailThreshold.toFixed(3)}</TableCell>
                  <TableCell>
                    <PassFailBadge passed={r.passed} />
                  </TableCell>
                  <TableCell className="text-slate-500 text-sm">
                    {r.testDate}
                  </TableCell>
                  <TableCell className="text-slate-500 text-sm">
                    {r.testedBy}
                  </TableCell>
                  <TableCell>
                    <div className="flex gap-1">
                      <Button
                        data-ocid={`loss.edit_button.${i + 1}`}
                        variant="ghost"
                        size="icon"
                        className="text-blue-500 hover:bg-blue-50"
                        onClick={() => openEdit(r)}
                      >
                        <Pencil className="w-4 h-4" />
                      </Button>
                      <Button
                        data-ocid={`loss.delete_button.${i + 1}`}
                        variant="ghost"
                        size="icon"
                        className="text-red-500 hover:bg-red-50"
                        onClick={() => delMut.mutate(r.id)}
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}

      {/* Add Dialog */}
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent data-ocid="loss.dialog" className="max-w-lg">
          <DialogHeader>
            <DialogTitle>Add Loss dB Test</DialogTitle>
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
                <Label>A→B (dB)</Label>
                <Input
                  data-ocid="form.input"
                  type="number"
                  step="0.001"
                  value={form.directionAB}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, directionAB: e.target.value }))
                  }
                />
              </div>
              <div>
                <Label>B→A (dB)</Label>
                <Input
                  data-ocid="form.input"
                  type="number"
                  step="0.001"
                  value={form.directionBA}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, directionBA: e.target.value }))
                  }
                />
              </div>
              <div>
                <Label>Threshold</Label>
                <Input
                  data-ocid="form.input"
                  type="number"
                  step="0.001"
                  value={form.passFailThreshold}
                  onChange={(e) =>
                    setForm((f) => ({
                      ...f,
                      passFailThreshold: e.target.value,
                    }))
                  }
                />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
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

      {/* Edit Dialog */}
      <Dialog open={editOpen} onOpenChange={setEditOpen}>
        <DialogContent data-ocid="loss.edit.dialog" className="max-w-lg">
          <DialogHeader>
            <DialogTitle>Edit Loss dB Test</DialogTitle>
          </DialogHeader>
          <div className="space-y-3 py-2">
            <div className="grid grid-cols-2 gap-3">
              <div>
                <Label>Fiber Label</Label>
                <Input
                  value={editForm.fiberLabel}
                  onChange={(e) =>
                    setEditForm((f) => ({ ...f, fiberLabel: e.target.value }))
                  }
                  placeholder="F1"
                />
              </div>
              <div>
                <Label>Tube Color</Label>
                <Select
                  value={editForm.tubeColor}
                  onValueChange={(v) =>
                    setEditForm((f) => ({ ...f, tubeColor: v }))
                  }
                >
                  <SelectTrigger>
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
                value={editForm.wavelength}
                onValueChange={(v) =>
                  setEditForm((f) => ({ ...f, wavelength: v }))
                }
              >
                <SelectTrigger>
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
                <Label>A→B (dB)</Label>
                <Input
                  type="number"
                  step="0.001"
                  value={editForm.directionAB}
                  onChange={(e) =>
                    setEditForm((f) => ({ ...f, directionAB: e.target.value }))
                  }
                />
              </div>
              <div>
                <Label>B→A (dB)</Label>
                <Input
                  type="number"
                  step="0.001"
                  value={editForm.directionBA}
                  onChange={(e) =>
                    setEditForm((f) => ({ ...f, directionBA: e.target.value }))
                  }
                />
              </div>
              <div>
                <Label>Threshold</Label>
                <Input
                  type="number"
                  step="0.001"
                  value={editForm.passFailThreshold}
                  onChange={(e) =>
                    setEditForm((f) => ({
                      ...f,
                      passFailThreshold: e.target.value,
                    }))
                  }
                />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <Label>Result</Label>
                <Select
                  value={editForm.passed}
                  onValueChange={(v) =>
                    setEditForm((f) => ({ ...f, passed: v }))
                  }
                >
                  <SelectTrigger>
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
                  type="date"
                  value={editForm.testDate}
                  onChange={(e) =>
                    setEditForm((f) => ({ ...f, testDate: e.target.value }))
                  }
                />
              </div>
            </div>
            <div>
              <Label>Technician</Label>
              <Input
                value={editForm.testedBy}
                onChange={(e) =>
                  setEditForm((f) => ({ ...f, testedBy: e.target.value }))
                }
              />
            </div>
            <div>
              <Label>Notes</Label>
              <Input
                value={editForm.notes}
                onChange={(e) =>
                  setEditForm((f) => ({ ...f, notes: e.target.value }))
                }
              />
            </div>
          </div>
          <DialogFooter>
            <Button
              data-ocid="loss.edit.cancel_button"
              variant="outline"
              onClick={() => setEditOpen(false)}
            >
              Cancel
            </Button>
            <Button
              data-ocid="loss.edit.save_button"
              onClick={handleUpdate}
              disabled={updateMut.isPending}
              className="bg-blue-600 hover:bg-blue-700"
            >
              {updateMut.isPending ? "Saving..." : "Save Changes"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
