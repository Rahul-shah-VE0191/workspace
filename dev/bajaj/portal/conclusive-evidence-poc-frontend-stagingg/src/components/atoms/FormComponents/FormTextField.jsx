import React from 'react';
import { TextField } from '@material-ui/core';

function FormTextField(props) {
  const {
    setInputValue,
    dynamicField = null,
    focusFieldId = '',
    fieldName = '',
    tid = '',
  } = props;

  const handleOnChange = (event) => {
    const { value } = event.target;
    const result = value.replace(/\D/g, '')
    props.validateField && props.validateField(props.id, value);
    dynamicField === true
      ? setInputValue(value, props.uid, event, fieldName, tid)
      : props.types === 'number'
      ?setInputValue(result)
      : setInputValue(value);
  };

  const handleOnBlur = (event) => {
    const { value } = event.target;
    props && props.handleBlur && props.handleBlur(value);
  };

  const handleEnter = (e) => {
    if (e.keyCode == 13) {
      e.preventDefault();
      props && props.handleEnter && props.handleEnter();
    }
  };

  return (
    <TextField
      id={props.id || 'input'}
      label={props.label || ''}
      required={props.required || false}
      margin='dense'
      variant='outlined'
      fullWidth
      style={{ minWidth: 50, fontSize: 14 }}
      placeholder={props.placeholder || ''}
      value={props.inputValue}
      onChange={handleOnChange}
      onKeyDown={handleEnter}
      onBlur={handleOnBlur}
      type={props.type || ''}
      autoFocus={focusFieldId === props.id ? true : false}
      disabled={props.disabled || false}
      //inputProps={props.inputProps}
    />
  );
}

export default FormTextField;
