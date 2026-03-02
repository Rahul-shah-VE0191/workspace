import React from 'react';
import Enzyme, { shallow } from 'enzyme';
import Adapter from 'enzyme-adapter-react-16';
import Loading from './Loading';

import CircularProgress from '@material-ui/core/CircularProgress';
import { Typography } from '@material-ui/core';

Enzyme.configure({ adapter: new Adapter() });

const setup = (props = {}) => {
  return shallow(<Loading {...props} />);
};

jest.mock('react-router-dom', () => ({
  ...jest.requireActual('react-router-dom'),
  useLocation: () => ({
    pathname: 'localhost:3000/',
  }),
}));

test('check the component loads the content ', () => {
  const wrapper = setup();
  const loadingContainer = wrapper.find(CircularProgress).at(0);
  expect(loadingContainer.length).toBe(1);
});

test('check the Loading text exists in component', () => {
  const wrapper = setup();
  const textContainer = wrapper.find(Typography).at(0);
  expect(textContainer.props().children).toBe('Loading ...');
  expect(textContainer.props().variant).toBe('body1');
});
