import React, { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import {
    Box, Typography, Button, TextField, Dialog, DialogTitle,
    DialogContent, DialogActions, Grid, Chip, MenuItem, Table, TableHead, TableRow, TableCell, TableBody, IconButton
} from '@mui/material';
import { AddRounded, DeleteRounded } from '@mui/icons-material';
import { useFormik, FieldArray, FormikProvider } from 'formik';
import * as Yup from 'yup';
import { fetchSalesOrders, createSalesOrder, updateSalesOrder } from '../store/slices/salesOrderSlice';
import { fetchProducts } from '../store/slices/productSlice';
import { fetchCustomers } from '../store/slices/customerSlice';
import DataTable from '../components/common/DataTable';

const STATUS_COLORS = {
    pending: 'warning', confirmed: 'info', shipped: 'secondary', delivered: 'success', cancelled: 'error'
};

export default function SalesOrders() {
    const dispatch = useDispatch();
    const { items, pagination, loading } = useSelector((state) => state.salesOrders);
    const { items: products } = useSelector((state) => state.products);
    const { items: customers } = useSelector((state) => state.customers);

    const [page, setPage] = useState(1);
    const [openModal, setOpenModal] = useState(false);
    const [editingItem, setEditingItem] = useState(null);

    useEffect(() => {
        dispatch(fetchSalesOrders({ page, limit: 10 }));
        dispatch(fetchProducts({ limit: 100 })); // Load all for drop-down
        dispatch(fetchCustomers({ limit: 100 }));
    }, [page, dispatch]);

    const formik = useFormik({
        initialValues: { customer: '', products: [{ product: '', quantity: 1, unitPrice: 0, discount: 0 }], shippingAddress: '', notes: '' },
        validationSchema: Yup.object({
            customer: Yup.string().required('Customer is required'),
            products: Yup.array().of(Yup.object({
                product: Yup.string().required('Product is required'),
                quantity: Yup.number().min(1, 'Min 1').required('Quantity required'),
                unitPrice: Yup.number().min(0, 'Min 0').required('Price required')
            })).min(1, 'Add at least one product'),
        }),
        onSubmit: async (values) => {
            if (editingItem) {
                // Can only update status from this simplistic form
            } else {
                await dispatch(createSalesOrder(values));
            }
            handleCloseModal();
        },
    });

    const handleOpenModal = () => {
        setEditingItem(null);
        formik.resetForm();
        setOpenModal(true);
    };

    const handleCloseModal = () => {
        setOpenModal(false);
    };

    const handleUpdateStatus = (id, status) => {
        if (window.confirm(`Update order status to ${status.toUpperCase()}?`)) {
            dispatch(updateSalesOrder({ id, status }));
        }
    };

    const calculateSubtotal = (items) => {
        return items.reduce((acc, curr) => acc + (curr.quantity * curr.unitPrice * (1 - curr.discount / 100)), 0);
    };

    const columns = [
        { id: 'orderNumber', label: 'Order #' },
        { id: 'customer', label: 'Customer', render: (row) => row.customer?.name },
        { id: 'totalPrice', label: 'Total (₹)', render: (row) => `₹${row.totalPrice.toLocaleString()}` },
        { id: 'createdAt', label: 'Date', render: (row) => new Date(row.createdAt).toLocaleDateString() },
        {
            id: 'status', label: 'Status', render: (row) => (
                <Chip label={row.status.toUpperCase()} size="small" color={STATUS_COLORS[row.status] || 'default'} />
            )
        },
    ];

    return (
        <Box className="fade-in">
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 4 }}>
                <Typography variant="h4" sx={{ fontWeight: 800 }}>Sales Orders</Typography>
                <Button variant="contained" startIcon={<AddRounded />} onClick={handleOpenModal}>
                    Create Order
                </Button>
            </Box>

            <DataTable
                columns={columns}
                data={items}
                loading={loading}
                page={pagination.page || 1}
                totalPages={pagination.pages || 1}
                onPageChange={setPage}
                onView={(row) => {
                    const newStatus = prompt(`Current Status: ${row.status.toUpperCase()}\n\nEnter new status (pending, confirmed, shipped, delivered, cancelled):`, row.status);
                    if (newStatus && Object.keys(STATUS_COLORS).includes(newStatus) && newStatus !== row.status) {
                        handleUpdateStatus(row._id, newStatus);
                    }
                }}
            />

            <Dialog open={openModal} onClose={handleCloseModal} maxWidth="md" fullWidth>
                <DialogTitle>Create New Sales Order</DialogTitle>
                <DialogContent dividers>
                    <FormikProvider value={formik}>
                        <form id="order-form" onSubmit={formik.handleSubmit}>
                            <Grid container spacing={2}>
                                <Grid item xs={12} sm={6}>
                                    <TextField fullWidth select label="Customer" name="customer" {...formik.getFieldProps('customer')} error={formik.touched.customer && Boolean(formik.errors.customer)} helperText={formik.touched.customer && formik.errors.customer}>
                                        {customers.map((c) => <MenuItem key={c._id} value={c._id}>{c.name}</MenuItem>)}
                                    </TextField>
                                </Grid>
                                <Grid item xs={12} sm={6}>
                                    <TextField fullWidth label="Shipping Address (Optional)" name="shippingAddress" {...formik.getFieldProps('shippingAddress')} />
                                </Grid>

                                <Grid item xs={12}>
                                    <Typography variant="subtitle1" sx={{ mt: 2, mb: 1, color: '#adb5bd', fontWeight: 700 }}>Order Items</Typography>
                                    <FieldArray name="products" render={arrayHelpers => (
                                        <Table size="small">
                                            <TableHead>
                                                <TableRow>
                                                    <TableCell>Product</TableCell>
                                                    <TableCell>Qty</TableCell>
                                                    <TableCell>Price (₹)</TableCell>
                                                    <TableCell>Disc (%)</TableCell>
                                                    <TableCell>Subtotal</TableCell>
                                                    <TableCell align="right"></TableCell>
                                                </TableRow>
                                            </TableHead>
                                            <TableBody>
                                                {formik.values.products.map((item, index) => (
                                                    <TableRow key={index}>
                                                        <TableCell>
                                                            <TextField
                                                                select size="small" fullWidth
                                                                name={`products.${index}.product`}
                                                                value={item.product}
                                                                onChange={(e) => {
                                                                    formik.handleChange(e);
                                                                    // Auto-fill price
                                                                    const selectedProd = products.find(p => p._id === e.target.value);
                                                                    if (selectedProd) formik.setFieldValue(`products.${index}.unitPrice`, selectedProd.price);
                                                                }}
                                                            >
                                                                {products.map(p => <MenuItem key={p._id} value={p._id}>{p.title} (Stock: {p.stock})</MenuItem>)}
                                                            </TextField>
                                                        </TableCell>
                                                        <TableCell><TextField size="small" type="number" name={`products.${index}.quantity`} {...formik.getFieldProps(`products.${index}.quantity`)} /></TableCell>
                                                        <TableCell><TextField size="small" type="number" name={`products.${index}.unitPrice`} {...formik.getFieldProps(`products.${index}.unitPrice`)} /></TableCell>
                                                        <TableCell><TextField size="small" type="number" name={`products.${index}.discount`} {...formik.getFieldProps(`products.${index}.discount`)} /></TableCell>
                                                        <TableCell>₹{(item.quantity * item.unitPrice * (1 - item.discount / 100)).toFixed(2)}</TableCell>
                                                        <TableCell align="right">
                                                            <IconButton onClick={() => arrayHelpers.remove(index)} color="error" size="small"><DeleteRounded /></IconButton>
                                                        </TableCell>
                                                    </TableRow>
                                                ))}
                                            </TableBody>
                                        </Table>
                                    )} />
                                    <Button startIcon={<AddRounded />} onClick={() => formik.setFieldValue('products', [...formik.values.products, { product: '', quantity: 1, unitPrice: 0, discount: 0 }])} sx={{ mt: 1 }}>
                                        Add Line Item
                                    </Button>
                                </Grid>

                                <Grid item xs={12}>
                                    <Box sx={{ mt: 2, p: 2, background: 'rgba(255,255,255,0.05)', borderRadius: 2, display: 'flex', justifyContent: 'flex-end' }}>
                                        <Typography variant="h6">
                                            Estimated Total: <b>₹{calculateSubtotal(formik.values.products).toLocaleString()}</b>
                                        </Typography>
                                    </Box>
                                </Grid>
                            </Grid>
                        </form>
                    </FormikProvider>
                </DialogContent>
                <DialogActions sx={{ p: 2 }}>
                    <Button onClick={handleCloseModal} color="inherit">Cancel</Button>
                    <Button type="submit" form="order-form" variant="contained">Create Order</Button>
                </DialogActions>
            </Dialog>
        </Box>
    );
}
