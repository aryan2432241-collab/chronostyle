import { Address } from '../types';
import { localGetAddresses, localSaveAddress, localDeleteAddress } from './localStore';

export const getUserAddresses = async (userId: string): Promise<Address[]> => {
  if (!userId) return [];
  return localGetAddresses(userId);
};

export const saveUserAddress = async (userId: string, address: Omit<Address, 'id'>) => {
  if (!userId) return null;
  return localSaveAddress(userId, address);
};

export const deleteUserAddress = async (userId: string, addressId: string) => {
  if (!userId) return;
  localDeleteAddress(userId, addressId);
};
