
import api from "../api/axios.js";


export const getAllActivities = async (cropId) => {
  const response = await api.get(
    `/crops/${cropId}/activities`
  );

  return response.data.data;
};


export const getActivityById = async (cropId, activityId) => {
  const response = await api.get(
    `/crops/${cropId}/activities/${activityId}`
  );

  return response.data.data;
};


export const createActivity = async (cropId, activityData) => {
  const response = await api.post(
    `/crops/${cropId}/activities`,
    activityData
  );

  return response.data.data;
};

export const updateActivity = async (
  cropId,
  activityId,
  activityData
) => {
  const response = await api.patch(
    `/crops/${cropId}/activities/${activityId}`,
    activityData
  );

  return response.data.data;
};

export const deleteActivity = async (cropId, activityId) => {
  const response = await api.delete(
    `/crops/${cropId}/activities/${activityId}`
  );

  return response.data.data;
};

export const getActivityExpenseSummary = async (cropId) => {
  const response = await api.get(
    `/crops/${cropId}/activities/summary`
  );

  return response.data.data;
};
