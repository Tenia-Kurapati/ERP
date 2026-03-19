import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from '../../api/axios';
import { toast } from 'react-toastify';

export const fetchInvoices = createAsyncThunk('invoices/fetchAll', async (params = {}, { rejectWithValue }) => {
    try {
        const { data } = await api.get('/invoices', { params });
        return data;
    } catch (err) { return rejectWithValue(err.response?.data?.message); }
});

export const createInvoice = createAsyncThunk('invoices/create', async (invoiceData, { rejectWithValue, dispatch }) => {
    try {
        const { data } = await api.post('/invoices', invoiceData);
        toast.success('Invoice created!');
        dispatch(fetchInvoices());
        return data;
    } catch (err) {
        toast.error(err.response?.data?.message || 'Failed to create invoice');
        return rejectWithValue(err.response?.data?.message);
    }
});

export const updateInvoice = createAsyncThunk('invoices/update', async ({ id, ...invoiceData }, { rejectWithValue, dispatch }) => {
    try {
        const { data } = await api.put(`/invoices/${id}`, invoiceData);
        toast.success('Invoice updated!');
        dispatch(fetchInvoices());
        return data;
    } catch (err) {
        toast.error(err.response?.data?.message);
        return rejectWithValue(err.response?.data?.message);
    }
});

const invoiceSlice = createSlice({
    name: 'invoices',
    initialState: { items: [], pagination: {}, loading: false, error: null },
    reducers: {},
    extraReducers: (builder) => {
        builder
            .addCase(fetchInvoices.pending, (state) => { state.loading = true; })
            .addCase(fetchInvoices.fulfilled, (state, action) => {
                state.loading = false;
                state.items = action.payload.data || [];
                state.pagination = action.payload.pagination || {};
            })
            .addCase(fetchInvoices.rejected, (state, action) => {
                state.loading = false; state.error = action.payload;
            });
    },
});
export default invoiceSlice.reducer;
