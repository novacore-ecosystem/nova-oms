'use client';

import { useDebounce } from '@/components/hooks';
import { useUsersSearchQuery } from '@/features/users/api/users.queries';
import { AppRole } from '@/services/user';
import { useLocale } from 'next-intl';
import { useCallback, useEffect, useState } from 'react';

const PAGE_SIZE = 20;

export type useUserTableProps = {
  role: AppRole;
};

type PhoneModeType = 'prefix' | 'suffix';

export const useUserTable = ({ role }: useUserTableProps) => {
  // Locale
  const locale = useLocale();

  // Fillter states
  const [search, setSearch] = useState('');
  const [phone, setPhone] = useState('');
  const [phoneMode, setPhoneMode] = useState<PhoneModeType>('prefix');

  // Pagination, loading state, search result
  const [page, setPage] = useState<number>(1);
  const debouncedPhoneTerm = useDebounce(phone);

  const { data, isLoading, refetch } = useUsersSearchQuery({
    roleTab: role,
    search,
    phone: debouncedPhoneTerm,
    phoneMode,
    page,
    pageSize: PAGE_SIZE,
  });

  useEffect(() => {
    refetch();
  }, [locale]);

  const onPhoneChanged = useCallback((phoneNum: string) => {
    setPhone(phoneNum);
    setPage(1);
  }, []);

  const onPhoneModeChanged = useCallback((mode: PhoneModeType) => {
    setPhoneMode(mode);
    setPage(1);
  }, []);

  const onSearchChanged = useCallback((keyword: string) => {
    setSearch(keyword);
    setPage(1);
  }, []);

  const onClearFilters = useCallback(() => {
    setPhone('');
    setPhoneMode('prefix');
    setPage(1);
  }, []);

  return {
    locale,
    search,
    onSearchChanged,
    phoneMode,
    onPhoneModeChanged,
    phone,
    onPhoneChanged,
    onClearFilters,
    page,
    onPageChanged: (pageIndex: number) => setPage(pageIndex),
    isLoading,
    data,
  };
};
