import { memo, useEffect, useRef, useState } from 'react';
import { Calendar } from 'react-date-range';
import { format } from 'date-fns';
import 'react-date-range/dist/styles.css';
import 'react-date-range/dist/theme/default.css';
import { cn } from '~/utils/cn';

interface Props {
    fnCb?: (data: any) => void;
    className?: string;
    date?: Date;
}
function CalendarComp({ fnCb = () => {}, className, date = new Date() }: Props) {
    const [calendar, setCalendar] = useState<Date>(date);
    const [isOpen, setIsOpen] = useState(false);
    const refCalendar = useRef<HTMLInputElement>(null);

    console.log('logdate', date);

    useEffect(() => {
        document.addEventListener(
            'click',
            (event) => {
                if (refCalendar.current && !refCalendar.current.contains(event.target as Node)) {
                    setIsOpen(false);
                }
            },
            true,
        );

        document.addEventListener(
            'keydown',
            (event) => {
                if (event.key === 'Escape') {
                    setIsOpen(false);
                }
            },
            true,
        );
    }, []);

    const handleSelect = (date: Date) => {
        setCalendar(date);
        fnCb(new Date(format(date, 'yyyy-MM-dd')));
    };

    return (
        <div className={cn('w-max border px-2 pb-1 pt-[7px]', className)}>
            <div
                onClick={() => {
                    setIsOpen(true);
                }}
                className="text-black"
            >
                {format(calendar, 'dd-MM-yyyy')}
            </div>
            <div className="absolute -right-3 z-10 shadow-[0_2px_12px_rgba(0,0,0,0.12)]" ref={refCalendar}>
                {isOpen && <Calendar date={calendar} onChange={handleSelect} />}
            </div>
        </div>
    );
}

export default memo(CalendarComp);
