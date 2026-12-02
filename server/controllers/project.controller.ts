/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { Request, Response } from 'express';
import JSZip from 'jszip';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const PROJECT_ROOT = path.resolve(__dirname, '../..');

const EXCLUDED_DIRS = new Set(['node_modules', 'dist', '.git', '.aistudio', 'bin', '.cache']);
const EXCLUDED_FILES = new Set([
  '.env',
  '.env.local',
  '.DS_Store',
  'bun.lock',
  'bun.lockb',
  'yarn.lock',
  'pnpm-lock.yaml',
]);

function collectProjectFiles(dirPath: string, zip: JSZip, rootDir: string) {
  const entries = fs.readdirSync(dirPath, { withFileTypes: true });
  for (const entry of entries) {
    if (EXCLUDED_DIRS.has(entry.name) || EXCLUDED_FILES.has(entry.name)) {
      continue;
    }

    const fullPath = path.join(dirPath, entry.name);
    const relPath = path.relative(rootDir, fullPath).replace(/\\/g, '/');

    if (entry.isDirectory()) {
      collectProjectFiles(fullPath, zip, rootDir);
    } else if (entry.isFile()) {
      if (entry.name.endsWith('.zip')) continue;
      const content = fs.readFileSync(fullPath);
      const isShellScript = entry.name.endsWith('.sh');
      zip.file(relPath, content, isShellScript ? { unixPermissions: '755' } : undefined);
    }
  }
}

export class ProjectController {
  /**
   * GET /api/project/export-zip
   * Đóng gói toàn bộ mã nguồn thực tế của dự án thành file ZIP để tải về
   */
  static async exportSourceZip(_req: Request, res: Response) {
    try {
      const zip = new JSZip();
      collectProjectFiles(PROJECT_ROOT, zip, PROJECT_ROOT);

      const zipBuffer = await zip.generateAsync({
        type: 'nodebuffer',
        compression: 'DEFLATE',
        compressionOptions: { level: 6 },
      });

      res.setHeader('Content-Type', 'application/zip');
      res.setHeader(
        'Content-Disposition',
        'attachment; filename="AY2627S1_DoAn_HuynhDuyKhanh.zip"'
      );
      res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate, proxy-revalidate');
      res.setHeader('Pragma', 'no-cache');
      res.setHeader('Expires', '0');
      res.setHeader('Content-Length', String(zipBuffer.length));
      res.status(200).send(zipBuffer);
    } catch (err: unknown) {
      console.error('ProjectController exportSourceZip error:', err);
      res.status(500).json({
        success: false,
        errorMessage: 'Không thể đóng gói toàn bộ mã nguồn dự án.',
      });
    }
  }
}
