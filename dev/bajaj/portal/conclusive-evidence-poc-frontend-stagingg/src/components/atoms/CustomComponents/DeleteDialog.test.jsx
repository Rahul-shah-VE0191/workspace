import React from 'react';
import Enzyme, { shallow } from 'enzyme';
import Adapter from 'enzyme-adapter-react-16';
import DeleteDialog from './DeleteDialog';
import { act } from '@testing-library/react';
import { Dialog, DialogContent, DialogTitle, Button } from '@material-ui/core';

Enzyme.configure({ adapter: new Adapter() });
const handleClose = jest.fn(() => {
  setOpenDialog();
});
const setOpenDialog = jest.fn();
const handleDialogConfirm = jest.fn();
const handleConfirm = jest.fn();
const initialProps = {
  openDialog: true,
  setOpenDialog: setOpenDialog,
  handleConfirm: handleConfirm,
};

const setup = (props = {}) => {
  return shallow(<DeleteDialog {...props} />);
};

jest.mock('react-router-dom', () => ({
  ...jest.requireActual('react-router-dom'),
  useLocation: () => ({
    pathname: 'localhost:3000/',
  }),
}));

test('check the component loads and it Dialog components ', () => {
  const wrapper = setup();
  const dialogContainer = wrapper.find(Dialog).at(0);
  expect(dialogContainer.length).toBe(1);
  expect(wrapper.find(DialogContent).at(0).length).toBe(1);
  expect(wrapper.find(DialogTitle).at(0).length).toBe(1);
  expect(wrapper.find(Button).at(0).props().children).toBe('Cancel');
  expect(wrapper.find(Button).at(1).props().children).toBe('Delete');
});

test('check the content of Dialog Components', () => {
  const wrapper = setup({ ...initialProps });
  expect(wrapper.find(DialogTitle).at(0).props().children.props.children).toBe(
    'Delete Confirmation'
  );
  expect(
    wrapper.find(DialogContent).at(0).props().children.props.children
  ).toBe('Are you sure you want to delete?');
});

test('check clicking the cancel calls the handleclose', async () => {
  const wrapper = setup({ ...initialProps });
  const cancelButton = wrapper.find(Button).at(0);
  await act(async () => {
    cancelButton.simulate('click');
  });
  expect(setOpenDialog).toHaveBeenCalled();
  expect(setOpenDialog).toHaveBeenCalledWith(false);
});

test('check clicking the Delete calls the delete confirmation', async () => {
  const wrapper = setup({ ...initialProps });
  const deleteButton = wrapper.find(Button).at(1);
  await act(async () => {
    deleteButton.simulate('click');
  });
  expect(handleConfirm).toHaveBeenCalled();
});
