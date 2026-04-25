import { readFile, writeFile, mkdir, access } from 'fs/promises';
import { dirname } from 'path';

export class JsonStorageService<T> {
  constructor(private filePath: string) {}

  async leerTodos(): Promise<T[]> {
    await this.asegurarArchivo();
    const contenido = await readFile(this.filePath, 'utf-8');
    return JSON.parse(contenido) as T[];
  }

  async escribirTodos(items: T[]): Promise<void> {
    await this.asegurarDirectorio();
    await writeFile(this.filePath, JSON.stringify(items, null, 2), 'utf-8');
  }

  private async asegurarArchivo(): Promise<void> {
    try {
      await access(this.filePath);
    } catch {
      await this.asegurarDirectorio();
      await writeFile(this.filePath, '[]', 'utf-8');
    }
  }

  private async asegurarDirectorio(): Promise<void> {
    const dir = dirname(this.filePath);
    await mkdir(dir, { recursive: true });
  }
}
