import { request } from '../../lib/api'
import type { FilterOptions, Scholarship, ScholarshipFilters, ScholarshipInput } from '../../types'

// แปลง filters เป็น query string (ข้ามค่าที่ว่าง)
function toQueryString(filters: Partial<ScholarshipFilters>): string {
  const params = new URLSearchParams()
  for (const [key, value] of Object.entries(filters)) {
    if (value) params.set(key, value)
  }
  const query = params.toString()
  return query ? `?${query}` : ''
}

export const fetchScholarships = (filters: Partial<ScholarshipFilters>): Promise<Scholarship[]> =>
  request<Scholarship[]>(`/scholarships${toQueryString(filters)}`)

export const fetchScholarshipsByIds = (ids: number[]): Promise<Scholarship[]> =>
  request<Scholarship[]>(`/scholarships?ids=${ids.join(',')}`)

export const fetchScholarship = (id: number): Promise<Scholarship> => request<Scholarship>(`/scholarships/${id}`)

export const fetchFilterOptions = (): Promise<FilterOptions> => request<FilterOptions>('/scholarships/filters')

export const fetchMyScholarships = (): Promise<Scholarship[]> => request<Scholarship[]>('/scholarships/mine')

export const createScholarship = (input: ScholarshipInput): Promise<Scholarship> =>
  request<Scholarship>('/scholarships', 'POST', input)

export const updateScholarship = (id: number, input: ScholarshipInput): Promise<Scholarship> =>
  request<Scholarship>(`/scholarships/${id}`, 'PUT', input)

export const deleteScholarship = (id: number): Promise<{ id: number }> =>
  request<{ id: number }>(`/scholarships/${id}`, 'DELETE')
