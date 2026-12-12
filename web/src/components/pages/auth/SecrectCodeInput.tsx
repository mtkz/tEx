'use client'

import { anonymizeContactInfo } from '@/utils'
import { Input, InputProps } from '@heroui/react'
import React from 'react'
import { useController, useFormContext } from 'react-hook-form'
import { useTranslation } from 'react-i18next'
import { ResendBtn, SendCodeHandlerChangeT } from './ResendBtn'
import { Icon } from '@iconify/react'
import InfoIcon from '@iconify-icons/solar/info-circle-bold'
import PasteButton from '@/components/elements/PasteButton'

interface SecretCodeInputProps extends Pick<InputProps, 'description' | 'isDisabled'> {
    name: string,
    verificationWith?: {
        method: string,
        value: string
    },
    isEndContent?: boolean,
    onSubmitHnadler?: () => void,
    onSendCodeHandlerChange?: ({ hasSent, isFinish }: SendCodeHandlerChangeT) => void
    timePrefix?: 'previous' | 'new' | 'current'
    isPasteBtn?: boolean
}

export const SecrectCodeInput = ({ name, verificationWith, isEndContent, onSubmitHnadler, description, timePrefix, isDisabled, onSendCodeHandlerChange, isPasteBtn }: SecretCodeInputProps) => {
    const { t } = useTranslation('auth')

    const { control } = useFormContext();
    const {
        field: { onChange, value },
        fieldState: { error },
    } = useController({
        name,
        control,
        defaultValue: "",
    });

    const handleChange = (val: string) => {
        const numeric = val.replace(/\D/g, "").slice(0, 6);
        onChange(numeric);
    };

    return (
        <div className="w-full flex flex-col gap-2">
            {

                (verificationWith?.method && verificationWith?.method !== '2FA')
                &&
                <div className="flex gap-1 text-nowrap">
                    {timePrefix && <span className="capitalize rtl:order-3">{t(`common:${timePrefix}`)}</span>}
                    <span className="capitalize rtl:order-2">{t(verificationWith.method.toLowerCase())}</span>
                    {verificationWith.value && <span className="rtl:order-4 direction-ltr">{anonymizeContactInfo(verificationWith.method === 'mobile' ? `+98 ${verificationWith.value}` : verificationWith.value)}</span>}
                    <span className="rtl:order-1">{t('veriCode')}</span>
                </div>
            }
            <Input
                type="text"
                maxLength={6}
                labelPlacement='outside'
                value={value}
                onValueChange={handleChange}
                variant="bordered"
                label={verificationWith?.method === '2FA' && t('googleAuthenticatorCode')}
                size="lg"
                fullWidth
                description={
                    description &&
                    <div className='flex items-start gap-1'>
                        <Icon icon={InfoIcon} width={16} />
                        <span>{t(description as string)}</span>
                    </div>
                }
                radius='sm'
                placeholder={t('sendCodeInputPlaceholder')}
                isInvalid={!!error?.message}
                endContent={
                    isEndContent &&
                    (
                        onSubmitHnadler
                            ?
                            <ResendBtn isSend sendHandler={onSubmitHnadler} onSendCodeHandlerChange={onSendCodeHandlerChange} />
                            :
                            isPasteBtn
                                ?
                                <PasteButton onPaste={onChange}/>
                                :
                                null
                    )
                }
                errorMessage={
                    error && (
                        <p className="text-danger text-xs">
                            {t(error.message as string)}
                        </p>
                    )
                }
                isDisabled={isDisabled}
            />
        </div>
    );
}
