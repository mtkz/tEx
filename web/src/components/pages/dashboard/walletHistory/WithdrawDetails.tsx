import {
  addToast,
  Button,
  Modal,
  ModalBody,
  ModalContent,
  ModalFooter,
  ModalHeader,
  useDisclosure,
} from "@heroui/react"
import React, { useEffect, useRef } from "react"
import { useTranslation } from "react-i18next"
import WithdrawDetailsBody from "./WithdrawDetailsBody"
import { usePathname, useRouter, useSearchParams } from "next/navigation"
import { useCountdown } from "@/hooks"
import { useWithdrawQuery } from "@/queries"
import { useWithdrawDelMutation } from "./hooks/useWithdrawDelMutation"
import { useQueryClient } from "@tanstack/react-query"

interface Props {
  id: string
  status: string
}

const WithdrawDetails = ({ id, status }: Props) => {
  const { t } = useTranslation("dashboard")
  const { isOpen, onOpen, onOpenChange, onClose } = useDisclosure()
  const { mutate, isSuccess, isError, error, isPending } = useWithdrawDelMutation(id)
  const { data, isLoading } = useWithdrawQuery(id)
  const invalidateQueries = useQueryClient()

  const isFirstMountRef = useRef(true)

  const { counter, isFinish } = useCountdown({ time: Number(data?.cancelTtl), format: 'second' })

  const searchParams = useSearchParams()
  const router = useRouter()
  const pathname = usePathname()

  function handleCancel() { 
    mutate()
  }

  useEffect(() => {
    if(isSuccess){
      addToast({
        title: t('cancelWithdrawMsg'),
        color: 'success'
      })
      invalidateQueries.invalidateQueries({queryKey: ['withdrawal']})
      invalidateQueries.invalidateQueries({queryKey: ['withdrawals']})
      onClose()
    } else if(isError){
      addToast({
        title: error.message,
        color: 'danger'
      })
    }
  }, [isError, isSuccess])

  useEffect(() => {
    const withdrawId = searchParams.get('withdrawId')
    const withdrawIdNumbric = Number(withdrawId)
    if (isFirstMountRef.current) {
      if (withdrawIdNumbric === Number(id)) {
        onOpen()
      }
      isFirstMountRef.current = false
    }
  }, [searchParams, id])

  useEffect(() => {
    if (!isOpen) {
      if (!isFirstMountRef.current) {
        // remove withdrawId param when modal closes
        const params = new URLSearchParams(searchParams.toString())
        params.delete("withdrawId")
        router.replace(`${pathname}?${params.toString()}`, { scroll: false })
      }
    }
  }, [isOpen])

  return (
    <div>
      <Button variant="light" color="primary" onPress={onOpen}>
        {t("review")}
      </Button>

      <Modal
        isOpen={isOpen}
        onOpenChange={onOpenChange}
        classNames={{
          wrapper: "backdrop-blur-sm",
          body: "p-4 pb-5 flex flex-col items-center min-h-[200px]",
          footer: "py-8 px-4",
        }}
      >
        <ModalContent>
          {() => (
            <>
              <ModalHeader>{t("withdrawal-details")}</ModalHeader>
              <ModalBody>
                <WithdrawDetailsBody data={data} isLoading={isLoading} />
              </ModalBody>

              {
                ((status !== 'Succeeded' && status !== 'Canceled') && !isFinish && counter !== 0 && !Number.isNaN(counter))
                &&
                <ModalFooter>
                  <Button
                    className="bg-danger text-white rtl:flex-row-reverse"
                    onPress={handleCancel}
                    fullWidth
                    isLoading={isPending}
                    isDisabled={isPending}
                  >
                    <span>{t("cancel-withdrawal")}</span>
                    <span>({counter})</span>
                  </Button>
                </ModalFooter>
              }
            </>
          )}
        </ModalContent>
      </Modal>
    </div>
  )
}

export default WithdrawDetails
