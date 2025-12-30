import { functions } from './firebase';
import { httpsCallable } from 'firebase/functions';

// Helper function to call Cloud Functions
const callFunction = async (functionName, data = {}) => {
  try {
    const callable = httpsCallable(functions, functionName);
    const result = await callable(data);
    return result.data;
  } catch (error) {
    console.error(`Error calling ${functionName}:`, error);
    throw error;
  }
};

// Office APIs
export const createOffice = (officeData) => callFunction('createOffice', officeData);
export const getOffices = (filters = {}) => callFunction('getOffices', filters);

// User APIs
export const registerUser = (userData) => callFunction('registerUser', userData);
export const getUserProfile = () => callFunction('getUserProfile');

// Application APIs
export const submitApplication = (applicationData) => callFunction('submitApplication', applicationData);
export const getApplications = (filters = {}) => callFunction('getApplications', filters);
export const approveByCentral = (approvalData) => callFunction('approveByCentral', approvalData);
export const approveByIssuer = (approvalData) => callFunction('approveByIssuer', approvalData);

// Statistics API
export const getStatistics = () => callFunction('getStatistics');
