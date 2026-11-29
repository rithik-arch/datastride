import express from 'express';
import type { Db } from 'mongodb';
import { createLinkViewer } from './documents/links.js';
import { createDocumentRoutes } from './documents/routes.js';
import { createDocumentStorage, type DocumentStorage } from './documents/storage.js';
import { HttpError, respondToError } from './http.js';
import { createAdminRoutes } from './identity/admin.js';
import { createIdentityRoutes } from './identity/session.js';

type AppOptions = {
  now?: () => Date;
  secureCookies?: boolean;
  storageDirectory?: string;
  storage?: DocumentStorage;
};

export function createApp(db: Db, {
  now = () => new Date(), secureCookies = false, storageDirectory, storage = createDocumentStorage(storageDirectory),
}: AppOptions = {}) {
  const app = express();
  app.locals.db = db;
  app.disable('x-powered-by');
  app.use('/api', (request, response, next) => {
    response.set('Cache-Control', 'no-store');
    const site = request.get('sec-fetch-site');
    if (!['GET', 'HEAD', 'OPTIONS'].includes(request.method) && (site === 'cross-site' || site === 'same-site')) {
      next(new HttpError(403, 'Open the workspace to perform this action.'));
      return;
    }
    next();
  });

  app.get('/api/health', (_request, response) => {
    response.json({ status: 'ok' });
  });

  const identity = createIdentityRoutes(db, now, secureCookies);
  app.use('/api/auth', identity.router);
  app.use('/api/documents', createDocumentRoutes(db, identity.requireSession, now, storage));
  app.use('/api/public', createLinkViewer(db, now, storage));
  app.use('/api', createAdminRoutes(db, identity.requireSession));
  app.use(respondToError);
  return app;
}
