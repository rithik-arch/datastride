import { pipeline } from 'node:stream/promises';
import type { Response } from 'express';
import { HttpError } from '../http.js';
import type { DocumentRecord, DocumentVersion } from './policy.js';
import type { DocumentStorage } from './storage.js';
import { mediaTypes } from './upload.js';

export async function serveDocument(
  response: Response,
  storage: DocumentStorage,
  document: DocumentRecord,
  version: DocumentVersion,
  inline = false,
) {
  try {
    const { stream, size } = await storage.open(version.fileKey);
    if (inline) {
      response.set('Content-Security-Policy', 'sandbox');
    } else {
      response.attachment(document.filename);
    }
    response.set({
      'X-Content-Type-Options': 'nosniff',
      'Content-Type': mediaTypes[document.type],
      'Content-Length': String(size),
    });
    if (response.req.method === 'HEAD') {
      stream.destroy();
      response.end();
      return;
    }
    await pipeline(stream, response);
  } catch {
    if (response.destroyed) {
      return;
    }
    throw new HttpError(500, 'The document file is unavailable.');
  }
}
