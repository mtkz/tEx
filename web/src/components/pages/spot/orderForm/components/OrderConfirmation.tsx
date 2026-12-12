import { CustomButton } from "@/components/elements/CustomButton";
import { OrderSide, OrderType } from "@/queries";
import { getBaseAndQuoteFromPair } from "@/utils";
import {
  Button,
  Modal,
  ModalBody,
  ModalContent,
  ModalFooter,
  ModalHeader,
  useDisclosure,
} from "@heroui/react";
import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import OrderConfirmationContent from "./OrderConfirmationContent";
import { FormValues } from "./OrderForm";

interface Props {
  side: OrderSide;
  market: string;
  validate: () => boolean;
  formValues: FormValues;
  orderType?: OrderType;
  estFee?: string
  onSubmit: (values: FormValues, onSuccess?: () => void) => void;
  isLoading: boolean;
  onReset?: () => void;
}

const OrderConfirmation = ({
  side,
  market,
  validate,
  formValues,
  orderType,
  onSubmit,
  isLoading,
  onReset,
  estFee
}: Props) => {
  const { t } = useTranslation("spot");
  const { isOpen, onOpen, onOpenChange, onClose } = useDisclosure();
  const { base } = getBaseAndQuoteFromPair(market);
  const [isHidden, setIsHidden] = useState(false);

  useEffect(() => {
    const stored = sessionStorage.getItem("hide-confirmation");
    if (stored !== null) {
      setIsHidden(stored === "true");
    }
  }, []);

  function handleHide(val: boolean) {
    setIsHidden(val);
    sessionStorage.setItem("hide-confirmation", String(val));
  }

  const btnContent =
    side === OrderSide.BUY ? `${t("buy")} ${base}` : `${t("sell")} ${base}`;

  function handleSuccess() {
    onReset?.();
    onClose();
  }
  return (
    <>
      <Button
        onPress={() => {
          if (validate()) {
            if (isHidden) onSubmit(formValues, handleSuccess);
            else onOpen();
          }
        }}
        fullWidth
        color={side === OrderSide.BUY ? "success" : "danger"}
        radius="sm"
        isLoading={isLoading}
      >
        {btnContent}
      </Button>

      <Modal
        isOpen={isOpen}
        onOpenChange={onOpenChange}
        classNames={{
          wrapper: "backdrop-blur-sm",
          body: "p-4 pb-5 flex flex-col items-center min-h-[200px]",
          footer: "py-3 px-4",
        }}
      >
        <ModalContent>
          {() => (
            <>
              <ModalHeader>{t("order-confirmation")}</ModalHeader>
              <ModalBody>
                <OrderConfirmationContent
                  market={market}
                  side={side}
                  formValues={formValues}
                  orderType={orderType}
                  estFee={estFee}
                  isHidden={isHidden}
                  onHide={handleHide}
                />
              </ModalBody>

              <ModalFooter className="grid grid-cols-4">
                <CustomButton
                  variant="bordered"
                  onPress={onClose}
                  className="col-span-1"
                  size="md"
                >
                  {t("cancel")}
                </CustomButton>

                <CustomButton
                  color={side === OrderSide.BUY ? "success" : "danger"}
                  className="col-span-3"
                  size="md"
                  onPress={() => {
                    onSubmit(formValues, handleSuccess);
                  }}
                  isLoading={isLoading}
                >
                  {btnContent}
                </CustomButton>
              </ModalFooter>
            </>
          )}
        </ModalContent>
      </Modal>
    </>
  );
};

export default OrderConfirmation;
