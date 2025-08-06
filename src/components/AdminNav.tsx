import Link from 'next/link';

const AdminNav = () => {
  const pathname = typeof window !== 'undefined' ? window.location.pathname : '';

  return (
    <div className="flex space-x-2">
      <Link
        href="/admin/orders"
        className={`flex items-center px-4 py-2 text-gray-700 hover:bg-gray-100 ${
          pathname === '/admin/orders' ? 'bg-gray-100' : ''
        }`}
      >
        <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-2" viewBox="0 0 20 20" fill="currentColor">
          <path d="M4 3a2 2 0 100 4h12a2 2 0 100-4H4z" />
          <path fillRule="evenodd" d="M3 8h14v7a2 2 0 01-2 2H5a2 2 0 01-2-2V8zm5 3a1 1 0 011-1h2a1 1 0 110 2H9a1 1 0 01-1-1z" clipRule="evenodd" />
        </svg>
        Orders
      </Link>

      <Link
        href="/admin/shipping"
        className={`flex items-center px-4 py-2 text-gray-700 hover:bg-gray-100 ${
          pathname === '/admin/shipping' ? 'bg-gray-100' : ''
        }`}
      >
        <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-2" viewBox="0 0 20 20" fill="currentColor">
          <path d="M8 16.5a1.5 1.5 0 11-3 0 1.5 1.5 0 013 0zM15 16.5a1.5 1.5 0 11-3 0 1.5 1.5 0 013 0z" />
          <path d="M3 4a1 1 0 00-1 1v10a1 1 0 001 1h1.05a2.5 2.5 0 014.9 0H10a1 1 0 001-1V5a1 1 0 00-1-1H3zM14 7a1 1 0 00-1 1v6.05A2.5 2.5 0 0115.95 16H17a1 1 0 001-1v-5a1 1 0 00-.293-.707l-2-2A1 1 0 0015 7h-1z" />
        </svg>
        Shipping
      </Link>
    </div>
  );
};

export default AdminNav; 