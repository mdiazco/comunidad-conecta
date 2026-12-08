import React, { useRef, useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Upload, Loader2, Camera, Video, X } from 'lucide-react';
import { toast } from 'sonner';
import VideoRecorderDialog from '@/components/evidence/VideoRecorderDialog';

const ALLOWED_TYPES = ['jpg', 'jpeg', 'png', 'webp', 'heic', 'pdf', 'mp4', 'webm', 'mov'];

export default function EvidenceUpload({ taskId, communityId, userName }) {
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState(null);
  const [comment, setComment] = useState('');
  const [uploading, setUploading] = useState(false);
  const [recorderOpen, setRecorderOpen] = useState(false);
  const fileInputRef = useRef(null);
  const cameraInputRef = useRef(null);
  const queryClient = useQueryClient();

  const { data: existingEvidences = [] } = useQuery({
    queryKey: ['evidences', taskId],
    queryFn: () => base44.entities.Evidence.filter({ task_id: taskId }),
    enabled: !!taskId,
  });

  const selectFile = (selected) => {
    if (!selected) return;
    if (preview) URL.revokeObjectURL(preview);
    setFile(selected);
    setPreview(URL.createObjectURL(selected));
  };

  const clearFile = () => {
    if (preview) URL.revokeObjectURL(preview);
    setFile(null);
    setPreview(null);
    if (fileInputRef.current) fileInputRef.current.value = '';
    if (cameraInputRef.current) cameraInputRef.current.value = '';
  };

  const handleUpload = async () => {
    if (!file) return;
    const ext = (file.name.split('.').pop() || '').toLowerCase();
    if (!ALLOWED_TYPES.includes(ext)) {
      toast.error('Formato no soportado. Usa fotos, PDF o video.');
      return;
    }

    setUploading(true);
    try {
      const { file_uri } = await base44.integrations.Core.UploadPrivateFile({ file });
      await base44.entities.Evidence.create({
        task_id: taskId,
        community_id: communityId,
        file_url: file_uri,
        file_name: file.name,
        file_type: ext,
        version: existingEvidences.length + 1,
        comment,
        uploaded_by_name: userName,
      });

      queryClient.invalidateQueries({ queryKey: ['evidences', taskId] });
      clearFile();
      setComment('');
      toast.success('Evidencia subida correctamente');
    } finally {
      setUploading(false);
    }
  };

  return (
    <Card>
      <CardHeader className="pb-3">
        <CardTitle className="text-base flex items-center gap-2">
          <Upload className="h-4 w-4" /> Subir Evidencia
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        <input
          ref={fileInputRef}
          type="file"
          accept=".jpg,.jpeg,.png,.webp,.pdf,.mp4,.webm,.mov"
          className="hidden"
          onChange={e => selectFile(e.target.files[0])}
        />
        <input
          ref={cameraInputRef}
          type="file"
          accept="image/*"
          capture="environment"
          className="hidden"
          onChange={e => selectFile(e.target.files[0])}
        />

        <div className="grid grid-cols-3 gap-2">
          <Button
            type="button"
            variant="outline"
            className="h-auto flex-col gap-1 py-3 text-xs"
            onClick={() => fileInputRef.current?.click()}
          >
            <Upload className="h-4 w-4" /> Archivo
          </Button>
          <Button
            type="button"
            variant="outline"
            className="h-auto flex-col gap-1 py-3 text-xs"
            onClick={() => cameraInputRef.current?.click()}
          >
            <Camera className="h-4 w-4" /> Tomar foto
          </Button>
          <Button
            type="button"
            variant="outline"
            className="h-auto flex-col gap-1 py-3 text-xs"
            onClick={() => setRecorderOpen(true)}
          >
            <Video className="h-4 w-4" /> Video 10s
          </Button>
        </div>

        {file && (
          <div className="relative overflow-hidden rounded-lg border bg-muted">
            {file.type.startsWith('video') ? (
              <video src={preview} controls className="max-h-56 w-full bg-black" />
            ) : file.type.startsWith('image') ? (
              <img src={preview} alt={file.name} className="max-h-56 w-full object-contain" />
            ) : (
              <p className="truncate p-3 text-sm">{file.name}</p>
            )}
            <Button
              type="button"
              size="icon"
              variant="secondary"
              className="absolute right-2 top-2 h-7 w-7"
              onClick={clearFile}
            >
              <X className="h-4 w-4" />
            </Button>
          </div>
        )}

        <Textarea
          placeholder="Comentario (opcional)..."
          value={comment}
          onChange={e => setComment(e.target.value)}
          rows={2}
        />

        <Button onClick={handleUpload} disabled={!file || uploading} className="w-full">
          {uploading ? (
            <><Loader2 className="mr-2 h-4 w-4 animate-spin" /> Subiendo...</>
          ) : (
            'Subir Evidencia'
          )}
        </Button>
      </CardContent>

      <VideoRecorderDialog
        open={recorderOpen}
        onClose={() => setRecorderOpen(false)}
        onRecorded={(recorded) => {
          selectFile(recorded);
          setRecorderOpen(false);
        }}
      />
    </Card>
  );
}