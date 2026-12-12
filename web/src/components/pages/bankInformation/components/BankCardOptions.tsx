'use client'
import { CustomButton } from '@/components/elements/CustomButton'
import { addToast, Dropdown, DropdownItem, DropdownMenu, DropdownTrigger } from '@heroui/react'
import React from 'react'
import { Icon } from '@iconify/react'
import MenuDotsIcon from '@iconify-icons/solar/menu-dots-bold'
import PaperBinIcon from '@iconify-icons/solar/paper-bin-outline'
import { useTranslation } from 'react-i18next'
import { BankCardT } from '@/queries/user/useGetUserBankInfoQuery'
import useDelBankCardMutation from '../hooks/useDelBankCardMutation'
import { useQueryClient } from '@tanstack/react-query'
import { useBankListStore } from '../hooks/useBankListStore'
import useFiatDepositStore from '../../fiatDeposit/hooks/fiatDepositStore'

export const BankCardOptions: React.FC<Pick<BankCardT, 'id'>> = ({id}) => {

    const queryClient = useQueryClient()

    const {setPage} = useBankListStore()

    const {reset} = useFiatDepositStore()

    const {mutate} = useDelBankCardMutation()

    const {t} = useTranslation('user')

    function removeCardHandler() {
        mutate(
            {
                id
            },
            {
                onSuccess: () => {
                    addToast({
                        title: t('remCardSuccessMsg'),
                        color: 'success'
                    })
                    setPage(1)
                    reset()
                    queryClient.invalidateQueries({queryKey: ['bankInfoQuery']})
                },
                onError: (err) => {
                    addToast({
                        title: err.message,
                        color: 'danger'
                    })
                }
            }
        )
    }

    return (
        <Dropdown placement='bottom-end'>
            <DropdownTrigger>
                <CustomButton variant="light" isIconOnly>
                    <Icon icon={MenuDotsIcon} width={24} className='rotate-90'/>
                </CustomButton>
            </DropdownTrigger>
            <DropdownMenu aria-label="Card Actions">
                <DropdownItem as={'button'} onPress={removeCardHandler} key="delete" className="text-danger" color="danger" startContent={<Icon icon={PaperBinIcon} width={18}/>}>
                    {t('removeCard')}
                </DropdownItem>
            </DropdownMenu>
        </Dropdown>
    )
}
