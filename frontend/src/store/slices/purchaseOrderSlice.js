import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from '../../api/axios';
import { toast } from 'react-toastify';

export const fetchPurchaseOrders = createAsyncThunk('purchaseOrders/fetchAll', async (params = {}, { rejectWithValue }) => {
    try {
        const { data } = await api.get('/purchase-orders', { params });
        return data;
    } catch (err) { return rejectWithValue(err.response?.data?.message); }
});

export const createPurchaseOrder = createAsyncThunk('purchaseOrders/create', async (orderData, { rejectWithValue, dispatch }) => {
    try {
        const { data } = await api.post('/purchase-orders', orderData);
        toast.success('Purchase order created!');
        dispatch(fetchPurchaseOrders());
        return data;
    } catch (err) {
        toast.error(err.response?.data?.message || 'Failed to create purchase order');
        return rejectWithValue(err.response?.data?.message);
    }
});

export const updatePurchaseOrder = createAsyncThunk('purchaseOrders/update', async ({ id, ...data }, { rejectWithValue, dispatch }) => {
    try {
        const res = await api.put(`/purchase-orders/${id}`, data);
        toast.success('Purchase order updated!');
        dispatch(fetchPurchaseOrders());
        return res.data;
    } catch (err) {
        toast.error(err.response?.data?.message);
        return rejectWithValue(err.response?.data?.message);
    }
});

const purchaseOrderSlice = createSlice({
    name: 'purchaseOrders',
    initialState: { items: [], pagination: {}, loading: false, error: null },
    reducers: {},
    extraReducers: (builder) => {
        builder
            .addCase(fetchPurchaseOrders.pending, (state) => { state.loading = true; })
            .addCase(fetchPurchaseOrders.fulfilled, (state, action) => {
                state.loading = false;
                state.items = action.payload.data || [];
                state.pagination = action.payload.pagination || {};
            })
            .addCase(fetchPurchaseOrders.rejected, (state, action) => {
                state.loading = false; state.error = action.payload;
            });
    },
});
export default purchaseOrderSlice.reducer;
