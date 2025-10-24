export const siteConfig = {
  name: "Dashboard",
  description: "Reality 3D Dashboard",
  baseLinks: {
    home: "/",
    login: "/login",
    // overview: "/overview",
    details: "/details",
    settings: {
      general: "/settings/general",
      billing: "/settings/billing",
      // users: "/settings/users",
    },
  },
}

export type siteConfig = typeof siteConfig
