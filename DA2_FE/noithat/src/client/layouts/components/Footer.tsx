import { Link } from 'react-router-dom';
import { images } from '~/assets/images';
import AccordionItem from '~/client/components/AccordionItem/AccordionItem';
import Button from '~/components/Button/Button';

import Lightbox from 'yet-another-react-lightbox';
import Counter from 'yet-another-react-lightbox/plugins/counter';
import Zoom from 'yet-another-react-lightbox/plugins/zoom';
import Thumbnails from 'yet-another-react-lightbox/plugins/thumbnails';
import 'yet-another-react-lightbox/plugins/counter.css';
import 'yet-another-react-lightbox/plugins/thumbnails.css';
import 'yet-another-react-lightbox/styles.css';

import {
    BOLIcon,
    FBstroke,
    Gmail,
    Location,
    Logo,
    Phone,
    Phone24Icon,
    SwipeCardIcon,
    TruckIcon,
} from '~/components/Icons';
import { memo, useState } from 'react';
import Image from '~/components/Image';
import { cn } from '~/utils/cn';

const imgs = [
    { src: images.banner },
    { src: images.bannerShop },
    { src: images.chair },
    { src: images.bgSlide },
    { src: images.blog },
    { src: images.post },
];
function Footer() {
    const [openlightbox, setOpenlightbox] = useState(false);

    return (
        // <></>
        <>
            <section className="bg-[#E8E4DF] py-[25px]">
                <div className={cn('mx-auto flex max-w-max-w-content flex-col px-3', 'md:flex-row')}>
                    <div className={cn('flex-1', 'md:w-[530px]')}>
                        <p className="mb-3 mt-[50px] text-xl font-normal">
                            Liên hệ với chúng tôi <br /> Để giải đáp các thắc mắc
                        </p>
                        <h3 className="text-[28px] font-medium">
                            <span className="text-[#F1A12D]">Liên hệ ngay </span> với chúng tôi để được tư vấn và giải
                            đáp các thắc mắc
                        </h3>
                        <div className="my-3">
                            <span>
                                phone: <a href="sms:+84857xxx1xx">+84 857 xxx 1xx</a>
                            </span>
                            <span className="mx-3 font-semibold text-primary">|</span>
                            <span>
                                email: <a href="mailto:anh@gmail.com">anh@gmail.com</a>
                            </span>
                        </div>
                        <Button primary className="p-[0.75rem_8rem] font-normal">
                            Contact
                        </Button>
                    </div>
                    <div className={cn('flex-1', 'md:w-[765px]')}>
                        <AccordionItem title="Tôi cần thiết kế thi công nhà ở thì cần bao nhiêu tiền?">
                            Tất nhiên, Avex thường có có các hợp đồng thiết kế – thi công riêng biệt. Sau khi ký kết hợp
                            đồng thiết kế và mang lại bản vẽ ưng ý cho khách hàng, việc thi công hay không hoàn toàn tùy
                            thuộc vào lựa chọn của quý khách. Nếu khách hàng đồng ý thi công, Avex sẽ đưa ra bảng báo
                            giá và hợp đồng để khách hàng tham khảo và ký kết.
                        </AccordionItem>
                        <AccordionItem title="Tôi cần thiết kế thi công nhà ở thì cần bao nhiêu tiền?">
                            Tất nhiên, Avex thường có có các hợp đồng thiết kế – thi công riêng biệt. Sau khi ký kết hợp
                            đồng thiết kế và mang lại bản vẽ ưng ý cho khách hàng, việc thi công hay không hoàn toàn tùy
                            thuộc vào lựa chọn của quý khách. Nếu khách hàng đồng ý thi công, Avex sẽ đưa ra bảng báo
                            giá và hợp đồng để khách hàng tham khảo và ký kết.
                        </AccordionItem>
                        <AccordionItem title="Tôi cần thiết kế thi công nhà ở thì cần bao nhiêu tiền?">
                            Tất nhiên, Avex thường có có các hợp đồng thiết kế – thi công riêng biệt. Sau khi ký kết hợp
                            đồng thiết kế và mang lại bản vẽ ưng ý cho khách hàng, việc thi công hay không hoàn toàn tùy
                            thuộc vào lựa chọn của quý khách. Nếu khách hàng đồng ý thi công, Avex sẽ đưa ra bảng báo
                            giá và hợp đồng để khách hàng tham khảo và ký kết.
                        </AccordionItem>
                        <AccordionItem title="Tôi cần thiết kế thi công nhà ở thì cần bao nhiêu tiền?">
                            Tất nhiên, Avex thường có có các hợp đồng thiết kế – thi công riêng biệt. Sau khi ký kết hợp
                            đồng thiết kế và mang lại bản vẽ ưng ý cho khách hàng, việc thi công hay không hoàn toàn tùy
                            thuộc vào lựa chọn của quý khách. Nếu khách hàng đồng ý thi công, Avex sẽ đưa ra bảng báo
                            giá và hợp đồng để khách hàng tham khảo và ký kết.
                        </AccordionItem>
                    </div>
                </div>
            </section>
            <footer
                style={{
                    backgroundImage: `linear-gradient(rgba(0, 0, 0, 0.4), rgba(0, 0, 0, 0.4)), url('${images.ft}')`,
                }}
            >
                <div
                    className={cn('grid grid-cols-1 gap-x-2 px-[102px] py-[50px]', 'sm:grid-cols-2', 'lg:grid-cols-4')}
                >
                    <div className="flex items-center">
                        <Phone24Icon className="h-[75px] w-[80px] text-[#bbb]" />
                        <div className="my-auto ml-[18px]">
                            <h4 className="text-lg font-semibold text-white">Phục vị 24/24</h4>
                            <Link
                                to={''}
                                className="text-[15px] text-[#bbb] underline underline-offset-2 transition-all hover:text-primary hover:underline-offset-4"
                            >
                                Xem thêm
                            </Link>
                        </div>
                    </div>
                    <div className="flex items-center">
                        <BOLIcon className="h-[86px] w-[82.45px] text-[#bbb]" />
                        <div className="my-auto ml-[18px]">
                            <h4 className="text-lg font-semibold text-white">Mua sắm online</h4>
                            <Link
                                to={''}
                                className="text-[15px] text-[#bbb] underline underline-offset-2 transition-all hover:text-primary hover:underline-offset-4"
                            >
                                Xem thêm
                            </Link>
                        </div>
                    </div>
                    <div className="flex items-center">
                        <SwipeCardIcon className="h-[86px] w-[82.45px] text-[#bbb]" />
                        <div className="my-auto ml-[18px]">
                            <h4 className="text-lg font-semibold text-white">Thanh toán online</h4>
                            <Link
                                to={''}
                                className="text-[15px] text-[#bbb] underline underline-offset-2 transition-all hover:text-primary hover:underline-offset-4"
                            >
                                Xem thêm
                            </Link>
                        </div>
                    </div>
                    <div className="flex items-center">
                        <TruckIcon className="h-[86px] w-[82.45px] text-[#bbb]" />
                        <div className="my-auto ml-[18px]">
                            <h4 className="text-lg font-semibold text-white">Vận chuyển free</h4>
                            <Link
                                to={''}
                                className="text-[15px] text-[#bbb] underline underline-offset-2 transition-all hover:text-primary hover:underline-offset-4"
                            >
                                Xem thêm
                            </Link>
                        </div>
                    </div>
                </div>
                <div
                    className={cn(
                        'grid grid-cols-1 gap-x-2 gap-y-5 bg-black/70 px-[102px] pb-[50px] pt-[30px] leading-[20px] text-white',
                        'sm:grid-cols-2',
                        'lg:grid-cols-4',
                    )}
                >
                    <div className="w-full">
                        <div className="mb-2 flex w-min flex-col items-center">
                            <Logo className="h-[45px]" />
                            <p className="mt-2 text-[8px] font-medium">Nội Thất AL</p>
                        </div>
                        <p className="font-light text-[#c5c5c5]">
                            Chúng tôi luôn đảm bảo cung cấp cho khách hàng các sản phẩm và dịch vụ tốt nhất
                        </p>
                        <div>
                            <FBstroke className="size-[28px] text-[#c5c5c5]" />
                        </div>
                    </div>
                    <div className="w-full">
                        <h1>Dịch vụ</h1>
                        <div className="mt-3 font-light text-[#c5c5c5]">
                            <p>Chính sách Bảo mật</p>
                            <p>Chính sách Giao hàng & Lắp đặt</p>
                            <p>Chính sách Đổi trả</p>
                            <p>Chính sách Bảo hành & Bảo trì</p>
                        </div>
                    </div>
                    <div className="w-full">
                        <h1 className="font-[450] text-white">Thông tin liên hệ</h1>
                        <div className="mt-3 flex">
                            <Location className="mr-3 size-[22px] shrink-0 text-[#ffcbae]" />
                            <p className="mt-[2px] font-light text-[#c5c5c5]">
                                Điện Ngọc, Điện Bàn, Quảng Nam, Vietnam
                            </p>
                        </div>
                        <div className="mt-3 flex">
                            <Phone className="mr-3 size-[22px] shrink-0 text-[#ffcbae]" />
                            <p className="mt-[2px] font-light text-[#c5c5c5]">(+84) 0839215110</p>
                        </div>
                        <div className="mt-3 flex">
                            <Gmail className="mr-3 size-[22px] shrink-0 text-[#ffcbae]" />
                            <p className="mt-[2px] font-light text-[#c5c5c5]">noithat@gmail.com</p>
                        </div>
                    </div>
                    <div className="w-full">
                        <h1 className="font-[450] text-white">hình ảnh</h1>
                        <div onClick={() => setOpenlightbox(true)} className="mt-3 grid grid-cols-3 gap-1">
                            {imgs.map((i, index) => {
                                return <Image key={index} className="transition-all hover:scale-110" src={i.src} />;
                            })}
                        </div>
                    </div>
                </div>
            </footer>

            <Lightbox
                plugins={[Counter, Zoom, Thumbnails]}
                counter={{ container: { style: { top: 0, bottom: 'unset' } } }}
                slides={imgs}
                open={openlightbox}
                close={() => setOpenlightbox(false)}
            />
        </>
    );
}

export default memo(Footer);
