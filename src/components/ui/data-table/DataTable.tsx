"use client"

import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeaderCell,
  TableRow,
} from "@/components/Table"
import * as React from "react"

import { DataTablePagination } from "./DataTablePagination"

import { useRefresh } from "@/lib/store"
import { useAuth } from "@clerk/nextjs"
import {
  ColumnDef,
  flexRender,
  getCoreRowModel,
  getFilteredRowModel,
  getPaginationRowModel,
  getSortedRowModel,
  useReactTable,
} from "@tanstack/react-table"
import axios from "axios"
import { Filterbar } from "./DataTableFilterbar"
import { DataTableRowActions } from "./DataTableRowActions"

export const videoTableColumns: ColumnDef<VideoRow>[] = [
  {
    accessorKey: "video_file",
    header: "Video File",
    cell: info => info.getValue(),
  },
  // {
  //   accessorKey: "container_id",

  //   header: "Container ID",
  //   cell: info => info.getValue(),
  // },
  {
    accessorKey: "jobs_id",
    header: "Job Id",
    cell: info => info.getValue(),
  },
  {
    accessorKey: "status",
    header: "Status",
    cell: info => info.getValue(),
  },
  {
    accessorKey: "edit",
    header: "Actions",
    cell: ({ row }) => (
      <DataTableRowActions<VideoRow> row={row} />
    ),
  },
]

interface DataTableProps<TData> {
  columns: ColumnDef<TData, any>[]
}

type VideoRow = {
  video_file: string
  status: string
  jobs_id: string
  container_id: string | null
  user_id: string | null
}

export function DataTable({ columns }: DataTableProps<VideoRow>) {
  const [videofiles, setVideosfile] = React.useState<VideoRow[]>([])
  const [rowSelection, setRowSelection] = React.useState({})
  const refreshFlag = useRefresh((state) => state.refreshFlag)
  const { userId } = useAuth()

  React.useEffect(() => {
    async function getUserVideos() {
      try {
        const response = await axios.get(`${process.env.NEXT_PUBLIC_BASE_URL}/api/fetchvideos?userId=${userId}`)
        setVideosfile(response.data.videos)
        console.log(response.data.videos)
      } catch (error) {
        console.error("Error fetching videos:", error)
      }
    }

    if (userId) getUserVideos()
  }, [userId, refreshFlag])

  const table = useReactTable<VideoRow>({
    data: videofiles,
    columns,
    state: {
      rowSelection,
    },
    initialState: {
      pagination: {
        pageIndex: 0,
        pageSize: 20,
      },
    },
    enableRowSelection: true,
    getFilteredRowModel: getFilteredRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    onRowSelectionChange: setRowSelection,
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
  })


  return (
    <div className="space-y-3">
      <div className="relative overflow-hidden overflow-x-auto">
        <Filterbar table={table} />
        <Table>
          <TableHead>
            {table.getHeaderGroups().map(headerGroup => (
              <TableRow key={headerGroup.id}>
                {headerGroup.headers.map(header => (
                  <TableHeaderCell key={header.id}>
                    {flexRender(header.column.columnDef.header, header.getContext())}
                  </TableHeaderCell>

                ))}
              </TableRow>
            ))}
          </TableHead>
          <TableBody>
            {table.getRowModel().rows.length ? (
              table.getRowModel().rows.map(row => (
                <TableRow key={row.id}>
                  {row.getVisibleCells().map(cell => (

                    <TableCell className="py-2" key={cell.id}>
                      <div className="w-full flex justify-between">
                        {flexRender(cell.column.columnDef.cell, cell.getContext())}
                      </div>
                    </TableCell>
                  ))}
                </TableRow>
              ))
            ) : (
              <TableRow>
                <TableCell className="p-2" colSpan={columns.length}>No videos found</TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>
      <DataTablePagination table={table} pageSize={20} />
    </div>
  )
}

