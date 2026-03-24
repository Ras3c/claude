import { describe, it, expect, vi, beforeEach } from "vitest";
import { POST } from "@/app/api/notes/[id]/share/route";
import { auth } from "@/lib/auth";
import { setNotePublic } from "@/lib/notes";

const mockGetSession = vi.mocked(auth.api.getSession);
const mockSetNotePublic = vi.mocked(setNotePublic);

const mockSession = { user: { id: "user-1" } };

const mockNote = {
  id: "note-1",
  userId: "user-1",
  title: "Test Note",
  contentJson: '{}',
  isPublic: true,
  publicSlug: "abc123",
  createdAt: "2024-01-01T00:00:00",
  updatedAt: "2024-01-01T00:00:00",
};

function makeRequest(body: object): Request {
  return new Request("http://localhost/api/notes/note-1/share", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
}

function makeCtx(id: string) {
  return { params: Promise.resolve({ id }) };
}

beforeEach(() => {
  vi.clearAllMocks();
});

describe("POST /api/notes/[id]/share", () => {
  it("returns 401 when not authenticated", async () => {
    mockGetSession.mockResolvedValueOnce(null);
    const res = await POST(makeRequest({ isPublic: true }), makeCtx("note-1"));
    expect(res.status).toBe(401);
  });

  it("calls setNotePublic with userId, id, and true", async () => {
    mockGetSession.mockResolvedValueOnce(mockSession as never);
    mockSetNotePublic.mockReturnValueOnce(mockNote);
    await POST(makeRequest({ isPublic: true }), makeCtx("note-1"));
    expect(mockSetNotePublic).toHaveBeenCalledWith("user-1", "note-1", true);
  });

  it("calls setNotePublic with false when isPublic=false", async () => {
    mockGetSession.mockResolvedValueOnce(mockSession as never);
    mockSetNotePublic.mockReturnValueOnce({ ...mockNote, isPublic: false, publicSlug: null });
    await POST(makeRequest({ isPublic: false }), makeCtx("note-1"));
    expect(mockSetNotePublic).toHaveBeenCalledWith("user-1", "note-1", false);
  });

  it("returns 404 when setNotePublic returns null", async () => {
    mockGetSession.mockResolvedValueOnce(mockSession as never);
    mockSetNotePublic.mockReturnValueOnce(null);
    const res = await POST(makeRequest({ isPublic: true }), makeCtx("note-1"));
    expect(res.status).toBe(404);
  });

  it("returns 200 with { id, isPublic, publicSlug }", async () => {
    mockGetSession.mockResolvedValueOnce(mockSession as never);
    mockSetNotePublic.mockReturnValueOnce(mockNote);
    const res = await POST(makeRequest({ isPublic: true }), makeCtx("note-1"));
    expect(res.status).toBe(200);
    const json = await res.json();
    expect(json).toEqual({ id: "note-1", isPublic: true, publicSlug: "abc123" });
  });

  it("coerces truthy value to boolean via Boolean()", async () => {
    mockGetSession.mockResolvedValueOnce(mockSession as never);
    mockSetNotePublic.mockReturnValueOnce(mockNote);
    await POST(makeRequest({ isPublic: 1 }), makeCtx("note-1"));
    expect(mockSetNotePublic).toHaveBeenCalledWith("user-1", "note-1", true);
  });
});
