
import api from "../api/axios.js";


export const createPurchasePayment = async (purchaseId, data) => {
  const response = await api.post(
    `/purchase-payments/${purchaseId}`,
    data
  );

  return response.data.data;
};


export const getPurchasePayments = async (purchaseId) => {
  const response = await api.get(
    `/purchase-payments/${purchaseId}`
  );

  return response.data.data;
};
