import type { Action, ThunkAction } from '@reduxjs/toolkit';

import { configureStore } from '@reduxjs/toolkit';
import userReducer from './slides/userSlide';
import cartReducer from './slides/cartSlide';
import verifyReducer from './slides/verifySlide';

export const store = configureStore({
    reducer: {
        user: userReducer,
        cart: cartReducer,
        verify: verifyReducer,
    },
});

export type RootState = ReturnType<typeof store.getState>;
// // Inferred type: {posts: PostsState, comments: CommentsState, users: UsersState}
// export type AppDispatch = typeof store.dispatch;

// Infer the type of `store`
export type AppStore = typeof store;
// Infer the `AppDispatch` type from the store itself
export type AppDispatch = AppStore['dispatch'];
export type AppThunk<ThunkReturnType = void> = ThunkAction<ThunkReturnType, RootState, unknown, Action>;
