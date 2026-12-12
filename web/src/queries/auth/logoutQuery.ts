import { ApiRequest, endpoints } from "@/utils";
import { useQuery } from "@tanstack/react-query";

function getLogout() {
    return ApiRequest.get<object, Error>(endpoints.logout)
}

export const useLogoutQuery = () => { return useQuery({ queryKey: ["logout"], queryFn: getLogout, enabled: false }) }