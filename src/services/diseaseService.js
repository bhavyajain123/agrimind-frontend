import api from "../api/axios.js";
export const detectDisease = async (file) => {
  const form = new FormData();
  form.append("file", file);

  const response = await api.post(
    "/disease-detection/predict",
    form,
    {
      headers: {
        "Content-Type": undefined,
      },
      timeout: 120000,
    }
  );

  return response.data.data;
};

export const getDiseaseHistory = async () => {
  const response = await api.get("/disease-detection/history");
  return response.data.data;
};

export const getDiseaseById = async (detectionId) => {
  const response = await api.get(
    `/disease-detection/history/${detectionId}`
  );
  return response.data.data;
};

export const getDiseaseAdvisory = async (detectionId) => {
  const response = await api.get(
    `/disease-detection/${detectionId}/advisory`
  );
  return response.data.data;
};
