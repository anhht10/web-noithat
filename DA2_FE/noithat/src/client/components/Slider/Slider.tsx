import { useEffect, useRef, useState } from 'react';
import ArrowLeft from '~/components/Icons/ArrowLeft';
import ArrowRight from '~/components/Icons/ArrowRight';
import styles from './slide.module.scss';
import { cnBind } from '~/utils/cn';

const cn = cnBind(styles);

interface Props {
    images: { id: number; url: string; color: number }[];
    colorSelected: number;
}
function Slider({ images, colorSelected }: Props) {
    // const [currentIndex, setCurrentIndex] = useState(0);
    const [bg, setBg] = useState(`url(${images?.[0]?.url})`);
    const slideref = useRef<HTMLDivElement>(null);

    const prevSlide = () => {
        if (slideref.current) {
            const items: any = slideref.current.querySelectorAll('.' + styles.item);
            setBg(items[0].style.backgroundImage);
            slideref.current.appendChild(items[0]);
        }
    };

    const nextSlide = () => {
        if (slideref.current) {
            const items = slideref.current.querySelectorAll('.' + styles.item);
            slideref.current.prepend(items[items.length - 1]);
        }
    };

    const goToSlide = (slideId: number) => {
        if (slideref.current) {
            const items = slideref.current.querySelectorAll('.' + styles.item);
            const clickedItem = Array.from(items).find((item) => item.getAttribute('data-id') === slideId.toString());
            if (clickedItem) {
                const secondItem = items[0];

                if (secondItem) {
                    slideref.current.insertBefore(clickedItem, secondItem);
                } else {
                    slideref.current.appendChild(clickedItem);
                }
            }
        }
    };

    useEffect(() => {
        const color = images.find((item) => item.color === colorSelected);
        if (!!color) {
            goToSlide(color.id);
        }
    }, [colorSelected]);

    return (
        <div style={{ backgroundImage: bg }} className={cn('container', 'group')}>
            <div ref={slideref} className={cn('slide')}>
                {images.map((image) => (
                    <div
                        onClick={() => goToSlide(image.id)}
                        key={image.id}
                        data-id={image.id}
                        style={{ backgroundImage: `url(${image.url})` }}
                        className={cn('item')}
                    >
                        {/* <div className={cn('content')}>
                            <div className={cn('name')}>Hi</div>
                            <div className={cn('des')}>KKK</div>
                        </div> */}
                    </div>
                ))}
            </div>
            <div
                onClick={prevSlide}
                className="absolute left-3 top-1/2 z-[11] hidden -translate-y-1/2 cursor-pointer rounded-full bg-black/20 p-2 text-2xl text-white hover:bg-white/75 hover:text-black group-hover:block"
            >
                <ArrowLeft className="size-[16px]" />
            </div>
            <div
                onClick={nextSlide}
                className="absolute right-3 top-1/2 z-[11] hidden -translate-y-1/2 cursor-pointer rounded-full bg-black/20 p-2 text-2xl text-white hover:bg-white/75 hover:text-black group-hover:block"
            >
                <ArrowRight className="size-[16px]" />
            </div>
        </div>
    );
}

export default Slider;
