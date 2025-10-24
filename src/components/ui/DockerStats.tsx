"use client"

import { ComboChart } from "@/components/ComboChart";
import { useEffect, useState } from "react";

const chartdata = [
    {
        date: "Jan 23",
        SolarPanels: 2890,
        Inverters: 2338,
    },
    {
        date: "Feb 23",
        SolarPanels: 2756,
        Inverters: 2103,
    },
    {
        date: "Mar 23",
        SolarPanels: 3322,
        Inverters: 2194,
    },
    {
        date: "Apr 23",
        SolarPanels: 3470,
        Inverters: 2108,
    },
    {
        date: "May 23",
        SolarPanels: 3475,
        Inverters: 1812,
    },
    {
        date: "Jun 23",
        SolarPanels: 3129,
        Inverters: 1726,
    },
    {
        date: "Jul 23",
        SolarPanels: 3490,
        Inverters: 1982,
    },
    {
        date: "Aug 23",
        SolarPanels: 2903,
        Inverters: 2012,
    },
    {
        date: "Sep 23",
        SolarPanels: 2643,
        Inverters: 2342,
    },
    {
        date: "Oct 23",
        SolarPanels: 2837,
        Inverters: 2473,
    },
    {
        date: "Nov 23",
        SolarPanels: 2954,
        Inverters: 3848,
    },
    {
        date: "Dec 23",
        SolarPanels: 3239,
        Inverters: 3736,
    },
]


type ChartEntry = {
    date: string;
    Memory: number;
    CPU: number;
};


export const DockerStatsChart = ({ data }: { data: any }) => {
    const [chart, setChart] = useState<ChartEntry[]>([]);

    useEffect(() => {
        if (data) {
            const newEntry: ChartEntry = {
                date: new Date().toLocaleTimeString(),
                Memory: data.memoryUsage / (1024 ** 2),

                CPU: parseFloat(data.cpuPercent),
            };

            setChart(prev => {
                const updated = [...prev, newEntry];
                return updated.slice(-12);
            });
        }
    }, [data]);
    return (
        <div>
            <ComboChart
                data={chart}
                index="date"
                enableBiaxial={true}
                barSeries={{
                    categories: ["Memory"],
                    yAxisLabel: "Memory Usage (MB)",
                }}
                lineSeries={{
                    categories: ["CPU"],
                    showYAxis: true,
                    yAxisLabel: "CPU Percent (%)",
                    colors: ["amber"],
                    yAxisWidth: 60,
                }}
            />
        </div>
    );
};