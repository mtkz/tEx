import { ApiRequest, endpoints } from "@/utils";
import { useMutation } from "@tanstack/react-query";


function delWithdraw(id: string) {
    return ApiRequest.delete<unknown, Error>(endpoints.withdrawal(id))
}

export function useWithdrawDelMutation(id: string) {
    return useMutation({
        mutationFn: () => delWithdraw(id),
    })
}