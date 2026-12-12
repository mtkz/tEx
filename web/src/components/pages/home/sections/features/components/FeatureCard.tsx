import Image, { StaticImageData } from 'next/image'
import React from 'react'

interface PropsT {
    img: StaticImageData | string,
    title: string,
    description: string
}

interface FeatureCardProps {
    props: PropsT
}

export const FeatureCard: React.FC<FeatureCardProps> = ({props:{description, img, title}}) => {

  return (
    <div className='relative flex flex-col items-center gap-2 p-8 pt-20 border-divider border-1 rounded-small text-center hover:bg-gradient-to-t from-transparent to-primary/20 transition-all'>
        <Image src={img} alt={title} width={130} height={130} className='absolute -top-12'/>
        <h3 className='text-xl-bold whitespace-nowrap'>{title}</h3>
        <p>{description}</p>
    </div>
  )
}
