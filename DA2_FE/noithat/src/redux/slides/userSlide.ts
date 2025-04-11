import { createSlice } from '@reduxjs/toolkit';

export interface UserState {
    id: Number | undefined;
    name: string;
    avatar: string;
    email: string;
    mobile: string;
    google_id: string;
    facebook_id: string;
    isAdmin: boolean;
    authZ: string;
    createAt: Date | null;
}

const initialState: UserState = {
    id: undefined,
    name: '',
    avatar: '',
    email: '',
    mobile: '',
    isAdmin: false,
    authZ: '',
    createAt: null,
    google_id: '',
    facebook_id: '',
};

export const userSlice = createSlice({
    name: 'user',
    initialState,
    reducers: {
        updateUser: (state, action) => {
            const { id, name, avatar, email, isAdmin, createAt, authZ, mobile, facebook_id, google_id } =
                action.payload;

            state.id = id;
            state.name = name;
            state.avatar = avatar;
            state.email = email;
            state.isAdmin = isAdmin;
            state.authZ = authZ;
            state.createAt = createAt;

            state.mobile = mobile;
            state.facebook_id = facebook_id;
            state.google_id = google_id;
        },
        resetUser: (state) => {
            state.id = undefined;
            state.name = '';
            state.avatar = '';
            state.email = '';
            state.isAdmin = false;
            state.authZ = '';
            state.createAt = null;

            state.mobile = '';
            state.google_id = '';
            state.facebook_id = '';
        },
    },
});

export const { updateUser, resetUser } = userSlice.actions;

export default userSlice.reducer;
