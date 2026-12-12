import { ApiRequest, endpoints } from "@/utils"
import { useMutation } from "@tanstack/react-query"

// ------------------
// Main Request Function
// ------------------

function postDeleteOrder(orderId?: string) {
    return ApiRequest.delete<unknown, Error>(endpoints.deleteOrder(orderId));
}

// ------------------
// React Query Hook
// ------------------

export const useDeleteMutation = () => {
    return useMutation({
        mutationFn: (orderId?: string) => postDeleteOrder(orderId),
    });
}