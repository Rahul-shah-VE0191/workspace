import React from 'react';
import Enzyme, { shallow } from 'enzyme';
import Adapter from 'enzyme-adapter-react-16';
import BackButton from './BackButton';
import { Button } from '@material-ui/core';

Enzyme.configure({ adapter: new Adapter() });

const setup = (props = {}) => {
  return shallow(<BackButton {...props} />);
};

const mockGoBack = jest.fn();

jest.mock('react-router-dom', () => ({
  ...jest.requireActual('react-router-dom'),
  useLocation: () => ({
    pathname: 'localhost:3000/',
  }),
  useParams: () => ({ path: 'tissues', code: '1', viewName: 'Create' }),
  useHistory: () => ({
    goBack: mockGoBack,
  }),
}));

test('check the component loads and it has a button ', () => {
  const wrapper = setup();
  const backbutton = wrapper.find(Button).at(0);
  expect(backbutton.length).toBe(1);
  expect(backbutton.props().color).toBe('default');
  expect(backbutton.props().children).toBe('Back');
});

test('check clicking on the backbutton calls history goBack function', () => {
  const wrapper = setup();
  const backbutton = wrapper.find(Button).at(0);
  backbutton.props().onClick();
  expect(mockGoBack).toHaveBeenCalled();
});
