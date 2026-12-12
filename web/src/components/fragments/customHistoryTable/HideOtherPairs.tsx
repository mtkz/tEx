'use client'

import React, { useState } from 'react'
import { Checkbox } from '@heroui/react'
import { useAppendToSearchParams } from '@/hooks';
import { useTranslation } from 'react-i18next';

const HideOtherPairs = () => {
    const [isSelected, setIsSelected] = useState(false);

    useAppendToSearchParams([{ key: 'hide-pair', value: isSelected && `${isSelected}` }])

    const {t} = useTranslation('spot')

    return (
        <Checkbox
            isSelected={isSelected}
            onValueChange={setIsSelected}
            size='md'
            radius='sm'
            color='primary'
            classNames={{
                wrapper: "border-default-500 border"
            }}
        >
            {t('HideOtherPairs')}
        </Checkbox>
    )
}

export default HideOtherPairs;