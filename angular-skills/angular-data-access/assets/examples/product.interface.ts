import type { User } from '../../auth/models/user.interface';
import type { Gender } from './gender.type';
import type { Size } from './size.type';

export interface Product {
  id: string;
  title: string;
  price: number;
  description: string;
  slug: string;
  stock: number;
  sizes: Size[];
  gender: Gender;
  tags: string[];
  images: string[];
  user: User;
}
