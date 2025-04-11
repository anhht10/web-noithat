import Tippy from '@tippyjs/react/headless';
import { cn } from '~/utils/cn';
import { ArrowBottom } from '../Icons';

interface Props {
    className?: { label?: string; box?: string; value?: string };
    list_item?: () => React.ReactNode;
    label?: string;
    error?: string;
    value?: string | null | number | undefined;
}

function SelectBox({ className, list_item = () => <></>, label, error, value }: Props) {
    return (
        <div className="w-full">
            <Tippy
                key={0}
                interactive
                trigger="click"
                placement="bottom"
                render={() => (
                    <div className="flex flex-col rounded-[6px] border bg-white py-2 pr-[1px]">
                        <div className="max-h-[300px] scroll-2">{list_item()}</div>
                    </div>
                )}
            >
                <div>
                    {!!label && (
                        <p className={cn('text-lg text-black', className?.label, { 'text-[#8f1100]': error })}>
                            {label}
                        </p>
                    )}
                    <div
                        className={cn(
                            'flex h-[30px] w-max items-center justify-between rounded-[11px] bg-[#F3F4F6] px-[10px]',
                            className?.box,
                        )}
                    >
                        <p className={cn('mr-2 text-[14px] font-normal', className?.value)}>
                            {!!value ? value : label}
                        </p>
                        <ArrowBottom className="h-[5.7px] w-[10.68px]" />
                    </div>
                </div>
            </Tippy>
        </div>
    );
}

export default SelectBox;
