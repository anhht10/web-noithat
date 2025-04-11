import { Line } from 'react-chartjs-2';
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
    data: { completed: number[]; cancelled: number[]; day: string[] };
}

function LineChart({ data }: Props) {
    // console.log('data', data);

    return (
        <>
            <Line
                height={125}
                // ref={chartRef}
                data={{
                    labels: data.day,
                    datasets: [
                        {
                            label: 'Completed Orders',
                            data: data.completed,
                            borderColor: 'rgba(75, 192, 192, 1)',
                            // backgroundColor: 'rgba(75, 192, 192, 0.2)',
                            backgroundColor(context, options) {
                                const bg = 'rgba(75, 192, 192, 0.8)';

                                if (!context.chart.chartArea) {
                                    return;
                                }
                                const {
                                    ctx,
                                    chartArea: { top, bottom },
                                } = context.chart;
                                const gradientBg = ctx.createLinearGradient(0, top, 0, bottom);
                                gradientBg.addColorStop(0, bg);
                                gradientBg.addColorStop(1, 'rgba(75, 192, 192, 0.1)');
                                return gradientBg;
                            },
                            fill: true,
                            tension: 0.4,
                            pointBackgroundColor: 'rgba(75, 192, 192, 1)',
                            borderWidth: 1,
                            pointBorderWidth: 0,
                        },
                        {
                            label: 'Cancelled Orders',
                            data: data.cancelled,
                            borderColor: 'rgba(255, 99, 132, 1)',
                            backgroundColor: 'rgba(255, 99, 132, 0.2)',
                            fill: true,
                            tension: 0.4,
                            pointBackgroundColor: 'rgba(255, 99, 132, 1)',
                            borderWidth: 1,
                            pointBorderWidth: 0,
                        },
                    ],
                }}
                options={{
                    maintainAspectRatio: false,

                    responsive: true,
                    plugins: {
                        legend: {
                            display: false,
                            position: 'top' as const,
                        },
                        title: {
                            display: false,
                        },
                        tooltip: {
                            mode: 'index',
                            intersect: false,
                        },
                    },
                    scales: {
                        x: {
                            ticks: {
                                font: {
                                    size: 10,
                                },
                            },
                            border: {
                                dash: [4, 3],
                            },
                            grid: {
                                color: '#aaa',
                                tickColor: '#000',
                                tickBorderDash: [5, 5],
                                tickLength: 10,
                                tickWidth: 1,
                                drawTicks: true,
                                drawOnChartArea: true,
                            },
                        },
                        y: {
                            // min: -0,

                            beginAtZero: true,
                            border: {
                                dash(ctx) {
                                    return ctx.tick.value != 0 ? [4, 3] : [];
                                },
                                color: '#aaa',
                            },
                            grid: {
                                color: '#aaa',
                                tickColor: '#000',
                                tickBorderDash: [5, 5],
                                tickLength: 10,
                                tickWidth: 1,
                                drawTicks: true,
                                drawOnChartArea: true,
                            },
                        },
                    },
                }}
                plugins={[
                    {
                        id: 'hoverLine',
                        afterDatasetDraw(chart, args, options) {
                            const {
                                ctx,
                                tooltip,
                                chartArea: { bottom },
                                scales: { x, y },
                            } = chart;

                            if (tooltip?.getActiveElements().length! > 0) {
                                const xCoor = x.getPixelForValue(tooltip?.dataPoints[0].dataIndex!);
                                const yCoor = y.getPixelForValue(tooltip?.dataPoints[0].parsed.y!);

                                ctx.save();
                                ctx.beginPath();
                                ctx.lineWidth = 1;
                                ctx.strokeStyle = 'black';
                                ctx.setLineDash([4, 3]);
                                ctx.moveTo(xCoor, yCoor);
                                ctx.lineTo(xCoor, bottom);
                                ctx.stroke();
                                ctx.closePath();
                            }
                        },
                    },
                ]}
            />
        </>
    );
}

export default memo(LineChart);
