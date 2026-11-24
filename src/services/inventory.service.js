
import api from "../api/axios.js";


export const getAllInventory = async (filters = {}) => {
  const response = await api.get("/inventory", {
    params: filters,
  });
  return response.data.data;
};


export const getFertilizerInventory = async () => {
  return getAllInventory({ category: "fertilizer" });
};


export const getLowStockInventory = async () => {
  const response = await api.get("/inventory/low-stock");
  return response.data.data;
};


export const createInventory = async (inventoryData) => {
  const response = await api.post("/inventory", inventoryData);
  return response.data.data;
};


export const getInventoryById = async (id) => {
  const response = await api.get(`/inventory/${id}`);
  return response.data.data;
};


export const updateInventory = async (id, inventoryData) => {
  const response = await api.patch(`/inventory/${id}`, inventoryData);
  return response.data.data;
};

export const deleteInventory = async (id) => {
  const response = await api.delete(`/inventory/${id}`);
  return response.data.data;
};
