import { AppRole, SearchUsersItemResponse } from '@/services/user';
import { useCallback, useState } from 'react';
import { UserFormDialogState } from './components/UserFormDialog/UserFormDialog';

export const useUserPage = () => {
  const [tab, setTab] = useState<AppRole>(AppRole.Admin);
  const [formState, setFormState] = useState<UserFormDialogState | null>(null);
  const [auditUserId, setAuditUserId] = useState<string | null>(null);

  const onOpenCreateModal = useCallback(() => {
    setFormState({ mode: 'create', role: tab });
  }, [tab]);

  const handleEdit = useCallback((user: SearchUsersItemResponse) => {
    setFormState({
      mode: 'edit',
      userId: user.id,
      defaultValues: {
        firstName: user.firstName ?? '',
        middleName: user.middleName ?? '',
        lastName: user.lastName ?? '',
        phoneNumber: user.phoneNumber ?? '',
      },
    });
  }, []);

  return {
    tab,
    switchAdmin: () => setTab(AppRole.Admin),
    switchUser: () => setTab(AppRole.User),
    formState,
    onOpenCreateModal,
    clearFormState: () => setFormState(null),
    auditUserId,
    onAuditUserIdChanged: (id: string) => setAuditUserId(id),
    onAuditUserIdClear: () => setAuditUserId(null),
    handleEdit,
  };
};
