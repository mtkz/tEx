'use client'
import {
  Modal,
  ModalContent,
  ModalHeader,
  ModalBody,
  ModalFooter,
  useDisclosure,
  Alert,
} from "@heroui/react"
import { useTranslation } from "react-i18next"
import PayaScheduleTable from "./PayaScheduleTable"
import { CustomButton } from "@/components/elements/CustomButton"
import { Icon } from '@iconify/react'
import ArrowIcon from '@iconify-icons/solar/alt-arrow-down-outline'

export default function PayaScheduleModal() {
  const {isOpen, onOpen, onOpenChange} = useDisclosure()

  const {t} = useTranslation('dashboard')

  return (
    <>
      <CustomButton size="fitIcon" color="primary" variant="light" onClick={onOpen} endContent={<Icon icon={ArrowIcon} className="inline"/>} className="!inline-block">{t('fiatDepositHeaderBox.chargeTime.paya')}</CustomButton>
      <Modal isOpen={isOpen} onOpenChange={onOpenChange}>
        <ModalContent>
          {(onClose) => (
            <>
              <ModalHeader className="flex flex-col gap-1">{t('payaCycleModal.title')}</ModalHeader>
              <ModalBody>
                <p className="text-foreground-400">{t('payaCycleModal.paragraph')}</p>
                <PayaScheduleTable/>
                <Alert color="warning" className="text-sm">{t('payaCycleModal.alert')}</Alert>
              </ModalBody>
              <ModalFooter>
                <CustomButton fullWidth color="primary" onPress={onClose}>
                  {t('payaCycleModal.btn')}
                </CustomButton>
              </ModalFooter>
            </>
          )}
        </ModalContent>
      </Modal>
    </>
  )
}