import React from 'react'

interface TipBoxProps {
    headerSlot?: React.ReactNode,
    title: string,
    children: React.ReactNode
}

export const TipBox = ({headerSlot, title, children}:TipBoxProps) => {
  return (
    <div className='flex flex-col gap-6 p-4 rounded-medium border border-divider'>
        <div className='flex items-center justify-between'>
            <div className='font-medium'>{title}</div>
            {headerSlot}
        </div>
        <div className='text-foreground-400 text-sm'>
            {children}
        </div>
    </div>
  )
}
