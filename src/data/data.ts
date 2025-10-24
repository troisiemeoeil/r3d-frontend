
import { Usage } from "./schema";

// utils.ts




export const roles: { value: string; label: string }[] = [
  {
    value: "admin",
    label: "Admin",
  },
  {
    value: "member",
    label: "Member",
  },
  {
    value: "viewer",
    label: "Viewer",
  },
  {
    value: "contributor",
    label: "Contributor",
  },
]

export const statuses: { value: string; label: string; variant: string }[] = [
  {
    value: "Uploaded",
    label: "Uploaded",
    variant: "Uploaded",
  },
  {
    value: "Processing",
    label: "Processing",
    variant: "Processing",
  },
  {
    value: "Training",
    label: "Training",
    variant: "Training",
  },
  {
    value: "Trained",
    label: "Trained",
    variant: "Trained",
  },
]

export const regions: { value: string; label: string }[] = [
  {
    value: "US-West 1",
    label: "US-West 1",
  },
  {
    value: "US-West 2",
    label: "US-West 2",
  },
  {
    value: "US-East 1",
    label: "US-East 1",
  },
  {
    value: "US-East 2",
    label: "US-East 2",
  },
  {
    value: "EU-West 1",
    label: "EU-West 1",
  },
  {
    value: "EU-North 1",
    label: "EU-North 1",
  },
  {
    value: "EU-Central 1",
    label: "EU-Central 1",
  },
]

export const conditions: { value: string; label: string }[] = [
  {
    value: "is-equal-to",
    label: "is equal to",
  },
  {
    value: "is-between",
    label: "is between",
  },
  {
    value: "is-greater-than",
    label: "is greater than",
  },
  {
    value: "is-less-than",
    label: "is less than",
  },
]

// export const users: {
//   name: string
//   initials: string
//   email: string
//   role: string
// }[] = [
//     {
//       name: "Emma Stone",
//       initials: "ES",
//       email: "a.stone@gmail.com",
//       role: "viewer",
//     },
//     {
//       name: "Alissia McCalister",
//       initials: "AM",
//       email: "a.stone@gmail.com",
//       role: "viewer",
//     },
//     {
//       name: "Emily Luisa Bernacle",
//       initials: "EB",
//       email: "e.luis.bernacle@gmail.com",
//       role: "member",
//     },
//     {
//       name: "Aaron Wave",
//       initials: "AW",
//       email: "a.flow@acme.com",
//       role: "contributor",
//     },
//     {
//       name: "Thomas Palstein",
//       initials: "TP",
//       email: "t.palstein@acme.com",
//       role: "viewer",
//     },
//     {
//       name: "Sarah Johnson",
//       initials: "SJ",
//       email: "s.johnson@gmail.com",
//       role: "admin",
//     },
//     {
//       name: "Megan Katherina Brown",
//       initials: "MB",
//       email: "m.lovelybrown@gmail.com",
//       role: "contributor",
//     },
//   ]

// export const invitedUsers: {
//   initials: string
//   email: string
//   role: string
//   expires: number
// }[] = [
//     {
//       initials: "LP",
//       email: "lydia.posh@gmail.com",
//       role: "viewer",
//       expires: 12,
//     },
//     {
//       initials: "AW",
//       email: "awidburg@bluewin.ch",
//       role: "viewer",
//       expires: 8,
//     },
//   ]

export const usage: Usage[] = [

  {
    videofilename: "Logan Harris",
    status: "archived",
    gpu: "1125% / 2400% (24 vCPU)",
    progress_perc: 21,
    upload_date: "01/01/2022 16:18",
  },
]
