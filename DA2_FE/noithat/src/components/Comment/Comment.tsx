import Image from '../Image';
import { useEffect, useRef, useState } from 'react';
import { cn } from '~/utils/cn';
import { buildImageUrl, timeAgo } from '~/utils/function';

import Lightbox from 'yet-another-react-lightbox';
import Counter from 'yet-another-react-lightbox/plugins/counter';
import Zoom from 'yet-another-react-lightbox/plugins/zoom';
import Thumbnails from 'yet-another-react-lightbox/plugins/thumbnails';
import 'yet-another-react-lightbox/plugins/counter.css';
import 'yet-another-react-lightbox/plugins/thumbnails.css';
import 'yet-another-react-lightbox/styles.css';

import { StarIcon } from '../Icons';
import InputComment from './InputComment';
import { useAppSelector } from '~/redux/hooks';
import ArrowIcon from '../Icons/Arrow';

import Skeleton from 'react-loading-skeleton';
import 'react-loading-skeleton/dist/skeleton.css';

interface Props {
    data: {
        rating?: number;
        content: string;
        user: { id: number; name: string; avatar: string };
        time: string;
        images?: { src: string }[];
        isAdmin?: boolean;
        isAuthor?: boolean;
    };
    maxline?: number;
    children?: React.ReactNode;
    count?: number;
    canreply?: boolean;
    onReply?: (userId: Number | undefined, content: string) => void;
    className?: {
        image?: string;
        content?: string;
    };
}
function Comment({ data, maxline = 4, children, canreply = false, onReply = () => {}, className, count }: Props) {
    const user = useAppSelector((state) => state.user);
    const [txtComment, setTxtComment] = useState('');
    const [showInputReply, setShowInputReply] = useState(false);
    const [showReplies, setShowReplies] = useState(false);

    const [isExpanded, setIsExpanded] = useState(false);
    const [isTruncated, setIsTruncated] = useState(false);
    const [openlightbox, setOpenlightbox] = useState(false);
    const textRef = useRef<HTMLParagraphElement | null>(null);

    const checkIfTruncated = () => {
        const textElement = textRef.current;

        if (textElement) {
            const isTextOverflowing = textElement.scrollHeight > textElement.clientHeight;
            setIsTruncated(isTextOverflowing);
        }
    };

    useEffect(() => {
        checkIfTruncated();
    }, [data]);

    const toggleExpanded = () => {
        setIsExpanded(!isExpanded);
    };

    return (
        <>
            <div className="mb-[1px] flex">
                <div className={cn('mr-3 size-[28px] shrink-0', 'm-450:size-[38px]', className?.image)}>
                    <Image className="rou rounded-full" src={data.user.avatar} />
                </div>
                <div className="flex-1">
                    <div className="mt-1">
                        <span className="mr-2 mt-1 text-[16px] font-[450] text-[#2c2c2c]">{data.user.name}</span>
                        {data.isAdmin && <span className="mr-2 rounded-full bg-[#e5e7eb] p-1 text-[13px]">admin</span>}
                        {data.isAuthor && (
                            <span className="mr-2 rounded-full bg-[#e5e7eb] p-1 text-[13px]">author</span>
                        )}
                        <span className="text-[13px] font-normal text-[#606060]">{timeAgo(data.time)}</span>
                    </div>
                    <div>
                        {(!!data.rating || data.rating === 0) && (
                            <div className="mt-1 flex">
                                {[1, 2, 3, 4, 5].map((item) => (
                                    <StarIcon
                                        key={item}
                                        className={cn(
                                            'mr-[2px] h-[14px] w-[15px]',
                                            data?.rating! >= item ? 'text-[#BD7E23]' : 'text-[#e5e7eb]',
                                        )}
                                    />
                                ))}
                            </div>
                        )}
                        <p
                            ref={textRef}
                            style={{
                                WebkitBoxOrient: 'vertical',
                                WebkitLineClamp: isExpanded ? 'unset' : maxline,
                                display: '-webkit-box',
                                overflow: 'hidden',
                            }}
                            className={cn(
                                'mt-2 text-[14.3px] leading-[19px] text-[#2c2c2c]',
                                isExpanded ? '' : 'truncated-text',
                            )}
                        >
                            {data.content}
                        </p>
                        {isTruncated && (
                            <div>
                                <button
                                    onClick={toggleExpanded}
                                    className="mt-2 text-[14px] font-[340] text-blue-500 hover:underline"
                                >
                                    {isExpanded ? 'Thu gọn' : 'Xem thêm'}
                                </button>
                            </div>
                        )}
                        {!!data.images && data.images.length > 0 && (
                            <div className="mt-[10px] flex w-max overflow-hidden">
                                {/* <div className="mt-[10px] flex w-[416px] overflow-hidden *:mr-3"> */}
                                {data?.images?.slice(0, 3).map((item, key) => {
                                    return (
                                        <div
                                            onClick={() => {
                                                setOpenlightbox(true);
                                            }}
                                            key={key}
                                            className={cn(
                                                'mr-3 size-[74px] min-w-[74px] overflow-hidden rounded-[6px] border border-[#9f7a5f]',
                                                { 'hidden m-450:!flex': key === 2 },
                                            )}
                                        >
                                            <div className="flex w-full flex-col items-center justify-center">
                                                <div className="group relative h-full w-full">
                                                    <Image className="" src={item.src} />
                                                </div>
                                            </div>
                                        </div>
                                    );
                                })}
                                {data?.images.length >= 4 && (
                                    <div
                                        onClick={() => {
                                            setOpenlightbox(true);
                                        }}
                                        className="group relative flex size-[74px] min-w-[74px] overflow-hidden rounded-[6px] border border-[#9f7a5f] bg-black bg-opacity-25"
                                    >
                                        <div className="flex w-full flex-col items-center justify-center text-white">
                                            <div className="group relative h-full w-full">
                                                <Image className="" src={data.images[3].src} />
                                                <div className="absolute bottom-0 left-0 right-0 top-0 flex items-center justify-center bg-black bg-opacity-45 backdrop-blur-[1px]">
                                                    <div className="opacity-0 transition-all group-hover:opacity-100">
                                                        <p className="text-[14px]">Xem thêm</p>
                                                        <span className="absolute right-1 top-1 text-[12px]">
                                                            +{data?.images.length - 3}
                                                        </span>
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                )}
                            </div>
                        )}
                        {!!user.id && canreply && (
                            <>
                                <span
                                    onClick={() => setShowInputReply(true)}
                                    className="mb-[6px] inline-block cursor-pointer text-[12.4px] font-semibold hover:text-blue-700"
                                >
                                    Reply
                                </span>
                                {showInputReply && (
                                    <InputComment
                                        placeholder="Add a reply..."
                                        onSend={(value) => {
                                            onReply(user.id!, txtComment);
                                            setTxtComment('');
                                        }}
                                        onCancel={() => {
                                            setTxtComment('');
                                            setShowInputReply(false);
                                        }}
                                        isReply
                                        className={{ image: 'size-[28px]', text: 'w-full text-[15px] *:px-1 *:py-1' }}
                                        user={{
                                            avatar: buildImageUrl(user.avatar),
                                            name: user.name,
                                        }}
                                        value={txtComment}
                                        onChange={(e) => {
                                            setTxtComment(e.target.value);
                                        }}
                                    />
                                )}
                            </>
                        )}
                        {!!children && !!count && count > 0 && (
                            <div>
                                <button
                                    onClick={() => {
                                        setShowReplies(!showReplies);
                                    }}
                                    className="my-1 flex items-center rounded-full p-2 text-[15.5px] font-normal text-blue-600 hover:bg-blue-400 hover:bg-opacity-30 hover:text-blue-800"
                                >
                                    <ArrowIcon
                                        className={cn('mr-2 w-[12px] transition-all', {
                                            'rotate-180': showReplies,
                                        })}
                                    />
                                    {count} replies
                                </button>
                                {showReplies && children}
                            </div>
                        )}
                    </div>
                </div>
            </div>

            <Lightbox
                plugins={[Counter, Zoom, Thumbnails]}
                counter={{ container: { style: { top: 0, bottom: 'unset' } } }}
                slides={data.images}
                open={openlightbox}
                close={() => setOpenlightbox(false)}
            />
        </>
    );
}

const Loading = ({ className = '' }) => (
    <div className="mb-[1px] flex">
        <div className={cn('mr-3 size-[28px] shrink-0', 'm-450:size-[38px]', className)}>
            <Skeleton className="mr-[2px] size-full rounded-full" />
        </div>
        <div className="flex-1">
            <div className="mt-1 flex">
                <Skeleton height={16} width={70} className="mr-[2px] h-[14px] w-[15px]" />
                <Skeleton height={13} width={47} className="mr-[2px] mt-[2px] h-[14px] w-[15px]" />
            </div>
            <div>
                <div className="mb-[10px] mt-1 flex">
                    {[1, 2, 3, 4, 5].map((item) => (
                        <Skeleton key={item} height={15} width={15} className="mr-[2px] h-[14px] w-[15px]" />
                    ))}
                </div>
                <Skeleton height={19} width={300} count={2} className="mb-1" />
                <Skeleton height={19} width={150} className="mb-1" />

                <div className="mt-[10px] flex w-max overflow-hidden">
                    {/* <div className="mt-[10px] flex w-[416px] overflow-hidden *:mr-3"> */}
                    {[1, 2, 3].map((item) => {
                        return (
                            <div
                                key={item}
                                className={cn('mr-3 size-[74px] overflow-hidden rounded-[6px]', {
                                    'hidden m-450:!block': item === 2,
                                })}
                            >
                                <Skeleton className="h-full w-full" />
                            </div>
                        );
                    })}
                </div>
            </div>
        </div>
    </div>
);

Comment.Loading = Loading;

export default Comment;
