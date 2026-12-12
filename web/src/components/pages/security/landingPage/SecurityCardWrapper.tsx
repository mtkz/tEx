'use client'
import React from 'react'
import { Icon } from "@iconify/react"
import CheckIcon from '@iconify-icons/solar/check-circle-outline'
import XIcon from '@iconify-icons/solar/close-circle-outline'
import { Chip, Skeleton, Table, TableBody, TableCell, TableColumn, TableHeader, TableRow } from '@heroui/react'
import { useTranslation } from 'react-i18next'
import { cn } from '@/lib/utils'
import { useUserInfoStore } from '../store/userInfoStore'

type ValueT = {
    value?: string,
    status: boolean
}

interface SecurityCardWrapperProps {
    icon: React.ReactNode
    label: string
    description: string,
    value?: ValueT,
    action: React.ReactNode
}

const columns = [
    {
        key: 'label'
    },
    {
        key: 'status'
    },
    {
        key: 'action'
    }
]

export const SecurityCardWrapper: React.FC<SecurityCardWrapperProps> = ({ icon, label, description, value, action }) => {

    const { t } = useTranslation('user')

    const {isLoading} = useUserInfoStore()

    return (
        <Table aria-label="Security Card Wrapper" hideHeader shadow='none' layout='fixed' className='[&>div]:p-0'>
            <TableHeader columns={columns}>
                {(column) => <TableColumn key={column.key}>{column.key}</TableColumn>}
            </TableHeader>
            <TableBody>
                <TableRow key="1">
                    <TableCell className='flex flex-col gap-1'>
                        <div className='flex gap-2 items-center'>
                            {
                                icon
                            }
                            <span className='text-xl-medium'>{label}</span>
                        </div>
                        <p className='text-sm text-foreground-400'>{description}</p>
                    </TableCell>
                    <TableCell className='px-8'>
                        {value && (isLoading ? <Skeleton className='h-7 w-44 rounded-small'/> : <Chip variant='light' className={cn(!value?.status && '[&_*]:!text-foreground-400')} startContent={<Icon icon={value?.status ? CheckIcon : XIcon} className='text-success' width={16}/>}>{!value?.status ? t('disabled') : value.value ?? t('enabled')}</Chip>)}
                    </TableCell>
                    <TableCell className='text-end'>
                        {isLoading ? <Skeleton className='h-12 w-28 rounded-small'/> : action}
                    </TableCell>
                </TableRow>
            </TableBody>
        </Table>
    )
}
