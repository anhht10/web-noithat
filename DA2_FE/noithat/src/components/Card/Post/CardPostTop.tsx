import { Link, useNavigate } from 'react-router-dom';
import PostService from '~/client/services/PostService';
import { EyeIcon, MsgIcon } from '~/components/Icons';
import Image from '~/components/Image';
import config from '~/config';
import useMutationHook from '~/hooks/useMutationHook';
import { cn } from '~/utils/cn';
import Skeleton from 'react-loading-skeleton';
import 'react-loading-skeleton/dist/skeleton.css';

export interface Data {
    id?: number;
    slug?: string;
    title: string;
    paragraph?: string;
    views?: string | number;
    comments?: string | number;
    image?: string;
    author?: {
        id: Number;
        slug?: string;
        name: string;
    };
    date: string;
}

interface Props {
    to?: string;
    className?: string;
    data: Data;
    setP?: boolean;
    allowIncrease?: boolean;
}

function PostCardTop({ to = '1', className, data, setP = true, allowIncrease = false }: Props) {
    const navigate = useNavigate();

    const paragraph = (data?: string) => {
        if (setP) {
            if (!!data) {
                const doc = new DOMParser().parseFromString(data, 'text/html');
                const frtParagraph = doc.querySelector('p');
                const p = frtParagraph ? frtParagraph.textContent?.trim() : null;

                if (!!p) {
                    return p;
                } else {
                    return '';
                }
            }
            return '';
        }

        return data;
    };

    const mutation = useMutationHook(async (id: number) => PostService.incrementViews(id));

    return (
        <div
            className={cn('flex flex-col overflow-hidden rounded-[6px] bg-white', className)}
            onClick={() => {
                if (allowIncrease) {
                    if (!!data?.id) {
                        mutation.mutate(data.id);
                    }
                }
                if (to) {
                    navigate(`${config.routes.client.blog[0]}/${to}`);
                }
            }}
        >
            <Image src={data?.image} className="h-[248px] rounded-[6px]" />
            <div className="flex flex-1 flex-col px-2">
                <p className="mt-[10px] text-sm text-[#6A6A6A]">
                    {data?.date} | {/* <Link className="font-normal" to={`/${data?.author?.slug}`}> */}
                    <span className="font-normal">{data?.author?.name}</span>
                    {/* </Link> */}
                </p>
                <h4 className="text-base font-medium leading-[20px]">{!!data.title ? data.title : 'No title yet!!'}</h4>
                <p className="mb-[4px] line-clamp-4 text-justify text-[15px] leading-[18px]">
                    {paragraph(data?.paragraph)}
                </p>
                <div className="mb-2 mt-auto flex items-center text-primary">
                    <EyeIcon className="size-[16px]" />{' '}
                    <span className="ml-1 mr-4 mt-[1px] text-sm font-medium">{data.views ?? 0}</span>
                    <MsgIcon className="size-[16px]" />{' '}
                    <span className="ml-1 mt-[1px] text-sm font-medium">{data.comments ?? 0}</span>
                </div>
            </div>
        </div>
    );
}

const Loading = ({ className = '' }) => (
    <div className={cn('flex flex-col overflow-hidden rounded-[6px] bg-white', className)}>
        <div className="h-[248px] rounded-[6px]">
            <Skeleton className="h-full w-full" />
        </div>
        <div className="flex flex-1 flex-col px-2">
            <p className="mb-1 mt-[10px] flex text-sm text-[#6A6A6A]">
                <Skeleton height={'13.6'} width={120} /> | <Skeleton height={'13.6'} width={60} />
            </p>
            <Skeleton height={20} width={250} className="mb-2" />
            <Skeleton height={18} width={'100%'} className="mb-1" count={3} />

            <div className="mb-2 mt-3 flex items-center text-primary">
                <Skeleton height={16} width={32} className="mr-2" />
                <Skeleton height={16} width={32} />
            </div>
        </div>
    </div>
);

PostCardTop.Loading = Loading;

export default PostCardTop;
