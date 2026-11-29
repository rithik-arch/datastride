import { extname } from 'node:path';
import Busboy from 'busboy';
import { parse } from 'csv-parse/sync';
import type { Request } from 'express';
import { HttpError } from '../http.js';
import type { FileType } from './policy.js';

const maxFileSize = 5_000_000;
export const mediaTypes: Record<FileType, string> = {
  pdf: 'application/pdf',
  csv: 'text/csv; charset=utf-8',
  txt: 'text/plain; charset=utf-8',
};

function tooLarge() {
  return new HttpError(413, 'Files must be 5 MB (5,000,000 bytes) or smaller.');
}

function malformedUpload() {
  return new HttpError(400, 'Send a valid multipart upload containing one file.');
}

async function readFile(request: Request) {
  if (!request.is('multipart/form-data')) {
    throw new HttpError(415, 'Send the file using multipart/form-data.');
  }
  if (Number(request.get('content-length')) > maxFileSize + 16_384) {
    throw tooLarge();
  }

  let parser: ReturnType<typeof Busboy>;
  try {
    parser = Busboy({
      headers: request.headers,
      defParamCharset: 'utf8',
      preservePath: true,
      limits: { fileSize: maxFileSize + 1, files: 1, fields: 0, parts: 2 },
    });
  } catch {
    throw malformedUpload();
  }

  let onAborted: () => void = () => {};
  try {
    return await new Promise<{ filename: string; bytes: Buffer }>((resolve, reject) => {
      let filename: string | undefined;
      let size = 0;
      const chunks: Buffer[] = [];
      onAborted = () => reject(malformedUpload());

      parser.on('file', (field, file, info) => {
        file.on('error', onAborted);
        if (field !== 'file' || !info.filename) {
          file.resume();
          onAborted();
          return;
        }
        filename = info.filename;
        file.on('data', (chunk: Buffer) => {
          size += chunk.length;
          chunks.push(chunk);
        });
        file.on('limit', () => reject(tooLarge()));
      });

      parser.on('partsLimit', onAborted);
      parser.on('fieldsLimit', onAborted);
      parser.on('filesLimit', onAborted);
      parser.on('error', onAborted);
      parser.on('close', () => {
        if (!filename) {
          onAborted();
          return;
        }
        resolve({ filename, bytes: Buffer.concat(chunks, size) });
      });
      request.once('aborted', onAborted);
      request.once('error', onAborted);
      request.pipe(parser);
    });
  } finally {
    request.off('aborted', onAborted);
    request.off('error', onAborted);
    request.unpipe(parser);
    if (!parser.destroyed) {
      parser.destroy();
      request.resume();
    }
  }
}

function validateContent(type: FileType, bytes: Buffer) {
  if (type === 'pdf') {
    if (!/^%PDF-[12]\.\d(?:\r|\n)/u.test(bytes.subarray(0, 10).toString('latin1'))) {
      throw new HttpError(400, 'The file does not have a valid PDF header.');
    }
    return;
  }

  let text: string;
  try {
    text = new TextDecoder('utf-8', { fatal: true }).decode(bytes);
  } catch {
    throw new HttpError(400, 'CSV and TXT files must contain valid UTF-8 text.');
  }
  if (/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f-\u009f]/u.test(text)) {
    throw new HttpError(400, 'CSV and TXT files cannot contain binary data.');
  }
  if (type === 'csv') {
    try {
      parse(text, { on_record: () => null, skip_empty_lines: true });
    } catch {
      throw new HttpError(400, 'The file must be a valid comma-separated CSV.');
    }
  }
}

export async function readDocumentUpload(request: Request): Promise<{ filename: string; type: FileType; bytes: Buffer }> {
  const { filename, bytes } = await readFile(request);
  if (bytes.length > maxFileSize) {
    throw tooLarge();
  }
  if (Buffer.byteLength(filename) > 255 || /[/\\\u0000-\u001f\u007f]/u.test(filename)) {
    throw new HttpError(400, 'Choose a filename without path separators or control characters, up to 255 bytes.');
  }

  const extension = extname(filename).toLowerCase();
  const type = extension.slice(1);
  if (type !== 'pdf' && type !== 'csv' && type !== 'txt') {
    throw new HttpError(415, 'Upload a PDF, CSV, or TXT file.');
  }
  validateContent(type, bytes);
  return { filename, type, bytes };
}
