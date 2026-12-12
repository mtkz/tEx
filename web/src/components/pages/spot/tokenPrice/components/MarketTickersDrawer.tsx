import {
  Drawer,
  DrawerContent,
  DrawerHeader,
  useDisclosure,
} from "@heroui/react";
import AltArrowDown from "@iconify-icons/solar/alt-arrow-down-bold";
import { Icon } from "@iconify/react/dist/iconify.js";
import { useTranslation } from "react-i18next";
import MarketTickerWrapper from "../../marketTicker/MarketTickerWrapper";

const MarketTickersDrawer = () => {
  const { isOpen, onOpen, onOpenChange } = useDisclosure();
  const { t } = useTranslation("spot");

  return (
    <>
      <Icon
        icon={AltArrowDown}
        width={16}
        height={16}
        className="block lg:hidden"
        role="button"
        onClick={onOpen}
      />
      <Drawer isOpen={isOpen} onOpenChange={onOpenChange}>
        <DrawerContent>
          {() => (
            <>
              <DrawerHeader className="flex flex-col gap-1">
                {t("markets-pair")}
              </DrawerHeader>
              <div className="w-full relative h-full">
                <MarketTickerWrapper />
              </div>
            </>
          )}
        </DrawerContent>
      </Drawer>
    </>
  );
};

export default MarketTickersDrawer;
