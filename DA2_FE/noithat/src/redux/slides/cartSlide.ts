import { createSlice } from '@reduxjs/toolkit';

export interface CartSlide {
    cg: number | string;
    user_id: Number | undefined;
    quantity: number | undefined;
}

const initialState: CartSlide = {
    cg: '',
    user_id: undefined,
    quantity: undefined,
};

export const userSlice = createSlice({
    name: 'cart',
    initialState,
    reducers: {
        updateCart: (state, action) => {
            const { user_id, quantity, cg } = action.payload;
            if (!!cg) {
                state.cg = cg;
            }
            state.user_id = user_id;
            state.quantity = quantity;
        },
        resetUser: (state) => {
            state.user_id = 0;
            state.quantity = 0;
        },
    },
});

export const { updateCart, resetUser } = userSlice.actions;

export default userSlice.reducer;
