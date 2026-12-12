'use client'
import React from 'react'
import { WithdrawAmountInput } from './WithdrawAmountInput'
import { RemarkInput } from './RemarkInput'
import { useTranslation } from 'react-i18next'
import { Tab, Tabs } from '@heroui/react'
import { EmailInput } from '../../auth/EmailInput'
import { MobileInput } from '../../auth/MobileInput'
import { UidInput } from './UidInput'

export enum WITHDRAW_INTERNAL_TABS {
    Email,
    Phone,
    UID
}

interface WithdrawInternalTabProps {
    onChangeTab: (tab:WITHDRAW_INTERNAL_TABS) => void
}

export const WithdrawInternalTab = ({onChangeTab}:WithdrawInternalTabProps) => {

    const { t } = useTranslation()

    const tabs = [
        {
            key: WITHDRAW_INTERNAL_TABS.Email,
            title: t('auth:email'),
            content: <EmailInput variant='faded' labelSize='md'/>
        },
        {
            key: WITHDRAW_INTERNAL_TABS.Phone,
            title: t('auth:mobile'),
            content: <MobileInput variant='faded' labelSize='md'/>
        },
        {
            key: WITHDRAW_INTERNAL_TABS.UID,
            title: t('common:uid'),
            content: <UidInput/>
        },
    ]

    return (
        <div className='flex flex-col gap-4'>
            <div>
                <Tabs  onSelectionChange={(key) => onChangeTab(Number(key))} variant='light' classNames={{cursor: 'bg-content1 shadow-none', panel: 'p-0 pt-4', tabList: 'p-0'}} aria-label="internals" items={tabs}>
                    {(item) => (
                        <Tab key={item.key} title={item.title}>
                            {item.content}
                        </Tab>
                    )}
                </Tabs>
            </div>
            <WithdrawAmountInput />
            <RemarkInput />
        </div>
    )
}
