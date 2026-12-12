'use client'
import React from 'react'
import { useTranslation } from 'react-i18next'
import { Icon } from '@iconify/react';
import CheckCircle from '@iconify-icons/solar/check-circle-bold';
import CloseCircle from '@iconify-icons/solar/close-circle-bold';

interface NetworkStatusProps {
    status: boolean
}

const NetworkStatus = ({ status }: NetworkStatusProps) => {

    const { t } = useTranslation('spot')

    return (
        <div className='flex items-center gap-1'>
            {
                status
                    ?
                    <>
                        <Icon icon={CheckCircle} width={14} className='[&_path]:text-success'/>
                        <span>{t(`normal`)}</span>
                    </>
                    :
                    <>
                        <Icon icon={CloseCircle} width={14} className='[&_path]:text-danger'/>
                        <span>{t(`suspended`)}</span>
                    </>
            }
        </div>
    )
}

export default NetworkStatus