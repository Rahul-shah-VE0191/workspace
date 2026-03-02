import React from 'react';
import Enzyme, { shallow, mount } from 'enzyme';
import Adapter from 'enzyme-adapter-react-16';
import { render, act, screen, fireEvent } from '@testing-library/react';
import AddEditView from './AddEditView';
import { TextField, Button } from '@material-ui/core';

import { findByTestAttr, findByField } from '../../test/testUtils';
import FormTextField from '../atoms/FormComponents/FormTextField';
import BackButton from '../atoms/FormComponents/BackButton';
import FormButton from '../atoms/FormComponents/FormButton';
import AddCircleIcon from '@material-ui/icons/AddCircle';
import DeleteIcon from '@material-ui/icons/Delete';

Enzyme.configure({ adapter: new Adapter() });
const setHookState = (newState = {}) =>
  jest
    .fn()
    .mockImplementation((state = {}) => [newState, (newState = {}) => {}]);

const setup = (props = {}) => {
  return shallow(<AddEditView {...props} />);
};

jest.mock('react-router-dom', () => ({
  ...jest.requireActual('react-router-dom'),
  useLocation: () => ({
    pathname: 'localhost:3000/',
  }),
  useParams: () => ({ path: 'tissues', code: '1', viewName: 'Create' }),
  ...jest.requireActual('react'),
  useState: () => ({
    isEnableAdd: true,
  }),
}));

test('renders without error', () => {
  const wrapper = setup();
  const component = findByTestAttr(wrapper, 'component-add-edit-view');
  expect(component.length).toBe(1);
});
test('check whether keyword field exists and initial value is empty', () => {
  const wrapper = setup();
  const textField = wrapper.find(FormTextField).at(0);
  expect(textField.length).toBe(1);
  expect(wrapper.find(FormTextField).at(0).props().inputValue).toBe('');
  expect(wrapper.find(FormTextField).at(0).props().id).toBe('keyword');
});

test('check whether aliases field exists and its initial value is empty', () => {
  const wrapper = setup();
  const textField = wrapper.find(FormTextField).at(1);
  expect(textField.length).toBe(1);
  expect(textField.props().inputValue).toBe('');
  expect(textField.props().id).toBe('alias_0');
});

test('check  button and icons exists and check delete icon not present in initial loading', () => {
  const wrapper = setup();
  const backButton = wrapper.find(BackButton).at(0);
  expect(backButton.length).toBe(1);
  const formButton = wrapper.find(FormButton).at(0);
  expect(formButton.length).toBe(1);
  const circleIcon = wrapper.find(AddCircleIcon).at(0);
  expect(circleIcon.length).toBe(1);
  const deleteIcon = wrapper.find(DeleteIcon).at(0);
  expect(deleteIcon.length).toBe(0);
});

test('check keyword exists after entering new values', async () => {
  const setKeyword = jest.fn();
  const inputComponent = shallow(
    <FormTextField
      inputValue='haemodialysis'
      id='keyword'
      setInputValue={setKeyword}
    />
  );
  expect(inputComponent.find(TextField).at(0).props().value).toBe(
    'haemodialysis'
  );
});

test('check alias exists after entering new values', async () => {
  const wrapper = setup();
  const handleAddAlias = jest.fn();
  const handleDynamicAliasAdd = jest.fn();
  const e = { keyCode: 13 };
  const inputComponent = shallow(
    <FormTextField
      uid={0}
      id={`alias_0`}
      inputValue={'creatinine'}
      setInputValue={handleAddAlias}
      handleEnter={() => handleDynamicAliasAdd(1)}
      dynamicField={true}
    />
  );
  expect(inputComponent.find(TextField).at(0).props().value).toBe('creatinine');
});

test('check add aliases  creates new field and updates state', async () => {
  // const wrapper1 = mount(<AddEditView />);
  // console.log(wrapper1.find(AddCircleIcon).at(0).props());
  // console.log(screen.getByTestId('add-circle-icon'));
  //fireEvent.click()
  //wrapper.find(Button).at(0).hostNodes().simulate('click');
});

test('if path is diagnoses check icd code exists', () => {});
