
import api from "../api/axios";
import { auth } from "../config/firebase";

import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  sendEmailVerification,
  sendPasswordResetEmail,
  updateProfile,
  signOut,
} from "firebase/auth";

// Free hosting can take about a minute to wake up.
const AUTH_TIMEOUT = 90000;

const FIREBASE_MESSAGES = {
  "auth/invalid-credential":
    "Email or password is incorrect. Use \"Forgot password?\" or create an account.",
  "auth/wrong-password":
    "Email or password is incorrect. Use \"Forgot password?\" or create an account.",
  "auth/user-not-found": "No account found for this email. Please create one.",
  "auth/email-already-in-use":
    "This email already has an account. Sign in or reset your password.",
  "auth/invalid-email": "Please enter a valid email address.",
  "auth/weak-password": "Please choose a stronger password.",
  "auth/user-disabled": "This account has been disabled.",
  "auth/too-many-requests": "Too many attempts. Please try again later.",
  "auth/network-request-failed":
    "Network problem. Check your internet connection and try again.",
};

export const getAuthErrorMessage = (error, fallback) => {
  if (error?.response?.data?.message) return error.response.data.message;
  if (error?.code === "ECONNABORTED" || error?.code === "ERR_NETWORK") {
    return "Cannot reach the server. Please try again in a minute.";
  }
  return FIREBASE_MESSAGES[error?.code] || error?.message || fallback;
};

export const resetPassword = async (email) => {
  try {
    await sendPasswordResetEmail(auth, email.trim().toLowerCase());
  } catch (error) {
    // Do not reveal whether an account exists for this email.
    if (error.code !== "auth/user-not-found") throw error;
  }
};

// New farmer registration
export const registerUser = async (userData) => {
  const { name, email, password, phone } = userData;

  const credential = await createUserWithEmailAndPassword(
    auth,
    email.trim().toLowerCase(),
    password
  );

  try {
    await updateProfile(credential.user, {
      displayName: name.trim(),
    });

    await sendEmailVerification(credential.user);

    await signOut(auth);

    return { verificationRequired: true };
  } catch (error) {
    await signOut(auth);
    throw error;
  }
};



export const loginUser = async (credentials) => {
  const { email, password } = credentials;
  const normalizedEmail = email.trim().toLowerCase();

  let credential;

  try {
    credential = await signInWithEmailAndPassword(
      auth,
      normalizedEmail,
      password
    );
  } catch (error) {
    // Firebase reports a missing account and a wrong password with the same
    // code, so only start linking when the old AgriMind password was entered.
    const canLink =
      Boolean(credentials.existingPassword) &&
      ["auth/user-not-found", "auth/invalid-credential"].includes(error.code);

    if (!canLink) throw error;

    // First Firebase login for an existing AgriMind account.
    try {
      credential = await createUserWithEmailAndPassword(
        auth,
        normalizedEmail,
        password
      );
    } catch (createError) {
      // The Firebase account exists, so the password was simply wrong.
      throw createError.code === "auth/email-already-in-use"
        ? error
        : createError;
    }

    await sendEmailVerification(credential.user);
    await signOut(auth);

    throw new Error(
      "Firebase account created. Verify the email sent to your inbox, then sign in again."
    );
  }

  const firebaseUser = credential.user;

  if (!firebaseUser.emailVerified) {
    await sendEmailVerification(firebaseUser);
    await signOut(auth);

    throw new Error(
      "Please verify your email using the link sent to your inbox, then sign in again."
    );
  }

  const token = await firebaseUser.getIdToken(true);

  // The backend rejects values shorter than 8 characters, while Firebase's own
  // reset page allows shorter passwords, so leave those out.
  const existingPassword = credentials.existingPassword || password;
  const syncData = existingPassword.length >= 8 ? { existingPassword } : {};

  try {
    const response = await api.post(
      "/auth/sync",
      syncData,
      {
        timeout: AUTH_TIMEOUT,
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
    );

    return response.data;
  } catch (error) {
    await signOut(auth);
    throw error;
  }
};


export const getCurrentUser = async () => {
  const response = await api.get("/auth/profile", {
    timeout: AUTH_TIMEOUT,
  });
  return response.data;
};

export const updateUserProfile = async (profileData) => {
  const response = await api.patch("/auth/profile", profileData);
  return response.data;
};

export const logoutUser = async () => {
  await signOut(auth);
};
