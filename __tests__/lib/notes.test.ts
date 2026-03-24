import { describe, it, expect, vi, beforeEach } from "vitest";

// Unmock notes so we test the real implementation (setup mocks it globally)
vi.unmock("@/lib/notes");

// Mock the db module — prevents bun:sqlite from loading
vi.mock("@/lib/db", () => ({
  query: vi.fn(),
  get: vi.fn(),
  run: vi.fn(),
}));

import * as db from "@/lib/db";
import {
  createNote,
  getNotesByUser,
  getNoteById,
  updateNote,
  deleteNote,
  setNotePublic,
  getNoteByPublicSlug,
} from "@/lib/notes";

const mockGet = vi.mocked(db.get);
const mockQuery = vi.mocked(db.query);
const mockRun = vi.mocked(db.run);

const sampleRow = {
  id: "note-1",
  user_id: "user-1",
  title: "Test Note",
  content_json: '{"type":"doc","content":[]}',
  is_public: 0,
  public_slug: null,
  created_at: "2024-01-01T00:00:00",
  updated_at: "2024-01-01T00:00:00",
};

const sampleNote = {
  id: "note-1",
  userId: "user-1",
  title: "Test Note",
  contentJson: '{"type":"doc","content":[]}',
  isPublic: false,
  publicSlug: null,
  createdAt: "2024-01-01T00:00:00",
  updatedAt: "2024-01-01T00:00:00",
};

beforeEach(() => {
  vi.clearAllMocks();
});

describe("createNote", () => {
  it("calls run() with INSERT and correct params", () => {
    mockGet.mockReturnValueOnce(sampleRow);
    createNote("user-1", { title: "My Note", contentJson: '{"type":"doc"}' });
    expect(mockRun).toHaveBeenCalledWith(
      expect.stringContaining("INSERT INTO notes"),
      expect.arrayContaining(["user-1", "My Note"])
    );
  });

  it("uses 'Untitled note' as default title", () => {
    mockGet.mockReturnValueOnce(sampleRow);
    createNote("user-1", {});
    const params = mockRun.mock.calls[0][1] as unknown[];
    expect(params[2]).toBe("Untitled note");
  });

  it("uses EMPTY_DOC as default contentJson", () => {
    mockGet.mockReturnValueOnce(sampleRow);
    createNote("user-1", {});
    const params = mockRun.mock.calls[0][1] as unknown[];
    expect(params[3]).toBe(JSON.stringify({ type: "doc", content: [] }));
  });

  it("returns a Note with camelCase fields", () => {
    mockGet.mockReturnValueOnce(sampleRow);
    const note = createNote("user-1", { title: "My Note" });
    expect(note).toEqual(sampleNote);
  });

  it("throws if get() returns undefined after insert", () => {
    mockGet.mockReturnValueOnce(undefined);
    expect(() => createNote("user-1", {})).toThrow(/Failed to create note/);
  });
});

describe("getNotesByUser", () => {
  it("calls query() with user_id filter", () => {
    mockQuery.mockReturnValueOnce([]);
    getNotesByUser("user-1");
    expect(mockQuery).toHaveBeenCalledWith(
      expect.stringContaining("WHERE user_id = ?"),
      ["user-1"]
    );
  });

  it("returns NoteListItem array (no contentJson)", () => {
    mockQuery.mockReturnValueOnce([sampleRow]);
    const result = getNotesByUser("user-1");
    expect(result[0]).not.toHaveProperty("contentJson");
    expect(result[0].id).toBe("note-1");
    expect(result[0].isPublic).toBe(false);
  });

  it("maps snake_case to camelCase", () => {
    const row = { ...sampleRow, is_public: 1, public_slug: "abc123" };
    mockQuery.mockReturnValueOnce([row]);
    const [item] = getNotesByUser("user-1");
    expect(item.isPublic).toBe(true);
    expect(item.publicSlug).toBe("abc123");
    expect(item.userId).toBe("user-1");
  });

  it("returns empty array when no notes", () => {
    mockQuery.mockReturnValueOnce([]);
    expect(getNotesByUser("user-1")).toEqual([]);
  });
});

describe("getNoteById", () => {
  it("calls get() with noteId and userId", () => {
    mockGet.mockReturnValueOnce(undefined);
    getNoteById("user-1", "note-1");
    expect(mockGet).toHaveBeenCalledWith(
      expect.stringContaining("WHERE id = ? AND user_id = ?"),
      ["note-1", "user-1"]
    );
  });

  it("returns null when row not found", () => {
    mockGet.mockReturnValueOnce(undefined);
    expect(getNoteById("user-1", "note-1")).toBeNull();
  });

  it("returns a fully mapped Note when row exists", () => {
    mockGet.mockReturnValueOnce(sampleRow);
    expect(getNoteById("user-1", "note-1")).toEqual(sampleNote);
  });
});

describe("updateNote", () => {
  it("always includes updated_at in SET clause", () => {
    mockRun.mockReturnValueOnce(undefined);
    mockGet.mockReturnValueOnce(sampleRow);
    updateNote("user-1", "note-1", {});
    const sql = mockRun.mock.calls[0][0] as string;
    expect(sql).toContain("updated_at");
  });

  it("adds title to SET clause when provided", () => {
    mockRun.mockReturnValueOnce(undefined);
    mockGet.mockReturnValueOnce(sampleRow);
    updateNote("user-1", "note-1", { title: "New Title" });
    const sql = mockRun.mock.calls[0][0] as string;
    expect(sql).toContain("title = ?");
  });

  it("adds content_json to SET clause when contentJson is provided", () => {
    mockRun.mockReturnValueOnce(undefined);
    mockGet.mockReturnValueOnce(sampleRow);
    updateNote("user-1", "note-1", { contentJson: '{"type":"doc"}' });
    const sql = mockRun.mock.calls[0][0] as string;
    expect(sql).toContain("content_json = ?");
  });

  it("does NOT add title to SET clause when title is undefined", () => {
    mockRun.mockReturnValueOnce(undefined);
    mockGet.mockReturnValueOnce(sampleRow);
    updateNote("user-1", "note-1", { contentJson: '{}' });
    const sql = mockRun.mock.calls[0][0] as string;
    expect(sql).not.toContain("title = ?");
  });

  it("appends noteId and userId as last params", () => {
    mockRun.mockReturnValueOnce(undefined);
    mockGet.mockReturnValueOnce(sampleRow);
    updateNote("user-1", "note-1", { title: "X" });
    const params = mockRun.mock.calls[0][1] as unknown[];
    expect(params[params.length - 2]).toBe("note-1");
    expect(params[params.length - 1]).toBe("user-1");
  });

  it("returns the note from getNoteById after update", () => {
    mockRun.mockReturnValueOnce(undefined);
    mockGet.mockReturnValueOnce(sampleRow);
    const result = updateNote("user-1", "note-1", {});
    expect(result).toEqual(sampleNote);
  });

  it("returns null when note not found after update", () => {
    mockRun.mockReturnValueOnce(undefined);
    mockGet.mockReturnValueOnce(undefined);
    expect(updateNote("user-1", "note-1", {})).toBeNull();
  });
});

describe("deleteNote", () => {
  it("calls run() with DELETE WHERE id = ? AND user_id = ?", () => {
    deleteNote("user-1", "note-1");
    expect(mockRun).toHaveBeenCalledWith(
      expect.stringContaining("DELETE FROM notes WHERE id = ? AND user_id = ?"),
      ["note-1", "user-1"]
    );
  });
});

describe("setNotePublic", () => {
  it("returns null when note does not exist", () => {
    mockGet.mockReturnValueOnce(undefined);
    expect(setNotePublic("user-1", "note-1", true)).toBeNull();
  });

  it("reuses existing publicSlug when making public", () => {
    const row = { ...sampleRow, public_slug: "existingslug" };
    mockGet.mockReturnValueOnce(row); // getNoteById check
    mockGet.mockReturnValueOnce(row); // final getNoteById
    setNotePublic("user-1", "note-1", true);
    const params = mockRun.mock.calls[0][1] as unknown[];
    expect(params[0]).toBe("existingslug");
  });

  it("generates a new hex slug when publicSlug is null", () => {
    const row = { ...sampleRow, public_slug: null };
    mockGet.mockReturnValueOnce(row);
    mockGet.mockReturnValueOnce(row);
    setNotePublic("user-1", "note-1", true);
    const params = mockRun.mock.calls[0][1] as unknown[];
    expect(typeof params[0]).toBe("string");
    expect((params[0] as string).length).toBeGreaterThan(0);
  });

  it("sets is_public = 1 when making public", () => {
    mockGet.mockReturnValueOnce(sampleRow);
    mockGet.mockReturnValueOnce(sampleRow);
    setNotePublic("user-1", "note-1", true);
    const sql = mockRun.mock.calls[0][0] as string;
    expect(sql).toContain("is_public = 1");
  });

  it("sets is_public = 0 and public_slug = NULL when making private", () => {
    mockGet.mockReturnValueOnce(sampleRow);
    setNotePublic("user-1", "note-1", false);
    const sql = mockRun.mock.calls[0][0] as string;
    expect(sql).toContain("is_public = 0");
    expect(sql).toContain("public_slug = NULL");
  });

  it("returns the final note from getNoteById", () => {
    const publicRow = { ...sampleRow, is_public: 1, public_slug: "slug123" };
    mockGet.mockReturnValueOnce(sampleRow); // existing check
    mockGet.mockReturnValueOnce(publicRow); // final fetch
    const result = setNotePublic("user-1", "note-1", true);
    expect(result?.isPublic).toBe(true);
    expect(result?.publicSlug).toBe("slug123");
  });
});

describe("getNoteByPublicSlug", () => {
  it("calls get() with slug and is_public = 1 filter", () => {
    mockGet.mockReturnValueOnce(undefined);
    getNoteByPublicSlug("testslug");
    expect(mockGet).toHaveBeenCalledWith(
      expect.stringContaining("public_slug = ? AND is_public = 1"),
      ["testslug"]
    );
  });

  it("returns null when no row found", () => {
    mockGet.mockReturnValueOnce(undefined);
    expect(getNoteByPublicSlug("testslug")).toBeNull();
  });

  it("returns mapped Note when row found", () => {
    const row = { ...sampleRow, is_public: 1, public_slug: "testslug" };
    mockGet.mockReturnValueOnce(row);
    const note = getNoteByPublicSlug("testslug");
    expect(note?.publicSlug).toBe("testslug");
    expect(note?.isPublic).toBe(true);
  });
});
