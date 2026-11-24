
import api from "../api/axios.js";


export const getAllCrops = async (farmId) => {
  const response = await api.get(`/farms/${farmId}/crops`);
  return response.data.data;
};

export const getCropById = async (farmId, cropId) => {
  const response = await api.get(
    `/farms/${farmId}/crops/${cropId}`
  );
  return response.data.data;
};


export const createCrop = async (farmId, cropData) => {
  const response = await api.post(
    `/farms/${farmId}/crops`,
    cropData
  );
  return response.data.data;
};


export const updateCrop = async (farmId, cropId, cropData) => {
  const response = await api.patch(
    `/farms/${farmId}/crops/${cropId}`,
    cropData
  );
  return response.data.data;
};


export const deleteCrop = async (farmId, cropId) => {
  const response = await api.delete(
    `/farms/${farmId}/crops/${cropId}`
  );
  return response.data.data;
};
