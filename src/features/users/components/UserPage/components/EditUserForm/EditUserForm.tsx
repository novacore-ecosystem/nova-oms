'use client';

import { Form, FormField } from '@/shared/forms';
import { CancelButton, SubmitButton } from '@/shared/ui';
import { useTranslations } from 'next-intl';
import { type UpdateUserFormValues } from '../../../../users.schema';
import { useEditUserForm } from './useEditUserForm';

export interface EditUserFormProps {
  userId: string;
  defaultValues: UpdateUserFormValues;
  onDone: () => void;
}

export function EditUserForm(props: EditUserFormProps) {
  const t = useTranslations('users');
  const tCommon = useTranslations('common.actions');
  const { form, handleSubmit, onDone } = useEditUserForm(props);

  return (
    <Form form={form} onSubmit={handleSubmit} className="space-y-4">
      <div className="grid grid-cols-3 gap-4">
        <FormField<UpdateUserFormValues> name="firstName" label={t('fields.firstName')} />
        <FormField<UpdateUserFormValues> name="middleName" label={t('fields.middleName')} />
        <FormField<UpdateUserFormValues> name="lastName" label={t('fields.lastName')} />
      </div>
      <FormField<UpdateUserFormValues> name="phoneNumber" label={t('fields.phoneNumber')} />
      <div className="flex justify-end gap-2 pt-2">
        <CancelButton type="button" onClick={onDone}>
          {tCommon('cancel')}
        </CancelButton>
        <SubmitButton>{tCommon('save')}</SubmitButton>
      </div>
    </Form>
  );
}
