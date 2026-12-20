import { SHOWCASE } from "@/components/features/Landing/constants";
import { REPOSITORY_HOST_LOGOS } from "@/components/features/Landing/ecosystemLogos";
export const STEP_IDS = ["connect", "cross", "result"] as const;

export const TITLE_ID = "landing-how-it-works-title";

export const CONNECTED_REPOSITORIES = [
  { logo: REPOSITORY_HOST_LOGOS.github, name: SHOWCASE.onlineStoreRepository },
  {
    logo: REPOSITORY_HOST_LOGOS.gitlab,
    name: SHOWCASE.customerPortalRepository,
  },
] as const;
