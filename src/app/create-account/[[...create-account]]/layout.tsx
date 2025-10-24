"use client"
export default function Layout({
    children,
}: Readonly<{
    children: React.ReactNode
}>) {
    return (
        <div className="p-4 sm:px-6 sm:pb-10 sm:pt-10 ">
            <div className="pt-6">{children}</div>
        </div>
    )
}
