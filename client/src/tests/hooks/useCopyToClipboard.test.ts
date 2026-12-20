import { act, renderHook } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { useCopyToClipboard } from "@/hooks/useCopyToClipboard";

const popSnackbar = vi.fn();

vi.mock("@/contexts/SnackbarContext", () => ({
  useSnackbar: () => ({ popSnackbar }),
}));

const writeText = vi.fn();

describe("useCopyToClipboard", () => {
  beforeEach(() => {
    Object.defineProperty(navigator, "clipboard", {
      value: { writeText },
      configurable: true,
    });
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.clearAllMocks();
  });

  it("copie le texte et marque l'état copié", async () => {
    writeText.mockResolvedValue(undefined);
    const { result } = renderHook(() => useCopyToClipboard());

    let copied = false;
    await act(async () => {
      copied = await result.current.copy("secret");
    });

    expect(copied).toBe(true);
    expect(writeText).toHaveBeenCalledWith("secret");
    expect(result.current.copied).toBe(true);
    expect(popSnackbar).not.toHaveBeenCalled();
  });

  it("affiche un toast d'erreur sans rejeter quand la copie échoue", async () => {
    writeText.mockRejectedValue(new Error("denied"));
    const { result } = renderHook(() =>
      useCopyToClipboard({ errorKey: "custom.error" }),
    );

    let copied = true;
    await act(async () => {
      copied = await result.current.copy("secret");
    });

    expect(copied).toBe(false);
    expect(result.current.copied).toBe(false);
    expect(popSnackbar).toHaveBeenCalledWith("custom.error", "error");
  });

  it("réinitialise l'état copié après le délai", async () => {
    vi.useFakeTimers();
    writeText.mockResolvedValue(undefined);
    const { result } = renderHook(() => useCopyToClipboard({ resetMs: 1000 }));

    await act(async () => {
      await result.current.copy("texte");
    });
    expect(result.current.copied).toBe(true);

    act(() => vi.advanceTimersByTime(1000));
    expect(result.current.copied).toBe(false);
  });

  it("réinitialise l'état copié à la demande", async () => {
    writeText.mockResolvedValue(undefined);
    const { result } = renderHook(() => useCopyToClipboard());

    await act(async () => {
      await result.current.copy("texte");
    });
    act(() => result.current.reset());

    expect(result.current.copied).toBe(false);
  });
});
