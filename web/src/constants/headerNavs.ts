import { ROUTES } from "@/utils/routes";

export const GENERAL_NAVS = [
    {
        label: 'markets',
        href: ROUTES.market
    },
    {
        label: 'spot',
        href: ROUTES.spotTrade('BTC_USDT')
    },
    {
        label: 'convert',
        href: ROUTES.convert()
    },
    {
        label: 'magazine',
        href: ROUTES.blogs
    },
    // {
    //     label: 'fee',
    //     href: ROUTES.generalFee
    // },
]