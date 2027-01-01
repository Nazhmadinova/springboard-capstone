import '@testing-library/jest-dom/vitest'; // adds checks such as toBeInTheDocument()
import { cleanup } from '@testing-library/react';
import { afterEach } from 'vitest';

afterEach(cleanup); // remove rendered components after each test
