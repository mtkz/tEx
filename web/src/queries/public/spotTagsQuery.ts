import { ApiRequest, endpoints } from "@/utils"
import { useQuery } from "@tanstack/react-query";

export interface Tag {
    id: string,
    slug: string,
    titleFa: string
    titleEn: string
}

export interface TagsResponse {
    tags: Tag[]
}

function getSpotTags() {
    return ApiRequest.get<TagsResponse, Error>(endpoints.spotTags);
}

export const useSpotTagsQuery = () => {
    return useQuery({
        queryKey: ["spotTags"],
        queryFn: getSpotTags,
        refetchOnMount: false,
        staleTime: "static"
    });
}
