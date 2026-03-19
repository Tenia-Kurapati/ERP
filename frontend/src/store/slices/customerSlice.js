import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from '../../api/axios';
import { toast } from 'react-toastify';

export const fetchCustomers = createAsyncThunk('customers/fetchAll', async (params = {}, { rejectWithValue }) => {
    try {
        const { data } = await api.get('/customers', { params });
        return data;
    } catch (err) { return rejectWithValue(err.response?.data?.message); }
});

export const createCustomer = createAsyncThunk('customers/create', async (customerData, { rejectWithValue, dispatch }) => {
    try {
        const { data } = await api.post('/customers', customerData);
        toast.success('Customer added successfully!');
        dispatch(fetchCustomers());
        return data;
    } catch (err) {
        toast.error(err.response?.data?.message || 'Failed to add customer');
        return rejectWithValue(err.response?.data?.message);
    }
});

export const updateCustomer = createAsyncThunk('customers/update', async ({ id, ...customerData }, { rejectWithValue, dispatch }) => {
    try {
        const { data } = await api.put(`/customers/${id}`, customerData);
        toast.success('Customer updated successfully!');
        dispatch(fetchCustomers());
        return data;
    } catch (err) {
        toast.error(err.response?.data?.message || 'Failed to update customer');
        return rejectWithValue(err.response?.data?.message);
    }
});

export const deleteCustomer = createAsyncThunk('customers/delete', async (id, { rejectWithValue, dispatch }) => {
    try {
        await api.delete(`/customers/${id}`);
        toast.success('Customer removed!');
        dispatch(fetchCustomers());
        return id;
    } catch (err) {
        toast.error(err.response?.data?.message);
        return rejectWithValue(err.response?.data?.message);
    }
});

const customerSlice = createSlice({
    name: 'customers',
    initialState: { items: [], pagination: {}, loading: false, error: null },
    reducers: {},
    extraReducers: (builder) => {
        builder
            .addCase(fetchCustomers.pending, (state) => { state.loading = true; })
            .addCase(fetchCustomers.fulfilled, (state, action) => {
                state.loading = false;
                state.items = action.payload.data || [];
                state.pagination = action.payload.pagination || {};
            })
            .addCase(fetchCustomers.rejected, (state, action) => {
                state.loading = false; state.error = action.payload;
            });
    },
});
export default customerSlice.reducer;
