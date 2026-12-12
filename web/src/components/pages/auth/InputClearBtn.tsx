import React from 'react'
import { Icon } from '@iconify/react'
import Close from '@iconify-icons/solar/close-circle-outline'

interface InputClearBtnProps {
    handleClear: () => void,
    label: string,
    inputValue: number | string | undefined
}

export const InputClearBtn = ({handleClear, label, inputValue}:InputClearBtnProps) => {

    if (!inputValue) return null
    
    return (
        <button
            id='clearInputButton'
            type="button"
            onClick={handleClear}
            aria-label={`Clear ${label}`}
        >
            <Icon icon={Close} />
        </button>
    )
}
