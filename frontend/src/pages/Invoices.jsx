import React, { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import {
    Box, Typography, Button, TextField, Dialog, DialogTitle,
    DialogContent, DialogActions, Grid, Chip, MenuItem
} from '@mui/material';
import { AddRounded, PrintRounded } from '@mui/icons-material';
import { useFormik } from 'formik';
import * as Yup from 'yup';
import jsPDF from 'jspdf';
import 'jspdf-autotable';
import { fetchInvoices, createInvoice, updateInvoice } from '../store/slices/invoiceSlice';
import { fetchSalesOrders } from '../store/slices/salesOrderSlice';
import DataTable from '../components/common/DataTable';

const STATUS_COLORS = { unpaid: 'error', partial: 'warning', paid: 'success', cancelled: 'default' };

export default function Invoices() {
    const dispatch = useDispatch();
    const { items, pagination, loading } = useSelector((state) => state.invoices);
    const { items: salesOrders } = useSelector((state) => state.salesOrders);

    const [page, setPage] = useState(1);
    const [openModal, setOpenModal] = useState(false);
    const [payModal, setPayModal] = useState({ open: false, id: null });

    useEffect(() => {
        dispatch(fetchInvoices({ page, limit: 10 }));
        dispatch(fetchSalesOrders({ limit: 100 })); // Get SOs to generate invoice from
    }, [page, dispatch]);

    const formik = useFormik({
        initialValues: { salesOrder: '', taxRate: 18, notes: '' },
        validationSchema: Yup.object({ salesOrder: Yup.string().required('Sales Order required') }),
        onSubmit: async (values) => {
            await dispatch(createInvoice(values));
            setOpenModal(false);
            formik.resetForm();
        },
    });

    const generatePDF = (invoice) => {
        const doc = new jsPDF();
        doc.setFont("helvetica", "bold");
        doc.setFontSize(22);
        doc.text("TAX INVOICE", 105, 20, null, null, "center");

        doc.setFontSize(10);
        doc.setFont("helvetica", "normal");
        doc.text(`Invoice Number: ${invoice.invoiceNumber}`, 14, 40);
        doc.text(`Date: ${new Date(invoice.issueDate).toLocaleDateString()}`, 14, 45);
        doc.text(`Status: ${invoice.status.toUpperCase()}`, 14, 50);

        doc.text("Billed To:", 130, 40);
        doc.setFont("helvetica", "bold");
        doc.text(`${invoice.customer?.name || 'Customer'}`, 130, 45);

        const tableData = invoice.items.map(item => [
            item.product?.title || 'Unknown Product',
            item.quantity,
            `Rs. ${item.unitPrice}`,
            `Rs. ${(item.quantity * item.unitPrice).toFixed(2)}`
        ]);

        doc.autoTable({
            startY: 60,
            head: [['Description', 'Qty', 'Unit Price', 'Total']],
            body: tableData,
            theme: 'grid',
            headStyles: { fillColor: [30, 30, 30] }
        });

        const finalY = doc.lastAutoTable.finalY || 60;
        doc.text(`Subtotal: Rs. ${invoice.subtotal.toFixed(2)}`, 140, finalY + 10);
        doc.text(`Tax Component: Rs. ${invoice.taxAmount.toFixed(2)}`, 140, finalY + 15);
        doc.setFont("helvetica", "bold");
        doc.setFontSize(12);
        doc.text(`Grand Total: Rs. ${invoice.total.toFixed(2)}`, 140, finalY + 25);

        doc.save(`${invoice.invoiceNumber}.pdf`);
    };

    const columns = [
        { id: 'invoiceNumber', label: 'Invoice #' },
        { id: 'customer', label: 'Customer', render: (row) => row.customer?.name },
        { id: 'total', label: 'Total', render: (row) => `₹${row.total.toLocaleString()}` },
        { id: 'balance', label: 'Balance Due', render: (row) => `₹${row.balance.toLocaleString()}` },
        {
            id: 'status', label: 'Status', render: (row) => (
                <Chip label={row.status.toUpperCase()} size="small" color={STATUS_COLORS[row.status] || 'default'} />
            )
        },
        {
            id: 'actions', label: 'PDF', align: 'center', render: (row) => (
                <Button size="small" startIcon={<PrintRounded />} onClick={() => generatePDF(row)}>Print</Button>
            )
        }
    ];

    return (
        <Box className="fade-in">
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 4 }}>
                <Typography variant="h4" sx={{ fontWeight: 800 }}>Invoices & Billing</Typography>
                <Button variant="contained" startIcon={<AddRounded />} onClick={() => setOpenModal(true)}>Generate Invoice</Button>
            </Box>

            <DataTable
                columns={columns}
                data={items}
                loading={loading}
                page={pagination.page || 1}
                totalPages={pagination.pages || 1}
                onPageChange={setPage}
                onView={(row) => {
                    if (row.balance > 0) {
                        const p = prompt(`Current Balance: ₹${row.balance}\nEnter payment amount to apply:`);
                        if (p && !isNaN(p) && Number(p) > 0) {
                            dispatch(updateInvoice({ id: row._id, amountPaid: Number(p) }));
                        }
                    } else {
                        alert('Invoice is fully paid.');
                    }
                }}
            />

            <Dialog open={openModal} onClose={() => setOpenModal(false)} maxWidth="sm" fullWidth>
                <DialogTitle>Generate Invoice from Sales Order</DialogTitle>
                <DialogContent dividers>
                    <form id="invoice-form" onSubmit={formik.handleSubmit}>
                        <Grid container spacing={2}>
                            <Grid item xs={12}>
                                <TextField fullWidth select label="Select Sales Order" name="salesOrder" {...formik.getFieldProps('salesOrder')} error={formik.touched.salesOrder && Boolean(formik.errors.salesOrder)}>
                                    {salesOrders.map(so => <MenuItem key={so._id} value={so._id}>{so.orderNumber} - {so.customer?.name}</MenuItem>)}
                                </TextField>
                            </Grid>
                            <Grid item xs={12}>
                                <TextField fullWidth label="Tax Rate (%)" type="number" name="taxRate" {...formik.getFieldProps('taxRate')} />
                            </Grid>
                        </Grid>
                    </form>
                </DialogContent>
                <DialogActions sx={{ p: 2 }}>
                    <Button onClick={() => setOpenModal(false)} color="inherit">Cancel</Button>
                    <Button type="submit" form="invoice-form" variant="contained">Generate</Button>
                </DialogActions>
            </Dialog>
        </Box>
    );
}
