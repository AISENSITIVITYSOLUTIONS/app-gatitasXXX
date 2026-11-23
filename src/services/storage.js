import { getStorage, ref, uploadBytes, getDownloadURL, deleteObject } from 'firebase/storage';

import { authEnabled } from './auth.js';

const storage = authEnabled ? getStorage() : null;

export const uploadImage = async (userId, imageType, file) => {
  try {
    // Estructura: users/{userId}/images/{startframe|endframe}/{timestamp}
    const timestamp = Date.now();
    const storageRef = ref(storage, `users/${userId}/images/${imageType}/${timestamp}_${file.name}`);

    const snapshot = await uploadBytes(storageRef, file);
    const downloadURL = await getDownloadURL(snapshot.ref);

    return { success: true, url: downloadURL, path: snapshot.ref.fullPath };
  } catch (error) {
    return { success: false, error: error.message };
  }
};

export const deleteImage = async (imagePath) => {
  try {
    const storageRef = ref(storage, imagePath);
    await deleteObject(storageRef);
    return { success: true };
  } catch (error) {
    return { success: false, error: error.message };
  }
};

export const getUserImages = async (userId) => {
  try {
    // Esta función puede usarse después para listar imágenes del usuario
    // Por ahora es un placeholder para Phase 6
    return { success: true, images: [] };
  } catch (error) {
    return { success: false, error: error.message };
  }
};
