import React, { Fragment } from 'react';
import { Radio, Typography } from '@material-ui/core';
import Style from '../style';
function FormRadioDisplay(props) {
  const { radioText = '', radioButtonState, radioButtonId } = props;
  const classes = Style();

  const handleChange = () => {
    props.handleRadioButtonChange(radioButtonId);
  };

  return (
    <Fragment>
      <Radio
        checked={radioButtonState === radioButtonId}
        onChange={handleChange}
        value={radioButtonId}
        classes={{
          root: classes.radio,
          checked: classes.checked,
        }}
        inputProps={{ 'aria-label': `${radioButtonId}` }}
      />
      <Typography variant='body2' display='inline' style={{ marginTop: 10 }}>
        {radioText}
      </Typography>
    </Fragment>
  );
}

export default FormRadioDisplay;
