/**
 * Shared upload validation used by homework attachments, message attachments
 * and homework submissions. Extension is always derived from the validated
 * MIME type so a user-supplied filename can never pick the stored extension.
 */

export const MAX_UPLOAD_BYTES = 10 * 1024 * 1024;

export const MIME_TO_EXT = {
  'application/pdf': 'pdf',
  'image/jpeg': 'jpg',
  'image/png': 'png',
  'image/webp': 'webp',
  'application/msword': 'doc',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document': 'docx',
  'application/vnd.ms-powerpoint': 'ppt',
  'application/vnd.openxmlformats-officedocument.presentationml.presentation': 'pptx',
  'application/vnd.ms-excel': 'xls',
  'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet': 'xlsx',
  'text/plain': 'txt',
};

export function sanitizeUploadName(name, fallback = 'file') {
  const cleaned = String(name || '')
    .replace(/[/\\]/g, '_')
    .replace(/[\u0000-\u001f]/g, '')
    .trim()
    .slice(0, 180);
  return cleaned || fallback;
}

export function validateUploadFile(file) {
  if (!file || typeof file !== 'object' || typeof file.size !== 'number' || typeof file.name !== 'string') {
    return { ok: false, error: 'file_required' };
  }
  if (file.size <= 0) return { ok: false, error: 'file_empty' };
  if (file.size > MAX_UPLOAD_BYTES) return { ok: false, error: 'file_too_large' };
  const ext = MIME_TO_EXT[file.type];
  if (!ext) return { ok: false, error: 'invalid_file_type' };
  return {
    ok: true,
    ext,
    fileName: sanitizeUploadName(file.name),
    fileSize: file.size,
    mimeType: file.type,
  };
}
