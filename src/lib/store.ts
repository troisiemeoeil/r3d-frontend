import { create } from 'zustand'
import { persist } from 'zustand/middleware'

type UserState = {
    firstName: string
    lastName: string
    userId: string
    containerId: string
    has_container: boolean
}

type FileState = {
    filename: string[]
    setFilename: (name: string) => void
    setFilenames: (names: string[]) => void
}

type ContainerData = {
    containerId: string
    containerName: string
    containerStatus: string
    containerData: {}
    setContainerId: (id: string) => void
    setContainerName: (name: string) => void
    setContainerState: (status: string) => void
    setContainerData: (data: {}) => void
}

type useRefresh = {
    refreshFlag: boolean
    toggleRefresh: () => void
}

type SasUrlEntry = {
    url: string
    expiry: number // in ms
}

type SasStore = {
    sasUrls: Record<string, SasUrlEntry>
    setSasUrl: (filename: string, url: string, expiry: number) => void
    getValidSasUrl: (filename: string) => string | null
}

export const useContainer = create<ContainerData>((set) => ({
    containerId: "",
    containerName: "",
    containerStatus: "",
    containerData: {},
    setContainerId: (id) => set({ containerId: id }),
    setContainerName: (name) => set({ containerName: name }),
    setContainerState: (status) => set({ containerStatus: status }),
    setContainerData: (data) => set({ containerData: data }),

}))

export const useFiles = create<FileState>((set) => ({
    filename: [],
    setFilename: (name) =>
        set((state) => ({ filename: [...state.filename, name] })),
    setFilenames: (names) => set({ filename: names }),
}))


export const useRefresh = create<useRefresh>((set) => ({
    refreshFlag: false,
    toggleRefresh: () => set((state) => ({ refreshFlag: !state.refreshFlag })),
}))

// User store with persistence
export const useUserStore = create<UserState>()(
    persist(
        (set) => ({
            firstName: '',
            lastName: '',
            userId: '',
            containerId: '',
            has_container: false,
        }),
        {
            name: 'user-storage', // localStorage key
        }
    )
)



export const useSasStore = create<SasStore>((set, get) => ({
    sasUrls: {},

    setSasUrl: (filename, url, expiry) => {
        set(state => ({
            sasUrls: {
                ...state.sasUrls,
                [filename]: { url, expiry },
            },
        }))
    },

    getValidSasUrl: (filename) => {
        const entry = get().sasUrls[filename]
        if (!entry) return null

        const now = Date.now()
        return now < entry.expiry - 10_000 ? entry.url : null
    },
}))
