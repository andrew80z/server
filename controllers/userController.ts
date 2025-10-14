import { Request, Response, NextFunction } from 'express';
import User from '../models/User';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { JWT_SECRET } from '../config';
import { NotFoundError, ValidationError } from '../middleware/errors';

export const register = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { name, email, country, password } = req.body;
    
    // Check if all required fields are present
    if (!name || !email || !country || !password) {
      const missingFields = [];
      if (!name) missingFields.push('name');
      if (!email) missingFields.push('email');
      if (!country) missingFields.push('country');
      if (!password) missingFields.push('password');
      
      return next(new ValidationError(`Missing required fields: ${missingFields.join(', ')}`));
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const newUser = new User({ name, email, country, password: hashedPassword });
    await newUser.save();
    res.json(`New User ${name} with email ${email} registered successfully.`);
  } catch (err) {
    next(err);
  }
};

export const login = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ email }).select('+password'); // Explicitly include password
    if (!user) return res.status(400).json({ error: 'Invalid email or password' });

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) return res.status(400).json({ error: 'Invalid email or password' });

    const token = jwt.sign({ id: user._id }, JWT_SECRET, { expiresIn: '60s' });
    res.json({ message: 'Login successful', token });
  } catch (err) {
    next(err);
  }
};

export const getUsers =  async (_req: Request, res: Response, next: NextFunction) => {
  try {
    const users = await User.find();
    res.json(users);
  } catch (err) {
    next(err); // Pass error to error handler
  }
};

export const getUserById = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const user = await User.findById(req.params.id);
    if (user) {
      res.json(user);
    } else {
      throw new NotFoundError('User not found');
    }
  } catch (err) {
    next(err);
  }
};

export const createUser = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const newUser = new User(req.body);
    await newUser.save();
    res.json(newUser);
  } catch (err) {
    next(err);
  }
};

export const updateUser = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const user = await User.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (user) {
      res.json(user);
    } else {
      throw new NotFoundError('User not found');
    }
  } catch (err) {
    next(err);
  }
};

export const deleteUser = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const user = await User.findByIdAndDelete(req.params.id);
    if (user) {
      res.json({ message: `User with id ${req.params.id} deleted successfully.` });
    } else {
      throw new NotFoundError('User not found');
    }
  } catch (err) {
    next(err);
  }
};
