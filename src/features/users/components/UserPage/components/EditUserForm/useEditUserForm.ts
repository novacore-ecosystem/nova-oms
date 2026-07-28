import { useUpdateUserMutation } from '@/features/users/api/users.queries';
import { UpdateUserFormValues, updateUserSchema } from '@/features/users/users.schema';
import { buildAuditTrailQueryKey } from '@/shared/entity';
import { useAppForm } from '@/shared/forms';
import { useQueryClient } from '@tanstack/react-query';
import { useTranslations } from 'next-intl';
import { useCallback } from 'react';
import { toast } from 'sonner';
import { EditUserFormProps } from './EditUserForm';

export const useEditUserForm = ({ userId, defaultValues, onDone }: EditUserFormProps) => {
  const t = useTranslations('users');

  const queryClient = useQueryClient();

  const updateMutation = useUpdateUserMutation();
  const form = useAppForm<UpdateUserFormValues>({
    schema: updateUserSchema,
    defaultValues,
  });

  const handleSubmit = useCallback(
    async (values: UpdateUserFormValues) => {
      try {
        await updateMutation.mutateAsync({ userId, values });
        toast.success(t('toast.updateSuccess'));
        onDone();

        // Clear audit cache
        await queryClient.invalidateQueries({
          queryKey: buildAuditTrailQueryKey({ service: 'User', entityId: userId }),
        });
      } catch {
        toast.error(t('toast.updateError'));
      }
    },
    [userId, form, updateMutation, t, queryClient, onDone],
  );

  return {
    form,
    handleSubmit,
    onDone,
  };
};
