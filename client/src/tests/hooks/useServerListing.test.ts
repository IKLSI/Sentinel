import { act, renderHook } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { FilterCriterion } from "@/components/ui/forms/FilterBuilder/types";
import { SortDirection, TicketSortField } from "@/enums";
import {
  initialTicketsListParams,
  queryFromCriterion,
  TICKETS_DEFAULT_SORT,
} from "@/features/tickets/pages/TicketsPage/filterParams";
import { useServerListing } from "@/hooks/useServerListing";

const SEARCH_DEBOUNCE_MS = 300;

const PRIORITY_CRITERION: FilterCriterion = {
  field: "priority",
  values: ["critical"],
};

const renderListing = (
  criterion: FilterCriterion | null = null,
  onCriterionChange = vi.fn(),
) =>
  renderHook(() =>
    useServerListing({
      criterion,
      onCriterionChange,
      defaultSort: TICKETS_DEFAULT_SORT,
      criteriaOf: queryFromCriterion,
    }),
  );

describe("useServerListing", () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it("construit les paramètres initiaux identiques à ceux du préchargement de la route", () => {
    const { result } = renderListing(PRIORITY_CRITERION);

    expect(result.current.listParams).toEqual({
      page: 1,
      pageSize: 25,
      sortBy: TicketSortField.Priority,
      sortDirection: SortDirection.Desc,
      priority: ["critical"],
    });
    expect(result.current.listParams).toEqual(
      initialTicketsListParams(PRIORITY_CRITERION),
    );
  });

  it("n'applique la recherche qu'après le délai et revient à la première page", () => {
    const { result } = renderListing();

    act(() => result.current.pagination.setPage(3));
    act(() => result.current.handleSearchChange("lodash"));

    expect(result.current.search).toBe("lodash");
    expect(result.current.listParams).not.toHaveProperty("search");
    expect(result.current.listParams.page).toBe(1);

    act(() => {
      vi.advanceTimersByTime(SEARCH_DEBOUNCE_MS);
    });

    expect(result.current.listParams.search).toBe("lodash");
    expect(result.current.debouncedSearch).toBe("lodash");
  });

  it("revient à la première page et transmet le nouveau critère", () => {
    const onCriterionChange = vi.fn();
    const { result } = renderListing(null, onCriterionChange);

    act(() => result.current.pagination.setPage(2));
    act(() => result.current.handleCriterionChange(PRIORITY_CRITERION));

    expect(onCriterionChange).toHaveBeenCalledWith(PRIORITY_CRITERION);
    expect(result.current.listParams.page).toBe(1);
  });

  it("inverse le sens du tri sur la même colonne", () => {
    const { result } = renderListing();

    act(() => result.current.toggleSort(TicketSortField.Priority));

    expect(result.current.listParams.sortDirection).toBe(SortDirection.Asc);
  });
});
