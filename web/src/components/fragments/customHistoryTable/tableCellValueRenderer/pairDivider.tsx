import React from 'react'

const PairDivider = ({value}:{value:string}) => {

    const [base, quote] = value?.split('_')
    return (
        <div className='flex flex-nowrap items-center direction-ltr rtl:justify-end'>
            <span className='text-nowrap'>{base}</span>
            <span className="text-nowrap text-content4">/{quote}</span>
        </div>
    )
}

export default PairDivider