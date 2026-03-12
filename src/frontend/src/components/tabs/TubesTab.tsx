import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Pencil, Plus, Trash2 } from "lucide-react";
import { useState } from "react";
import type { TubeRecord, backendInterface } from "../../backend.d";
import { FIBER_COLOR_OPTIONS, FiberColorSwatch } from "../FiberColorSwatch";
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

export default function TubesTab({ actor, projectId }: Props) {
  const qc = useQueryClient();
  const [open, setOpen] = useState(false);
  const [editOpen, setEditOpen] = useState(false);
  const [editRecord, setEditRecord] = useState<TubeRecord | null>(null);
  const [editForm, setEditForm] = useState({
    tubeNumber: "1",
    tubeColor: "blue",
    fiberCount: "12",
    notes: "",
  });
  const [form, setForm] = useState({
    tubeNumber: "1",
    tubeColor: "blue",
    fiberCount: "12",
    notes: "",
  });

  const { data, isLoading } = useQuery({
    queryKey: ["tubes", String(projectId)],
    queryFn: () => actor.getTubeRecordsByProject(projectId),
    enabled: !!actor,
  });

  const addMut = useMutation({
    mutationFn: (r: TubeRecord) => actor.createTubeRecord(r),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["tubes", String(projectId)] });
      setOpen(false);
    },
  });

  const updateMut = useMutation({
    mutationFn: (r: TubeRecord) => actor.updateTubeRecord(r),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["tubes", String(projectId)] });
      setEditOpen(false);
      setEditRecord(null);
    },
  });

  const delMut = useMutation({
    mutationFn: (id: bigint) => actor.deleteTubeRecord(id),
    onSuccess: () =>
      qc.invalidateQueries({ queryKey: ["tubes", String(projectId)] }),
  });

  const handleAdd = () => {
    addMut.mutate({
      id: 0n,
      projectId,
      tubeNumber: BigInt(form.tubeNumber),
      tubeColor: form.tubeColor,
      fiberCount: BigInt(form.fiberCount),
      notes: form.notes,
    });
  };

  const openEdit = (r: TubeRecord) => {
    setEditRecord(r);
    setEditForm({
      tubeNumber: String(r.tubeNumber),
      tubeColor: r.tubeColor,
      fiberCount: String(r.fiberCount),
      notes: r.notes,
    });
    setEditOpen(true);
  };

  const handleUpdate = () => {
    if (!editRecord) return;
    updateMut.mutate({
      ...editRecord,
      tubeNumber: BigInt(editForm.tubeNumber),
      tubeColor: editForm.tubeColor,
      fiberCount: BigInt(editForm.fiberCount),
      notes: editForm.notes,
    });
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-4">
        <h3 className="font-semibold text-slate-900">Tubes & Fiber Colors</h3>
        <Button
          data-ocid="tubes.add_button"
          size="sm"
          onClick={() => setOpen(true)}
          className="bg-blue-600 hover:bg-blue-700"
        >
          <Plus className="w-4 h-4 mr-1" /> Add Tube
        </Button>
      </div>

      {isLoading ? (
        <Skeleton className="h-40" />
      ) : data?.length === 0 ? (
        <div
          data-ocid="tubes.empty_state"
          className="text-center py-12 text-slate-400"
        >
          No tube records yet.
        </div>
      ) : (
        <div className="rounded-lg border bg-white overflow-x-auto">
          <Table data-ocid="tubes.table">
            <TableHeader>
              <TableRow>
                <TableHead>Tube #</TableHead>
                <TableHead>Color</TableHead>
                <TableHead>Fiber Count</TableHead>
                <TableHead>Notes</TableHead>
                <TableHead />
              </TableRow>
            </TableHeader>
            <TableBody>
              {data?.map((r, i) => (
                <TableRow key={String(r.id)} data-ocid="tubes.row">
                  <TableCell className="font-medium">
                    {String(r.tubeNumber)}
                  </TableCell>
                  <TableCell>
                    <FiberColorSwatch color={r.tubeColor} />
                    {r.tubeColor}
                  </TableCell>
                  <TableCell>{String(r.fiberCount)}</TableCell>
                  <TableCell className="text-slate-500 text-sm">
                    {r.notes || "—"}
                  </TableCell>
                  <TableCell>
                    <div className="flex gap-1">
                      <Button
                        data-ocid={`tubes.edit_button.${i + 1}`}
                        variant="ghost"
                        size="icon"
                        className="text-blue-500 hover:bg-blue-50"
                        onClick={() => openEdit(r)}
                      >
                        <Pencil className="w-4 h-4" />
                      </Button>
                      <Button
                        data-ocid={`tubes.delete_button.${i + 1}`}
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
        <DialogContent data-ocid="tubes.dialog">
          <DialogHeader>
            <DialogTitle>Add Tube Record</DialogTitle>
          </DialogHeader>
          <div className="space-y-3 py-2">
            <div className="grid grid-cols-2 gap-3">
              <div>
                <Label>Tube Number</Label>
                <Input
                  data-ocid="form.input"
                  type="number"
                  min="1"
                  value={form.tubeNumber}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, tubeNumber: e.target.value }))
                  }
                />
              </div>
              <div>
                <Label>Fiber Count</Label>
                <Input
                  data-ocid="form.input"
                  type="number"
                  min="1"
                  value={form.fiberCount}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, fiberCount: e.target.value }))
                  }
                />
              </div>
            </div>
            <div>
              <Label>Tube Color</Label>
              <Select
                value={form.tubeColor}
                onValueChange={(v) => setForm((f) => ({ ...f, tubeColor: v }))}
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
        <DialogContent data-ocid="tubes.edit.dialog">
          <DialogHeader>
            <DialogTitle>Edit Tube Record</DialogTitle>
          </DialogHeader>
          <div className="space-y-3 py-2">
            <div className="grid grid-cols-2 gap-3">
              <div>
                <Label>Tube Number</Label>
                <Input
                  type="number"
                  min="1"
                  value={editForm.tubeNumber}
                  onChange={(e) =>
                    setEditForm((f) => ({ ...f, tubeNumber: e.target.value }))
                  }
                />
              </div>
              <div>
                <Label>Fiber Count</Label>
                <Input
                  type="number"
                  min="1"
                  value={editForm.fiberCount}
                  onChange={(e) =>
                    setEditForm((f) => ({ ...f, fiberCount: e.target.value }))
                  }
                />
              </div>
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
              data-ocid="tubes.edit.cancel_button"
              variant="outline"
              onClick={() => setEditOpen(false)}
            >
              Cancel
            </Button>
            <Button
              data-ocid="tubes.edit.save_button"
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
