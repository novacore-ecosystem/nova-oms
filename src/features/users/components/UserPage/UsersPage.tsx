'use client';

import { AppRole } from '@/services/user';
import { AuditTrailDialog, EntityHeader } from '@/shared/entity';
import { AppTabs, AppTabsContent, AppTabsList, AppTabsTrigger, CreateButton } from '@/shared/ui';
import { useTranslations } from 'next-intl';
import { UserFormDialog } from './components/UserFormDialog/UserFormDialog';
import UserTable from './components/UserTable/UserTable';
import { useUserPage } from './useUserPage';

export function UsersPage() {
  const t = useTranslations('users');
  const tCommon = useTranslations('common.actions');
  const {
    tab,
    switchAdmin,
    switchUser,
    formState,
    clearFormState,
    onOpenCreateModal,
    auditUserId,
    onAuditUserIdChanged,
    onAuditUserIdClear,
    handleEdit,
  } = useUserPage();

  return (
    <div className="space-y-4">
      <EntityHeader
        title={t('title')}
        actions={<CreateButton onClick={onOpenCreateModal}>{tCommon('create')}</CreateButton>}
      />

      <p className="text-muted-foreground text-sm">{t('rolesSnapshotNote')}</p>

      <AppTabs defaultValue={AppRole.Admin}>
        <AppTabsList>
          <AppTabsTrigger value={AppRole.Admin} onClick={switchAdmin}>
            {t('tabs.admin')}
          </AppTabsTrigger>
          <AppTabsTrigger value={AppRole.User} onClick={switchUser}>
            {t('tabs.user')}
          </AppTabsTrigger>
        </AppTabsList>
        <AppTabsContent value={AppRole.Admin}>
          <UserTable roleTab={tab} onEdit={handleEdit} onAudit={onAuditUserIdChanged} />
        </AppTabsContent>
        <AppTabsContent value={AppRole.User}>
          <UserTable roleTab={tab} onEdit={handleEdit} onAudit={onAuditUserIdChanged} />
        </AppTabsContent>
      </AppTabs>

      <UserFormDialog state={formState} onOpenChange={(open) => !open && clearFormState()} />
      {auditUserId ? (
        <AuditTrailDialog
          service="User"
          entityId={auditUserId}
          open={auditUserId !== null}
          onOpenChange={(open) => !open && onAuditUserIdClear()}
        />
      ) : null}
    </div>
  );
}
