import { create } from 'zustand'
import type { ScholarshipFilters } from '../types'

// Client UI State: ตัวกรองในหน้า Scholarships (ใช้ร่วมกับหน้า Home ตอนกดค้นหา/เลือกหมวด)
export const DEFAULT_FILTERS: ScholarshipFilters = {
  search: '',
  country: '',
  field: '',
  level: '',
  fundingType: '',
  status: 'all',
  sort: 'newest',
}

interface FilterState {
  filters: ScholarshipFilters
  setFilter: <K extends keyof ScholarshipFilters>(key: K, value: ScholarshipFilters[K]) => void
  setFilters: (filters: Partial<ScholarshipFilters>) => void
  resetFilters: () => void
}

export const useFilterStore = create<FilterState>((set) => ({
  filters: DEFAULT_FILTERS,
  setFilter: (key, value) => set((state) => ({ filters: { ...state.filters, [key]: value } })),
  setFilters: (filters) => set({ filters: { ...DEFAULT_FILTERS, ...filters } }),
  resetFilters: () => set({ filters: DEFAULT_FILTERS }),
}))
