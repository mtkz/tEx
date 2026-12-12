import DateRangePickerTabs from "@/components/fragments/customHistoryTable/DateRangePickerTabs";
import { Cryptos, TradingPairs } from "@/components/fragments";
import { useAppendToSearchParams } from "@/hooks";
import {
  Button,
  DateValue,
  Drawer,
  DrawerContent,
  DrawerHeader,
  RangeValue,
  useDisclosure,
} from "@heroui/react";
import classNames from "classnames";
import React, { useState } from "react";
import { useTranslation } from "react-i18next";
import { TableType } from "@/components/fragments/customHistoryTable/OrderHistoryTable";

interface Props {
  historyType?: TableType;
  resetPage: () => void;
}

const HistoryTableFilter = ({ historyType, resetPage }: Props) => {
  const { t } = useTranslation("common");
  const [selected, setSelected] = React.useState("time");
  const [calendarValue, setCalendarValue] =
    React.useState<RangeValue<DateValue> | null>(null);
  const [market, setMarket] = useState<string | number | null>(null);
  const { isOpen, onOpen, onOpenChange } = useDisclosure();
  const [symbol, setSymbol] = useState<string | number | null>(null);

  function ResetHandler() {
    setSelected("time");
    setCalendarValue(null);
    setMarket(null);
    setSymbol(null);
  }

  useAppendToSearchParams([
    { key: "market", value: market ? `${market}` : null },
    { key: "symbol", value: symbol ? `${symbol}` : null },
  ]);

  return (
    <div className="flex justify-between w-full">
      <div
        className={classNames("flex gap-4 items-end w-fit", {
          "px-0": historyType !== "trade",
          "px-3": historyType === "trade",
        })}
      >
        <div className="hidden mdDesktop:block">
          <DateRangePickerTabs
            isDashboard={historyType !== "trade"}
            calendarValue={calendarValue}
            selected={selected}
            setSelected={setSelected}
            setCalendarValue={setCalendarValue}
          />
        </div>

        <Button
          onPress={onOpen}
          className="block mdDesktop:hidden bg-foreground text-background"
          radius="full"
          variant="solid"
        >
          {t("time")}
        </Button>

        <Drawer isOpen={isOpen} onOpenChange={onOpenChange}>
          <DrawerContent>
            {() => (
              <>
                <DrawerHeader className="flex flex-col gap-1">
                  {t("time-filter")}
                </DrawerHeader>
                <div className="w-full relative h-full p-6 space-y-8">
                  <DateRangePickerTabs
                    isDashboard={historyType !== "trade"}
                    calendarValue={calendarValue}
                    selected={selected}
                    setSelected={setSelected}
                    setCalendarValue={setCalendarValue}
                  />
                  <div className="grid grid-cols-2 w-full gap-2.5">
                    <Button
                      fullWidth
                      variant="solid"
                      className="bg-default-300"
                      onPress={() => {
                        ResetHandler();
                        onOpenChange();
                      }}
                    >
                      {t("reset")}
                    </Button>
                    <Button fullWidth color="primary" onPress={onOpenChange}>
                      {t("confirm")}
                    </Button>
                  </div>
                </div>
              </>
            )}
          </DrawerContent>
        </Drawer>

        {historyType === "spot" && (
          <TradingPairs
            onChange={(market) => setMarket(market)}
            market={market}
          />
        )}

        {historyType === "wallet" && (
          <Cryptos onChange={(symbol) => setSymbol(symbol)} symbol={symbol} />
        )}

        <Button
          onPress={() => ResetHandler()}
          variant="bordered"
          className="border-divider"
          radius="full"
        >
          {t("reset")}
        </Button>
      </div>

      {historyType !== "trade" && (
        <div className="flex gap-4 marker items-end">
          <Button
            onPress={resetPage}
            variant="bordered"
            className="border-divider"
            radius="full"
          >
            {t("refresh")}
          </Button>
        </div>
      )}
    </div>
  );
};

export default HistoryTableFilter;
