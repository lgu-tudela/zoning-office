import React from 'react';
import { Link } from 'react-router-dom';
import Button from '../components/common/Button';

export default function NotFound() {
  return (
    <div className="mx-auto max-w-xl px-4 py-24 text-center space-y-5">
      <p className="text-sm font-bold uppercase tracking-wider text-forest-700">404</p>
      <h1 className="text-3xl font-extrabold text-slate-900">Page Not Found</h1>
      <p className="text-sm text-slate-600">
        The requested portal page could not be found. Use the navigation bar or return to the
        homepage.
      </p>
      <div className="pt-2">
        <Link to="/">
          <Button variant="primary">Return to Homepage</Button>
        </Link>
      </div>
    </div>
  );
}
