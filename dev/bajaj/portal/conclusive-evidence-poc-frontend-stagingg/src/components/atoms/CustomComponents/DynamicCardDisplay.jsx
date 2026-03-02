import React, { Fragment } from 'react';
import DynamicTextFieldAdd from './DynamicTextFieldAdd';
import { Typography, Grid, Card } from '@material-ui/core';
import { findIndex, find, map, omitBy } from 'lodash';
import Style from './style';

function DynamicCardDisplay(props) {
  const classes = Style();
  const {
    arrayFieldList,
    setArrayAddEditList,
    type = false,
    fieldName,
    objectName = 'text',
  } = props;

  const handleDynamicAddList = (listItem, fieldName = '') => {
    const id = listItem && listItem.id && listItem.id > 0 ? listItem.id : 0;

    const addNewList = {
      id: `${id}`,
      list: [{ id: 0, [`${fieldName}`]: '' }],
    };
    const items = arrayFieldList;

    items.splice(id, 0, addNewList);
    const result = items.map((item, index) => ({ ...item, id: index }));
    //setFocusFieldId(`alias_${listItem.id}`);
    setArrayAddEditList(result);
  };

  const handleDynamicNestedNewAddInput = (stateId, itemId, fieldName) => {
    const listItem = find(arrayFieldList, { id: stateId });

    const newListItem = { id: itemId, [`${fieldName}`]: '' };
    listItem && listItem.list.splice(itemId, 0, newListItem);

    const finalNewList = {
      id: stateId,
      list: listItem.list.map((item, index) => ({ ...item, id: index })),
    };
    console.log(' finalnewlist', finalNewList);
    const result = arrayFieldList.map((item) =>
      item.id === stateId ? finalNewList : item
    );
    console.log(result);
    setArrayAddEditList(result);
  };
  const handleNestedDeleteInput = (stateId, itemId, fieldName) => {
    const listItem = find(arrayFieldList, { id: stateId });
    const removedList =
      listItem.list && listItem.list.filter((item) => item.id !== itemId);
    const finalNewList = {
      id: stateId,
      list: removedList.map((item, index) => ({ ...item, id: index })),
    };
    const result = arrayFieldList.map((item) =>
      item.id === stateId ? finalNewList : item
    );
    setArrayAddEditList(result);
  };

  const handleDynamicDeleteList = (itemId) => {
    const removeListItem = arrayFieldList.filter(
      (alist) => alist.id !== itemId
    );
    setArrayAddEditList(removeListItem);
  };

  return (
    <Fragment>
      {arrayFieldList &&
        arrayFieldList.map((state, index) => {
          return (
            <Fragment key={`alias_${index}`}>
              <Card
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
                <Grid container direction='row' justify='space-between'>
                  <Grid item xs>
                    <DynamicTextFieldAdd
                      fieldName={fieldName}
                      objectName={objectName}
                      handleDynamicNestedNewAddInput={
                        handleDynamicNestedNewAddInput
                      }
                      handleNestedDeleteInput={handleNestedDeleteInput}
                      fieldList={state.list}
                      setListValue={setArrayAddEditList}
                      type={type}
                      arrayFieldList={arrayFieldList}
                      parentState={{ ...state }}
                    />
                  </Grid>
                  {props.type && props.type === 'ARRAYOFARRAY' && (
                    <Grid item>
                      <EditDeleteList
                        displayDelete={
                          arrayFieldList && arrayFieldList.length > 1
                        }
                        handleDynamicAddList={handleDynamicAddList}
                        handleDynamicDeleteList={handleDynamicDeleteList}
                        aliasItem={state}
                        nestedFieldName={objectName}
                      />
                    </Grid>
                  )}
                </Grid>
              </Card>
              {arrayFieldList &&
                arrayFieldList.length - 1 !== index &&
                props.type &&
                props.type === 'ARRAYOFARRAY' && (
                  <Typography
                    variant='body2'
                    style={{ textAlign: 'center', opacity: '0.7' }}
                    gutterBottom
                  >
                    or
                  </Typography>
                )}
            </Fragment>
          );
        })}
    </Fragment>
  );
}
export default DynamicCardDisplay;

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
