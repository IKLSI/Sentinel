import CheckOutlined from "@mui/icons-material/CheckOutlined";
import Box from "@mui/material/Box";
import type React from "react";
import { useMemo, useState } from "react";
import { OptionList } from "@/components/ui/forms/FilterBuilder/_components/OptionList";
import { OptionRow } from "@/components/ui/forms/FilterBuilder/_components/OptionRow";
import { PopoverSearch } from "@/components/ui/forms/FilterBuilder/_components/PopoverSearch";
import type { FieldStepProps } from "@/components/ui/forms/FilterBuilder/types";

export const FieldStep: React.FC<FieldStepProps> = ({
  fields,
  selectedField,
  labels,
  onSelect,
}) => {
  const [query, setQuery] = useState("");
  const [activeIndex, setActiveIndex] = useState(0);

  const matches = useMemo(
    () =>
      fields.filter((field) =>
        field.label.toLowerCase().includes(query.trim().toLowerCase()),
      ),
    [fields, query],
  );

  const handleKeyDown = (event: React.KeyboardEvent) => {
    if (!matches.length) return;
    if (event.key === "ArrowDown") {
      event.preventDefault();
      setActiveIndex((index) => (index + 1) % matches.length);
      return;
    }
    if (event.key === "ArrowUp") {
      event.preventDefault();
      setActiveIndex((index) => (index - 1 + matches.length) % matches.length);
      return;
    }
    if (event.key === "Enter") {
      event.preventDefault();
      onSelect(matches[Math.min(activeIndex, matches.length - 1)].key);
    }
  };

  return (
    <>
      <PopoverSearch
        divider
        placeholder={labels.fieldPlaceholder}
        value={query}
        onChange={(value) => {
          setQuery(value);
          setActiveIndex(0);
        }}
        onKeyDown={handleKeyDown}
      />

      <OptionList emptyLabel={labels.noField} isEmpty={matches.length === 0}>
        {matches.map((field, index) => (
          <OptionRow
            key={field.key}
            label={field.label}
            active={index === activeIndex}
            selected={field.key === selectedField}
            trailing={
              field.key === selectedField ? (
                <CheckOutlined sx={{ fontSize: 13, color: "var(--accent)" }} />
              ) : (
                <Box
                  component="span"
                  sx={{
                    fontVariantNumeric: "tabular-nums",
                    fontSize: "10px",
                    color: "var(--muted)",
                  }}
                >
                  {field.options.length}
                </Box>
              )
            }
            onClick={() => onSelect(field.key)}
            onMouseEnter={() => setActiveIndex(index)}
          />
        ))}
      </OptionList>
    </>
  );
};
