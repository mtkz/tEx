import { ApiRequest, endpoints, PaginatedResponse } from "@/utils";
import { useQuery, useInfiniteQuery, QueryFunctionContext } from "@tanstack/react-query";

interface SessionsParams {
    page: number;
    perPage: number
}

export interface Session {
    id: string,
    ipAddress: string,
    userAgent: string,
    status: "ACTIVE" | "REVOKE" | "EXPIRED",
    createdAt: string,
    lastUsedAt: string
}

type SessionResponse = PaginatedResponse<Session, "sessions">

function getSessions({ page, perPage }: SessionsParams) {
    return ApiRequest.get<SessionResponse, Error>(endpoints.sessions, { params: { page, perPage } })
}


export const useSessionsQuery = ({ page, perPage }: SessionsParams) => {
    return useQuery({ queryKey: ["sessions", page, perPage], queryFn: () => getSessions({ page, perPage }) })
}


export const useSessionsInfiniteQuery = ({ perPage }: { perPage: number }) => {
    return useInfiniteQuery({
        queryKey: ["sessions", "infinite"],
        queryFn: (context: QueryFunctionContext<(string | number)[]>) => {
            const pageParam = (context.pageParam as number) ?? 1;
            return getSessions({ page: pageParam, perPage });
        },
        getNextPageParam: (lastPage, allPages) => {
            const length = lastPage?.sessions?.length ?? 0;
            if (length < perPage) return undefined;
            return allPages.length + 1;
        },
        initialPageParam: 1,
    });
};