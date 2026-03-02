import React from 'react';
import Enzyme, { shallow } from 'enzyme';
import Adapter from 'enzyme-adapter-react-16';
import { act, screen, fireEvent } from '@testing-library/react';
import SignIn from './SignIn';
import useForm from '../hooks/useForm';
import { findByTestAttr, findByField } from '../test/testUtils';
import { TextField, Button } from '@material-ui/core';
import { Alert, AlertTitle } from '@material-ui/lab';
import { createShallow } from '@material-ui/core/test-utils';

Enzyme.configure({ adapter: new Adapter() });

const setup = (props = {}) => {
  return shallow(<SignIn {...props} />);
};

jest.mock('react-router-dom', () => ({
  ...jest.requireActual('react-router-dom'),
  useLocation: () => ({
    pathname: 'localhost:3000/',
  }),
}));

test('renders without error', () => {
  const wrapper = setup();
  const component = findByTestAttr(wrapper, 'component-signin');
  expect(component.length).toBe(1);
});
test('check whether the fields exists', () => {
  const wrapper = setup();
  const textField = wrapper.find(TextField).at(0);
  expect(textField.length).toBe(1);
  expect(wrapper.find(TextField).at(0).props().value).toBe('');
  expect(wrapper.find(TextField).at(0).props().name).toBe('username');
  expect(wrapper.find(TextField).at(1).props().value).toBe('');
  expect(wrapper.find(TextField).at(1).props().name).toBe('password');
  expect(wrapper.find(Button).at(0).props().type).toBe('submit');
});

test('check username exists after entering data', async () => {
  const wrapper = setup();
  await act(async () => {
    wrapper
      .find(TextField)
      .at(0)
      .simulate('change', {
        persist: jest.fn(),
        target: { name: 'username', value: 'gopi' },
      });
  });
  expect(wrapper.find(TextField).at(0).props().value).toBe('gopi');
});

test('check password exists after entering data', async () => {
  const wrapper = setup();
  await act(async () => {
    wrapper
      .find(TextField)
      .at(1)
      .simulate('change', {
        persist: jest.fn(),
        target: { name: 'password', value: 'testPassword' },
      });
  });
  expect(wrapper.find(TextField).at(1).props().value).toBe('testPassword');
});

test('check login with right credentials', async () => {
  const wrapper = setup();
  // wrapper.find(TextField).at(0).props().value = 'gopi';
  // wrapper.find(TextField).at(1).props().value = 'u7xdt';
  //console.log(wrapper.find(TextField).at(0).props().value);
});

test('check login with wrong credentials', async () => {
  const wrapper = setup();
  const data = { username: '', password: '' };
  const handleSubmit = jest.fn(data);
  await act(async () => {
    wrapper
      .find(TextField)
      .at(0)
      .simulate('change', {
        persist: jest.fn(),
        target: { name: 'username', value: '' },
      });
  });

  await act(async () => {
    wrapper.find(Button).at(0).simulate('click');
  });

  // expect(handleSubmit).toHaveBeenCalled();
  //wrapper.find(Button).at(0).hostNodes().simulate('click');
  // wrapper.find(Button).at(0).props().onClick();
  // expect(handleSubmit).toHaveBeenLastCalledWith(
  //   expect.objectContaining({
  //     username: '',
  //     password: '',
  //   })
  // );
  // wrapper.find('form').at(0).props().onSubmit();
  // wrapper.find('form').at(0).simulate('submit');
});
