import apiRequest from "../../../services/api";
export const loginUser = (inputs) => {
  return apiRequest("POST", inputs, "/api/auth/login");
};
export const registerUser = (inputs) => {
  return apiRequest("POST", inputs, "/api/auth/register");
};

export const logoutUser = () => {
  return apiRequest("POST", {}, "/api/auth/logout");
};
