import React from 'react';
import Enzyme, { shallow } from 'enzyme';
import Adapter from 'enzyme-adapter-react-16';
import FormTextField from './FormTextField';
import { TextField } from '@material-ui/core';
import { act } from '@testing-library/react';

Enzyme.configure({ adapter: new Adapter() });
const handleInput = jest.fn();
const handleClick = jest.fn();
const handlePressEnter = jest.fn();
const initialProps = {
  id: 'keyword',
  label: 'Keyword',
  placeholder: 'Enter Keyword',
  handleButtonClick: handleClick,
  inputValue: '',
  setInputValue: handleInput,
  handleEnter: handlePressEnter,
};

const setup = (props = { ...initialProps }) => {
  return shallow(<FormTextField {...props} />);
};

jest.mock('react-router-dom', () => ({
  ...jest.requireActual('react-router-dom'),
  useLocation: () => ({
    pathname: 'localhost:3000/',
  }),
}));

test('check the component loads and it has a  text field ', () => {
  const wrapper = setup();
  const textfield = wrapper.find(TextField).at(0);
  expect(textfield.length).toBe(1);
});

test('check textfield props are reflected in text area component', () => {
  const wrapper = setup();
  const textfield = wrapper.find(TextField).at(0);
  expect(textfield.props().id).toBe('keyword');
  expect(textfield.props().label).toBe('Keyword');
  expect(textfield.props().placeholder).toBe('Enter Keyword');
});

test('check initial value of text field is empty', () => {
  const wrapper = setup();
  const textfield = wrapper.find(TextField).at(0);
  expect(textfield.props().value).toBe('');
});

test('check entering new data calls the useState set function from props', async () => {
  const wrapper = setup();
  const textfield = wrapper.find(TextField).at(0);
  const event = { target: { value: 'covid' } };
  await act(async () => {
    textfield.simulate('change', event);
  });
  expect(handleInput).toHaveBeenCalled();
});

test('check pressing enter calls the  function from props', async () => {
  const wrapper = setup();
  const textfield = wrapper.find(TextField).at(0);
  const event = {
    target: { value: 'covid' },
    keyCode: 13,
    preventDefault: jest.fn(),
  };
  await act(async () => {
    textfield.simulate('keydown', event);
  });
  expect(handlePressEnter).toHaveBeenCalled();
});
