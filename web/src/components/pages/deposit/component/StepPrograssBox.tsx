import React from 'react'
import { Icon } from '@iconify/react';
import CheckIcon from '@iconify-icons/solar/unread-outline'
import classNames from 'classnames';
import { cn } from '@heroui/react';

interface StepPrograssBoxProps {
  title: string,
  children: React.ReactNode,
  isCurrent: boolean,
  isPassed?: boolean,
  stepNumber: number,
  isLastStep?: boolean,
  isHidden?: boolean
}

export const StepPrograssBox = ({ title, children, isCurrent, isPassed, stepNumber = 1, isLastStep, isHidden }: StepPrograssBoxProps) => {
  return (
    <div className='relative flex flex-col gap-2'>
      <div className={classNames('text-xl-medium', (!isCurrent && !isPassed) ? 'text-divider' : 'text-foreground-400')}>{title}</div>
      <div className={cn(isHidden && 'hidden')}>{children}</div>
      <div className={cn('h-[calc(100%-9px)] w-px bg-divider absolute ltr:left-[-48px] rtl:right-[-48px] top-9', isPassed && 'bg-primary', isLastStep && 'hidden')}/>
      <div className={cn('w-8 h-8 rounded-full bg-divider absolute ltr:left-[-64px] rtl:right-[-64px] flex items-center justify-center text-primary-foreground', (isCurrent || isPassed) && 'bg-primary')}>
        {
          isPassed
            ?
            <Icon icon={CheckIcon} width={24} />
            :
            <span>{stepNumber}</span>
        }
      </div>
    </div>
  )
}
