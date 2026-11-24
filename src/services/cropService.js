import api from "../api/axios.js";

export const recommendCrop = async (payload) => {
  const response = await api.post(
    "/crop-recommendations/predict",
    payload
  );

  return response.data.data;
};
