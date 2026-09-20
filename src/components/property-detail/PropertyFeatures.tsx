import React from 'react';
import { DetailedProperty } from '../../types/marketplace';

interface PropertyFeaturesProps {
  property: DetailedProperty;
}

export const PropertyFeatures: React.FC<PropertyFeaturesProps> = ({ property }) => {
  const featuresList = [
    { label: 'Property Type', value: property.propertyType || 'Apartment' },
    { label: 'Transaction Type', value: property.transactionType || (property.status === 'Ready to Move' ? 'Resale' : 'New Booking') },
    { label: 'Super Built-up Area', value: property.areaDisplay || `${property.area} sq.ft` },
    { label: 'Carpet Area', value: property.carpetArea ? `${property.carpetArea} sq.ft` : `${Math.round(property.area * 0.78)} sq.ft` },
    { label: 'Furnishing Status', value: property.furnishing || 'Semi-Furnished' },
    { label: 'Floor Level', value: property.floor || `${property.floorNumber || 12} (Out of ${property.totalFloors || 18})` },
    { label: 'Facing Orientation', value: property.facing || 'North-East' },
    { label: 'Property Age', value: property.ageOfProperty || '2 Years' },
    { label: 'Ownership Type', value: property.ownership || 'Freehold' },
    { label: 'Availability', value: property.possessionDate || 'Immediate' },
    { label: 'Water Supply', value: property.waterSupply || '24 Hours (Borewell & Corporation)' },
    { label: 'Power Backup', value: property.powerBackup || 'Full (100% DG Backup)' },
  ];

  return (
    <section className="bg-white rounded-2xl border border-slate-200/80 p-6 md:p-8 shadow-sm mb-8" data-purpose="property-features">
      <h2 className="text-xl sm:text-2xl font-serif font-bold text-slate-900 mb-6">
        Property Features & Specifications
      </h2>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-y-5 gap-x-8">
        {featuresList.map((item, idx) => (
          <div key={idx} className="flex flex-col pb-3 border-b border-slate-100">
            <span className="text-xs text-slate-500 font-medium uppercase tracking-wider">
              {item.label}
            </span>
            <span className="text-sm sm:text-base font-semibold text-slate-900 mt-1">
              {item.value}
            </span>
          </div>
        ))}
      </div>
    </section>
  );
};
