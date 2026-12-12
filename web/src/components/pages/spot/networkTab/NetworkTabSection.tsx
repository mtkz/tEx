'use client'
import React from 'react'
import { useNetworkQuery } from './useNetworkQuery';
import { getBaseAndQuoteFromPair } from '@/utils';
import NetworkDetail from './NetworkDetail';

interface NetworkTabSectionProps {
    market: string
}

const NetworkTabSection = ({market}:NetworkTabSectionProps) => {

    const {base, quote} = getBaseAndQuoteFromPair(market ?? '')
    const { data:baseNetworks, isLoading } = useNetworkQuery(base)
    const { data:quoteNetworks } = useNetworkQuery(quote)

    return (
        <div className='flex gap-12 flex-wrap lg:flex-none lg:[&>*]:flex-1'>
            <NetworkDetail data={baseNetworks} isLoading={isLoading} symbol={base}/>
            <NetworkDetail data={quoteNetworks} isLoading={isLoading} symbol={quote}/>
        </div>
    )
}

export default NetworkTabSection