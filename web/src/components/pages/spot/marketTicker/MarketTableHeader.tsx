"use client"
import TableHeaderSortable from "@/components/fragments/customHistoryTable/TableHeaderSortable";
import { Icon } from '@iconify/react';
import SortHorizontal from '@iconify-icons/solar/sort-horizontal-outline';
import { RenamedMarketTickerObjT } from "./useMarketTickersMsg";
import { useTranslation } from "react-i18next";

export type headerType = "changes" | "vol"

interface MarketTableHeaderProps {
  headerType: headerType;
  onHeaderToggle: () => void;
  activeSortKey: string | null;
  onSort: (items: unknown) => void;
  onActiveSortChange: (key: string | null) => void;
  filteredPairs: Record<string, unknown>[] | RenamedMarketTickerObjT[] | unknown;
}

const MarketTableHeader = ({
  headerType,
  onHeaderToggle,
  activeSortKey,
  onSort,
  onActiveSortChange,
  filteredPairs,
}: MarketTableHeaderProps) => {

  const {t} = useTranslation()

  return (
    <div className="flex justify-between gap-2 text-xs">
      <TableHeaderSortable
        buttonLabel={t(`spot:pair`)}
        sortKey="market"
        itemsList={filteredPairs as Record<string, unknown>[]}
        onSort={onSort}
        isActiveSort={activeSortKey === "market"}
        onActiveSortChange={onActiveSortChange}
      />
      <div className="flex gap-1">
        <TableHeaderSortable
          buttonLabel={t(`spot:LastPrice`)}
          sortKey="closePrice"
          itemsList={filteredPairs as Record<string, unknown>[]}
          onSort={onSort}
          isActiveSort={activeSortKey === "closePrice"}
          onActiveSortChange={onActiveSortChange}
        />
        <span>/</span>
        <TableHeaderSortable
          buttonLabel={headerType === "changes" ? t(`spot:changes-24`) : t(`spot:vol`)}
          sortKey={headerType === "changes" ? "openPrice" : "quoteAmount"}
          itemsList={filteredPairs as Record<string, unknown>[]}
          onSort={onSort}
          isActiveSort={
            activeSortKey === (headerType === "changes" ? "openPrice" : "quoteAmount")
          }
          onActiveSortChange={onActiveSortChange}
        />
        <button onClick={onHeaderToggle}>
          <Icon icon={SortHorizontal} width={16}/>
        </button>
      </div>
    </div>
  );
}

export default MarketTableHeader;