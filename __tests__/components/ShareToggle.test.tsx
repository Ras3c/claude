import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { render, screen, waitFor, fireEvent, act } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import ShareToggle from "@/components/ShareToggle";

const mockFetch = vi.fn();

// Define clipboard once with configurable:true so it can be redefined by userEvent
Object.defineProperty(navigator, "clipboard", {
  value: { writeText: vi.fn().mockResolvedValue(undefined) },
  writable: true,
  configurable: true,
});

beforeEach(() => {
  vi.stubGlobal("fetch", mockFetch);
  Object.defineProperty(window, "location", {
    value: { origin: "http://localhost:3000" },
    writable: true,
    configurable: true,
  });
});

afterEach(() => {
  vi.clearAllMocks();
  vi.useRealTimers();
});

describe("ShareToggle", () => {
  describe("initial render", () => {
    it("renders toggle with aria-checked=false when private", () => {
      render(<ShareToggle noteId="note-1" initialIsPublic={false} initialSlug={null} />);
      expect(screen.getByRole("switch")).toHaveAttribute("aria-checked", "false");
    });

    it("renders toggle with aria-checked=true when public", () => {
      render(<ShareToggle noteId="note-1" initialIsPublic={true} initialSlug="slug123" />);
      expect(screen.getByRole("switch")).toHaveAttribute("aria-checked", "true");
    });

    it("does NOT show copy link section when private", () => {
      render(<ShareToggle noteId="note-1" initialIsPublic={false} initialSlug={null} />);
      expect(screen.queryByRole("button", { name: /copy/i })).toBeNull();
    });

    it("shows public URL link when public and slug provided", () => {
      render(<ShareToggle noteId="note-1" initialIsPublic={true} initialSlug="slug123" />);
      expect(screen.getByRole("link")).toHaveAttribute("href", "/p/slug123");
    });
  });

  describe("toggle interaction", () => {
    it("calls fetch POST /api/notes/:id/share with { isPublic: true } when toggling on", async () => {
      mockFetch.mockResolvedValueOnce({
        ok: true,
        json: async () => ({ isPublic: true, publicSlug: "newslug" }),
      });
      render(<ShareToggle noteId="note-1" initialIsPublic={false} initialSlug={null} />);
      await userEvent.click(screen.getByRole("switch"));
      expect(mockFetch).toHaveBeenCalledWith(
        "/api/notes/note-1/share",
        expect.objectContaining({
          method: "POST",
          body: JSON.stringify({ isPublic: true }),
        })
      );
    });

    it("updates UI to show public link after successful toggle", async () => {
      mockFetch.mockResolvedValueOnce({
        ok: true,
        json: async () => ({ isPublic: true, publicSlug: "newslug" }),
      });
      render(<ShareToggle noteId="note-1" initialIsPublic={false} initialSlug={null} />);
      await userEvent.click(screen.getByRole("switch"));
      await waitFor(() => {
        expect(screen.getByRole("switch")).toHaveAttribute("aria-checked", "true");
        expect(screen.getByRole("link")).toBeTruthy();
      });
    });

    it("disables the button during fetch", async () => {
      let resolveFetch!: (value: unknown) => void;
      mockFetch.mockReturnValueOnce(
        new Promise((res) => { resolveFetch = res; })
      );
      render(<ShareToggle noteId="note-1" initialIsPublic={false} initialSlug={null} />);
      userEvent.click(screen.getByRole("switch"));
      await waitFor(() => {
        expect(screen.getByRole("switch")).toBeDisabled();
      });
      resolveFetch({ ok: true, json: async () => ({ isPublic: true, publicSlug: "s" }) });
    });

    it("does not update state when fetch returns non-ok response", async () => {
      mockFetch.mockResolvedValueOnce({ ok: false });
      render(<ShareToggle noteId="note-1" initialIsPublic={false} initialSlug={null} />);
      await userEvent.click(screen.getByRole("switch"));
      await waitFor(() => {
        expect(screen.getByRole("switch")).toHaveAttribute("aria-checked", "false");
      });
    });
  });

  describe("copy link", () => {
    it("calls navigator.clipboard.writeText with the full URL", async () => {
      render(<ShareToggle noteId="note-1" initialIsPublic={true} initialSlug="slug123" />);
      await userEvent.click(screen.getByRole("button", { name: /copy/i }));
      expect(navigator.clipboard.writeText).toHaveBeenCalledWith(
        "http://localhost:3000/p/slug123"
      );
    });

    it("shows 'Copied!' after copying", async () => {
      render(<ShareToggle noteId="note-1" initialIsPublic={true} initialSlug="slug123" />);
      await act(async () => {
        fireEvent.click(screen.getByRole("button", { name: /copy/i }));
      });
      expect(screen.getByRole("button", { name: /copied/i })).toBeTruthy();
    });

    it("reverts to 'Copy' after 2 seconds", async () => {
      vi.useFakeTimers({ shouldAdvanceTime: true });
      render(<ShareToggle noteId="note-1" initialIsPublic={true} initialSlug="slug123" />);
      await act(async () => {
        fireEvent.click(screen.getByRole("button", { name: /copy/i }));
      });
      expect(screen.getByRole("button", { name: /copied/i })).toBeTruthy();
      await act(async () => {
        vi.advanceTimersByTime(2000);
      });
      expect(screen.getByRole("button", { name: /^copy$/i })).toBeTruthy();
    });
  });
});
