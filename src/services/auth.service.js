
import api from "../api/axios";
import { auth } from "../config/firebase";

import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  sendEmailVerification,
  updateProfile,
  signOut,
} from "firebase/auth";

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
    if (error.code !== "auth/user-not-found") {
      throw error;
    }

    // First Firebase login for an existing AgriMind account.
    credential = await createUserWithEmailAndPassword(
      auth,
      normalizedEmail,
      password
    );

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

  try {
    const response = await api.post(
      "/auth/sync",
      { existingPassword: credentials.existingPassword || password },
      {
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
  const response = await api.get("/auth/profile");
  return response.data;
};

export const updateUserProfile = async (profileData) => {
  const response = await api.patch("/auth/profile", profileData);
  return response.data;
};

export const logoutUser = async () => {
  await signOut(auth);
};
