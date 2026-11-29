import type { ErrorRequestHandler } from 'express';
import { ObjectId } from 'mongodb';

export class HttpError extends Error {
  constructor(readonly status: number, message: string) {
    super(message);
  }
}

export function parseId(value: unknown) {
  return typeof value === 'string' && /^[a-f0-9]{24}$/iu.test(value) ? new ObjectId(value) : null;
}

export const respondToError: ErrorRequestHandler = (error: unknown, _request, response, next) => {
  if (response.headersSent) {
    next(error);
    return;
  }
  if (error instanceof HttpError) {
    response.status(error.status).json({ error: error.message });
    return;
  }
  if (typeof error === 'object' && error !== null && 'type' in error) {
    if (error.type === 'entity.parse.failed') {
      response.status(400).json({ error: 'Send a valid JSON request.' });
      return;
    }
    if (error.type === 'entity.too.large') {
      response.status(413).json({ error: 'Request body is too large.' });
      return;
    }
    if (error.type === 'charset.unsupported' || error.type === 'encoding.unsupported') {
      response.status(415).json({ error: 'Request encoding is unsupported.' });
      return;
    }
  }

  console.error('API request failed.', error instanceof Error ? error.name : 'Unknown error');
  response.status(500).json({ error: 'The request could not be completed.' });
};
