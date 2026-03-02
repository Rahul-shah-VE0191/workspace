import React, { Fragment, useEffect } from 'react';
import { useParams, useHistory } from 'react-router-dom';
import { Typography, Grid, Card } from '@material-ui/core';
import FormTextField from '../FormComponents/FormTextField';
import FormMenu from '../FormComponents/FormMenu';

import RedoIcon from '@material-ui/icons/Redo';
import UndoIcon from '@material-ui/icons/Undo';
import AddCircleIcon from '@material-ui/icons/AddCircle';
import DeleteIcon from '@material-ui/icons/Delete';
import AddEditClinicalUnitAlias from '../../containers/clinicalUnit/AddEditClinicalUnitAlias';

import FormSmallNumberTextField from '../FormComponents/FormSmallNumberTextField';
import { fetchIndexValue, extractAlias } from '../../../utils/helper';
import Style from './style';
import { find } from 'lodash';
import { extractToArrayOfArrayObjectsWithId } from '../../../utils/helper';

function ListReorder(props) {
  const { path = '', viewName = '', code = '' } = useParams();
  const [enableIndexEdit, setEnableIndexEdit] = React.useState('none');
  const [indexFieldValue, setIndexFieldValue] = React.useState('');
  const [undoRedoList, setUndoRedoList] = React.useState([]);
  const [undoRedoIndex, setUndoRedoIndex] = React.useState('none');
  const {
    aliasAddEditList,
    setAliasAddEditList,
    resetList,
    listHeader,
    focusFieldId,
    handleAddAlias,
    isEnableAdd,
    handleDynamicAliasAdd,
    handleDeleteAlias,
    aliasError = false,
    fieldName = '',
    type = false,
    nestedFieldName = '',
  } = props;

  useEffect(()=>{
      const role = JSON.parse(localStorage.getItem('role'))
      if(role !== 'super_user'){
        const basePath = process.env.REACT_APP_BASE_URL;
        const redirectPath = '/apps/cev-ui/v0.3.0/claims';
        window.location.href = `${basePath}${redirectPath}`
      }
    },[])

  const classes = Style();
  useEffect(() => {
    if (undoRedoList && undoRedoList.length > 0 && undoRedoIndex !== 'none') {
      const index = undoRedoList.length - 1 - undoRedoIndex;
      setAliasAddEditList(undoRedoList[index > 0 ? index : 0]);
    }
  }, [undoRedoIndex]);

  const handleAliasIndexClick = (id, fieldId, option) => {
    let indexValue = fetchIndexValue(aliasAddEditList, option);

    switch (option) {
      case 'First':
        return type && type === 'displayListText'
          ? reOrderAliasExistingIDList(id, 0)
          : reOrderAliasList(id, 0);
      case 'Last':
        return type && type === 'displayListText'
          ? reOrderAliasExistingIDList(id, aliasAddEditList.length - 1)
          : reOrderAliasList(id, indexValue);
      case 'Edit': {
        setTimeout(() => {
          document.getElementById(fieldId) &&
            document.getElementById(fieldId).focus();
        }, 500);

        setEnableIndexEdit(fieldId);
        setIndexFieldValue('');
        return;
      }
      default:
        console.log('Error');
    }
  };
  const reOrderAliasList = (currentId, targetId) => {
    let items = aliasAddEditList;
    let finalList = [];
    const [reorderedItem] = items.splice(currentId, 1);
    items.splice(targetId, 0, reorderedItem);
    finalList = items.map((item, index) => ({ ...item, id: index }));
    handleUndoRedoList(finalList);
    setAliasAddEditList([...finalList]);
    setEnableIndexEdit('none');
  };

  const reOrderAliasExistingIDList = (currentId, targetId) => {
    let items = aliasAddEditList;
    let finalList = [];
    const [reorderedItem] = items.splice(currentId, 1);
    items.splice(targetId, 0, reorderedItem);
    finalList = items.map((item, index) =>
      typeof item === 'string' ? item : { ...item, indexId: index }
    );
    handleUndoRedoList(finalList);
    setAliasAddEditList([...finalList]);
    setEnableIndexEdit('none');
  };

  const handleUndoRedoList = (items) => {
    if (aliasAddEditList && aliasAddEditList.length > 1) {
      if (undoRedoList && undoRedoList.length > 10) {
        const newList = undoRedoList.slice(1, 10);

        setUndoRedoList([
          ...newList,
          items.map((item, index) => ({ ...item, id: index })),
        ]);
      } else {
        if (undoRedoList.length > 0) {
          setUndoRedoList((prevState) => [
            ...prevState,
            items.map((item, index) => ({ ...item, id: index })),
          ]);
        } else {
          const unchangedAliasList =
            path === 'clinicalUnit'
              ? handleSetAliasClinicalUnit(resetList)
              : path === 'docgroups'
              ? extractToArrayOfArrayObjectsWithId(resetList, nestedFieldName)
              : extractAlias(resetList);
          setUndoRedoList((prevState) => [[...unchangedAliasList], ...[items]]);
        }
      }
    }
  };

  const handleAliasIndexOnChange = (event) => {
    const { value } = event.target;
    setIndexFieldValue(value);
  };

  const handleAliasIndexEnter = (e, aliasId) => {
    if (e.keyCode == 13) {
      e.preventDefault();
      const { value } = e.target;
      if (
        value &&
        isNaN(Number(value)) === false &&
        value !== '' &&
        value !== null &&
        value.length > 0
      ) {
        const userValue = value === 0 ? value : value - 1;
        type && type === 'displayListText'
          ? reOrderAliasExistingIDList(aliasId, userValue)
          : reOrderAliasList(aliasId, userValue);
      }
      setEnableIndexEdit('none');
    }
  };

  const handleResetClick = () => {
    const newAliasList =
      path === 'clinicalUnit'
        ? handleSetAliasClinicalUnit(resetList)
        : path === 'docgroups'
        ? extractToArrayOfArrayObjectsWithId(resetList, nestedFieldName)
        : extractAlias(resetList);
    setAliasAddEditList(newAliasList);
    setEnableIndexEdit('none');
  };

  const handleSetAliasClinicalUnit = (aliases) => {
    let aliaslist = [];
    aliases && aliases.length > 0
      ? aliases.map((aliasObj, i) => {
          aliaslist.push({
            keyword: aliasObj.keyword,
            conversion_unit: aliasObj.conversion_unit,
            id: i,
          });
          if (aliases.length - 1 === i)
            aliaslist.push({ keyword: '', conversion_unit: '', id: i + 1 });
        })
      : aliaslist.push({ keyword: '', conversion_unit: '', id: 1 });
    return aliaslist;
  };

  const handleDynamicAddList = (listItem, fieldName = '') => {
    const id = listItem && listItem.id && listItem.id > 0 ? listItem.id : 0;
    const addNewList = {
      id: `${id}`,
      list: [{ id: 0, [`${fieldName}`]: '' }],
    };
    const items = aliasAddEditList;

    items.splice(id, 0, addNewList);
    const result = items.map((item, index) => ({ ...item, id: index }));
    //setFocusFieldId(`alias_${listItem.id}`);
    setAliasAddEditList(result);
  };

  const handleDynamicNestedNewAddInput = (stateId, itemId, fieldName) => {
    const listItem = find(aliasAddEditList, { id: stateId });

    const newListItem = { id: itemId, alias: '' };
    listItem && listItem.list.splice(itemId, 0, newListItem);

    const finalNewList = {
      id: stateId,
      list: listItem.list.map((item, index) => ({ ...item, id: index })),
    };
    const result = aliasAddEditList.map((item, index) =>
      item.id === stateId
        ? { ...finalNewList, id: index }
        : { ...item, id: index }
    );
    setAliasAddEditList(result);
  };
  const handleNestedDeleteInput = (stateId, itemId, fieldName) => {
    const listItem = find(aliasAddEditList, { id: stateId });
    const removedList =
      listItem.list && listItem.list.filter((item) => item.id !== itemId);
    const finalNewList = {
      id: stateId,
      list: removedList.map((item, index) => ({ ...item, id: index })),
    };
    const result = aliasAddEditList.map((item) =>
      item.id === stateId ? finalNewList : item
    );
    setAliasAddEditList(result);
  };

  const handleDynamicDeleteList = (itemId) => {
    const removeListItem = aliasAddEditList.filter(
      (alist) => alist.id !== itemId
    );
    setAliasAddEditList(removeListItem);
  };

  const enableAddIcon = (state) => {
    const enableOrNot =
      (state && state.alias && state.alias.length > 0) ||
      (state && state.keyword && state.keyword.length > 0);
    return enableOrNot;
  };
  return (
    <Fragment>
      <Grid
        item
        xs={12}
        container
        direction='row'
        justify='space-between'
        style={{ marginBottom: 10 }}
      >
        <Grid item>
          <Typography
            variant='body2'
            // className={classes.textFormatHeader}
            gutterBottom
          >
            {listHeader}
          </Typography>
        </Grid>
        <Grid item>
          <Typography
            variant='body2'
            display='inline'
            style={{
              verticalAlign: 'middle',
              display: 'inline-flex',
              marginRight: 10,
              color: `${
                (undoRedoList && undoRedoList.length <= 0) ||
                (undoRedoList && undoRedoList.length - 1 === undoRedoIndex) ||
                undoRedoIndex === 10
                  ? '#bdbdbd'
                  : ''
              }`,
            }}
            className={classes.textColorChange}
            onClick={() =>
              ((undoRedoList && undoRedoList.length - 1 >= undoRedoIndex) ||
                undoRedoIndex === 'none') &&
              setUndoRedoIndex(
                undoRedoIndex === 10 ||
                  undoRedoList.length - 1 === undoRedoIndex
                  ? undoRedoIndex
                  : undoRedoIndex === 'none'
                  ? 1
                  : undoRedoIndex + 1
              )
            }
          >
            <UndoIcon />
            {`Undo`}
          </Typography>

          <Typography
            variant='body2'
            display='inline'
            style={{
              verticalAlign: 'middle',
              display: 'inline-flex',
              marginRight: 10,
              color: `${
                (undoRedoList && undoRedoList.length <= 0) ||
                undoRedoIndex === 'none' ||
                undoRedoIndex === 0
                  ? '#bdbdbd'
                  : ''
              }`,
            }}
            className={classes.textColorChange}
            onClick={() =>
              setUndoRedoIndex(
                undoRedoIndex === 0
                  ? undoRedoIndex
                  : undoRedoIndex === 'none'
                  ? 0
                  : undoRedoIndex - 1
              )
            }
          >
            <RedoIcon />
            {`Redo`}
          </Typography>

          <Typography
            variant='body2'
            display='inline'
            className={classes.textColorChange}
            onClick={() => {
              handleResetClick();
            }}
          >{`Reset`}</Typography>
        </Grid>
      </Grid>
      {path === 'clinicalUnit' && (
        <Grid item container direction='row' justify='space-around'>
          <Grid item>
            <Typography variant='subtitle2' style={{ marginLeft: 45 }}>
              Keyword
            </Typography>
          </Grid>
          <Grid item style={{ marginRight: 60 }}>
            <Typography variant='subtitle2'>Conversion Unit</Typography>
          </Grid>
        </Grid>
      )}
      {aliasAddEditList.map((state, aliasId) => (
        <Fragment key={`aliaskey_${aliasId}`}>
          <Card
            key={`alias_${aliasId}`}
            variant='outlined'
            style={{
              padding: 8,
              marginBottom: 10,
              minWidth: '100%',
              border: `${
                type === 'ARRAYOFARRAY' ? '1px solid #bdbdbd' : '0px'
              }`,
            }}
          >
            <Grid item xs={12} container direction='row'>
              <Grid item>
                <FormSmallNumberTextField
                  aliasId={aliasId}
                  handleChange={handleAliasIndexOnChange}
                  handleEnter={handleAliasIndexEnter}
                  indexFieldValue={indexFieldValue}
                  enableIndexEdit={enableIndexEdit}
                />
              </Grid>
              <Grid item style={{ marginTop: 3 }}>
                <FormMenu
                  options={['First', 'Edit', 'Last']}
                  handleMenuItemClick={handleAliasIndexClick}
                  id={aliasId}
                  fieldId={`aliasIndex_${aliasId}`}
                />
              </Grid>
              <Grid item lg={7} md={8} sm={6} xs={5}>
                {path === 'clinicalUnit' ? (
                  <AddEditClinicalUnitAlias
                    uid={state.id}
                    state={state}
                    handleAddAlias={handleAddAlias}
                    focusFieldId={focusFieldId}
                    isEnableAdd={isEnableAdd}
                    fieldName={fieldName}
                    aliasError={aliasError}
                    handleEnter={() =>
                      isEnableAdd === true &&
                      handleDynamicAliasAdd(Number(state.id) + 1, fieldName)
                    }
                  />
                ) : type && type === 'displayListText' ? (
                  <Grid item xs={12}>
                    <Typography variant='body2' style={{ paddingTop: 15 }}>
                      {typeof state === 'string' || typeof state === 'number'
                        ? state
                        : state.name}
                    </Typography>
                  </Grid>
                ) : type && type === 'ARRAYOFARRAY' ? (
                  <Grid item container direction='column'>
                    {state &&
                      state.list &&
                      state.list.map((stateItem, index) => {
                        return (
                          <Grid
                            item
                            container
                            direction='row'
                            key={`stateItem_${index}`}
                          >
                            <AliasDisplayComponent
                              key={`stateItem_${index}`}
                              uid={stateItem.id}
                              inputValue={stateItem.alias}
                              nestedFieldName={nestedFieldName}
                              state={state}
                              type={type}
                              setInputValue={handleAddAlias}
                              handleNestedDeleteInput={handleNestedDeleteInput}
                              setAliasAddEditList={setAliasAddEditList}
                              focusFieldId={focusFieldId}
                              isEnableAdd={isEnableAdd}
                              aliasAddEditList={aliasAddEditList}
                              handleDynamicNestedNewAddInput={
                                handleDynamicNestedNewAddInput
                              }
                              enableAddIcon={enableAddIcon}
                              fieldName={fieldName}
                              handleEnter={() =>
                                isEnableAdd === true &&
                                handleDynamicAliasAdd(
                                  Number(state.id) + 1,
                                  fieldName
                                )
                              }
                            />
                            {state &&
                              state.list &&
                              state.list.length - 1 !== index && (
                                <Grid item xs={12}>
                                  <Typography
                                    variant='body2'
                                    style={{ paddingLeft: 10, opacity: '0.7' }}
                                    gutterBottom
                                  >
                                    and
                                  </Typography>
                                </Grid>
                              )}
                          </Grid>
                        );
                      })}
                  </Grid>
                ) : (
                  <AliasDisplayComponent
                    uid={state.id}
                    inputValue={state.alias}
                    setInputValue={handleAddAlias}
                    focusFieldId={focusFieldId}
                    isEnableAdd={isEnableAdd}
                    fieldName={fieldName}
                    disabled={props.disabled || false}
                    handleEnter={() =>
                      isEnableAdd === true &&
                      handleDynamicAliasAdd(Number(state.id) + 1, fieldName)
                    }
                  />
                )}
              </Grid>
              {props.type && props.type === 'ARRAYOFARRAY' ? (
                <Grid item>
                  <EditDeleteList
                    displayDelete={
                      aliasAddEditList && aliasAddEditList.length > 1
                    }
                    handleDynamicAddList={handleDynamicAddList}
                    handleDynamicDeleteList={handleDynamicDeleteList}
                    aliasItem={state}
                    nestedFieldName={nestedFieldName}
                  />
                </Grid>
              ) : (
                ((type && type !== 'displayListText') || !type) && (
                  <Grid
                    item
                    style={{
                      marginTop: 15,
                      marginLeft: 10,
                    }}
                  >
                    <AddCircleIcon
                      color={`${
                        enableAddIcon(state) === true && props.disabled === false  ? 'primary' : 'disabled'
                      }`}
                      onClick={() =>
                        enableAddIcon(state) === true && props.disabled === false
                          ? handleDynamicAliasAdd(
                              Number(state.id) + 1,
                              fieldName
                            )
                          : ''
                      }
                    />

                    {aliasAddEditList.length > 1 &&  (
                      <DeleteIcon
                        style={{ marginLeft: 10 }}
                        onClick={() => props.disabled === false  && handleDeleteAlias(state.id, fieldName)}
                      />
                    )}
                  </Grid>
                )
              )}
            </Grid>
          </Card>
          {aliasAddEditList &&
            aliasAddEditList.length - 1 !== aliasId &&
            type &&
            type === 'ARRAYOFARRAY' && (
              <Grid item xs={12}>
                <Typography
                  variant='body2'
                  style={{
                    textAlign: 'center',
                    opacity: '0.7',
                  }}
                  gutterBottom
                >
                  or
                </Typography>
              </Grid>
            )}
        </Fragment>
      ))}
    </Fragment>
  );
}

export default ListReorder;

function AliasDisplayComponent(props) {
  const {
    uid,
    inputValue,
    setInputValue,
    focusFieldId,
    handleEnter,
    isEnableAdd,
    enableAddIcon,
    aliasAddEditList,
    fieldName = '',
    handleDynamicNestedNewAddInput,
    setAliasAddEditList,
    state,
    type,
    handleNestedDeleteInput,
    nestedFieldName = 'text',
  } = props;
  const handleAddListItem = (value, id) => {
    const newListItem = { [`${nestedFieldName}`]: value, id: uid };
    const listItem = find(aliasAddEditList, { id: state.id });
    const finalNewList = {
      id: listItem.id,
      list:
        listItem &&
        listItem.list.map((item, index) =>
          Number(index) === Number(uid) ? newListItem : item
        ),
    };

    const list = aliasAddEditList.map((item) =>
      Number(item.id) === Number(listItem.id) ? finalNewList : item
    );

    setAliasAddEditList(list);
  };
  return (
    <Fragment>
      <Grid
        item
        style={{ width: `${type === 'ARRAYOFARRAY' ? '75%' : '100%'}` }}
      >
        <FormTextField
          uid={uid}
          id={`alias_${uid}`}
          placeholder='Enter alias'
          inputValue={inputValue}
          setInputValue={
            type === 'ARRAYOFARRAY' ? handleAddListItem : setInputValue
          }
          focusFieldId={focusFieldId}
          fieldName={fieldName}
          handleEnter={() =>
            isEnableAdd === true
              ? type === 'ARRAYOFARRAY'
                ? handleDynamicNestedNewAddInput(state.id, uid, fieldName)
                : handleEnter(Number(uid) + 1, fieldName)
              : ''
          }
          dynamicField={true}
          disabled={props.disabled || false}
        />
      </Grid>

      {type === 'ARRAYOFARRAY' && (
        <Grid
          item
          style={{
            marginTop: 15,
            marginLeft: 10,
          }}
        >
          <AddCircleIcon
            color={`${
              inputValue && inputValue.length > 0 ? 'primary' : 'disabled'
            }`}
            onClick={() =>
              inputValue && inputValue.length > 0
                ? handleDynamicNestedNewAddInput(state.id, uid, fieldName)
                : ''
            }
          />

          {((state && state.length > 1) ||
            (state && state.list && state.list.length > 1)) && (
            <DeleteIcon
              style={{ marginLeft: 10 }}
              onClick={() => handleNestedDeleteInput(state.id, uid, fieldName)}
            />
          )}
        </Grid>
      )}
    </Fragment>
  );
}

function EditDeleteList(props) {
  const {
    displayDelete = false,
    handleDynamicAddList,
    handleDynamicDeleteList,
    aliasItem,
    nestedFieldName,
  } = props;
  const classes = Style();

  return (
    <Fragment>
      <Typography
        display='inline'
        variant='body2'
        style={{ marginRight: 20, marginLeft: 20 }}
        className={classes.linkText}
        onClick={() => handleDynamicAddList(aliasItem, nestedFieldName)}
      >
        Add
      </Typography>

      {displayDelete && (
        <Typography
          display='inline'
          variant='body2'
          className={classes.linkText}
          onClick={() =>
            aliasItem && handleDynamicDeleteList(aliasItem.id, nestedFieldName)
          }
        >
          Delete
        </Typography>
      )}
    </Fragment>
  );
}
