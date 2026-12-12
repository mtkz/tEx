import React from 'react'

interface SectionTitleHolderProps {
    title: string,
    subtitle: string
}

export const SectionTitleHolder: React.FC<SectionTitleHolderProps> = ({title, subtitle}) => {
  return (
    <div className='flex flex-col gap-6 max-w-[608px]'>
        <h2 className='text-4xl-semibold'>{title}</h2>
        <p>{subtitle}</p>
    </div>
  )
}
