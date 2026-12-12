import { useFavoritesStore } from "@/components/elements/addToFavorites/useFavoriteStore";
import { Button, Checkbox, Divider } from "@heroui/react";
import Pen from "@iconify-icons/solar/pen-2-outline";
import { Icon } from "@iconify/react/dist/iconify.js";
import classNames from "classnames";
import { Dispatch, SetStateAction } from "react";
import { useTranslation } from "react-i18next";
import { DisplayModes } from "../components/DisplayMode";
import RemoveFav from "../components/RemoveFav";

interface Props {
  displayMode: DisplayModes;
  setDisplayMode: Dispatch<SetStateAction<DisplayModes>>;
  setShowEdit: Dispatch<SetStateAction<boolean>>;
  showEdit: boolean;
  isAllSelected: boolean;
  onSelectionchange: (val: boolean) => void;
  selectedItems: string[];
}

const EditFavorites = ({
  // displayMode,
  // setDisplayMode,
  showEdit,
  setShowEdit,
  isAllSelected,
  onSelectionchange,
  selectedItems,
}: Props) => {
  const { t } = useTranslation("markets");
  const { removeMany } = useFavoritesStore();
  function handleToggle() {
    setShowEdit(!showEdit);
  }

  function handleRemove() {
    removeMany(selectedItems);
  }

  return (
    <div className="w-full space-y-8">
      <div className="flex items-center justify-between">
        {/* <DisplayMode onChange={setDisplayMode} value={displayMode} /> */}
        <div />
        <Button
          onPress={handleToggle}
          size="sm"
          isIconOnly
          variant="bordered"
          color="default"
          className={classNames("border-content3", {
            "text-default-foreground": showEdit,
            "text-content4": !showEdit,
          })}
        >
          <Icon icon={Pen} width={24} height={24} />
        </Button>
      </div>
      <div
        className={classNames("flex items-center justify-between", {
          hidden: !showEdit,
          flex: showEdit,
        })}
      >
        <div className={classNames("flex items-center gap-2")}>
          <Checkbox
            isSelected={isAllSelected}
            onValueChange={onSelectionchange}
            size="md"
            radius="sm"
            color="primary"
            classNames={{
              wrapper: "border-default-500 border",
            }}
          >
            {t("select-all")}
          </Checkbox>

          <Divider orientation="vertical" className="h-6" />

          <RemoveFav onRemove={handleRemove} selectedItems={selectedItems} />
        </div>

        <Button
          onPress={handleToggle}
          variant="light"
          color="primary"
          className="p-0 min-w-0 hover:bg-transparent"
        >
          {t("done")}
        </Button>
      </div>
    </div>
  );
};

export default EditFavorites;
