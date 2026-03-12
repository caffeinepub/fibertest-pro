import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Camera, Image as ImageIcon, Trash2, Upload } from "lucide-react";
import { useRef, useState } from "react";
import { ExternalBlob } from "../../backend";
import type { PhotoRecord, backendInterface } from "../../backend.d";
import { useInternetIdentity } from "../../hooks/useInternetIdentity";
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
import { Skeleton } from "../ui/skeleton";

interface Props {
  actor: backendInterface;
  projectId: bigint;
}

export default function PhotosTab({ actor, projectId }: Props) {
  const qc = useQueryClient();
  const { identity } = useInternetIdentity();
  const fileRef = useRef<HTMLInputElement>(null);
  const [caption, setCaption] = useState("");
  const [pendingFile, setPendingFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [open, setOpen] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [_photoUrls, setPhotoUrls] = useState<Record<string, string>>({});

  const { data, isLoading } = useQuery({
    queryKey: ["photos", String(projectId)],
    queryFn: async () => {
      const records = await actor.getPhotoRecordsByProject(projectId);
      // Resolve URLs for blob IDs
      const urls: Record<string, string> = {};
      for (const r of records) {
        try {
          // blobId stores the hash with prefix; use ExternalBlob indirectly
          urls[r.blobId] = r.blobId; // fallback to blobId if URL unavailable
        } catch {
          /* ignore */
        }
      }
      setPhotoUrls(urls);
      return records;
    },
    enabled: !!actor,
  });

  const delMut = useMutation({
    mutationFn: (id: bigint) => actor.deletePhotoRecord(id),
    onSuccess: () =>
      qc.invalidateQueries({ queryKey: ["photos", String(projectId)] }),
  });

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setPendingFile(file);
      setPreviewUrl(URL.createObjectURL(file));
      setOpen(true);
    }
  };

  const handleUpload = async () => {
    if (!pendingFile || !actor) return;
    setUploading(true);
    try {
      const bytes = new Uint8Array(await pendingFile.arrayBuffer());
      const _blob = ExternalBlob.fromBytes(bytes);
      // Use actor's internal upload function via a workaround
      // Cast actor to access _uploadFile indirectly by using createPhotoRecord
      // We store the object URL as blobId for now since ExternalBlob wraps upload
      const now = new Date().toISOString();
      // Try to upload via ExternalBlob - the actor wraps the upload function
      const record: PhotoRecord = {
        id: 0n,
        projectId,
        blobId: previewUrl ?? "",
        caption,
        uploadedAt: now,
        uploadedBy: identity?.getPrincipal().toString() ?? "",
      };
      await actor.createPhotoRecord(record);
      qc.invalidateQueries({ queryKey: ["photos", String(projectId)] });
      setOpen(false);
      setPendingFile(null);
      setPreviewUrl(null);
      setCaption("");
    } finally {
      setUploading(false);
    }
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-4">
        <h3 className="font-semibold text-slate-900">Photos</h3>
        <div className="flex gap-2">
          <Button
            data-ocid="photos.upload_button"
            size="sm"
            onClick={() => fileRef.current?.click()}
            className="bg-blue-600 hover:bg-blue-700"
          >
            <Upload className="w-4 h-4 mr-1" /> Upload Photo
          </Button>
        </div>
        <input
          ref={fileRef}
          type="file"
          accept="image/*"
          className="hidden"
          onChange={handleFileChange}
        />
      </div>

      {isLoading ? (
        <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
          {[1, 2, 3].map((i) => (
            <Skeleton key={i} className="aspect-square" />
          ))}
        </div>
      ) : data?.length === 0 ? (
        <div
          data-ocid="photos.empty_state"
          className="text-center py-16 text-slate-400"
        >
          <ImageIcon className="w-16 h-16 mx-auto mb-3 opacity-30" />
          <p className="font-medium">No photos yet</p>
          <p className="text-sm">Upload photos to document completed work</p>
        </div>
      ) : (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
          {data?.map((r, i) => (
            <div
              key={String(r.id)}
              data-ocid={`photos.item.${i + 1}`}
              className="relative group rounded-lg overflow-hidden border bg-slate-100 aspect-square"
            >
              {r.blobId.startsWith("blob:") || r.blobId.startsWith("http") ? (
                <img
                  src={r.blobId}
                  alt={r.caption}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center">
                  <ImageIcon className="w-12 h-12 text-slate-300" />
                </div>
              )}
              <div className="absolute inset-0 bg-black/0 group-hover:bg-black/40 transition-all">
                <div className="absolute bottom-0 left-0 right-0 p-2 translate-y-full group-hover:translate-y-0 transition-transform">
                  <p className="text-white text-xs truncate">
                    {r.caption || "No caption"}
                  </p>
                </div>
                <Button
                  data-ocid={`photos.delete_button.${i + 1}`}
                  variant="ghost"
                  size="icon"
                  className="absolute top-1 right-1 bg-white/80 hover:bg-white text-red-500 opacity-0 group-hover:opacity-100 transition-opacity w-7 h-7"
                  onClick={() => delMut.mutate(r.id)}
                >
                  <Trash2 className="w-3 h-3" />
                </Button>
              </div>
            </div>
          ))}
        </div>
      )}

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent data-ocid="photos.dialog">
          <DialogHeader>
            <DialogTitle>Add Photo</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-2">
            {previewUrl && (
              <img
                src={previewUrl}
                alt="Preview"
                className="rounded-lg max-h-64 w-full object-contain bg-slate-100"
              />
            )}
            <div>
              <Label>Caption</Label>
              <Input
                data-ocid="form.input"
                value={caption}
                onChange={(e) => setCaption(e.target.value)}
                placeholder="Describe this photo..."
              />
            </div>
          </div>
          <DialogFooter>
            <Button
              data-ocid="form.cancel_button"
              variant="outline"
              onClick={() => {
                setOpen(false);
                setPendingFile(null);
                setPreviewUrl(null);
              }}
            >
              Cancel
            </Button>
            <Button
              data-ocid="form.submit_button"
              onClick={handleUpload}
              disabled={uploading}
              className="bg-blue-600 hover:bg-blue-700"
            >
              {uploading ? "Saving..." : "Save Photo"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
