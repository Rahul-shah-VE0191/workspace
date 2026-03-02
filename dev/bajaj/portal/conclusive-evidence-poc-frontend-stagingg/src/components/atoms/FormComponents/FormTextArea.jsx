import React from 'react';
import { TextField } from '@material-ui/core';

function FormTextField(props) {
  const { setInputValue } = props;

  const handleOnChange = (event) => {
    const { value } = event.target;
    setInputValue(value);
  };

  const handleEnter = (e) => {
    if (e.keyCode == 13) {
      e.preventDefault();
      props && props.handleEnter && props.handleEnter();
    }
  };

  const handleBlur = (e) => {
    e.preventDefault();
    props && props.handleOnBlur && props.handleOnBlur();
  };

  return (
    <TextField
      id={props.id || 'input'}
      label={props.label || ''}
      margin='dense'
      variant='outlined'
      multiline
      rows={props.row || 5}
      fullWidth
      style={props.style || { minWidth: 50 }}
      placeholder={props.placeholder || ''}
      value={props.inputValue}
      onKeyDown={handleEnter}
      onChange={handleOnChange}
      onBlur={handleBlur}
      disabled={props.disabled || false}
    />
  );
}

export default FormTextField;
