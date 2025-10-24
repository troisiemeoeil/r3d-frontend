

import { Badge } from "@/components/Badge"
import { Button } from "@/components/Button"
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/Dialog"
import { DropdownMenuItem } from "@/components/Dropdown"
import { Label } from "@/components/Label"
import {
  RadioCardGroup,
  RadioCardGroupIndicator,
  RadioCardItem,
} from "@/components/RadioCard"
import { useUserStore } from "@/lib/store"
import { useAuth } from "@clerk/nextjs"
import axios from 'axios'
import { useState } from "react"
export const databases: {
  label: string
  value: string
  description: string
  isRecommended: boolean
}[] = [
    {
      label: "Base performance",
      value: "base-performance",
      description: "1/8 vCPU, 4 GB RAM",
      isRecommended: false,
    },
    {
      label: "Advanced performance",
      value: "advanced-performance",
      description: "1/4 vCPU, 8 GB RAM",
      isRecommended: false,
    },
    {
      label: "Turbo performance",
      value: "turbo-performance",
      description: "1/2 vCPU, 16 GB RAM",
      isRecommended: true,
    },
  ]




export type ModalProps = {
  itemName: string
  onSelect: () => void
  onOpenChange: (open: boolean) => void
}

export function ModalAddWorkspace({
  itemName,
  onSelect,
  onOpenChange,
}: ModalProps) {
  const [error, setError] = useState<string | null>(null);
  const { isSignedIn, userId } = useAuth();



  async function initContainer(userId: string): Promise<{ container: { container_id: string; user_id: string } }> {
    if (!userId) {
      throw new Error("User ID is not available");
    }
    console.log(userId);

    const response = await axios.post(`${process.env.NEXT_PUBLIC_BASE_URL}/init`, { userId });
    console.log("line 80", response.data);
    return response.data;
  }

  const handleAddWorkspace = async (event: React.MouseEvent<HTMLButtonElement>) => {
    event.preventDefault();
    setError(null);

    if (!isSignedIn) {
      setError("User is not signed in.");
      return;
    }

    if (!userId) {
      setError("User ID is not available.");
      return;
    }

    try {
      console.log("user id", userId);
      const data = await initContainer(userId);
      console.log('Workspace initialized:', data);
      useUserStore.setState(() => ({
        containerId: data.container.container_id,
        userId: data.container.user_id,
        has_container: true
      }))
    } catch (error) {
      console.error('Error initializing workspace:', error);
      setError("An error occurred while initializing the workspace.");
    }
  };

  return (
    <>
      <Dialog onOpenChange={onOpenChange}>
        <DialogTrigger className="w-full text-left">
          <DropdownMenuItem
            onSelect={(event) => {
              event.preventDefault();
              onSelect && onSelect();
            }}
          >
            {itemName}
          </DropdownMenuItem>
        </DialogTrigger>
        <DialogContent className="sm:max-w-2xl">
          <form>
            <DialogHeader>
              <DialogTitle>Add new Instance</DialogTitle>
              <DialogDescription className="mt-1 text-sm leading-6">
                You can add up to 3 working instances.
              </DialogDescription>
              <div className="mt-4 grid grid-cols-1 gap-4">
                {/* Other form fields */}
              </div>
              <div className="mt-4">
                <Label htmlFor="database" className="font-medium">
                  Instance configuration
                </Label>
                <RadioCardGroup
                  defaultValue={databases[0].value}
                  className="mt-2 grid grid-cols-1 gap-4 text-sm md:grid-cols-2"
                >
                  {databases.map((database) => (
                    <RadioCardItem key={database.value} value={database.value}>
                      <div className="flex items-start gap-3">
                        <RadioCardGroupIndicator className="mt-0.5" />
                        <div>
                          {database.isRecommended ? (
                            <div className="flex flex-col">
                              <div className="flex items-center gap-2">
                                <span className="leading-5">
                                  {database.label}
                                </span>
                                <Badge>Recommended</Badge>
                              </div>
                              <p className="mt-1 text-xs text-gray-500">
                                {database.description}
                              </p>
                            </div>
                          ) : (
                            <div className="flex flex-col">
                              <span>{database.label}</span>
                              <span className="mt-1 text-xs text-gray-500">
                                {database.description}
                              </span>
                            </div>
                          )}
                        </div>
                      </div>
                    </RadioCardItem>
                  ))}
                </RadioCardGroup>
              </div>
            </DialogHeader>
            <DialogFooter className="mt-6">
              <DialogClose asChild>
                <Button className="mt-2 w-full sm:mt-0 sm:w-fit" variant="secondary">
                  Go back
                </Button>
              </DialogClose>
              <DialogClose asChild>
                <Button
                  type="submit"
                  onClick={handleAddWorkspace}
                  className="w-full sm:w-fit"
                >
                  Add Instance
                </Button>
              </DialogClose>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
      {error && <div className="text-red-500 text-sm">{error}</div>}
    </>
  );
}

