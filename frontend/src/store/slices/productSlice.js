import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from '../../api/axios';
import { toast } from 'react-toastify';

export const fetchProducts = createAsyncThunk('products/fetchAll', async (params = {}, { rejectWithValue }) => {
    try {
        const { data } = await api.get('/products', { params });
        return data;
    } catch (err) { return rejectWithValue(err.response?.data?.message); }
});

export const createProduct = createAsyncThunk('products/create', async (productData, { rejectWithValue, dispatch }) => {
    try {
        const { data } = await api.post('/products', productData);
        toast.success('Product created successfully!');
        dispatch(fetchProducts());
        return data;
    } catch (err) {
        toast.error(err.response?.data?.message || 'Failed to create product');
        return rejectWithValue(err.response?.data?.message);
    }
});

export const updateProduct = createAsyncThunk('products/update', async ({ id, ...productData }, { rejectWithValue, dispatch }) => {
    try {
        const { data } = await api.put(`/products/${id}`, productData);
        toast.success('Product updated successfully!');
        dispatch(fetchProducts());
        return data;
    } catch (err) {
        toast.error(err.response?.data?.message || 'Failed to update product');
        return rejectWithValue(err.response?.data?.message);
    }
});

export const deleteProduct = createAsyncThunk('products/delete', async (id, { rejectWithValue, dispatch }) => {
    try {
        await api.delete(`/products/${id}`);
        toast.success('Product deactivated successfully!');
        dispatch(fetchProducts());
        return id;
    } catch (err) {
        toast.error(err.response?.data?.message || 'Failed to delete product');
        return rejectWithValue(err.response?.data?.message);
    }
});

const productSlice = createSlice({
    name: 'products',
    initialState: { items: [], pagination: {}, loading: false, error: null },
    reducers: {},
    extraReducers: (builder) => {
        builder
            .addCase(fetchProducts.pending, (state) => { state.loading = true; })
            .addCase(fetchProducts.fulfilled, (state, action) => {
                state.loading = false;
                state.items = action.payload.data || [];
                state.pagination = action.payload.pagination || {};
            })
            .addCase(fetchProducts.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload;
            });
    },
});

export default productSlice.reducer;
