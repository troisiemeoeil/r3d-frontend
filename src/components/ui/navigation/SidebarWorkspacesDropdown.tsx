"use client"

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/Dropdown"
import { useUserStore } from "@/lib/store"
import { cx, focusInput } from "@/lib/utils"
import { useAuth } from "@clerk/nextjs"
import { RiArrowRightSLine, RiDeleteBin5Line, RiExpandUpDownLine, RiPauseLine, RiPlayLine } from "@remixicon/react"
import axios from "axios"
import React, { useEffect, useState } from "react"
import { ContainerCard } from "../containerCard"
import { ModalAddWorkspace } from "./ModalAddWorkspace"

const workspaces = [
  {
    value: "retail-analytics",
    name: "Instances",
    initials: "CE",
    role: "Member",
    color: "bg-indigo-600 dark:bg-indigo-500",
  },
  // Add more workspaces...
]

interface ContainerResponse {
  name: string;
  container_id: string;
  State: {
    Status: string;
    Running: boolean;
  };
}

export const WorkspacesDropdownDesktop = () => {
  const [dropdownOpen, setDropdownOpen] = useState(false)
  const [hasOpenDialog, setHasOpenDialog] = useState(false)
  const [container, setContainer] = useState<ContainerResponse | null>(null)
  const dropdownTriggerRef = React.useRef<null | HTMLButtonElement>(null)
  const focusRef = React.useRef<null | HTMLButtonElement>(null)
  const { userId } = useAuth()
  const containerIds = useUserStore((state: any) => state.containerId)
  // console.log(containerIds, container);

  const handleDialogItemSelect = () => {
    focusRef.current = dropdownTriggerRef.current
  }

  const handleDialogItemOpenChange = (open: boolean) => {
    setHasOpenDialog(open)
    if (open === false) {
      setDropdownOpen(false)
    }
  }


  const getUserContainer = async (userId: string) => {
    try {
      const response = await axios.get(`${process.env.NEXT_PUBLIC_BASE_URL}/api/fetchContainers?userId=${userId}`);

      const raw = response.data;
      const containerMeta = raw.container[0];
      const containerState = raw.data?.State;

      if (!containerMeta || !containerState) return;

      const containerData: ContainerResponse = {
        name: containerMeta.name,
        container_id: containerMeta.container_id,
        State: containerState,
      };

      setContainer(containerData);
      console.log("Container status:", containerData.State.Status);
    } catch (error) {
      console.error("Error fetching container:", error);
    }
  };


  const pauseContainer = () => {
    const response = axios.post(`${process.env.NEXT_PUBLIC_BASE_URL}/api/pauseContainer?containerId=${container?.container_id}`);
    console.log(response);
  }

  const startContainer = () => {
    const response = axios.post(`${process.env.NEXT_PUBLIC_BASE_URL}/api/startContainer?containerId=${container?.container_id}`);
    console.log(response);
  }


  useEffect(() => {
    if (!userId) return;
    getUserContainer(userId);
    const interval = setInterval(() => getUserContainer(userId), 7000); // every 30s
    return () => clearInterval(interval);
  }, []);

  const killContainer = async (containerId: string) => {

    try {
      useUserStore.setState(() => ({
        containerId: "",
        has_container: false
      }))
    } catch (error) {
      console.error('Error initializing workspace:', error);
    }
    const response = await axios.post(`${process.env.NEXT_PUBLIC_BASE_URL}/api/interrupt?containerId=${containerId}`);
    console.log(response);
  }

  return (
    <>
      {/* sidebar (lg+) */}
      <DropdownMenu
        open={dropdownOpen}
        onOpenChange={setDropdownOpen}
        modal={false}
      >
        <DropdownMenuTrigger asChild>
          <button
            className={cx(
              "flex w-full items-center gap-x-2.5 rounded-md border border-gray-300 bg-white p-2 text-sm shadow-sm transition-all hover:bg-gray-50 dark:border-gray-800 dark:bg-gray-950 hover:dark:bg-gray-900",
              focusInput,
            )}
          >
            <span
              className="flex aspect-square size-8 items-center justify-center rounded bg-indigo-600 p-2 text-xs font-medium text-white dark:bg-indigo-500"
              aria-hidden="true"
            >

            </span>
            <div className="flex w-full items-center justify-between gap-x-4 truncate">
              <div className="truncate text-start">

                <p className="truncate whitespace-nowrap text-sm font-medium text-gray-900 dark:text-gray-50">
                  Instances
                </p>
              </div>
              <RiExpandUpDownLine
                className="size-5 shrink-0 text-gray-500"
                aria-hidden="true"
              />
            </div>
          </button>
        </DropdownMenuTrigger>
        <DropdownMenuContent
          hidden={hasOpenDialog}
          onCloseAutoFocus={(event) => {
            if (focusRef.current) {
              focusRef.current.focus()
              focusRef.current = null
              event.preventDefault()
            }
          }}
        >
          <DropdownMenuGroup>
            <DropdownMenuLabel>
              Available Instance
            </DropdownMenuLabel>


            {container ? (

              <div className="flex w-full items-center gap-x-2.5 px-1 m-1 hover:bg-slate-400/10">
                <div className="w-full flex justify-between items-center">
                  <div className="w-full flex justify-center items-center gap-2">
                    <p className="text-sm font-medium text-gray-900 dark:text-gray-50">
                      {container.name}
                    </p>
                    <div
                      className={cx(
                        "w-[8px] h-[8px] rounded-full",
                        container?.State?.Status === "running" ? "bg-green-500" : "bg-red-500"
                      )}
                    ></div>
                  </div>
                  <div className=" p-2 rounded-full text-red-600  ">
                    <div className="flex items-center justify-center gap-1">

                      <div className="hover:bg-gray-600 hover:text-white p-1 rounded-full">
                        <ContainerCard />
                      </div>
                      <div className="hover:bg-gray-600 hover:text-white p-1 rounded-full">
                        {
                          container?.State?.Status === "running" ? <RiPauseLine cursor="pointer" color="white" size={15} onClick={pauseContainer} /> : <RiPlayLine cursor="pointer" color="white" size={15} onClick={startContainer} />
                        }
                      </div>
                      <div className="hover:bg-gray-600 hover:text-white p-1 rounded-full">
                        <RiDeleteBin5Line cursor="pointer" size={15} onClick={() => killContainer(container?.container_id)} />
                      </div>
                    </div>
                  </div>

                </div>
              </div>

            ) : (
              <DropdownMenuItem disabled>No Available Instances</DropdownMenuItem>
            )}
          </DropdownMenuGroup>
          <DropdownMenuSeparator />
          {

            <ModalAddWorkspace
              onSelect={handleDialogItemSelect}
              onOpenChange={handleDialogItemOpenChange}
              itemName="Add workspace"
            />
          }
        </DropdownMenuContent>
      </DropdownMenu>
    </>
  )
}

export const WorkspacesDropdownMobile = () => {
  const [dropdownOpen, setDropdownOpen] = React.useState(false)
  const [hasOpenDialog, setHasOpenDialog] = React.useState(false)
  const dropdownTriggerRef = React.useRef<null | HTMLButtonElement>(null)
  const focusRef = React.useRef<null | HTMLButtonElement>(null)

  const handleDialogItemSelect = () => {
    focusRef.current = dropdownTriggerRef.current
  }

  const handleDialogItemOpenChange = (open: boolean) => {
    setHasOpenDialog(open)
    if (open === false) {
      setDropdownOpen(false)
    }
  }
  return (
    <>
      {/* sidebar (xs-lg) */}
      <DropdownMenu
        open={dropdownOpen}
        onOpenChange={setDropdownOpen}
        modal={false}
      >
        <DropdownMenuTrigger asChild>
          <button className="flex items-center gap-x-1.5 rounded-md p-2 hover:bg-gray-100 focus:outline-none hover:dark:bg-gray-900">
            <span
              className={cx(
                "flex aspect-square size-7 items-center justify-center rounded bg-indigo-600 p-2 text-xs font-medium text-white dark:bg-indigo-500",
              )}
              aria-hidden="true"
            >
              RA
            </span>
            <RiArrowRightSLine
              className="size-4 shrink-0 text-gray-500"
              aria-hidden="true"
            />
            <div className="flex w-full items-center justify-between gap-x-3 truncate">
              <p className="truncate whitespace-nowrap text-sm font-medium text-gray-900 dark:text-gray-50">
                Instances
              </p>
              <RiExpandUpDownLine
                className="size-4 shrink-0 text-gray-500"
                aria-hidden="true"
              />
            </div>
          </button>
        </DropdownMenuTrigger>
        <DropdownMenuContent
          className="!min-w-72"
          hidden={hasOpenDialog}
          onCloseAutoFocus={(event) => {
            if (focusRef.current) {
              focusRef.current.focus()
              focusRef.current = null
              event.preventDefault()
            }
          }}
        >
          <DropdownMenuGroup>
            <DropdownMenuLabel>
              Workspaces ({workspaces.length})
            </DropdownMenuLabel>
            {workspaces.map((workspace) => (
              <DropdownMenuItem key={workspace.value}>
                <div className="flex w-full items-center gap-x-2.5">
                  <span
                    className={cx(
                      workspace.color,
                      "flex size-8 items-center justify-center rounded p-2 text-xs font-medium text-white",
                    )}
                    aria-hidden="true"
                  >
                    {workspace.initials}
                  </span>
                  <div>
                    <p className="text-sm font-medium text-gray-900 dark:text-gray-50">
                      {workspace.name}
                    </p>
                    <p className="text-xs text-gray-700 dark:text-gray-300">
                      {workspace.role}
                    </p>
                  </div>
                </div>
              </DropdownMenuItem>
            ))}
          </DropdownMenuGroup>
          <DropdownMenuSeparator />
          <ModalAddWorkspace
            onSelect={handleDialogItemSelect}
            onOpenChange={handleDialogItemOpenChange}
            itemName="Add workspace"
          />
        </DropdownMenuContent>
      </DropdownMenu>
    </>
  )
}
