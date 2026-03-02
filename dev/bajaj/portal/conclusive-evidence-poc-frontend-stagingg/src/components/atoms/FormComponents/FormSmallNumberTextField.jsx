import React from 'react';
import { TextField } from '@material-ui/core';

function FormSmallNumberTextField(props) {
  const { aliasId, enableIndexEdit, indexFieldValue } = props;
  return (
    <TextField
      id={`aliasIndex_${aliasId}`}
      disabled={enableIndexEdit === `aliasIndex_${aliasId}` ? false : true}
      value={
        enableIndexEdit === `aliasIndex_${aliasId}`
          ? indexFieldValue
          : aliasId + 1
      }
      onChange={(e) => props.handleChange(e)}
      onKeyDown={(e) => {
        props.handleEnter(e, aliasId);
      }}
      size='small'
      inputProps={{
        min: 0,
        style: { textAlign: 'center' },
      }}
      autoFocus={enableIndexEdit === `aliasIndex_${aliasId}` ? true : false}
      style={{
        maxWidth: '3ch',
        textAlign: 'center',
        marginTop: 10,
      }}
    />
  );
}

export default FormSmallNumberTextField;
