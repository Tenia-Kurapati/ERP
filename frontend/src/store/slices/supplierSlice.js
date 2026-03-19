import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from '../../api/axios';
import { toast } from 'react-toastify';

export const fetchSuppliers = createAsyncThunk('suppliers/fetchAll', async (params = {}, { rejectWithValue }) => {
    try {
        const { data } = await api.get('/suppliers', { params });
        return data;
    } catch (err) { return rejectWithValue(err.response?.data?.message); }
});

export const createSupplier = createAsyncThunk('suppliers/create', async (supplierData, { rejectWithValue, dispatch }) => {
    try {
        const { data } = await api.post('/suppliers', supplierData);
        toast.success('Supplier added successfully!');
        dispatch(fetchSuppliers());
        return data;
    } catch (err) {
        toast.error(err.response?.data?.message || 'Failed to add supplier');
        return rejectWithValue(err.response?.data?.message);
    }
});

export const updateSupplier = createAsyncThunk('suppliers/update', async ({ id, ...supplierData }, { rejectWithValue, dispatch }) => {
    try {
        const { data } = await api.put(`/suppliers/${id}`, supplierData);
        toast.success('Supplier updated!');
        dispatch(fetchSuppliers());
        return data;
    } catch (err) {
        toast.error(err.response?.data?.message);
        return rejectWithValue(err.response?.data?.message);
    }
});

export const deleteSupplier = createAsyncThunk('suppliers/delete', async (id, { rejectWithValue, dispatch }) => {
    try {
        await api.delete(`/suppliers/${id}`);
        toast.success('Supplier removed!');
        dispatch(fetchSuppliers());
        return id;
    } catch (err) {
        toast.error(err.response?.data?.message);
        return rejectWithValue(err.response?.data?.message);
    }
});

const supplierSlice = createSlice({
    name: 'suppliers',
    initialState: { items: [], pagination: {}, loading: false, error: null },
    reducers: {},
    extraReducers: (builder) => {
        builder
            .addCase(fetchSuppliers.pending, (state) => { state.loading = true; })
            .addCase(fetchSuppliers.fulfilled, (state, action) => {
                state.loading = false;
                state.items = action.payload.data || [];
                state.pagination = action.payload.pagination || {};
            })
            .addCase(fetchSuppliers.rejected, (state, action) => {
                state.loading = false; state.error = action.payload;
            });
    },
});
export default supplierSlice.reducer;
