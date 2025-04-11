import { memo, useEffect, useRef, useState } from 'react';
import { DateRange } from 'react-date-range';
import { subDays, format } from 'date-fns';
import 'react-date-range/dist/styles.css';
import 'react-date-range/dist/theme/default.css';

interface Props {
    fnCb?: (data: any) => void;
    start?: Date;
    end?: Date;
}

function DateRangeComp({ fnCb = () => {}, start = subDays(new Date(), 7), end = new Date() }: Props) {
    const [range, setRange] = useState<[{ [key: string]: any }]>([
        {
            startDate: start,
            endDate: end,
            key: 'selection',
        },
    ]);
    const [isOpen, setIsOpen] = useState(false);
    const refCalendar = useRef<HTMLInputElement>(null);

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

    return (
        <div className="w-max border p-2 pt-[11px]">
            <div className="relative">
                <div
                    onClick={() => {
                        setIsOpen(true);
                    }}
                    className="text-black"
                >
                    {`${format(range[0].startDate, 'dd-MM-yyyy')} đến ${format(range[0].endDate, 'dd-MM-yyyy')}`}
                </div>
                <div className="absolute -left-28 top-10 z-[100] border shadow-sm" ref={refCalendar}>
                    {isOpen && (
                        <DateRange
                            onChange={(item) => {
                                setRange([item.selection]);
                                fnCb({
                                    startDate: format(item.selection.startDate!, 'yyyy-MM-dd'),
                                    endDate: format(item.selection.endDate!, 'yyyy-MM-dd'),
                                });
                            }}
                            editableDateInputs={true}
                            moveRangeOnFirstSelection={false}
                            ranges={range}
                            months={2}
                            direction="horizontal"
                        />
                    )}
                </div>
            </div>
        </div>
    );
}

export default memo(DateRangeComp);
