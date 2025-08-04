// src/utils/fileManager.ts
import RNFS from 'react-native-fs';

export type FileType = {
  name: string;
  path: string;
  size: number;
};

// WhatsApp media folders to scan
const MEDIA_PATHS = [
  '/storage/emulated/0/WhatsApp/Media/WhatsApp Images',
  '/storage/emulated/0/WhatsApp/Media/WhatsApp Video',
  '/storage/emulated/0/WhatsApp/Media/WhatsApp Documents',
];

export const scanWhatsAppMedia = async (): Promise<FileType[]> => {
  let allFiles: FileType[] = [];

  for (const path of MEDIA_PATHS) {
    const exists = await RNFS.exists(path);
    if (!exists) continue;

    const files = await RNFS.readDir(path);
    const cleaned = files
      .filter(f => f.isFile())
      .map(file => ({
        name: file.name,
        path: file.path,
        size: file.size ?? 0,
      }));

    allFiles = allFiles.concat(cleaned);
  }

  return allFiles;
};

export const deleteFiles = async (files: FileType[]): Promise<{ deleted: number; failed: number }> => {
  let deleted = 0;
  let failed = 0;

  for (const file of files) {
    try {
      const exists = await RNFS.exists(file.path);
      if (exists) {
        await RNFS.unlink(file.path);
        deleted++;
      }
    } catch (err) {
      console.log('Failed to delete:', file.name);
      failed++;
    }
  }

  return { deleted, failed };
};
