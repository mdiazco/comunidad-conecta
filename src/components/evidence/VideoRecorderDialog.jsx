import React, { useEffect, useRef, useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Loader2, Video, Square } from 'lucide-react';

const MAX_SECONDS = 10;

export default function VideoRecorderDialog({ open, onClose, onRecorded }) {
  const videoRef = useRef(null);
  const streamRef = useRef(null);
  const recorderRef = useRef(null);
  const chunksRef = useRef([]);
  const intervalRef = useRef(null);
  const timeoutRef = useRef(null);
  const discardRef = useRef(false);
  const [ready, setReady] = useState(false);
  const [recording, setRecording] = useState(false);
  const [seconds, setSeconds] = useState(0);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!open) return;
    let cancelled = false;
    discardRef.current = false;
    chunksRef.current = [];
    setError('');
    setReady(false);
    setRecording(false);
    setSeconds(0);

    const startCamera = async () => {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: 'environment' },
          audio: true,
        });
        if (cancelled) {
          stream.getTracks().forEach(t => t.stop());
          return;
        }
        streamRef.current = stream;
        if (videoRef.current) videoRef.current.srcObject = stream;
        setReady(true);
      } catch (e) {
        if (!cancelled) setError('No se pudo acceder a la cámara o al micrófono. Revisa los permisos del navegador.');
      }
    };

    startCamera();

    return () => {
      cancelled = true;
      discardRef.current = true;
      clearInterval(intervalRef.current);
      clearTimeout(timeoutRef.current);
      if (recorderRef.current && recorderRef.current.state !== 'inactive') {
        recorderRef.current.stop();
      }
      streamRef.current?.getTracks().forEach(t => t.stop());
      streamRef.current = null;
    };
  }, [open]);

  const stopRecording = () => {
    clearInterval(intervalRef.current);
    clearTimeout(timeoutRef.current);
    intervalRef.current = null;
    timeoutRef.current = null;
    if (recorderRef.current && recorderRef.current.state !== 'inactive') {
      recorderRef.current.stop();
    }
    setRecording(false);
  };

  const startRecording = () => {
    if (!streamRef.current || !window.MediaRecorder) {
      setError('Tu navegador no permite grabar video.');
      return;
    }
    const candidates = ['video/webm;codecs=vp9,opus', 'video/webm;codecs=vp8,opus', 'video/webm', 'video/mp4'];
    const mimeType = candidates.find(t => MediaRecorder.isTypeSupported(t));
    if (!mimeType) {
      setError('Tu navegador no permite grabar video.');
      return;
    }

    const recorder = new MediaRecorder(streamRef.current, { mimeType });
    chunksRef.current = [];
    recorder.ondataavailable = (e) => {
      if (e.data.size > 0) chunksRef.current.push(e.data);
    };
    recorder.onstop = () => {
      if (discardRef.current) return;
      const type = mimeType.includes('mp4') ? 'video/mp4' : 'video/webm';
      const ext = type === 'video/mp4' ? 'mp4' : 'webm';
      const blob = new Blob(chunksRef.current, { type });
      onRecorded(new File([blob], `evidencia-${Date.now()}.${ext}`, { type }));
    };

    recorderRef.current = recorder;
    recorder.start();
    setRecording(true);
    setSeconds(0);
    intervalRef.current = setInterval(() => {
      setSeconds(prev => Math.min(prev + 1, MAX_SECONDS));
    }, 1000);
    timeoutRef.current = setTimeout(stopRecording, MAX_SECONDS * 1000);
  };

  return (
    <Dialog open={open} onOpenChange={(value) => { if (!value) onClose(); }}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Video className="h-4 w-4" /> Grabar video (máx. 10 s)
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-3">
          <div className="relative aspect-video overflow-hidden rounded-lg bg-black">
            <video ref={videoRef} autoPlay muted playsInline className="h-full w-full object-cover" />
            {recording && (
              <div className="absolute left-2 top-2 flex items-center gap-2 rounded-full bg-red-600 px-3 py-1 text-xs font-semibold text-white">
                <span className="h-2 w-2 animate-pulse rounded-full bg-white" />
                {MAX_SECONDS - seconds} s
              </div>
            )}
            {!ready && !error && (
              <div className="absolute inset-0 flex items-center justify-center gap-2 text-sm text-white">
                <Loader2 className="h-4 w-4 animate-spin" /> Preparando cámara...
              </div>
            )}
          </div>

          {error && <p className="text-sm text-destructive">{error}</p>}

          <div className="flex gap-2">
            {recording ? (
              <Button onClick={stopRecording} variant="destructive" className="flex-1">
                <Square className="mr-2 h-4 w-4" /> Detener
              </Button>
            ) : (
              <Button onClick={startRecording} disabled={!ready} className="flex-1">
                <Video className="mr-2 h-4 w-4" /> Iniciar grabación
              </Button>
            )}
            <Button variant="outline" onClick={onClose}>Cancelar</Button>
          </div>

          <p className="text-center text-xs text-muted-foreground">
            La grabación se detiene automáticamente a los 10 segundos.
          </p>
        </div>
      </DialogContent>
    </Dialog>
  );
}