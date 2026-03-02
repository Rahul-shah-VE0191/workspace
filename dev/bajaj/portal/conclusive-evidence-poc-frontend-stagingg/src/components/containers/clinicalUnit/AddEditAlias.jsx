import React, { useState } from 'react';
import FormTextField from '../../atoms/FormComponents/FormTextField';

import { Grid, Typography } from '@material-ui/core';

import AddCircleIcon from '@material-ui/icons/AddCircle';
import DeleteIcon from '@material-ui/icons/Delete';

function AddEditAlias(props) {
  const { aliasAddEditList, focusFieldId, fieldName, isEnableAdd, aliasError } =
    props;

  return (
    <Grid item container direction='row' justify='space-between'>
      <Grid item xs={6}>
        <Typography variant='subtitle2'>Keyword</Typography>
      </Grid>
      <Grid item xs={5}>
        <Typography variant='subtitle2'>Conversion Unit</Typography>
      </Grid>
      {aliasAddEditList.map((state, aliasId) => (
        <React.Fragment key={`alias_${aliasId}`}>
          <Grid item xs={6}>
            <FormTextField
              uid={state.id}
              id={`keyword_${state.id}`}
              placeholder='Enter Keyword'
              inputValue={state.keyword}
              setInputValue={props.handleAddAlias}
              fieldName={'keyword'}
              focusFieldId={focusFieldId}
              dynamicField={true}
            />
          </Grid>
          <Grid item xs={5} container direction='column'>
            <Grid item xs={12}>
              <FormTextField
                uid={state.id}
                id={`alias_${state.id}`}
                placeholder='Enter Conversion Unit'
                inputValue={state.conversion_unit}
                setInputValue={props.handleAddAlias}
                fieldName={'conversion_unit'}
                focusFieldId={focusFieldId}
                handleEnter={() =>
                  isEnableAdd === true &&
                  props.handleDynamicAliasAdd(Number(state.id) + 1, fieldName)
                }
                dynamicField={true}
              />
            </Grid>
            {aliasError &&
              aliasError.error &&
              aliasError.error == true &&
              state.id === aliasError.id && (
                <Grid item xs={12} style={{ paddingLeft: 10 }}>
                  <Typography variant='caption' style={{ color: 'red' }}>
                    *Conversion unit should be a number
                  </Typography>
                </Grid>
              )}
          </Grid>

          <Grid
            item
            style={{
              marginTop: 15,
              marginLeft: 10,
            }}
          >
            {aliasAddEditList && aliasAddEditList.length - 1 === aliasId ? (
              <AddCircleIcon
                color={`${isEnableAdd ? 'primary' : 'disabled'}`}
                onClick={() =>
                  isEnableAdd === true &&
                  props.handleDynamicAliasAdd(Number(state.id) + 1, fieldName)
                }
              />
            ) : (
              <DeleteIcon
                onClick={() => props.handleDeleteAlias(state.id, fieldName)}
              />
            )}
          </Grid>
        </React.Fragment>
      ))}
    </Grid>
  );
}

export default AddEditAlias;
