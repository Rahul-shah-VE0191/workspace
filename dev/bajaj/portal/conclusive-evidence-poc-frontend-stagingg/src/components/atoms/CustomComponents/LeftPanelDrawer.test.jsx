import React from 'react';
import Enzyme, { shallow, mount } from 'enzyme';
import Adapter from 'enzyme-adapter-react-16';
import LeftPanelDrawer from './LeftPanelDrawer';
import { AuthContext } from '../../../context/auth-context';
import {
  CacheStateContext,
  CacheDispatchContext,
} from '../../../context/cache-context';
import { BrowserRouter } from 'react-router-dom';

import {
  Drawer,
  Grid,
  Avatar,
  AppBar,
  Toolbar,
  List,
  ListItem,
  ListItemIcon,
  ListItemText,
  CssBaseline,
  Divider,
  IconButton,
  Typography,
} from '@material-ui/core';

Enzyme.configure({ adapter: new Adapter() });

const setup = (props = {}) => {
  return mount(
    <BrowserRouter>
      <AuthContext.Provider
        value={{ state: { user: 'gopi', organization: 'vitraya' } }}
      >
        <CacheStateContext.Provider value={{ header: {} }}>
          <CacheDispatchContext.Provider value={{ header: {} }}>
            <LeftPanelDrawer {...props} />
          </CacheDispatchContext.Provider>
        </CacheStateContext.Provider>
      </AuthContext.Provider>
    </BrowserRouter>
  );
};

jest.mock('react-router-dom', () => ({
  ...jest.requireActual('react-router-dom'),
  useLocation: () => ({
    pathname: 'localhost:3000/',
  }),
}));

test('check the component loads the modal component ', () => {
  const wrapper = setup();
  const appBar = wrapper.find(AppBar).at(0);
  console.log(wrapper.find(AppBar).at(0));
  expect(appBar.length).toBe(1);
  expect(wrapper.find(IconButton).at(0).length).toBe(1);
  expect(wrapper.find(Drawer).at(0).length).toBe(1);
  expect(wrapper.find(List).at(0).length).toBe(1);
});

test('check Drawer component is not loaded for non vitraya users', () => {
  const wrapper = mount(
    <BrowserRouter>
      <AuthContext.Provider
        value={{ state: { user: 'gopi', organization: 'StarHealth' } }}
      >
        <CacheStateContext.Provider value={{ header: {} }}>
          <CacheDispatchContext.Provider value={{ header: {} }}>
            <LeftPanelDrawer />
          </CacheDispatchContext.Provider>
        </CacheStateContext.Provider>
      </AuthContext.Provider>
    </BrowserRouter>
  );
  expect(wrapper.find(Drawer).at(0).length).toBe(0);
});
describe('test the left navigation list items', () => {
  test('check Dashboard and claims to review exists', () => {
    const wrapper = setup();
    const listItem = wrapper.find(List).at(1);
    expect(listItem.props().children[0].props.headerList.length).toBe(2);
    expect(listItem.props().children[0].props.headerList[0].title).toBe(
      'Dashboard'
    );
    expect(listItem.props().children[0].props.headerList[1].title).toBe(
      'Claims to Review'
    );
  });
  test('check the left menu items are separated by divider', () => {
    const wrapper = setup();
    const listItem = wrapper.find(List).at(1);
    const dividerComponentName = listItem.props().children[1].type.options.name;
    expect(dividerComponentName).toBe('MuiDivider');
  });
  test('check current masters list items count', () => {
    const wrapper = setup();
    const mastersList = wrapper.find(List).at(1);
    expect(mastersList.props().children[3].props.headerList.length).toBe(12);
  });
  test('check procedure Mappings exists in current masters list items', () => {
    const wrapper = setup();
    const mastersList = wrapper.find(List).at(1);
    expect(mastersList.props().children[3].props.headerList[0].title).toBe(
      'Procedure Mappings'
    );
  });
  test('check Clinical Attribute exists in current masters list items', () => {
    const wrapper = setup();
    const mastersList = wrapper.find(List).at(1);
    expect(mastersList.props().children[3].props.headerList[1].title).toBe(
      'Clinical Attribute'
    );
  });
  test('check Procedures exists in current masters list items', () => {
    const wrapper = setup();
    const mastersList = wrapper.find(List).at(1);
    expect(mastersList.props().children[3].props.headerList[2].title).toBe(
      'Procedures'
    );
  });
  test('check Procedure Group exists in current masters list items', () => {
    const wrapper = setup();
    const mastersList = wrapper.find(List).at(1);
    expect(mastersList.props().children[3].props.headerList[3].title).toBe(
      'Procedure Group'
    );
  });
  test('check Diagnosis Group exists in current masters list items', () => {
    const wrapper = setup();
    const mastersList = wrapper.find(List).at(1);
    expect(mastersList.props().children[3].props.headerList[4].title).toBe(
      'Diagnosis'
    );
  });
  test('check Evidence exists in current masters list items', () => {
    const wrapper = setup();
    const mastersList = wrapper.find(List).at(1);
    expect(mastersList.props().children[3].props.headerList[5].title).toBe(
      'Evidence'
    );
  });
  test('check Document exists in current masters list items', () => {
    const wrapper = setup();
    const mastersList = wrapper.find(List).at(1);
    expect(mastersList.props().children[3].props.headerList[6].title).toBe(
      'Document'
    );
  });
  test('check Tissues exists in current masters list items', () => {
    const wrapper = setup();
    const mastersList = wrapper.find(List).at(1);
    expect(mastersList.props().children[3].props.headerList[7].title).toBe(
      'Tissues'
    );
  });
  test('check Drugs exists in current masters list items', () => {
    const wrapper = setup();
    const mastersList = wrapper.find(List).at(1);
    expect(mastersList.props().children[3].props.headerList[8].title).toBe(
      'Drugs'
    );
  });
  test('check Test Unit exists in current masters list items', () => {
    const wrapper = setup();
    const mastersList = wrapper.find(List).at(1);
    expect(mastersList.props().children[3].props.headerList[9].title).toBe(
      'Test Unit'
    );
  });
  test('check Hospitals exists in current masters list items', () => {
    const wrapper = setup();
    const mastersList = wrapper.find(List).at(1);
    expect(mastersList.props().children[3].props.headerList[10].title).toBe(
      'Hospitals'
    );
  });
  test('check Document Types exists in current masters list items', () => {
    const wrapper = setup();
    const mastersList = wrapper.find(List).at(1);
    expect(mastersList.props().children[3].props.headerList[11].title).toBe(
      'Document Types'
    );
  });
});

test('check clicking on claims  calls claims api', () => {
  const wrapper = setup();
  const claimsList = wrapper.find(List).at(2);
  const listItem = wrapper.find(List).at(1);
  // console.log('listItem', listItem.props().children[0].props.headerList);
  // console.log(
  //   'listItem twoooooo',
  //   listItem.props().children[1].type.options.name
  // );
  // console.log(
  //   'listItem threeeeee',
  //   listItem.props().children[3].props.headerList
  // );
  //console.log('claimsList', claimsList.props().children[0].props.headerList);
  //console.log('claimsList', claimsList.getElements()[0].props.children);
});
