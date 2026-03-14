require('dotenv').config({ path: require('path').join(__dirname, '../.env') });
const express = require('express');
const cors = require('cors');

const app = express();

app.use(cors({ origin: process.env.CLIENT_URL || 'http://localhost:5173' }));
app.use(express.json());

app.use('/api/auth',        require('./routes/auth.routes'));
app.use('/api/auth/2fa',    require('./routes/twofa.routes'));
app.use('/api/products',    require('./routes/products.routes'));
app.use('/api/categories',  require('./routes/categories.routes'));
app.use('/api/warehouses',  require('./routes/warehouses.routes'));
app.use('/api/locations',   require('./routes/locations.routes'));
app.use('/api/receipts',    require('./routes/receipts.routes'));
app.use('/api/deliveries',  require('./routes/deliveries.routes'));
app.use('/api/transfers',   require('./routes/transfers.routes'));
app.use('/api/adjustments', require('./routes/adjustments.routes'));
app.use('/api/movements',   require('./routes/movements.routes'));
app.use('/api/dashboard',   require('./routes/dashboard.routes'));

app.use(require('./middleware/errorHandler'));

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`✅ CoreInventory API running on http://localhost:${PORT}`));
