import { cn } from '~/utils/cn';

interface Props {
    type?: 'Paid' | 'Cancelled' | 'Fail' | 'Processing' | 'Undefined';
    className?: string;
    text?: string;
}

function Status({ type = 'Undefined', className, text }: Props) {
    let bgColor;
    let txtColor;

    switch (type) {
        case 'Paid':
            bgColor = 'bg-[#DCF4F0]';
            txtColor = 'text-[#09AD95]';
            break;
        case 'Cancelled':
            bgColor = 'bg-[#FFEBEB]';
            txtColor = 'text-[#FF6767]';
            break;
        case 'Fail':
            bgColor = 'bg-[#DDC7C9]';
            txtColor = 'text-[#C82333]';
            break;
        case 'Processing':
            bgColor = 'bg-[#CACEEC]';
            txtColor = 'text-[#6176FE]';
            break;
        default:
            bgColor = 'bg-[#bababa]';
            txtColor = 'text-[#5e5e5e]';
            break;
    }

    return (
        <div className={cn(bgColor, 'w-fit cursor-pointer select-none rounded-[6px] px-[6px] pb-[3.2px] pt-1')}>
            <p className={cn(txtColor, 'text-center')}>{!!text ? text : type}</p>
        </div>
    );
    // return <div className={cn(type === 'Paid' ? 'bg-green-100' : type === 'Cancelled' ? 'bg-red-500' : 'bg-red-100')}>hi</div>;
}

export default Status;
