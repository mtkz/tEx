'use client'

import React, { useEffect, useState, type ReactNode } from 'react'
import {
    Modal,
    ModalContent,
    ModalHeader,
    ModalBody,
    ButtonProps,
} from '@heroui/react'
import { CustomButton } from '@/components/elements/CustomButton'
import CustomSearch from '@/components/elements/CustomSearch'
import { Icon } from '@iconify/react'
import downArrow from '@iconify-icons/solar/alt-arrow-down-outline'
import { cn } from '@/lib/utils'

type Size = 'sm' | 'md' | 'lg'

interface SearchModalProps extends Pick<ButtonProps, 'isDisabled' | 'variant'> {
    label: ReactNode
    children: ReactNode
    initialValue?: string
    onSearch?: (value: string) => void
    size?: Size
    fullWidth?: boolean
    buttonClassName?: string
    modalClassName?: string
    modalTitle?: string
    isOpen?: boolean
    onOpen?: () => void
    onOpenChange?: (open: boolean) => void,
    description?: string,
    isInvalid?: boolean,
    errorMsg?: string,
    isNoSearch?: boolean
}

export const SearchModal: React.FC<SearchModalProps> = ({
    label,
    children,
    initialValue = '',
    onSearch,
    size = 'md',
    fullWidth = false,
    buttonClassName = '',
    modalClassName = '',
    modalTitle,
    isOpen,
    onOpen,
    onOpenChange,
    isDisabled,
    variant,
    description,
    isInvalid,
    errorMsg,
    isNoSearch
}) => {

    const [searchValue, setSearchValue] = useState(initialValue)

    const handleSearch = (e: React.ChangeEvent<HTMLInputElement>) => {
        const value = e.target.value
        setSearchValue(value)
        onSearch?.(value)
    }

    useEffect(() => {
        setSearchValue('')
        onSearch?.('')
    }, [isOpen])

    return (
        <>
            <div className='flex flex-col gap-1 items-start'>
                <CustomButton
                    isDisabled={isDisabled}
                    onPress={onOpen}
                    fullWidth={fullWidth}
                    variant={variant}
                    className={cn('justify-start [&>*]:w-full px-4 py-2', buttonClassName, isInvalid && 'border-danger border-2')}
                    endContent={<Icon icon={downArrow} width={16} className='shrink-0'/>}
                >
                    {label}
                </CustomButton>
                {
                    isInvalid
                        ?
                        <span className='text-danger text-xs'>{errorMsg}</span>
                        :
                        description
                        &&
                        <span className='text-xs text-foreground-400'>{description}</span>
                }
            </div>

            <Modal
                isOpen={isOpen}
                onOpenChange={onOpenChange}
                size={size}
                className={modalClassName}
                scrollBehavior="inside"
            >
                <ModalContent>
                    {() => (
                        <>
                            <ModalHeader className={cn('flex flex-col gap-4', (!modalTitle && isNoSearch) && 'hidden')}>
                                {modalTitle && <div className='font-semibold'>{modalTitle}</div>}
                                {
                                    !isNoSearch
                                    &&
                                    <CustomSearch
                                        searchValue={searchValue}
                                        onSearch={handleSearch}
                                        size={size}
                                        fullWidth
                                    />
                                }
                            </ModalHeader>

                            <ModalBody className='pb-6'>
                                {children}
                            </ModalBody>
                        </>
                    )}
                </ModalContent>
            </Modal>
        </>
    )
}