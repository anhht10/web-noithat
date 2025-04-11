import config from '~/config';
import Home from '../pages/Home/Home';
import DefaultLayout from '../layouts/DefaultLayout';
import Shop from '../pages/Shop/Shop';
import ProductDetail from '../pages/Shop/Product/Detail';
import Test from '~/Test/Test';
import BlogLayout from '../layouts/components/BlogLayout';
import Blog from '../pages/Blog/Blog';
import DetailBlog from '../pages/Blog/DetailBlog';
import SignIn from '../pages/Auth/SignIn';
import SignUp from '../pages/Auth/SignUp';
import AuthLayout from '../layouts/AuthLayout';
import Cart from '../pages/CartPage/Cart';
import Profile from '../pages/Profile/pages/Profile';
import Order from '../pages/Profile/pages/Order/Order';
import LayoutOrder from '../pages/Profile/pages/Order/LayoutOrder';
import Pending from '../pages/Profile/pages/Order/Pending';
import Review from '../pages/Profile/pages/Review/Review';
import Room from '../pages/Room/Room';
import RoomDetail from '../pages/Room/RoomDetail';
import NotFound from '~/pages/Error/404';

import MeBlog from '~/client/pages/Profile/pages/Blog/Blog';
import FindAccount from '../pages/Auth/Verify/FindAccountPage';
import AuthLayout1 from '../layouts/AuthLayout/AuthLayout1';
import Recover from '../pages/Auth/Verify/Recover';
import Canceled from '../pages/Profile/pages/Order/Canceled';
import Completed from '../pages/Profile/pages/Order/Completed';
import Returned from '../pages/Profile/pages/Order/Returned';
import Failed from '../pages/Profile/pages/Order/Failed';

interface RouteTypes {
    path: string;
    component: React.ComponentType;
    layout?: React.ComponentType;
    children?: RouteTypes[];
}

export const Routes: RouteTypes[] = [
    { path: config.routes.client.home, component: Home, layout: DefaultLayout },
    { path: config.routes.client.signin, component: SignIn, layout: AuthLayout },
    { path: config.routes.client.signup, component: SignUp, layout: AuthLayout },
    { path: config.routes.client.identify, component: FindAccount, layout: AuthLayout1 },
    { path: config.routes.client.recover, component: Recover, layout: AuthLayout1 },
    { path: config.routes.client.shop, component: Shop, layout: DefaultLayout },
    { path: config.routes.client.product_detail[1], component: ProductDetail, layout: DefaultLayout },
    {
        path: config.routes.client.blog[0],
        component: BlogLayout,
        layout: DefaultLayout,
        children: [
            { path: config.routes.client.blog[0], component: Blog },
            { path: config.routes.client.blog[1], component: DetailBlog },
        ],
    },
    { path: config.routes.client.cart, component: Cart, layout: DefaultLayout },
    // profile
    { path: config.routes.client.meprofile, component: Profile, layout: DefaultLayout },
    {
        path: config.routes.client.meorder[0],
        component: LayoutOrder,
        layout: DefaultLayout,
        children: [
            { path: config.routes.client.meorder[0], component: Order },
            { path: config.routes.client.meorder[2], component: Pending },
            { path: config.routes.client.meorder[5], component: Canceled },
            { path: config.routes.client.meorder[4], component: Completed },
            { path: config.routes.client.meorder[7], component: Returned },
            { path: config.routes.client.meorder[6], component: Failed },
        ],
    },

    { path: config.routes.client.review, component: Review, layout: DefaultLayout },

    { path: config.routes.client.meblog[0], component: MeBlog, layout: DefaultLayout },

    // room
    {
        path: config.routes.client.room[0],
        component: Room,
        layout: DefaultLayout,
    },
    {
        path: config.routes.client.room[1],
        component: RoomDetail,
        layout: DefaultLayout,
    },

    { path: '/test', component: Test },
    { path: config.routes.client[404], component: NotFound },
];
