import { createFileRoute } from "@tanstack/react-router";
import { UsersPage } from "@/components/routes/Admin/Users";
import {
  sanitizeUserFiltersSearch,
  type UserFiltersSearch,
} from "@/components/routes/Admin/Users/filterParams";

export const Route = createFileRoute("/_authenticated/_admin/users")({
  validateSearch: (search: Record<string, unknown>): UserFiltersSearch =>
    sanitizeUserFiltersSearch(search),
  component: UsersPage,
});
