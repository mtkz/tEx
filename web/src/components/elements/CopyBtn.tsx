'use client'
import copyTextFromElement from '@/utils/copytext';
import { Button } from '@heroui/react';
import React, { useState } from 'react';
import { Icon } from '@iconify/react';
import ClipboardCheck from '@iconify-icons/solar/clipboard-check-outline';
import Copy from '@iconify-icons/solar/copy-outline';

interface CopyBtnProps {
    size: string,
    text?: string | number
}

const CopyBtn = ({size, text}: CopyBtnProps) => {
    const [iconName, setIconName] = useState(Copy);

    const copyHandler = () => {
        setIconName(ClipboardCheck);

        if (text) {
            navigator.clipboard.writeText(text as string);
        } else {
            copyTextFromElement("recordValue");
        }

        setTimeout(() => {
            setIconName(Copy);
        }, 1500);
    };

    return (
        <Button
            aria-label='copy button'
            onPress={copyHandler}
            size="sm"
            isIconOnly
            variant="light"
            className={'p-0 h-fit w-fit'}
        >
            <Icon icon={iconName} className={size} />
        </Button>
    );
};

export default CopyBtn;