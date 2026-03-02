import React from 'react';
import Enzyme, { shallow } from 'enzyme';
import Adapter from 'enzyme-adapter-react-16';
import FormCreateButton from './FormCreateButton';
import { Button } from '@material-ui/core';

Enzyme.configure({ adapter: new Adapter() });
const handleClick = jest.fn();
const initialProps = {
  buttonText: 'Create',
  type: 'submit',
  disabled: false,
  handleButtonClick: handleClick,
};

const setup = (props = { ...initialProps }) => {
  return shallow(<FormCreateButton {...props} />);
};

jest.mock('react-router-dom', () => ({
  ...jest.requireActual('react-router-dom'),
  useLocation: () => ({
    pathname: 'localhost:3000/',
  }),
}));

test('check the component loads and it has a button ', () => {
  const wrapper = setup();
  const formCreateButton = wrapper.find(Button).at(0);
  expect(formCreateButton.length).toBe(1);
});

test('check formCreateButton props are reflected in Button component', () => {
  const wrapper = setup();
  const formCreateButton = wrapper.find(Button).at(0);

  expect(formCreateButton.props().children).toBe('Create');
  expect(formCreateButton.props().color).toBe('primary');
  expect(formCreateButton.props().disabled).toBe(false);
});
test('check clicking on the formCreateButton calls the handle click from props', () => {
  const wrapper = setup();
  const formCreateButton = wrapper.find(Button).at(0);
  formCreateButton.props().onClick();
  expect(handleClick).toHaveBeenCalled();
});
