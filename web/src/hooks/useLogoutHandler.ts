import { useAuthStore } from "@/components/pages/auth/authStore";
import { useLogoutQuery } from "@/queries";

export const useLogoutHandler = () => {
  const clearToken = useAuthStore((state) => state.clearToken);
  const { refetch: logout } = useLogoutQuery();

  // Return a function that can be called to log out
  const handleLogout = async () => {
    try {
      await logout();
      clearToken();
      location.reload();
    } catch (error) {
      console.warn("Logout failed:", error);
    }
  };

  return handleLogout;
};