import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import DeleteNoteButton from "@/components/DeleteNoteButton";
import { useRouter } from "next/navigation";

const mockUseRouter = vi.mocked(useRouter);

function setup(noteId = "note-1") {
  const mockPush = vi.fn();
  mockUseRouter.mockReturnValue({ push: mockPush, replace: vi.fn(), refresh: vi.fn() } as never);
  const utils = render(<DeleteNoteButton noteId={noteId} />);
  return { mockPush, ...utils };
}

beforeEach(() => {
  vi.clearAllMocks();
  vi.stubGlobal("fetch", vi.fn().mockResolvedValue({ ok: true }));
});

describe("DeleteNoteButton", () => {
  it("renders a Delete button", () => {
    setup();
    expect(screen.getByRole("button", { name: /^delete$/i })).toBeTruthy();
  });

  it("dialog is not visible initially", () => {
    const { container } = setup();
    const dialog = container.querySelector("dialog");
    expect(dialog).not.toHaveAttribute("open");
  });

  it("shows dialog when Delete button is clicked", async () => {
    const { container } = setup();
    await userEvent.click(screen.getByRole("button", { name: /^delete$/i }));
    expect(container.querySelector("dialog")).toHaveAttribute("open");
  });

  it("closes dialog when Cancel is clicked", async () => {
    const { container } = setup();
    await userEvent.click(screen.getByRole("button", { name: /^delete$/i }));
    await userEvent.click(screen.getByRole("button", { name: /cancel/i }));
    expect(container.querySelector("dialog")).not.toHaveAttribute("open");
  });

  it("dialog shows 'This action cannot be undone'", async () => {
    setup();
    await userEvent.click(screen.getByRole("button", { name: /^delete$/i }));
    expect(screen.getByText(/this action cannot be undone/i)).toBeTruthy();
  });

  it("calls fetch DELETE /api/notes/:noteId on confirm", async () => {
    setup("note-123");
    // Open dialog
    await userEvent.click(screen.getAllByRole("button", { name: /^delete$/i })[0]);
    // Click the confirm button (last "Delete" button, inside the dialog)
    const deleteButtons = screen.getAllByRole("button", { name: /^delete$/i });
    await userEvent.click(deleteButtons[deleteButtons.length - 1]);
    expect(vi.mocked(fetch)).toHaveBeenCalledWith(
      "/api/notes/note-123",
      expect.objectContaining({ method: "DELETE" })
    );
  });

  it("calls router.push('/dashboard') after fetch", async () => {
    const { mockPush } = setup("note-1");
    await userEvent.click(screen.getAllByRole("button", { name: /^delete$/i })[0]);
    const deleteButtons = screen.getAllByRole("button", { name: /^delete$/i });
    await userEvent.click(deleteButtons[deleteButtons.length - 1]);
    expect(mockPush).toHaveBeenCalledWith("/dashboard");
  });
});
