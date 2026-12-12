import { CustomButton } from '@/components/elements/CustomButton'
import { ModalStatusIcon } from '@/components/elements/ModalStatusIcon'
import RecordData from '@/components/elements/RecordData'
import { QRCodeCanvas } from 'qrcode.react'
import React, { useState } from 'react'
import { useTranslation } from 'react-i18next'

interface AddressWrapperProps {
    address: string,
    memo: string | undefined
}

export const AddressWrapper = ({ address, memo }: AddressWrapperProps) => {

    const [isDisplay, setIsDisplay] = useState(true)

    const {t} = useTranslation('deposit')

    const addressList = [
        {
            label: t('depositAddress'),
            value: address
        },
        {
            label: t('memoAddress'),
            value: memo
        },
    ]

    return (
        <div className='relative'>
            <div className="rounded-medium border border-divider p-2 divide-y-1 divide-divider">
                {addressList.map((item) =>
                    item.value ? (
                        <div key={item.value} className="flex gap-4 p-2">
                            <div className='w-fit h-fit p-4 rounded-lg bg-white'>
                                <QRCodeCanvas
                                    value={item.value}
                                    size={memo ? 92 : 128}
                                />
                            </div>
                            <RecordData orientation='col' isActionBox label={item.label} value={item.value} />
                        </div>
                    ) : null
                )}
            </div>
            {
                (memo && isDisplay) 
                &&
                <div className='absolute inset-0 bg-overlay/95 backdrop:blur-2xl z-10 flex items-center justify-center rounded-medium p-14'>
                    <div className='flex gap-4 flex-col items-center'>
                        <ModalStatusIcon type='warning' />
                        <p className='text-sm-medium text-center w-[40ch]'>
                            {t('memoAlert')}
                        </p>
                        <CustomButton color='primary' size='md' onPress={() => setIsDisplay(false)}>{t('memoAlertBtn')}</CustomButton>
                    </div>
                </div>
            }
        </div>
    )
}
