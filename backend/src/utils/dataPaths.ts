import fs from 'fs';
import path from 'path';

export const resolveDataFile = (moduleDir: string, fileName: string): string => {
  const candidates = [
    path.join(moduleDir, '../data', fileName),
    path.join(moduleDir, '../../src/data', fileName),
    path.join(moduleDir, 'data', fileName),
    path.join(process.cwd(), 'src', 'data', fileName),
    path.join(process.cwd(), 'dist', 'data', fileName),
  ];

  const existingPath = candidates.find((candidate) => fs.existsSync(candidate));
  return existingPath || candidates[0];
};