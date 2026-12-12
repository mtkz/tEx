'use client'
import React, { useEffect, useState } from 'react'
import { ContentTitle } from './ContentTitle'
import { QRCodeCanvas } from 'qrcode.react'
import { Input, Skeleton } from '@heroui/react'
import CopyBtn from '@/components/elements/CopyBtn'
import { CustomButton } from '@/components/elements/CustomButton'
import { useTranslation } from 'react-i18next'
import { useTwoFaMutation } from './useTwoFaMutation'
import { TWO_FA_STEP, useTwoFaStore } from './useTwoFaStore'

export const SecretKeyStep = () => {
    const [secretKey, setSecretKey] = useState<string>('')

    const { t } = useTranslation('security')

    const { mutate, isPending, isError } = useTwoFaMutation()
    const { setStep, setVerificationMethod, setTrackID } = useTwoFaStore()

    const getSecretkeyHandler = () => {
        mutate(
            { init: true },
            {
                onSuccess: (response) => {
                    setSecretKey(response.url)
                    setVerificationMethod({
                        showEmail: response.showEmail,
                        showMobile: response.showPhone,
                    })
                    setTrackID(response.trackId)
                }
            }
        )
    }

    useEffect(() => {
        getSecretkeyHandler()
    }, [])

    return (
        <div className='space-y-8'>
            <ContentTitle text='secretKeyStepTitle' />
            <div className='flex items-stretch gap-4'>
                {isPending ? (
                    <Skeleton className="w-[160px] h-[160px] rounded-large" />
                ) : (
                    <div className='bg-white w-fit h-fit rounded-large p-4'>
                        <QRCodeCanvas
                            value={secretKey || ' '}
                            size={128}
                        />
                    </div>
                )}
                <div className='min-h-full w-[343px] flex flex-col justify-between'>
                    {isPending ? (
                        <Skeleton className="h-12 w-full rounded-small" />
                    ) : (
                        <Input
                            label={t('secretKey')}
                            size='lg'
                            radius='sm'
                            isReadOnly
                            labelPlacement='outside'
                            endContent={<CopyBtn size='text-base' text={secretKey} />}
                            value={secretKey}
                        />
                    )}
                    <CustomButton
                        isDisabled={isError || isPending}
                        onClick={() => setStep(TWO_FA_STEP.VERIFY)}
                        color='primary'
                        fullWidth
                    >
                        {t('common:next')}
                    </CustomButton>
                </div>
            </div>
        </div>
    )
}