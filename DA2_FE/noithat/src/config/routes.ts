const routes = {
    admin: {
        dashboard: '/admin',

        users: '/admin/users',
        detailuser: '/admin/users/:id',

        products: '/admin/products',
        detailprd: '/admin/products/:slug',

        categories: '/admin/categories',
        detailctg: '/admin/categories/:slug',

        orders: '/admin/orders',
        createOrder: '/admin/orders/create',
        detailorder: '/admin/orders/:id',

        login: '/admin/sign-in',

        post: '/admin/posts',
        postcreate: '/admin/posts/create',
        detailpost: '/admin/posts/:slug',

        // login: '/admin/sign-in',
        notfound: '/admin/404',
        // test
        detailprdtest: '/admin/test/products/:slug',

        // chat
        chat: ['/admin/chat', '/admin/chat/:id'],

        room: '/admin/rooms',
    },

    client: {
        home: '/',
        signup: '/sign-up',
        signin: '/sign-in',
        identify: '/identify',
        recover: '/recover/code',
        recoverp: '/recover/password',
        shop: '/shop',
        product_detail: ['/shop/product/', '/shop/product/:slug'],
        blog: ['/blog', '/blog/:slug'],
        cart: '/cart/list',

        //
        meprofile: '/me/profile',
        meorder: [
            '/me/order',
            '/me/order/:id',
            '/me/order/pending',
            '/me/order/processing',
            '/me/order/completed',
            '/me/order/canceled',
            '/me/order/failed',
            '/me/order/returned',
        ],
        meorderdetail: '/me/order/:id',

        meblog: ['/me/blog', '/me/blog/:slug'],

        review: '/me/review',
        //
        room: ['/room', '/room/:slug'],

        404: '/404',
    },
};

export default routes;
