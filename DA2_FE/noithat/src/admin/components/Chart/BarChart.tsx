import { Bar } from 'react-chartjs-2';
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
import { memo, useRef } from 'react';
import { formatCurrency } from '~/utils/function';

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
    data: { expenses: number[]; profit: number[]; revenue: number[]; date: string[] };
}

function BarChart({ data }: Props) {
    return (
        <Bar
            data={{
                labels: data.date,
                datasets: [
                    {
                        data: data.revenue,
                        backgroundColor: '#2876FC',
                        // barPercentage: 0.6,
                        // categoryPercentage: 0.6,
                        borderRadius: 10,
                    },
                    {
                        data: data.expenses,
                        backgroundColor: '#FFD64F',
                        // barPercentage: 0.6,
                        // categoryPercentage: 0.6,
                        borderRadius: 10,
                    },
                    {
                        data: data.profit,
                        backgroundColor: '#A2FF94',
                        borderRadius: 10,
                    },
                ],
            }}
            options={{
                datasets: {
                    // barPercentage: 0.8,
                    // categoryPercentage: 0.9
                    bar: {
                        barPercentage: 0.6,
                        categoryPercentage: 0.6,
                    },
                },
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: {
                        display: false,
                    },
                    tooltip: {
                        mode: 'index',
                        intersect: false,
                    },
                    title: {
                        display: false,
                    },
                },
                scales: {
                    x: {
                        stacked: false,
                        grid: {
                            display: false,
                        },
                        border: {
                            color: '#aaa',
                        },
                        ticks: {
                            font: {
                                size: 12,
                            },
                        },
                    },
                    y: {
                        offset: true,
                        border: {
                            dash(ctx) {
                                return ctx.tick.value != 0 ? [4, 3] : [];
                            },
                            color: '#aaa',
                        },

                        beginAtZero: true,
                        grid: {
                            color: '#aaa',
                            tickColor: '#000',
                            tickBorderDash: [5, 5],
                            tickLength: 10,
                            tickWidth: 1,
                            drawTicks: true,
                            drawOnChartArea: true,
                        },
                        ticks: {
                            font: {
                                size: 12,
                            },
                            callback: (value) => {
                                if (Number(value) < 0) {
                                    return '-' + -formatCurrency(Number(value));
                                }
                                return '' + formatCurrency(Number(value));
                            },
                        },
                    },
                },
                layout: {
                    padding: {
                        left: 20,
                        right: 20,
                        top: 10,
                        bottom: 10,
                    },
                },
            }}
        />
    );
}

export default memo(BarChart);
