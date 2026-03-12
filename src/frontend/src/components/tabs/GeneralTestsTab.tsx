import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Pencil, Plus, Trash2 } from "lucide-react";
import { useState } from "react";
import type { GeneralTest, backendInterface } from "../../backend.d";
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

const TEST_TYPES = [
  "insertion-loss",
  "return-loss",
  "continuity",
  "polarity",
  "end-face-inspection",
  "power-meter",
  "chromatic-dispersion",
  "pmd",
  "other",
];

interface Props {
  actor: backendInterface;
  projectId: bigint;
}

const emptyForm = {
  testType: "insertion-loss",
  fiberLabel: "",
  value: "0",
  unit: "dB",
  passed: "true",
  testDate: "",
  testedBy: "",
  notes: "",
};

export default function GeneralTestsTab({ actor, projectId }: Props) {
  const qc = useQueryClient();
  const [open, setOpen] = useState(false);
  const [editOpen, setEditOpen] = useState(false);
  const [editRecord, setEditRecord] = useState<GeneralTest | null>(null);
  const [editForm, setEditForm] = useState(emptyForm);
  const [form, setForm] = useState(emptyForm);

  const { data, isLoading } = useQuery({
    queryKey: ["general", String(projectId)],
    queryFn: () => actor.getGeneralTestsByProject(projectId),
    enabled: !!actor,
  });

  const addMut = useMutation({
    mutationFn: (r: GeneralTest) => actor.createGeneralTest(r),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["general", String(projectId)] });
      setOpen(false);
      setForm(emptyForm);
    },
  });

  const updateMut = useMutation({
    mutationFn: (r: GeneralTest) => actor.updateGeneralTest(r),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["general", String(projectId)] });
      setEditOpen(false);
      setEditRecord(null);
    },
  });

  const delMut = useMutation({
    mutationFn: (id: bigint) => actor.deleteGeneralTest(id),
    onSuccess: () =>
      qc.invalidateQueries({ queryKey: ["general", String(projectId)] }),
  });

  const handleAdd = () => {
    addMut.mutate({
      id: 0n,
      projectId,
      testType: form.testType,
      fiberLabel: form.fiberLabel,
      value: Number.parseFloat(form.value),
      unit: form.unit,
      passed: form.passed === "true",
      testDate: form.testDate || new Date().toISOString().split("T")[0],
      testedBy: form.testedBy,
      notes: form.notes,
    });
  };

  const openEdit = (r: GeneralTest) => {
    setEditRecord(r);
    setEditForm({
      testType: r.testType,
      fiberLabel: r.fiberLabel,
      value: String(r.value),
      unit: r.unit,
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
      testType: editForm.testType,
      fiberLabel: editForm.fiberLabel,
      value: Number.parseFloat(editForm.value),
      unit: editForm.unit,
      passed: editForm.passed === "true",
      testDate: editForm.testDate || new Date().toISOString().split("T")[0],
      testedBy: editForm.testedBy,
      notes: editForm.notes,
    });
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-4">
        <h3 className="font-semibold text-slate-900">General Tests</h3>
        <Button
          data-ocid="general.add_button"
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
          data-ocid="general.empty_state"
          className="text-center py-12 text-slate-400"
        >
          No general tests recorded yet.
        </div>
      ) : (
        <div className="rounded-lg border bg-white overflow-x-auto">
          <Table data-ocid="general.table">
            <TableHeader>
              <TableRow>
                <TableHead>Test Type</TableHead>
                <TableHead>Fiber</TableHead>
                <TableHead>Value</TableHead>
                <TableHead>Result</TableHead>
                <TableHead>Date</TableHead>
                <TableHead>Technician</TableHead>
                <TableHead>Notes</TableHead>
                <TableHead />
              </TableRow>
            </TableHeader>
            <TableBody>
              {data?.map((r, i) => (
                <TableRow key={String(r.id)}>
                  <TableCell className="font-medium capitalize">
                    {r.testType.replace(/-/g, " ")}
                  </TableCell>
                  <TableCell>{r.fiberLabel}</TableCell>
                  <TableCell>
                    {r.value} {r.unit}
                  </TableCell>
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
                    {r.notes || "—"}
                  </TableCell>
                  <TableCell>
                    <div className="flex gap-1">
                      <Button
                        data-ocid={`general.edit_button.${i + 1}`}
                        variant="ghost"
                        size="icon"
                        className="text-blue-500 hover:bg-blue-50"
                        onClick={() => openEdit(r)}
                      >
                        <Pencil className="w-4 h-4" />
                      </Button>
                      <Button
                        data-ocid={`general.delete_button.${i + 1}`}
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
        <DialogContent data-ocid="general.dialog">
          <DialogHeader>
            <DialogTitle>Add General Test</DialogTitle>
          </DialogHeader>
          <div className="space-y-3 py-2">
            <div>
              <Label>Test Type</Label>
              <Select
                value={form.testType}
                onValueChange={(v) => setForm((f) => ({ ...f, testType: v }))}
              >
                <SelectTrigger data-ocid="form.select">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {TEST_TYPES.map((t) => (
                    <SelectItem key={t} value={t} className="capitalize">
                      {t.replace(/-/g, " ")}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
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
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <Label>Value</Label>
                  <Input
                    data-ocid="form.input"
                    type="number"
                    step="0.001"
                    value={form.value}
                    onChange={(e) =>
                      setForm((f) => ({ ...f, value: e.target.value }))
                    }
                  />
                </div>
                <div>
                  <Label>Unit</Label>
                  <Input
                    data-ocid="form.input"
                    value={form.unit}
                    onChange={(e) =>
                      setForm((f) => ({ ...f, unit: e.target.value }))
                    }
                    placeholder="dB"
                  />
                </div>
              </div>
            </div>
            <div className="grid grid-cols-3 gap-3">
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
        <DialogContent data-ocid="general.edit.dialog">
          <DialogHeader>
            <DialogTitle>Edit General Test</DialogTitle>
          </DialogHeader>
          <div className="space-y-3 py-2">
            <div>
              <Label>Test Type</Label>
              <Select
                value={editForm.testType}
                onValueChange={(v) =>
                  setEditForm((f) => ({ ...f, testType: v }))
                }
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {TEST_TYPES.map((t) => (
                    <SelectItem key={t} value={t} className="capitalize">
                      {t.replace(/-/g, " ")}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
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
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <Label>Value</Label>
                  <Input
                    type="number"
                    step="0.001"
                    value={editForm.value}
                    onChange={(e) =>
                      setEditForm((f) => ({ ...f, value: e.target.value }))
                    }
                  />
                </div>
                <div>
                  <Label>Unit</Label>
                  <Input
                    value={editForm.unit}
                    onChange={(e) =>
                      setEditForm((f) => ({ ...f, unit: e.target.value }))
                    }
                    placeholder="dB"
                  />
                </div>
              </div>
            </div>
            <div className="grid grid-cols-3 gap-3">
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
              data-ocid="general.edit.cancel_button"
              variant="outline"
              onClick={() => setEditOpen(false)}
            >
              Cancel
            </Button>
            <Button
              data-ocid="general.edit.save_button"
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
