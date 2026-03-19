import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from '../../api/axios';
import { toast } from 'react-toastify';

export const fetchGRNs = createAsyncThunk('grn/fetchAll', async (params = {}, { rejectWithValue }) => {
    try {
        const { data } = await api.get('/grn', { params });
        return data;
    } catch (err) { return rejectWithValue(err.response?.data?.message); }
});

export const createGRN = createAsyncThunk('grn/create', async (grnData, { rejectWithValue, dispatch }) => {
    try {
        const { data } = await api.post('/grn', grnData);
        toast.success('GRN created! Stock updated automatically.');
        dispatch(fetchGRNs());
        return data;
    } catch (err) {
        toast.error(err.response?.data?.message || 'Failed to create GRN');
        return rejectWithValue(err.response?.data?.message);
    }
});

const grnSlice = createSlice({
    name: 'grn',
    initialState: { items: [], pagination: {}, loading: false, error: null },
    reducers: {},
    extraReducers: (builder) => {
        builder
            .addCase(fetchGRNs.pending, (state) => { state.loading = true; })
            .addCase(fetchGRNs.fulfilled, (state, action) => {
                state.loading = false;
                state.items = action.payload.data || [];
                state.pagination = action.payload.pagination || {};
            })
            .addCase(fetchGRNs.rejected, (state, action) => {
                state.loading = false; state.error = action.payload;
            });
    },
});
export default grnSlice.reducer;
