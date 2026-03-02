import React from 'react';
import { render, screen } from '@testing-library/react';
import Main from './Main';

test('renders learn react link', () => {
  render(<Main />);

  screen.debug();
 // const linkElement = getByText(/learn react/i);
  //qexpect(linkElement).toBeInTheDocument();
});
