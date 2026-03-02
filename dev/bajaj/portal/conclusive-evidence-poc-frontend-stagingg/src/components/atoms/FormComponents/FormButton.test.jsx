import React from 'react';
import Enzyme, { shallow } from 'enzyme';
import Adapter from 'enzyme-adapter-react-16';
import FormButton from './FormButton';
import { Button } from '@material-ui/core';

Enzyme.configure({ adapter: new Adapter() });
const handleClick = jest.fn();
const initialProps = {
  buttonText: 'Save',
  type: 'submit',
  disabled: false,
  handleButtonClick: handleClick,
};

const setup = (props = { ...initialProps }) => {
  return shallow(<FormButton {...props} />);
};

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
  const formbutton = wrapper.find(Button).at(0);
  expect(formbutton.length).toBe(1);
});

test('check formButton props are reflected in Button component', () => {
  const wrapper = setup();
  const formbutton = wrapper.find(Button).at(0);

  expect(formbutton.props().children).toBe('Save');
  expect(formbutton.props().color).toBe('primary');
  expect(formbutton.props().type).toBe('submit');
  expect(formbutton.props().disabled).toBe(false);
});
test('check clicking on the formbutton calls the handle click from props', () => {
  const wrapper = setup();
  const formbutton = wrapper.find(Button).at(0);
  formbutton.props().onClick();
  expect(handleClick).toHaveBeenCalled();
});
