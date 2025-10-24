import { Button } from '@/components/Button';
import { Dialog, DialogClose, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@/components/Dialog';
import { useContainer } from '@/lib/store';
import { RiEyeLine } from '@remixicon/react';
import axios from 'axios';
import { useEffect, useState } from 'react';
import { io, Socket } from "socket.io-client";
import { DockerStatsChart } from './DockerStats';


let socket: Socket;
export const ContainerCard = () => {
    const containerData = useContainer((state) => state.containerData);
    const containerId = useContainer((state) => state.containerId);

    const [logs, setLogs] = useState<string[]>([]);

    const [stats, setStats] = useState<{
        memoryUsage: number;
        memoryLimit: number;
        cpuPercent: string;
    } | null>(null);

    const [socketId, setSocketId] = useState('');

    useEffect(() => {
        socket = io(`http://localhost:4321`);

        socket.on('connect', () => {
            console.log('[Connected]', socket.id);
            if (socket.id) {
                setSocketId(socket.id);
            }

            if (containerId) {
                socket.emit('join', containerId);

            }
        });

        socket.on('stats', (data) => {
            setStats(data);
        });

        socket.on('logs', (data) => {
            setLogs((prevLogs) => [...prevLogs, data]);
        });

        return () => {
            socket.disconnect();
        };
    }, [containerId]);

    const handleStartProcessing = async () => {
        try {
            await axios.post(`${process.env.NEXT_PUBLIC_BASE_URL}/api/stats`, {
                containerId,
                socketId,
            });
        } catch (error) {
            console.error('Error sending stats request:', error);
        }
    };


    return (
        <div className="flex justify-center cursor-pointer">
            <Dialog>
                <DialogTrigger asChild>
                    <button
                        className="p-1 hover:bg-gray-600 rounded-full"
                        onClick={handleStartProcessing}
                    >
                        <RiEyeLine color="white" size={15} />
                    </button>
                </DialogTrigger>
                <DialogContent className="sm:max-w-lg lg:max-w-7xl">
                    <DialogHeader>
                        <DialogTitle>Instance Resource Usage Overview</DialogTitle>
                        <DialogDescription className="my-1 text-sm leading-6">
                            Real-time data of the active instance ressources usage:
                        </DialogDescription>
                        <div className='flex flex-col'>


                            <div className="my-4 ">
                                <h3 className="font-bold my-4">Latest Running Job Logs:</h3>
                                <div className="bg-gray-900 text-white p-2 max-h-60 overflow-y-auto">
                                    <pre className=''>{logs.slice(-10).join('\n')}</pre>

                                </div>
                            </div>

                            <DockerStatsChart data={stats} />
                        </div>
                    </DialogHeader>

                    <DialogFooter className="mt-6">
                        <DialogClose asChild>
                            <Button
                                className="mt-2 w-full sm:mt-0 sm:w-fit"
                                variant="primary"
                            >
                                Close
                            </Button>
                        </DialogClose>

                    </DialogFooter>

                </DialogContent>
            </Dialog>
        </div>
    );
};