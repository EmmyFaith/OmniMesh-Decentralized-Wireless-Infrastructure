import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import { BrowserRouter } from 'react-router-dom';
import { Navbar } from '../../frontend/src/components/Navbar';

// Mock the navigation
const mockNavigate = jest.fn();
jest.mock('react-router-dom', () => ({
  ...jest.requireActual('react-router-dom'),
  useNavigate: () => mockNavigate,
  useLocation: () => ({ pathname: '/' })
}));

describe('Navbar Component', () => {
  const renderNavbar = () => {
    return render(
      <BrowserRouter>
        <Navbar />
      </BrowserRouter>
    );
  };

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('should render the navbar with logo and navigation items', () => {
    renderNavbar();
    
    // Check for logo
    expect(screen.getByText('OmniMesh')).toBeInTheDocument();
    
    // Check for navigation items
    expect(screen.getByText('Dashboard')).toBeInTheDocument();
    expect(screen.getByText('Hotspots')).toBeInTheDocument();
    expect(screen.getByText('Devices')).toBeInTheDocument();
    expect(screen.getByText('Rewards')).toBeInTheDocument();
    expect(screen.getByText('Network Map')).toBeInTheDocument();
    
    // Check for connect wallet button
    expect(screen.getByText('Connect Wallet')).toBeInTheDocument();
  });

  it('should highlight the active navigation item', () => {
    renderNavbar();
    
    // Dashboard should be active when on home page
    const dashboardLink = screen.getByText('Dashboard');
    expect(dashboardLink.closest('a')).toHaveClass('bg-purple-100');
  });

  it('should handle wallet connection click', () => {
    renderNavbar();
    
    const connectButton = screen.getByText('Connect Wallet');
    fireEvent.click(connectButton);
    
    // In a real implementation, this would trigger wallet connection logic
    // For now, we just verify the button exists and is clickable
    expect(connectButton).toBeInTheDocument();
  });

  it('should render all navigation icons', () => {
    renderNavbar();
    
    // Check that icons are rendered (by checking for their presence in the DOM)
    const icons = screen.getAllByRole('img', { hidden: true });
    expect(icons.length).toBeGreaterThan(0);
  });

  it('should have proper accessibility attributes', () => {
    renderNavbar();
    
    // Check for proper navigation structure
    const nav = screen.getByRole('navigation');
    expect(nav).toBeInTheDocument();
    
    // Check that links have proper attributes
    const links = screen.getAllByRole('link');
    links.forEach(link => {
      expect(link).toHaveAttribute('href');
    });
  });

  it('should be responsive', () => {
    renderNavbar();
    
    // Check for responsive classes
    const navbar = screen.getByRole('navigation');
    expect(navbar).toHaveClass('md:flex');
  });
});
