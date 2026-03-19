import React, { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import {
    Box, Typography, Button, TextField, InputAdornment, Dialog, DialogTitle,
    DialogContent, DialogActions, Grid, Chip
} from '@mui/material';
import { SearchRounded, AddRounded } from '@mui/icons-material';
import { useFormik } from 'formik';
import * as Yup from 'yup';
import { fetchCustomers, createCustomer, updateCustomer, deleteCustomer } from '../store/slices/customerSlice';
import DataTable from '../components/common/DataTable';

const validationSchema = Yup.object({
    name: Yup.string().required('Name is required'),
    contact: Yup.object({
        email: Yup.string().email('Invalid email').required('Email is required'),
        phone: Yup.string().required('Phone is required'),
    }),
    address: Yup.object({
        street: Yup.string().required('Street required'),
        city: Yup.string().required('City required'),
        country: Yup.string().required('Country required'),
    }),
    taxId: Yup.string(),
    creditLimit: Yup.number().min(0, 'Min 0'),
});

export default function Customers() {
    const dispatch = useDispatch();
    const { items, pagination, loading } = useSelector((state) => state.customers);
    const { user } = useSelector((state) => state.auth);

    const [page, setPage] = useState(1);
    const [search, setSearch] = useState('');
    const [openModal, setOpenModal] = useState(false);
    const [editingItem, setEditingItem] = useState(null);

    useEffect(() => {
        const delayDebounceFn = setTimeout(() => {
            dispatch(fetchCustomers({ page, limit: 10, search }));
        }, 500);
        return () => clearTimeout(delayDebounceFn);
    }, [page, search, dispatch]);

    const formik = useFormik({
        initialValues: {
            name: '', contact: { email: '', phone: '' },
            address: { street: '', city: '', state: '', country: '', postalCode: '' },
            taxId: '', creditLimit: 0, notes: ''
        },
        validationSchema,
        onSubmit: async (values) => {
            if (editingItem) {
                await dispatch(updateCustomer({ id: editingItem._id, ...values }));
            } else {
                await dispatch(createCustomer(values));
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
        if (window.confirm('Are you sure you want to remove this customer?')) {
            dispatch(deleteCustomer(row._id));
        }
    };

    const columns = [
        { id: 'name', label: 'Customer Name' },
        { id: 'contact.email', label: 'Email', render: (row) => row.contact?.email },
        { id: 'contact.phone', label: 'Phone', render: (row) => row.contact?.phone },
        { id: 'address.city', label: 'Location', render: (row) => `${row.address?.city}, ${row.address?.country}` },
        {
            id: 'creditLimit', label: 'Credit Limit', render: (row) => (
                <Chip label={`₹${row.creditLimit.toLocaleString()}`} size="small" variant="outlined" />
            )
        },
    ];

    return (
        <Box className="fade-in">
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 4, flexWrap: 'wrap', gap: 2 }}>
                <Typography variant="h4" sx={{ fontWeight: 800 }}>Customers Directory</Typography>
                <Box sx={{ display: 'flex', gap: 2 }}>
                    <TextField
                        size="small"
                        placeholder="Search customers..."
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        InputProps={{
                            startAdornment: <InputAdornment position="start"><SearchRounded fontSize="small" /></InputAdornment>,
                        }}
                        sx={{ width: 250 }}
                    />
                    <Button variant="contained" startIcon={<AddRounded />} onClick={() => handleOpenModal()}>
                        Add Customer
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
                <DialogTitle>{editingItem ? 'Edit Customer' : 'Add New Customer'}</DialogTitle>
                <DialogContent dividers>
                    <Box component="form" id="customer-form" onSubmit={formik.handleSubmit}>
                        <Grid container spacing={2}>
                            <Grid item xs={12} sm={6}>
                                <TextField fullWidth label="Company / Name" name="name" {...formik.getFieldProps('name')} error={formik.touched.name && Boolean(formik.errors.name)} helperText={formik.touched.name && formik.errors.name} />
                            </Grid>
                            <Grid item xs={12} sm={6}>
                                <TextField fullWidth label="Tax ID / GST" name="taxId" {...formik.getFieldProps('taxId')} />
                            </Grid>

                            <Grid item xs={12}><Typography variant="subtitle2" sx={{ color: '#adb5bd' }}>Contact Info</Typography></Grid>
                            <Grid item xs={12} sm={6}>
                                <TextField fullWidth label="Email" name="contact.email" {...formik.getFieldProps('contact.email')} error={formik.touched.contact?.email && Boolean(formik.errors.contact?.email)} helperText={formik.touched.contact?.email && formik.errors.contact?.email} />
                            </Grid>
                            <Grid item xs={12} sm={6}>
                                <TextField fullWidth label="Phone" name="contact.phone" {...formik.getFieldProps('contact.phone')} error={formik.touched.contact?.phone && Boolean(formik.errors.contact?.phone)} helperText={formik.touched.contact?.phone && formik.errors.contact?.phone} />
                            </Grid>

                            <Grid item xs={12}><Typography variant="subtitle2" sx={{ color: '#adb5bd' }}>Address Info</Typography></Grid>
                            <Grid item xs={12} sm={6}>
                                <TextField fullWidth label="Street Address" name="address.street" {...formik.getFieldProps('address.street')} error={formik.touched.address?.street && Boolean(formik.errors.address?.street)} helperText={formik.touched.address?.street && formik.errors.address?.street} />
                            </Grid>
                            <Grid item xs={12} sm={6}>
                                <TextField fullWidth label="City" name="address.city" {...formik.getFieldProps('address.city')} error={formik.touched.address?.city && Boolean(formik.errors.address?.city)} helperText={formik.touched.address?.city && formik.errors.address?.city} />
                            </Grid>
                            <Grid item xs={12} sm={4}>
                                <TextField fullWidth label="State" name="address.state" {...formik.getFieldProps('address.state')} />
                            </Grid>
                            <Grid item xs={12} sm={4}>
                                <TextField fullWidth label="Country" name="address.country" {...formik.getFieldProps('address.country')} error={formik.touched.address?.country && Boolean(formik.errors.address?.country)} helperText={formik.touched.address?.country && formik.errors.address?.country} />
                            </Grid>
                            <Grid item xs={12} sm={4}>
                                <TextField fullWidth label="Zip Code" name="address.postalCode" {...formik.getFieldProps('address.postalCode')} />
                            </Grid>

                            <Grid item xs={12}><Typography variant="subtitle2" sx={{ color: '#adb5bd' }}>Financials</Typography></Grid>
                            <Grid item xs={12} sm={6}>
                                <TextField fullWidth label="Credit Limit (₹)" name="creditLimit" type="number" {...formik.getFieldProps('creditLimit')} error={formik.touched.creditLimit && Boolean(formik.errors.creditLimit)} helperText={formik.touched.creditLimit && formik.errors.creditLimit} />
                            </Grid>
                        </Grid>
                    </Box>
                </DialogContent>
                <DialogActions sx={{ p: 2 }}>
                    <Button onClick={handleCloseModal} color="inherit">Cancel</Button>
                    <Button type="submit" form="customer-form" variant="contained">
                        {editingItem ? 'Save Changes' : 'Add Customer'}
                    </Button>
                </DialogActions>
            </Dialog>
        </Box>
    );
}
