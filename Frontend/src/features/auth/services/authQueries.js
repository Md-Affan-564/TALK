import { useMutation } from "@tanstack/react-query";
import { loginUser, registerUser, logoutUser } from "./authApi";
export const useLoginMutation = () => {
  return useMutation({
    mutationFn: loginUser,
  });
};
export const useLogoutMutation = () => {
  return useMutation({
    mutationFn: async () => {
      const result = await loginUser();
      if (!result.ok) {
        throw new Error(result.data?.message || "cannot logout");
      }
      return result;
    },
  });
};

export const useRegisterMutation = () => {
  return useMutation({
    mutationFn: registerUser,
  });
};
