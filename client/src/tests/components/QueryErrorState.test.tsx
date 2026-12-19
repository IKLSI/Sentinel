import type React from "react";
import { describe, expect, it, vi } from "vitest";
import { QueryErrorState } from "@/components/ui/common/feedback/QueryErrorState";
import { isNotFoundError } from "@/helpers/apiError";
import { render, screen } from "@/tests/test-utils";

vi.mock("@tanstack/react-router", () => ({
  Link: ({
    to,
    children,
    ...props
  }: {
    to: string;
    children: React.ReactNode;
  }) => (
    <a href={to} {...props}>
      {children}
    </a>
  ),
}));

const NOT_FOUND = {
  title: "Ticket introuvable",
  subtitle: "Ce ticket n'existe pas.",
  backTo: "/tickets",
  backLabel: "Retour aux tickets",
};

const httpError = (status: number) => ({ response: { status } });

describe("isNotFoundError", () => {
  it("ne reconnaît que les réponses 404", () => {
    expect(isNotFoundError(httpError(404))).toBe(true);
    expect(isNotFoundError(httpError(500))).toBe(false);
    expect(isNotFoundError(new Error("Network Error"))).toBe(false);
    expect(isNotFoundError(null)).toBe(false);
  });
});

describe("QueryErrorState", () => {
  it("affiche l'état introuvable avec un lien vers la liste sur une 404", async () => {
    render(
      <QueryErrorState
        error={httpError(404)}
        onRetry={vi.fn()}
        retrying={false}
        notFound={NOT_FOUND}
      />,
    );

    expect(await screen.findByText(NOT_FOUND.title)).toBeInTheDocument();
    expect(screen.getByText(NOT_FOUND.subtitle)).toBeInTheDocument();
    expect(
      screen.getByRole("link", { name: NOT_FOUND.backLabel }),
    ).toHaveAttribute("href", NOT_FOUND.backTo);
    expect(
      screen.queryByRole("button", { name: "common.retry" }),
    ).not.toBeInTheDocument();
  });

  it("propose de réessayer sur une autre erreur", async () => {
    const onRetry = vi.fn();
    const { user } = render(
      <QueryErrorState
        error={new Error("Network Error")}
        onRetry={onRetry}
        retrying={false}
        notFound={NOT_FOUND}
      />,
    );

    await user.click(
      await screen.findByRole("button", { name: "common.retry" }),
    );

    expect(onRetry).toHaveBeenCalledOnce();
    expect(screen.queryByText(NOT_FOUND.title)).not.toBeInTheDocument();
  });
});
