'use client'
import { CustomCard } from '@/components/elements/CustomCard'
import { CardBody, CardFooter, CardHeader, Divider } from '@heroui/react'
import React from 'react'
import { FooterSupportBtn } from './FooterSupportBtn'
import { Trans, useTranslation } from 'react-i18next'
import { CustomButton } from '@/components/elements/CustomButton'
import Image from 'next/image'
import Link from 'next/link'
import { FooterColumnLinks } from './FooterColumnLinks'
import LogoIcon from '@/components/elements/LogoIcon'
import { AppStoreLink } from './AppStoreLink'
import { ROUTES } from '@/utils/routes'
import { FooterBrand } from './FooterBrand'
import useGetFooterQuery from '@/queries/public/useGetFooterQuery'

export const FooterWrapper = () => {

    const { data: footerData} = useGetFooterQuery()

    const { t } = useTranslation('footer')

    return (
        <CustomCard as='footer' className='py-8 mt-16'>
            <div className='container-public flex flex-col gap-10'>
                <CardHeader className='justify-between max-mdDesktop:items-start flex p-0 max-mdDesktop:flex-col-reverse max-mdDesktop:gap-10'>
                    <FooterBrand />
                    <div className='flex gap-3'>
                        {
                            footerData?.supports.map((support) => (
                                <FooterSupportBtn key={support.link.href} data={support} />
                            ))
                        }
                    </div>
                </CardHeader>
                <Divider className='max-mdDesktop:hidden' />
                <CardBody className='p-0 gap-10'>
                    <div className='justify-between flex max-mdDesktop:flex-col max-mdDesktop:gap-10'>
                        <p className='smDesktop:w-1/2 text-start'>
                            {
                                <Trans
                                    t={t}
                                    i18nKey={'companyDes'}
                                    values={{
                                        company: t('companyName')
                                    }}
                                    components={{
                                        span: <span className='text-primary' />
                                    }}
                                />
                            }
                        </p>
                        <div className='flex gap-4 items-center'>
                            {
                                footerData?.social.map((social) => (
                                    <CustomButton key={social.link} as={Link} href={social.link} isIconOnly radius='full' size='md' variant='light' className='bg-primary/20'>
                                        <Image src={social.icon} alt='social icon' width={24} height={24} />
                                    </CustomButton>
                                ))
                            }
                        </div>
                    </div>
                    <div className='flex justify-between flex-wrap gap-x-16 gap-y-8'>
                        {
                            footerData?.categories.map((category) => (
                                <FooterColumnLinks key={category.title.en} data={category} />
                            ))
                        }
                    </div>
                    <Divider />
                    <div className='flex mdDesktop:items-center justify-between max-mdDesktop:flex-col gap-6'>
                        <div className='flex items-center gap-3'>
                            <div className='w-16 h-16 rounded-medium bg-primary flex items-center justify-center'>
                                <LogoIcon className='[&>*]:!fill-primary-foreground' width={50} />
                            </div>
                            <div className='flex flex-col text-start'>
                                <span className='text-xl-semibold'>{t('downloadSection.title')}</span>
                                <span className='text-sm text-foreground-400'>{t('downloadSection.subTitle')}</span>
                            </div>
                        </div>
                        <div className='flex gap-4 max-mdDesktop:[&>*]:flex-1'>
                            {
                                footerData?.download_options_footer.map((option) => (
                                    <AppStoreLink key={option.platform.en} data={option} />
                                ))
                            }
                            <CustomButton as={Link} href={ROUTES.download} className='capitalize h-[62px] !min-w-[160px] bg-default-surface px-2'>
                                {t('viewAll')}
                            </CustomButton>
                        </div>
                    </div>
                </CardBody>
                <Divider />
                <CardFooter className='p-0 justify-center text-foreground-400'>
                    {t('copyRight')}
                </CardFooter>
            </div>
        </CustomCard>
    )
}
