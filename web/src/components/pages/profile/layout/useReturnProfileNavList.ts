'use client'
import UserAccountIcon from '@iconify-icons/solar/user-bold-duotone'
import SecurityIcon from '@iconify-icons/solar/lock-keyhole-minimalistic-bold-duotone'
import ReferralIcon from '@iconify-icons/solar/hand-money-bold-duotone'
import FeeIcon from '@iconify-icons/solar/sale-square-bold-duotone'
// import TransactionIcon from '@iconify-icons/solar/bill-list-bold-duotone'
// import PreferencesIcon from '@iconify-icons/solar/tuning-square-2-bold-duotone'
import BankInfoIcon from '@iconify-icons/solar/card-search-bold-duotone'
import IdVerificationIcon from '@iconify-icons/solar/user-id-bold-duotone'
import ApiIcon from '@iconify-icons/solar/code-square-bold-duotone'
import { useTranslation } from 'react-i18next'
import { ROUTES } from '@/utils/routes'

export enum PROFILE_KEYS {
    OVERVIEW = 'user-account',
    SECURITY = 'security',
    REFERRAL = 'referral',
    FEE = 'fee',
    TRANSACTION = 'transaction',
    PREFERENCES = 'preferences',
    BANK_INFO = 'bank-info',
    ID_VERIFICATION = 'id-verification',
    API = 'api-management'
}

export const useReturnProfileNavList = () => {

    const { t } = useTranslation('common')

    const navList = [
        {
            key: PROFILE_KEYS.OVERVIEW,
            label: t('user:userAccount'),
            href: ROUTES.profile,
            icon: UserAccountIcon
        },
        {
            key: PROFILE_KEYS.BANK_INFO,
            label: t('user:bankInformation'),
            href: ROUTES.bankInformation,
            icon: BankInfoIcon
        },
        {
            key: PROFILE_KEYS.SECURITY,
            label: t('security'),
            href: ROUTES.security,
            icon: SecurityIcon
        },
        // {
        //     key: PROFILE_KEYS.TRANSACTION,
        //     label: t('transactions'),
        //     href: ROUTES.transaction,
        //     icon: TransactionIcon
        // },
        {
            key: PROFILE_KEYS.ID_VERIFICATION,
            label: t('user:identityVerification'),
            href: ROUTES.identityVerification,
            icon: IdVerificationIcon
        },
        {
            key: PROFILE_KEYS.API,
            label: t('apiManagement'),
            href: '#',
            icon: ApiIcon,
            isSoon: true
        },
        {
            key: PROFILE_KEYS.REFERRAL,
            label: t('referral'),
            href: ROUTES.referral,
            icon: ReferralIcon,
            isSoon: true
        },
        {
            key: PROFILE_KEYS.FEE,
            label: t('fee'),
            href: ROUTES.fee,
            icon: FeeIcon,
            isSoon: true
        },
        // {
        //     key: PROFILE_KEYS.PREFERENCES,
        //     label: t('preferences'),
        //     href: ROUTES.preferences,
        //     icon: PreferencesIcon
        // },
    ]
    return navList
}
