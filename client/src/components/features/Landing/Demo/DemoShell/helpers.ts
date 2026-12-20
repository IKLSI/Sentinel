import { NAV_GROUP } from "@/components/features/Landing/Demo/DemoShell/constants";
import { NAV_SECTIONS } from "@/components/layout/Sidebar/constants";

export const sectionsOf = (groupKey: string) =>
  NAV_SECTIONS.filter((section) => (section.group ?? NAV_GROUP) === groupKey);

export const noop = () => {};
