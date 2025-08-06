import React from 'react';
import { TruckIcon, ShieldCheckIcon, ChatBubbleLeftEllipsisIcon, GiftTopIcon } from '@heroicons/react/24/outline';

const features = [
  { icon: TruckIcon, title: 'Fast Shipping', desc: 'Fast, nationwide delivery across Egypt' },
  { icon: GiftTopIcon, title: 'Premium Quality', desc: 'High-quality materials for superior style' },
  { icon: ChatBubbleLeftEllipsisIcon, title: 'Customer Support', desc: 'We’re here anytime to answer your questions' },
  { icon: ShieldCheckIcon, title: '30-Day Warranty', desc: '30-day warranty against manufacturing defects' },
];

const GuaranteeSection: React.FC = () => {
  return (
    <section className="text-center">
      <h2 className="text-3xl font-bold mb-8">La Masia Guarantee</h2>
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-8">
        {features.map((feature, idx) => {
          const Icon = feature.icon;
          return (
            <div key={idx} className="space-y-4">
              <div className="mx-auto w-12 h-12 text-navy">
                <Icon className="w-full h-full" />
              </div>
              <h3 className="text-xl font-semibold">{feature.title}</h3>
              <p className="text-gray-600">{feature.desc}</p>
            </div>
          );
        })}
      </div>
    </section>
  );
};

export default GuaranteeSection; 