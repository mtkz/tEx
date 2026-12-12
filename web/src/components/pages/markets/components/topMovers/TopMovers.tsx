import { ChartIcon, GraphDownIcon, GraphUpIcon } from "@/components/icons";
import {
  topGainerHeader,
  topLooserHeader,
  topVolHeader,
} from "public/assets/images";
import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { ModifiedTicker, ModifiedTickerObj } from "../../hooks/useFilterMarkets";
import TopMoversBox from "./TopMoversBox";

interface Props {
  marketTickers?: ModifiedTickerObj;
}

interface TopMoversT {
  topGainers: ModifiedTicker[];
  topLosers: ModifiedTicker[];
  topVolumes: ModifiedTicker[];
}
const TopMovers = ({ marketTickers }: Props) => {
  const [topMovers, setTopMovers] = useState<TopMoversT>();
  const { t } = useTranslation("markets");

  useEffect(() => {
    const worker = new Worker(
      new URL(
        "../../../../../../public/workers/topMoversWorker.ts",
        import.meta.url
      )
    );

    worker.postMessage(marketTickers);

    worker.onmessage = (e) => {
      setTopMovers(e.data);
    };

    return () => {
      worker.terminate();
    };
  }, [marketTickers]);

  return (
    <div className="w-full  gap-6 mb-10 min-h-[192px] hidden lg:grid grid-cols-3">
      <TopMoversBox
        data={topMovers?.topGainers}
        title={t("top-gainers")}
        img={topGainerHeader}
        icon={<GraphUpIcon width={24} />}
      />
      <TopMoversBox
        data={topMovers?.topLosers}
        title={t("top-losers")}
        img={topLooserHeader}
        icon={<GraphDownIcon width={24} />}
      />
      <TopMoversBox
        data={topMovers?.topVolumes}
        title={t("top-volumes")}
        img={topVolHeader}
        icon={<ChartIcon width={24} />}
      />
    </div>
  );
};

export default TopMovers;
