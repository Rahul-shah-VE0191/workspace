import React from 'react';
import Enzyme, { shallow } from 'enzyme';
import Adapter from 'enzyme-adapter-react-16';
import FormEmail from './FormEmail';
import { TextField } from '@material-ui/core';
import { act } from '@testing-library/react';

Enzyme.configure({ adapter: new Adapter() });
const handleInput = jest.fn();
const handleClick = jest.fn();
const handlePressEnter = jest.fn();
const validateEmail = jest.fn((email) => {
  let result = '';
  const regexp =
    /^(([^<>()[\]\\.,;:\s@"]+(\.[^<>()[\]\\.,;:\s@"]+)*)|(".+"))@((\[[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}])|(([a-zA-Z\-0-9]+\.)+[a-zA-Z]{2,}))$/;
  result =
    email && email.length > 0
      ? regexp.test(email) === false
        ? 'error'
        : 'passed'
      : 'passed';

  return result;
});
let initialProps = {
  id: 'email',
  label: 'Email',
  placeholder: 'Enter Email',
  handleButtonClick: handleClick,
  inputValue: '',
  setInputValue: handleInput,
  handleOnBlur: validateEmail,
};

const setup = (props = {}) => {
  return shallow(<FormEmail {...props} />);
};

jest.mock('react-router-dom', () => ({
  ...jest.requireActual('react-router-dom'),
  useLocation: () => ({
    pathname: 'localhost:3000/',
  }),
}));

test('check the component loads and it has a email text field ', () => {
  const wrapper = setup(initialProps);
  const email = wrapper.find(TextField).at(0);
  expect(email.length).toBe(1);
});

test('check email textfield props are reflected in text area component', () => {
  const wrapper = setup(initialProps);
  const email = wrapper.find(TextField).at(0);
  expect(email.props().id).toBe('email');
  expect(email.props().label).toBe('Email');
  expect(email.props().placeholder).toBe('Enter Email');
});

test('check initial value of email field is empty', () => {
  const wrapper = setup(initialProps);
  const email = wrapper.find(TextField).at(0);
  expect(email.props().value).toBe('');
});

test('check entering email calls the useState set function from props', async () => {
  const wrapper = setup(initialProps);
  const email = wrapper.find(TextField).at(0);
  const event = { target: { value: 'abc@gmail.com' } };
  await act(async () => {
    email.simulate('change', event);
  });
  expect(handleInput).toHaveBeenCalled();
});

test('check entering wrong email id fails', async () => {
  const wrapper = setup({ ...initialProps, inputValue: 'testwrongemail' });
  const email = wrapper.find(TextField).at(0);

  await act(async () => {
    email.simulate('blur');
  });

  expect(validateEmail).toHaveBeenCalled();
  expect(validateEmail).toHaveReturnedWith('error');
});

test('check entering correct email id returns passed', async () => {
  const wrapper = setup({
    ...initialProps,
    inputValue: 'testemail@vitraya.com',
  });
  const email = wrapper.find(TextField).at(0);

  await act(async () => {
    email.simulate('blur');
  });

  expect(validateEmail).toHaveBeenCalled();
  expect(validateEmail).toHaveReturnedWith('passed');
});
