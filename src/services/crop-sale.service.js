
import api from "../api/axios.js";


export const createCropSale = async (saleData) => {
  const response = await api.post("/crop-sales", saleData);
  return response.data.data;
};


export const getCropSales = async (cropId) => {
  const response = await api.get(`/crop-sales/${cropId}`);
  return response.data.data;
};
