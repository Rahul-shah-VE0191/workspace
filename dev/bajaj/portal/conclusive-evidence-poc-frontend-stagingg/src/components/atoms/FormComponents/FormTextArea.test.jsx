import React from 'react';
import Enzyme, { shallow } from 'enzyme';
import Adapter from 'enzyme-adapter-react-16';
import FormTextArea from './FormTextArea';
import { TextField } from '@material-ui/core';
import { act } from '@testing-library/react';

Enzyme.configure({ adapter: new Adapter() });
const handleInput = jest.fn();
const handleClick = jest.fn();

const initialProps = {
  id: 'aliases_tissues',
  label: 'Aliases',
  placeholder: 'Enter aliases',
  handleButtonClick: handleClick,
  inputValue: '',
  setInputValue: handleInput,
};

const setup = (props = { ...initialProps }) => {
  return shallow(<FormTextArea {...props} />);
};

jest.mock('react-router-dom', () => ({
  ...jest.requireActual('react-router-dom'),
  useLocation: () => ({
    pathname: 'localhost:3000/',
  }),
}));

test('check the component loads and it has a  text field ', () => {
  const wrapper = setup();
  const textareaField = wrapper.find(TextField).at(0);
  expect(textareaField.length).toBe(1);
});

test('check textareaField props are reflected in text area component', () => {
  const wrapper = setup();
  const textareaField = wrapper.find(TextField).at(0);
  expect(textareaField.props().id).toBe('aliases_tissues');
  expect(textareaField.props().label).toBe('Aliases');
  expect(textareaField.props().placeholder).toBe('Enter aliases');
});

test('check initial value of text area is empty', () => {
  const wrapper = setup();
  const textareaField = wrapper.find(TextField).at(0);
  expect(textareaField.props().value).toBe('');
});

test('check entering new data calls the useState set function from props', async () => {
  const wrapper = setup();
  const textareaField = wrapper.find(TextField).at(0);
  const event = { target: { value: 'creatinine' } };
  await act(async () => {
    textareaField.simulate('change', event);
  });
  expect(handleInput).toHaveBeenCalled();
});
