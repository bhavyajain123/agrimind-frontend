
import api from "../api/axios.js";


export const stockIn = async (inventoryId, data) => {
  const response = await api.post(
    `/inventory-transactions/${inventoryId}/stock-in`,
    data
  );
  return response.data.data;
};


export const stockOut = async (inventoryId, data) => {
  const response = await api.post(
    `/inventory-transactions/${inventoryId}/stock-out`,
    data
  );
  return response.data.data;
};


export const adjustStock = async (inventoryId, data) => {
  const response = await api.post(
    `/inventory-transactions/${inventoryId}/adjust`,
    data
  );
  return response.data.data;
};

export const getInventoryTransactions = async (inventoryId) => {
  const response = await api.get(
    `/inventory-transactions/${inventoryId}/history`
  );
  return response.data.data;
};
