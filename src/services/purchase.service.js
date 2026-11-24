
import api from "../api/axios.js";


export const getAllPurchases = async () => {
  const response = await api.get("/purchases");
  return response.data.data;
};

export const getPurchaseById = async (purchaseId) => {
  const response = await api.get(`/purchases/${purchaseId}`);
  return response.data.data;
};

export const createPurchase = async (data) => {
  const response = await api.post("/purchases", data);
  return response.data.data;
};


export const deletePurchase = async (purchaseId) => {
  const response = await api.delete(`/purchases/${purchaseId}`);
  return response.data.data;
};


export const getPurchasePaymentSummary = async () => {
  const response = await api.get("/purchases/payment-summary");
  return response.data.data;
};


export const getSupplierFinancialSummary = async () => {
  const response = await api.get("/purchases/supplier-financial-summary");
  return response.data.data;
};


export const getMonthlyPurchaseAnalytics = async () => {
  const response = await api.get("/purchases/monthly-analytics");
  return response.data.data;
};


export const getPurchaseDateRangeReport = async (startDate, endDate) => {
  const response = await api.get("/purchases/date-range-report", {
    params: { startDate, endDate },
  });

  return response.data.data;
};


export const getSupplierPurchaseHistory = async (supplierId) => {
  const response = await api.get(
    `/purchases/supplier/${supplierId}/history`
  );

  return response.data.data;
};
