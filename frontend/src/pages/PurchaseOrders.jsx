import React, { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import {
    Box, Typography, Button, TextField, Dialog, DialogTitle,
    DialogContent, DialogActions, Grid, Chip, MenuItem, Table, TableHead, TableRow, TableCell, TableBody, IconButton
} from '@mui/material';
import { AddRounded, DeleteRounded } from '@mui/icons-material';
import { useFormik, FormikProvider, FieldArray } from 'formik';
import * as Yup from 'yup';
import { fetchPurchaseOrders, createPurchaseOrder, updatePurchaseOrder } from '../store/slices/purchaseOrderSlice';
import { fetchProducts } from '../store/slices/productSlice';
import { fetchSuppliers } from '../store/slices/supplierSlice';
import DataTable from '../components/common/DataTable';

const STATUS_COLORS = {
    draft: 'default', ordered: 'info', partially_received: 'warning', fully_received: 'success', cancelled: 'error'
};

export default function PurchaseOrders() {
    const dispatch = useDispatch();
    const { items, pagination, loading } = useSelector((state) => state.purchaseOrders);
    const { items: products } = useSelector((state) => state.products);
    const { items: suppliers } = useSelector((state) => state.suppliers);

    const [page, setPage] = useState(1);
    const [openModal, setOpenModal] = useState(false);

    useEffect(() => {
        dispatch(fetchPurchaseOrders({ page, limit: 10 }));
        dispatch(fetchProducts({ limit: 100 }));
        dispatch(fetchSuppliers({ limit: 100 }));
    }, [page, dispatch]);

    const formik = useFormik({
        initialValues: { supplier: '', products: [{ product: '', quantity: 1, unitCost: 0 }], expectedDeliveryDate: '', notes: '' },
        validationSchema: Yup.object({
            supplier: Yup.string().required('Supplier is required'),
            expectedDeliveryDate: Yup.date().required('Date is required'),
            products: Yup.array().of(Yup.object({
                product: Yup.string().required('Product required'),
                quantity: Yup.number().min(1, 'Min 1'),
                unitCost: Yup.number().min(0, 'Min 0')
            })).min(1, 'Add at least one item'),
        }),
        onSubmit: async (values) => {
            await dispatch(createPurchaseOrder(values));
            setOpenModal(false);
            formik.resetForm();
        },
    });

    const columns = [
        { id: 'orderNumber', label: 'PO Number' },
        { id: 'supplier', label: 'Supplier', render: (row) => row.supplier?.name },
        { id: 'totalCost', label: 'Total Cost', render: (row) => `₹${row.totalCost.toLocaleString()}` },
        { id: 'expectedDeliveryDate', label: 'Expected Date', render: (row) => new Date(row.expectedDeliveryDate).toLocaleDateString() },
        {
            id: 'status', label: 'Status', render: (row) => (
                <Chip label={row.status.replace('_', ' ').toUpperCase()} size="small" color={STATUS_COLORS[row.status] || 'default'} />
            )
        },
    ];

    return (
        <Box className="fade-in">
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 4 }}>
                <Typography variant="h4" sx={{ fontWeight: 800 }}>Purchase Orders</Typography>
                <Button variant="contained" startIcon={<AddRounded />} onClick={() => setOpenModal(true)}>Create PO</Button>
            </Box>

            <DataTable
                columns={columns}
                data={items}
                loading={loading}
                page={pagination.page || 1}
                totalPages={pagination.pages || 1}
                onPageChange={setPage}
                onView={(row) => {
                    const newStatus = prompt(`Current Status: ${row.status.toUpperCase()}\n\nEnter new status (draft, ordered, cancelled):`, row.status);
                    if (newStatus && ['draft', 'ordered', 'cancelled'].includes(newStatus) && newStatus !== row.status) {
                        dispatch(updatePurchaseOrder({ id: row._id, status: newStatus }));
                    } else if (newStatus) {
                        alert('Invalid status. Use: draft, ordered, or cancelled.');
                    }
                }}
            />

            <Dialog open={openModal} onClose={() => setOpenModal(false)} maxWidth="md" fullWidth>
                <DialogTitle>Create Purchase Order</DialogTitle>
                <DialogContent dividers>
                    <FormikProvider value={formik}>
                        <form id="po-form" onSubmit={formik.handleSubmit}>
                            <Grid container spacing={2}>
                                <Grid item xs={12} sm={6}>
                                    <TextField fullWidth select label="Supplier" name="supplier" {...formik.getFieldProps('supplier')} error={formik.touched.supplier && Boolean(formik.errors.supplier)}>
                                        {suppliers.map((s) => <MenuItem key={s._id} value={s._id}>{s.name}</MenuItem>)}
                                    </TextField>
                                </Grid>
                                <Grid item xs={12} sm={6}>
                                    <TextField fullWidth type="date" label="Expected Delivery" InputLabelProps={{ shrink: true }} name="expectedDeliveryDate" {...formik.getFieldProps('expectedDeliveryDate')} />
                                </Grid>

                                <Grid item xs={12}>
                                    <FieldArray name="products" render={helpers => (
                                        <Table size="small">
                                            <TableHead><TableRow>
                                                <TableCell>Product</TableCell>
                                                <TableCell>Quantity</TableCell>
                                                <TableCell>Unit Cost (₹)</TableCell>
                                                <TableCell align="right"></TableCell>
                                            </TableRow></TableHead>
                                            <TableBody>
                                                {formik.values.products.map((item, index) => (
                                                    <TableRow key={index}>
                                                        <TableCell>
                                                            <TextField select size="small" fullWidth name={`products.${index}.product`} {...formik.getFieldProps(`products.${index}.product`)}>
                                                                {products.map(p => <MenuItem key={p._id} value={p._id}>{p.title}</MenuItem>)}
                                                            </TextField>
                                                        </TableCell>
                                                        <TableCell><TextField size="small" type="number" name={`products.${index}.quantity`} {...formik.getFieldProps(`products.${index}.quantity`)} /></TableCell>
                                                        <TableCell><TextField size="small" type="number" name={`products.${index}.unitCost`} {...formik.getFieldProps(`products.${index}.unitCost`)} /></TableCell>
                                                        <TableCell align="right"><IconButton onClick={() => helpers.remove(index)} color="error" size="small"><DeleteRounded /></IconButton></TableCell>
                                                    </TableRow>
                                                ))}
                                            </TableBody>
                                        </Table>
                                    )} />
                                    <Button startIcon={<AddRounded />} onClick={() => formik.setFieldValue('products', [...formik.values.products, { product: '', quantity: 1, unitCost: 0 }])} sx={{ mt: 1 }}>
                                        Add Item
                                    </Button>
                                </Grid>
                            </Grid>
                        </form>
                    </FormikProvider>
                </DialogContent>
                <DialogActions sx={{ p: 2 }}>
                    <Button onClick={() => setOpenModal(false)} color="inherit">Cancel</Button>
                    <Button type="submit" form="po-form" variant="contained">Create PO</Button>
                </DialogActions>
            </Dialog>
        </Box>
    );
}
