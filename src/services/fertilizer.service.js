
import api from "../api/axios.js";

export const createFertilizerRecommendation = async (
  recommendationData
) => {
  const response = await api.post(
    "/fertilizer-recommendations",
    recommendationData
  );

  return response.data.data;
};

export const getFertilizerRecommendationHistory = async () => {
  const response = await api.get("/fertilizer-recommendations");

  return response.data.data;
};

export const getFertilizerRecommendationById = async (
  recommendationId
) => {
  const response = await api.get(
    `/fertilizer-recommendations/${recommendationId}`
  );

  return response.data.data;
};

export const deleteFertilizerRecommendation = async (
  recommendationId
) => {
  const response = await api.delete(
    `/fertilizer-recommendations/${recommendationId}`
  );

  return response.data.data;
};
