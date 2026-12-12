import { cn } from '@/lib/utils';
import type { ClassValue } from 'clsx'; // or from 'classnames'
import React from 'react';
import CopyBtn from './CopyBtn';

type orientationType = "row" /* horizontal */ | "col" /* vertical */
type SizeType = 'lg' /* 16px */ | 'sm' /* 14px */ | 'xs' /* 12px */
type StylesType = {
  base?: ClassValue,
  label?: ClassValue,
  valueWrapper?: ClassValue,
  textValue?: ClassValue,
  innerWrapper?: ClassValue
} 

interface RecordDataProps {
  orientation?: orientationType,
  label?: string,
  isSlot?: boolean,
  slot?: React.ReactNode,
  value?: string | number,
  size?: SizeType,
  isActionBox?: boolean,
  styles?: StylesType
  copyTextValue?:string
}

const sizeSwitcher = (size: SizeType) => {
  switch (size) {
    case 'lg':
      return 'text-base'
    case 'sm':
      return 'text-sm'
    case 'xs':
      return 'text-xs'
    default:
      return 'text-sm'
}}

const RecordData = ({ orientation = 'row', label, isSlot = false, slot, value, size = 'sm', isActionBox = false, styles, copyTextValue }: RecordDataProps) => {
  return (
    <div className={cn('flex w-full', orientation === 'col' ? 'flex-col justify-start items-start' : 'justify-between gap-2 items-center', sizeSwitcher(size), styles?.base)}>
      <div className={cn('text-foreground-400', orientation === 'col' && 'flex-none', styles?.label, !label && 'hidden')}>{label}</div>
      <div className={cn('flex items-center', orientation === 'col' ? 'justify-between w-full' : 'gap-2', styles?.innerWrapper)}>
        <div className={cn('max-w-full break-all line-clamp-2', styles?.valueWrapper)}>
          {
            isSlot
              ?
              slot
              :
              <span id="recordValue" className={cn('inline-block' ,styles?.textValue)}>{value || '- -'}</span>
          }
        </div>
        <div className={cn('hidden gap-2', isActionBox && 'flex')}>
          <CopyBtn size={sizeSwitcher(size)} text={copyTextValue || value}/>
        </div>
      </div>
    </div>
  )
}

export default RecordData