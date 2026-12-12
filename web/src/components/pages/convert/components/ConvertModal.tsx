'use client'
import {
    Modal,
    ModalContent,
    ModalHeader,
    useDisclosure,
} from "@heroui/react"
import { useTranslation } from "react-i18next"
import { useAuthStore } from "../../auth/authStore"
import { PreviewConvert } from "./PreviewConvert"
import { CustomButton } from "@/components/elements/CustomButton"
import { useRouter } from "next/navigation"
import { ROUTES } from "@/utils/routes"
import { useConvertStore } from "../hooks/useConvertStore"
import useConfirmConvertMutation from "../hooks/useConfirmConvertMutation"
import { ConfirmCovert } from "./ConfirmCovert"
import { useFormContext } from "react-hook-form"
import { ConvertFormSchemaT } from "../schema/convertFormSchema"

export default function ConvertModal() {
    const { isOpen, onOpen, onOpenChange, onClose } = useDisclosure()

    const {watch} = useFormContext<ConvertFormSchemaT>()

    const consumeAmount = watch('consumeAmount')

    const { convertRate: { rate }, fromCoinBalance:{available} } = useConvertStore()

    const { t } = useTranslation('convert')

    const { isLoggedIn } = useAuthStore()

    const { push } = useRouter()

    const { mutate, isPending, data } = useConfirmConvertMutation()

    const isEnoughBalance = available >= Number(consumeAmount)

    return (
        <>
            <CustomButton isDisabled={(!rate || !isEnoughBalance) && isLoggedIn} fullWidth onPress={isLoggedIn ? onOpen : () => push(ROUTES.login)} color='primary' className="capitalize">{isLoggedIn ? t('preview') : t('loginToAccount')}</CustomButton>
            <Modal isOpen={isOpen} onOpenChange={onOpenChange}>
                <ModalContent>
                    <ModalHeader className="font-semibold">{t('convertConfirmation')}</ModalHeader>
                    {
                        data
                            ?
                            <ConfirmCovert data={data} onClose={onClose}/>
                            :
                            <PreviewConvert mutateFn={mutate} isPending={isPending} />
                    }
                </ModalContent>
            </Modal>
        </>
    )
}