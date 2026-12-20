import { DEMO_USER_NAMES } from "@/components/features/Landing/Demo/fixtures/ids";
import { initialsFromName } from "@/formatters/initials";

export const ADMIN_GROUP = "admin";

export const NAV_GROUP = "nav";

export const PROFILE_INITIALS = initialsFromName(DEMO_USER_NAMES.camille);
