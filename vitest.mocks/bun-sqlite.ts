import { vi } from "vitest";

const mockStatement = () => ({
  all: vi.fn().mockReturnValue([]),
  get: vi.fn().mockReturnValue(undefined),
  run: vi.fn(),
});

export class Database {
  exec = vi.fn();
  prepare = vi.fn(() => mockStatement());
  close = vi.fn();
  constructor(_path: string, _opts?: unknown) {}
}
