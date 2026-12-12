'use client'
import { Popover, PopoverTrigger, PopoverContent, PopoverProps, PopoverTriggerProps } from "@heroui/react"
import React, { useCallback, useRef, useState } from "react"

interface HoverPopoverProps extends Pick<PopoverTriggerProps, 'children'> {
  popoverProps?: Partial<PopoverProps>
  content: React.ReactNode
  isDisableHover?: boolean
}

export default function HoverPopover({
  popoverProps = {},
  content,
  children,
  isDisableHover = false
}: HoverPopoverProps) {
  const [isOpen, setIsOpen] = useState(false)
  const openTimer = useRef<NodeJS.Timeout | null>(null)
  const closeTimer = useRef<NodeJS.Timeout | null>(null)

  const handleMouseEnter = useCallback(() => {
    if (isDisableHover) return
    if (closeTimer.current) clearTimeout(closeTimer.current)
    if (openTimer.current) clearTimeout(openTimer.current)
    openTimer.current = setTimeout(() => setIsOpen(true), 100)
  }, [isDisableHover])

  const handleMouseLeave = useCallback(() => {
    if (isDisableHover) return
    if (openTimer.current) clearTimeout(openTimer.current)
    if (closeTimer.current) clearTimeout(closeTimer.current)
    closeTimer.current = setTimeout(() => setIsOpen(false), 150)
  }, [isDisableHover])

  const handleOpenChange = useCallback(
    (open: boolean) => {
      if (isDisableHover) setIsOpen(open)
    },
    [isDisableHover]
  )

  return (
    <Popover isOpen={isOpen} onOpenChange={handleOpenChange} {...popoverProps}>
      <PopoverTrigger onMouseEnter={handleMouseEnter} onMouseLeave={handleMouseLeave}>
        {React.Children.count(children) === 1 ? children : <div className="child-wrapper">{children}</div>}
      </PopoverTrigger>
      <PopoverContent onMouseEnter={handleMouseEnter} onMouseLeave={handleMouseLeave}>
        {content}
      </PopoverContent>
    </Popover>
  )
}