import CustomSearch from "@/components/elements/CustomSearch";
import { Button } from "@heroui/react";
import { Icon } from "@iconify/react/dist/iconify.js";
import React from "react";
import Maginfier from "@iconify-icons/solar/magnifer-outline";
import classNames from "classnames";

interface Props {
  onChange: (value: string) => void;
  value: string;
}

const MarketSearch = ({ onChange, value }: Props) => {
  const [showSearch, setShowSearch] = React.useState<boolean>(false);
  function handleToggle() {
    setShowSearch(!showSearch);
  }
  return (
    <div>
      <Button
        onPress={handleToggle}
        size="sm"
        isIconOnly
        variant="light"
        color="default"
        className={classNames("!p-0",{ hidden: showSearch, block: !showSearch })}
      >
        <Icon icon={Maginfier} width={24} height={24} />
      </Button>
      <CustomSearch
        onSearch={(e) => onChange(e.target.value)}
        searchValue={value}
        onBlur={handleToggle}
        className={classNames("focus:ring-2 !focus:ring-danger", {
          hidden: !showSearch,
          block: showSearch,
        })}
        autoFocus={showSearch}
      />
    </div>
  );
};

export default MarketSearch;
