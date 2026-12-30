import api from "../api/axios";

export const askAssistant = async (message, history = []) => {
  const response = await api.post(
    "/chatbot/message",
    { message, history },
    { timeout: 90000 }
  );
  return response.data.data.reply;
};
