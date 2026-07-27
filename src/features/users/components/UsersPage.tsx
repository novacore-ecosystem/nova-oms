'use client';

import type { SearchUsersItemResponse } from '@/services/user';
import { AppRole, UserStatus } from '@/services/user';
import {
  AuditTrailDialog,
  EntityHeader,
  EntityStatusBadge,
  EntityToolbar,
  FilterPanel,
} from '@/shared/entity';
import {
  AppBadge,
  AppDataTable,
  AppInput,
  AppSelect,
  AppTabs,
  AppTabsContent,
  AppTabsList,
  AppTabsTrigger,
  AppTooltip,
  CreateButton,
  DeleteButton,
  IconButton,
} from '@/shared/ui';
import type { ColumnDef } from '@tanstack/react-table';
import { Pencil, ShieldAlert } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { useState } from 'react';
import { useUsersSearchQuery } from '../api/users.queries';
import { UserFormDialog, type UserFormDialogState } from './UserFormDialog';

const PAGE_SIZE = 20;

const USER_STATUS_LABELS: Record<string, string> = {
  [UserStatus.Active]: 'Active',
  [UserStatus.Inactive]: 'Inactive',
  [UserStatus.Suspended]: 'Suspended',
};

interface UserRoleTableProps {
  roleTab: AppRole;
  onEdit: (user: SearchUsersItemResponse) => void;
  onAudit: (userId: string) => void;
}

function UserRoleTable({ roleTab, onEdit, onAudit }: UserRoleTableProps) {
  const t = useTranslations('users');
  const [search, setSearch] = useState('');
  const [phone, setPhone] = useState('');
  const [phoneMode, setPhoneMode] = useState<'prefix' | 'suffix'>('prefix');
  const [page, setPage] = useState(1);

  const { data, isLoading } = useUsersSearchQuery({
    roleTab,
    search,
    phone,
    phoneMode,
    page,
    pageSize: PAGE_SIZE,
  });

  const phoneModeOptions = [
    { value: 'prefix', label: t('filters.phoneModePrefix') },
    { value: 'suffix', label: t('filters.phoneModeSuffix') },
  ];

  const columns: ColumnDef<SearchUsersItemResponse>[] = [
    {
      id: 'name',
      header: t('table.name'),
      cell: ({ row }) =>
        `${row.original.firstName ?? ''} ${row.original.lastName ?? ''}`.trim() || '—',
    },
    { accessorKey: 'email', header: t('table.email') },
    { accessorKey: 'userName', header: t('table.username') },
    {
      id: 'roles',
      header: t('table.roles'),
      cell: ({ row }) =>
        row.original.roles && row.original.roles.length > 0 ? (
          <div className="flex flex-wrap gap-1">
            {row.original.roles.map((role) => (
              <AppBadge key={role} variant="secondary">
                {role}
              </AppBadge>
            ))}
          </div>
        ) : (
          '—'
        ),
    },
    {
      id: 'status',
      header: t('table.status'),
      cell: ({ row }) => (
        <EntityStatusBadge status={row.original.status} labels={USER_STATUS_LABELS} />
      ),
    },
  ];

  return (
    <div className="space-y-4">
      <EntityToolbar
        onSearchChange={(value) => {
          setSearch(value);
          setPage(1);
        }}
        searchPlaceholder={t('searchPlaceholder')}
        filters={
          <FilterPanel
            active={Boolean(phone)}
            onClear={() => {
              setPhone('');
              setPhoneMode('prefix');
              setPage(1);
            }}
          >
            <div className="space-y-3">
              <div className="space-y-1.5">
                <label className="text-sm font-medium">{t('filters.phone')}</label>
                <AppInput
                  value={phone}
                  onChange={(e) => {
                    setPhone(e.target.value);
                    setPage(1);
                  }}
                  placeholder={t('filters.phonePlaceholder')}
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-sm font-medium">{t('filters.phoneMode')}</label>
                <AppSelect
                  options={phoneModeOptions}
                  value={phoneMode}
                  onValueChange={(v) => {
                    setPhoneMode(v as 'prefix' | 'suffix');
                    setPage(1);
                  }}
                />
              </div>
            </div>
          </FilterPanel>
        }
      />

      <AppDataTable<SearchUsersItemResponse>
        columns={columns}
        data={data?.items ?? []}
        page={page}
        pageCount={data?.totalPages ?? 1}
        onPageChange={setPage}
        isLoading={isLoading}
        rowActions={(user) => (
          <div className="flex items-center justify-end gap-1">
            <IconButton aria-label={t('actions.edit')} onClick={() => onEdit(user)}>
              <Pencil />
            </IconButton>
            <IconButton aria-label={t('actions.auditTrail')} onClick={() => onAudit(user.id)}>
              <ShieldAlert />
            </IconButton>
            <AppTooltip content={t('deleteNotAvailable')}>
              <span>
                <DeleteButton disabled size="icon" aria-label={t('actions.delete')} />
              </span>
            </AppTooltip>
          </div>
        )}
      />
    </div>
  );
}

export function UsersPage() {
  const t = useTranslations('users');
  const tCommon = useTranslations('common.actions');
  const [tabRole, setTabRole] = useState<AppRole>(AppRole.Admin);
  const [formState, setFormState] = useState<UserFormDialogState | null>(null);
  const [auditUserId, setAuditUserId] = useState<string | null>(null);

  function handleEdit(user: SearchUsersItemResponse) {
    setFormState({
      mode: 'edit',
      userId: user.id,
      defaultValues: {
        firstName: user.firstName ?? '',
        lastName: user.lastName ?? '',
        phoneNumber: user.phoneNumber ?? '',
      },
    });
  }

  return (
    <div className="space-y-4">
      <EntityHeader
        title={t('title')}
        actions={
          <CreateButton onClick={() => setFormState({ mode: 'create', role: tabRole })}>
            {tCommon('create')}
          </CreateButton>
        }
      />

      <p className="text-muted-foreground text-sm">{t('rolesSnapshotNote')}</p>

      <AppTabs defaultValue={AppRole.Admin}>
        <AppTabsList>
          <AppTabsTrigger value={AppRole.Admin} onClick={() => setTabRole(AppRole.Admin)}>
            {t('tabs.admin')}
          </AppTabsTrigger>
          <AppTabsTrigger value={AppRole.User} onClick={() => setTabRole(AppRole.User)}>
            {t('tabs.user')}
          </AppTabsTrigger>
        </AppTabsList>
        <AppTabsContent value={AppRole.Admin}>
          <UserRoleTable roleTab={AppRole.Admin} onEdit={handleEdit} onAudit={setAuditUserId} />
        </AppTabsContent>
        <AppTabsContent value={AppRole.User}>
          <UserRoleTable roleTab={AppRole.User} onEdit={handleEdit} onAudit={setAuditUserId} />
        </AppTabsContent>
      </AppTabs>

      <UserFormDialog state={formState} onOpenChange={(open) => !open && setFormState(null)} />
      {auditUserId ? (
        <AuditTrailDialog
          service="User"
          entityId={auditUserId}
          open={auditUserId !== null}
          onOpenChange={(open) => !open && setAuditUserId(null)}
        />
      ) : null}
    </div>
  );
}
