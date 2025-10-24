export type Usage = {
  videofilename: string
  status: string
  gpu: string
  progress_perc: number
  upload_date: string
}

export type OverviewData = {
  date: string
  "Rows written": number
  "Rows read": number
  Queries: number
  "Payments completed": number
  "Sign ups": number
  Logins: number
  "Sign outs": number
  "Support calls": number
}
