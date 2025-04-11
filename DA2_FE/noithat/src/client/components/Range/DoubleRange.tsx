import { cnBind } from '~/utils/cn';
import style from './style.module.scss';
import { useEffect, useState } from 'react';
import SelectBox from '~/components/Select/SelectBox';
import { formatCurrencyShort } from '~/utils/function';

const cn = cnBind(style);

interface Props {
    min?: number;
    max: number;
    defaults?: [number, number];
    minGap?: number;
    onInputOne?: (data: number) => void;
    onInputTwo?: (data: number) => void;
    step?: number;
    listMin?: number[];
    listMax?: number[];
}

function DoubleRange({
    minGap = 0,
    min = 0,
    max,
    defaults = [0, 30],
    onInputOne = () => {},
    onInputTwo = () => {},
    step = 1,
    listMax = [],
    listMin = [],
}: Props) {
    const [sliderOneValue, setSliderOneValue] = useState(defaults[0]);
    const [sliderTwoValue, setSliderTwoValue] = useState(defaults[1]);

    const [maxOne, setMaxOne] = useState(min);
    const [maxTwo, setMaxTwo] = useState(max);

    const [sliderTrackStyle, setSliderTrackStyle] = useState('');

    useEffect(() => {
        updateSliderTrack();
    }, [sliderOneValue, sliderTwoValue]);

    const updateSliderTrack = () => {
        // const max = 100;
        const percent1 = (sliderOneValue / maxTwo) * 100;
        const percent2 = (sliderTwoValue / maxTwo) * 100;
        setSliderTrackStyle(
            `linear-gradient(to right, #dadae5 ${percent1}% , #3264fe ${percent1}% , #3264fe ${percent2}%, #dadae5 ${percent2}%)`,
        );
    };

    const handleSliderOneChange = (e: any) => {
        let newValue = parseInt(e.target.value);
        if (newValue > sliderTwoValue - minGap) {
            newValue = sliderTwoValue - minGap;
        }
        onInputOne(newValue);
        setSliderOneValue(newValue);
    };

    const handleSliderTwoChange = (e: any) => {
        let newValue = parseInt(e.target.value);
        if (newValue < sliderOneValue + minGap) {
            newValue = sliderOneValue + minGap;
        }
        setSliderTwoValue(newValue);
        onInputTwo(newValue);
    };

    return (
        <>
            <div className={cn('values')}>
                <span id="range1">{formatCurrencyShort(sliderOneValue, 3)}</span>
                <span> - </span>
                <span id="range2">{formatCurrencyShort(sliderTwoValue, 3)}</span>
            </div>
            <div className="">
                <div className={cn('slider-track')} style={{ background: sliderTrackStyle }}></div>
                <div className="absolute left-0 right-0 top-[34px] z-30 flex justify-between *:w-auto">
                    {/* <p>{formatCurrencyShort(min)}</p> */}
                    <SelectBox
                        value={formatCurrencyShort(maxOne)}
                        list_item={() => {
                            return (
                                <div className="">
                                    {listMin.map((number) => {
                                        return (
                                            <p
                                                key={number}
                                                onClick={() => {
                                                    setMaxOne(number);
                                                }}
                                                className="px-3 py-1 text-center hover:bg-[#e9e9e9]"
                                            >
                                                {number}
                                            </p>
                                        );
                                    })}
                                </div>
                            );
                        }}
                    />

                    <SelectBox
                        value={formatCurrencyShort(maxTwo)}
                        list_item={() => {
                            return (
                                <div className="">
                                    {listMax.map((number) => {
                                        return (
                                            <p
                                                key={number}
                                                onClick={() => {
                                                    setMaxTwo(number);
                                                }}
                                                className="px-3 py-1 text-center hover:bg-[#e9e9e9]"
                                            >
                                                {number}
                                            </p>
                                        );
                                    })}
                                </div>
                            );
                        }}
                    />
                </div>
                <input
                    step={step}
                    type="range"
                    className={cn('input')}
                    min={maxOne}
                    max={maxTwo}
                    id="slider-1"
                    value={sliderOneValue}
                    onChange={handleSliderOneChange}
                />
                <input
                    step={step}
                    className={cn('input')}
                    type="range"
                    min={maxOne}
                    max={maxTwo}
                    id="slider-2"
                    value={sliderTwoValue}
                    onChange={handleSliderTwoChange}
                />
            </div>
        </>
    );
}

export default DoubleRange;
