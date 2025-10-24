"use client"

import { Input } from "@/components/Input";
import { Label } from "@/components/Label";

type InputFileProps = {
    userId: string;
};

export const InputFile = ({ userId }: InputFileProps) => (
    <div className="mx-auto max-w-xs space-y-2">
        <Label htmlFor="file">Upload a file</Label>
        <Input type="hidden" name="userId" value={userId} />
        <Input
            id="file"
            name="file"
            type="file"
            className="mt-2"
            accept=".mp4, .mov"
        />
        <p className="mt-2 text-xs text-gray-500 dark:text-gray-500">
            You are only allowed to upload MP4 and MOV files.
        </p>
    </div>
)