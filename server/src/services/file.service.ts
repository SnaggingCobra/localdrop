import fs from 'node:fs';
import path from 'node:path';

const uploadDir = path.resolve('uploads');

if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

export interface StoredFile {
    id: string;
    originalName: string;
    fileName: string;
    filePath: string;
    size: number;
    uploadedAt: Date;

}

const storedFiles: StoredFile[] = [];

export const getUploadDirectory = (): string => {
    return uploadDir;

};

export const getStoredFiles = (): StoredFile[] => {
    return storedFiles;

};

export const saveFile = (file: StoredFile): StoredFile => {
    storedFiles.push(file);
    return file;

};

export const getFileById = (id: string): StoredFile | undefined => {
    return storedFiles.find((file) => file.id === id);
    
};

export const deleteFile = (id: string): boolean => {
  const index = storedFiles.findIndex((file) => file.id === id);

  if (index === -1) {
    return false;
  }

  const file = storedFiles[index];

  if (file && fs.existsSync(file.filePath)) {
    fs.unlinkSync(file.filePath);
  }

  storedFiles.splice(index, 1);

  return true;
};
