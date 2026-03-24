import { describe, it, expect, vi, beforeEach } from "vitest";
import { PUT, DELETE } from "@/app/api/notes/[id]/route";
import { auth } from "@/lib/auth";
import { updateNote, deleteNote } from "@/lib/notes";

const mockGetSession = vi.mocked(auth.api.getSession);
const mockUpdateNote = vi.mocked(updateNote);
const mockDeleteNote = vi.mocked(deleteNote);

const mockSession = { user: { id: "user-1" } };

const mockNote = {
  id: "note-1",
  userId: "user-1",
  title: "Updated Note",
  contentJson: '{"type":"doc","content":[]}',
  isPublic: false,
  publicSlug: null,
  createdAt: "2024-01-01T00:00:00",
  updatedAt: "2024-01-02T00:00:00",
};

function makeCtx(id: string) {
  return { params: Promise.resolve({ id }) };
}

function makePutRequest(body: object): Request {
  return new Request("http://localhost/api/notes/note-1", {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
}

function makeDeleteRequest(): Request {
  return new Request("http://localhost/api/notes/note-1", { method: "DELETE" });
}

beforeEach(() => {
  vi.clearAllMocks();
});

describe("PUT /api/notes/[id]", () => {
  it("returns 401 when not authenticated", async () => {
    mockGetSession.mockResolvedValueOnce(null);
    const res = await PUT(makePutRequest({}), makeCtx("note-1"));
    expect(res.status).toBe(401);
  });

  it("calls updateNote with userId, id, and body fields", async () => {
    mockGetSession.mockResolvedValueOnce(mockSession as never);
    mockUpdateNote.mockReturnValueOnce(mockNote);
    await PUT(makePutRequest({ title: "New Title" }), makeCtx("note-1"));
    expect(mockUpdateNote).toHaveBeenCalledWith(
      "user-1",
      "note-1",
      expect.objectContaining({ title: "New Title" })
    );
  });

  it("returns 200 with updated note", async () => {
    mockGetSession.mockResolvedValueOnce(mockSession as never);
    mockUpdateNote.mockReturnValueOnce(mockNote);
    const res = await PUT(makePutRequest({ title: "New Title" }), makeCtx("note-1"));
    expect(res.status).toBe(200);
    const json = await res.json();
    expect(json.title).toBe("Updated Note");
  });

  it("returns 404 when note not found", async () => {
    mockGetSession.mockResolvedValueOnce(mockSession as never);
    mockUpdateNote.mockReturnValueOnce(null);
    const res = await PUT(makePutRequest({}), makeCtx("note-1"));
    expect(res.status).toBe(404);
  });

  it("handles malformed JSON body", async () => {
    mockGetSession.mockResolvedValueOnce(mockSession as never);
    mockUpdateNote.mockReturnValueOnce(mockNote);
    const req = new Request("http://localhost/api/notes/note-1", {
      method: "PUT",
      body: "not json",
    });
    const res = await PUT(req, makeCtx("note-1"));
    expect(res.status).toBe(200);
    expect(mockUpdateNote).toHaveBeenCalledWith("user-1", "note-1", {
      title: undefined,
      contentJson: undefined,
    });
  });
});

describe("DELETE /api/notes/[id]", () => {
  it("returns 401 when not authenticated", async () => {
    mockGetSession.mockResolvedValueOnce(null);
    const res = await DELETE(makeDeleteRequest(), makeCtx("note-1"));
    expect(res.status).toBe(401);
  });

  it("calls deleteNote with userId and id from params", async () => {
    mockGetSession.mockResolvedValueOnce(mockSession as never);
    await DELETE(makeDeleteRequest(), makeCtx("note-1"));
    expect(mockDeleteNote).toHaveBeenCalledWith("user-1", "note-1");
  });

  it("returns 204 with no body", async () => {
    mockGetSession.mockResolvedValueOnce(mockSession as never);
    const res = await DELETE(makeDeleteRequest(), makeCtx("note-1"));
    expect(res.status).toBe(204);
    expect(res.body).toBeNull();
  });
});
