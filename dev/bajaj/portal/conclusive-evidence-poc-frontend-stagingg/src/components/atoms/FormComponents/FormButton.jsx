import React from 'react';
import PropTypes from 'prop-types';
import { Button } from '@material-ui/core';

function FormButton(props) {
  const handleClick = () => {
    props.handleButtonClick && props.handleButtonClick();
  };

  return (
    <React.Fragment>
      <Button
        variant={props.variant ||'contained' }
        type={props.type || ''}
        color={props.color || 'primary'}
        disabled={props.disabled || false}
        disableElevation
        style={{
          margin: `${props.margin || 10}`,
          maxHeight: props.maxHeight || '',
        }}
        fullWidth={props.width || false}
        size={props.size || 'medium'}
        onClick={handleClick}
      >
        {props.buttonText || 'Submit'}
      </Button>
    </React.Fragment>
  );
}

export default FormButton;
