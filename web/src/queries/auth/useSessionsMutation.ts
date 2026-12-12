import { ApiRequest, endpoints } from "@/utils";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Session } from "./useSessionsQuery";



function deleteSession(id: string) {
    return ApiRequest.delete<Session, Error>(`${endpoints.sessions}/${id}`)
}

export const useDeleteSessionMutation = () => {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: deleteSession, onSuccess: () => queryClient.invalidateQueries({
            queryKey: ["sessions", "infinite"],
        }),
    })
}

function deleteAllSessions() {
    return ApiRequest.delete(endpoints.allSessions)
}

export const useDeleteAllSessionsMutation = () => {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: deleteAllSessions, onSuccess: () => queryClient.invalidateQueries({
            queryKey: ["sessions", "infinite"],
        }),
    })
}