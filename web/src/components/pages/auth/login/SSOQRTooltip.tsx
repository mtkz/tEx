'use client'
import React, { useEffect, useRef, useState } from "react"
import { Tooltip, addToast } from "@heroui/react"
import { Icon } from '@iconify/react'
import QRCode from '@iconify-icons/solar/qr-code-outline'
import { QRCodeCanvas } from 'qrcode.react'
import { SsoLoginBody, SsoCheckLoginBody, useLoginMutation } from "./useLoginMutation"
import { useAuthStore } from "../authStore"
import { useRouter } from "next/navigation"
import { ROUTES } from "@/utils/routes"
import { Trans, useTranslation } from "react-i18next"
import { cn } from "@/lib/utils"
import { MobileLayoutMock } from "./MobileLayoutMock"
import Link from "next/link"
import { CustomButton } from "@/components/elements/CustomButton"

export default function SSOQRTooltip() {
    const { mutateAsync } = useLoginMutation()
    const router = useRouter()
    const { t, i18n } = useTranslation('auth')
    const dir = i18n.dir()
    const setToken = useAuthStore(state => state.setToken)

    const pollingIntervalRef = useRef<NodeJS.Timeout | null>(null)

    const [isOpen, setIsOpen] = useState(false)
    const [trackId, setTrackId] = useState('')
    const [isExpired, setIsExpired] = useState(false)
    const [isRestarting, setIsRestarting] = useState(false)
    const [isLoadingQRCode, setIsLoadingQRCode] = useState(false)

    // Fetch new trackId and start polling
    const startProcess = async () => {
        try {
            setIsExpired(false)
            setTrackId('')
            setIsLoadingQRCode(true)
            const payload: SsoLoginBody = { type: 'SSO' }
            const response = await mutateAsync(payload)
            setTrackId(response.trackId)
        } catch {
            addToast({
                title: t('verifyPageMessages.errors.generic'),
                color: 'danger',
            })
        } finally {
            setIsLoadingQRCode(false)
        }
    }

    // Start polling
    const startPolling = (currentTrackId: string) => {
        if (pollingIntervalRef.current) clearInterval(pollingIntervalRef.current)

        pollingIntervalRef.current = setInterval(async () => {
            try {
                const payload: SsoCheckLoginBody = { trackId: currentTrackId }
                const response = await mutateAsync(payload)

                // Check for expiration
                if (response.expired) {
                    clearInterval(pollingIntervalRef.current!)
                    setIsExpired(true)
                    return
                }

                if (response.token) {
                    clearInterval(pollingIntervalRef.current!)
                    setToken(response)
                    addToast({
                        title: t(`verifyPageMessages.success.login`),
                        color: "success",
                    })
                    router.push(ROUTES.spotTrade('BTC_USDT'))
                }
            } catch {
                // Silent retry
            }
        }, 1000)
    }

    // Tooltip open state effect
    useEffect(() => {
        if (isOpen) {
            startProcess()
        } else {
            setTrackId('')
            setIsExpired(false)
            if (pollingIntervalRef.current) clearInterval(pollingIntervalRef.current)
        }
    }, [isOpen])

    // When trackId changes, start polling
    useEffect(() => {
        if (trackId && isOpen) {
            startPolling(trackId)
        }
    }, [trackId, isOpen])

    // Restart button handler
    const handleRestart = async () => {
        setIsRestarting(true)
        if (pollingIntervalRef.current) clearInterval(pollingIntervalRef.current)
        await startProcess()
        setIsRestarting(false)
    }

    return (
        <div className="flex flex-col gap-2">
            <Tooltip
                placement={dir === 'ltr' ? "bottom-end" : "bottom-start"}
                content={
                    <div className="flex flex-col gap-2 items-center">
                        <span className="text-xl-bold">{t('quickLogin')}</span>
                        <div className="flex gap-2">
                            <div className="bg-white p-4 rounded-medium overflow-clip relative flex items-center justify-center">
                                {/* QR Code Display */}
                                <QRCodeCanvas
                                    value={trackId || ' '}
                                    size={142}
                                    className={cn(
                                        isExpired && "opacity-10 dark:opacity-20",
                                        isLoadingQRCode && "opacity-30"
                                    )}
                                />

                                {/* Loading Overlay */}
                                {isLoadingQRCode && (
                                    <div className="absolute bg-white/50 dark:bg-overlay/80 inset-0 flex items-center justify-center">
                                        <div className="animate-spin w-6 h-6 border-2 border-primary border-t-transparent rounded-full" />
                                    </div>
                                )}

                                {/* Expired Overlay */}
                                {isExpired && (
                                    <div className="absolute bg-white/50 dark:bg-overlay/80 inset-0 flex flex-col items-center justify-center w-full h-full p-4 gap-2">
                                        <span>{t('expierdQR')}</span>
                                        <CustomButton
                                            variant="solid"
                                            color="primary"
                                            size="sm"
                                            radius="full"
                                            fullWidth
                                            isLoading={isRestarting}
                                            onPress={handleRestart}
                                        >
                                            {t('common:refresh')}
                                        </CustomButton>
                                    </div>
                                )}
                            </div>

                            <MobileLayoutMock />
                        </div>
                        <div className="whitespace-nowrap text-base">
                            <Trans
                                t={t}
                                i18nKey={'ssoTooltipFooter'}
                                values={{ brand: 'AnyTrade' }}
                                components={{
                                    actionLink: <Link href={'/'} className="text-primary underline" />
                                }}
                            />
                        </div>
                    </div>
                }
                isOpen={isOpen}
                onOpenChange={(open) => setIsOpen(open)}
                classNames={{ content: 'py-2 px-3' }}
                showArrow
            >
                <CustomButton isIconOnly radius="full" variant="light">
                    <Icon icon={QRCode} className="text-default-foreground" width={24} />
                </CustomButton>
            </Tooltip>
        </div>
    )
}