import React from 'react';
import Enzyme, { shallow } from 'enzyme';
import Adapter from 'enzyme-adapter-react-16';
import OverlayLoader from './OverlayLoader';
import { act } from '@testing-library/react';
import Modal from '@material-ui/core/Modal';
import Backdrop from '@material-ui/core/Backdrop';
import Fade from '@material-ui/core/Fade';
import { CircularProgress } from '@material-ui/core';

Enzyme.configure({ adapter: new Adapter() });

const setup = (props = {}) => {
  return shallow(<OverlayLoader {...props} />);
};

jest.mock('react-router-dom', () => ({
  ...jest.requireActual('react-router-dom'),
  useLocation: () => ({
    pathname: 'localhost:3000/',
  }),
}));

test('check the component loads the modal component ', () => {
  const wrapper = setup();
  const loadingContainer = wrapper.find(Modal).at(0);
  expect(loadingContainer.length).toBe(1);
  expect(wrapper.find(Fade).at(0).length).toBe(1);
  expect(wrapper.find(CircularProgress).at(0).length).toBe(1);
});
