import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Pencil, Plus, Trash2 } from "lucide-react";
import { useState } from "react";
import type { VFLRecord, backendInterface } from "../../backend.d";
import { FIBER_COLOR_OPTIONS, FiberColorSwatch } from "../FiberColorSwatch";
import { VFLResultBadge } from "../PassFailBadge";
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

interface Props {
  actor: backendInterface;
  projectId: bigint;
}

const emptyForm = {
  fiberLabel: "",
  tubeColor: "blue",
  result: "pass",
  faultLocation: "",
  testDate: "",
  testedBy: "",
  notes: "",
};

export default function VFLTab({ actor, projectId }: Props) {
  const qc = useQueryClient();
  const [open, setOpen] = useState(false);
  const [editOpen, setEditOpen] = useState(false);
  const [editRecord, setEditRecord] = useState<VFLRecord | null>(null);
  const [editForm, setEditForm] = useState(emptyForm);
  const [form, setForm] = useState(emptyForm);

  const { data, isLoading } = useQuery({
    queryKey: ["vfl", String(projectId)],
    queryFn: () => actor.getVflRecordsByProject(projectId),
    enabled: !!actor,
  });

  const addMut = useMutation({
    mutationFn: (r: VFLRecord) => actor.createVflRecord(r),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["vfl", String(projectId)] });
      setOpen(false);
      setForm(emptyForm);
    },
  });

  const updateMut = useMutation({
    mutationFn: (r: VFLRecord) => actor.updateVflRecord(r),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["vfl", String(projectId)] });
      setEditOpen(false);
      setEditRecord(null);
    },
  });

  const delMut = useMutation({
    mutationFn: (id: bigint) => actor.deleteVflRecord(id),
    onSuccess: () =>
      qc.invalidateQueries({ queryKey: ["vfl", String(projectId)] }),
  });

  const handleAdd = () => {
    addMut.mutate({
      id: 0n,
      projectId,
      fiberLabel: form.fiberLabel,
      tubeColor: form.tubeColor,
      result: form.result,
      faultLocation: form.faultLocation,
      testDate: form.testDate || new Date().toISOString().split("T")[0],
      testedBy: form.testedBy,
      notes: form.notes,
    });
  };

  const openEdit = (r: VFLRecord) => {
    setEditRecord(r);
    setEditForm({
      fiberLabel: r.fiberLabel,
      tubeColor: r.tubeColor,
      result: r.result,
      faultLocation: r.faultLocation,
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
      result: editForm.result,
      faultLocation: editForm.faultLocation,
      testDate: editForm.testDate || new Date().toISOString().split("T")[0],
      testedBy: editForm.testedBy,
      notes: editForm.notes,
    });
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-4">
        <h3 className="font-semibold text-slate-900">VFL Records</h3>
        <Button
          data-ocid="vfl.add_button"
          size="sm"
          onClick={() => setOpen(true)}
          className="bg-blue-600 hover:bg-blue-700"
        >
          <Plus className="w-4 h-4 mr-1" /> Add VFL
        </Button>
      </div>

      {isLoading ? (
        <Skeleton className="h-40" />
      ) : data?.length === 0 ? (
        <div
          data-ocid="vfl.empty_state"
          className="text-center py-12 text-slate-400"
        >
          No VFL records yet.
        </div>
      ) : (
        <div className="rounded-lg border bg-white overflow-x-auto">
          <Table data-ocid="vfl.table">
            <TableHeader>
              <TableRow>
                <TableHead>Fiber</TableHead>
                <TableHead>Color</TableHead>
                <TableHead>Result</TableHead>
                <TableHead>Fault Location</TableHead>
                <TableHead>Date</TableHead>
                <TableHead>Technician</TableHead>
                <TableHead>Notes</TableHead>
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
                  <TableCell>
                    <VFLResultBadge result={r.result} />
                  </TableCell>
                  <TableCell className="text-slate-500 text-sm">
                    {r.faultLocation || "—"}
                  </TableCell>
                  <TableCell className="text-slate-500 text-sm">
                    {r.testDate}
                  </TableCell>
                  <TableCell className="text-slate-500 text-sm">
                    {r.testedBy}
                  </TableCell>
                  <TableCell className="text-slate-500 text-sm">
                    {r.notes || "—"}
                  </TableCell>
                  <TableCell>
                    <div className="flex gap-1">
                      <Button
                        data-ocid={`vfl.edit_button.${i + 1}`}
                        variant="ghost"
                        size="icon"
                        className="text-blue-500 hover:bg-blue-50"
                        onClick={() => openEdit(r)}
                      >
                        <Pencil className="w-4 h-4" />
                      </Button>
                      <Button
                        data-ocid={`vfl.delete_button.${i + 1}`}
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
        <DialogContent data-ocid="vfl.dialog">
          <DialogHeader>
            <DialogTitle>Add VFL Record</DialogTitle>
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
              <Label>Result</Label>
              <Select
                value={form.result}
                onValueChange={(v) => setForm((f) => ({ ...f, result: v }))}
              >
                <SelectTrigger data-ocid="form.select">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="pass">Pass</SelectItem>
                  <SelectItem value="fault">Fault</SelectItem>
                  <SelectItem value="bend">Bend</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label>Fault Location</Label>
              <Input
                data-ocid="form.input"
                value={form.faultLocation}
                onChange={(e) =>
                  setForm((f) => ({ ...f, faultLocation: e.target.value }))
                }
                placeholder="e.g. 45m from end A"
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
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
        <DialogContent data-ocid="vfl.edit.dialog">
          <DialogHeader>
            <DialogTitle>Edit VFL Record</DialogTitle>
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
              <Label>Result</Label>
              <Select
                value={editForm.result}
                onValueChange={(v) => setEditForm((f) => ({ ...f, result: v }))}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="pass">Pass</SelectItem>
                  <SelectItem value="fault">Fault</SelectItem>
                  <SelectItem value="bend">Bend</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label>Fault Location</Label>
              <Input
                value={editForm.faultLocation}
                onChange={(e) =>
                  setEditForm((f) => ({ ...f, faultLocation: e.target.value }))
                }
                placeholder="e.g. 45m from end A"
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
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
              <div>
                <Label>Technician</Label>
                <Input
                  value={editForm.testedBy}
                  onChange={(e) =>
                    setEditForm((f) => ({ ...f, testedBy: e.target.value }))
                  }
                />
              </div>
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
              data-ocid="vfl.edit.cancel_button"
              variant="outline"
              onClick={() => setEditOpen(false)}
            >
              Cancel
            </Button>
            <Button
              data-ocid="vfl.edit.save_button"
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
