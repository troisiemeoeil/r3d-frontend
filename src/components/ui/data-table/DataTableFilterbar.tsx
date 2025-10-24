"use client"

import { Button } from "@/components/Button"
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/Dialog"
import { Input } from "@/components/Input"
import { ProgressBar } from "@/components/ProgressBar"
import { Toaster } from "@/components/Toaster"
import { statuses } from "@/data/data"
import { useRefresh } from "@/lib/store"
import { toast } from "@/lib/useToast"
import { useAuth } from "@clerk/nextjs"
import { RiDownloadLine } from "@remixicon/react"
import { Table } from "@tanstack/react-table"
import axios from "axios"
import { useEffect, useState } from "react"
import { DataTableFilter } from "./DataTableFilter"
import { ViewOptions } from "./DataTableViewOptions"
interface DataTableToolbarProps<TData> {
  table: Table<TData>
}



export function Filterbar<TData>({ table }: DataTableToolbarProps<TData>) {
  const isFiltered = table.getState().columnFilters.length > 0
  const [searchTerm, setSearchTerm] = useState<string>("")
  const [progress, setProgress] = useState<number>(0)
  const [filenames, setFilenames] = useState<{ label: string; value: string }[] | undefined>()
  const [selectedFile, setSelectedFile] = useState<File | null>(null)
  const { isSignedIn, userId } = useAuth()
  const toggleRefresh = useRefresh((state) => state.toggleRefresh)


  const getFileNames = async () => {
    try {
      const response = await axios.get(`${process.env.NEXT_PUBLIC_BASE_URL}/api/getfiles?userId=${userId}`)
      const files = response.data.files

      // Transform to filter option format
      return files.map((file: any) => ({
        label: file.video_file.replace(/\.mp4$/i, ""),
        value: file.video_file.replace(/\.mp4$/i, ""),
      }))
    } catch (error) {
      console.error("Error fetching filenames:", error)
      return []
    }
  }

  useEffect(() => {
    const fetchData = async () => {
      if (!userId) return
      const videoFileOptions = await getFileNames()
      setFilenames(videoFileOptions)
    }

    fetchData()
  }, [userId])


  // const debouncedSetFilterValue = useDebouncedCallback((value) => {
  //   //table.getColumn("owner")?.setFilterValue(value)
  // }, 300)

  const handleSearchChange = (event: any) => {
    const value = event.target.value
    setSearchTerm(value)
    // debouncedSetFilterValue(value)
  }

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    if (event.target.files && event.target.files.length > 0) {
      setSelectedFile(event.target.files[0])
    }
  }


  const sendUploadRequest = async () => {
    if (!selectedFile || !userId) return alert("Select a file first")

    const formData = new FormData()
    formData.append("file", selectedFile)

    try {
      const response = await axios.post(
        `${process.env.NEXT_PUBLIC_BASE_URL}/api/upload?userId=${userId}`,
        formData,
        {
          headers: {
            "Content-Type": "multipart/form-data"
          }
        }
      )

      toggleRefresh()

      toast({
        title: "✅ File successfully uploaded.",
      })

      console.log(response.data.job.jobs_id);

      if (response.status == 200) {
        const file = selectedFile;
        const container = "videos";
        const filename = response.data.job.jobs_id;
        const payload = {
          container, filename
        }
        const sasRes = await axios.post(`${process.env.NEXT_PUBLIC_BASE_URL}/generate-sas`, payload)
        console.log(sasRes);

        const sasUrl = sasRes.data.sasUrl;



        await axios.put(sasUrl, file, {
          headers: {
            "x-ms-blob-type": "BlockBlob",
            "Content-Type": file.type,
          },
          onUploadProgress: (progressEvent) => {
            if (progressEvent && progressEvent.total) {
              const percentCompleted = Math.round((progressEvent.loaded * 100) / progressEvent.total);
              setProgress(percentCompleted)
              console.log(`Upload Progress: ${percentCompleted}%`);
              if (progressEvent.loaded === progressEvent.total) {
                console.log("Upload complete");
                setProgress(0)
              }
            }
          }
        });
      }
    } catch (error) {
      console.error("Upload failed:", error)

      toast({
        title: "⛔ Upload failed.",
      })
    }
  }

  return (
    <div className="flex flex-wrap items-center justify-between gap-2 sm:gap-x-6">
      <div className="flex w-full flex-col gap-2 sm:w-fit sm:flex-row sm:items-center">
        {table.getColumn("status")?.getIsVisible() && (
          <DataTableFilter
            column={table.getColumn("status")}
            title="Status"
            options={statuses}
            type="select"
          />
        )}
        {table.getColumn("video_file")?.getIsVisible() && filenames && (
          <DataTableFilter
            column={table.getColumn("video_file")}
            title="File Name"
            options={filenames}
            type="checkbox"
          />
        )}

        {isFiltered && (
          <Button
            variant="ghost"
            onClick={() => table.resetColumnFilters()}
            className="border border-gray-200 px-2 font-semibold text-indigo-600 sm:border-none sm:py-1 dark:border-gray-800 dark:text-indigo-500"
          >
            Clear filters
          </Button>
        )}
      </div>
      <div className="flex items-center gap-2">
        <div className="flex justify-center">
          <Toaster />
          <Dialog>
            <DialogTrigger asChild>
              <Button
                variant="secondary"
                className="hidden gap-x-2 px-2 py-1.5 text-sm sm:text-xs lg:flex"
              >
                <RiDownloadLine className="size-4 shrink-0" aria-hidden="true" />
                Upload
              </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-lg">
              <DialogHeader>
                <DialogTitle>Upload File</DialogTitle>
                <DialogDescription className="mt-1 text-sm leading-6">
                  Upload a video to generate a 3D Model
                </DialogDescription>
              </DialogHeader>
              {
                progress > 0 &&
                (
                  <div>
                    <p className=" text-gray-500 dark:text-gray-500 mt-1 text-sm leading-6">Progress:</p>
                    <div className=" flex gap-1  ">
                      <ProgressBar value={progress} className="" />
                      <span className="text-gray-500 dark:text-gray-400  text-md leading-6">{progress}%</span>
                    </div>
                  </div>
                )
              }
              {isSignedIn &&
                <div

                >
                  <div className="my-8">
                    <div className="mx-auto max-w-xs space-y-2">
                      <Input type="hidden" name="userId" value={userId} />
                      <Input
                        id="file"
                        name="file"
                        type="file"
                        className="mt-2"
                        accept=".mp4, .mov"
                        onChange={handleFileChange}
                      />
                      <p className="mt-2 text-xs text-gray-500 dark:text-gray-500">
                        You are only allowed to upload MP4 and MOV files.
                      </p>
                    </div>
                  </div>
                  <DialogFooter className="mt-6">
                    <DialogClose asChild>
                      <Button
                        className="mt-2 w-full sm:mt-0 sm:w-fit"
                        variant="secondary"
                      >
                        Close
                      </Button>
                    </DialogClose>
                    <Button onClick={sendUploadRequest} value="Upload" className="w-full sm:w-fit">Upload Video</Button>
                  </DialogFooter>
                </div>
              }
            </DialogContent>
          </Dialog>
        </div>


        <ViewOptions table={table} />
      </div>
    </div>
  )
}
