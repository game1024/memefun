export type ExportMode = 'image' | 'video';

export type ExportImageFormat = 'png' | 'jpeg' | 'webp' | 'bmp';

export type ExportVideoFormat = 'mp4' | 'webm' | 'mov' | 'mkv' | 'gif';

export type ExportFormat = ExportImageFormat | ExportVideoFormat;

export type ExportResolution = 'standard' | 'hd' | 'ultra' | 'max';
