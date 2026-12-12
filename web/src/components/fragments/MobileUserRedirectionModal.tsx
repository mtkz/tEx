'use client'
import { Divider, Modal, ModalContent, useDisclosure } from '@heroui/react';
import { useTheme } from 'next-themes';
import Image from 'next/image';
import { mobileAppIconDark, mobileAppIconLight, webAppIconDark, webAppIconLight } from 'public/assets/icons';
import React, { useEffect } from 'react'
import { useTranslation } from 'react-i18next';
import { CustomButton } from '../elements/CustomButton';
import Link from 'next/link';
import { usePathname } from 'next/navigation';

interface Props {
    open: boolean
}

const NOT_ALLOW_ROUTES = ['/tradingview/']

export const MobileUserRedirectionModal = ({ open }: Props) => {
    const { isOpen, onOpen, onOpenChange } = useDisclosure();

    const pathname = usePathname()

    const { t } = useTranslation('mobile-user')

    const { theme } = useTheme()

    useEffect(() => {
        if(NOT_ALLOW_ROUTES.every(route => pathname.includes(route))) return
        if (open) {
            onOpen()
        }
    }, [open, onOpen])

    return (
        <Modal isOpen={isOpen} onOpenChange={onOpenChange} hideCloseButton isDismissable={false}>
            <ModalContent className='px-4 py-8 gap-6'>
                <div className='flex flex-col items-center gap-3'>
                    <Image src={theme === 'dark' ? webAppIconDark : webAppIconLight} alt='web app icon' width={94} height={66} />
                    <p className='text-sm text-center'>
                        {t('redirectionModal.option-1.description')}
                    </p>
                    <CustomButton as={Link} href={process.env.NEXT_PUBLIC_MOBILE_APP_URL} color='secondary' variant='solid' size='md'>
                        {t('redirectionModal.option-1.cta')}
                    </CustomButton>
                </div>
                <Divider />
                <div className='flex flex-col items-center gap-3'>
                    <Image src={theme === 'dark' ? mobileAppIconDark : mobileAppIconLight} alt='web app icon' width={58} height={84} />
                    <p className='text-sm text-center'>
                        {t('redirectionModal.option-2.description')}
                    </p>
                    <CustomButton as={Link} href={process.env.NEXT_PUBLIC_MOBILE_APP_DOWNLOAD_URL} color='secondary' variant='solid' size='md'>
                        {t('redirectionModal.option-2.cta')}
                    </CustomButton>
                </div>
            </ModalContent>
        </Modal>
    )
}
