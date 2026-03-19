import React, { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import {
    Box, Typography, Button, TextField, InputAdornment, Dialog, DialogTitle,
    DialogContent, DialogActions, Grid, Chip
} from '@mui/material';
import { SearchRounded, AddRounded } from '@mui/icons-material';
import { useFormik } from 'formik';
import * as Yup from 'yup';
import { fetchSuppliers, createSupplier, updateSupplier, deleteSupplier } from '../store/slices/supplierSlice';
import DataTable from '../components/common/DataTable';

const validationSchema = Yup.object({
    name: Yup.string().required('Name is required'),
    contact: Yup.object({
        email: Yup.string().email('Invalid email').required('Email required'),
        phone: Yup.string().required('Phone required'),
    }),
    address: Yup.object({
        street: Yup.string(),
        city: Yup.string(),
        country: Yup.string(),
    }),
});

export default function Suppliers() {
    const dispatch = useDispatch();
    const { items, pagination, loading } = useSelector((state) => state.suppliers);
    const { user } = useSelector((state) => state.auth);

    const [page, setPage] = useState(1);
    const [search, setSearch] = useState('');
    const [openModal, setOpenModal] = useState(false);
    const [editingItem, setEditingItem] = useState(null);

    useEffect(() => {
        const delayDebounceFn = setTimeout(() => {
            dispatch(fetchSuppliers({ page, limit: 10, search }));
        }, 500);
        return () => clearTimeout(delayDebounceFn);
    }, [page, search, dispatch]);

    const formik = useFormik({
        initialValues: {
            name: '', contact: { email: '', phone: '' },
            address: { street: '', city: '', state: '', country: '', postalCode: '' },
            taxId: '', paymentTerms: 'Net 30', notes: ''
        },
        validationSchema,
        onSubmit: async (values) => {
            if (editingItem) {
                await dispatch(updateSupplier({ id: editingItem._id, ...values }));
            } else {
                await dispatch(createSupplier(values));
            }
            handleCloseModal();
        },
    });

    const handleOpenModal = (item = null) => {
        if (item) {
            setEditingItem(item);
            formik.setValues(item);
        } else {
            setEditingItem(null);
            formik.resetForm();
        }
        setOpenModal(true);
    };

    const handleCloseModal = () => {
        setOpenModal(false);
        formik.resetForm();
    };

    const handleDelete = (row) => {
        if (window.confirm('Are you sure you want to remove this supplier?')) {
            dispatch(deleteSupplier(row._id));
        }
    };

    const columns = [
        { id: 'name', label: 'Supplier Name' },
        { id: 'contact.email', label: 'Email', render: (row) => row.contact?.email },
        { id: 'contact.phone', label: 'Phone', render: (row) => row.contact?.phone },
        { id: 'paymentTerms', label: 'Payment Terms' },
        {
            id: 'rating', label: 'System Rating', render: (row) => (
                <Chip label={`${row.rating} / 5`} size="small" variant="outlined" />
            )
        },
    ];

    return (
        <Box className="fade-in">
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 4, flexWrap: 'wrap', gap: 2 }}>
                <Typography variant="h4" sx={{ fontWeight: 800 }}>Suppliers Directory</Typography>
                <Box sx={{ display: 'flex', gap: 2 }}>
                    <TextField
                        size="small"
                        placeholder="Search suppliers..."
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        InputProps={{
                            startAdornment: <InputAdornment position="start"><SearchRounded fontSize="small" /></InputAdornment>,
                        }}
                        sx={{ width: 250 }}
                    />
                    <Button variant="contained" startIcon={<AddRounded />} onClick={() => handleOpenModal()}>
                        Add Supplier
                    </Button>
                </Box>
            </Box>

            <DataTable
                columns={columns}
                data={items}
                loading={loading}
                page={pagination.page || 1}
                totalPages={pagination.pages || 1}
                onPageChange={setPage}
                onEdit={handleOpenModal}
                onDelete={user?.role === 'admin' ? handleDelete : undefined}
            />

            <Dialog open={openModal} onClose={handleCloseModal} maxWidth="md" fullWidth>
                <DialogTitle>{editingItem ? 'Edit Supplier' : 'Add New Supplier'}</DialogTitle>
                <DialogContent dividers>
                    <Box component="form" id="supplier-form" onSubmit={formik.handleSubmit}>
                        <Grid container spacing={2}>
                            <Grid item xs={12} sm={6}>
                                <TextField fullWidth label="Company Name" name="name" {...formik.getFieldProps('name')} error={formik.touched.name && Boolean(formik.errors.name)} helperText={formik.touched.name && formik.errors.name} />
                            </Grid>
                            <Grid item xs={12} sm={6}>
                                <TextField fullWidth label="Tax ID / GST" name="taxId" {...formik.getFieldProps('taxId')} />
                            </Grid>
                            <Grid item xs={12} sm={6}>
                                <TextField fullWidth label="Payment Terms" name="paymentTerms" {...formik.getFieldProps('paymentTerms')} />
                            </Grid>

                            <Grid item xs={12}><Typography variant="subtitle2" sx={{ color: '#adb5bd' }}>Contact Info</Typography></Grid>
                            <Grid item xs={12} sm={6}>
                                <TextField fullWidth label="Email" name="contact.email" {...formik.getFieldProps('contact.email')} error={formik.touched.contact?.email && Boolean(formik.errors.contact?.email)} helperText={formik.touched.contact?.email && formik.errors.contact?.email} />
                            </Grid>
                            <Grid item xs={12} sm={6}>
                                <TextField fullWidth label="Phone" name="contact.phone" {...formik.getFieldProps('contact.phone')} error={formik.touched.contact?.phone && Boolean(formik.errors.contact?.phone)} helperText={formik.touched.contact?.phone && formik.errors.contact?.phone} />
                            </Grid>
                        </Grid>
                    </Box>
                </DialogContent>
                <DialogActions sx={{ p: 2 }}>
                    <Button onClick={handleCloseModal} color="inherit">Cancel</Button>
                    <Button type="submit" form="supplier-form" variant="contained">
                        {editingItem ? 'Save Changes' : 'Add Supplier'}
                    </Button>
                </DialogActions>
            </Dialog>
        </Box>
    );
}
