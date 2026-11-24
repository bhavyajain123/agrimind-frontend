import api from "./apiClient";
export const askAssistant = async (message, language = "hi") => (await api.post("/chatbot/message", { message, language })).data;
