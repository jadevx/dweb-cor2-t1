import { JsonStorageService } from './json-storage.service';
import { readFile, unlink, rm } from 'fs/promises';
import { join } from 'path';
import { tmpdir } from 'os';
import { randomUUID } from 'crypto';

function tempFilePath(): string {
  return join(tmpdir(), `test-${randomUUID()}.json`);
}

async function cleanup(filePath: string): Promise<void> {
  try {
    await unlink(filePath);
  } catch {
    // file may not exist
  }
}

describe('JsonStorageService', () => {
  let filePath: string;

  beforeEach(() => {
    filePath = tempFilePath();
  });

  afterEach(async () => {
    await cleanup(filePath);
  });

  describe('leerTodos', () => {
    it('should create the file with an empty array if it does not exist', async () => {
      const service = new JsonStorageService<{ id: number }>(filePath);
      const result = await service.leerTodos();

      expect(result).toEqual([]);
      const content = await readFile(filePath, 'utf-8');
      expect(JSON.parse(content)).toEqual([]);
    });

    it('should read existing data from the file', async () => {
      const data = [{ name: 'Gandalf' }, { name: 'Frodo' }];
      const { writeFile: wf } = await import('fs/promises');
      await wf(filePath, JSON.stringify(data), 'utf-8');

      const service = new JsonStorageService<{ name: string }>(filePath);
      const result = await service.leerTodos();

      expect(result).toEqual(data);
    });
  });

  describe('escribirTodos', () => {
    it('should write items to the file as JSON', async () => {
      const service = new JsonStorageService<{ id: number; value: string }>(filePath);
      const items = [{ id: 1, value: 'a' }, { id: 2, value: 'b' }];

      await service.escribirTodos(items);

      const content = await readFile(filePath, 'utf-8');
      expect(JSON.parse(content)).toEqual(items);
    });

    it('should overwrite existing data', async () => {
      const service = new JsonStorageService<{ id: number }>(filePath);

      await service.escribirTodos([{ id: 1 }]);
      await service.escribirTodos([{ id: 2 }, { id: 3 }]);

      const result = await service.leerTodos();
      expect(result).toEqual([{ id: 2 }, { id: 3 }]);
    });

    it('should create parent directories if they do not exist', async () => {
      const topDir = join(tmpdir(), `test-dir-${randomUUID()}`);
      const nestedPath = join(topDir, 'nested', 'data.json');
      const service = new JsonStorageService<{ id: number }>(nestedPath);

      await service.escribirTodos([{ id: 1 }]);

      const content = await readFile(nestedPath, 'utf-8');
      expect(JSON.parse(content)).toEqual([{ id: 1 }]);

      // cleanup nested dir
      await rm(topDir, { recursive: true, force: true });
    });
  });

  describe('round-trip', () => {
    it('should write and read back the same data', async () => {
      const service = new JsonStorageService<{ id: string; nombre: string }>(filePath);
      const items = [
        { id: 'abc', nombre: 'Gandalf' },
        { id: 'def', nombre: 'Frodo' },
      ];

      await service.escribirTodos(items);
      const result = await service.leerTodos();

      expect(result).toEqual(items);
    });
  });
});
