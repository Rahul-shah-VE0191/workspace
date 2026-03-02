import React, { useState } from 'react';
import FormTextField from '../../atoms/FormComponents/FormTextField';

import { Grid, Typography } from '@material-ui/core';

import AddCircleIcon from '@material-ui/icons/AddCircle';
import DeleteIcon from '@material-ui/icons/Delete';
import FormSmallNumberTextField from '../../atoms/FormComponents/FormSmallNumberTextField';
import FormMenu from '../../atoms/FormComponents/FormMenu';
import Style from '../style';

function AddEditClinicalUnitAlias(props) {
  const classes = Style();
  const {
    focusFieldId,
    fieldName,
    isEnableAdd,
    aliasError,
    uid,
    state,
    handleEnter,
  } = props;

  return (
    <Grid item container xs={12} spacing={1}>
      <Grid item xs={6}>
        <FormTextField
          uid={uid}
          id={`keyword_${uid}`}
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
              props.handleEnter(Number(state.id) + 1, fieldName)
            }
            dynamicField={true}
          />
        </Grid>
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
  );
}

export default AddEditClinicalUnitAlias;
