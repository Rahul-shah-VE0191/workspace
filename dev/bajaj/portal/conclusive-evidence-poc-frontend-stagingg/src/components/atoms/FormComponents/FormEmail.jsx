import React from 'react';
import { TextField } from '@material-ui/core';

function FormEmail(props) {
  const { setInputValue, dynamicField = null, focusFieldId = '' } = props;

  const handleOnChange = (event) => {
    const { value } = event.target;
    props.validateField && props.validateField(props.id, value);
    dynamicField === true
      ? setInputValue(value, props.uid, event)
      : setInputValue(value);
  };

  const handleEnter = (e) => {
    if (e.keyCode == 13) {
      e.preventDefault();
      props.handleEnter();
    }
  };

  const handleBlur = () => {
    props.handleOnBlur && props.handleOnBlur(props.inputValue);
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
      type={props.type || ''}
      autoFocus={focusFieldId === props.id ? true : false}
      helperText={props.error || ''}
      onBlur={handleBlur}
    />
  );
}

export default FormEmail;
