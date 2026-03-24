import { describe, it, expect, vi, beforeEach } from "vitest";
import { POST } from "@/app/api/notes/route";
import { auth } from "@/lib/auth";
import { createNote } from "@/lib/notes";

const mockGetSession = vi.mocked(auth.api.getSession);
const mockCreateNote = vi.mocked(createNote);

const mockSession = { user: { id: "user-1", email: "test@test.com" } };

const mockNote = {
  id: "note-1",
  userId: "user-1",
  title: "Test Note",
  contentJson: '{"type":"doc","content":[]}',
  isPublic: false,
  publicSlug: null,
  createdAt: "2024-01-01T00:00:00",
  updatedAt: "2024-01-01T00:00:00",
};

function makeRequest(body: object): Request {
  return new Request("http://localhost/api/notes", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
}

beforeEach(() => {
  vi.clearAllMocks();
});

describe("POST /api/notes", () => {
  it("returns 401 when not authenticated", async () => {
    mockGetSession.mockResolvedValueOnce(null);
    const res = await POST(makeRequest({}));
    expect(res.status).toBe(401);
  });

  it("calls createNote with session.user.id and body", async () => {
    mockGetSession.mockResolvedValueOnce(mockSession as never);
    mockCreateNote.mockReturnValueOnce(mockNote);
    await POST(makeRequest({ title: "My Note", contentJson: { type: "doc" } }));
    expect(mockCreateNote).toHaveBeenCalledWith("user-1", expect.objectContaining({ title: "My Note" }));
  });

  it("returns 201 with note JSON", async () => {
    mockGetSession.mockResolvedValueOnce(mockSession as never);
    mockCreateNote.mockReturnValueOnce(mockNote);
    const res = await POST(makeRequest({ title: "My Note" }));
    expect(res.status).toBe(201);
    const json = await res.json();
    expect(json.id).toBe("note-1");
  });

  it("passes undefined contentJson when body.contentJson is an array", async () => {
    mockGetSession.mockResolvedValueOnce(mockSession as never);
    mockCreateNote.mockReturnValueOnce(mockNote);
    await POST(makeRequest({ title: "Test", contentJson: [1, 2, 3] }));
    const call = mockCreateNote.mock.calls[0][1];
    expect(call.contentJson).toBeUndefined();
  });

  it("passes undefined contentJson when body.contentJson is a string", async () => {
    mockGetSession.mockResolvedValueOnce(mockSession as never);
    mockCreateNote.mockReturnValueOnce(mockNote);
    await POST(makeRequest({ title: "Test", contentJson: "not an object" }));
    const call = mockCreateNote.mock.calls[0][1];
    expect(call.contentJson).toBeUndefined();
  });

  it("handles unparseable JSON body gracefully", async () => {
    mockGetSession.mockResolvedValueOnce(mockSession as never);
    mockCreateNote.mockReturnValueOnce(mockNote);
    const req = new Request("http://localhost/api/notes", {
      method: "POST",
      body: "not json",
      headers: { "Content-Type": "application/json" },
    });
    const res = await POST(req);
    expect(res.status).toBe(201);
    expect(mockCreateNote).toHaveBeenCalledWith("user-1", {
      title: undefined,
      contentJson: undefined,
    });
  });

  it("trims and truncates title to 500 chars", async () => {
    mockGetSession.mockResolvedValueOnce(mockSession as never);
    mockCreateNote.mockReturnValueOnce(mockNote);
    const longTitle = " " + "a".repeat(600) + " ";
    await POST(makeRequest({ title: longTitle }));
    const call = mockCreateNote.mock.calls[0][1];
    expect(call.title?.length).toBe(500);
  });
});
