import { render, screen } from "@testing-library/react";
import { I18nextProvider, useTranslation } from "react-i18next";
import { describe, expect, it, vi } from "vitest";
import { loadBundledTranslations } from "@/configs/bundledTranslations";
import { createI18n } from "@/configs/i18n";
import { Language } from "@/enums";

const Greeting = () => {
  const { t } = useTranslation();
  return <p>{t("common.greeting", { name: "Ada" })}</p>;
};

describe("createI18n", () => {
  it("affiche les traductions embarquées quand l'API est injoignable et sans cache", async () => {
    vi.mocked(loadBundledTranslations).mockResolvedValue({
      "common.greeting": "Bonjour {name}",
    });

    render(
      <I18nextProvider i18n={createI18n(Language.Fr)}>
        <Greeting />
      </I18nextProvider>,
    );

    expect(await screen.findByText("Bonjour Ada")).toBeInTheDocument();
    expect(loadBundledTranslations).toHaveBeenCalledWith(Language.Fr);
  });

  it("laisse intact un paramètre absent", async () => {
    vi.mocked(loadBundledTranslations).mockResolvedValue({
      "common.template": "Projet {{PROJECT_NAME}} {count}",
    });
    const i18n = createI18n(Language.En);

    await vi.waitFor(() =>
      expect(i18n.t("common.template", { count: 2 })).toBe(
        "Projet {{PROJECT_NAME}} 2",
      ),
    );
  });
});
