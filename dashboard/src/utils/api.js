// API Configuration
export const API_BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:5000";

export const API_ENDPOINTS = {
  // User endpoints
  LOGIN: `${API_BASE_URL}/api/v1/user/login`,
  GET_USER: `${API_BASE_URL}/api/v1/user/me`,
  LOGOUT: `${API_BASE_URL}/api/v1/user/logout`,
  UPDATE_PASSWORD: `${API_BASE_URL}/api/v1/user/password/update`,
  UPDATE_PROFILE: `${API_BASE_URL}/api/v1/user/me/profile/update`,
  FORGOT_PASSWORD: `${API_BASE_URL}/api/v1/user/password/forgot`,
  RESET_PASSWORD: `${API_BASE_URL}/api/v1/user/password/reset`,
  
  // Skill endpoints
  GET_ALL_SKILLS: `${API_BASE_URL}/api/v1/skill/getall`,
  ADD_SKILL: `${API_BASE_URL}/api/v1/skill/add`,
  UPDATE_SKILL: `${API_BASE_URL}/api/v1/skill/update`,
  DELETE_SKILL: `${API_BASE_URL}/api/v1/skill/delete`,
  
  // Project endpoints
  GET_ALL_PROJECTS: `${API_BASE_URL}/api/v1/project/getall`,
  ADD_PROJECT: `${API_BASE_URL}/api/v1/project/add`,
  UPDATE_PROJECT: `${API_BASE_URL}/api/v1/project/update`,
  DELETE_PROJECT: `${API_BASE_URL}/api/v1/project/delete`,
  
  // Timeline endpoints
  GET_ALL_TIMELINE: `${API_BASE_URL}/api/v1/timeline/getall`,
  ADD_TIMELINE: `${API_BASE_URL}/api/v1/timeline/add`,
  DELETE_TIMELINE: `${API_BASE_URL}/api/v1/timeline/delete`,
  
  // Software Application endpoints
  GET_ALL_SOFTWARE: `${API_BASE_URL}/api/v1/softwareapplication/getall`,
  ADD_SOFTWARE: `${API_BASE_URL}/api/v1/softwareapplication/add`,
  DELETE_SOFTWARE: `${API_BASE_URL}/api/v1/softwareapplication/delete`,
  
  // Message endpoints
  GET_ALL_MESSAGES: `${API_BASE_URL}/api/v1/message/getall`,
  DELETE_MESSAGE: `${API_BASE_URL}/api/v1/message/delete`,
};
