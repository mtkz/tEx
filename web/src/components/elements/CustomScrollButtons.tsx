'use client'
import classNames from 'classnames'
import React, { useCallback, useEffect, useMemo, useState } from 'react'
import { Icon } from '@iconify/react'
import ArrowLeft from '@iconify-icons/solar/arrow-left-outline'
import ArrowRight from '@iconify-icons/solar/arrow-right-outline'

type RtlScrollType = 'negative' | 'reverse' | 'default'

interface CustomScrollButtonsProps {
  scrollableElement: React.RefObject<HTMLElement | null>
  /** Visual direction, independent of text direction */
  direction: 'start' | 'end'
  /** How far to scroll per click (px) */
  step?: number
  /** Optional extra class on the button container */
  className?: string
}

/**
 * Detect browser RTL scrollLeft behavior (cached).
 * - 'negative' : right edge = 0, left edge = -max (Chrome / Edge)
 * - 'reverse'  : right edge = max, left edge = 0 (Safari)
 * - 'default'  : right edge = 0, left edge = max (Firefox)
 */
let cachedRtlScrollType: RtlScrollType | null = null
function detectRtlScrollType(): RtlScrollType {
  if (cachedRtlScrollType) return cachedRtlScrollType
  if (typeof document === 'undefined') return (cachedRtlScrollType = 'negative')

  const outer = document.createElement('div')
  const inner = document.createElement('div')

  outer.style.width = '1px'
  outer.style.height = '1px'
  outer.style.overflow = 'scroll'
  outer.style.position = 'absolute'
  outer.style.top = '-9999px'
  outer.style.direction = 'rtl'

  inner.style.width = '2px'
  inner.style.height = '1px'

  outer.appendChild(inner)
  document.body.appendChild(outer)

  outer.scrollLeft = 0
  outer.scrollLeft = 1

  // If setting to 1 gets clamped back to 0 => 'negative'
  if (outer.scrollLeft === 0) {
    cachedRtlScrollType = 'negative'
  } else {
    // If it stays at 1 => 'reverse'
    if (outer.scrollLeft === 1) cachedRtlScrollType = 'reverse'
    else cachedRtlScrollType = 'default'
  }

  document.body.removeChild(outer)
  return cachedRtlScrollType!
}

/** Return visual (normalized) scrollLeft: 0 = visual start, max = visual end */
function getNormalizedScrollLeft(el: HTMLElement, isRTL: boolean): number {
  if (!isRTL) return el.scrollLeft
  const type = detectRtlScrollType()
  const max = el.scrollWidth - el.clientWidth
  const native = el.scrollLeft

  switch (type) {
    case 'negative': // 0..-max
      return -native
    case 'reverse':  // 0..max (left->right), visual start is right => flip
      return max - native
    case 'default':  // 0..max (right->left), already visual coords
    default:
      return native
  }
}

/** Convert visual (normalized) scrollLeft back to native coordinates */
function toNativeScrollLeft(normalized: number, el: HTMLElement, isRTL: boolean): number {
  if (!isRTL) return normalized
  const type = detectRtlScrollType()
  const max = el.scrollWidth - el.clientWidth

  switch (type) {
    case 'negative':
      return -normalized
    case 'reverse':
      return max - normalized
    case 'default':
    default:
      return normalized
  }
}

const CustomScrollButtons: React.FC<CustomScrollButtonsProps> = ({
  scrollableElement,
  direction,
  step = 100,
  className
}) => {
  const [atStart, setAtStart] = useState(true)
  const [atEnd, setAtEnd] = useState(false)
  const [isRTL, setIsRTL] = useState(false)

  const el = scrollableElement?.current ?? null

  // Read writing direction from the actual scrollable element
  useEffect(() => {
    if (!el) return
    setIsRTL(getComputedStyle(el).direction === 'rtl')

    const handle = () => {
      const norm = getNormalizedScrollLeft(el, getComputedStyle(el).direction === 'rtl')
      const max = el.scrollWidth - el.clientWidth
      setAtStart(norm <= 0)
      setAtEnd(norm >= max - 1) // tolerance for rounding
    }

    handle()
    el.addEventListener('scroll', handle, { passive: true })
    // Resize observer: edges change on layout
    const ro = new ResizeObserver(handle)
    ro.observe(el)
    window.addEventListener('resize', handle)

    return () => {
      el.removeEventListener('scroll', handle)
      ro.disconnect()
      window.removeEventListener('resize', handle)
    }
  }, [el])

  // Compute icon and gradient side from visual direction + writing direction
  const isEnd = direction === 'end'
  const icon = useMemo(() => {
    // In RTL, visual "end" points left; visual "start" points right
    return isEnd ? (isRTL ? ArrowLeft : ArrowRight) : (isRTL ? ArrowRight : ArrowLeft)
  }, [isEnd, isRTL])

  const handleClick = useCallback(() => {
    if (!el) return
    const max = el.scrollWidth - el.clientWidth
    const current = getNormalizedScrollLeft(el, isRTL)
    const delta = isEnd ? step : -step
    const target = Math.max(0, Math.min(max, current + delta))

    el.scrollTo({
      left: toNativeScrollLeft(target, el, isRTL),
      behavior: 'smooth'
    })
  }, [el, isEnd, isRTL, step])

  const mainStyle =
    'h-full w-9 absolute top-0 z-10 flex items-center cursor-pointer from-white dark:from-default'

  // Hide when we’re already at the relevant edge (visual)
  const hidden = (direction === 'start' && atStart) || (direction === 'end' && atEnd)
  if (hidden) return null

  return (
    <div
      onClick={handleClick}
      className={classNames(
        mainStyle,
        className,
        isEnd ? 'bg-gradient-to-l right-0 justify-end rtl:justify-start' : 'bg-gradient-to-r left-0 justify-start rtl:justify-end'
      )}
      aria-hidden
    >
      <Icon icon={icon}/>
    </div>
  )
}

export default CustomScrollButtons