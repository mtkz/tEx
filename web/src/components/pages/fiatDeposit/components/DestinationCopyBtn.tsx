'use client'
import { CustomButton } from "@/components/elements/CustomButton"
import React, { useState } from "react"
import { Icon } from '@iconify/react'
import ClipboardCheckIcon from '@iconify-icons/solar/clipboard-check-bold'
import CopyIcon from '@iconify-icons/solar/copy-bold'
import { useTranslation } from "react-i18next"

interface DestinationCopyBtnProps {
    text: string,
    label: string
}

export const DestinationCopyBtn: React.FC<DestinationCopyBtnProps> = ({text, label}) => {
    const [copied, setCopied] = useState(false)

    const {t} = useTranslation('common')

    const handleCopy = async () => {
        try {
            await navigator.clipboard.writeText(text)
            setCopied(true)
            setTimeout(() => setCopied(false), 2000) // Reset after 2 seconds
        } catch (error) {
            console.warn("Failed to copy:", error)
        }
    }

    return (
        <CustomButton fullWidth color="primary" onPress={handleCopy} endContent={<Icon icon={copied ? ClipboardCheckIcon : CopyIcon}/>}>
            {copied ? t('copied') : t("copy", {item: t(`dashboard:${label}`)})}
        </CustomButton>
    )
}