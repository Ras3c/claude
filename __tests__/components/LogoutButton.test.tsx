import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import LogoutButton from "@/components/LogoutButton";
import { signOut } from "@/lib/auth-client";
import { useRouter } from "next/navigation";

const mockSignOut = vi.mocked(signOut);
const mockUseRouter = vi.mocked(useRouter);

beforeEach(() => {
  vi.clearAllMocks();
});

describe("LogoutButton", () => {
  it("renders a Log out button", () => {
    const mockPush = vi.fn();
    mockUseRouter.mockReturnValue({ push: mockPush, replace: vi.fn(), refresh: vi.fn() } as never);
    render(<LogoutButton />);
    expect(screen.getByRole("button", { name: /log out/i })).toBeTruthy();
  });

  it("calls signOut when clicked", async () => {
    const mockPush = vi.fn();
    mockUseRouter.mockReturnValue({ push: mockPush, replace: vi.fn(), refresh: vi.fn() } as never);
    mockSignOut.mockResolvedValueOnce(undefined as never);
    render(<LogoutButton />);
    await userEvent.click(screen.getByRole("button", { name: /log out/i }));
    expect(mockSignOut).toHaveBeenCalledOnce();
  });

  it("calls router.push('/authenticate') after signOut", async () => {
    const mockPush = vi.fn();
    mockUseRouter.mockReturnValue({ push: mockPush, replace: vi.fn(), refresh: vi.fn() } as never);
    mockSignOut.mockResolvedValueOnce(undefined as never);
    render(<LogoutButton />);
    await userEvent.click(screen.getByRole("button", { name: /log out/i }));
    expect(mockPush).toHaveBeenCalledWith("/authenticate");
  });

  it("calls signOut before router.push", async () => {
    const callOrder: string[] = [];
    const mockPush = vi.fn(() => { callOrder.push("push"); });
    mockUseRouter.mockReturnValue({ push: mockPush, replace: vi.fn(), refresh: vi.fn() } as never);
    mockSignOut.mockImplementation(async () => { callOrder.push("signOut"); return undefined as never; });
    render(<LogoutButton />);
    await userEvent.click(screen.getByRole("button", { name: /log out/i }));
    expect(callOrder).toEqual(["signOut", "push"]);
  });
});
