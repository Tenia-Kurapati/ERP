import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from '../../api/axios';
import { toast } from 'react-toastify';

export const fetchSalesOrders = createAsyncThunk('salesOrders/fetchAll', async (params = {}, { rejectWithValue }) => {
    try {
        const { data } = await api.get('/sales-orders', { params });
        return data;
    } catch (err) { return rejectWithValue(err.response?.data?.message); }
});

export const createSalesOrder = createAsyncThunk('salesOrders/create', async (orderData, { rejectWithValue, dispatch }) => {
    try {
        const { data } = await api.post('/sales-orders', orderData);
        toast.success('Sales order created!');
        dispatch(fetchSalesOrders());
        return data;
    } catch (err) {
        toast.error(err.response?.data?.message || 'Failed to create order');
        return rejectWithValue(err.response?.data?.message);
    }
});

export const updateSalesOrder = createAsyncThunk('salesOrders/update', async ({ id, ...orderData }, { rejectWithValue, dispatch }) => {
    try {
        const { data } = await api.put(`/sales-orders/${id}`, orderData);
        toast.success('Sales order updated!');
        dispatch(fetchSalesOrders());
        return data;
    } catch (err) {
        toast.error(err.response?.data?.message);
        return rejectWithValue(err.response?.data?.message);
    }
});

const salesOrderSlice = createSlice({
    name: 'salesOrders',
    initialState: { items: [], pagination: {}, loading: false, error: null },
    reducers: {},
    extraReducers: (builder) => {
        builder
            .addCase(fetchSalesOrders.pending, (state) => { state.loading = true; })
            .addCase(fetchSalesOrders.fulfilled, (state, action) => {
                state.loading = false;
                state.items = action.payload.data || [];
                state.pagination = action.payload.pagination || {};
            })
            .addCase(fetchSalesOrders.rejected, (state, action) => {
                state.loading = false; state.error = action.payload;
            });
    },
});
export default salesOrderSlice.reducer;
