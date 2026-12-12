import Image, { StaticImageData } from "next/image";
import { JSX } from "react";
import { ModifiedTicker } from "../../hooks/useFilterMarkets";
import TopMoverRow from "./TopMoverRow";

interface Props {
  title: string;
  data?: ModifiedTicker[];
  img: StaticImageData;
  icon: JSX.Element;
}

const TopMoversBox = ({ title, data, img, icon }: Props) => {
  if (!data) {
    return;
  }

  return (
    <div className="bg-default rounded-medium w-full flex flex-col">
      <div className="w-full relative dark:bg-default rounded-t-medium h-12 text-white overflow-hidden">
        <Image
          src={img}
          alt={title}
          objectFit="cover"
          className="w-full h-full object-cover absolute inset-0 z-0 rtl:scale-x-[-1]"
          fill
        />
        <div className="absolute inset-0 flex items-center gap-2 z-20 px-4">
          <div className="relative">{icon}</div>
          <span className="!font-semibold relative">{title}</span>
        </div>
      </div>
      <div className="flex flex-col gap-2 w-full p-3">
        {data.map((value) => (
          <TopMoverRow key={value.market} marketTicker={value} />
        ))}
      </div>
    </div>
  );
};

export default TopMoversBox;
