import { randomUUID } from 'node:crypto';

export interface BookData {
  title: string;
  author: string;
  genre: string;
  price: number;
  stock: number;
  description?: string;
}

export interface ShippingAddress {
  fullName: string;
  address: string;
  city: string;
  postcode: string;
}

export function generateUniqueBook(overrides: Partial<BookData> = {}): BookData {
  const id = randomUUID().slice(0, 8);
  return {
    title: `BookNest Test ${id}`,
    author: `Author ${id}`,
    genre: 'Fiction',
    price: 15.5,
    stock: 10,
    description: `Automated book ${id}`,
    ...overrides,
  };
}

export function generateUniqueCustomer() {
  const id = randomUUID().slice(0, 8);
  return {
    name: `Reader ${id}`,
    email: `reader.${id}@booknest.test`,
    password: `Pass${id.replace(/[^a-zA-Z0-9]/g, '')}1!`,
  };
}

export const defaultShipping: ShippingAddress = {
  fullName: 'Maria Petrova',
  address: 'Vitosha Blvd 15',
  city: 'Sofia',
  postcode: '1000',
};

export const searchFilterCases = [
  { name: 'search by existing title word', search: 'Harbor', genre: '', expectedMinCount: 1 },
  { name: 'filter by Fantasy genre', search: '', genre: 'Fantasy', expectedMinCount: 1 },
  { name: 'search with non-existent query', search: `NoSuchBook_${randomUUID()}`, genre: '', expectedMinCount: 0 },
];
