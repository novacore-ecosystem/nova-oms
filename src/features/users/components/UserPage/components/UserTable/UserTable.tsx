import { AppRole, UserStatus, type SearchUsersItemResponse } from '@/services/user';
import { EntityStatusBadge, EntityToolbar, FilterPanel } from '@/shared/entity';
import {
  AppBadge,
  AppDataTable,
  AppInput,
  AppSelect,
  AppTooltip,
  DeleteButton,
  IconButton,
} from '@/shared/ui';
import type { ColumnDef } from '@tanstack/react-table';
import { Pencil, ShieldAlert } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { useMemo } from 'react';
import { useUserTable } from './useUserTable';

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

export default function UserTable({ roleTab, onEdit, onAudit }: UserRoleTableProps) {
  const t = useTranslations('users');
  const {
    locale,
    onSearchChanged,
    phoneMode,
    onPhoneModeChanged,
    phone,
    onPhoneChanged,
    onClearFilters,
    page,
    onPageChanged,
    isLoading,
    data,
  } = useUserTable({ role: roleTab });

  const phoneModeOptions = [
    { value: 'prefix', label: t('filters.phoneModePrefix') },
    { value: 'suffix', label: t('filters.phoneModeSuffix') },
  ];

  const columns: ColumnDef<SearchUsersItemResponse>[] = useMemo(
    () => [
      {
        id: 'name',
        header: t('table.name'),
        cell: ({ row }) => row.original.displayName || '—',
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
    ],
    [locale, t],
  );

  return (
    <div className="space-y-4">
      <EntityToolbar
        onSearchChange={(value) => {
          onSearchChanged(value);
        }}
        searchPlaceholder={t('searchPlaceholder')}
        filters={
          <FilterPanel active={Boolean(phone)} onClear={onClearFilters}>
            <div className="space-y-3">
              <div className="space-y-1.5">
                <label className="text-sm font-medium">{t('filters.phone')}</label>
                <AppInput
                  value={phone}
                  onChange={(e) => {
                    onPhoneChanged(e.target.value);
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
                    onPhoneModeChanged(v as 'prefix' | 'suffix');
                  }}
                />
              </div>
            </div>
          </FilterPanel>
        }
      />

      <AppDataTable<SearchUsersItemResponse>
        columns={columns}
        data={data?.items || []}
        page={page}
        pageCount={data?.totalPages ?? 1}
        onPageChange={onPageChanged}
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
