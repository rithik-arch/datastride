import { createReadStream } from 'node:fs';
import { mkdir, realpath, rename, rm, stat, writeFile } from 'node:fs/promises';
import { isAbsolute, join, relative, resolve, sep } from 'node:path';
import type { Readable } from 'node:stream';
import { fileURLToPath } from 'node:url';

const defaultDirectory = fileURLToPath(new URL('../../storage/documents', import.meta.url));
const webDirectory = fileURLToPath(new URL('../../../web', import.meta.url));

export type DocumentStorage = {
  open: (key: string) => Promise<{ stream: Readable; size: number }>;
  write: (key: string, bytes: Buffer) => Promise<void>;
  remove: (key: string) => Promise<void>;
};

function checkPrivateDirectory(directory: string) {
  const fromWeb = relative(webDirectory, directory);
  if (fromWeb !== '..' && !fromWeb.startsWith(`..${sep}`) && !isAbsolute(fromWeb)) {
    throw new Error('Document storage must be outside the web directory.');
  }
}

export function createDocumentStorage(configuredDirectory = defaultDirectory): DocumentStorage {
  const directory = resolve(configuredDirectory.trim() || defaultDirectory);
  checkPrivateDirectory(directory);

  function filePaths(root: string, key: string) {
    if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/u.test(key)) {
      throw new Error('Invalid document storage key.');
    }
    return { published: join(root, key), staged: join(root, `.${key}.partial`) };
  }

  async function privateDirectory() {
    const root = await realpath(directory);
    checkPrivateDirectory(root);
    return root;
  }

  return {
    async open(key: string) {
      const { published } = filePaths(await privateDirectory(), key);
      const { size } = await stat(published);
      return { stream: createReadStream(published), size };
    },
    async write(key: string, bytes: Buffer) {
      await mkdir(directory, { recursive: true, mode: 0o700 });
      const { published, staged } = filePaths(await privateDirectory(), key);
      await writeFile(staged, bytes, { flag: 'wx', mode: 0o600, flush: true });
      await rename(staged, published);
    },
    async remove(key: string) {
      let root: string;
      try {
        root = await privateDirectory();
      } catch (error) {
        if (typeof error === 'object' && error !== null && 'code' in error && error.code === 'ENOENT') {
          return;
        }
        throw error;
      }
      const { published, staged } = filePaths(root, key);
      await Promise.all([rm(staged, { force: true }), rm(published, { force: true })]);
    },
  };
}
