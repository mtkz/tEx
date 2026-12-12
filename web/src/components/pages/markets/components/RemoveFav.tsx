import { CustomButton } from "@/components/elements/CustomButton";
import { ModalStatusIcon } from "@/components/elements/ModalStatusIcon";
import {
  Button,
  Modal,
  ModalBody,
  ModalContent,
  ModalFooter,
  useDisclosure,
} from "@heroui/react";
import PaperBin from "@iconify-icons/solar/paper-bin-outline";
import { Icon } from "@iconify/react/dist/iconify.js";
import classNames from "classnames";
import { useTranslation } from "react-i18next";

interface Props {
  onRemove: () => void;
  selectedItems: string[];
}
const RemoveFav = ({ onRemove, selectedItems }: Props) => {
  const { isOpen, onOpen, onOpenChange } = useDisclosure();
  const { t } = useTranslation("markets");


  return (
    <>
      <Button
        onPress={onOpen}
        variant="light"
        color={"default"}
        className={classNames(
          "px-0 outline-none min-w-0d hover:bg-transparent",
          { "cursor-not-allowed opacity-50": selectedItems.length === 0 }
        )}
        disabled={selectedItems.length === 0}
      >
        <Icon icon={PaperBin} width={16} height={16} />
        {t("remove")}
      </Button>
      <Modal
        hideCloseButton
        isOpen={isOpen}
        onOpenChange={onOpenChange}
        classNames={{
          wrapper: "backdrop-blur-sm",
          body: "p-10 pb-5 flex flex-col items-center gap-3",
          footer: "p-10 pt-0",
        }}
      >
        <ModalContent>
          {(onClose) => (
            <>
              <ModalBody>
                <ModalStatusIcon type='warning' />

                <span className="text-2xl !font-medium">{t("remove")}</span>

                <span className="text-content4-foreground">
                  {t("remove-description")}
                </span>
              </ModalBody>

              <ModalFooter>
                <CustomButton variant="light" onPress={onClose} fullWidth>
                  {t("common:cancel")}
                </CustomButton>
                <CustomButton
                  color="secondary"
                  onPress={() => {
                    onRemove();
                    onClose();
                  }}
                  fullWidth
                >
                  {t("remove")}
                </CustomButton>
              </ModalFooter>
            </>
          )}
        </ModalContent>
      </Modal>
    </>
  );
};

export default RemoveFav;
