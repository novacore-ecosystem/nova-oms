'use client';

import { AppRole } from '@/services/user';
import { Form, FormField } from '@/shared/forms';
import { CancelButton, SubmitButton } from '@/shared/ui';
import { useTranslations } from 'next-intl';
import { type CreateUserFormValues } from '../../../../users.schema';
import { useCreateUserForm } from './useCreateUserForm';

export interface CreateUserFormProps {
  tabRole: AppRole;
  onDone: () => void;
}

export function CreateUserForm(props: CreateUserFormProps) {
  const t = useTranslations('users');
  const tCommon = useTranslations('common.actions');
  const { form, handleSubmit, onDone } = useCreateUserForm(props);

  return (
    <Form form={form} onSubmit={handleSubmit} className="space-y-4">
      <div className="grid grid-cols-3 gap-4">
        <FormField<CreateUserFormValues> name="firstName" label={t('fields.firstName')} />
        <FormField<CreateUserFormValues> name="middleName" label={t('fields.middleName')} />
        <FormField<CreateUserFormValues> name="lastName" label={t('fields.lastName')} />
      </div>
      <FormField<CreateUserFormValues> name="email" type="email" label={t('fields.email')} />
      <FormField<CreateUserFormValues> name="userName" label={t('fields.userName')} />
      <FormField<CreateUserFormValues> name="phoneNumber" label={t('fields.phoneNumber')} />
      <FormField<CreateUserFormValues>
        name="tempPassword"
        type="password"
        label={t('fields.tempPassword')}
      />
      <div className="flex justify-end gap-2 pt-2">
        <CancelButton type="button" onClick={onDone}>
          {tCommon('cancel')}
        </CancelButton>
        <SubmitButton>{tCommon('create')}</SubmitButton>
      </div>
    </Form>
  );
}
