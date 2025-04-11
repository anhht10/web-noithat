import { createSlice } from '@reduxjs/toolkit';

export interface UserState {
    email: string;
    mobile: string;
}

const initialState: UserState = {
    email: '',
    mobile: '',
};

export const userSlice = createSlice({
    name: 'user',
    initialState,
    reducers: {
        updateVerify: (state, action) => {
            const { email, mobile } = action.payload;

            state.email = email;
            state.mobile = mobile;
        },
        resetVerify: (state) => {
            state.email = '';
            state.mobile = '';
        },
    },
});

export const { updateVerify, resetVerify } = userSlice.actions;

export default userSlice.reducer;
