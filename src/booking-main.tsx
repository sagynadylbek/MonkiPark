import { createRoot } from 'react-dom/client';
import '../src/index.css';
import { BookingErrorBoundary } from './booking/BookingErrorBoundary';
import { BookingPortalApp } from './booking/BookingPortalApp';

createRoot(document.getElementById('root')!).render(
  <BookingErrorBoundary>
    <BookingPortalApp />
  </BookingErrorBoundary>
);
