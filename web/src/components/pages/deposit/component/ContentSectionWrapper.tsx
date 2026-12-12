import React from 'react'

interface ContentSectionWrapperProps {
    title: string | undefined,
    children: React.ReactNode
}

export const ContentSectionWrapper = ({children, title}:ContentSectionWrapperProps) => {
  return (
    <div className='flex flex-col gap-2'>
        {title && <div className='text-xs text-foreground-400'>{title}</div>}
        {children}
    </div>
  )
}
