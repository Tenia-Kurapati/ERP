import React from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import {
    Drawer, Box, List, ListItem, ListItemButton, ListItemIcon, ListItemText,
    Typography, Chip, Divider, useMediaQuery, useTheme, Avatar,
} from '@mui/material';
import {
    DashboardRounded, InventoryRounded, PeopleRounded, LocalShippingRounded,
    ShoppingCartRounded, ReceiptRounded, AssignmentRounded, FactCheckRounded,
    AdminPanelSettingsRounded, BarChartRounded,
} from '@mui/icons-material';
import { useSelector } from 'react-redux';

const NAV_ITEMS = [
    { label: 'Dashboard', path: '/dashboard', icon: <DashboardRounded />, roles: ['admin', 'sales', 'purchase', 'inventory'] },
    { label: 'Products', path: '/products', icon: <InventoryRounded />, roles: ['admin', 'sales', 'purchase', 'inventory'] },
    { label: 'Customers', path: '/customers', icon: <PeopleRounded />, roles: ['admin', 'sales'] },
    { label: 'Suppliers', path: '/suppliers', icon: <LocalShippingRounded />, roles: ['admin', 'purchase'] },
    { label: 'Sales Orders', path: '/sales-orders', icon: <ShoppingCartRounded />, roles: ['admin', 'sales'] },
    { label: 'Purchase Orders', path: '/purchase-orders', icon: <ReceiptRounded />, roles: ['admin', 'purchase'] },
    { label: 'GRN', path: '/grn', icon: <FactCheckRounded />, roles: ['admin', 'purchase', 'inventory'] },
    { label: 'Invoices', path: '/invoices', icon: <AssignmentRounded />, roles: ['admin', 'sales'] },
    { label: 'User Management', path: '/admin', icon: <AdminPanelSettingsRounded />, roles: ['admin'] },
];

const ROLE_COLORS = {
    admin: '#ffffff',
    sales: '#ced4da',
    purchase: '#adb5bd',
    inventory: '#6c757d',
};

const SidebarContent = ({ onClose }) => {
    const { user } = useSelector((state) => state.auth);
    const location = useLocation();
    const filteredNav = NAV_ITEMS.filter((item) => item.roles.includes(user?.role));

    return (
        <Box sx={{ display: 'flex', flexDirection: 'column', height: '100%', overflow: 'hidden', background: '#121212' }}>
            {/* Logo */}
            <Box sx={{ p: 3, display: 'flex', alignItems: 'center', gap: 1.5 }}>
                <Box sx={{
                    width: 40, height: 40, borderRadius: 2,
                    background: 'linear-gradient(135deg, #ffffff, #ced4da)',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                }}>
                    <BarChartRounded sx={{ color: '#121212', fontSize: 22 }} />
                </Box>
                <Box>
                    <Typography variant="h6" sx={{ fontWeight: 800, lineHeight: 1, fontSize: '1rem', color: '#f8f9fa' }}>
                        ERP System
                    </Typography>
                    <Typography variant="caption" sx={{ color: '#adb5bd', fontSize: '0.7rem' }}>
                        Management Suite
                    </Typography>
                </Box>
            </Box>

            <Divider sx={{ borderColor: 'rgba(255,255,255,0.06)', mx: 2 }} />

            {/* User Card */}
            <Box sx={{ px: 2, py: 2 }}>
                <Box sx={{
                    display: 'flex', alignItems: 'center', gap: 1.5,
                    p: 1.5, borderRadius: 2, background: 'rgba(255,255,255,0.05)',
                    border: '1px solid rgba(255,255,255,0.1)',
                }}>
                    <Avatar sx={{
                        width: 36, height: 36, fontSize: '0.875rem', fontWeight: 700,
                        background: 'linear-gradient(135deg, #adb5bd, #e9ecef)',
                        color: '#121212'
                    }}>
                        {user?.name?.charAt(0)?.toUpperCase()}
                    </Avatar>
                    <Box sx={{ flex: 1, minWidth: 0 }}>
                        <Typography variant="body2" sx={{ fontWeight: 600, color: '#f8f9fa', mb: 0.3, noWrap: true }}>
                            {user?.name}
                        </Typography>
                        <Chip
                            label={user?.role?.toUpperCase()}
                            size="small"
                            sx={{
                                height: 18, fontSize: '0.6rem', fontWeight: 700,
                                bgcolor: `${ROLE_COLORS[user?.role] || '#adb5bd'}22`,
                                color: ROLE_COLORS[user?.role] || '#adb5bd',
                                border: `1px solid ${ROLE_COLORS[user?.role] || '#adb5bd'}44`,
                            }}
                        />
                    </Box>
                </Box>
            </Box>

            {/* Navigation */}
            <Box sx={{ flex: 1, overflowY: 'auto', px: 1.5, pb: 2 }}>
                <Typography variant="caption" sx={{ color: '#6c757d', px: 1.5, fontWeight: 700, letterSpacing: '0.1em', fontSize: '0.65rem' }}>
                    NAVIGATION
                </Typography>
                <List dense sx={{ mt: 0.5 }}>
                    {filteredNav.map((item) => {
                        const isActive = location.pathname === item.path;
                        return (
                            <ListItem key={item.path} disablePadding sx={{ mb: 0.5 }}>
                                <ListItemButton
                                    component={NavLink}
                                    to={item.path}
                                    onClick={onClose}
                                    sx={{
                                        borderRadius: 2,
                                        py: 1.2,
                                        px: 1.5,
                                        transition: 'all 0.2s',
                                        background: isActive ? 'rgba(255,255,255,0.1)' : 'transparent',
                                        border: isActive ? '1px solid rgba(255,255,255,0.15)' : '1px solid transparent',
                                        '&:hover': {
                                            background: 'rgba(255,255,255,0.05)',
                                            transform: 'translateX(3px)',
                                        },
                                    }}
                                >
                                    <ListItemIcon sx={{
                                        minWidth: 36,
                                        color: isActive ? '#ffffff' : '#adb5bd',
                                        '& svg': { fontSize: 20 },
                                    }}>
                                        {item.icon}
                                    </ListItemIcon>
                                    <ListItemText
                                        primary={item.label}
                                        primaryTypographyProps={{
                                            fontSize: '0.875rem',
                                            fontWeight: isActive ? 700 : 500,
                                            color: isActive ? '#ffffff' : '#adb5bd',
                                        }}
                                    />
                                    {isActive && (
                                        <Box sx={{
                                            width: 4, height: 20, borderRadius: 2,
                                            background: '#ffffff',
                                        }} />
                                    )}
                                </ListItemButton>
                            </ListItem>
                        );
                    })}
                </List>
            </Box>

            {/* Footer */}
            <Box sx={{ p: 2, borderTop: '1px solid rgba(255,255,255,0.06)' }}>
                <Typography variant="caption" sx={{ color: '#6c757d', display: 'block', textAlign: 'center' }}>
                    ERP System v1.0.0
                </Typography>
            </Box>
        </Box>
    );
};

export default function Sidebar({ drawerWidth, mobileOpen, onClose }) {
    const theme = useTheme();
    const isMobile = useMediaQuery(theme.breakpoints.down('md'));

    return (
        <>
            {/* Mobile Drawer */}
            <Drawer
                variant="temporary"
                open={mobileOpen}
                onClose={onClose}
                ModalProps={{ keepMounted: true }}
                sx={{
                    display: { xs: 'block', md: 'none' },
                    '& .MuiDrawer-paper': { width: drawerWidth, borderRight: '1px solid rgba(255,255,255,0.08)' },
                }}
            >
                <SidebarContent onClose={onClose} />
            </Drawer>

            {/* Desktop Drawer */}
            <Drawer
                variant="permanent"
                sx={{
                    display: { xs: 'none', md: 'block' },
                    width: drawerWidth,
                    flexShrink: 0,
                    '& .MuiDrawer-paper': { width: drawerWidth, boxSizing: 'border-box', borderRight: '1px solid rgba(255,255,255,0.08)' },
                }}
                open
            >
                <SidebarContent onClose={() => { }} />
            </Drawer>
        </>
    );
}
