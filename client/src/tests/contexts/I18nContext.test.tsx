import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { loadBundledTranslations } from "@/configs/bundledTranslations";
import { I18nProvider, useT } from "@/contexts/I18nContext";
import { Language } from "@/enums";

const Greeting = () => <p>{useT()("common.greeting")}</p>;

describe("I18nProvider", () => {
  it("affiche les traductions embarquées quand l'API est injoignable et sans cache", async () => {
    vi.mocked(loadBundledTranslations).mockResolvedValue({
      "common.greeting": "Bonjour",
    });

    render(
      <I18nProvider initialLanguage={Language.Fr}>
        <Greeting />
      </I18nProvider>,
    );

    expect(await screen.findByText("Bonjour")).toBeInTheDocument();
    expect(loadBundledTranslations).toHaveBeenCalledWith(Language.Fr);
  });
});
