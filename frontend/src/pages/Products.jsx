import React, { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import {
    Box, Typography, Button, TextField, InputAdornment, Dialog, DialogTitle,
    DialogContent, DialogActions, Grid, Chip, MenuItem, FormControlLabel, Switch
} from '@mui/material';
import { SearchRounded, AddRounded } from '@mui/icons-material';
import { useFormik } from 'formik';
import * as Yup from 'yup';
import { fetchProducts, createProduct, updateProduct, deleteProduct } from '../store/slices/productSlice';
import DataTable from '../components/common/DataTable';

const validationSchema = Yup.object({
    title: Yup.string().required('Title is required'),
    SKU: Yup.string().required('SKU is required'),
    price: Yup.number().min(0, 'Min 0').required('Price is required'),
    stock: Yup.number().min(0, 'Min 0').required('Stock is required'),
    reorderLevel: Yup.number().min(0, 'Min 0').required('Reorder level required'),
    category: Yup.string(),
    unit: Yup.string(),
});

export default function Products() {
    const dispatch = useDispatch();
    const { items, pagination, loading } = useSelector((state) => state.products);
    const { user } = useSelector((state) => state.auth);

    const [page, setPage] = useState(1);
    const [search, setSearch] = useState('');
    const [openModal, setOpenModal] = useState(false);
    const [editingProduct, setEditingProduct] = useState(null);
    const canWrite = ['admin', 'inventory'].includes(user?.role);

    useEffect(() => {
        const delayDebounceFn = setTimeout(() => {
            dispatch(fetchProducts({ page, limit: 10, search }));
        }, 500);
        return () => clearTimeout(delayDebounceFn);
    }, [page, search, dispatch]);

    const formik = useFormik({
        initialValues: {
            title: '', SKU: '', description: '', price: '', stock: '', reorderLevel: 10, category: '', unit: 'pcs',
        },
        validationSchema,
        onSubmit: async (values) => {
            if (editingProduct) {
                await dispatch(updateProduct({ id: editingProduct._id, ...values }));
            } else {
                await dispatch(createProduct(values));
            }
            handleCloseModal();
        },
    });

    const handleOpenModal = (product = null) => {
        if (product) {
            setEditingProduct(product);
            formik.setValues({
                title: product.title, SKU: product.SKU, description: product.description || '',
                price: product.price, stock: product.stock, reorderLevel: product.reorderLevel,
                category: product.category || '', unit: product.unit || 'pcs'
            });
        } else {
            setEditingProduct(null);
            formik.resetForm();
        }
        setOpenModal(true);
    };

    const handleCloseModal = () => {
        setOpenModal(false);
        formik.resetForm();
    };

    const handleDelete = (row) => {
        if (window.confirm('Are you sure you want to delete this product?')) {
            dispatch(deleteProduct(row._id));
        }
    };

    const columns = [
        { id: 'SKU', label: 'SKU' },
        { id: 'title', label: 'Product Name' },
        { id: 'category', label: 'Category' },
        { id: 'price', label: 'Price (₹)', render: (row) => `₹${row.price.toLocaleString()}` },
        {
            id: 'stock', label: 'Stock', render: (row) => (
                <Chip
                    label={`${row.stock} ${row.unit}`}
                    size="small"
                    color={row.stock <= row.reorderLevel ? 'error' : 'success'}
                    variant="outlined"
                />
            )
        },
    ];

    return (
        <Box className="fade-in">
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 4, flexWrap: 'wrap', gap: 2 }}>
                <Typography variant="h4" sx={{ fontWeight: 800 }}>Products Directory</Typography>
                <Box sx={{ display: 'flex', gap: 2 }}>
                    <TextField
                        size="small"
                        placeholder="Search products..."
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        InputProps={{
                            startAdornment: <InputAdornment position="start"><SearchRounded fontSize="small" /></InputAdornment>,
                        }}
                        sx={{ width: 250 }}
                    />
                    {canWrite && (
                        <Button
                            variant="contained"
                            startIcon={<AddRounded />}
                            onClick={() => handleOpenModal()}
                        >
                            Add Product
                        </Button>
                    )}
                </Box>
            </Box>

            <DataTable
                columns={columns}
                data={items}
                loading={loading}
                page={pagination.page || 1}
                totalPages={pagination.pages || 1}
                onPageChange={setPage}
                onEdit={canWrite ? handleOpenModal : undefined}
                onDelete={user?.role === 'admin' ? handleDelete : undefined}
            />

            <Dialog open={openModal} onClose={handleCloseModal} maxWidth="sm" fullWidth>
                <DialogTitle>{editingProduct ? 'Edit Product' : 'Add New Product'}</DialogTitle>
                <DialogContent dividers>
                    <Box component="form" id="product-form" onSubmit={formik.handleSubmit}>
                        <Grid container spacing={2}>
                            <Grid item xs={12} sm={6}>
                                <TextField fullWidth label="SKU" name="SKU" {...formik.getFieldProps('SKU')} error={formik.touched.SKU && Boolean(formik.errors.SKU)} helperText={formik.touched.SKU && formik.errors.SKU} />
                            </Grid>
                            <Grid item xs={12} sm={6}>
                                <TextField fullWidth label="Product Name" name="title" {...formik.getFieldProps('title')} error={formik.touched.title && Boolean(formik.errors.title)} helperText={formik.touched.title && formik.errors.title} />
                            </Grid>
                            <Grid item xs={12} sm={4}>
                                <TextField fullWidth label="Price (₹)" name="price" type="number" {...formik.getFieldProps('price')} error={formik.touched.price && Boolean(formik.errors.price)} helperText={formik.touched.price && formik.errors.price} />
                            </Grid>
                            <Grid item xs={12} sm={4}>
                                <TextField fullWidth label="Current Stock" name="stock" type="number" {...formik.getFieldProps('stock')} error={formik.touched.stock && Boolean(formik.errors.stock)} helperText={formik.touched.stock && formik.errors.stock} />
                            </Grid>
                            <Grid item xs={12} sm={4}>
                                <TextField fullWidth label="Reorder Level" name="reorderLevel" type="number" {...formik.getFieldProps('reorderLevel')} error={formik.touched.reorderLevel && Boolean(formik.errors.reorderLevel)} helperText={formik.touched.reorderLevel && formik.errors.reorderLevel} />
                            </Grid>
                            <Grid item xs={12} sm={6}>
                                <TextField fullWidth label="Category" name="category" {...formik.getFieldProps('category')} />
                            </Grid>
                            <Grid item xs={12} sm={6}>
                                <TextField fullWidth select label="Unit" name="unit" {...formik.getFieldProps('unit')}>
                                    <MenuItem value="pcs">Pieces (pcs)</MenuItem>
                                    <MenuItem value="kg">Kilograms (kg)</MenuItem>
                                    <MenuItem value="liters">Liters (L)</MenuItem>
                                    <MenuItem value="boxes">Boxes</MenuItem>
                                </TextField>
                            </Grid>
                        </Grid>
                    </Box>
                </DialogContent>
                <DialogActions sx={{ p: 2 }}>
                    <Button onClick={handleCloseModal} color="inherit">Cancel</Button>
                    <Button type="submit" form="product-form" variant="contained">
                        {editingProduct ? 'Save Changes' : 'Create Product'}
                    </Button>
                </DialogActions>
            </Dialog>
        </Box>
    );
}
