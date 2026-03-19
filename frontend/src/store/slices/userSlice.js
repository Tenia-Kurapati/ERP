import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from '../../api/axios';
import { toast } from 'react-toastify';

export const fetchUsers = createAsyncThunk('users/fetchAll', async (params = {}, { rejectWithValue }) => {
    try {
        const { data } = await api.get('/users', { params });
        return data;
    } catch (err) { return rejectWithValue(err.response?.data?.message); }
});

export const updateUser = createAsyncThunk('users/update', async ({ id, ...userData }, { rejectWithValue, dispatch }) => {
    try {
        const { data } = await api.put(`/users/${id}`, userData);
        toast.success('User updated!');
        dispatch(fetchUsers());
        return data;
    } catch (err) {
        toast.error(err.response?.data?.message);
        return rejectWithValue(err.response?.data?.message);
    }
});

export const deleteUser = createAsyncThunk('users/delete', async (id, { rejectWithValue, dispatch }) => {
    try {
        await api.delete(`/users/${id}`);
        toast.success('User deleted!');
        dispatch(fetchUsers());
        return id;
    } catch (err) {
        toast.error(err.response?.data?.message);
        return rejectWithValue(err.response?.data?.message);
    }
});

const userSlice = createSlice({
    name: 'users',
    initialState: { items: [], pagination: {}, loading: false, error: null },
    reducers: {},
    extraReducers: (builder) => {
        builder
            .addCase(fetchUsers.pending, (state) => { state.loading = true; })
            .addCase(fetchUsers.fulfilled, (state, action) => {
                state.loading = false;
                state.items = action.payload.data || [];
                state.pagination = action.payload.pagination || {};
            })
            .addCase(fetchUsers.rejected, (state, action) => {
                state.loading = false; state.error = action.payload;
            });
    },
});
export default userSlice.reducer;
