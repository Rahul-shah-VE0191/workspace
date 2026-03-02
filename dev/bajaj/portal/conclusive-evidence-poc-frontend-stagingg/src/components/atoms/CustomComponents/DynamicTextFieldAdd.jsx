import React, { useState, useEffect } from 'react';
import FormTextField from '../../atoms/FormComponents/FormTextField';

import { Grid, Typography } from '@material-ui/core';

import AddCircleIcon from '@material-ui/icons/AddCircle';
import DeleteIcon from '@material-ui/icons/Delete';

function DynamicTextFieldAdd(props) {
  const [focusFieldId, setFocusFieldId] = useState('');
  const {
    fieldList,
    fieldName,
    objectName = 'text',
    handleDynamicNestedNewAddInput,
    handleNestedDeleteInput,
    type,
    arrayFieldList,
    parentState,
  } = props;

  const handleAddListItem = (value, id, event, fieldName) => {
    const newListItem = { [`${objectName}`]: value, id: `${id}` };
    let list = [];
    if (type === 'ARRAYOFARRAY') {
      const finalNewList = {
        id: parentState.id,
        list:
          parentState &&
          parentState.list.map((item, index) =>
            Number(index) === Number(id) ? newListItem : item
          ),
      };
      list = arrayFieldList.map((item) =>
        Number(item.id) === Number(parentState.id) ? finalNewList : item
      );
    } else {
      list = fieldList.map((item, i) =>
        item.id === id ? { ...item, ...newListItem } : item
      );
    }
    props.setListValue(list);
  };

  const handleDynamicAddListItem = (id, fieldName) => {
    const newListItem = { text: '', id: `${id}` };
    const items = fieldList;

    items.splice(id, 0, newListItem);
    const result = items.map((item, index) => ({ ...item, id: index }));
    setFocusFieldId(`${fieldName}_${id}`);
    props.setListValue(result);
  };

  const handleDeleteListItem = (id) => {
    const removeItem = fieldList.filter((list) => list.id !== id);
    props.setListValue(removeItem);
  };

  return (
    <Grid item xs={12} container>
      {fieldList &&
        fieldList.map((state, listId) => (
          <React.Fragment key={`listItem_${fieldName}_${listId}`}>
            <Grid item style={{ width: '75%' }}>
              <FormTextField
                uid={state.id}
                id={`${fieldName}_${state.id}`}
                placeholder={`Enter ${fieldName}`}
                inputValue={state[objectName]}
                setInputValue={handleAddListItem}
                fieldName={fieldName}
                handleEnter={() =>
                  type === 'ARRAYOFARRAY'
                    ? handleDynamicNestedNewAddInput(
                        parentState.id,
                        Number(state.id),
                        objectName
                      )
                    : handleDynamicAddListItem(Number(state.id) + 1, fieldName)
                }
                focusFieldId={focusFieldId}
                dynamicField={true}
              />
            </Grid>

            <Grid
              item
              style={{
                marginTop: 15,
                marginLeft: 10,
              }}
            >
              <AddCircleIcon
                color={`${
                  state && state[objectName] && state[objectName].length > 0
                    ? 'primary'
                    : 'disabled'
                }`}
                onClick={() =>
                  state && state[objectName] && state[objectName].length > 0
                    ? type === 'ARRAYOFARRAY'
                      ? handleDynamicNestedNewAddInput(
                          parentState.id,
                          Number(state.id),
                          objectName
                        )
                      : handleDynamicAddListItem(
                          Number(state.id) + 1,
                          fieldName
                        )
                    : ''
                }
              />
              {fieldList && fieldList.length > 1 && (
                <DeleteIcon
                  onClick={() =>
                    type === 'ARRAYOFARRAY'
                      ? handleNestedDeleteInput(
                          parentState.id,
                          state.id,
                          objectName
                        )
                      : handleDeleteListItem(state.id, fieldName)
                  }
                />
              )}
            </Grid>
            {fieldList &&
              fieldList.length - 1 !== listId &&
              type &&
              type === 'ARRAYOFARRAY' && (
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
          </React.Fragment>
        ))}
    </Grid>
  );
}

export default DynamicTextFieldAdd;
