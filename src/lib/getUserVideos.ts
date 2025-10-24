"use client"

import { useAuth } from "@clerk/nextjs"
import axios from "axios"
import { useEffect, useState } from "react"

export type VideoRow = {
    video_file: string
    status: string
    jobs_id: string
    container_id: string | null
    user_id: string | null
}

export function useUserVideos() {
    const { userId } = useAuth()
    const [videofiles, setVideosfile] = useState<VideoRow[]>([])
    const [loading, setLoading] = useState(true)

    useEffect(() => {
        async function fetchVideos() {
            try {
                const response = await axios.get(`${process.env.NEXT_PUBLIC_BASE_URL}/api/fetchvideos?userId=${userId}`)
                setVideosfile(response.data.videos)
            } catch (error) {
                console.error("Error fetching videos:", error)
            } finally {
                setLoading(false)
            }
        }

        if (userId) fetchVideos()
    }, [userId])

    return { videofiles, loading }
}