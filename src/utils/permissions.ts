import { Platform } from 'react-native';
import {
  check,
  request,
  PERMISSIONS,
  RESULTS,
  openSettings,
} from 'react-native-permissions';

export const requestStoragePermission = async () => {
  if (Platform.OS === 'android') {
    const permission =
      Platform.Version >= 30
        ? PERMISSIONS.ANDROID.MANAGE_EXTERNAL_STORAGE
        : PERMISSIONS.ANDROID.READ_EXTERNAL_STORAGE;

    const result = await request(permission);
    return result === RESULTS.GRANTED;
  }
  return false;
};