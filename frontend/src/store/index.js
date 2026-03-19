import { configureStore } from '@reduxjs/toolkit';
import authReducer from './slices/authSlice';
import productReducer from './slices/productSlice';
import customerReducer from './slices/customerSlice';
import supplierReducer from './slices/supplierSlice';
import salesOrderReducer from './slices/salesOrderSlice';
import purchaseOrderReducer from './slices/purchaseOrderSlice';
import grnReducer from './slices/grnSlice';
import invoiceReducer from './slices/invoiceSlice';
import userReducer from './slices/userSlice';

export const store = configureStore({
    reducer: {
        auth: authReducer,
        products: productReducer,
        customers: customerReducer,
        suppliers: supplierReducer,
        salesOrders: salesOrderReducer,
        purchaseOrders: purchaseOrderReducer,
        grn: grnReducer,
        invoices: invoiceReducer,
        users: userReducer,
    },
    middleware: (getDefaultMiddleware) =>
        getDefaultMiddleware({ serializableCheck: false }),
});
