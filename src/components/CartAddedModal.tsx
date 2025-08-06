'use client';

import { Fragment, useEffect, useRef } from 'react';
import { Dialog, Transition } from '@headlessui/react';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { Product } from '@/types';

type CartAddedModalProps = {
  isOpen: boolean;
  onClose: () => void;
  product: Product | null;
  selectedSize: string;
  quantity: number;
};

export default function CartAddedModal({
  isOpen,
  onClose,
  product,
  selectedSize,
  quantity,
}: CartAddedModalProps) {
  const router = useRouter();
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  
  // Handle navigation
  const handleViewCart = () => {
    router.push('/cart');
  };
  
  const handleCheckout = () => {
    router.push('/checkout');
  };
  
  // Get the first product image
  const productImage = product?.images?.[0] || '/images/placeholder.jpg';
  
  // Focus management
  useEffect(() => {
    if (isOpen) {
      // Focus the close button when modal opens
      setTimeout(() => {
        closeButtonRef.current?.focus();
      }, 100);
    }
  }, [isOpen]);
  
  if (!product) return null;

  return (
    <Transition appear show={isOpen} as={Fragment}>
      <Dialog as="div" className="relative z-50" onClose={onClose}>
        {/* Background overlay */}
        <Transition.Child
          as={Fragment}
          enter="ease-out duration-300"
          enterFrom="opacity-0"
          enterTo="opacity-100"
          leave="ease-in duration-200"
          leaveFrom="opacity-100"
          leaveTo="opacity-0"
        >
          <div className="fixed inset-0 bg-black/30" aria-hidden="true" />
        </Transition.Child>

        {/* Modal panel */}
        <div className="fixed inset-0 overflow-y-auto">
          <div className="flex min-h-full items-center justify-center p-4 text-center">
            <Transition.Child
              as={Fragment}
              enter="ease-out duration-300"
              enterFrom="opacity-0 scale-95"
              enterTo="opacity-100 scale-100"
              leave="ease-in duration-200"
              leaveFrom="opacity-100 scale-100"
              leaveTo="opacity-0 scale-95"
            >
              <Dialog.Panel className="w-full max-w-md transform overflow-hidden rounded-2xl bg-gray-900 p-6 text-left align-middle shadow-xl transition-all">
                <Dialog.Title
                  as="h3"
                  className="text-lg font-medium leading-6 text-white mb-4 flex items-center justify-between"
                >
                  <span>Added to Cart</span>
                  <button
                    type="button"
                    className="rounded-full p-1 text-gray-400 hover:text-gray-200 focus:outline-none focus:ring-2 focus:ring-white"
                    onClick={onClose}
                    ref={closeButtonRef}
                    aria-label="Close"
                  >
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                    </svg>
                  </button>
                </Dialog.Title>
                
                <div className="mt-2">
                  <div className="flex items-start space-x-4">
                    <div className="relative h-24 w-24 flex-shrink-0 overflow-hidden rounded-md border border-gray-700">
                      <Image
                        src={productImage}
                        alt={product.name}
                        fill
                        className="object-cover object-center"
                      />
                    </div>
                    <div className="flex flex-col flex-1">
                      <h4 className="text-base font-medium text-white">{product.name}</h4>
                      <p className="mt-1 text-sm text-gray-400">Size: {selectedSize}</p>
                      <p className="mt-1 text-sm text-gray-400">Quantity: {quantity}</p>
                      <p className="mt-1 text-sm font-semibold text-white">
                        ${(product.price * quantity).toFixed(2)}
                      </p>
                    </div>
                  </div>
                </div>

                <div className="mt-6 flex flex-col space-y-3">
                  <button
                    type="button"
                    className="inline-flex justify-center rounded-md border border-transparent bg-maroon px-4 py-2 text-sm font-medium text-white hover:bg-maroon/90 focus:outline-none focus-visible:ring-2 focus-visible:ring-maroon focus-visible:ring-offset-2"
                    onClick={handleCheckout}
                  >
                    Checkout Now
                  </button>
                  <button
                    type="button"
                    className="inline-flex justify-center rounded-md border border-gray-600 bg-gray-800 px-4 py-2 text-sm font-medium text-white hover:bg-gray-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2"
                    onClick={handleViewCart}
                  >
                    View Cart
                  </button>
                  <button
                    type="button"
                    className="inline-flex justify-center rounded-md border border-gray-700 bg-transparent px-4 py-2 text-sm font-medium text-gray-300 hover:bg-gray-800 focus:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2"
                    onClick={onClose}
                  >
                    Continue Shopping
                  </button>
                </div>
              </Dialog.Panel>
            </Transition.Child>
          </div>
        </div>
      </Dialog>
    </Transition>
  );
} 