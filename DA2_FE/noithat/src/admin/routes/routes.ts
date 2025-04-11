import config from '~/config';
import DefaultLayout from '../layouts/DefaultLayout';
import SignInLayout from '../layouts/SignInLayout';
import SignIn from '../pages/Signin/SignIn';
import Dashboard from '../pages/Dashboard/Dashboard';
import Test from '../../Test/Test';
import Products from '../pages/Product/Products';
import Users from '../pages/User/Users';
import UserDetail from '../pages/User/UserDetail';
import ProductDetail from '../pages/Product/ProductDetail';
import Category from '../pages/Category/Category';
import Order from '../pages/Order/Order';
import CategoryDetail from '../pages/Category/CategoryDetail';
import ProductDetailTest from '../pages/Product/ProductDetailTest';
import OrderDetail from '../pages/Order/OrderDetail';
import Post from '../pages/Post/Post';
import CreatePost from '../pages/Post/Create';
import CreateOrder from '../pages/Order/Create';
import Detail from '../pages/Post/Detail/Detail';
import ChatLayout from '../layouts/ChatLayout';
import Chat from '../pages/Chat/Chat';
import ChatDetail from '../pages/Chat/ChatDetail';
import Room from '../pages/Room/Room';

interface RouteTypes {
    path: string;
    component?: React.ComponentType;
    layout?: React.ComponentType;
    children?: RouteTypes[];
}

export const Routes: RouteTypes[] = [
    { path: config.routes.admin.dashboard, component: Dashboard, layout: DefaultLayout },

    { path: config.routes.admin.users, component: Users, layout: DefaultLayout },
    { path: config.routes.admin.detailuser, component: UserDetail, layout: DefaultLayout },

    { path: config.routes.admin.products, component: Products, layout: DefaultLayout },
    { path: config.routes.admin.detailprd, component: ProductDetail, layout: DefaultLayout },

    { path: config.routes.admin.categories, component: Category, layout: DefaultLayout },
    { path: config.routes.admin.detailctg, component: CategoryDetail, layout: DefaultLayout },

    { path: config.routes.admin.orders, component: Order, layout: DefaultLayout },
    { path: config.routes.admin.createOrder, component: CreateOrder, layout: DefaultLayout },
    { path: config.routes.admin.detailorder, component: OrderDetail, layout: DefaultLayout },

    { path: config.routes.admin.post, component: Post, layout: DefaultLayout },
    { path: config.routes.admin.postcreate, component: CreatePost, layout: DefaultLayout },
    { path: config.routes.admin.detailpost, component: Detail, layout: DefaultLayout },

    { path: config.routes.admin.login, component: SignIn, layout: SignInLayout },
    //
    { path: '/admin/test', layout: Test },
    { path: config.routes.admin.detailprdtest, component: ProductDetailTest, layout: DefaultLayout },

    //
    {
        path: config.routes.admin.chat[0],
        component: ChatLayout,
        layout: DefaultLayout,
        children: [
            { path: config.routes.admin.chat[0], component: Chat },
            { path: config.routes.admin.chat[1], component: ChatDetail },
        ],
    },

    // room

    { path: config.routes.admin.room, component: Room, layout: DefaultLayout },
];
