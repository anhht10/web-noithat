import { cn } from '~/utils/cn';
import Button from '../Button/Button';
import Image from '../Image';

interface Props {
    user: {
        avatar?: string;
        name?: string;
    };
    value?: string;
    onChange?: (e: any) => void;
    className?: {
        image?: string;
        text?: string;
    };
    isReply?: boolean;
    onCancel?: () => void;
    onSend?: (content: string) => void;
    placeholder?: string;
}

function InputComment({
    user,
    value = '',
    onChange = (e) => {},
    className,
    isReply = false,
    onCancel = () => {},
    onSend = () => {},
    placeholder = 'Comments...',
}: Props) {
    return (
        <div className="group bg-white">
            <div className="flex">
                <div className={cn('mr-3 size-[42px] shrink-0', className?.image)}>
                    <Image className="rounded-full" src={user?.avatar} />
                </div>
                <div
                    className={cn(
                        'relative mt-1 flex-1',
                        'before:absolute before:bottom-[3.65px] before:right-1/2 before:h-[1.5px] before:w-0 before:translate-x-[calc(50%-1px)] before:bg-gray-600 before:transition-all before:content-[""]',
                        'group-focus-within:before:w-full',
                        className?.text,
                    )}
                >
                    <textarea
                        placeholder={placeholder}
                        rows={1}
                        value={value}
                        onChange={(e) => {
                            onChange(e);
                        }}
                        onInput={(e) => {
                            const t = e.target as HTMLTextAreaElement;
                            t.style.height = 'auto';
                            const currentHeight = t.scrollHeight;
                            t.style.height = `${currentHeight}px`;
                        }}
                        className="w-full resize-none overflow-hidden border-b border-gray-500 bg-white px-2 py-3 outline-none"
                    ></textarea>
                </div>
            </div>
            <div
                className={cn('h-0 overflow-hidden text-right group-focus-within:h-auto', {
                    '!h-auto': value!.length > 0 || isReply,
                })}
            >
                <Button
                    onClick={onCancel}
                    className="ml-3 rounded-full px-3 pb-[4px] pt-[8px] text-[15px] text-black hover:bg-black/30 hover:text-white"
                >
                    Cancal
                </Button>
                <Button
                    onClick={() => {
                        onSend(value);
                    }}
                    disabled={value === ''}
                    primary
                    className="ml-3 rounded-full bg-[#6D9BFF] px-3 pb-[4px] pt-[8px] text-[15px] hover:bg-[#5087ff]"
                >
                    Send
                </Button>
            </div>
        </div>
    );
}

export default InputComment;
