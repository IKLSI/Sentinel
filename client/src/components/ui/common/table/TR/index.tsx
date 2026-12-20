import TableRow from "@mui/material/TableRow";
import type React from "react";
import { useContext } from "react";
import type { TRProps } from "@/components/ui/common/table/types";
import { VirtualRowMeasureContext } from "@/components/ui/common/table/VirtualTable/context";

export const TR: React.FC<TRProps> = ({ children, index }) => {
  const measureRow = useContext(VirtualRowMeasureContext);

  return (
    <TableRow
      hover
      data-index={index}
      ref={index === undefined ? undefined : (measureRow ?? undefined)}
    >
      {children}
    </TableRow>
  );
};
