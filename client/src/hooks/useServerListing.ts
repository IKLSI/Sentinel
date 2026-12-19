import { useCallback, useState } from "react";
import type { FilterCriterion } from "@/components/ui/forms/FilterBuilder/types";
import { useDebouncedValue } from "@/hooks/useDebouncedValue";
import { usePagination } from "@/hooks/usePagination";
import { type SortState, useSortState } from "@/hooks/useSortState";

const SEARCH_DEBOUNCE_MS = 300;

interface ListParamsInput<TSortField extends string, TCriteria extends object> {
  page: number;
  pageSize: number;
  sort: SortState<TSortField>;
  search: string;
  criteria: TCriteria;
}

export const buildListParams = <
  TSortField extends string,
  TCriteria extends object,
>({
  page,
  pageSize,
  sort,
  search,
  criteria,
}: ListParamsInput<TSortField, TCriteria>) => ({
  page,
  pageSize,
  sortBy: sort.col,
  sortDirection: sort.dir,
  ...(search ? { search } : {}),
  ...criteria,
});

interface ServerListingOptions<
  TSortField extends string,
  TCriteria extends object,
> {
  criterion: FilterCriterion | null;
  onCriterionChange: (criterion: FilterCriterion | null) => void;
  defaultSort: SortState<TSortField>;
  criteriaOf: (criterion: FilterCriterion | null) => TCriteria;
}

export const useServerListing = <
  TSortField extends string,
  TCriteria extends object,
>({
  criterion,
  onCriterionChange,
  defaultSort,
  criteriaOf,
}: ServerListingOptions<TSortField, TCriteria>) => {
  const [search, setSearch] = useState("");
  const debouncedSearch = useDebouncedValue(search, SEARCH_DEBOUNCE_MS);
  const pagination = usePagination();
  const { page, pageSize, resetPage } = pagination;
  const [sort, toggleSort] = useSortState<TSortField>(defaultSort);

  const handleSearchChange = useCallback(
    (value: string) => {
      setSearch(value);
      resetPage();
    },
    [resetPage],
  );

  const handleCriterionChange = useCallback(
    (next: FilterCriterion | null) => {
      resetPage();
      onCriterionChange(next);
    },
    [onCriterionChange, resetPage],
  );

  const criteria = criteriaOf(criterion);
  const listParams = buildListParams({
    page,
    pageSize,
    sort,
    search: debouncedSearch,
    criteria,
  });

  return {
    search,
    debouncedSearch,
    handleSearchChange,
    handleCriterionChange,
    pagination,
    sort,
    toggleSort,
    criteria,
    listParams,
  };
};
