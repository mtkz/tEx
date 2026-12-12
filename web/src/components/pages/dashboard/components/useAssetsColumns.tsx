import { useTranslation } from "react-i18next";
import { ModifiedBalance } from "./useAssets";
import Link from "next/link";
import { ROUTES } from "@/utils/routes";
import Image from "next/image";
// import { BalanceT } from "@/queries";
import { formatWithCommas, truncateToPrecision } from "@/utils";
import { CustomButton } from "@/components/elements/CustomButton";
import MaskedValue from "./MaskedValue";

export const useAssetsColumns = (isHidden: boolean) => {
  const { t, i18n: { language } } = useTranslation("dashboard");
  const columns = [
    { key: "symbol", label: t("crypto"), isSortable: true },
    { key: "total", label: t("total"), isSortable: true },
    { key: "available", label: t("available-balance"), isSortable: true },
    { key: "frozen", label: t("frozen-balance"), isSortable: true },
    // { key: "value", label: t("usdt-valuation"), isSortable: true },
    { key: "action", label: t("action"), isSortable: false },
  ];

  const renderCell = (
    row: ModifiedBalance,
    columnKey: keyof ModifiedBalance | "action"
  ) => {
    if (columnKey === "action") {
      return (
        <div className="flex gap-1 h-full items-center justify-end">
          <CustomButton
            as={Link}
            href={row.type.toLowerCase() === 'fiat' ? `${ROUTES.fiatDeposit(language, 'card-to-card')}` : `${ROUTES.deposit(row.symbol)}`}
            size="md"
            variant="light"
            color="primary"
          >
            {t("deposit")}
          </CustomButton>

          <CustomButton
            as={Link}
            href={row.type.toLowerCase() === 'fiat' ? `${ROUTES.withdraw('fiat')}` : `${ROUTES.withdraw()}?currency=${row.symbol}`}
            size="md"
            variant="light"
            color="primary"
          >
            {t("withdraw")}
          </CustomButton>

          <CustomButton
            as={Link}
            href={`${ROUTES.convert(row.symbol)}`}
            size="md"
            variant="light"
            color="primary"
          >
            {t("convert")}
          </CustomButton>

          <CustomButton
            as={Link}
            href={ROUTES.spotTrade(`${row.symbol}_USDT`)}
            size="md"
            variant="light"
            color="primary"
          >
            {t("trade")}
          </CustomButton>
        </div>
      );
    }

    const cell = row[columnKey as keyof ModifiedBalance];
    switch (columnKey) {
      case "symbol":
        const symbol = cell as string;
        return (
          <div className="flex gap-2 items-center">
            <Image
              width={24}
              height={24}
              className="rounded-full"
              src={row.iconUrl}
              alt={symbol}
            />
            <div className="flex flex-col">
              <span className="text-sm font-medium">{symbol}</span>
              <span className="text-xs text-content4-foreground">
                {row.name}
              </span>
            </div>
          </div>
        );

      case "total":
        const total = cell as string;
        const totalUSDT = row.value?.total
          ? formatWithCommas(truncateToPrecision(+row.value?.total, 2))
          : null;
        return (
          <div className="flex flex-col items-start">
            <div className="flex gap-0.5 rtl:flex-row-reverse text-sm font-medium text-nowrap">
              <MaskedValue
                value={formatWithCommas(truncateToPrecision(+total, 2))}
                isHidden={isHidden}
              />
              <span>{row.symbol}</span>
            </div>

            <span className="text-xs text-content4-foreground">
              $ <MaskedValue value={totalUSDT} isHidden={isHidden} />
            </span>
          </div>
        );

      case "available":
        const available = cell as string;
        const availableUSDT = row.value?.available
          ? formatWithCommas(truncateToPrecision(+row.value?.available, 2))
          : null;
        return (
          <div className="flex flex-col items-start">
            <div className="flex gap-0.5 rtl:flex-row-reverse text-sm font-medium text-nowrap">
              <MaskedValue
                value={formatWithCommas(truncateToPrecision(+available, 2))}
                isHidden={isHidden}
              />
              <span>{row.symbol}</span>
            </div>

            <span className="text-xs text-content4-foreground">
              $ <MaskedValue value={availableUSDT} isHidden={isHidden} />
            </span>
          </div>
        );

      case "frozen":
        const frozen = cell as string;
        const frozenUSDT = row.value?.frozen
          ? formatWithCommas(truncateToPrecision(+row.value?.frozen, 2))
          : null;
        return (
          <div className="flex flex-col items-start">
            <div className="flex gap-0.5 rtl:flex-row-reverse text-sm font-medium text-nowrap">
              <MaskedValue
                value={formatWithCommas(truncateToPrecision(+frozen, 2))}
                isHidden={isHidden}
              />
              <span>{row.symbol}</span>
            </div>

            <span className="text-xs text-content4-foreground">
              $ <MaskedValue value={frozenUSDT} isHidden={isHidden} />
            </span>
          </div>
        );

      // case "value":
      //   const value = cell as BalanceT;
      //   return (
      //     <span className="text-sm font-medium text-nowrap">
      //       <MaskedValue
      //         value={formatWithCommas(truncateToPrecision(+value?.total, 2))}
      //         isHidden={isHidden}
      //       />{" "}
      //       USDT
      //     </span>
      //   );
    }
  };

  return { columns, renderCell };
};
