"use client"

import { Button } from "@/components/Button"
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle
} from "@/components/Dialog"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/Dropdown"
import { Input } from "@/components/Input"
import { Label } from "@/components/Label"
import { ProgressBar } from "@/components/ProgressBar"
import { ProgressCircle } from "@/components/ProgressCircle"
import { RadioCardGroup, RadioCardGroupIndicator, RadioCardItem } from "@/components/RadioCard"
import { Toaster } from "@/components/Toaster"
import { useContainer, useRefresh, useSasStore, useUserStore } from "@/lib/store"
import { toast, useToast } from "@/lib/useToast"
import { extractExpiryFromSasUrl } from "@/src/lib/utils"
import { useAuth } from "@clerk/nextjs"
import { RiExternalLinkLine, RiMoreFill } from "@remixicon/react"
import { Row } from "@tanstack/react-table"
import axios from "axios"
import { useEffect, useState } from "react"



interface ProcessDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  row: Row<VideoRow>
}


interface DataTableRowActionsProps<TData> {
  row: Row<VideoRow>
}

type VideoRow = {
  id: string
  video_file: string
  jobs_id: string
  format: string
  matchingMethod: string
  matcherType: string
  numFrame: number
}


export function DataTableRowActions<TData>({ row }: DataTableRowActionsProps<TData>) {
  const { userId } = useAuth()
  const userInfo = useUserStore()
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false)
  const [isViewVideoDialogOpen, setIsViewVideoDialogOpen] = useState(false)
  const [isViewLogsDialogOpen, setIsViewLogsDialogOpen] = useState(false)
  const [logsBtnState, setLogsBtnState] = useState(true)
  const [fileUrl, setFileUrl] = useState("")
  const containerId = useContainer((state) => state.containerId)
  const filename = row.original.video_file
  async function sendExportRequest() {
    if (containerId) {
      // console.log(containerId);
      // console.log(userId);
      // console.log(row.original.video_file);
      const filepath = await axios.get(`${process.env.NEXT_PUBLIC_BASE_URL}/api/find-file?containerId=${containerId}&videofilename=${filename}&userId=${userId}&exportfile=config.yml`)
      console.log(filepath.data);

      const payload = {
        filepath: filepath.data,
        fileType: "gaussian-splat",
        fileName: filename,
        userId,
        containerId
      }
      const exportFileRes = await axios.post(`${process.env.NEXT_PUBLIC_BASE_URL}/api/export`, payload, {
        headers: { 'Content-Type': 'application/json' }
      })
        .then(response => {
          const downloadUrl = response.data;
          console.log(response);
          setFileUrl(downloadUrl)
          const a = document.createElement('a');
          a.href = downloadUrl;
          a.download = '';
          document.body.appendChild(a);
          a.click();
          a.remove();
        })
      console.log(exportFileRes);

    }
    else {
      toast({
        title: "⛔ Start an instance before processing your video.",
      })
    }
  }

  async function viewFile() {
    const payload = { container: "3d-models", filename: `${filename}.ply` }
    await axios.post(`${process.env.NEXT_PUBLIC_BASE_URL}/generate-sas`, payload)
      .then((response) => {
        window.open(`${process.env.NEXT_PUBLIC_EDITOR_BASE_URL}?load=${response.data.sasUrl}`, '_blank');
      })
      .catch(() => {
        toast({
          title: "⛔ You need to export the 3d file first.",
        })
      })


  }
  return (
    <>
      <DropdownMenu modal={false}>
        <DropdownMenuTrigger asChild>
          <Button
            variant="ghost"
            className="group aspect-square p-1.5 hover:border hover:border-gray-300 data-[state=open]:border-gray-300 data-[state=open]:bg-gray-50 hover:dark:border-gray-700 data-[state=open]:dark:border-gray-700 data-[state=open]:dark:bg-gray-900"
          >
            <RiMoreFill
              className="size-4 shrink-0 text-gray-500 group-hover:text-gray-700 group-data-[state=open]:text-gray-700 group-hover:dark:text-gray-300 group-data-[state=open]:dark:text-gray-300"
              aria-hidden="true"
            />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="min-w-40">
          {/**   <DropdownMenuItem >Process & Train</DropdownMenuItem> */}
          <DropdownMenuItem onClick={() => setIsDialogOpen(true)}>Process & Train</DropdownMenuItem>
          <DropdownMenuItem onClick={() => setIsViewLogsDialogOpen(true)}>View logs</DropdownMenuItem>
          <DropdownMenuItem onClick={() => setIsViewVideoDialogOpen(true)} >View Video </DropdownMenuItem>
          <DropdownMenuItem onClick={sendExportRequest}>Export 3D</DropdownMenuItem>
          <DropdownMenuItem className="flex gap-2" onClick={() => viewFile()}>Edit 3D File <RiExternalLinkLine size={16} /></DropdownMenuItem>
          <DropdownMenuItem onClick={() => setIsDeleteDialogOpen(true)} className="text-red-600 dark:text-red-500">
            Delete
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
      <ProcessDialog open={isDialogOpen} onOpenChange={setIsDialogOpen} row={row} />
      <DeleteDialog open={isDeleteDialogOpen} onOpenChange={setIsDeleteDialogOpen} row={row} />
      <ViewVideoDialog open={isViewVideoDialogOpen} onOpenChange={setIsViewVideoDialogOpen} row={row} />
      <ViewLogsDialog open={isViewLogsDialogOpen} onOpenChange={setIsViewLogsDialogOpen} row={row} />



    </>
  )
}



export const ProcessDialog = ({ open, onOpenChange, row }: ProcessDialogProps) => {
  const { userId } = useAuth()
  const userInfo = useUserStore()
  const containerId = useContainer((state) => state.containerId)
  const toggleRefresh = useRefresh((state) => state.toggleRefresh)
  const [numFrames, setNumFrames] = useState(800)
  const [cullAlphaThresh, setCullAlphaThresh] = useState(0.001)
  const [useScaleReg, setUseScaleReg] = useState("true")
  const [trainingMethod, setTrainingMethod] = useState("nerfacto")

  async function sendProcessRequest() {
    console.log(containerId);

    if (!containerId) {
      alert("Start an instance before processing your video.")
      toast({
        title: "⛔ Start an instance before processing your video.",
      })
      return
    }


    toast({
      title: "Started processing, we will let you know once logs are available.",
    })
    try {
      const payload = {
        format: 'video',
        fileName: row.original.video_file,
        matchingMethod: 'sequential',
        matcherType: 'any',
        numFrame: numFrames,
        userId,
        trainingMethod,
        PMCAT: cullAlphaThresh,
        PMCUSR: useScaleReg,
      }

      const response = await axios.post(
        `${process.env.NEXT_PUBLIC_BASE_URL}/api/process?containerId=${containerId}`,
        payload
      )

      alert(response.data)
      toggleRefresh()
      console.log('Server response:', response.data)
    } catch (error) {
      console.error('Error processing request:', error)
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <Toaster />
      <DialogContent className="max-w-4xl sm:max-w-5xl w-[50%] p-8">
        <DialogHeader>
          <DialogTitle>Configuration:</DialogTitle>
          <DialogDescription>
            Add configuration settings to process and train the 3D model
          </DialogDescription>

          <div className="flex flex-col mt-5">
            <section className="flex flex-row w-full gap-20">
              <section className="w-[45%] flex flex-col gap-4">
                <div className="flex flex-col gap-4">
                  <Label htmlFor="frames">Choose number of frames</Label>
                  <Input
                    placeholder="Minimum value is 300 frames"
                    min={300}
                    type="number"
                    value={numFrames}
                    onChange={(e) => setNumFrames(Number(e.target.value))}
                  />
                </div>

                <div className="flex flex-col gap-4">
                  <Label htmlFor="cull-alpha-thresh">Pipeline Model Cull Alpha Thresh</Label>
                  <Input
                    step="0.001"
                    min={0.001}
                    type="number"
                    value={cullAlphaThresh}
                    onChange={(e) => setCullAlphaThresh(Number(e.target.value))}
                  />
                </div>

                <div className="flex flex-col gap-4">
                  <Label>Pipeline Model Use Scale Regularization</Label>
                  <RadioCardGroup value={useScaleReg} onValueChange={setUseScaleReg} className="flex">
                    <RadioCardItem value="True">
                      <div className="flex items-start gap-3">
                        <RadioCardGroupIndicator className="mt-1" />
                        <span className="sm:text-sm">True</span>
                      </div>
                    </RadioCardItem>
                    <RadioCardItem value="False">
                      <div className="flex items-start gap-3">
                        <RadioCardGroupIndicator className="mt-1" />
                        <span className="sm:text-sm">False</span>
                      </div>
                    </RadioCardItem>
                  </RadioCardGroup>
                </div>
              </section>

              <section className="w-[45%] flex flex-col gap-4">
                <Label htmlFor="training">Method of training</Label>
                <RadioCardGroup value={trainingMethod} onValueChange={setTrainingMethod}>
                  <RadioCardItem value="splatfacto-mcmc">
                    <div className="flex items-start gap-3">
                      <RadioCardGroupIndicator className="mt-1" />
                      <div>
                        <span className="sm:text-sm">Splatfacto</span>
                        <p className="mt-1 text-xs text-gray-500">1/8 vCPU, 1 GB RAM</p>
                      </div>
                    </div>
                  </RadioCardItem>
                  <RadioCardItem value="instant-ngp">
                    <div className="flex items-start gap-3">
                      <RadioCardGroupIndicator className="mt-1" />
                      <div>
                        <span className="sm:text-sm">Instant NGP</span>
                        <p className="mt-1 text-xs text-gray-500">1/4 vCPU, 2 GB RAM</p>
                      </div>
                    </div>
                  </RadioCardItem>
                  <RadioCardItem value="nerfacto">
                    <div className="flex items-start gap-3">
                      <RadioCardGroupIndicator className="mt-1" />
                      <div>
                        <span className="sm:text-sm">Nerfacto</span>
                        <p className="mt-1 text-xs text-gray-500">1/2 vCPU, 4 GB RAM</p>
                      </div>
                    </div>
                  </RadioCardItem>
                </RadioCardGroup>
              </section>
            </section>
          </div>
        </DialogHeader>

        <DialogFooter className="mt-6">
          <DialogClose asChild>
            <Button variant="secondary">Go back</Button>
          </DialogClose>
          <DialogClose asChild>
            <Button onClick={sendProcessRequest}>Start</Button>
          </DialogClose>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}


export const DeleteDialog = ({ open, onOpenChange, row }: ProcessDialogProps) => {
  const { userId } = useAuth()
  const userInfo = useUserStore()
  const containerId = useContainer((state) => state.containerId)
  const toggleRefresh = useRefresh((state) => state.toggleRefresh)

  const jobs_id = row.original.jobs_id
  const filename = row.original.video_file

  const { toast } = useToast()

  const cleanVolume = async () => {
    try {
      // Check if file exists in Docker volume
      const path = await axios.get(
        `${process.env.NEXT_PUBLIC_BASE_URL}/api/find-file?containerId=${containerId}&videofilename=${filename}&userId=${userId}&exportfile=${filename}`
      );
      console.log(path.data);

      if (path.data) {
        console.log('File found in Docker volume, cleaning data:', path.data);
        const payload = {
          videoFileName: filename,
          user_id: userId,
          containerId,
          folderToDelete: path.data
        };

        const response = await axios.post(`${process.env.NEXT_PUBLIC_BASE_URL}/api/cleanVolume`, payload);
        console.log('Docker volume cleaned:', response.data);
      } else {
        console.log('File not found in Docker volume, skipping volume cleanup.');
      }
    } catch (error) {
      console.error('Error cleaning Docker volume:', error);
    }
  };

  async function sendDeleteRequest() {
    if (!containerId) {
      alert('Start an instance before deleting the file.');
      return;
    }

    try {
      const response = await axios.delete(`${process.env.NEXT_PUBLIC_BASE_URL}/api/delete?video_file=${jobs_id}&user_id=${userId}`);

      if (response) {
        console.log('File deleted from DB:', response.data);
        toggleRefresh();
        await cleanVolume();
      }
    } catch (error) {
      console.error('Error processing request:', error);
    }

    toast({
      title: '✅ File successfully deleted.',
    });
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <Toaster />
      <DialogContent className="max-w-4xl sm:max-w-xl w-[50%] p-8">
        <DialogHeader>
          <DialogTitle>Confirm Deletion:</DialogTitle>
          <DialogDescription>
            Are you sure you want to delete the file?
          </DialogDescription>
        </DialogHeader>

        <DialogFooter className="mt-6">
          <DialogClose asChild>
            <Button variant="secondary">Go back</Button>
          </DialogClose>
          <DialogClose asChild>
            <Button variant="destructive" onClick={sendDeleteRequest}>Delete</Button>
          </DialogClose>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};


export const ViewVideoDialog = ({ open, onOpenChange, row }: ProcessDialogProps) => {

  const [sasUrl, setSasUrl] = useState<string | null>(null);
  const { getValidSasUrl, setSasUrl: cacheSasUrl } = useSasStore()
  const filename = row.original.jobs_id



  useEffect(() => {
    async function fetchSasUrl() {
      if (!open) return

      const cachedUrl = getValidSasUrl(filename)
      if (cachedUrl) {
        setSasUrl(cachedUrl)
        return
      }

      try {
        const payload = { container: "videos", filename }
        const response = await axios.post(`${process.env.NEXT_PUBLIC_BASE_URL}/generate-sas`, payload)
        const newUrl = response.data.sasUrl
        const expiry = extractExpiryFromSasUrl(newUrl)

        cacheSasUrl(filename, newUrl, expiry)
        setSasUrl(newUrl)
      } catch (error) {
        console.error("Failed to fetch SAS URL:", error)
      }
    }

    fetchSasUrl()
  }, [open, filename])


  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <Toaster />
      <DialogContent className="max-w-4xl sm:max-w-7xl w-[50%] ">
        <DialogHeader>
          <DialogTitle></DialogTitle>
          <DialogDescription>

          </DialogDescription>
        </DialogHeader>

        {sasUrl && (
          <video controls width="100%" className="mt-4 rounded">
            <source src={sasUrl} type="video/mp4" />
            Your browser does not support the video tag.
          </video>
        )}

        <DialogFooter className="mt-6">
          <DialogClose asChild>
            <Button variant="secondary">Go back</Button>
          </DialogClose>
          <DialogClose asChild>
            {/* <Button variant="destructive" onClick={sendDeleteRequest}>Delete</Button> */}
          </DialogClose>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

interface MetricsData {
  metrics: any;        // Ideally, replace `any` with an actual type
  last_step: number;
}


export const ViewLogsDialog = ({ open, onOpenChange, row }: ProcessDialogProps) => {
  const { userId } = useAuth();
  const filenameSAS = row.original.jobs_id;
  const filename = row.original.video_file;
  const [logs, setLogs] = useState<MetricsData | null>(null);
  const length = logs?.metrics["ETA (time)"] ? Object.keys(logs.metrics["ETA (time)"]).length - 1 : 0;
  const GPULength = logs?.metrics["GPU Memory (MB)"] ? Object.keys(logs.metrics["GPU Memory (MB)"]).length - 1 : 0;
  const TrainRaysLength = logs?.metrics["Train Rays / Sec"] ? Object.keys(logs.metrics["Train Rays / Sec"]).length - 1 : 0;
  const TrainLossLength = logs?.metrics["Train Loss"] ? Object.keys(logs.metrics["Train Loss"]).length - 1 : 0;
  const TrainDictGaussianLength = logs?.metrics["Train Metrics Dict/gaussian_count"] ? Object.keys(logs.metrics["Train Metrics Dict/gaussian_count"]).length - 1 : 0;



  useEffect(() => {
    let intervalId: NodeJS.Timeout | null = null;
    async function fetchSasUrl() {
      if (!open) return;

      try {
        const response = await axios.get<MetricsData>(`${process.env.NEXT_PUBLIC_LOGS_BASE_URL}/api/metrics?filename=${filename}&userId=${userId}`);
        setLogs(response.data);
        // if (logs) console.log(logs.metrics["ETA (time)"][length]);
        if (logs) console.log(logs.metrics);


      } catch (error) {
        toast({
          title: "Training logs not available.",
          description: "Training are either complete or did not start yet.",
        });
      }
    }

    if (open) {
      fetchSasUrl();
      intervalId = setInterval(fetchSasUrl, 2000); // fetch every 5 seconds
    }

    return () => {
      if (intervalId) clearInterval(intervalId);
    };
  }, [open, filename, userId]);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <Toaster />
      <DialogContent className="max-w-4xl sm:max-w-7xl w-[60%] ">
        <DialogHeader>
          <DialogTitle className="flex flex-col items-start">
            {logs ? `Metrics for ${filename}` : "Loading metrics..."}
            <span className=" text-xs text-gray-500 dark:text-gray-400">
              Updated every 2 seconds
            </span>
          </DialogTitle>
          <DialogDescription></DialogDescription>
        </DialogHeader>

        <div className="flex justify-center my-4  gap-4">
          <ProgressCircle max={20} radius={80} strokeWidth={12} additive="sum" value={logs ? (logs.metrics["ETA (time)"][length].value / 60) : 0}
            className="mx-auto">

            <div className="flex flex-col items-center justify-center h-full">
              <span className="text-xs text-gray-500 dark:text-gray-400">
                ETA
              </span>
              <span className="text-xl font-medium text-gray-900 dark:text-gray-50">
                {logs ? ` ${(logs.metrics["ETA (time)"][length].value / 60).toFixed(2)}` : "Loading..."}

              </span>
              <span className="text-xs text-gray-500 dark:text-gray-400">
                minutes
              </span>
            </div>
          </ProgressCircle>
          <ProgressCircle max={8142} radius={80} strokeWidth={12} additive="sum" value={logs ? (logs.metrics["GPU Memory (MB)"][GPULength]?.value) : 0}
            className="mx-auto">

            <div className="flex flex-col items-center justify-center h-full">
              <span className="text-xs text-gray-500 dark:text-gray-400">
                GPU
              </span>
              <span className="text-lg font-medium text-gray-900 dark:text-gray-50">
                {logs ? ` ${(logs.metrics["GPU Memory (MB)"][GPULength]?.value).toFixed(2)}` : "Loading..."}

              </span>
              <span className="text-xs text-gray-500 dark:text-gray-400">
                MB
              </span>
            </div>
          </ProgressCircle>
          <ProgressCircle max={5000} radius={80} strokeWidth={12} additive="sum" value={logs ? (logs.metrics["Train Rays / Sec"][TrainRaysLength].value) : 0}
            className="mx-auto">

            <div className="flex flex-col items-center justify-center h-full">
              <span className="text-xs text-gray-500 dark:text-gray-400">
                Rays / Hour
              </span>
              <span className="text-md font-medium text-gray-900 dark:text-gray-50">
                {logs ? ` ${((logs.metrics["Train Rays / Sec"][TrainRaysLength].value) / 60 / 60).toFixed(0)}` : "Loading..."}

              </span>
              <span className="text-xs text-gray-500 dark:text-gray-400">
                (higher is better)
              </span>
            </div>
          </ProgressCircle>
          <ProgressCircle max={0.005} radius={80} strokeWidth={12} additive="sum" value={logs ? (logs.metrics["Train Loss"][TrainLossLength].value) : 0}
            className="mx-auto">

            <div className="flex flex-col items-center justify-center h-full">
              <span className="text-xs text-gray-500 dark:text-gray-400">
                Train Loss
              </span>
              <span className="text-md font-medium text-gray-900 dark:text-gray-50">
                {logs ? ` ${((logs.metrics["Train Loss"][TrainLossLength].value)).toFixed(4)}` : "Loading..."}

              </span>
              <span className="text-xs text-gray-500 dark:text-gray-400">
                (lower is better)
              </span>
            </div>
          </ProgressCircle>


          <ProgressCircle radius={80} strokeWidth={12} additive="sum" value={logs ? (logs.metrics["Train Metrics Dict/gaussian_count"][TrainDictGaussianLength].value) : 0}
            className="mx-auto">

            <div className="flex flex-col items-center justify-center h-full">
              <span className="text-xs text-gray-500 dark:text-gray-400">
                Dict/Gaussian Count
              </span>
              <span className="text-md font-medium text-gray-900 dark:text-gray-50">
                {logs ? ` ${((logs.metrics["Train Metrics Dict/gaussian_count"][TrainDictGaussianLength].value)).toFixed(0)}` : "Loading..."}

              </span>
              <span className="text-xs text-gray-500 dark:text-gray-400">
                (higher is better)
              </span>
            </div>
          </ProgressCircle>
        </div>



        <div className="mt-2 flex justify-start  items-center gap-4 ">
          <Label className=" text-sm font-semibold text-gray-600 dark:text-gray-400">
            {logs ? `Step count:` : ""}
          </Label>
          <Label className=" text-lg font-semibold text-gray-900 dark:text-gray-50">
            {logs ? `
            ${logs?.metrics["ETA (time)"][length].step}` : ""}
          </Label>
          <ProgressBar
            className="my-4 w-3/4"
            value={logs ? (logs.metrics["ETA (time)"][length].step * 100) / 30000 : 0}
            label={`${((logs?.metrics["ETA (time)"][length].step * 100) / 30000).toFixed(2)}%`}
          />
        </div>

        <DialogFooter className="mt-6">
          <DialogClose asChild>
            <Button variant="secondary">Go back</Button>
          </DialogClose>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};