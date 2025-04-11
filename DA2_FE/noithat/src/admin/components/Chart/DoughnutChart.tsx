import { Doughnut } from 'react-chartjs-2';
import {
    Chart as ChartJS,
    CategoryScale,
    LinearScale,
    BarElement,
    Title,
    Tooltip,
    Legend,
    PointElement,
    LineElement,
    ArcElement,
    Filler,
} from 'chart.js';
import { cn } from '~/utils/cn';
import { memo } from 'react';

ChartJS.register(
    ArcElement,
    LineElement,
    PointElement,
    CategoryScale,
    LinearScale,
    BarElement,
    Title,
    Tooltip,
    Legend,
    Filler,
);

interface Props {
    color?: string;
    className?: string;
    per?: number;
}

function DoughnutChart({ per = 0, color = '#2876FC', className }: Props) {
    return (
        <Doughnut
            className={cn('drop-shadow-[0_0_10px_#3E85FF]', className)}
            data={{
                datasets: [
                    {
                        data: [per, 100 - per],
                        backgroundColor: [color, 'transparent'],
                        borderWidth: 0,
                        borderRadius: 100,
                    },
                ],
            }}
            options={{
                cutout: `71%`,
                plugins: {
                    legend: {
                        display: false,
                    },
                },
            }}
        />
    );
}

export default memo(DoughnutChart);
