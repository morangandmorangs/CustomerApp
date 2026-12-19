import { Link } from 'expo-router';
import { useState } from 'react';

import { ScreenScroll } from '@/components/catalog/screen-scroll';
import { AppText } from '@/components/ui/app-text';
import { PrimaryButton } from '@/components/ui/primary-button';
import { TextField } from '@/components/ui/text-field';
import { useUpdateProfile } from '@/api/customer';
import { errorMessage } from '@/api/errors';
import { lengthError, nameError, tidy } from '@/lib/validation';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { selectCurrentCustomer, updateCustomer } from '@/store/slices/auth-slice';

export default function EditProfileScreen() {
  const dispatch = useAppDispatch();
  const customer = useAppSelector(selectCurrentCustomer);
  const update = useUpdateProfile();
  const [name, setName] = useState(customer?.name ?? '');
  const [area, setArea] = useState(customer?.area ?? '');
  const [message, setMessage] = useState<{ text: string; ok: boolean } | null>(null);

  if (!customer) {
    return (
      <ScreenScroll>
        <AppText variant="hero" accessibilityRole="header">
          Edit profile
        </AppText>
        <Link href="/sign-in?redirect=/profile/edit" asChild>
          <AppText variant="link" color="brand" accessibilityRole="link">
            Sign in to edit your profile.
          </AppText>
        </Link>
      </ScreenScroll>
    );
  }

  async function save() {
    setMessage(null);
    try {
      const saved = await update.mutateAsync({ name: tidy(name), area: tidy(area) });
      dispatch(updateCustomer({ name: saved.name, area: saved.area }));
      setMessage({ text: 'Saved.', ok: true });
    } catch (e) {
      setMessage({ text: errorMessage(e, 'Could not save your profile.'), ok: false });
    }
  }

  return (
    <ScreenScroll>
      <AppText variant="hero" accessibilityRole="header">
        Edit profile
      </AppText>
      <AppText variant="body" color="textMuted">
        {customer.phoneNumber}
      </AppText>

      <TextField label="Name" value={name} onChangeText={setName} autoCapitalize="words" autoComplete="name" maxLength={80} error={nameError(name)} />
      <TextField label="Delivery area" value={area} onChangeText={setArea} autoCapitalize="words" maxLength={60} error={lengthError(area, 2, 60, 'The area')} />
      {message ? (
        <AppText variant="caption" color={message.ok ? 'brand' : 'badge'} accessibilityRole="alert">
          {message.text}
        </AppText>
      ) : null}
      <PrimaryButton label="Save" onPress={save} loading={update.isPending} disabled={name.trim() === '' || nameError(name) !== null || lengthError(area, 2, 60, 'The area') !== null} />
    </ScreenScroll>
  );
}
