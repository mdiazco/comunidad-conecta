import { base44 } from '@/api/base44Client';

// Los archivos nuevos se guardan como file_uri privado; los registros antiguos
// aún guardan una URL pública, que se devuelve tal cual.
export const isPrivateFileUri = (value) => !!value && !/^https?:\/\//i.test(value);

export async function resolveFileUrl(fileUri) {
  if (!fileUri) return '';
  if (!isPrivateFileUri(fileUri)) return fileUri;
  const { signed_url } = await base44.integrations.Core.CreateFileSignedUrl({ file_uri: fileUri });
  return signed_url;
}

export async function openFile(fileUri) {
  const url = await resolveFileUrl(fileUri);
  if (url) window.open(url, '_blank', 'noopener,noreferrer');
}