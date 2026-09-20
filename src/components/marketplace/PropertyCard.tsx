import React from 'react';
import { MarketplaceProperty } from '../../types/marketplace';
import { PropertyListCard } from './PropertyListCard';

interface PropertyCardProps {
  property: MarketplaceProperty;
  isSaved: boolean;
  onToggleSave: (property: MarketplaceProperty) => void;
  isCompared?: boolean;
  onToggleCompare?: (property: MarketplaceProperty) => void;
  onQuickView?: (property: MarketplaceProperty) => void;
  onSelect: (property: MarketplaceProperty) => void;
}

export const PropertyCard: React.FC<PropertyCardProps> = (props) => {
  return <PropertyListCard {...props} />;
};
