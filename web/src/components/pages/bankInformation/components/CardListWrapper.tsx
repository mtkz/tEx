'use client'
import { CustomCard } from '@/components/elements/CustomCard'
import useGetUserBankInfoQuery, { BankCardT } from '@/queries/user/useGetUserBankInfoQuery'
import { CardBody, CardFooter } from '@heroui/react'
import React, { useEffect, useMemo } from 'react'
import { BankCard } from './BankCard'
import { useOnScrollLoad } from '@/hooks'
import { BackCardSkelton } from './BackCardSkelton'
import { AddCardModal } from './AddCardModal'
import NoDataDisplay from '@/components/elements/NoDataDisplay'
import useGetUserInfoQuery from '@/queries/user/useGetUserInfoQuery'
import { BlockModal } from '@/components/elements/BlockModal'
import { useTranslation } from 'react-i18next'
import { useRouter } from 'next/navigation'
import { ROUTES } from '@/utils/routes'
import { useBankListStore } from '../hooks/useBankListStore'

const ARRAY_LENGTH = 3
const PER_PAGE = 5

export const CardListWrapper = () => {
    const { page, setPage } = useBankListStore()

    const { t } = useTranslation('user')
    const { push } = useRouter()

    const { data: userInfoData, isFetched: userDataIsFetched } = useGetUserInfoQuery()
    const { data, isError, isLoading, isFetched } = useGetUserBankInfoQuery({ page, perPage: PER_PAGE })

    const { pageNumber, loadingRef, mergedData, resetData } = useOnScrollLoad<BankCardT>({
        containerElement: 'card-list',
        pageCount: data?.pageCount ?? 0,
        recentDate: data?.cards,
        searchParams: {},
        isError,
    })

    const cardData = useMemo(() => {
        if (!data?.cards.length && isFetched) return []
        return mergedData?.length ? mergedData : data?.cards ?? []
    }, [data?.cards, mergedData])

    useEffect(() => {
        setPage(pageNumber)
    }, [pageNumber])

    useEffect(() => {
        if (page === 1) resetData()
    }, [page])

    return (
        <>
            <BlockModal actionBtn={t('identityBlockModal.cta')} description={t('identityBlockModal.des')} onAction={() => push(ROUTES.identityVerification)} open={!userInfoData?.isVerified && userDataIsFetched} />
            <CustomCard className='p-0 justify-between min-h-[700px] relative'>
                <CardBody
                    className="p-10 space-y-4 block max-h-[564px] overflow-auto table-scrollbar absolute inset-0"
                    data-onscrollelement={cardData ? 'card-list' : undefined}
                >
                    {
                        (!cardData.length && isFetched)
                            ?
                            <div className='flex justify-center items-center w-full h-full'>
                                <NoDataDisplay width='92' height='auto' />
                            </div>
                            :
                            (!mergedData.length && isLoading) ? (
                                Array.from({ length: ARRAY_LENGTH }).map((_, index) => (
                                    <BackCardSkelton key={index} />
                                ))
                            ) : (
                                cardData.map((card) => <BankCard key={card.id} cardData={card} />)
                            )
                    }

                    {loadingRef && <BackCardSkelton />}
                </CardBody>
                <CardFooter className='p-10 absolute bottom-0'>
                    <AddCardModal userInfoData={userInfoData} />
                </CardFooter>
            </CustomCard >
        </>
    )
}
