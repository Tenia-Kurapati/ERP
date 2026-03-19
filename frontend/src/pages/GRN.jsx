import React, { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import {
    Box, Typography, Button, TextField, Dialog, DialogTitle,
    DialogContent, DialogActions, Grid, Chip, MenuItem, Table, TableHead, TableRow, TableCell, TableBody
} from '@mui/material';
import { AddRounded } from '@mui/icons-material';
import { useFormik, FormikProvider } from 'formik';
import * as Yup from 'yup';
import { fetchGRNs, createGRN } from '../store/slices/grnSlice';
import { fetchPurchaseOrders } from '../store/slices/purchaseOrderSlice';
import DataTable from '../components/common/DataTable';

export default function GRN() {
    const dispatch = useDispatch();
    const { items, pagination, loading } = useSelector((state) => state.grn);
    const { items: pos } = useSelector((state) => state.purchaseOrders); // Load POs for reference

    const [page, setPage] = useState(1);
    const [openModal, setOpenModal] = useState(false);
    const [selectedPO, setSelectedPO] = useState(null);

    useEffect(() => {
        dispatch(fetchGRNs({ page, limit: 10 }));
        dispatch(fetchPurchaseOrders({ status: 'ordered', limit: 50 })); // Get open POs
    }, [page, dispatch]);

    const formik = useFormik({
        initialValues: { purchaseOrder: '', warehouse: 'Main', items: [] },
        validationSchema: Yup.object({
            purchaseOrder: Yup.string().required('PO is required'),
        }),
        onSubmit: async (values) => {
            await dispatch(createGRN(values));
            setOpenModal(false);
            formik.resetForm();
        },
    });

    const handlePOSelect = (poId) => {
        const po = pos.find(p => p._id === poId);
        setSelectedPO(po);
        formik.setFieldValue('purchaseOrder', poId);
        if (po) {
            const g_items = po.products.map(p => ({
                product: p.product._id,
                orderedQuantity: p.quantity,
                receivedQuantity: p.quantity - p.receivedQuantity, // Auto-fill remaining
                rejectedQuantity: 0,
                remarks: ''
            }));
            formik.setFieldValue('items', g_items);
        }
    };

    const columns = [
        { id: 'grnNumber', label: 'GRN Number' },
        { id: 'purchaseOrder', label: 'PO Ref', render: (row) => row.purchaseOrder?.orderNumber },
        { id: 'receivedDate', label: 'Received Date', render: (row) => new Date(row.receivedDate).toLocaleDateString() },
        { id: 'warehouse', label: 'Warehouse' },
    ];

    return (
        <Box className="fade-in">
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 4 }}>
                <Typography variant="h4" sx={{ fontWeight: 800 }}>Goods Received Notes (GRN)</Typography>
                <Button variant="contained" startIcon={<AddRounded />} onClick={() => setOpenModal(true)}>Record Receipt</Button>
            </Box>

            <DataTable
                columns={columns}
                data={items}
                loading={loading}
                page={pagination.page || 1}
                totalPages={pagination.pages || 1}
                onPageChange={setPage}
            />

            <Dialog open={openModal} onClose={() => setOpenModal(false)} maxWidth="md" fullWidth>
                <DialogTitle>Record Goods Receipt</DialogTitle>
                <DialogContent dividers>
                    <FormikProvider value={formik}>
                        <form id="grn-form" onSubmit={formik.handleSubmit}>
                            <Grid container spacing={2}>
                                <Grid item xs={12} sm={6}>
                                    <TextField fullWidth select label="Select Purchase Order" value={formik.values.purchaseOrder} onChange={(e) => handlePOSelect(e.target.value)}>
                                        {pos.map((p) => <MenuItem key={p._id} value={p._id}>{p.orderNumber} - {p.supplier?.name}</MenuItem>)}
                                    </TextField>
                                </Grid>
                                <Grid item xs={12} sm={6}>
                                    <TextField fullWidth label="Warehouse / Location" name="warehouse" {...formik.getFieldProps('warehouse')} />
                                </Grid>

                                {selectedPO && (
                                    <Grid item xs={12}>
                                        <Typography variant="subtitle1" sx={{ mt: 2, mb: 1, color: '#adb5bd', fontWeight: 700 }}>Items to Receive</Typography>
                                        <Table size="small">
                                            <TableHead><TableRow>
                                                <TableCell>Product</TableCell>
                                                <TableCell>Ordered</TableCell>
                                                <TableCell>Received Qty</TableCell>
                                                <TableCell>Rejected Qty</TableCell>
                                                <TableCell>Remarks</TableCell>
                                            </TableRow></TableHead>
                                            <TableBody>
                                                {formik.values.items.map((item, index) => {
                                                    const poProd = selectedPO.products.find(p => p.product._id === item.product) || selectedPO.products[index];
                                                    return (
                                                        <TableRow key={index}>
                                                            <TableCell>{poProd?.product?.title || 'Unknown'}</TableCell>
                                                            <TableCell>{item.orderedQuantity}</TableCell>
                                                            <TableCell><TextField size="small" type="number" name={`items.${index}.receivedQuantity`} {...formik.getFieldProps(`items.${index}.receivedQuantity`)} /></TableCell>
                                                            <TableCell><TextField size="small" type="number" name={`items.${index}.rejectedQuantity`} {...formik.getFieldProps(`items.${index}.rejectedQuantity`)} /></TableCell>
                                                            <TableCell><TextField size="small" name={`items.${index}.remarks`} {...formik.getFieldProps(`items.${index}.remarks`)} /></TableCell>
                                                        </TableRow>
                                                    )
                                                })}
                                            </TableBody>
                                        </Table>
                                    </Grid>
                                )}
                            </Grid>
                        </form>
                    </FormikProvider>
                </DialogContent>
                <DialogActions sx={{ p: 2 }}>
                    <Button onClick={() => setOpenModal(false)} color="inherit">Cancel</Button>
                    <Button type="submit" form="grn-form" variant="contained" disabled={!selectedPO}>Create GRN</Button>
                </DialogActions>
            </Dialog>
        </Box>
    );
}
