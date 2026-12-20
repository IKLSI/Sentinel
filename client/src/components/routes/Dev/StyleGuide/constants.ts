import { BadgesSection } from "@/components/routes/Dev/StyleGuide/_components/BadgesSection";
import { ButtonsSection } from "@/components/routes/Dev/StyleGuide/_components/ButtonsSection";
import { ColorsSection } from "@/components/routes/Dev/StyleGuide/_components/ColorsSection";
import { FieldsSection } from "@/components/routes/Dev/StyleGuide/_components/FieldsSection";
import { IconsSection } from "@/components/routes/Dev/StyleGuide/_components/IconsSection";
import { OverlaysSection } from "@/components/routes/Dev/StyleGuide/_components/OverlaysSection";
import { RadiusElevationSection } from "@/components/routes/Dev/StyleGuide/_components/RadiusElevationSection";
import { StatesSection } from "@/components/routes/Dev/StyleGuide/_components/StatesSection";
import { TablesSection } from "@/components/routes/Dev/StyleGuide/_components/TablesSection";
import { TypographySection } from "@/components/routes/Dev/StyleGuide/_components/TypographySection";

export const SECTIONS = [
  { id: "colors", key: "colors", Content: ColorsSection },
  { id: "typography", key: "typography", Content: TypographySection },
  {
    id: "radius-elevation",
    key: "radius_elevation",
    Content: RadiusElevationSection,
  },
  { id: "icons", key: "icons", Content: IconsSection },
  { id: "buttons", key: "buttons", Content: ButtonsSection },
  { id: "fields", key: "fields", Content: FieldsSection },
  { id: "badges", key: "badges", Content: BadgesSection },
  { id: "tables", key: "tables", Content: TablesSection },
  { id: "overlays", key: "overlays", Content: OverlaysSection },
  { id: "states", key: "states", Content: StatesSection },
] as const;

export const CENTERED_SX = {
  maxWidth: "960px",
  mx: "auto",
  px: { xs: "16px", md: "32px" },
} as const;
