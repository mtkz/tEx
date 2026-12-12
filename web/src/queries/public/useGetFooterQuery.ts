import { ApiRequest, endpoints } from '@/utils'
import { useQuery } from '@tanstack/react-query'
import { AxiosError } from 'axios'
import footerMockData from '../../components/layouts/footer/footerMockData.json'

interface LabelT {
    en: string
    fa: string
}

interface SubLinkT {
    href: string
    label: LabelT
}

interface CategoryT {
    title: LabelT
    subLinks: SubLinkT[]
}

interface PlatformLabelT {
    en: string
    fa: string
}

interface DownloadOptionFooterT {
    icon: string
    href: string
    isSoon: boolean
    platform: PlatformLabelT
    label: LabelT
}

type DownloadOptionHeroT = Omit<DownloadOptionFooterT, 'label'>

interface SocialLinkT {
    icon: string
    link: string
}

interface SupportLinkT {
    href: string
    content: string
}

interface SupportT {
    label: LabelT
    icon: string
    link: SupportLinkT
}

interface DownloadOptionsSection {
    version_type: PlatformLabelT
    options: DownloadOptionFooterT[]
}

interface FaqT {
    question: PlatformLabelT
    answer: PlatformLabelT
}

export interface DefaultSettingsResponseT {
    categories: CategoryT[]
    download_options_footer: DownloadOptionFooterT[]
    download_options_hero: Record<string, DownloadOptionHeroT>
    download_options_section: DownloadOptionsSection[]
    faq_section_home: FaqT[]
    social: SocialLinkT[]
    supports: SupportT[]
    faq_download_page: FaqT[]
}

const getFn = () => ApiRequest.get<DefaultSettingsResponseT, AxiosError>(endpoints.footerData)

export default function useGetFooterQuery() {
    return useQuery({
        initialData: footerMockData,
        queryKey: ['footerData'],
        queryFn: getFn,
        staleTime: Infinity, // Data will never be considered stale
        refetchOnWindowFocus: false, // Don't refetch when user focuses window
        refetchOnMount: false, // Don't refetch on component mount if cached
    })
}
