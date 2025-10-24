import { useAuth } from "@clerk/nextjs";
import axios from "axios";
import { useEffect, useState } from "react";

export interface VideoRow {
    // Define the shape of a video row, for example:
    id: string;
    video_file: string;
    // Add other properties as needed
}


export function useUserVideos() {
    const [videofiles, setVideoFiles] = useState<VideoRow[]>([])
    const [rowSelection, setRowSelection] = useState({})
    const { userId } = useAuth()

    const fetchVideos = async () => {
        if (!userId) return
        try {
            const response = await axios.get(`${process.env.NEXT_PUBLIC_BASE_URL}/api/fetchvideos?userId=${userId}`)
            setVideoFiles(response.data.videos)
        } catch (error) {
            console.error("Error fetching videos:", error)
        }
    }

    useEffect(() => {
        fetchVideos()
    }, [userId])

    return {
        videofiles,
        setVideoFiles,
        rowSelection,
        setRowSelection,
        refetch: fetchVideos
    }
}