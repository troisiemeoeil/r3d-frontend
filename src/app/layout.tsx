"use client"

import { Sidebar } from "@/components/ui/navigation/Sidebar"
import {
  ClerkProvider,
  SignedIn,
  SignedOut,
  SignIn,
  UserButton
} from '@clerk/nextjs'
import { ThemeProvider } from "next-themes"
import { Inter } from "next/font/google"
import Image from "next/image"
import Link from "next/link"
import "./globals.css"
const inter = Inter({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-inter",
})

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {


  return (
    <ClerkProvider
      appearance={{
        layout: {
          unsafe_disableDevelopmentModeWarnings: true,
        },
      }}
    >
      <html lang="en" className="h-full" >
        <body
          className={`${inter.className} h-full antialiased selection:bg-indigo-100 selection:text-indigo-700 dark:bg-gray-950`}

        >
          <div className="h-full flex flex-col  mx-auto max-w-screen-2xl">
            <ThemeProvider defaultTheme="system" attribute="class">
              <SignedOut>
                <div className="h-full flex flex-col mx-auto items-center justify-center">

                  <div className="container relative hidden h-[800px] flex-col items-end md:flex  lg:px-0">
                    <Link
                      href="/create-account"
                      className=""
                    >
                      {/*  <Button> Sign up</Button> */}
                    </Link>


                    <div className="w-full h-full  flex relative items-center justify-center">
                      <div className="relative hidden h-full lg:flex lg:items-center bg-muted p-10 text-white dark:border-r ">
                        <Image
                          className="hidden dark:block"
                          src="/logo-white.png"
                          width={500}
                          height={500}
                          alt="Light mode logo"
                        />

                        <Image
                          className="block dark:hidden"
                          src="/logo.png"
                          width={500}
                          height={500}
                          alt="Dark mode logo"
                        />
                      </div>
                      <div className="h-full lg:flex lg:items-center lg:p-8">
                        <SignIn routing="hash" />
                      </div>
                    </div>
                  </div>
                </div>
              </SignedOut>
              <SignedIn>
                <div className="lg:flex lg:h-full  lg:my-3">
                  <Sidebar />
                  <main className="w-[90%] flex flex-col items-end">
                    <header className="flex items-center justify-between  py-2 px-4   rounded-md">
                      <UserButton
                        appearance={{
                          elements: {
                            userButtonOuterIdentifier: 'text-[15px] dark:text-slate-50 text-gray-900',
                            userButtonAvatarBox: {
                              borderRadius: '50%',
                              border: '2px solid gray',
                              width: '40px',
                              height: '40px'
                            },
                          },
                        }}
                        showName />
                    </header>
                    {children}
                  </main>
                </div>
              </SignedIn>
            </ThemeProvider>
          </div>
        </body>
      </html>
    </ClerkProvider>
  )
}
