import Box from "@mui/material/Box";
import ClickAwayListener from "@mui/material/ClickAwayListener";
import type React from "react";
import { useCallback, useEffect, useState } from "react";
import { FieldStep } from "@/components/ui/forms/FilterBuilder/_components/FieldStep";
import { FilterControl } from "@/components/ui/forms/FilterBuilder/_components/FilterControl";
import { ValueStep } from "@/components/ui/forms/FilterBuilder/_components/ValueStep";
import {
  CLOSED,
  popoverSx,
} from "@/components/ui/forms/FilterBuilder/constants";
import type {
  FilterBuilderProps,
  PopoverState,
} from "@/components/ui/forms/FilterBuilder/types";

export const FilterBuilder: React.FC<FilterBuilderProps> = ({
  fields,
  value,
  onChange,
  labels,
}) => {
  const [popover, setPopover] = useState<PopoverState>(CLOSED);

  const close = useCallback(() => setPopover(CLOSED), []);

  useEffect(() => {
    if (popover.step === "closed") return;

    const handleKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") close();
    };

    document.addEventListener("keydown", handleKey);

    return () => document.removeEventListener("keydown", handleKey);
  }, [popover.step, close]);

  const fieldOf = (key: string | undefined) =>
    fields.find((field) => field.key === key) ?? null;

  const [singleField] = fields.length === 1 ? fields : [];

  const openField = () =>
    setPopover((current) => {
      if (singleField)
        return current.step === "closed"
          ? { step: "value", field: singleField.key }
          : CLOSED;
      return current.step === "field" ? CLOSED : { step: "field" };
    });

  const openValues = () => {
    if (!value) return;
    setPopover((current) =>
      current.step === "value" ? CLOSED : { step: "value", field: value.field },
    );
  };

  const toggleValue = (fieldKey: string, option: string) => {
    const current = value?.field === fieldKey ? value.values : [];
    const next = current.includes(option)
      ? current.filter((item) => item !== option)
      : [...current, option];

    onChange(next.length ? { field: fieldKey, values: next } : null);
  };

  const renderPopover = () => {
    if (popover.step === "closed") return null;

    if (popover.step === "field") {
      return (
        <Box sx={popoverSx}>
          <FieldStep
            fields={fields}
            selectedField={value?.field}
            selectedCount={value?.values.length ?? 0}
            labels={labels}
            onSelect={(fieldKey) =>
              setPopover({ step: "value", field: fieldKey })
            }
          />
        </Box>
      );
    }

    const field = fieldOf(popover.field);
    if (!field) return null;

    return (
      <Box sx={popoverSx}>
        <ValueStep
          field={field}
          values={value?.field === field.key ? value.values : []}
          labels={labels}
          onToggle={(option) => toggleValue(field.key, option)}
          onClear={() => onChange(null)}
          onBack={singleField ? undefined : () => setPopover({ step: "field" })}
        />
      </Box>
    );
  };

  return (
    <ClickAwayListener
      mouseEvent={popover.step === "closed" ? false : "onMouseDown"}
      touchEvent={false}
      onClickAway={close}
    >
      <Box
        role="group"
        aria-label={labels.title}
        sx={{ position: "relative", display: "inline-flex", flexShrink: 0 }}
      >
        <FilterControl
          field={fieldOf(value?.field)}
          criterion={value}
          labels={labels}
          onEditField={openField}
          onEditValues={openValues}
          open={popover.step !== "closed"}
          onClear={() => {
            close();
            onChange(null);
          }}
        />
        {renderPopover()}
      </Box>
    </ClickAwayListener>
  );
};
