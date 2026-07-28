import { useCreateUserMutation } from '@/features/users/api/users.queries';
import { CreateUserFormValues, createUserSchema } from '@/features/users/users.schema';
import { useAppForm } from '@/shared/forms';
import { useTranslations } from 'next-intl';
import { useCallback } from 'react';
import { toast } from 'sonner';
import { CreateUserFormProps } from './CreateUserForm';

export const useCreateUserForm = ({ tabRole, onDone }: CreateUserFormProps) => {
  const t = useTranslations('users');
  const createMutation = useCreateUserMutation();

  const form = useAppForm<CreateUserFormValues>({
    schema: createUserSchema,
    defaultValues: {
      email: '',
      userName: '',
      phoneNumber: '',
      firstName: '',
      middleName: '',
      lastName: '',
      tempPassword: '',
      roles: [tabRole],
    },
  });

  const handleSubmit = useCallback(
    async (values: CreateUserFormValues) => {
      try {
        await createMutation.mutateAsync(values);
        toast.success(t('toast.createSuccess'));
        onDone();
      } catch {
        toast.error(t('toast.createError'));
      }
    },
    [tabRole, form, onDone, createMutation, t],
  );

  return { form, handleSubmit, onDone };
};
