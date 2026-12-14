import { useAddresses, type AddressDto } from '@/api/customer';
import { useAppState } from '@/state/app-state';
import { useAppSelector } from '@/store/hooks';
import { selectIsAuthenticated } from '@/store/slices/auth-slice';

/**
 * The saved addresses and the one orders are delivered to: the one the customer chose, else the first.
 * The home header, the address book and checkout all read this, so choosing in one place updates the rest.
 */
export function useSelectedAddress() {
  const isAuthenticated = useAppSelector(selectIsAuthenticated);
  const { selectedAddressId, selectAddress } = useAppState();
  const { data: addresses, isLoading } = useAddresses({ enabled: isAuthenticated });
  const selected: AddressDto | undefined = addresses?.find((a) => a.id === selectedAddressId) ?? addresses?.[0];
  return { isAuthenticated, addresses, selected, select: selectAddress, isLoading };
}
