import api from "../api/axios.js";

export const recommendCrop = async (payload) => {
  const response = await api.post(
    "/crop-recommendations/predict",
    payload,
    { timeout: 120000 }
  );

  return response.data.data;
};
