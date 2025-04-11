import config from '~/config';
import Item from './Item';

function Nav() {
    return (
        <>
            <Item to={config.routes.client.meprofile}>Thông tin cá nhân</Item>
            <Item enable={false} to="-">
                Thông báo{' '}
            </Item>
            <Item to={config.routes.client.meorder[0]}>Đơn Hàng</Item>
            <Item enable={false} to="-">
                Thông tin thanh toán
            </Item>
            <Item enable={false} to="-">
                Sản phẩm yêu thích
            </Item>
            <Item to={config.routes.client.review}>Đánh giá sản phẩm</Item>
            <Item to={config.routes.client.meblog[0]}>Bài viết</Item>
        </>
    );
}

export default Nav;
