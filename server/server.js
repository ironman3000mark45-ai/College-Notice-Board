import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import connectDB from './config/db.js';
import routes from './routes/index.js';

const app = express();
app.use(cors());
app.use(express.json());
app.use('/uploads', express.static('uploads'));
app.use('/api', routes);
app.use((e, req, res, next) => {
  const bad = ['ValidationError', 'CastError', 'MulterError'].includes(e.name) || e.message?.includes('PDF');
  res.status(bad ? 400 : 500).json({ message: e.message });
});
await connectDB();
app.listen(process.env.PORT || 5000, () => console.log('Server running on port ' + (process.env.PORT || 5000)));
