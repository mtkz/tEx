'use client'
import React from "react";
import { CustomButton, CustomButtonProps } from "./CustomButton";
import { useTranslation } from "react-i18next";

interface PasteButtonProps extends Pick<CustomButtonProps, 'variant'> {
    onPaste?: (value: string) => void;
}

export default function PasteButton({ onPaste, variant }: PasteButtonProps) {

    const { t } = useTranslation('common')

    const handlePaste = async () => {
        try {
            const text = await navigator.clipboard.readText();
            onPaste?.(text);
            console.log("Pasted:", text);
        } catch (err) {
            console.warn("Failed to read clipboard:", err);
        }
    };

    return (
        <CustomButton
            className="w-fit"
            variant={variant || "light"}
            color="primary"
            onPress={handlePaste}
            size="md"
        >
            {t('paste')}
        </CustomButton>
    );
}