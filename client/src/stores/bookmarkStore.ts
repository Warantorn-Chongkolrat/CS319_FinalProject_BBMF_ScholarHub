import { create } from 'zustand'
import { persist } from 'zustand/middleware'

// Client State: เก็บเฉพาะ "id" ของทุนที่ bookmark (ข้อมูลทุนจริงดึงผ่าน TanStack Query)
interface BookmarkState {
  ids: number[]
  toggle: (id: number) => void
  remove: (id: number) => void
  keepOnly: (validIds: number[]) => void
  clear: () => void
}

export const useBookmarkStore = create<BookmarkState>()(
  persist(
    (set) => ({
      ids: [],
      toggle: (id) =>
        set((state) => ({
          ids: state.ids.includes(id) ? state.ids.filter((item) => item !== id) : [id, ...state.ids],
        })),
      remove: (id) => set((state) => ({ ids: state.ids.filter((item) => item !== id) })),
      // ตัด id ของทุนที่ถูกลบไปแล้วออก
      keepOnly: (validIds) => set((state) => ({ ids: state.ids.filter((item) => validIds.includes(item)) })),
      clear: () => set({ ids: [] }),
    }),
    { name: 'scholarhub-bookmarks' },
  ),
)
