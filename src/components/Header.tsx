import React from 'react';
import { GlobalNavbar, GlobalNavbarProps } from './navbar/GlobalNavbar';

export const Header: React.FC<GlobalNavbarProps> = (props) => {
  return <GlobalNavbar {...props} />;
};

export default Header;
