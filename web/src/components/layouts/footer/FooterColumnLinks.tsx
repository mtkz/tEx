'use client'
import Link from 'next/link'
import React from 'react'
import { useTranslation } from 'react-i18next'

type TitleType = {
    en: string,
    fa: string
}

type SubLinkT = {
    href: string,
    label: TitleType
}

interface FooterColumnLinksProps {
    title: TitleType
    subLinks: SubLinkT[]
}

interface PropsT {
    data: FooterColumnLinksProps
}

export const FooterColumnLinks = (prop: PropsT) => {

    const { subLinks, title } = prop.data

    const {i18n:{language}} = useTranslation()

    return (
        <div className='space-y-4 min-w-fit text-start'>
            <span className='text-xl-semibold'>{language === 'fa' ? title.fa : title.en}</span>
            <ul className='space-y-3'>
                {
                    subLinks.map((subLink) => (
                        <li key={subLink.href} className='text-sm'>
                            <Link className='hover:text-primary transition' href={subLink.href}>{language === 'fa' ? subLink.label.fa : subLink.label.en}</Link>
                        </li>
                    ))
                }
            </ul>
        </div>
    )
}
