'use client'
import React, {
  useState,
  useRef,
  useEffect,
  type ReactNode,
} from 'react'
import { CustomButton } from '@/components/elements/CustomButton'
import CustomSearch from '@/components/elements/CustomSearch'
import { Icon } from '@iconify/react'
import downArrow from '@iconify-icons/solar/alt-arrow-down-outline'

type Size = 'sm' | 'md' | 'lg'

interface SearchPopoverProps {
  label: ReactNode                   // button label as HTML/JSX
  children: ReactNode                // popover content
  initialValue?: string
  onSearch?: (value: string) => void
  size?: Size
  fullWidth?: boolean
  containerClassName?: string
  panelClassName?: string
  transitionMs?: number
}

export const SearchPopover: React.FC<SearchPopoverProps> = ({
  label,
  children,
  initialValue = '',
  onSearch,
  size = 'md',
  fullWidth = false,
  containerClassName = '',
  panelClassName = '',
  transitionMs = 200,
}) => {
  const [isOpen, setIsOpen] = useState(false)
  const [isVisible, setIsVisible] = useState(false) // for exit animation
  const [searchValue, setSearchValue] = useState(initialValue)
  const containerRef = useRef<HTMLDivElement>(null)

  const handleSearch = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value
    setSearchValue(value)
    onSearch?.(value)
  }

  // Close on outside click
  useEffect(() => {
    const onDocMouseDown = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setIsOpen(false)
      }
    }
    document.addEventListener('mousedown', onDocMouseDown)
    return () => document.removeEventListener('mousedown', onDocMouseDown)
  }, [])

  // Keep mounted during exit animation
  useEffect(() => {
    if (isOpen) {
      setIsVisible(true)
    } else {
      const t = setTimeout(() => setIsVisible(false), transitionMs)
      return () => clearTimeout(t)
    }
  }, [isOpen, transitionMs])

  return (
    <div
      ref={containerRef}
      className={`relative inline-block ${fullWidth ? 'w-full' : 'min-w-64'} ${containerClassName}`}
    >
      {!isOpen ? (
        <CustomButton
          onClick={() => setIsOpen(true)}
          fullWidth={fullWidth}
          className="justify-start px-4 py-2 [&>*]:w-full"
          endContent={<Icon icon={downArrow} width={16}/>}
        >
          {label}
        </CustomButton>
      ) : (
        <CustomSearch
          searchValue={searchValue}
          onSearch={handleSearch}
          autoFocus
          size={size}
          fullWidth={fullWidth}
        />
      )}

      {isVisible && (
        <div
          style={{ transitionDuration: `${transitionMs}ms` }}
          className={`
            absolute left-1/2 -translate-x-1/2 mt-1 z-10
            w-full rounded-md bg-content1 shadow-lg
            transform transition-all ease-out
            ${isOpen ? 'opacity-100 translate-y-0 scale-100' : 'opacity-0 -translate-y-2 scale-95'}
            ${panelClassName}
          `}
        >
          {children}
        </div>
      )}
    </div>
  )
}