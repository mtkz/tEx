import { formatWithCommas } from "@/utils";
import AltArrowDown from "@iconify-icons/solar/alt-arrow-down-bold";
import { Icon } from "@iconify/react/dist/iconify.js";
import classNames from "classnames";
import { memo } from "react";
import { useSpotStore } from "../../spotStore";

const LastPrice = () => {
  const { lastPrice } = useSpotStore();
  return (
    <div
      className={classNames(
        "w-full flex justify-center text-sm-medium items-center gap-0.5 h-[15%] lg:h-[6%] p-2",
        {
          "text-success": lastPrice.dir === "up",
          "text-danger": lastPrice.dir === "down",
        }
      )}
    >
      <Icon
        icon={AltArrowDown}
        className={classNames({
          "rotate-180": lastPrice.dir === "up",
          "rotate-0": lastPrice.dir === "down",
        })}
      />
      {lastPrice.value ? formatWithCommas(lastPrice.value.toString()) : "--"}
    </div>
  );
};

export default memo(LastPrice);
