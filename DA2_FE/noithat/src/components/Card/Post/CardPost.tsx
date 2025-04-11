import { useNavigate } from 'react-router-dom';
import Image from '~/components/Image';
import { cn } from '~/utils/cn';
import { buildImageUrl, formatDate } from '~/utils/function';

import Skeleton from 'react-loading-skeleton';
import 'react-loading-skeleton/dist/skeleton.css';

interface Data {
    user: {
        name: string;
        slug: string;
        id: number;
    };
    paragraph?: string;
    title: string;
    date: string;
    image: string;
}

interface Props {
    data: Data;
    className?: string;
    to?: string;
}

function CardPost({ data, className, to }: Props) {
    const navigate = useNavigate();

    const paragraph = (data?: string) => {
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
    };

    return (
        <div
            onClick={() => {
                if (!!to) {
                    navigate(to);
                }
            }}
            className={cn('flex', className)}
        >
            <div className="h-[80px] w-[120px] flex-shrink-0">
                <Image src={buildImageUrl(data.image)} />
            </div>
            <div className="ml-3">
                <h3 className="line-clamp-1 text-[17px] font-normal">{data.title}</h3>
                <p className="my-[6px] truncate text-xs font-[360] text-[#6A6A6A]">
                    <span>{formatDate(data?.date)} </span>
                    &#8226; <span>{data.user.name}</span>
                </p>
                <p className="line-clamp-2 text-[15px] font-[360] leading-[17px] text-[#080808]">
                    {paragraph(data?.paragraph)}
                </p>
            </div>
        </div>
    );
}

const Loading = ({ className = '' }) => (
    <div className={cn('flex', className)}>
        <div className="h-[80px] w-[120px] flex-shrink-0">
            <Skeleton className="h-full w-full" />
        </div>
        <div className="ml-3">
            <Skeleton height={17} width={180} />
            <div className="my-[5px] flex text-xs font-[360] text-[#6A6A6A]">
                <Skeleton className="mr-1" height={12} width={80} />
                &#8226; <Skeleton className="ml-1" height={12} width={65} />
            </div>

            <Skeleton height={17} width={'100%'} className="mb-1" count={2} />
        </div>
    </div>
);

CardPost.Loading = Loading;

export default CardPost;
