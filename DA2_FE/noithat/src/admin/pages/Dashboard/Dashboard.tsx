import { Link } from 'react-router-dom';
import CardPost from '~/components/Card/Post/CardPost';
import BarChart from '~/admin/components/Chart/BarChart';
import DoughnutChart from '~/admin/components/Chart/DoughnutChart';
import LineChart from '~/admin/components/Chart/LineChart';
import Table from '~/admin/components/Table/Table';
import ProductCard from '~/components/Card/Prod/ProductCard';
import { CartOutIcon, HandWithCoin, NextIcon, PostIcon, PrevIcon } from '~/components/Icons';
import PostService from '~/admin/services/PostService';
import { useQuery } from '@tanstack/react-query';
import DateRangeComp from '~/admin/components/Calendar/DateRange';
import OrderService from '~/admin/services/OrderService';
import Image from '~/components/Image';
import Status from '~/admin/components/Status/Status';
import { buildImageUrl, formatCurrency, formatNumber } from '~/utils/function';
import statisticsService from '~/admin/services/StatisticsService';
import { memo, useEffect, useState } from 'react';
import { getISOWeek, getISOWeeksInYear, getYear, subDays } from 'date-fns';
import useDebounce from '~/hooks/useDebounce';
import CalendarComp from '~/admin/components/Calendar/CalendarComp';
import { cn } from '~/utils/cn';
import ProductService from '~/admin/services/ProductService';

const fetchPost = async ({ queryKey }: any) => {
    const params = queryKey[1];
    return await PostService.getPostList(params);
};

const fetchListOrders = async ({ queryKey }: any) => {
    const params = queryKey[1];

    return await OrderService.getOrderList(params);
};

const fetchStatistics = async ({ queryKey }: any) => {
    const params = queryKey[1];

    return await statisticsService.getStatistics(params);
};

const fetchStatOrder = async ({ queryKey }: any) => {
    const params = queryKey[1];

    return await statisticsService.fetchStatOrder(params);
};

const fetchStatPost = async ({ queryKey }: any) => {
    const params = queryKey[1];

    return await statisticsService.getStatisticsPost(params);
};

const fetchStatSells = async ({ queryKey }: any) => {
    const params = queryKey[1];

    return await statisticsService.getStatisticsSells(params);
};

const fetchStatGoods = async ({ queryKey }: any) => {
    const params = queryKey[1];

    return await statisticsService.getStatisticsGoods(params);
};

const fetchStatUser = async ({ queryKey }: any) => {
    const params = queryKey[1];

    return await statisticsService.getStatisticsUsers(params);
};

const fetchListProducts = async ({ queryKey }: any) => {
    const params = queryKey[1];

    return await ProductService.getProductList(params);
};

function Dashboard() {
    const currentDate = new Date();

    const startProfit = subDays(currentDate, 30);
    const endProfit = currentDate;
    const datePostDef = currentDate;
    const dateUserDef = currentDate;
    const dateSellDef = currentDate;
    const dateGoodsDef = currentDate;

    const currentWeek = getISOWeek(currentDate);
    const currentYear = getYear(currentDate);

    const weeksInYear = getISOWeeksInYear(currentDate);

    const [statistics, setStatistics] = useState<{
        expenses: number[];
        profit: number[];
        revenue: number[];
        date: string[];
    }>({
        expenses: [],
        profit: [],
        revenue: [],
        date: [],
    });

    const [statOrder, setStatOrder] = useState<{
        completed: number[];
        cancelled: number[];
        day: string[];
    }>({
        completed: [],
        cancelled: [],
        day: [],
    });

    const [rangeStat, setRangeStat] = useState<{ start: Date; end: Date }>({
        start: startProfit,
        end: endProfit,
    });

    const [timeOrderStat, setTimeOrderStat] = useState({
        week_num: currentWeek,
        year: currentYear,
        maxWeeks: weeksInYear,
    });

    const [datePostStat, setDatePostStat] = useState(datePostDef);
    const [dateUserStat, setDateUserStat] = useState(dateUserDef);
    const [dateSellStat, setDateSellStat] = useState(dateSellDef);
    const [dateGoodsStat, setDateGoodsStat] = useState(dateGoodsDef);

    const debouncedRangeStat = useDebounce(rangeStat, 700);
    const debouncedTimeOrderStat = useDebounce(timeOrderStat, 700);
    const debouncedDatePostStat = useDebounce(datePostStat, 700);
    const debouncedDateSellStat = useDebounce(dateSellStat, 700);
    const debouncedDateGoodsStat = useDebounce(dateGoodsStat, 700);
    const debouncedDateUserStat = useDebounce(dateUserStat, 700);

    const { data: d_newpost, isLoading: l_newpost } = useQuery({
        queryKey: ['admin-get-new-post', { limit: 7, page: 1, sort_field: 'updated_at', sort: 'desc' }],
        queryFn: fetchPost,
        refetchOnWindowFocus: false,
        staleTime: 10 * 60 * 1000,
        gcTime: 15 * 60 * 1000,
    });

    const { data: recentOrder, isLoading: l_recentOrder } = useQuery({
        queryKey: ['admin-get-recent-order', { limit: 7, page: 1, sort_field: 'updated_at', sort: 'desc' }],
        queryFn: fetchListOrders,
        refetchOnWindowFocus: false,
        staleTime: 10 * 60 * 1000,
        gcTime: 15 * 60 * 1000,
    });

    const { data: data_statistics, isLoading: l_statistics } = useQuery({
        queryKey: ['admin-get-statistics', { ...debouncedRangeStat }],
        queryFn: fetchStatistics,
        refetchOnWindowFocus: false,
        staleTime: 10 * 60 * 1000,
        gcTime: 15 * 60 * 1000,
    });

    const { data: data_stat_order, isLoading: l_stat_order } = useQuery({
        queryKey: ['admin-get-stat_order', { ...debouncedTimeOrderStat }],
        queryFn: fetchStatOrder,
        refetchOnWindowFocus: false,
        staleTime: 10 * 60 * 1000,
        gcTime: 15 * 60 * 1000,
    });

    const { data: data_stat_post, isLoading: l_stat_post } = useQuery({
        queryKey: ['admin-get-stat_post', { start: debouncedDatePostStat, end: debouncedDatePostStat }],
        queryFn: fetchStatPost,
        refetchOnWindowFocus: false,
        staleTime: 10 * 60 * 1000,
        gcTime: 15 * 60 * 1000,
    });

    const { data: data_stat_sells, isLoading: l_stat_sells } = useQuery({
        queryKey: ['admin-get-stat_sells', { start: debouncedDateSellStat, end: debouncedDateSellStat }],
        queryFn: fetchStatSells,
        refetchOnWindowFocus: false,
        staleTime: 10 * 60 * 1000,
        gcTime: 15 * 60 * 1000,
    });

    const { data: data_stat_goods, isLoading: l_stat_goods } = useQuery({
        queryKey: ['admin-get-stat_goods', { start: debouncedDateGoodsStat, end: debouncedDateGoodsStat }],
        queryFn: fetchStatGoods,
        refetchOnWindowFocus: false,
        staleTime: 10 * 60 * 1000,
        gcTime: 15 * 60 * 1000,
    });

    const { data: data_stat_user, isLoading: l_stat_user } = useQuery({
        queryKey: ['admin-get-stat_user', { start: debouncedDateUserStat, end: debouncedDateUserStat }],
        queryFn: fetchStatUser,
        refetchOnWindowFocus: false,
        staleTime: 10 * 60 * 1000,
        gcTime: 15 * 60 * 1000,
    });

    const { data: dt_prd, isLoading: ld_prd } = useQuery({
        queryKey: ['admin-get-products', { page: 1, limit: 5 }],
        queryFn: fetchListProducts,
        refetchOnWindowFocus: false,
        staleTime: 10 * 60 * 1000,
        gcTime: 15 * 60 * 1000,
    });

    useEffect(() => {
        let completed: number[] = [];
        let cancelled: number[] = [];
        let day: string[] = [];

        if (data_stat_order?.success) {
            data_stat_order.data.data.map((item: any) => {
                completed.push(item.completed);

                const failed = item.returned + item.failed + item.canceled;
                cancelled.push(failed);
                day.push(item.day);
            });

            console.log({ completed, cancelled, day });

            setStatOrder({ completed, cancelled, day });
        }
    }, [l_stat_order, data_stat_order?.data]);

    useEffect(() => {
        let expenses: number[] = [];
        let profit: number[] = [];
        let revenue: number[] = [];
        let date: string[] = [];
        if (data_statistics?.success) {
            data_statistics.data.details.map((item: any) => {
                expenses.push(item.data.expenses);
                profit.push(item.data.profit);
                revenue.push(item.data.revenue);

                const d = new Date(item.date);
                const day = d.getDate() - 1;
                const month = d.getMonth() + 1;
                date.push(`${day}/${month}`);
            });
        }

        // console.log({ expenses, profit, revenue, date });

        setStatistics({ expenses, profit, revenue, date });
    }, [l_statistics]);

    const renderTable = () => {
        const col = ['Oder Id', 'Customer', 'Amount', 'Discount', 'Status'];

        let rows: any = [{ data: [] }];

        if (recentOrder && recentOrder.success) {
            rows = recentOrder.data.map((item: any) => {
                const stus = item.status;
                return {
                    data: [
                        item.id,
                        <div className="flex items-center gap-x-2 overflow-hidden">
                            <Image
                                className="size-9 flex-shrink-0 rounded-full"
                                src={buildImageUrl(item.user.avatar)}
                            />
                            <span className="truncate">{item.user.name}</span>
                        </div>,
                        <div className="max-w-[200px] truncate">{formatNumber(item.total_price)}</div>,
                        '0%',
                        <Status
                            type={
                                stus === 'completed'
                                    ? 'Paid'
                                    : stus === 'pending' || stus === 'processing'
                                      ? 'Processing'
                                      : stus === 'canceled'
                                        ? 'Cancelled'
                                        : 'Fail'
                            }
                            text={item.status}
                        />,
                    ],
                    action: (e: any) => {
                        if (!e.target.dataset.checkbox) {
                            // navigate(`${config.routes.admin.products}/${item.slug}`);
                        } else {
                            console.log(2);
                        }
                    },
                };
            });
        }
        // return 1;/
        return <Table col={col} rows={rows} className="table-dashboard" />;
    };

    return (
        <div className="mx-[25px]">
            <h1 className="mt-[25px]">
                <span className="text-[#3C3C3C]">Home</span>
                <span className="font-medium text-[#000]"> / </span>
                <span className="font-medium text-[#2876FC]">Dashboard</span>
            </h1>
            <div
                className={cn(
                    'mt-[44px] grid grid-cols-1 gap-x-[15.47px] gap-y-[35px]',
                    'm-450:grid-cols-2',
                    'md:grid-cols-4',
                )}
            >
                <div className="relative h-[150px] w-full rounded-md border-[0.5px] border-[#A0C2FC] bg-white">
                    <div className="flex h-full w-full flex-col justify-center px-[13px]">
                        <CalendarComp
                            fnCb={(date) => {
                                setDateSellStat(date);
                            }}
                            date={dateSellDef}
                            className="mb-3"
                        />
                        <h4>Total Sells</h4>
                        <p className="my-[8.5px] text-[20px] font-semibold">
                            {formatCurrency(data_stat_sells?.data?.revenue)}
                        </p>
                        <Link
                            to={''}
                            className="text-sm underline-offset-0 transition-all hover:text-[#206cff] hover:underline hover:underline-offset-2"
                        >
                            Detail
                        </Link>
                    </div>
                    <div className="absolute -top-[25px] right-[38px] flex size-[50px] items-center justify-center rounded-full border border-[#A0C2FC] bg-[#CCDFFF]">
                        <HandWithCoin className="text-[#2876FC]" />
                    </div>
                    <div className="absolute bottom-[14px] right-[13px] size-[100px]">
                        <p className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 text-[27.5px] font-medium text-[#2876FC]">
                            {data_stat_sells?.data?.percentage}%
                        </p>
                        <DoughnutChart per={data_stat_sells?.data?.percentage} />
                    </div>
                </div>
                <div className="relative h-[150px] w-full rounded-md border-[0.5px] border-[#A2FF94] bg-white">
                    <div className="flex h-full w-full flex-col justify-center px-[13px]">
                        <CalendarComp
                            fnCb={(date) => {
                                setDateGoodsStat(date);
                            }}
                            date={dateGoodsDef}
                            className="mb-3"
                        />
                        <h4>Sold Goods</h4>
                        <p className="my-[8.5px] text-[20px] font-semibold">{data_stat_goods?.data?.goods}</p>
                        <Link
                            to={''}
                            className="text-sm underline-offset-0 transition-all hover:text-[#206cff] hover:underline hover:underline-offset-2"
                        >
                            Detail
                        </Link>
                    </div>
                    <div className="absolute -top-[25px] right-[38px] flex size-[50px] items-center justify-center rounded-full border border-[#A2FF94] bg-[#EEFFEB]">
                        <CartOutIcon className="text-[#78FF62]" />
                    </div>
                    <div className="absolute bottom-[14px] right-[13px] size-[100px]">
                        <p className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 text-[27.5px] font-medium text-[#78FF62]">
                            {data_stat_goods?.data?.percentage}%
                        </p>
                        <DoughnutChart
                            per={data_stat_goods?.data?.percentage}
                            color="#78FF62"
                            className="drop-shadow-[0_0_10px_#78FF62]"
                        />
                    </div>
                </div>
                <div className="relative h-[150px] w-full rounded-md border-[0.5px] border-[#FFDC67] bg-white">
                    <div className="flex h-full w-full flex-col justify-center px-[13px]">
                        <CalendarComp
                            fnCb={(date) => {
                                setDatePostStat(date);
                            }}
                            date={datePostDef}
                            className="mb-3"
                        />
                        <h4>New News</h4>
                        <p className="my-[8.5px] text-[20px] font-semibold">{data_stat_post?.data?.posts}</p>
                        <Link
                            to={''}
                            className="text-sm underline-offset-0 transition-all hover:text-[#206cff] hover:underline hover:underline-offset-2"
                        >
                            Detail
                        </Link>
                    </div>
                    <div className="absolute -top-[25px] right-[38px] flex size-[50px] items-center justify-center rounded-full border border-[#FFDC67] bg-[#FFF3CC]">
                        <PostIcon className="text-[#FFD64F]" />
                    </div>
                    <div className="absolute bottom-[14px] right-[13px] size-[100px]">
                        <p className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 text-[27.5px] font-medium text-[#FFD64F]">
                            {data_stat_post?.data?.percentage}%
                        </p>
                        <DoughnutChart
                            per={data_stat_post?.data?.percentage}
                            color="#FFD64F"
                            className="drop-shadow-[0_0_10px_#FFD64F]"
                        />
                    </div>
                </div>
                <div className="relative h-[150px] w-full rounded-md border-[0.5px] border-[#A0C2FC] bg-white">
                    <div className="flex h-full w-full flex-col justify-center px-[13px]">
                        <CalendarComp
                            fnCb={(date) => {
                                setDateUserStat(date);
                            }}
                            date={dateUserDef}
                            className="mb-3"
                        />
                        <h4>New Users</h4>
                        <p className="my-[8.5px] text-[20px] font-semibold">{data_stat_user?.data?.new_users}</p>
                        <Link
                            to={''}
                            className="text-sm underline-offset-0 transition-all hover:text-[#206cff] hover:underline hover:underline-offset-2"
                        >
                            Detail
                        </Link>
                    </div>
                    <div className="absolute -top-[25px] right-[38px] flex size-[50px] items-center justify-center rounded-full border border-[#A0C2FC] bg-[#CCDFFF]">
                        <HandWithCoin className="text-[#2876FC]" />
                    </div>
                    <div className="absolute bottom-[14px] right-[13px] size-[100px]">
                        <p className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 text-[27.5px] font-medium text-[#2876FC]">
                            {data_stat_user?.data?.percentage}%
                        </p>
                        <DoughnutChart per={data_stat_user?.data?.percentage} />
                    </div>
                </div>
            </div>

            <div className={cn('mt-[32px] grid grid-cols-1 gap-x-[16.5px]', 'md:grid-cols-[782fr_420fr]')}>
                {/* <div className="mt-[32px] grid grid-cols-[782fr_420fr] gap-x-[16.5px]"> */}
                <div className="overflow-x-hidden">
                    <div className="rounded-[6px] bg-white px-[2px] py-[24px]">
                        <div>
                            <div className="mb-[10px] flex items-center">
                                <h3 className="ml-[60px] mr-[10px] text-[25px] font-medium">Statistics</h3>
                                <DateRangeComp
                                    start={startProfit}
                                    end={endProfit}
                                    fnCb={(data) => {
                                        setRangeStat({
                                            start: data.startDate,
                                            end: data.endDate,
                                        });
                                    }}
                                />
                            </div>

                            <div className="flex *:ml-[40px]">
                                <div className="items-centr flex">
                                    <div className="size-[20px] rounded-full bg-[#2876FC]"></div>
                                    <div className="ml-[18px] mt-[4px] text-[18px]">
                                        <p className="leading-[1]">Revenue</p>
                                        <p className="mt-[10px] text-right text-[18px]">
                                            {formatCurrency(data_statistics?.data?.total?.revenue)}
                                        </p>
                                    </div>
                                </div>

                                <div className="items-centr flex">
                                    <div className="size-[20px] rounded-full bg-[#FFD64F]"></div>
                                    <div className="ml-[18px] mt-[4px] text-[18px]">
                                        <p className="leading-[1]">Expenses</p>
                                        <p className="mt-[10px] text-right text-[18px]">
                                            {formatCurrency(data_statistics?.data?.total?.expenses)}
                                        </p>
                                    </div>
                                </div>

                                <div className="items-centr flex">
                                    <div className="size-[20px] rounded-full bg-[#A2FF94]"></div>
                                    <div className="ml-[18px] mt-[4px] text-[18px]">
                                        <p className="leading-[1]">Profits</p>
                                        <p className="mt-[10px] text-right text-[18px]">
                                            {formatCurrency(data_statistics?.data?.total?.profit)}
                                        </p>
                                    </div>
                                </div>
                            </div>
                        </div>

                        <div className="max-w-full *:!h-[389px] *:!max-w-full">
                            <BarChart data={statistics} />
                        </div>
                    </div>

                    <div className="my-[20px] rounded-[6px] bg-white px-[20px] py-6">
                        <h3 className="mb-[12px] text-xl font-medium">Recent Order</h3>
                        <div className="max-h-[390px] w-full !overflow-x-auto scroll-2">{renderTable()}</div>
                    </div>
                </div>

                {/*  */}
                <div className="overflow-hidden">
                    <div className="rounded-[6px] bg-white px-[7px] py-[24px]">
                        <div className="*:py-1">
                            <h2 className="ml-[33px] text-xl font-medium">Weekly Orders Chart</h2>

                            <div
                                className={cn(
                                    'mb-2 ml-[33px] flex h-[30px] w-max items-center justify-between rounded-[11px] bg-[#F3F4F6] px-[10px]',
                                )}
                            >
                                <button
                                    onClick={() => {
                                        if (timeOrderStat.week_num <= 0) {
                                            const year = timeOrderStat.year - 1;
                                            const firstDay = new Date(`${year}-01-01`);
                                            const weeksInYear = getISOWeeksInYear(firstDay);
                                            setTimeOrderStat({
                                                week_num: weeksInYear,
                                                year,
                                                maxWeeks: weeksInYear,
                                            });
                                        } else {
                                            setTimeOrderStat((prev) => {
                                                return { ...prev, week_num: prev.week_num - 1 };
                                            });
                                        }
                                    }}
                                    className="flex size-[15px] items-center justify-center rounded-[2px] hover:bg-[#a8a8a8]"
                                >
                                    <PrevIcon className="h-[7px] w-[12px] text-[#474747]" />
                                </button>
                                <p className={cn('mx-2 text-[14px] font-normal')}>
                                    {`tuần thứ ${timeOrderStat.week_num} - năm ${timeOrderStat.year}`}
                                </p>
                                <button
                                    onClick={() => {
                                        if (timeOrderStat.week_num >= timeOrderStat.maxWeeks + 1) {
                                            const year = timeOrderStat.year + 1;
                                            const firstDay = new Date(`${year}-01-01`);
                                            const weeksInYear = getISOWeeksInYear(firstDay);
                                            setTimeOrderStat({ week_num: 1, year: year, maxWeeks: weeksInYear });
                                        } else {
                                            setTimeOrderStat((prev) => {
                                                return { ...prev, week_num: prev.week_num + 1 };
                                            });
                                        }
                                    }}
                                    className="flex size-[15px] items-center justify-center rounded-[2px] hover:bg-[#a8a8a8]"
                                >
                                    <NextIcon className="h-[7px] w-[12px] text-[#474747]" />
                                </button>
                            </div>
                            <div className="ml-5 flex items-center">
                                <div className="mr-1 h-[5px] w-[14.5px] bg-[#4BC0C0]"></div>
                                <p className="w-max">Completed Orders:</p>
                                <p className="font-xl ml-[10px] font-normal">
                                    {data_stat_order?.data?.total.completed}
                                </p>
                            </div>
                            <div className="ml-5 flex items-center !pb-4">
                                <div className="mr-1 h-[5px] w-[14.5px] bg-[#DB7590]"></div>
                                <p className="w-[130px]">Cancelled Orders:</p>
                                <p className="font-xl ml-[10px] font-normal">
                                    {!!(
                                        data_stat_order?.data?.total.returned +
                                        data_stat_order?.data?.total.canceled +
                                        data_stat_order?.data?.total.failed
                                    ) &&
                                        data_stat_order?.data?.total.returned +
                                            data_stat_order?.data?.total.canceled +
                                            data_stat_order?.data?.total.failed}
                                </p>
                            </div>
                        </div>
                        <div className="max-w-full *:!h-[169px] *:!max-w-full">
                            <LineChart data={statOrder} />
                        </div>
                    </div>
                    <div className="my-[20px] flex max-h-[668px] flex-col rounded-[6px] bg-white py-[24px] pl-6 pr-5">
                        <h2 className="text-[20px] font-[450]">News</h2>
                        <div className="pr-1 scroll-2">
                            {d_newpost?.data?.map((item: any) => {
                                return (
                                    <div key={item.id} className="relative">
                                        <div className="absolute left-1 top-1 rounded-full bg-blue-400 px-2 py-1 text-[14px] font-light text-white">
                                            {item.status}
                                        </div>
                                        <CardPost
                                            data={{
                                                user: {
                                                    name: item.user.name,
                                                    slug: item.user.slug,
                                                    id: item.user.id,
                                                },
                                                paragraph: item.content,
                                                title: item.title,
                                                date: item.updated_at,
                                                image: item.thumbnail,
                                            }}
                                            className="mt-[20px]"
                                            // to={`${config.routes.client.blog[0]}/${item.slug}`}
                                        />
                                    </div>
                                );
                            })}
                        </div>
                    </div>
                </div>
            </div>

            <div className="rounded-[6px] bg-white px-4 py-6">
                <h3 className="mb-[12px] text-xl font-medium">Top Products</h3>
                <div
                    className={cn(
                        'grid grid-cols-1 gap-x-[19px] gap-y-[14px]',
                        'm-450:grid-cols-2',
                        'm-540:grid-cols-3',
                        'sm:grid-cols-4',
                        'lg:grid-cols-5',
                    )}
                >
                    {dt_prd?.data?.map((item: any) => (
                        <ProductCard
                            to={item.slug}
                            key={item.id}
                            data={{
                                id: item.id,
                                title: item.name,
                                price: item.price,
                                discount: item.discount,
                                sold: '100',
                                rating: !!item.rating ? item.rating : 0,
                                colors: !!item?.product_colors ? item?.product_colors.map((ii: any) => ii.colors) : [],
                                image: buildImageUrl(item.product_colors?.[0]?.images?.[0]),
                            }}
                        />
                    ))}

                    {/* <ProductCard
                        data={{ title: '', price: '1' }}
                        className="border-[0.5px] border-[#E2E7F1] bg-slate-200 bg-opacity-20"
                    />
                    <ProductCard
                        data={{ title: '', price: '1' }}
                        className="border-[0.5px] border-[#E2E7F1] bg-slate-200 bg-opacity-20"
                    />
                    <ProductCard
                        data={{ title: '', price: '1' }}
                        className="border-[0.5px] border-[#E2E7F1] bg-slate-200 bg-opacity-20"
                    />
                    <ProductCard
                        data={{ title: '', price: '1' }}
                        className="border-[0.5px] border-[#E2E7F1] bg-slate-200 bg-opacity-20"
                    />
                    <ProductCard
                        data={{ title: '', price: '1' }}
                        className="border-[0.5px] border-[#E2E7F1] bg-slate-200 bg-opacity-20"
                    /> */}
                </div>
            </div>
        </div>
    );
}

export default memo(Dashboard);
