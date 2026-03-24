import "@testing-library/jest-dom";
import { vi } from "vitest";

// Mock next/headers — server-only module, crashes in jsdom
vi.mock("next/headers", () => ({
  headers: vi.fn().mockResolvedValue(new Headers()),
  cookies: vi.fn().mockResolvedValue({ get: vi.fn() }),
}));

// Mock next/navigation — used by useRouter in client components
vi.mock("next/navigation", () => ({
  useRouter: vi.fn(() => ({ push: vi.fn(), replace: vi.fn(), refresh: vi.fn() })),
  usePathname: vi.fn(() => "/"),
  redirect: vi.fn(),
}));

// Mock @/lib/auth — imports ./db which imports bun:sqlite
vi.mock("@/lib/auth", () => ({
  auth: {
    api: {
      getSession: vi.fn(),
    },
  },
}));

// Mock @/lib/auth-client — used by LogoutButton
vi.mock("@/lib/auth-client", () => ({
  signOut: vi.fn().mockResolvedValue(undefined),
  signIn: vi.fn(),
  signUp: vi.fn(),
  useSession: vi.fn(() => ({ data: null, isPending: false })),
}));

// Mock @/lib/notes globally — API route tests use these mocks
// notes.test.ts calls vi.unmock("@/lib/notes") to test the real implementation
vi.mock("@/lib/notes", () => ({
  createNote: vi.fn(),
  getNotesByUser: vi.fn(),
  getNoteById: vi.fn(),
  updateNote: vi.fn(),
  deleteNote: vi.fn(),
  setNotePublic: vi.fn(),
  getNoteByPublicSlug: vi.fn(),
}));

// Polyfill HTMLDialogElement methods — jsdom doesn't implement them
if (!HTMLDialogElement.prototype.showModal) {
  HTMLDialogElement.prototype.showModal = function () {
    this.setAttribute("open", "");
  };
}
if (!HTMLDialogElement.prototype.close) {
  HTMLDialogElement.prototype.close = function () {
    this.removeAttribute("open");
  };
}
