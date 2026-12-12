import { CustomButton } from "@/components/elements/CustomButton"
import { Icon } from "@iconify/react"
import TransferVerticalIcon from "@iconify-icons/solar/transfer-vertical-bold"
import { useSwapCurrency } from "../hooks/useSwapConvert"

export const SwapCurrencyBtn = () => {
  const { swapHandler } = useSwapCurrency()

  return (
    <CustomButton
      variant="faded"
      isIconOnly
      radius="full"
      className="border-none hover:text-primary"
      onClick={swapHandler}
    >
      <Icon icon={TransferVerticalIcon} width={32} />
    </CustomButton>
  )
}