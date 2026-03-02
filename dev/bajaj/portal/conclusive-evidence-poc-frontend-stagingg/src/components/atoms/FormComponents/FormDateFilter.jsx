import React, { useState } from 'react';
import 'date-fns';
import DateFnsUtils from '@date-io/date-fns';
import {
  MuiPickersUtilsProvider,
  KeyboardDatePicker,
} from '@material-ui/pickers';

function FormDateFilter(props) {
  const {
    label,
    onDateChange,
    minDate,
    maxDate,
    selectedDate,
    fieldId = '',
    variant = 'outlined',
  } = props;

  const handleDatesChange = (date, fieldId) => {
    if (!isNaN(Date.parse(date))) {
      onDateChange(date, fieldId);
    }
  };
  return (
    <MuiPickersUtilsProvider utils={DateFnsUtils}>
      <KeyboardDatePicker
        id={fieldId}
        disableFuture={props.disableFuture }
        disableToolbar
        autoOk={true}
        variant='inline'
        format='yyyy-MM-dd'
        //margin='dense'
        label={label}
        value={selectedDate}
        onChange={(date) => handleDatesChange(date, fieldId)}
        minDate={minDate}
        margin={'dense'}
        inputVariant='outlined'
        maxDate={maxDate}
        style={{ width: 170 }}
        KeyboardButtonProps={{
          'aria-label': 'change date',
        }}
      />
    </MuiPickersUtilsProvider>
  );
}
export default FormDateFilter;
