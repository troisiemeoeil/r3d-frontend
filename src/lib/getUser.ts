import { auth, currentUser } from "@clerk/nextjs/server";
import { useEffect } from "react";


const { userId } = await auth()
export function getUser() {
    async function getData() {
        if (!userId) {
            console.log("Auth is required!");
        }
        const user = await currentUser();
        console.log(user);
    }
    useEffect(() => {
        getData();
    }, [])

}