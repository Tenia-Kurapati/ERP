import React, { useEffect } from 'react';
import { Box, Typography, Grid, Paper, IconButton } from '@mui/material';
import { InventoryRounded, PeopleRounded, ShoppingCartRounded, AttachMoneyRounded } from '@mui/icons-material';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, ResponsiveContainer, LineChart, Line } from 'recharts';
import { useDispatch, useSelector } from 'react-redux';
import { fetchSalesOrders } from '../store/slices/salesOrderSlice';
import { fetchProducts } from '../store/slices/productSlice';
import { fetchCustomers } from '../store/slices/customerSlice';

const StatCard = ({ title, value, icon, color, gradient }) => (
    <Paper elevation={0} className="glass-card" sx={{ p: 3, position: 'relative', overflow: 'hidden' }}>
        <Box sx={{
            position: 'absolute', top: -15, right: -15, width: 90, height: 90,
            background: gradient, opacity: 0.1, borderRadius: '50%',
        }} />
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
            <Box>
                <Typography variant="body2" sx={{ color: '#adb5bd', fontWeight: 600, mb: 1, textTransform: 'uppercase', letterSpacing: 1 }}>
                    {title}
                </Typography>
                <Typography variant="h4" sx={{ color: '#f8f9fa', fontWeight: 800 }}>
                    {value}
                </Typography>
            </Box>
            <Box sx={{ p: 1.5, borderRadius: 3, background: `${color}15` }}>
                {React.cloneElement(icon, { sx: { color, fontSize: 28 } })}
            </Box>
        </Box>
    </Paper>
);

const salesData = [
    { name: 'Mon', sales: 4000 },
    { name: 'Tue', sales: 3000 },
    { name: 'Wed', sales: 2000 },
    { name: 'Thu', sales: 2780 },
    { name: 'Fri', sales: 1890 },
    { name: 'Sat', sales: 2390 },
    { name: 'Sun', sales: 3490 },
];

export default function Dashboard() {
    const dispatch = useDispatch();
    const { user } = useSelector((state) => state.auth);
    const { pagination: salesPagination } = useSelector((state) => state.salesOrders);
    const { pagination: productPagination } = useSelector((state) => state.products);
    const { pagination: customerPagination } = useSelector((state) => state.customers);

    useEffect(() => {
        dispatch(fetchSalesOrders({ limit: 1 }));
        dispatch(fetchProducts({ limit: 1 }));
        dispatch(fetchCustomers({ limit: 1 }));
    }, [dispatch]);

    return (
        <Box className="fade-in">
            <Box sx={{ mb: 4 }}>
                <Typography variant="h4" sx={{ fontWeight: 800, color: '#f8f9fa', mb: 1 }}>
                    Dashboard Overview
                </Typography>
                <Typography variant="body1" sx={{ color: '#adb5bd' }}>
                    Here's what's happening in your business today.
                </Typography>
            </Box>

            <Grid container spacing={3} sx={{ mb: 4 }}>
                <Grid item xs={12} sm={6} md={3}>
                    <StatCard
                        title="Total Revenue"
                        value="₹45,231"
                        icon={<AttachMoneyRounded />}
                        color="#ffffff"
                        gradient="linear-gradient(135deg, #ffffff, #e9ecef)"
                    />
                </Grid>
                <Grid item xs={12} sm={6} md={3}>
                    <StatCard
                        title="Sales Orders"
                        value={salesPagination?.total || 0}
                        icon={<ShoppingCartRounded />}
                        color="#adb5bd"
                        gradient="linear-gradient(135deg, #adb5bd, #ced4da)"
                    />
                </Grid>
                <Grid item xs={12} sm={6} md={3}>
                    <StatCard
                        title="Total Products"
                        value={productPagination?.total || 0}
                        icon={<InventoryRounded />}
                        color="#6c757d"
                        gradient="linear-gradient(135deg, #6c757d, #adb5bd)"
                    />
                </Grid>
                <Grid item xs={12} sm={6} md={3}>
                    <StatCard
                        title="Customers"
                        value={customerPagination?.total || 0}
                        icon={<PeopleRounded />}
                        color="#ffffff"
                        gradient="linear-gradient(135deg, #ffffff, #adb5bd)"
                    />
                </Grid>
            </Grid>

            <Grid container spacing={3}>
                <Grid item xs={12} lg={8}>
                    <Paper elevation={0} className="glass-card" sx={{ p: 3, height: 400 }}>
                        <Typography variant="h6" sx={{ mb: 3, fontWeight: 700 }}>Revenue Overview</Typography>
                        <ResponsiveContainer width="100%" height="85%">
                            <BarChart data={salesData} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
                                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" vertical={false} />
                                <XAxis dataKey="name" stroke="#adb5bd" tick={{ fill: '#adb5bd' }} axisLine={false} tickLine={false} />
                                <YAxis stroke="#adb5bd" tick={{ fill: '#adb5bd' }} axisLine={false} tickLine={false} />
                                <RechartsTooltip cursor={{ fill: 'rgba(255,255,255,0.05)' }} contentStyle={{ backgroundColor: '#1e1e1e', borderRadius: 8, border: '1px solid rgba(255,255,255,0.1)', color: '#fff' }} />
                                <Bar dataKey="sales" fill="#ffffff" radius={[4, 4, 0, 0]} barSize={40} />
                            </BarChart>
                        </ResponsiveContainer>
                    </Paper>
                </Grid>
                <Grid item xs={12} lg={4}>
                    <Paper elevation={0} className="glass-card" sx={{ p: 3, height: 400 }}>
                        <Typography variant="h6" sx={{ mb: 3, fontWeight: 700 }}>Active Users</Typography>
                        <ResponsiveContainer width="100%" height="85%">
                            <LineChart data={salesData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" vertical={false} />
                                <XAxis dataKey="name" stroke="#adb5bd" tick={{ fill: '#adb5bd' }} axisLine={false} tickLine={false} />
                                <YAxis stroke="#adb5bd" tick={{ fill: '#adb5bd' }} axisLine={false} tickLine={false} />
                                <RechartsTooltip contentStyle={{ backgroundColor: '#1e1e1e', borderRadius: 8, border: '1px solid rgba(255,255,255,0.1)' }} />
                                <Line type="monotone" dataKey="sales" stroke="#ffffff" strokeWidth={3} dot={{ r: 4, fill: '#ffffff', strokeWidth: 2 }} activeDot={{ r: 6 }} />
                            </LineChart>
                        </ResponsiveContainer>
                    </Paper>
                </Grid>
            </Grid>
        </Box>
    );
}
