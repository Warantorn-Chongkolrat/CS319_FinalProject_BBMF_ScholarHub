import {
  keepPreviousData,
  useMutation,
  useQuery,
  useQueryClient,
  type UseMutationResult,
  type UseQueryResult,
} from '@tanstack/react-query'
import type { FilterOptions, Scholarship, ScholarshipFilters, ScholarshipInput } from '../../types'
import { useAuthStore } from '../../stores/authStore'
import { useBookmarkStore } from '../../stores/bookmarkStore'
import { useToastStore } from '../../stores/toastStore'
import { getErrorMessage } from '../../lib/api'
import {
  createScholarship,
  deleteScholarship,
  fetchFilterOptions,
  fetchMyScholarships,
  fetchScholarship,
  fetchScholarships,
  fetchScholarshipsByIds,
  updateScholarship,
} from './api'

// Query keys รวมไว้ที่เดียว: invalidate ['scholarships'] จะ refetch ทุก query ที่เกี่ยวกับทุน
export const scholarshipKeys = {
  all: ['scholarships'] as const,
  list: (filters: Partial<ScholarshipFilters>) => [...scholarshipKeys.all, 'list', filters] as const,
  byIds: (ids: number[]) => [...scholarshipKeys.all, 'byIds', ids] as const,
  detail: (id: number) => [...scholarshipKeys.all, 'detail', id] as const,
  mine: (userId: number | undefined) => [...scholarshipKeys.all, 'mine', userId] as const,
  filterOptions: () => [...scholarshipKeys.all, 'filterOptions'] as const,
}

// ---------- Queries (Read) ----------
export function useScholarships(
  filters: Partial<ScholarshipFilters>,
  options: { enabled?: boolean } = {},
): UseQueryResult<Scholarship[]> {
  return useQuery({
    queryKey: scholarshipKeys.list(filters),
    queryFn: () => fetchScholarships(filters),
    enabled: options.enabled ?? true,
    placeholderData: keepPreviousData, // เปลี่ยน filter แล้วไม่กระพริบเป็นหน้าว่าง
  })
}

export function useScholarshipsByIds(ids: number[]): UseQueryResult<Scholarship[]> {
  return useQuery({
    queryKey: scholarshipKeys.byIds(ids),
    queryFn: () => fetchScholarshipsByIds(ids),
    enabled: ids.length > 0,
  })
}

export function useScholarship(id: number): UseQueryResult<Scholarship> {
  return useQuery({
    queryKey: scholarshipKeys.detail(id),
    queryFn: () => fetchScholarship(id),
    enabled: Number.isInteger(id) && id > 0,
  })
}

export function useMyScholarships(): UseQueryResult<Scholarship[]> {
  const userId = useAuthStore((state) => state.user?.id)
  return useQuery({
    queryKey: scholarshipKeys.mine(userId),
    queryFn: fetchMyScholarships,
    enabled: userId !== undefined,
  })
}

export function useFilterOptions(): UseQueryResult<FilterOptions> {
  return useQuery({
    queryKey: scholarshipKeys.filterOptions(),
    queryFn: fetchFilterOptions,
    staleTime: 1000 * 60 * 10, // ตัวเลือกประเทศ/สาขาเปลี่ยนไม่บ่อย
  })
}

// ---------- Mutations (Create / Update / Delete) ----------
// หลังสำเร็จเรียก invalidateQueries ให้ทุกหน้าอัปเดตทันทีโดยไม่ต้องรีเฟรช (Zero-Refresh)
export function useCreateScholarship(): UseMutationResult<Scholarship, Error, ScholarshipInput> {
  const queryClient = useQueryClient()
  const showToast = useToastStore((state) => state.show)
  return useMutation({
    mutationFn: createScholarship,
    onSuccess: async (created) => {
      await queryClient.invalidateQueries({ queryKey: scholarshipKeys.all })
      showToast('success', `โพสต์ทุน "${created.title}" สำเร็จ`)
    },
    onError: (error) => showToast('error', getErrorMessage(error)),
  })
}

export function useUpdateScholarship(): UseMutationResult<Scholarship, Error, { id: number; input: ScholarshipInput }> {
  const queryClient = useQueryClient()
  const showToast = useToastStore((state) => state.show)
  return useMutation({
    mutationFn: ({ id, input }) => updateScholarship(id, input),
    onSuccess: async (updated) => {
      queryClient.setQueryData(scholarshipKeys.detail(updated.id), updated)
      await queryClient.invalidateQueries({ queryKey: scholarshipKeys.all })
      showToast('success', `บันทึกการแก้ไข "${updated.title}" แล้ว`)
    },
    onError: (error) => showToast('error', getErrorMessage(error)),
  })
}

export function useDeleteScholarship(): UseMutationResult<{ id: number }, Error, number> {
  const queryClient = useQueryClient()
  const showToast = useToastStore((state) => state.show)
  const removeBookmark = useBookmarkStore((state) => state.remove)
  return useMutation({
    mutationFn: deleteScholarship,
    onSuccess: async ({ id }) => {
      removeBookmark(id)
      // refetch ทุก query ของทุน ยกเว้นหน้ารายละเอียดของทุนที่เพิ่งลบ (ไม่งั้นจะได้ 404)
      const deletedDetailKey = JSON.stringify(scholarshipKeys.detail(id))
      await queryClient.invalidateQueries({
        queryKey: scholarshipKeys.all,
        predicate: (query) => JSON.stringify(query.queryKey) !== deletedDetailKey,
      })
      showToast('success', 'ลบโพสต์เรียบร้อยแล้ว')
    },
    onError: (error) => showToast('error', getErrorMessage(error)),
  })
}
