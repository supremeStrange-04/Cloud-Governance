const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const dotenv = require('dotenv');

dotenv.config();

const app = express();

app.use(cors());
app.use(express.json());

mongoose.connect(process.env.MONGO_URI || 'mongodb://localhost:27017/cloudgov', {
  useNewUrlParser: true,
  useUnifiedTopology: true,
});

const authRoutes = require('./routes/auth');
const reviewRoutes = require('./routes/review');
const reportRoutes = require('./routes/reports');
const requestRoutes = require('./routes/requests');

app.use('/api/auth', authRoutes);
app.use('/api/review', reviewRoutes);
app.use('/api/reports', reportRoutes);
app.use('/api/requests', requestRoutes);

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => console.log(`Server running on port ${PORT}`));