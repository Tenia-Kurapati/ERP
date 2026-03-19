import React, { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Link, useNavigate } from 'react-router-dom';
import { Box, Button, TextField, Typography, Container, Paper, CircularProgress, InputAdornment, IconButton } from '@mui/material';
import { Visibility, VisibilityOff, LockRounded, EmailRounded } from '@mui/icons-material';
import { useFormik } from 'formik';
import * as Yup from 'yup';
import { loginUser } from '../store/slices/authSlice';

export default function Login() {
    const dispatch = useDispatch();
    const navigate = useNavigate();
    const { loading } = useSelector((state) => state.auth);
    const [showPassword, setShowPassword] = useState(false);

    const formik = useFormik({
        initialValues: { email: '', password: '' },
        validationSchema: Yup.object({
            email: Yup.string().email('Invalid email address').required('Email is required'),
            password: Yup.string().min(6, 'Password must be at least 6 characters').required('Password is required'),
        }),
        onSubmit: async (values) => {
            const result = await dispatch(loginUser(values));
            if (result.meta.requestStatus === 'fulfilled') {
                navigate('/dashboard');
            }
        },
    });

    return (
        <Container component="main" maxWidth="xs" sx={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <Paper elevation={0} className="glass-card" sx={{ p: 4, width: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                <Box sx={{ width: 48, height: 48, borderRadius: 3, background: 'linear-gradient(135deg, #ffffff, #ced4da)', display: 'flex', alignItems: 'center', justifyContent: 'center', mb: 2 }}>
                    <LockRounded sx={{ color: '#121212', fontSize: 24 }} />
                </Box>
                <Typography component="h1" variant="h5" sx={{ mb: 1, fontWeight: 700 }}>
                    Welcome Back
                </Typography>
                <Typography variant="body2" sx={{ color: '#adb5bd', mb: 4 }}>
                    Sign in to access your ERP dashboard
                </Typography>

                <Box component="form" onSubmit={formik.handleSubmit} sx={{ width: '100%' }}>
                    <TextField
                        fullWidth
                        id="email"
                        name="email"
                        placeholder="Email Address"
                        variant="outlined"
                        margin="normal"
                        value={formik.values.email}
                        onChange={formik.handleChange}
                        error={formik.touched.email && Boolean(formik.errors.email)}
                        helperText={formik.touched.email && formik.errors.email}
                        InputProps={{
                            startAdornment: <InputAdornment position="start"><EmailRounded sx={{ color: '#6c757d' }} /></InputAdornment>,
                        }}
                    />
                    <TextField
                        fullWidth
                        id="password"
                        name="password"
                        type={showPassword ? 'text' : 'password'}
                        placeholder="Password"
                        variant="outlined"
                        margin="normal"
                        value={formik.values.password}
                        onChange={formik.handleChange}
                        error={formik.touched.password && Boolean(formik.errors.password)}
                        helperText={formik.touched.password && formik.errors.password}
                        InputProps={{
                            startAdornment: <InputAdornment position="start"><LockRounded sx={{ color: '#6c757d' }} /></InputAdornment>,
                            endAdornment: (
                                <InputAdornment position="end">
                                    <IconButton onClick={() => setShowPassword(!showPassword)} edge="end" sx={{ color: '#6c757d' }}>
                                        {showPassword ? <VisibilityOff /> : <Visibility />}
                                    </IconButton>
                                </InputAdornment>
                            ),
                        }}
                    />
                    <Button
                        type="submit"
                        fullWidth
                        variant="contained"
                        disabled={loading}
                        sx={{ mt: 3, mb: 2, py: 1.5, fontSize: '1rem' }}
                    >
                        {loading ? <CircularProgress size={24} color="inherit" /> : 'Log In'}
                    </Button>
                    <Box sx={{ textAlign: 'center' }}>
                        <Link to="/register" style={{ color: '#f8f9fa', textDecoration: 'none', fontSize: '0.875rem' }}>
                            Don't have an account? Sign up
                        </Link>
                    </Box>
                </Box>
            </Paper>
        </Container>
    );
}
