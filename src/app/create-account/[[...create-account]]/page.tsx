import { SignedOut, SignUp } from "@clerk/nextjs"
import { Metadata } from "next"
import Link from "next/link"


export const metadata: Metadata = {
    title: "Authentication",
    description: "Authentication forms built using the components.",
}

export default function AuthenticationPage() {
    return (
        <>

            <div className="container relative hidden h-[800px] flex-col items-center justify-center md:grid lg:max-w-none lg:grid-cols-2 lg:px-0">
                <Link
                    href="/login"
                    className=
                    "absolute right-4 top-4 md:right-8 md:top-8"
                >
                    Login
                </Link>
                <div className="relative hidden h-full flex-col bg-muted p-10 text-white dark:border-r lg:flex">
                    <div className="absolute inset-0 " />

                    <div className="relative z-20 w-full h-full">
                        <img
                            src="https://media1.giphy.com/media/v1.Y2lkPTc5MGI3NjExa3BncWJ3YnQ4YTZ3NmVranVqN3lmcGFlbmRxb2M4MXl0ajZ4eXY1eCZlcD12MV9pbnRlcm5hbF9naWZfYnlfaWQmY3Q9Zw/l3fQsvbfwo3rJcmwo/giphy.gif"
                            alt="Authentication GIF"
                            className="w-full h-full object-cover"
                        />
                    </div>
                </div>
                <div className="lg:p-8">
                    <div className="mx-auto flex w-full flex-col justify-center space-y-6 sm:w-[350px]">

                        <header className="flex justify-end items-center p-4 gap-4 h-16">
                            <SignedOut>
                                <SignUp />
                            </SignedOut>
                        </header>

                    </div>

                </div>
            </div>
        </>
    )
}