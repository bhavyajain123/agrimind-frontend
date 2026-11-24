
import api from "../api/axios.js";


export const getAllSuppliers = async (filters = {}) => {
  const response = await api.get("/suppliers", {
    params: filters,
  });

  return response.data.data;
};

export const getSupplierById = async (supplierId) => {
  const response = await api.get(`/suppliers/${supplierId}`);

  return response.data.data;
};


export const createSupplier = async (supplierData) => {
  const response = await api.post("/suppliers", supplierData);

  return response.data.data;
};


export const updateSupplier = async (supplierId, supplierData) => {
  const response = await api.patch(
    `/suppliers/${supplierId}`,
    supplierData
  );

  return response.data.data;
};


export const deleteSupplier = async (supplierId) => {
  const response = await api.delete(`/suppliers/${supplierId}`);

  return response.data.data;
};
