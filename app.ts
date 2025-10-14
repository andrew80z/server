import express, { Request, Response, NextFunction } from 'express';
import { errorHandler } from './middleware/errors';
import mongoose from 'mongoose';
import morgan from 'morgan';
import userRoutes from './routes/userRoutes';
import { MONGODB_URI } from './config';
import fs from 'fs';
import path from 'path';
import timeout from 'connect-timeout';


const app = express();
const timeoutTime = '30s';
const accessLogStream = fs.createWriteStream(path.join(__dirname, 'logs', 'access.log'), { flags: 'a' });
app.use(timeout(timeoutTime));
app.use((req, res, next) =>{
  if(!req.timedout) next();
});

app.use(express.json());
app.use(morgan(':remote-addr :method :url :status :res[content-length] - :response-time ms', { stream: accessLogStream }));
app.use(userRoutes);

mongoose.connect(MONGODB_URI).then(() => {
  console.log('Connected to MongoDB');
});

app.use(errorHandler);
export default app;