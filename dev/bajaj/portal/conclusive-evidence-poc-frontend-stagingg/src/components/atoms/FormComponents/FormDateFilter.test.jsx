import React from 'react';
import Enzyme, { shallow } from 'enzyme';
import Adapter from 'enzyme-adapter-react-16';
import FormDateFilter from './FormDateFilter';
import { act } from '@testing-library/react';
import 'date-fns';
import DateFnsUtils from '@date-io/date-fns';
import {
  MuiPickersUtilsProvider,
  KeyboardDatePicker,
} from '@material-ui/pickers';

Enzyme.configure({ adapter: new Adapter() });
const onDateChange = jest.fn();
const handleDatesChange = jest.fn((date, fieldId = 'fromDate') => {
  onDateChange(date, fieldId);
});
const initialProps = {
  fieldId: 'fromDate',
  onChange: handleDatesChange,
  onDateChange: onDateChange,
};

const setup = (props = {}) => {
  return shallow(<FormDateFilter {...props} />);
};

jest.mock('react-router-dom', () => ({
  ...jest.requireActual('react-router-dom'),
  useLocation: () => ({
    pathname: 'localhost:3000/',
  }),
}));

test('check the component loads and material ui date picker components ', () => {
  const wrapper = setup();
  const utilsPicker = wrapper.find(MuiPickersUtilsProvider).at(0);
  const datepicker = wrapper.find(KeyboardDatePicker).at(0);
  expect(datepicker.length).toBe(1);
  expect(utilsPicker.length).toBe(1);
});

test('check the props are updated in the date component', () => {
  const wrapper = setup({ ...initialProps });
  const datepicker = wrapper.find(KeyboardDatePicker).at(0);
  expect(datepicker.props().id).toBe('fromDate');
});

test('check changing dates calls handle Date change function', async () => {
  const wrapper = setup({ ...initialProps });
  const datepicker = wrapper.find(KeyboardDatePicker).at(0);
  await act(async () => {
    datepicker.simulate('change', '2021-07-06');
  });
  wrapper.update();
  expect(onDateChange).toHaveBeenCalled();
  expect(onDateChange).toHaveBeenCalledWith('2021-07-06', 'fromDate');
});
