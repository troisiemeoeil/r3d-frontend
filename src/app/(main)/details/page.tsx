"use client"
import { DataTable, videoTableColumns } from "@/components/ui/data-table/DataTable"
import { useContainer } from "@/lib/store"
import { useAuth } from "@clerk/nextjs"
import axios from "axios"
import { useEffect, useState } from "react"



export default function Example() {
  const [containerExist, setContainerExist] = useState(true)
  const { userId } = useAuth();
  const {
    setContainerId,
    setContainerName,
    setContainerState,
    setContainerData
  } = useContainer();

  const checkUserContainer = async () => {
    console.log('this is the user id', userId);

    const response = await axios.get(`${process.env.NEXT_PUBLIC_BASE_URL}/api/checkContainer?userId=${userId}`);

    const files = response.data.files;
    if (files) {
      console.log("User created a container", response.data);
      const containerStatus = response.data.data;
      setContainerExist(true);
      setContainerData(response.data);
      setContainerId(containerStatus?.Id || "");
      setContainerName(containerStatus?.Name || "");
      setContainerState(containerStatus?.State.Status || "");
    } else {
      console.log("User did not create a container");
    }
  };

  useEffect(() => {
    checkUserContainer();
  }, []);

  return (
    <>
      <h1 className="text-lg font-semibold text-gray-900 sm:text-xl dark:text-gray-50">
        List of available jobs
      </h1>
      <div className="mt-4 sm:mt-6 lg:mt-10">
        <DataTable columns={videoTableColumns} />
      </div>
    </>
  )
}
