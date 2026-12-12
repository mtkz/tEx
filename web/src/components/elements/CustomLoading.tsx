'use client'

import { useTranslation } from 'react-i18next'
import { CircularProgress } from '@heroui/react'
import LogoIcon from './LogoIcon'
import { useEffect, useRef } from 'react'

interface CustomLoadingProps {
  size?: number,
  isLabel?: boolean,
  labelSize?: 'xs' | 'sm' | 'base' | 'lg' | 'xl'
}

export default function CustomLoading({ size = 32, isLabel, labelSize }: CustomLoadingProps) {

  const {t} = useTranslation('common')

  const spinnerElementRef = useRef<HTMLDivElement | null>(null)

  useEffect(() => {
    if (!spinnerElementRef.current) return

    // Get nested element several levels deep
    const svgElement = spinnerElementRef.current.querySelector<HTMLElement>("svg")
    if (svgElement) {
      svgElement.style.width = size.toString()
      svgElement.classList.add('animate-spinner-ease-spin')
      const indicator = svgElement.querySelector<HTMLElement>('.indicator')
      if(indicator) {
        indicator.setAttribute('stroke-dashoffset', '65.97344572538566')
      }
    }
  }, [])

  return (
    // <div className='flex flex-col items-center'>
    //   <div className="w-full max-w-[128px] mx-auto">
    //     <Player
    //       autoplay
    //       loop
    //       src={loadingAnimationData}
    //       style={{ height: `${size}px`, width: `${size}px` }}
    //       speed={speed}
    //     />
    //   </div>
    //   <span className={cn('hidden text-sm text-foreground', isLabel && 'block', labelSize && `text-${labelSize}`)}>{t(`loading`)}</span>
    // </div>
    <div className='flex flex-col items-center'>
      <div className="w-full max-w-[128px] mx-auto">
        <CircularProgress 
          ref={spinnerElementRef} 
          valueLabel={<LogoIcon width={size - 16} />} 
          showValueLabel 
          classNames={{svg: 'h-auto', indicator: 'indicator', label: `text-${labelSize}`}} 
          strokeWidth={2}
          isIndeterminate={false}
          label={isLabel && t(`loading`)}
          />
      </div>
    </div>
  )
}
