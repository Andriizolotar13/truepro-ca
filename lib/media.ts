export const MAX_MEDIA_FILE_SIZE = 50 * 1024 * 1024; // 50 MB

export const ALLOWED_IMAGE_EXTENSIONS = ['jpg', 'jpeg', 'png', 'webp'];
export const ALLOWED_VIDEO_EXTENSIONS = ['mp4', 'mov', 'webm'];
export const ALLOWED_ALL_EXTENSIONS = [
  ...ALLOWED_IMAGE_EXTENSIONS,
  ...ALLOWED_VIDEO_EXTENSIONS,
];

export const ACCEPTED_MEDIA_TYPES = [
  'image/jpeg',
  'image/png',
  'image/webp',
  'video/mp4',
  'video/quicktime',
  'video/webm',
].join(',');

export function getFileExtension(filename: string): string {
  const parts = filename.split('.');
  if (parts.length <= 1) return '';
  return parts.pop()?.toLowerCase() || '';
}

export function isVideoUrl(url: string): boolean {
  if (!url) return false;
  const cleanUrl = url.split('?')[0].toLowerCase();
  return ALLOWED_VIDEO_EXTENSIONS.some((ext) => cleanUrl.endsWith(`.${ext}`));
}

export function validateMediaFile(file: File): { valid: boolean; error?: string } {
  if (file.size > MAX_MEDIA_FILE_SIZE) {
    return {
      valid: false,
      error: `File "${file.name}" exceeds the 50 MB limit (${(file.size / (1024 * 1024)).toFixed(1)} MB).`,
    };
  }

  const ext = getFileExtension(file.name);
  const isValidExt = ALLOWED_ALL_EXTENSIONS.includes(ext);

  if (!isValidExt) {
    return {
      valid: false,
      error: `Unsupported file format for "${file.name}". Allowed: JPG, PNG, WEBP, MP4, MOV, WEBM.`,
    };
  }

  return { valid: true };
}

export function formatFileSize(bytes: number): string {
  if (bytes === 0) return '0 Bytes';
  const k = 1024;
  const sizes = ['Bytes', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + ' ' + sizes[i];
}
